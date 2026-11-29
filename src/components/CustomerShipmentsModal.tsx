import { useEffect, useState } from 'react';
import { Package, PackagePlus, Search, X } from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  formatServiceDisplayName,
  Shipment,
  SHIPMENT_STATUS_META,
} from '../types/logistics';

interface CustomerShipmentsModalProps {
  open: boolean;
  onClose: () => void;
  onTrackWaybill: (waybill: string) => void;
  onCreateShipment: () => void;
}

export function CustomerShipmentsModal({
  open,
  onClose,
  onTrackWaybill,
  onCreateShipment,
}: CustomerShipmentsModalProps) {
  const { user, siteConfig, signInWithGoogle } = useFirebase();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !user) {
      setShipments([]);
      return;
    }
    setLoading(true);
    const q = query(
      collection(db, 'shipments'),
      where('ownerId', '==', user.uid)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as Shipment)
          .sort((a, b) => {
            const tA = (a.updatedAt as { seconds?: number })?.seconds ?? 0;
            const tB = (b.updatedAt as { seconds?: number })?.seconds ?? 0;
            return tB - tA;
          });
        setShipments(list);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'shipments');
      }
    );
    return () => unsub();
  }, [open, user]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white border border-neutral-200 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        <div
          className="px-6 py-4 flex items-center justify-between shrink-0"
          style={{ backgroundColor: siteConfig.accentColor }}
        >
          <div className="flex items-center gap-2.5">
            <Package className="w-5 h-5 text-neutral-950" />
            <h3 className="text-base font-bold text-neutral-950">
              My {siteConfig.companyName} Shipments
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-neutral-800 hover:bg-black/10 rounded-md"
            aria-label="Close my shipments"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {!user ? (
            <div className="space-y-4 py-4">
              <p className="text-sm text-neutral-700 leading-relaxed">
                Sign in with your Google account to view waybills you have booked, monitor live delivery progress, and dispatch new shipments.
              </p>
              <button
                type="button"
                onClick={signInWithGoogle}
                style={{ backgroundColor: siteConfig.primaryColor }}
                className="w-full py-3 text-white text-sm font-semibold rounded-md hover:opacity-90 transition-opacity cursor-pointer"
              >
                Sign In with Google
              </button>
            </div>
          ) : loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-16 bg-neutral-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : shipments.length === 0 ? (
            <div className="py-10 text-center space-y-4">
              <Package className="w-8 h-8 text-neutral-400 mx-auto" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-neutral-900">No booked shipments yet</h4>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                  Create your first {siteConfig.companyName} waybill to track parcels and freight from pickup to delivery.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCreateShipment();
                }}
                style={{ backgroundColor: siteConfig.primaryColor }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-white text-xs font-semibold rounded-md hover:opacity-90 transition-opacity cursor-pointer"
              >
                <PackagePlus className="w-4 h-4" />
                <span>Create First Shipment</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {shipments.map((s) => {
                const meta = SHIPMENT_STATUS_META[s.status];
                return (
                  <div
                    key={s.waybill}
                    className="border border-neutral-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-neutral-900">{s.waybill}</span>
                        <span className="text-neutral-400">·</span>
                        <span className="text-neutral-600">
                          {formatServiceDisplayName(s.serviceType, siteConfig.companyName)}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-neutral-900">
                        {s.originCity} → {s.destCity}
                      </p>
                      <p className="text-xs text-neutral-500">
                        <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                        <span className="mx-1.5">·</span>
                        <span>ETA: {s.estimatedDelivery}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onTrackWaybill(s.waybill);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 text-white rounded-md whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>Track Live</span>
                    </button>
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
