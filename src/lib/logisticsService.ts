import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  AdvisorySeverity,
  computeInventoryStatus,
  CustomsStatus,
  DEFAULT_SITE_CONFIG,
  EMAIL_REGEX,
  FIELD_LIMITS,
  InventoryItem,
  sanitizeId,
  sanitizeStr,
  ServiceAdvisory,
  Shipment,
  ShipmentContact,
  ShipmentMilestone,
  ShipmentNotification,
  ShipmentServiceType,
  ShipmentStatus,
  SiteConfig,
  UserProfile,
  UserRole,
  UserStatus,
} from '../types/logistics';

export function formatFirestoreTimestamp(ts: unknown): string {
  if (!ts) return 'Pending';
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    const d = (ts as { toDate: () => Date }).toDate();
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  if (ts instanceof Date) {
    return ts.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return String(ts);
}

export async function lookupShipmentByWaybill(waybillInput: string): Promise<{
  shipment: Shipment | null;
  milestones: ShipmentMilestone[];
}> {
  const waybill = sanitizeId(waybillInput.toUpperCase(), FIELD_LIMITS.waybillMax);
  if (!waybill || waybill.length < FIELD_LIMITS.waybillMin) {
    return { shipment: null, milestones: [] };
  }

  const shipmentPath = `shipments/${waybill}`;
  let shipmentSnap;
  try {
    shipmentSnap = await getDoc(doc(db, 'shipments', waybill));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, shipmentPath);
  }

  if (!shipmentSnap.exists()) {
    return { shipment: null, milestones: [] };
  }

  const shipment = shipmentSnap.data() as Shipment;
  const milestonesPath = `shipments/${waybill}/milestones`;
  try {
    const q = query(
      collection(db, 'shipments', waybill, 'milestones'),
      where('isPublic', '==', true),
      orderBy('createdAt', 'desc')
    );
    const msSnap = await getDocs(q);
    const milestones = msSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ShipmentMilestone, 'id'>),
    }));
    return { shipment, milestones };
  } catch (error) {
    // Fallback without composite index if needed, or query by isPublic only and sort client-side
    try {
      const qFallback = query(
        collection(db, 'shipments', waybill, 'milestones'),
        where('isPublic', '==', true)
      );
      const msSnap = await getDocs(qFallback);
      const milestones = msSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ShipmentMilestone, 'id'>) }))
        .sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number })?.seconds ?? 0;
          const tB = (b.createdAt as { seconds?: number })?.seconds ?? 0;
          return tB - tA;
        });
      return { shipment, milestones };
    } catch (innerErr) {
      handleFirestoreError(innerErr ?? error, OperationType.LIST, milestonesPath);
    }
  }
}

export interface CreateShipmentInput {
  waybill?: string;
  waybillPrefix?: string;
  serviceType: ShipmentServiceType;
  originCity: string;
  originCountry: string;
  originHub: string;
  destCity: string;
  destCountry: string;
  destHub: string;
  weightKg: number;
  pieces: number;
  estimatedDelivery: string;
  skuCode?: string;
  shipperName: string;
  shipperEmail: string;
  recipientName: string;
  recipientEmail: string;
  isStaffCreation?: boolean;
  initialStatus?: ShipmentStatus;
  initialCustoms?: CustomsStatus;
}

export async function getShipmentContact(waybill: string): Promise<ShipmentContact | null> {
  const cleanId = sanitizeId(waybill, FIELD_LIMITS.waybillMax);
  try {
    const snap = await getDoc(doc(db, 'shipments', cleanId, 'private', 'contacts'));
    return snap.exists() ? (snap.data() as ShipmentContact) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `shipments/${cleanId}/private/contacts`);
  }
}

