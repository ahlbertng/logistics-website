import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Boxes,
  Globe,
  LayoutDashboard,
  PackagePlus,
  Settings,
  Truck,
  Users,
} from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  GLOBAL_HUBS,
  InventoryItem,
  ServiceAdvisory,
  Shipment,
  SHIPMENT_STATUS_META,
  UserProfile,
  WORKFLOW_STAGES,
} from '../types/logistics';
import { ShipmentsManager } from './dashboard/ShipmentsManager';
import { InventoryManager } from './dashboard/InventoryManager';
import { UsersManager } from './dashboard/UsersManager';
import { WebsiteControls } from './dashboard/WebsiteControls';

type DashboardTab = 'overview' | 'shipments' | 'inventory' | 'users' | 'website';

interface ControlTowerProps {
  onBackHome: () => void;
  onOpenNewShipment: () => void;
  onInspectWaybill: (waybill: string) => void;
}

export function ControlTower({
  onBackHome,
  onOpenNewShipment,
  onInspectWaybill,
}: ControlTowerProps) {
  const {
    user,
    userProfile,
    role,
    isStaff,
    isAdmin,
    authReady,
    siteConfig,
    signInWithGoogle,
  } = useFirebase();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [allAdvisories, setAllAdvisories] = useState<ServiceAdvisory[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setShipments([]);
      setInventory([]);
      setUsers([]);
      setAllAdvisories([]);
      setLoadingData(false);
      return;
    }

    setLoadingData(true);

    // 1. Shipments listener (Admin Control Tower)
    const unsubShipments = onSnapshot(
      collection(db, 'shipments'),
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as Shipment)
          .sort((a, b) => {
            const tA = (a.updatedAt as { seconds?: number })?.seconds ?? 0;
            const tB = (b.updatedAt as { seconds?: number })?.seconds ?? 0;
            return tB - tA;
          });
        setShipments(list);
        setLoadingData(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'shipments');
      }
    );

    // 2. Inventory listener (Admin Control Tower)
    const inventoryQuery = query(
      collection(db, 'inventory'),
      where('tenantScope', '==', 'global')
    );
    const unsubInventory = onSnapshot(
      inventoryQuery,
      (snap) => {
        setInventory(snap.docs.map((d) => d.data() as InventoryItem));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'inventory');
      }
    );

    // 3. Users & Advisories listeners (Admin Control Tower)
    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        setUsers(snap.docs.map((d) => d.data() as UserProfile));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'users');
      }
    );

    const unsubAdv = onSnapshot(
      collection(db, 'advisories'),
      (snap) => {
        setAllAdvisories(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ServiceAdvisory, 'id'>),
          }))
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'advisories');
      }
    );

    return () => {
      unsubShipments();
      unsubInventory();
      unsubUsers();
      unsubAdv();
    };
  }, [authReady, user, isAdmin]);

  if (!authReady) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-neutral-50 flex items-center justify-center p-8">
        <div className="space-y-3 text-center">
          <div
            className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin mx-auto"
            style={{
              borderColor: siteConfig.primaryColor,
              borderTopColor: 'transparent',
            }}
          />
          <p className="text-sm text-neutral-600">Verifying administrator credentials...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-neutral-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-neutral-200 rounded-xl p-8 space-y-6">
          <div
            className="w-12 h-12 rounded-lg flex items-center justify-center text-neutral-950"
            style={{ backgroundColor: siteConfig.accentColor }}
          >
            <Globe className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-neutral-900">
              Administrator Sign-In
            </h1>
            <p className="text-sm text-neutral-600 leading-relaxed">
              The {siteConfig.companyName} Logistics Control Tower is restricted to authorized administrators. Sign in with an administrator Google account to continue.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={signInWithGoogle}
              style={{ backgroundColor: siteConfig.primaryColor }}
              className="flex-1 py-3 px-4 text-white text-sm font-semibold rounded-md hover:opacity-90 transition-opacity cursor-pointer"
            >
              Admin Sign In
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="py-3 px-4 border border-neutral-300 hover:border-neutral-900 text-neutral-800 text-sm font-semibold rounded-md transition-colors cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-neutral-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-neutral-200 rounded-xl p-8 space-y-5">
          <div
            className="w-12 h-12 rounded-lg bg-red-50 flex items-center justify-center"
            style={{ color: siteConfig.primaryColor }}
          >
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-neutral-900">
              Administrator Privileges Required
            </h1>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Signed in as <span className="font-semibold text-neutral-900">{user.email}</span> ({role}). Access to the Control Tower is restricted to administrator accounts.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="w-full py-3 px-4 bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
          >
            Return to {siteConfig.companyName} Storefront
          </button>
        </div>
      </div>
    );
  }

  const navItems: Array<{
    id: DashboardTab;
    label: string;
    icon: typeof LayoutDashboard;
    adminOnly?: boolean;
  }> = [
    { id: 'overview', label: 'Global Overview', icon: LayoutDashboard },
    { id: 'shipments', label: 'Shipments & Tracking', icon: Truck },
    { id: 'inventory', label: 'Warehouse Inventory', icon: Boxes },
    { id: 'users', label: 'User Management', icon: Users, adminOnly: true },
    { id: 'website', label: 'Website & Brand Controls', icon: Settings, adminOnly: true },
  ];

  const visibleNav = navItems.filter((item) => !item.adminOnly || isAdmin);

  // Compute KPI metrics
  const inTransitCount = shipments.filter(
    (s) => s.status === 'in_transit' || s.status === 'out_for_delivery' || s.status === 'hub_sorted'
  ).length;
  const customsOrExceptionCount = shipments.filter(
    (s) => s.status === 'customs_clearance' || s.status === 'exception' || s.customsStatus === 'hold'
  ).length;
  const deliveredCount = shipments.filter((s) => s.status === 'delivered').length;
  const totalInventoryUnits = inventory.reduce((sum, item) => sum + item.quantityOnHand, 0);
  const lowStockCount = inventory.filter((item) => item.status !== 'optimal').length;

  const activeTabLabel = visibleNav.find((n) => n.id === activeTab)?.label || 'Global Overview';

  return (
    <div className="min-h-[calc(100vh-64px)] bg-neutral-50 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] lg:flex-col bg-white border-r border-neutral-200 shrink-0">
        <div className="p-5 border-b border-neutral-100 space-y-1">
          <p className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
            Control Tower Workspace
          </p>
          <p className="text-sm font-bold text-neutral-900 truncate">
            {userProfile?.displayName || user.displayName}
          </p>
          <p className="text-xs text-neutral-500 capitalize">
            Role: {role} · Hub {userProfile?.hubCode || 'CVG-US-01'}
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                style={active ? { backgroundColor: siteConfig.accentColor } : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  active
                    ? 'text-neutral-950 font-semibold'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-100">
          <button
            type="button"
            onClick={onBackHome}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-md transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to {siteConfig.companyName} Storefront</span>
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Breadcrumb Bar + Mobile Tabs */}
        <div className="bg-white border-b border-neutral-200 px-4 sm:px-8 py-4 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-neutral-500">
                {siteConfig.companyName} Control Tower <span aria-hidden="true">/</span>{' '}
                <span className="text-neutral-900 font-semibold">{activeTabLabel}</span>
              </p>
              <h1 className="text-lg sm:text-xl font-bold text-neutral-900 truncate mt-0.5">
                {activeTabLabel}
              </h1>
            </div>

            <button
              type="button"
              onClick={onOpenNewShipment}
              style={{ backgroundColor: siteConfig.primaryColor }}
              className="inline-flex items-center gap-2 px-4 py-2 text-white text-xs font-semibold rounded-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PackagePlus className="w-4 h-4" />
              <span>Dispatch Shipment</span>
            </button>
          </div>

          {/* Mobile Horizontal Tab Switcher */}
          <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-1">
            {visibleNav.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  style={active ? { backgroundColor: siteConfig.accentColor } : undefined}
                  className={`px-3 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 min-h-[40px] ${
                    active ? 'text-neutral-950' : 'bg-neutral-100 text-neutral-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Viewport Body */}
        <div className="p-4 sm:p-8 max-w-[1440px] w-full mx-auto space-y-8">
          {loadingData ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-28 bg-white border border-neutral-200 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  {/* 4-Column Tabular KPI Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-1.5">
                      <p className="text-xs text-neutral-500">Total Active Waybills</p>
                      <p className="text-2xl font-extrabold text-neutral-900 font-mono tabular-nums">
                        {shipments.length}
                      </p>
                      <p className="text-xs text-emerald-700 font-medium">
                        {deliveredCount} completed deliveries
                      </p>
                    </div>

                    <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-1.5">
                      <p className="text-xs text-neutral-500">In-Transit &amp; Hub Sort</p>
                      <p className="text-2xl font-extrabold text-neutral-900 font-mono tabular-nums">
                        {inTransitCount}
                      </p>
                      <p className="text-xs text-neutral-600">
                        Active air &amp; ground linehaul
                      </p>
                    </div>

                    <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-1.5">
                      <p className="text-xs text-neutral-500">Customs &amp; Exceptions</p>
                      <p
                        className="text-2xl font-extrabold font-mono tabular-nums"
                        style={{ color: siteConfig.primaryColor }}
                      >
                        {customsOrExceptionCount}
                      </p>
                      <p className="text-xs text-neutral-600">
                        Requires broker or operator action
                      </p>
                    </div>

                    <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-1.5">
                      <p className="text-xs text-neutral-500">Warehouse Inventory Units</p>
                      <p className="text-2xl font-extrabold text-neutral-900 font-mono tabular-nums">
                        {totalInventoryUnits.toLocaleString()}
                      </p>
                      <p className="text-xs text-amber-700 font-medium flex items-center gap-1">
                        {lowStockCount > 0 && <AlertTriangle className="w-3.5 h-3.5" />}
                        <span>{lowStockCount} SKUs below reorder threshold</span>
                      </p>
                    </div>
                  </div>

                  {/* Global Shipping Workflow Pipeline */}
                  <div className="bg-white border border-neutral-200 rounded-lg p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-neutral-900">
                          Global Shipping Workflow Pipeline
                        </h2>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          Live distribution of shipments across end-to-end fulfillment stages.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('shipments')}
                        style={{ color: siteConfig.primaryColor }}
                        className="text-xs font-semibold hover:underline self-start sm:self-auto cursor-pointer"
                      >
                        Manage All Waybills →
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                      {WORKFLOW_STAGES.map((stage) => {
                        const count = shipments.filter((s) => s.status === stage).length;
                        const meta = SHIPMENT_STATUS_META[stage];
                        return (
                          <button
                            key={stage}
                            type="button"
                            onClick={() => setActiveTab('shipments')}
                            className="text-left border border-neutral-200 hover:border-neutral-400 rounded-lg p-3.5 space-y-2 transition-colors cursor-pointer"
                          >
                            <p className="text-2xl font-extrabold text-neutral-900 font-mono tabular-nums">
                              {count}
                            </p>
                            <p className="text-xs font-medium text-neutral-700 leading-tight">
                              {meta.label}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Regional Hub Visibility Grid */}
                  <div className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
                    <h2 className="text-base font-bold text-neutral-900">
                      Global Gateway &amp; Inventory Hub Matrix
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {GLOBAL_HUBS.map((hub) => {
                        const outbound = shipments.filter((s) => s.originHub === hub.code).length;
                        const inbound = shipments.filter((s) => s.destHub === hub.code).length;
                        const hubSkus = inventory.filter((i) => i.hubCode === hub.code).length;
                        return (
                          <div
                            key={hub.code}
                            className="border border-neutral-200 rounded-lg p-4 space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-mono font-bold text-neutral-900">
                                {hub.code}
                              </span>
                              <span className="text-[11px] text-neutral-500">{hub.region}</span>
                            </div>
                            <p className="text-sm font-semibold text-neutral-900">{hub.city}</p>
                            <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-600 font-mono tabular-nums">
                              <span>Out: {outbound}</span>
                              <span>In: {inbound}</span>
                              <span>SKUs: {hubSkus}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'shipments' && (
                <ShipmentsManager
                  shipments={shipments}
                  siteConfig={siteConfig}
                  isStaff={isStaff}
                  isAdmin={isAdmin}
                  onOpenNewShipment={onOpenNewShipment}
                  onInspectWaybill={onInspectWaybill}
                />
              )}

              {activeTab === 'inventory' && (
                <InventoryManager
                  items={inventory}
                  siteConfig={siteConfig}
                  isStaff={isStaff}
                  isAdmin={isAdmin}
                />
              )}

              {activeTab === 'users' && isAdmin && (
                <UsersManager users={users} currentUserUid={user.uid} />
              )}

              {activeTab === 'website' && isAdmin && (
                <WebsiteControls
                  siteConfig={siteConfig}
                  allAdvisories={allAdvisories}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
