import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  PackagePlus,
  Search,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  deleteShipmentRecord,
  formatFirestoreTimestamp,
  getShipmentContact,
  getShipmentNotifications,
  pushShipmentTrackingUpdate,
} from '../../lib/logisticsService';
import {
  CustomsStatus,
  formatServiceDisplayName,
  GLOBAL_HUBS,
  Shipment,
  ShipmentContact,
  ShipmentNotification,
  ShipmentStatus,
  SHIPMENT_STATUS_META,
  SiteConfig,
  WORKFLOW_STAGES,
} from '../../types/logistics';

interface ShipmentsManagerProps {
  shipments: Shipment[];
  siteConfig: SiteConfig;
  isStaff: boolean;
  isAdmin: boolean;
  onOpenNewShipment: () => void;
  onInspectWaybill: (waybill: string) => void;
}

export function ShipmentsManager({
  shipments,
  siteConfig,
  isStaff,
  isAdmin,
  onOpenNewShipment,
  onInspectWaybill,
}: ShipmentsManagerProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'all'>('all');
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [contactInfo, setContactInfo] = useState<ShipmentContact | null>(null);
  const [subscribers, setSubscribers] = useState<ShipmentNotification[]>([]);
  const [loadingContact, setLoadingContact] = useState(false);

  // Tracking Update Form State
  const [nextStatus, setNextStatus] = useState<ShipmentStatus>('in_transit');
  const [nextLocation, setNextLocation] = useState('');
  const [nextHubCode, setNextHubCode] = useState('CVG-US-01');
  const [nextCustoms, setNextCustoms] = useState<CustomsStatus>('cleared');
  const [nextEta, setNextEta] = useState('');
  const [scanNote, setScanNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = shipments.filter((s) => {
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.waybill.toLowerCase().includes(q) ||
      s.originCity.toLowerCase().includes(q) ||
      s.destCity.toLowerCase().includes(q) ||
      s.currentLocation.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const openUpdater = async (s: Shipment) => {
    setSelectedShipment(s);
    setNextStatus(s.status === 'delivered' ? 'delivered' : s.status);
    setNextLocation(s.currentLocation);
    setNextHubCode(s.destHub || 'CVG-US-01');
    setNextCustoms(s.customsStatus);
    setNextEta(s.estimatedDelivery);
    setScanNote('');
    setFeedback(null);
    setContactInfo(null);
    setSubscribers([]);
    setLoadingContact(true);
    try {
      const [contact, notifList] = await Promise.all([
        getShipmentContact(s.waybill).catch(() => null),
        getShipmentNotifications(s.waybill).catch(() => []),
      ]);
      setContactInfo(contact);
      setSubscribers(notifList);
    } finally {
      setLoadingContact(false);
    }
  };

  const handlePushUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShipment) return;
    setUpdating(true);
    setFeedback(null);
    try {
      await pushShipmentTrackingUpdate({
        waybill: selectedShipment.waybill,
        status: nextStatus,
        location: nextLocation,
        hubCode: nextHubCode,
        description:
          scanNote.trim() ||
          `Shipment status updated to ${SHIPMENT_STATUS_META[nextStatus].label} at ${nextLocation}.`,
        customsStatus: nextCustoms,
        estimatedDelivery: nextEta,
      });
      setFeedback(`Real-time tracking scan published for ${selectedShipment.waybill}.`);
      setScanNote('');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search waybill, city, or facility..."
              className="w-full pl-10 pr-3 py-2 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-neutral-900"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-md overflow-x-auto">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              All ({shipments.length})
            </button>
            {(['in_transit', 'customs_clearance', 'out_for_delivery', 'delivered', 'exception'] as ShipmentStatus[]).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {SHIPMENT_STATUS_META[st].label}
                </button>
              )
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenNewShipment}
          style={{ backgroundColor: siteConfig.primaryColor }}
          className="inline-flex items-center gap-2 px-4 py-2 text-white text-xs font-semibold rounded-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          <PackagePlus className="w-4 h-4" />
          <span>New Shipment</span>
        </button>
      </div>

      {/* High-Density Shipments Table */}
      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Truck className="w-8 h-8 text-neutral-400 mx-auto" />
            <h3 className="text-sm font-bold text-neutral-900">No matching shipments</h3>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">
              Create a new shipment or adjust your active workflow filter to view parcels and freight waybills.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Waybill</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Route</th>
                  <th className="py-3 px-4">Current Location</th>
                  <th className="py-3 px-4">Workflow Stage</th>
                  <th className="py-3 px-4 text-right">Weight</th>
                  <th className="py-3 px-4">Updated</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-xs">
                {filtered.map((s) => {
                  const meta = SHIPMENT_STATUS_META[s.status];
                  return (
                    <tr key={s.waybill} className="hover:bg-neutral-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-semibold text-neutral-900 tabular-nums whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onInspectWaybill(s.waybill)}
                          className="hover:underline cursor-pointer"
                          style={{ color: siteConfig.primaryColor }}
                        >
                          {s.waybill}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-neutral-700 whitespace-nowrap">
                        {formatServiceDisplayName(s.serviceType, siteConfig.companyName)}
                      </td>
                      <td className="py-3 px-4 text-neutral-700 whitespace-nowrap">
                        {s.originHub} → {s.destHub}
                      </td>
                      <td className="py-3 px-4 text-neutral-600 max-w-[200px] truncate">
                        {s.currentLocation}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                        <span className="text-neutral-400 mx-1.5">·</span>
                        <span className="text-neutral-500 capitalize">
                          {s.customsStatus.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-neutral-800 whitespace-nowrap">
                        {s.weightKg.toFixed(1)} kg
                      </td>
                      <td className="py-3 px-4 text-neutral-500 font-mono tabular-nums whitespace-nowrap">
                        {formatFirestoreTimestamp(s.updatedAt)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {isStaff && (
                            <button
                              type="button"
                              onClick={() => openUpdater(s)}
                              style={{ backgroundColor: siteConfig.accentColor }}
                              className="px-2.5 py-1.5 text-xs font-semibold text-neutral-950 rounded hover:opacity-90 transition-opacity cursor-pointer"
                            >
                              Update Tracking
                            </button>
                          )}
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => deleteShipmentRecord(s.waybill)}
                              className="p-1.5 text-neutral-400 hover:text-red-600 rounded cursor-pointer"
                              aria-label={`Delete ${s.waybill}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Real-Time Tracking Update Drawer/Modal */}
      {selectedShipment && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 rounded-xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="bg-neutral-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
              <div>
                <p className="text-xs font-mono" style={{ color: siteConfig.accentColor }}>
                  {selectedShipment.waybill}
                </p>
                <h3 className="text-base font-bold">Push Real-Time Tracking Scan</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedShipment(null)}
                className="p-1.5 text-neutral-300 hover:text-white rounded"
                aria-label="Close tracking updater"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePushUpdate} className="p-6 space-y-4 overflow-y-auto">
              {/* Isolated Private Contacts Summary */}
              <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 text-xs space-y-1">
                <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
                  Shipper &amp; Recipient Manifest
                </p>
                {loadingContact ? (
                  <p className="text-neutral-500">Loading manifest contacts...</p>
                ) : contactInfo ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                    <div>
                      <span className="text-neutral-500">Shipper: </span>
                      <span className="font-semibold text-neutral-900">{contactInfo.shipperName}</span>
                      <p className="text-neutral-500 truncate">{contactInfo.shipperEmail}</p>
                    </div>
                    <div>
                      <span className="text-neutral-500">Recipient: </span>
                      <span className="font-semibold text-neutral-900">{contactInfo.recipientName}</span>
                      <p className="text-neutral-500 truncate">{contactInfo.recipientEmail}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-neutral-500">No private contact manifest attached.</p>
                )}
                {!loadingContact && subscribers.length > 0 && (
                  <div className="pt-2 mt-2 border-t border-neutral-200">
                    <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-1">
                      Status Alert Subscribers ({subscribers.length})
                    </p>
                    <p className="text-neutral-700 break-words">
                      {subscribers.map((sub) => sub.email).join(', ')}
                    </p>
                  </div>
                )}
              </div>

              {feedback && (
                <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md p-3">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Workflow Stage
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as ShipmentStatus)}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white"
                  >
                    {[...WORKFLOW_STAGES, 'exception' as ShipmentStatus].map((st) => (
                      <option key={st} value={st}>
                        {SHIPMENT_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Customs Status
                  </label>
                  <select
                    value={nextCustoms}
                    onChange={(e) => setNextCustoms(e.target.value as CustomsStatus)}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white"
                  >
                    <option value="not_required">Not Required</option>
                    <option value="pending">Pending Inspection</option>
                    <option value="cleared">Cleared</option>
                    <option value="hold">Customs Hold</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Facility Hub Code
                  </label>
                  <select
                    value={nextHubCode}
                    onChange={(e) => {
                      const hub = GLOBAL_HUBS.find((h) => h.code === e.target.value);
                      setNextHubCode(e.target.value);
                      if (hub) setNextLocation(`${hub.city}, ${hub.country}`);
                    }}
                    className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 rounded-md bg-white"
                  >
                    {GLOBAL_HUBS.map((h) => (
                      <option key={h.code} value={h.code}>
                        {h.code} · {h.city}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Estimated Delivery
                  </label>
                  <input
                    type="text"
                    required
                    value={nextEta}
                    onChange={(e) => setNextEta(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Current Location String
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={nextLocation}
                    onChange={(e) => setNextLocation(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-neutral-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Public Scan Event Description
                </label>
                <textarea
                  rows={2}
                  value={scanNote}
                  onChange={(e) => setScanNote(e.target.value)}
                  placeholder="e.g. Cleared customs inspection and departed sortation hub."
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedShipment(null)}
                  className="px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 rounded-md"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  style={{ backgroundColor: siteConfig.primaryColor }}
                  className="px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 rounded-md cursor-pointer"
                >
                  {updating ? 'Publishing Scan...' : 'Publish Live Scan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
