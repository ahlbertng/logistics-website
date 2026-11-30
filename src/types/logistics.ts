export type UserRole = 'admin' | 'operator' | 'customer';
export type UserStatus = 'active' | 'suspended';

export type ShipmentServiceType =
  | 'DHL Express Worldwide'
  | 'DHL Global Forwarding'
  | 'DHL Supply Chain Freight'
  | 'DHL eCommerce'
  | 'Express Worldwide'
  | 'Global Forwarding'
  | 'Supply Chain Freight'
  | 'eCommerce';

export type ShipmentStatus =
  | 'label_created'
  | 'picked_up'
  | 'hub_sorted'
  | 'customs_clearance'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'exception';

export type CustomsStatus = 'not_required' | 'pending' | 'cleared' | 'hold';
export type InventoryStatus = 'optimal' | 'low_stock' | 'out_of_stock';
export type AdvisorySeverity = 'info' | 'warning' | 'critical';

export const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const FIELD_LIMITS = {
  idMax: 128,
  waybillMin: 6,
  waybillMax: 32,
  emailMax: 254,
  displayNameMax: 120,
  hubCodeMax: 24,
  departmentMax: 80,
  cityMax: 80,
  countryMax: 60,
  locationMax: 120,
  descriptionMax: 280,
  skuMax: 40,
  itemNameMax: 140,
  categoryMax: 60,
  advisoryTitleMax: 140,
  advisorySummaryMax: 400,
  companyNameMax: 60,
  companyTaglineMax: 120,
  regionLabelMax: 80,
  waybillPrefixMax: 10,
  supportPhoneMax: 32,
  footerCopyrightMax: 120,
  divisionLabelMax: 60,
  heroHeadlineMax: 160,
  heroSubheadlineMax: 280,
  bannerMax: 200,
} as const;

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  hubCode: string;
  department: string;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface Shipment {
  waybill: string;
  serviceType: ShipmentServiceType;
  originCity: string;
  originCountry: string;
  originHub: string;
  destCity: string;
  destCountry: string;
  destHub: string;
  status: ShipmentStatus;
  currentLocation: string;
  weightKg: number;
  pieces: number;
  estimatedDelivery: string;
  customsStatus: CustomsStatus;
  skuCode?: string;
  ownerId: string;
  visibility: 'public_trackable' | 'private';
  createdAt: unknown;
  updatedAt: unknown;
}

