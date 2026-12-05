import React, { useEffect, useState } from 'react';
import { AlertTriangle, Calculator, CheckCircle2, PackagePlus, X } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { createShipmentRecord } from '../lib/logisticsService';
import { GLOBAL_HUBS, ShipmentServiceType } from '../types/logistics';

interface QuoteModalProps {
  open: boolean;
  onClose: () => void;
  onProceedToShip: (service: ShipmentServiceType, weightKg: number, destHub: string) => void;
}

export function QuoteModal({ open, onClose, onProceedToShip }: QuoteModalProps) {
  const { siteConfig } = useFirebase();
  const [originHub, setOriginHub] = useState<string>('CVG-US-01');
  const [destHub, setDestHub] = useState<string>('LEJ-DE-02');
  const [weightKg, setWeightKg] = useState<number>(12);
  const [serviceType, setServiceType] = useState<ShipmentServiceType>('Express Worldwide');

  if (!open) return null;

  const primaryColor = siteConfig.primaryColor || '#D40511';
  const accentColor = siteConfig.accentColor || '#FFCC00';
  const brand = siteConfig.companyName || 'DHL';

  const ratePerKg =
    serviceType.includes('Express')
      ? siteConfig.expressRatePerKg
      : serviceType.includes('Forwarding')
      ? siteConfig.forwardingRatePerKg
      : siteConfig.groundRatePerKg;

  const baseHandling = serviceType.includes('Express') ? 24 : 45;
  const internationalMultiplier = originHub.slice(4, 6) === destHub.slice(4, 6) ? 1.0 : 1.35;
  const estimatedUsd = (baseHandling + Math.max(0.5, weightKg) * ratePerKg) * internationalMultiplier;
  const transitDays =
    serviceType.includes('Express')
      ? '1 to 2 business days'
      : serviceType.includes('Forwarding')
      ? '3 to 5 business days'
      : '4 to 7 business days';

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white border border-neutral-200 rounded-xl max-w-lg w-full overflow-hidden">
        <div
          className="px-6 py-4 flex items-center justify-between"
          style={{ backgroundColor: accentColor }}
        >
          <div className="flex items-center gap-2.5">
            <Calculator className="w-5 h-5 text-neutral-950" />
            <h3 className="text-base font-bold text-neutral-950">
              {brand} Instant Shipping Rate Calculator
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-neutral-800 hover:bg-black/10 rounded-md"
            aria-label="Close quote calculator"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Origin Gateway
              </label>
              <select
                value={originHub}
                onChange={(e) => setOriginHub(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-neutral-900"
              >
                {GLOBAL_HUBS.map((h) => (
                  <option key={h.code} value={h.code}>
                    {h.city} ({h.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Destination Gateway
              </label>
              <select
                value={destHub}
                onChange={(e) => setDestHub(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-neutral-900"
              >
                {GLOBAL_HUBS.map((h) => (
                  <option key={h.code} value={h.code}>
                    {h.city} ({h.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Service Division
              </label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value as ShipmentServiceType)}
                className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-neutral-900"
              >
                <option value="Express Worldwide">
                  {brand} {siteConfig.expressLabel}
                </option>
                <option value="Global Forwarding">
                  {brand} {siteConfig.forwardingLabel}
                </option>
                <option value="Supply Chain Freight">
                  {brand} {siteConfig.supplyChainLabel}
                </option>
                <option value="eCommerce">{brand} eCommerce</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Total Weight (kg)
              </label>
              <input
                type="number"
                min={0.5}
                max={50000}
                step={0.5}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value) || 0.5)}
                className="w-full px-3 py-2.5 text-sm font-mono tabular-nums border border-neutral-300 rounded-md focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-neutral-500">Estimated Transit Time</p>
              <p className="text-sm font-semibold text-neutral-900">{transitDays}</p>
              <p className="text-xs text-neutral-500 mt-0.5 tabular-nums">
                Tariff: ${ratePerKg.toFixed(2)}/kg
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-neutral-500">Estimated Total</p>
              <p
                className="text-2xl font-bold font-mono tabular-nums"
                style={{ color: primaryColor }}
              >
                ${estimatedUsd.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 rounded-md transition-colors"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onProceedToShip(serviceType, weightKg, destHub);
              }}
              style={{ backgroundColor: primaryColor }}
              className="px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 rounded-md transition-opacity"
            >
              Book This Shipment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ShipModalProps {
  open: boolean;
  onClose: () => void;
  defaultService?: ShipmentServiceType;
  defaultWeight?: number;
  defaultDestHub?: string;
  onCreated: (waybill: string) => void;
}

export function ShipModal({
  open,
  onClose,
  defaultService = 'Express Worldwide',
  defaultWeight = 5,
  defaultDestHub = 'LEJ-DE-02',
  onCreated,
}: ShipModalProps) {
  const { user, isStaff, isSuspended, siteConfig, signInWithGoogle } = useFirebase();
  const [serviceType, setServiceType] = useState<ShipmentServiceType>(defaultService);
  const [originHub, setOriginHub] = useState('CVG-US-01');
  const [destHub, setDestHub] = useState(defaultDestHub);
  const [weightKg, setWeightKg] = useState(defaultWeight);
  const [pieces, setPieces] = useState(1);
  const [shipperName, setShipperName] = useState(user?.displayName || '');
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [skuCode, setSkuCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdWaybill, setCreatedWaybill] = useState<string | null>(null);

  const primaryColor = siteConfig.primaryColor || '#D40511';
  const accentColor = siteConfig.accentColor || '#FFCC00';
  const brand = siteConfig.companyName || 'DHL';

  useEffect(() => {
    if (open) {
      setServiceType(defaultService);
      setWeightKg(defaultWeight);
      setDestHub(defaultDestHub);
      if (user?.displayName && !shipperName) {
        setShipperName(user.displayName);
      }
    }
  }, [open, defaultService, defaultWeight, defaultDestHub, user?.displayName]);

  if (!open) return null;

  const originMeta = GLOBAL_HUBS.find((h) => h.code === originHub) || GLOBAL_HUBS[0];
  const destMeta = GLOBAL_HUBS.find((h) => h.code === destHub) || GLOBAL_HUBS[3];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || isSuspended) return;
    setError(null);
    setSubmitting(true);
    try {
      const eta = serviceType.includes('Express') ? 'In 2 Business Days' : 'In 5 Business Days';
      const waybill = await createShipmentRecord({
        waybillPrefix: siteConfig.waybillPrefix,
        serviceType,
        originCity: originMeta.city,
        originCountry: originMeta.country,
        originHub: originMeta.code,
        destCity: destMeta.city,
        destCountry: destMeta.country,
        destHub: destMeta.code,
        weightKg,
        pieces,
        estimatedDelivery: eta,
        skuCode,
        shipperName: shipperName || user.displayName || 'Account Shipper',
        shipperEmail: user.email || 'shipper@logistics.internal',
        recipientName: recipientName || 'Destination Receiving',
        recipientEmail: recipientEmail || 'receiving@logistics.internal',
        isStaffCreation: isStaff,
      });
      setCreatedWaybill(waybill);
      onCreated(waybill);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create shipment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white border border-neutral-200 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
        <div
          className="px-6 py-4 flex items-center justify-between sticky top-0 z-10"
          style={{ backgroundColor: accentColor }}
        >
          <div className="flex items-center gap-2.5">
            <PackagePlus className="w-5 h-5 text-neutral-950" />
            <h3 className="text-base font-bold text-neutral-950">
              Create {brand} Waybill &amp; Dispatch
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setCreatedWaybill(null);
              onClose();
            }}
            className="p-1.5 text-neutral-800 hover:bg-black/10 rounded-md"
            aria-label="Close shipping dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {!user ? (
            <div className="space-y-4 py-4">
              <p className="text-sm text-neutral-700 leading-relaxed">
                Sign in with your Google account to generate an electronic {brand} waybill, store isolated recipient contact records, and monitor live shipment milestones.
              </p>
              <button
                type="button"
                onClick={signInWithGoogle}
                style={{ backgroundColor: primaryColor }}
                className="w-full py-3 hover:opacity-90 text-white text-sm font-semibold rounded-md transition-opacity"
              >
                Sign In with Google to Ship
              </button>
            </div>
          ) : isSuspended ? (
            <div className="space-y-3 py-4">
              <div className="flex items-center gap-2.5 text-[#D40511]">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h4 className="text-base font-bold">Account Suspended</h4>
              </div>
              <p className="text-sm text-neutral-600">
                This account is currently suspended and cannot create new shipments. Contact support at {siteConfig.supportEmail}.
              </p>
            </div>
          ) : createdWaybill ? (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3 text-emerald-700">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <h4 className="text-lg font-bold text-neutral-900">
                  Waybill Generated: <span className="font-mono">{createdWaybill}</span>
                </h4>
              </div>
              <p className="text-sm text-neutral-600">
                Your shipment has been registered with an active public tracking timeline.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCreatedWaybill(null);
                    onClose();
                  }}
                  style={{ backgroundColor: primaryColor }}
                  className="px-5 py-2.5 text-white text-sm font-semibold rounded-md"
                >
                  Track Waybill Now
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="text-xs text-[#D40511] bg-red-50 border border-red-200 rounded-md p-3">
                  {error}
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Service Division
                </label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value as ShipmentServiceType)}
                  className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md bg-white"
                >
                  <option value="Express Worldwide">
                    {brand} {siteConfig.expressLabel}
                  </option>
                  <option value="Global Forwarding">
                    {brand} {siteConfig.forwardingLabel}
                  </option>
                  <option value="Supply Chain Freight">
                    {brand} {siteConfig.supplyChainLabel}
                  </option>
                  <option value="eCommerce">{brand} eCommerce</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Origin Hub
                  </label>
                  <select
                    value={originHub}
                    onChange={(e) => setOriginHub(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md bg-white"
                  >
                    {GLOBAL_HUBS.map((h) => (
                      <option key={h.code} value={h.code}>
                        {h.city} ({h.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Destination Hub
                  </label>
                  <select
                    value={destHub}
                    onChange={(e) => setDestHub(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md bg-white"
                  >
                    {GLOBAL_HUBS.map((h) => (
                      <option key={h.code} value={h.code}>
                        {h.city} ({h.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    required
                    min={0.5}
                    step={0.5}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value) || 1)}
                    className="w-full px-3 py-2.5 text-sm font-mono tabular-nums border border-neutral-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Pieces
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={1000}
                    value={pieces}
                    onChange={(e) => setPieces(Math.max(1, Math.round(Number(e.target.value) || 1)))}
                    className="w-full px-3 py-2.5 text-sm font-mono tabular-nums border border-neutral-300 rounded-md"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Inventory SKU (Opt.)
                  </label>
                  <input
                    type="text"
                    placeholder="SKU-MED-401"
                    value={skuCode}
                    onChange={(e) => setSkuCode(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm font-mono border border-neutral-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-100">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Shipper Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Acme Medical Supply"
                    value={shipperName}
                    onChange={(e) => setShipperName(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Recipient Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Frankfurt Distribution"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Recipient Notification Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="receiving@partner-logistics.com"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: primaryColor }}
                  className="px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 rounded-md"
                >
                  {submitting ? 'Generating Waybill...' : 'Confirm & Create Waybill'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
