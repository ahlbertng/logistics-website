import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  Globe2,
  Info,
  Mail,
  Package,
  Phone,
  Search,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { TrackingPanel } from './TrackingPanel';
import { SAMPLE_WAYBILLS } from '../types/logistics';

interface PublicHomeProps {
  trackedWaybill: string | null;
  onTrackWaybill: (waybill: string | null) => void;
  onOpenQuote: () => void;
  onOpenShip: () => void;
  onOpenMyShipments: () => void;
}

function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle,
  accentColor,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
  accentColor: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <Globe2 className="w-8 h-8 mb-2" style={{ color: accentColor }} />
        <span className="text-sm font-semibold text-white">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function PublicHome({
  trackedWaybill,
  onTrackWaybill,
  onOpenQuote,
  onOpenShip,
  onOpenMyShipments,
}: PublicHomeProps) {
  const { siteConfig, advisories } = useFirebase();
  const [inputWaybill, setInputWaybill] = useState(trackedWaybill || '');

  const primaryColor = siteConfig.primaryColor || '#D40511';
  const accentColor = siteConfig.accentColor || '#FFCC00';
  const brand = siteConfig.companyName || 'DHL';

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputWaybill.trim().toUpperCase();
    if (cleaned) {
      onTrackWaybill(cleaned);
    }
  };

  return (
    <main id="top" className="bg-white">
      {/* Live Announcement Banner */}
      {siteConfig.announcementBanner && (
        <div className="border-b border-black/10" style={{ backgroundColor: accentColor }}>
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-2.5 flex items-center justify-between gap-4 text-xs sm:text-sm font-medium text-neutral-950">
            <p className="leading-snug">{siteConfig.announcementBanner}</p>
            <a
              href="#advisories-section"
              className="whitespace-nowrap shrink-0 font-bold hover:underline inline-flex items-center gap-1"
              style={{ color: primaryColor }}
            >
              <span>Advisories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section
        id="track-section"
        className="relative min-h-[520px] lg:min-h-[580px] flex items-center bg-neutral-950 overflow-hidden"
      >
        <ImageWithFallback
          src="/src/assets/images/dhl_hero_cargo_1795951749566.jpg"
          alt={`${brand} global air cargo freighter and delivery fleet on international tarmac at golden hour`}
          fallbackTitle={`${brand} Global Air & Ground Fleet`}
          accentColor={accentColor}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/35" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-14 sm:py-20">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs sm:text-sm font-semibold tracking-wide" style={{ color: accentColor }}>
              {brand} {siteConfig.regionLabel}
            </p>
            <h1
              className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              {siteConfig.heroHeadline}
            </h1>
            <p className="text-sm sm:text-base text-neutral-200 leading-relaxed max-w-xl">
              {siteConfig.heroSubheadline}
            </p>

            {/* Primary Focal Anchor: Track Your Shipment */}
            <div className="bg-white rounded-lg p-3 sm:p-4 shadow-lg max-w-xl">
              <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-2.5">
                <label htmlFor="hero-track-input" className="sr-only">
                  Enter your tracking number
                </label>
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="hero-track-input"
                    type="text"
                    value={inputWaybill}
                    onChange={(e) => setInputWaybill(e.target.value)}
                    placeholder={`Enter waybill number (e.g. ${SAMPLE_WAYBILLS[0]})`}
                    className="w-full pl-10 pr-3 py-3 text-sm font-mono text-neutral-900 placeholder:font-sans placeholder:text-neutral-400 border border-neutral-300 rounded-md focus:outline-none focus:border-neutral-900 min-h-[44px]"
                  />
                </div>
                <button
                  type="submit"
                  style={{ backgroundColor: primaryColor }}
                  className="px-6 py-3 hover:opacity-90 text-white text-sm font-bold rounded-md transition-opacity whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  Track
                </button>
              </form>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-neutral-500">
                <span>Quick lookup:</span>
                {SAMPLE_WAYBILLS.map((wb, idx) => (
                  <React.Fragment key={wb}>
                    <button
                      type="button"
                      onClick={() => {
                        setInputWaybill(wb);
                        onTrackWaybill(wb);
                      }}
                      className="font-mono font-medium text-neutral-800 hover:underline underline-offset-4 cursor-pointer"
                    >
                      {wb}
                    </button>
                    {idx < SAMPLE_WAYBILLS.length - 1 && <span aria-hidden="true">·</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Tracking Result Panel */}
      {trackedWaybill && (
        <section className="bg-neutral-50 border-b border-neutral-200 py-8">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
            <TrackingPanel waybill={trackedWaybill} onClose={() => onTrackWaybill(null)} />
          </div>
        </section>
      )}

      {/* 3-Card Quick Action Strip */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 -mt-6 relative z-20 pb-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <button
            type="button"
            onClick={onOpenShip}
            className="text-left bg-white border border-neutral-200 hover:border-neutral-400 rounded-lg p-6 transition-colors group cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div
                className="w-10 h-10 rounded-md flex items-center justify-center text-neutral-950 shrink-0"
                style={{ backgroundColor: accentColor }}
              >
                <Send className="w-5 h-5" />
              </div>
              <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 transition-colors" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-neutral-900">Ship Now</h2>
            <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
              Generate electronic air waybills, schedule courier pickups, and dispatch international parcels in seconds.
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenQuote}
            className="text-left bg-white border border-neutral-200 hover:border-neutral-400 rounded-lg p-6 transition-colors group cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div
                className="w-10 h-10 rounded-md flex items-center justify-center text-neutral-950 shrink-0"
                style={{ backgroundColor: accentColor }}
              >
                <Calculator className="w-5 h-5" />
              </div>
              <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 transition-colors" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-neutral-900">Get a Rate Quote</h2>
            <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
              Calculate live {siteConfig.expressLabel}, {siteConfig.forwardingLabel}, and Supply Chain tariffs by corridor and weight.
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenMyShipments}
            className="text-left bg-white border border-neutral-200 hover:border-neutral-400 rounded-lg p-6 transition-colors group cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div
                className="w-10 h-10 rounded-md flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                <Package className="w-5 h-5" />
              </div>
              <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 transition-colors" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-neutral-900">My {brand} Shipments</h2>
            <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
              View your booked waybills, check customs clearance progress, and monitor door-to-door delivery status.
            </p>
          </button>
        </div>
      </section>

      {/* Specialized Logistics Divisions */}
      <section id="divisions-section" className="border-t border-neutral-200 bg-neutral-50 py-16 sm:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold tracking-wide" style={{ color: primaryColor }}>
                01. Specialized Logistics Divisions
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold text-neutral-900 tracking-tight">
                Integrated freight, express, and warehouse operations
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenQuote}
              className="self-start lg:self-auto px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Calculate Shipping Rates
            </button>
          </div>

          {/* Asymmetric 2x2 Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Marquee Card 1 */}
            <article className="lg:col-span-7 bg-white border border-neutral-200 rounded-lg overflow-hidden flex flex-col sm:flex-row">
              <div className="sm:w-1/2 aspect-[4/3] sm:aspect-auto relative bg-neutral-100">
                <ImageWithFallback
                  src="/src/assets/images/dhl_express_courier_1795951750547.jpg"
                  alt={`${brand} courier scanning parcel next to electric delivery van`}
                  fallbackTitle={`${brand} ${siteConfig.expressLabel}`}
                  accentColor={accentColor}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:w-1/2 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <p className="text-xs text-neutral-500">
                    Express Courier · Door-to-Door · Time Definite
                  </p>
                  <h3 className="text-xl font-bold text-neutral-900">
                    {brand} {siteConfig.expressLabel}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    Urgent international parcel delivery with automated customs pre-clearance across major Americas, European, and Asia-Pacific gateways.
                  </p>
                </div>
                <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-600 tabular-nums">
                    From ${siteConfig.expressRatePerKg.toFixed(2)}/kg
                  </span>
                  <button
                    type="button"
                    onClick={onOpenShip}
                    style={{ color: primaryColor }}
                    className="text-sm font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Ship Express</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>

            {/* Card 2 */}
            <article className="lg:col-span-5 bg-white border border-neutral-200 rounded-lg overflow-hidden flex flex-col">
              <div className="aspect-[16/9] relative bg-neutral-100">
                <ImageWithFallback
                  src="/src/assets/images/dhl_global_forwarding_1795951750582.jpg"
                  alt="Container cargo ship at illuminated deep-water port terminal"
                  fallbackTitle={`${brand} ${siteConfig.forwardingLabel}`}
                  accentColor={accentColor}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <p className="text-xs text-neutral-500">
                    Air &amp; Ocean Freight · Customs Brokerage
                  </p>
                  <h3 className="text-lg font-bold text-neutral-900">
                    {brand} {siteConfig.forwardingLabel}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    FCL/LCL ocean containers and chartered air cargo corridors with live customs clearance visibility.
                  </p>
                </div>
                <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-600 tabular-nums">
                    From ${siteConfig.forwardingRatePerKg.toFixed(2)}/kg
                  </span>
                  <button
                    type="button"
                    onClick={onOpenQuote}
                    style={{ color: primaryColor }}
                    className="text-sm font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Calculate Freight</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>

            {/* Card 3 */}
            <article className="lg:col-span-5 bg-white border border-neutral-200 rounded-lg overflow-hidden flex flex-col">
              <div className="aspect-[16/9] relative bg-neutral-100">
                <ImageWithFallback
                  src="/src/assets/images/dhl_supply_chain_hub_1795951751999.jpg"
                  alt="Automated fulfillment warehouse with autonomous mobile sorting robots"
                  fallbackTitle={`${brand} ${siteConfig.supplyChainLabel}`}
                  accentColor={accentColor}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <p className="text-xs text-neutral-500">
                    Contract Logistics · Automated Fulfillment
                  </p>
                  <h3 className="text-lg font-bold text-neutral-900">
                    {brand} {siteConfig.supplyChainLabel}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    End-to-end contract warehousing, temperature-controlled distribution, lot traceability, and multi-hub fulfillment.
                  </p>
                </div>
                <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-600">CVG · LEJ · SIN · LAX</span>
                  <button
                    type="button"
                    onClick={onOpenShip}
                    style={{ color: primaryColor }}
                    className="text-sm font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Dispatch Freight</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>

            {/* Marquee Card 4 */}
            <article className="lg:col-span-7 bg-white border border-neutral-200 rounded-lg overflow-hidden flex flex-col sm:flex-row">
              <div className="sm:w-1/2 aspect-[4/3] sm:aspect-auto relative bg-neutral-100">
                <ImageWithFallback
                  src="/src/assets/images/dhl_gogreen_fleet_1795951751802.jpg"
                  alt="Sustainable aviation fuel logistics hub and electric delivery van"
                  fallbackTitle={siteConfig.sustainabilityLabel}
                  accentColor={accentColor}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:w-1/2 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <p className="text-xs text-neutral-500">
                    Sustainable Aviation Fuel · Electric Last-Mile Fleet
                  </p>
                  <h3 className="text-xl font-bold text-neutral-900">
                    {siteConfig.sustainabilityLabel}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    Reduce Scope 3 supply chain emissions through verified Sustainable Aviation Fuel (SAF) book-and-claim certificates and electrified urban delivery hubs.
                  </p>
                </div>
                <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-600 tabular-nums">
                    Ground from ${siteConfig.groundRatePerKg.toFixed(2)}/kg
                  </span>
                  <button
                    type="button"
                    onClick={onOpenQuote}
                    style={{ color: primaryColor }}
                    className="text-sm font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Estimate Route</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          </div>

          {/* Adjacent Proof Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 bg-white border border-neutral-200 rounded-lg p-6 sm:p-8">
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-mono tabular-nums">
                220+
              </p>
              <p className="text-xs sm:text-sm text-neutral-600">
                Countries &amp; territories connected daily
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-mono tabular-nums">
                {siteConfig.onTimeSlaPercent}%
              </p>
              <p className="text-xs sm:text-sm text-neutral-600">
                Express international on-time SLA target
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-mono tabular-nums">
                260+
              </p>
              <p className="text-xs sm:text-sm text-neutral-600">
                Dedicated air freighter aircraft in network
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-mono tabular-nums">
                395,000+
              </p>
              <p className="text-xs sm:text-sm text-neutral-600">
                Logistics &amp; supply chain specialists worldwide
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Important Information & Live Trade Advisories */}
      <section id="advisories-section" className="py-16 sm:py-20 bg-white border-t border-neutral-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wide" style={{ color: primaryColor }}>
                02. Important Service Information
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
                Global customs and operational advisories
              </h2>
            </div>
            <span className="text-xs text-neutral-500">
              Live regional network notices
            </span>
          </div>

          {advisories.length === 0 ? (
            <div className="border border-neutral-200 rounded-lg p-8 bg-neutral-50 flex items-start gap-3">
              <Info className="w-5 h-5 text-neutral-600 mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-neutral-900">
                  All global air, ocean, and ground corridors operating normally
                </h3>
                <p className="text-sm text-neutral-600 mt-1">
                  Regional customs bulletins and operational notices appear here whenever active.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {advisories.map((adv) => (
                <article
                  key={adv.id}
                  className="border border-neutral-200 rounded-lg p-6 bg-white flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-neutral-500">
                      {adv.severity === 'critical' ? (
                        <ShieldAlert className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                      ) : adv.severity === 'warning' ? (
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                      ) : (
                        <Info className="w-4 h-4 text-neutral-600 shrink-0" />
                      )}
                      <span className="font-semibold text-neutral-700 capitalize">
                        {adv.severity}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{adv.region}</span>
                    </div>
                    <h3 className="text-base font-bold text-neutral-900 leading-snug">
                      {adv.title}
                    </h3>
                    <p className="text-sm text-neutral-600 leading-relaxed">{adv.summary}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quiet Corporate Footer */}
      <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-neutral-800">
            <div className="col-span-2 md:col-span-1 space-y-3">
              <div className="inline-flex items-center gap-2">
                <Package className="w-5 h-5" style={{ color: accentColor }} />
                <span className="text-base font-extrabold text-white tracking-tight">
                  {brand} Group
                </span>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed max-w-xs">
                {siteConfig.companyTagline} Global express shipping, freight forwarding, and contract supply chain visibility.
              </p>
              <div className="pt-1 space-y-1 text-xs text-neutral-400">
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{siteConfig.supportEmail}</span>
                </p>
                <p className="flex items-center gap-2 font-mono tabular-nums">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>{siteConfig.supportPhone}</span>
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <p className="font-bold text-white">Quick Services</p>
              <ul className="space-y-2 text-neutral-400">
                <li>
                  <button type="button" onClick={() => onTrackWaybill(SAMPLE_WAYBILLS[0])} className="hover:text-white cursor-pointer">
                    Track a Package
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenShip} className="hover:text-white cursor-pointer">
                    Create a Waybill
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenQuote} className="hover:text-white cursor-pointer">
                    Shipping Rate Quote
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenMyShipments} className="hover:text-white cursor-pointer">
                    My Shipments
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-xs">
              <p className="font-bold text-white">Our Divisions</p>
              <ul className="space-y-2 text-neutral-400">
                <li>{brand} {siteConfig.expressLabel}</li>
                <li>{brand} {siteConfig.forwardingLabel}</li>
                <li>{brand} {siteConfig.supplyChainLabel}</li>
                <li>{siteConfig.sustainabilityLabel}</li>
              </ul>
            </div>

            <div className="space-y-2.5 text-xs">
              <p className="font-bold text-white">Company &amp; Compliance</p>
              <ul className="space-y-2 text-neutral-400">
                <li>About {brand}</li>
                <li>Customs &amp; Regulatory Compliance</li>
                <li>Fraud Awareness</li>
                <li>Terms of Carriage</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500">
            <p>{siteConfig.footerCopyright}</p>
            <p>Privacy Notice · Legal Notice · Accessibility</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