export interface ShipmentContact {
  shipmentId: string;
  ownerId: string;
  shipperName: string;
  shipperEmail: string;
  recipientName: string;
  recipientEmail: string;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface ShipmentMilestone {
  id?: string;
  shipmentId: string;
  status: ShipmentStatus;
  location: string;
  hubCode: string;
  description: string;
  operatorId: string;
  isPublic: boolean;
  createdAt: unknown;
}

export interface ShipmentNotification {
  id?: string;
  shipmentId: string;
  email: string;
  subscriberUid: string;
  notifyOnStatusChange: boolean;
  active: boolean;
  lastNotifiedStatus: ShipmentStatus;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface InventoryItem {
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
  status: InventoryStatus;
  updatedBy: string;
  tenantScope: 'global';
  createdAt: unknown;
  updatedAt: unknown;
}

export interface ServiceAdvisory {
  id?: string;
  title: string;
  summary: string;
  region: string;
  severity: AdvisorySeverity;
  active: boolean;
  updatedBy: string;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface SiteConfig {
  companyName: string;
  companyTagline: string;
  regionLabel: string;
  waybillPrefix: string;
  primaryColor: string;
  accentColor: string;
  supportEmail: string;
  supportPhone: string;
  footerCopyright: string;
  expressLabel: string;
  forwardingLabel: string;
  supplyChainLabel: string;
  sustainabilityLabel: string;
  heroHeadline: string;
  heroSubheadline: string;
  announcementBanner: string;
  expressRatePerKg: number;
  forwardingRatePerKg: number;
  groundRatePerKg: number;
  onTimeSlaPercent: number;
  updatedBy: string;
  updatedAt: unknown;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  companyName: 'DHL',
  companyTagline: 'Excellence. Simply delivered.',
  regionLabel: 'United States · Global Express & Supply Chain Network',
  waybillPrefix: 'DHL',
  primaryColor: '#D40511',
  accentColor: '#FFCC00',
  supportEmail: 'support@logistics-portal.example',
  supportPhone: '+1 (800) 225-5345',
  footerCopyright: '© 2026 DHL Global Logistics Platform · United States Portal',
  expressLabel: 'Express Worldwide',
  forwardingLabel: 'Global Forwarding',
  supplyChainLabel: 'Supply Chain & Warehousing',
  sustainabilityLabel: 'GoGreen Plus Corridors',
  heroHeadline: 'Global shipping and end-to-end supply chain visibility',
  heroSubheadline:
    'Time-definite international express, multimodal air and ocean freight, and automated warehouse inventory orchestration across 220+ countries and territories.',
  announcementBanner:
    'US Import Customs Notice: Automated ACE pre-clearance active at Cincinnati (CVG) and Los Angeles (LAX) Superhubs.',
  expressRatePerKg: 18.5,
  forwardingRatePerKg: 7.2,
  groundRatePerKg: 4.1,
  onTimeSlaPercent: 99.4,
  updatedBy: 'system',
  updatedAt: null,
};

export function formatServiceDisplayName(serviceType: string, companyName: string): string {
  const cleanBrand = companyName.trim() || 'DHL';
  const stripped = serviceType.replace(/^DHL\s+/i, '');
  return `${cleanBrand} ${stripped}`;
}

export const GLOBAL_HUBS = [
  { code: 'CVG-US-01', city: 'Cincinnati, OH', country: 'United States', region: 'Americas' },
  { code: 'LAX-US-02', city: 'Los Angeles, CA', country: 'United States', region: 'Americas' },
  { code: 'JFK-US-03', city: 'New York, NY', country: 'United States', region: 'Americas' },
  { code: 'LEJ-DE-02', city: 'Leipzig', country: 'Germany', region: 'Europe' },
  { code: 'LHR-GB-01', city: 'London Heathrow', country: 'United Kingdom', region: 'Europe' },
  { code: 'SIN-SG-01', city: 'Singapore Changi', country: 'Singapore', region: 'Asia Pacific' },
  { code: 'HKG-HK-01', city: 'Hong Kong', country: 'Hong Kong SAR', region: 'Asia Pacific' },
  { code: 'NRT-JP-01', city: 'Tokyo Narita', country: 'Japan', region: 'Asia Pacific' },
] as const;

export const SHIPMENT_STATUS_META: Record<
  ShipmentStatus,
  { label: string; step: number; textClass: string; bgClass: string }
> = {
  label_created: {
    label: 'Label Created',
    step: 1,
    textClass: 'text-neutral-700',
    bgClass: 'bg-neutral-100',
  },
  picked_up: {
    label: 'Picked Up',
    step: 2,
    textClass: 'text-neutral-800',
    bgClass: 'bg-amber-50',
  },
  hub_sorted: {
    label: 'Hub Sorted',
    step: 3,
    textClass: 'text-amber-800',
    bgClass: 'bg-amber-50',
  },
  customs_clearance: {
    label: 'Customs Clearance',
    step: 4,
    textClass: 'text-amber-900',
    bgClass: 'bg-amber-100',
  },
  in_transit: {
    label: 'In Air/Linehaul Transit',
    step: 5,
    textClass: 'text-amber-900',
    bgClass: 'bg-[#FFCC00]/25',
  },
  out_for_delivery: {
    label: 'Out for Delivery',
    step: 6,
    textClass: 'text-emerald-800',
    bgClass: 'bg-emerald-50',
  },
  delivered: {
    label: 'Delivered',
    step: 7,
    textClass: 'text-emerald-800',
    bgClass: 'bg-emerald-100',
  },
  exception: {
    label: 'Exception / Hold',
    step: 0,
    textClass: 'text-[#B0040E]',
    bgClass: 'bg-red-50',
  },
};

export const WORKFLOW_STAGES: ShipmentStatus[] = [
  'label_created',
  'picked_up',
  'hub_sorted',
  'customs_clearance',
  'in_transit',
  'out_for_delivery',
  'delivered',
];

export const SAMPLE_WAYBILLS = [
  'DHL-US-84920144',
  'DHL-DE-39104821',
  'DHL-SG-77201945',
] as const;

export function sanitizeId(input: string, maxLen = 32): string {
  return input
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, maxLen);
}

export function sanitizeStr(input: string, maxLen: number): string {
  return input.trim().slice(0, maxLen);
}

export function computeInventoryStatus(onHand: number, reorderPoint: number): InventoryStatus {
  if (onHand <= 0) return 'out_of_stock';
  if (onHand <= reorderPoint) return 'low_stock';
  return 'optimal';
}