export async function subscribeShipmentEmailUpdates(params: {
  waybill: string;
  email: string;
  currentStatus: ShipmentStatus;
}): Promise<string> {
  const waybill = sanitizeId(params.waybill.toUpperCase(), FIELD_LIMITS.waybillMax);
  if (!waybill || waybill.length < FIELD_LIMITS.waybillMin) {
    throw new Error('Invalid waybill identifier.');
  }

  const cleanEmail = sanitizeStr(params.email.toLowerCase(), FIELD_LIMITS.emailMax);
  if (cleanEmail.length < 5 || !EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  const currentUser = auth.currentUser;
  const subscriberUid =
    currentUser && currentUser.emailVerified ? currentUser.uid : 'guest';
  const notificationId = `ntf_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
  const path = `shipments/${waybill}/notifications/${notificationId}`;

  const payload: Omit<ShipmentNotification, 'id'> = {
    shipmentId: waybill,
    email: cleanEmail,
    subscriberUid,
    notifyOnStatusChange: true,
    active: true,
    lastNotifiedStatus: params.currentStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'shipments', waybill, 'notifications', notificationId), payload);
    return notificationId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getShipmentNotifications(waybill: string): Promise<ShipmentNotification[]> {
  const cleanId = sanitizeId(waybill.toUpperCase(), FIELD_LIMITS.waybillMax);
  const path = `shipments/${cleanId}/notifications`;
  try {
    const snap = await getDocs(collection(db, 'shipments', cleanId, 'notifications'));
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ShipmentNotification, 'id'>),
      }))
      .sort((a, b) => {
        const tA = (a.createdAt as { seconds?: number })?.seconds ?? 0;
        const tB = (b.createdAt as { seconds?: number })?.seconds ?? 0;
        return tB - tA;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createShipmentRecord(input: CreateShipmentInput): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication required to create a shipment.');

  const randomDigits = Math.floor(10000000 + Math.random() * 90000000);
  const countryPrefix = sanitizeId(input.originCountry.slice(0, 2).toUpperCase(), 2) || 'US';
  const brandPrefix = (input.waybillPrefix || 'DHL').replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 10) || 'DHL';
  const waybill = sanitizeId(
    input.waybill ? input.waybill.toUpperCase() : `${brandPrefix}-${countryPrefix}-${randomDigits}`,
    FIELD_LIMITS.waybillMax
  );

  const status: ShipmentStatus = input.isStaffCreation && input.initialStatus ? input.initialStatus : 'label_created';
  const customsStatus: CustomsStatus = input.isStaffCreation && input.initialCustoms ? input.initialCustoms : 'not_required';
  const currentLocation = sanitizeStr(`${input.originCity}, ${input.originCountry}`, FIELD_LIMITS.locationMax);

  const shipmentPayload: Record<string, unknown> = {
    waybill,
    serviceType: input.serviceType,
    originCity: sanitizeStr(input.originCity, FIELD_LIMITS.cityMax),
    originCountry: sanitizeStr(input.originCountry, FIELD_LIMITS.countryMax),
    originHub: sanitizeStr(input.originHub, FIELD_LIMITS.hubCodeMax),
    destCity: sanitizeStr(input.destCity, FIELD_LIMITS.cityMax),
    destCountry: sanitizeStr(input.destCountry, FIELD_LIMITS.countryMax),
    destHub: sanitizeStr(input.destHub, FIELD_LIMITS.hubCodeMax),
    status,
    currentLocation,
    weightKg: Math.max(0.1, Math.min(100000, Number(input.weightKg) || 1)),
    pieces: Math.max(1, Math.min(10000, Math.round(Number(input.pieces) || 1))),
    estimatedDelivery: sanitizeStr(input.estimatedDelivery, 40),
    customsStatus,
    ownerId: user.uid,
    visibility: 'public_trackable',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.skuCode && input.skuCode.trim()) {
    shipmentPayload.skuCode = sanitizeId(input.skuCode.toUpperCase(), FIELD_LIMITS.skuMax);
  }

  try {
    await setDoc(doc(db, 'shipments', waybill), shipmentPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `shipments/${waybill}`);
  }

  const contactPayload: ShipmentContact = {
    shipmentId: waybill,
    ownerId: user.uid,
    shipperName: sanitizeStr(input.shipperName, FIELD_LIMITS.displayNameMax),
    shipperEmail: sanitizeStr(input.shipperEmail, FIELD_LIMITS.emailMax),
    recipientName: sanitizeStr(input.recipientName, FIELD_LIMITS.displayNameMax),
    recipientEmail: sanitizeStr(input.recipientEmail, FIELD_LIMITS.emailMax),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const milestoneId = `ms_${Date.now()}`;
  const milestonePayload: Omit<ShipmentMilestone, 'id'> = {
    shipmentId: waybill,
    status,
    location: currentLocation,
    hubCode: sanitizeStr(input.originHub, FIELD_LIMITS.hubCodeMax),
    description:
      status === 'label_created'
        ? 'Electronic shipping information received and waybill generated.'
        : 'Shipment registered in global control tower.',
    operatorId: user.uid,
    isPublic: true,
    createdAt: serverTimestamp(),
  };

  try {
    await Promise.all([
      setDoc(doc(db, 'shipments', waybill, 'private', 'contacts'), contactPayload),
      setDoc(doc(db, 'shipments', waybill, 'milestones', milestoneId), milestonePayload),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `shipments/${waybill}/milestones/${milestoneId}`);
  }

  return waybill;
}

export async function pushShipmentTrackingUpdate(params: {
  waybill: string;
  status: ShipmentStatus;
  location: string;
  hubCode: string;
  description: string;
  customsStatus: CustomsStatus;
  estimatedDelivery: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication required.');

  const waybill = sanitizeId(params.waybill, FIELD_LIMITS.waybillMax);
  const location = sanitizeStr(params.location, FIELD_LIMITS.locationMax);
  const hubCode = sanitizeStr(params.hubCode, FIELD_LIMITS.hubCodeMax);
  const description = sanitizeStr(params.description, FIELD_LIMITS.descriptionMax);
  const estimatedDelivery = sanitizeStr(params.estimatedDelivery, 40);

  try {
    await updateDoc(doc(db, 'shipments', waybill), {
      status: params.status,
      currentLocation: location,
      customsStatus: params.customsStatus,
      estimatedDelivery,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `shipments/${waybill}`);
  }

  const milestoneId = `ms_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  try {
    await setDoc(doc(db, 'shipments', waybill, 'milestones', milestoneId), {
      shipmentId: waybill,
      status: params.status,
      location,
      hubCode,
      description,
      operatorId: user.uid,
      isPublic: true,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `shipments/${waybill}/milestones/${milestoneId}`);
  }
}

export async function deleteShipmentRecord(waybill: string): Promise<void> {
  const id = sanitizeId(waybill, FIELD_LIMITS.waybillMax);
  try {
    await deleteDoc(doc(db, 'shipments', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `shipments/${id}`);
  }
}

export async function upsertInventoryItem(input: {
  sku: string;
  name: string;
  category: string;
  hubCode: string;
  hubCity: string;
  quantityOnHand: number;
  quantityReserved: number;
  reorderPoint: number;
  unitValueUsd: number;
  lotNumber: string;
  isNew: boolean;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication required.');

  const sku = sanitizeId(input.sku.toUpperCase(), FIELD_LIMITS.skuMax);
  const qtyOnHand = Math.max(0, Math.round(input.quantityOnHand));
  const qtyReserved = Math.max(0, Math.round(input.quantityReserved));
  const reorderPoint = Math.max(0, Math.round(input.reorderPoint));
  const status = computeInventoryStatus(qtyOnHand, reorderPoint);

  const payload = {
    sku,
    name: sanitizeStr(input.name, FIELD_LIMITS.itemNameMax),
    category: sanitizeStr(input.category, FIELD_LIMITS.categoryMax),
    hubCode: sanitizeStr(input.hubCode, FIELD_LIMITS.hubCodeMax),
    hubCity: sanitizeStr(input.hubCity, FIELD_LIMITS.cityMax),
    quantityOnHand: qtyOnHand,
    quantityReserved: qtyReserved,
    reorderPoint,
    unitValueUsd: Math.max(0, Number(input.unitValueUsd) || 0),
    lotNumber: sanitizeStr(input.lotNumber, 40),
    status,
    updatedBy: user.uid,
    tenantScope: 'global' as const,
    updatedAt: serverTimestamp(),
  };

  try {
    if (input.isNew) {
      await setDoc(doc(db, 'inventory', sku), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'inventory', sku), payload);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      input.isNew ? OperationType.CREATE : OperationType.UPDATE,
      `inventory/${sku}`
    );
  }
}

export async function adjustInventoryStock(
  item: InventoryItem,
  deltaOnHand: number,
  deltaReserved = 0
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication required.');

  const nextOnHand = Math.max(0, Math.round(item.quantityOnHand + deltaOnHand));
  const nextReserved = Math.max(0, Math.round(item.quantityReserved + deltaReserved));
  const nextStatus = computeInventoryStatus(nextOnHand, item.reorderPoint);

  try {
    await updateDoc(doc(db, 'inventory', item.sku), {
      quantityOnHand: nextOnHand,
      quantityReserved: nextReserved,
      status: nextStatus,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inventory/${item.sku}`);
  }
}

export async function deleteInventoryItem(sku: string): Promise<void> {
  const id = sanitizeId(sku, FIELD_LIMITS.skuMax);
  try {
    await deleteDoc(doc(db, 'inventory', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inventory/${id}`);
  }
}

export async function updateUserRoleAndAccess(params: {
  targetUser: UserProfile;
  role: UserRole;
  status: UserStatus;
  hubCode: string;
  department: string;
}): Promise<void> {
  const adminUser = auth.currentUser;
  if (!adminUser) throw new Error('Authentication required.');

  const { targetUser, role, status, hubCode, department } = params;
  const uid = targetUser.uid;

  try {
    await updateDoc(doc(db, 'users', uid), {
      role,
      status,
      hubCode: sanitizeStr(hubCode, FIELD_LIMITS.hubCodeMax),
      department: sanitizeStr(department, FIELD_LIMITS.departmentMax),
      updatedAt: serverTimestamp(),
    });

    const adminRef = doc(db, 'admins', uid);
    const operatorRef = doc(db, 'operators', uid);

    if (role === 'admin' && status === 'active') {
      await setDoc(adminRef, {
        uid,
        email: targetUser.email,
        grantedBy: adminUser.uid,
        createdAt: serverTimestamp(),
      });
      await deleteDoc(operatorRef).catch(() => {});
    } else if (role === 'operator' && status === 'active') {
      await setDoc(operatorRef, {
        uid,
        hubCode: sanitizeStr(hubCode, FIELD_LIMITS.hubCodeMax),
        grantedBy: adminUser.uid,
        createdAt: serverTimestamp(),
      });
      if (uid !== adminUser.uid) {
        await deleteDoc(adminRef).catch(() => {});
      }
    } else {
      if (uid !== adminUser.uid) {
        await deleteDoc(adminRef).catch(() => {});
      }
      await deleteDoc(operatorRef).catch(() => {});
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function saveSiteConfig(config: Omit<SiteConfig, 'updatedBy' | 'updatedAt'>): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication required.');

  const cleanPrefix = config.waybillPrefix.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, FIELD_LIMITS.waybillPrefixMax);
  const hexOk = (val: string, fallback: string) => (/^#[0-9A-Fa-f]{6}$/.test(val.trim()) ? val.trim() : fallback);

  const payload = {
    companyName: sanitizeStr(config.companyName, FIELD_LIMITS.companyNameMax) || DEFAULT_SITE_CONFIG.companyName,
    companyTagline: sanitizeStr(config.companyTagline, FIELD_LIMITS.companyTaglineMax) || DEFAULT_SITE_CONFIG.companyTagline,
    regionLabel: sanitizeStr(config.regionLabel, FIELD_LIMITS.regionLabelMax) || DEFAULT_SITE_CONFIG.regionLabel,
    waybillPrefix: cleanPrefix.length >= 2 ? cleanPrefix : DEFAULT_SITE_CONFIG.waybillPrefix,
    primaryColor: hexOk(config.primaryColor, DEFAULT_SITE_CONFIG.primaryColor),
    accentColor: hexOk(config.accentColor, DEFAULT_SITE_CONFIG.accentColor),
    supportEmail: sanitizeStr(config.supportEmail, FIELD_LIMITS.emailMax) || DEFAULT_SITE_CONFIG.supportEmail,
    supportPhone: sanitizeStr(config.supportPhone, FIELD_LIMITS.supportPhoneMax) || DEFAULT_SITE_CONFIG.supportPhone,
    footerCopyright: sanitizeStr(config.footerCopyright, FIELD_LIMITS.footerCopyrightMax) || DEFAULT_SITE_CONFIG.footerCopyright,
    expressLabel: sanitizeStr(config.expressLabel, FIELD_LIMITS.divisionLabelMax) || DEFAULT_SITE_CONFIG.expressLabel,
    forwardingLabel: sanitizeStr(config.forwardingLabel, FIELD_LIMITS.divisionLabelMax) || DEFAULT_SITE_CONFIG.forwardingLabel,
    supplyChainLabel: sanitizeStr(config.supplyChainLabel, FIELD_LIMITS.divisionLabelMax) || DEFAULT_SITE_CONFIG.supplyChainLabel,
    sustainabilityLabel: sanitizeStr(config.sustainabilityLabel, FIELD_LIMITS.divisionLabelMax) || DEFAULT_SITE_CONFIG.sustainabilityLabel,
    heroHeadline: sanitizeStr(config.heroHeadline, FIELD_LIMITS.heroHeadlineMax),
    heroSubheadline: sanitizeStr(config.heroSubheadline, FIELD_LIMITS.heroSubheadlineMax),
    announcementBanner: sanitizeStr(config.announcementBanner, FIELD_LIMITS.bannerMax),
    expressRatePerKg: Math.max(1, Math.min(1000, Number(config.expressRatePerKg) || 18.5)),
    forwardingRatePerKg: Math.max(1, Math.min(1000, Number(config.forwardingRatePerKg) || 7.2)),
    groundRatePerKg: Math.max(1, Math.min(1000, Number(config.groundRatePerKg) || 4.1)),
    onTimeSlaPercent: Math.max(50, Math.min(100, Number(config.onTimeSlaPercent) || 99.4)),
    updatedBy: user.uid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'siteConfig', 'global'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteConfig/global');
  }
}

export async function saveServiceAdvisory(input: {
  id?: string;
  title: string;
  summary: string;
  region: string;
  severity: AdvisorySeverity;
  active: boolean;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication required.');

  const id = input.id ? sanitizeId(input.id, 64) : `adv_${Date.now()}`;
  const isNew = !input.id;

  const payload = {
    title: sanitizeStr(input.title, FIELD_LIMITS.advisoryTitleMax),
    summary: sanitizeStr(input.summary, FIELD_LIMITS.advisorySummaryMax),
    region: sanitizeStr(input.region, 60),
    severity: input.severity,
    active: input.active,
    updatedBy: user.uid,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'advisories', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'advisories', id), payload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `advisories/${id}`);
  }
}

export async function deleteServiceAdvisory(id: string): Promise<void> {
  const cleanId = sanitizeId(id, 64);
  try {
    await deleteDoc(doc(db, 'advisories', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `advisories/${cleanId}`);
  }
}

export async function seedInitialNetworkData(force = false): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) return false;

  if (!force) {
    try {
      const cfgSnap = await getDoc(doc(db, 'siteConfig', 'global'));
      if (cfgSnap.exists()) return false;
    } catch {
      // proceed to seed if unreadable/empty
    }
  }

  try {
    // 1. Site Config
    await setDoc(doc(db, 'siteConfig', 'global'), {
      ...DEFAULT_SITE_CONFIG,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });

    // 2. Advisories
    const advisories = [
      {
        id: 'adv_us_ace_clearance',
        title: 'US ACE Automated Express Clearance Active',
        summary:
          'Pre-arrival electronic customs filings through Cincinnati (CVG) and Los Angeles (LAX) gateways are clearing in under 90 minutes for compliant commercial invoices.',
        region: 'North America',
        severity: 'info' as AdvisorySeverity,
        active: true,
      },
      {
        id: 'adv_eu_ics2_compliance',
        title: 'EU ICS2 Release 3 Air & Ocean Filing Mandate',
        summary:
          'Shippers dispatching freight into Germany (LEJ) and EU gateways must include 6-digit HS commodity codes and EORI identifiers on all electronic air waybills.',
        region: 'Europe',
        severity: 'warning' as AdvisorySeverity,
        active: true,
      },
      {
        id: 'adv_apac_typhoon_reroute',
        title: 'APAC Trans-Pacific Air Cargo Capacity Update',
        summary:
          'Additional B777F freighter rotations added between Singapore (SIN), Hong Kong (HKG), and Cincinnati (CVG) to support seasonal electronics fulfillment.',
        region: 'Asia Pacific',
        severity: 'info' as AdvisorySeverity,
        active: true,
      },
    ];

    const batch1 = writeBatch(db);
    for (const adv of advisories) {
      batch1.set(doc(db, 'advisories', adv.id), {
        title: adv.title,
        summary: adv.summary,
        region: adv.region,
        severity: adv.severity,
        active: adv.active,
        updatedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // 3. Inventory Items
    const inventorySeeds = [
      {
        sku: 'SKU-MED-401',
        name: 'Cryo-Insulated Biologics Shipper Containers',
        category: 'Cold Chain Packaging',
        hubCode: 'CVG-US-01',
        hubCity: 'Cincinnati, OH',
        quantityOnHand: 420,
        quantityReserved: 65,
        reorderPoint: 150,
        unitValueUsd: 148.0,
        lotNumber: 'LOT-2026-CVG88',
      },
      {
        sku: 'SKU-SEMI-902',
        name: 'Wafer Transport Nitrogen Purge Cases',
        category: 'Semiconductor Logistics',
        hubCode: 'SIN-SG-01',
        hubCity: 'Singapore Changi',
        quantityOnHand: 38,
        quantityReserved: 24,
        reorderPoint: 50,
        unitValueUsd: 890.0,
        lotNumber: 'LOT-2026-SIN14',
      },
      {
        sku: 'SKU-AUTO-215',
        name: 'EV High-Voltage Battery Safety Crates',
        category: 'Dangerous Goods',
        hubCode: 'LEJ-DE-02',
        hubCity: 'Leipzig',
        quantityOnHand: 185,
        quantityReserved: 30,
        reorderPoint: 60,
        unitValueUsd: 410.5,
        lotNumber: 'LOT-2026-LEJ09',
      },
      {
        sku: 'SKU-RFID-770',
        name: 'Active GPS/BLE IoT Smart Pallet Trackers',
        category: 'Telemetry Hardware',
        hubCode: 'LAX-US-02',
        hubCity: 'Los Angeles, CA',
        quantityOnHand: 1240,
        quantityReserved: 310,
        reorderPoint: 250,
        unitValueUsd: 64.0,
        lotNumber: 'LOT-2026-LAX41',
      },
      {
        sku: 'SKU-PHARMA-118',
        name: 'WHO GDP Phase-Change Thermal Liners',
        category: 'Life Sciences',
        hubCode: 'LHR-GB-01',
        hubCity: 'London Heathrow',
        quantityOnHand: 0,
        quantityReserved: 0,
        reorderPoint: 120,
        unitValueUsd: 52.0,
        lotNumber: 'LOT-2026-LHR02',
      },
    ];

    for (const item of inventorySeeds) {
      batch1.set(doc(db, 'inventory', item.sku), {
        ...item,
        status: computeInventoryStatus(item.quantityOnHand, item.reorderPoint),
        updatedBy: user.uid,
        tenantScope: 'global',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // 4. Shipments
    const shipmentSeeds: Array<{
      shipment: Omit<Shipment, 'ownerId' | 'visibility' | 'createdAt' | 'updatedAt'>;
      milestones: Array<{ status: ShipmentStatus; location: string; hubCode: string; description: string }>;
    }> = [
      {
        shipment: {
          waybill: 'DHL-US-84920144',
          serviceType: 'DHL Express Worldwide',
          originCity: 'Leipzig',
          originCountry: 'Germany',
          originHub: 'LEJ-DE-02',
          destCity: 'Cincinnati, OH',
          destCountry: 'United States',
          destHub: 'CVG-US-01',
          status: 'out_for_delivery',
          currentLocation: 'Cincinnati Hub Facility, OH, USA',
          weightKg: 14.8,
          pieces: 2,
          estimatedDelivery: 'Today by 17:30 EST',
          customsStatus: 'cleared',
          skuCode: 'SKU-AUTO-215',
        },
        milestones: [
          {
            status: 'out_for_delivery',
            location: 'Cincinnati Delivery Station, OH',
            hubCode: 'CVG-US-01',
            description: 'With DHL Express courier for final-mile delivery.',
          },
          {
            status: 'customs_clearance',
            location: 'CVG Americas Superhub, OH',
            hubCode: 'CVG-US-01',
            description: 'US CBP ACE customs clearance completed and released.',
          },
          {
            status: 'in_transit',
            location: 'LEJ European Air Hub, Germany',
            hubCode: 'LEJ-DE-02',
            description: 'Departed on DHL Boeing 777F Flight D0-418.',
          },
          {
            status: 'picked_up',
            location: 'Leipzig Industrial Park, Germany',
            hubCode: 'LEJ-DE-02',
            description: 'Picked up by DHL Express courier and weighed.',
          },
        ],
      },
      {
        shipment: {
          waybill: 'DHL-DE-39104821',
          serviceType: 'DHL Global Forwarding',
          originCity: 'Singapore',
          originCountry: 'Singapore',
          originHub: 'SIN-SG-01',
          destCity: 'Los Angeles, CA',
          destCountry: 'United States',
          destHub: 'LAX-US-02',
          status: 'customs_clearance',
          currentLocation: 'LAX International Gateway, CA, USA',
          weightKg: 482.0,
          pieces: 12,
          estimatedDelivery: 'Dec 01, 2026',
          customsStatus: 'pending',
          skuCode: 'SKU-SEMI-902',
        },
        milestones: [
          {
            status: 'customs_clearance',
            location: 'Los Angeles Gateway, CA',
            hubCode: 'LAX-US-02',
            description: 'Awaiting broker inspection for semiconductor wafer crates.',
          },
          {
            status: 'in_transit',
            location: 'Changi Airfreight Centre, Singapore',
            hubCode: 'SIN-SG-01',
            description: 'Air freight consolidated and departed trans-Pacific.',
          },
          {
            status: 'hub_sorted',
            location: 'Singapore Regional Hub',
            hubCode: 'SIN-SG-01',
            description: 'Processed through automated pallet scanning gantry.',
          },
        ],
      },
      {
        shipment: {
          waybill: 'DHL-SG-77201945',
          serviceType: 'DHL Supply Chain Freight',
          originCity: 'London',
          originCountry: 'United Kingdom',
          originHub: 'LHR-GB-01',
          destCity: 'New York, NY',
          destCountry: 'United States',
          destHub: 'JFK-US-03',
          status: 'delivered',
          currentLocation: 'Manhattan Distribution Center, NY, USA',
          weightKg: 62.5,
          pieces: 4,
          estimatedDelivery: 'Delivered Nov 28, 2026',
          customsStatus: 'cleared',
          skuCode: 'SKU-MED-401',
        },
        milestones: [
          {
            status: 'delivered',
            location: 'Manhattan Medical Hub, NY',
            hubCode: 'JFK-US-03',
            description: 'Signed for by Receiving Dock Lead · POD verified.',
          },
          {
            status: 'out_for_delivery',
            location: 'JFK Gateway Station, NY',
            hubCode: 'JFK-US-03',
            description: 'Loaded on temperature-monitored electric delivery van.',
          },
          {
            status: 'in_transit',
            location: 'London Heathrow Hub, UK',
            hubCode: 'LHR-GB-01',
            description: 'Cleared UK export control and departed Atlantic corridor.',
          },
        ],
      },
      {
        shipment: {
          waybill: 'DHL-JP-61840291',
          serviceType: 'DHL Express Worldwide',
          originCity: 'Tokyo',
          originCountry: 'Japan',
          originHub: 'NRT-JP-01',
          destCity: 'Cincinnati, OH',
          destCountry: 'United States',
          destHub: 'CVG-US-01',
          status: 'in_transit',
          currentLocation: 'Narita International Air Hub, Japan',
          weightKg: 28.4,
          pieces: 3,
          estimatedDelivery: 'Dec 02, 2026',
          customsStatus: 'cleared',
          skuCode: 'SKU-RFID-770',
        },
        milestones: [
          {
            status: 'in_transit',
            location: 'Tokyo Narita Hub, Japan',
            hubCode: 'NRT-JP-01',
            description: 'Departed facility on polar cargo corridor.',
          },
          {
            status: 'picked_up',
            location: 'Tokyo Bay Logistics Park',
            hubCode: 'NRT-JP-01',
            description: 'Shipment collected from electronics fulfillment center.',
          },
        ],
      },
    ];

    for (const entry of shipmentSeeds) {
      batch1.set(doc(db, 'shipments', entry.shipment.waybill), {
        ...entry.shipment,
        ownerId: user.uid,
        visibility: 'public_trackable',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch1.commit();

    // Commit subcollections after parent shipments exist
    const batch2 = writeBatch(db);
    for (const entry of shipmentSeeds) {
      batch2.set(doc(db, 'shipments', entry.shipment.waybill, 'private', 'contacts'), {
        shipmentId: entry.shipment.waybill,
        ownerId: user.uid,
        shipperName: `${entry.shipment.originCity} Fulfillment Ops`,
        shipperEmail: 'dispatch@dhl-logistics-demo.internal',
        recipientName: `${entry.shipment.destCity} Receiving`,
        recipientEmail: 'receiving@dhl-logistics-demo.internal',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      entry.milestones.forEach((ms, idx) => {
        const msId = `ms_seed_${idx + 1}`;
        batch2.set(doc(db, 'shipments', entry.shipment.waybill, 'milestones', msId), {
          shipmentId: entry.shipment.waybill,
          status: ms.status,
          location: ms.location,
          hubCode: ms.hubCode,
          description: ms.description,
          operatorId: user.uid,
          isPublic: true,
          createdAt: serverTimestamp(),
        });
      });
    }
    await batch2.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedInitialNetworkData');
  }
}
