import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  Package,
  Plane,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';
import { db } from '../lib/firebase';
import { formatFirestoreTimestamp } from '../lib/logisticsService';
import {
  formatServiceDisplayName,
  Shipment,
  ShipmentMilestone,
  SHIPMENT_STATUS_META,
  WORKFLOW_STAGES,
} from '../types/logistics';

interface TrackingPanelProps {
  waybill: string;
  onClose: () => void;
}

export function TrackingPanel({ waybill, onClose }: TrackingPanelProps) {
  const { siteConfig } = useFirebase();
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [milestones, setMilestones] = useState<ShipmentMilestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  const primaryColor = siteConfig.primaryColor || '#D40511';
  const accentColor = siteConfig.accentColor || '#FFCC00';

  useEffect(() => {
    setLoading(true);
    setNotFound(false);

    const cleanId = waybill.trim().toUpperCase();
    const unsubShipment = onSnapshot(
      doc(db, 'shipments', cleanId),
      (snap) => {
        if (!snap.exists()) {
          setShipment(null);
          setNotFound(true);
          setLoading(false);
          return;
        }
        setShipment(snap.data() as Shipment);
        setNotFound(false);
        setLoading(false);
      },
      (err) => {
        console.error('Shipment tracking error:', err);
        setNotFound(true);
        setLoading(false);
      }
    );

    const msQuery = query(
      collection(db, 'shipments', cleanId, 'milestones'),
      where('isPublic', '==', true)
    );
    const unsubMilestones = onSnapshot(
      msQuery,
      (snap) => {
        const list = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ShipmentMilestone, 'id'>),
          }))
          .sort((a, b) => {
            const tA = (a.createdAt as { seconds?: number })?.seconds ?? 0;
            const tB = (b.createdAt as { seconds?: number })?.seconds ?? 0;
            return tB - tA;
          });
        setMilestones(list);
      },
      (err) => {
        console.warn('Milestones listener notice:', err.message);
      }
    );

    return () => {
      unsubShipment();
      unsubMilestones();
    };
  }, [waybill]);

  const handleCopyWaybill = async (wb: string) => {
    try {
      await navigator.clipboard.writeText(wb);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-neutral-200 rounded-lg p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-5 w-48 bg-neutral-200 rounded animate-pulse" />
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-500 hover:text-neutral-900 rounded-md"
            aria-label="Close tracking panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="h-24 bg-neutral-100 rounded animate-pulse" />
      </div>
    );
  }

  if (notFound || !shipment) {
    return (
      <div className="bg-white border border-neutral-200 rounded-lg p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-mono text-neutral-500 uppercase tracking-wider">
              Waybill Lookup · {waybill.toUpperCase()}
            </p>
            <h3 className="text-lg font-bold text-neutral-900">
              No active shipment record found
            </h3>
            <p className="text-sm text-neutral-600 max-w-xl">
              Please double-check your {siteConfig.companyName} waybill identifier or contact support at {siteConfig.supportEmail}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-500 hover:text-neutral-900 rounded-md shrink-0"
            aria-label="Close tracking panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  const meta = SHIPMENT_STATUS_META[shipment.status];
  const currentStep = meta.step;
  const displayService = formatServiceDisplayName(shipment.serviceType, siteConfig.companyName);

  return (
    <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
      {/* Header Band */}
      <div className="bg-neutral-50 border-b border-neutral-200 px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
            <span className="font-mono font-semibold text-neutral-900 tabular-nums">
              {shipment.waybill}
            </span>
            <button
              type="button"
              onClick={() => handleCopyWaybill(shipment.waybill)}
              className="no-print inline-flex items-center gap-1 text-[11px] font-medium text-neutral-600 hover:text-neutral-900 cursor-pointer"
              title="Copy waybill number"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <span aria-hidden="true">·</span>
            <span>{displayService}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {shipment.weightKg} kg / {shipment.pieces} pcs
            </span>
          </div>
          <h3 className="text-xl font-bold text-neutral-900 flex items-center gap-2.5">
            <span>{meta.label}</span>
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-left sm:text-right mr-2">
            <p className="text-xs text-neutral-500">Estimated Delivery</p>
            <p className="text-sm font-semibold text-neutral-900 tabular-nums">
              {shipment.estimatedDelivery}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-neutral-300 bg-white hover:bg-neutral-100 text-neutral-800 rounded-md cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="no-print p-2 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200/60 rounded-md transition-colors"
            aria-label="Close tracking details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Route & Progress Bar */}
      <div className="p-6 sm:p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-neutral-100">
          <div>
            <p className="text-xs text-neutral-500 mb-1">Origin Gateway</p>
            <p className="text-sm font-semibold text-neutral-900">
              {shipment.originCity}, {shipment.originCountry}
            </p>
            <p className="text-xs font-mono text-neutral-500 mt-0.5">{shipment.originHub}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 mb-1">Current Facility Scan</p>
            <p className="text-sm font-semibold text-neutral-900 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
              <span>{shipment.currentLocation}</span>
            </p>
            <p className="text-xs text-neutral-500 mt-0.5 capitalize">
              Customs: {shipment.customsStatus.replace('_', ' ')}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 mb-1">Destination Gateway</p>
            <p className="text-sm font-semibold text-neutral-900">
              {shipment.destCity}, {shipment.destCountry}
            </p>
            <p className="text-xs font-mono text-neutral-500 mt-0.5">{shipment.destHub}</p>
          </div>
        </div>

        {/* 7-Stage Workflow Bar */}
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {WORKFLOW_STAGES.map((stage, idx) => {
              const stageMeta = SHIPMENT_STATUS_META[stage];
              const isCompleted = currentStep >= idx + 1;
              const isCurrent = shipment.status === stage;
              const barColor =
                shipment.status === 'exception'
                  ? '#FECACA'
                  : isCurrent
                  ? primaryColor
                  : isCompleted
                  ? accentColor
                  : '#E5E5E5';
              return (
                <div key={stage} className="space-y-1.5">
                  <div
                    className="h-1.5 rounded-full transition-colors"
                    style={{ backgroundColor: barColor }}
                  />
                  <p
                    className={`text-[11px] leading-tight ${
                      isCurrent
                        ? 'font-bold text-neutral-950'
                        : isCompleted
                        ? 'font-medium text-neutral-800'
                        : 'text-neutral-400'
                    }`}
                  >
                    {stageMeta.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chronological Real-Time Scan History */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-neutral-900">
              Real-Time Checkpoint History
            </h4>
            {shipment.skuCode && (
              <span className="text-xs font-mono text-neutral-500">
                Linked Inventory SKU: {shipment.skuCode}
              </span>
            )}
          </div>

          {milestones.length === 0 ? (
            <p className="text-sm text-neutral-500 py-4">
              Electronic waybill registered. Awaiting initial physical hub scan.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-lg">
              {milestones.map((ms, idx) => {
                const msMeta = SHIPMENT_STATUS_META[ms.status];
                return (
                  <div
                    key={ms.id || idx}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 text-neutral-700 shrink-0">
                        {ms.status === 'delivered' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : ms.status === 'in_transit' ? (
                          <Plane className="w-4 h-4" style={{ color: primaryColor }} />
                        ) : ms.status === 'customs_clearance' ? (
                          <ShieldCheck className="w-4 h-4 text-amber-600" />
                        ) : (
                          <Package className="w-4 h-4 text-neutral-600" />
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-neutral-900">
                          {msMeta.label} — {ms.location}
                        </p>
                        <p className="text-xs text-neutral-600">{ms.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-neutral-500 font-mono tabular-nums shrink-0 pl-7 sm:pl-0">
                      <span>{ms.hubCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {formatFirestoreTimestamp(ms.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
