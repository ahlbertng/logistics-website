import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, Palette, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  deleteServiceAdvisory,
  saveServiceAdvisory,
  saveSiteConfig,
  seedInitialNetworkData,
} from '../../lib/logisticsService';
import {
  AdvisorySeverity,
  DEFAULT_SITE_CONFIG,
  FIELD_LIMITS,
  HEX_COLOR_REGEX,
  ServiceAdvisory,
  SiteConfig,
} from '../../types/logistics';

interface WebsiteControlsProps {
  siteConfig: SiteConfig;
  allAdvisories: ServiceAdvisory[];
}

export function WebsiteControls({ siteConfig, allAdvisories }: WebsiteControlsProps) {
  // Company Identity & White-Label Branding
  const [companyName, setCompanyName] = useState(siteConfig.companyName);
  const [companyTagline, setCompanyTagline] = useState(siteConfig.companyTagline);
  const [regionLabel, setRegionLabel] = useState(siteConfig.regionLabel);
  const [waybillPrefix, setWaybillPrefix] = useState(siteConfig.waybillPrefix);
  const [primaryColor, setPrimaryColor] = useState(siteConfig.primaryColor);
  const [accentColor, setAccentColor] = useState(siteConfig.accentColor);

  // Contact & Legal Footer
  const [supportEmail, setSupportEmail] = useState(siteConfig.supportEmail);
  const [supportPhone, setSupportPhone] = useState(siteConfig.supportPhone);
  const [footerCopyright, setFooterCopyright] = useState(siteConfig.footerCopyright);

  // Division & Service Labels
  const [expressLabel, setExpressLabel] = useState(siteConfig.expressLabel);
  const [forwardingLabel, setForwardingLabel] = useState(siteConfig.forwardingLabel);
  const [supplyChainLabel, setSupplyChainLabel] = useState(siteConfig.supplyChainLabel);
  const [sustainabilityLabel, setSustainabilityLabel] = useState(siteConfig.sustainabilityLabel);

  // Homepage Copy & Tariff Rates
  const [heroHeadline, setHeroHeadline] = useState(siteConfig.heroHeadline);
  const [heroSubheadline, setHeroSubheadline] = useState(siteConfig.heroSubheadline);
  const [announcementBanner, setAnnouncementBanner] = useState(siteConfig.announcementBanner);
  const [expressRatePerKg, setExpressRatePerKg] = useState(siteConfig.expressRatePerKg);
  const [forwardingRatePerKg, setForwardingRatePerKg] = useState(siteConfig.forwardingRatePerKg);
  const [groundRatePerKg, setGroundRatePerKg] = useState(siteConfig.groundRatePerKg);
  const [onTimeSlaPercent, setOnTimeSlaPercent] = useState(siteConfig.onTimeSlaPercent);

  const [savingConfig, setSavingConfig] = useState(false);
  const [configMsg, setConfigMsg] = useState<string | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);

  // Advisory form
  const [advTitle, setAdvTitle] = useState('');
  const [advSummary, setAdvSummary] = useState('');
  const [advRegion, setAdvRegion] = useState('North America');
  const [advSeverity, setAdvSeverity] = useState<AdvisorySeverity>('info');
  const [savingAdv, setSavingAdv] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    setCompanyName(siteConfig.companyName);
    setCompanyTagline(siteConfig.companyTagline);
    setRegionLabel(siteConfig.regionLabel);
    setWaybillPrefix(siteConfig.waybillPrefix);
    setPrimaryColor(siteConfig.primaryColor);
    setAccentColor(siteConfig.accentColor);
    setSupportEmail(siteConfig.supportEmail);
    setSupportPhone(siteConfig.supportPhone);
    setFooterCopyright(siteConfig.footerCopyright);
    setExpressLabel(siteConfig.expressLabel);
    setForwardingLabel(siteConfig.forwardingLabel);
    setSupplyChainLabel(siteConfig.supplyChainLabel);
    setSustainabilityLabel(siteConfig.sustainabilityLabel);
    setHeroHeadline(siteConfig.heroHeadline);
    setHeroSubheadline(siteConfig.heroSubheadline);
    setAnnouncementBanner(siteConfig.announcementBanner);
    setExpressRatePerKg(siteConfig.expressRatePerKg);
    setForwardingRatePerKg(siteConfig.forwardingRatePerKg);
    setGroundRatePerKg(siteConfig.groundRatePerKg);
    setOnTimeSlaPercent(siteConfig.onTimeSlaPercent);
  }, [siteConfig]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setConfigMsg(null);
    setConfigError(null);

    const cleanPrefix = waybillPrefix.replace(/[^A-Z0-9]/gi, '').toUpperCase();
    if (cleanPrefix.length < 2) {
      setConfigError('Waybill prefix must contain at least 2 alphanumeric characters (e.g., DHL or ACME).');
      return;
    }
    if (!HEX_COLOR_REGEX.test(primaryColor.trim()) || !HEX_COLOR_REGEX.test(accentColor.trim())) {
      setConfigError('Primary and Accent colors must be valid 6-digit hex codes (e.g., #D40511).');
      return;
    }

    setSavingConfig(true);
    try {
      await saveSiteConfig({
        companyName,
        companyTagline,
        regionLabel,
        waybillPrefix: cleanPrefix,
        primaryColor: primaryColor.trim(),
        accentColor: accentColor.trim(),
        supportEmail,
        supportPhone,
        footerCopyright,
        expressLabel,
        forwardingLabel,
        supplyChainLabel,
        sustainabilityLabel,
        heroHeadline,
        heroSubheadline,
        announcementBanner,
        expressRatePerKg,
        forwardingRatePerKg,
        groundRatePerKg,
        onTimeSlaPercent,
      });
      setConfigMsg('Company branding, public homepage content, and rate tariffs published.');
    } catch (err) {
      setConfigError(err instanceof Error ? err.message : 'Unable to save website configuration.');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleResetBrandDefaults = () => {
    setCompanyName(DEFAULT_SITE_CONFIG.companyName);
    setCompanyTagline(DEFAULT_SITE_CONFIG.companyTagline);
    setRegionLabel(DEFAULT_SITE_CONFIG.regionLabel);
    setWaybillPrefix(DEFAULT_SITE_CONFIG.waybillPrefix);
    setPrimaryColor(DEFAULT_SITE_CONFIG.primaryColor);
    setAccentColor(DEFAULT_SITE_CONFIG.accentColor);
    setSupportEmail(DEFAULT_SITE_CONFIG.supportEmail);
    setSupportPhone(DEFAULT_SITE_CONFIG.supportPhone);
    setFooterCopyright(DEFAULT_SITE_CONFIG.footerCopyright);
    setExpressLabel(DEFAULT_SITE_CONFIG.expressLabel);
    setForwardingLabel(DEFAULT_SITE_CONFIG.forwardingLabel);
    setSupplyChainLabel(DEFAULT_SITE_CONFIG.supplyChainLabel);
    setSustainabilityLabel(DEFAULT_SITE_CONFIG.sustainabilityLabel);
    setConfigMsg(null);
    setConfigError(null);
  };

  const handleAddAdvisory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAdv(true);
    try {
      await saveServiceAdvisory({
        title: advTitle,
        summary: advSummary,
        region: advRegion,
        severity: advSeverity,
        active: true,
      });
      setAdvTitle('');
      setAdvSummary('');
    } finally {
      setSavingAdv(false);
    }
  };

  const handleReseed = async () => {
    setSeeding(true);
    try {
      await seedInitialNetworkData(true);
      setConfigMsg('Global shipments, warehouse SKUs, and advisories refreshed.');
    } finally {
      setSeeding(false);
    }
  };

  const safePrimary = HEX_COLOR_REGEX.test(primaryColor) ? primaryColor : siteConfig.primaryColor;
  const safeAccent = HEX_COLOR_REGEX.test(accentColor) ? accentColor : siteConfig.accentColor;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Column: Company White-Label Branding, Homepage Content & Tariffs */}
      <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-lg p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-neutral-900">
              Company Branding, Storefront Content &amp; Tariffs
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Customize company name, colors, contact details, waybill prefix, and shipping rates across the entire portal.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetBrandDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-700 border border-neutral-300 hover:border-neutral-900 rounded-md cursor-pointer"
              title="Fill form with default brand settings (click Publish to save)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Brand</span>
            </button>
            <button
              type="button"
              onClick={handleReseed}
              disabled={seeding}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-neutral-300 hover:border-neutral-900 rounded-md cursor-pointer disabled:opacity-50"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{seeding ? 'Syncing...' : 'Seed Sample Network'}</span>
            </button>
          </div>
        </div>

        {configMsg && (
          <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md p-3">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{configMsg}</span>
          </div>
        )}

        {configError && (
          <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
            {configError}
          </div>
        )}

        <form onSubmit={handleSaveConfig} className="space-y-6">
          {/* Section 1: Company Identity & Theme Colors */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-neutral-500" />
                <span>Company Identity &amp; Brand Theme</span>
              </h4>
              <div
                className="inline-flex items-center px-2.5 py-1 rounded text-xs font-black tracking-tighter uppercase italic"
                style={{ backgroundColor: safeAccent, color: safePrimary }}
              >
                {companyName.trim() || 'BRAND'}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.companyNameMax}
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. DHL or Apex Freight"
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Waybill Tracking Prefix (2 to 10 characters)
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.waybillPrefixMax}
                  value={waybillPrefix}
                  onChange={(e) =>
                    setWaybillPrefix(e.target.value.replace(/[^A-Z0-9]/gi, '').toUpperCase())
                  }
                  placeholder="e.g. DHL or APX"
                  className="w-full px-3 py-2 text-sm font-mono uppercase border border-neutral-300 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Company Tagline
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.companyTaglineMax}
                  value={companyTagline}
                  onChange={(e) => setCompanyTagline(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Region / Portal Label
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.regionLabelMax}
                  value={regionLabel}
                  onChange={(e) => setRegionLabel(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Primary Brand Color (Buttons &amp; Logo)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={safePrimary}
                    onChange={(e) => setPrimaryColor(e.target.value.toUpperCase())}
                    className="h-9 w-11 rounded border border-neutral-300 bg-white cursor-pointer p-0.5"
                    aria-label="Pick primary brand color"
                  />
                  <input
                    type="text"
                    required
                    maxLength={7}
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    placeholder="#D40511"
                    className="flex-1 px-3 py-2 text-sm font-mono border border-neutral-300 rounded-md"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Accent Brand Color (Header &amp; Highlights)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={safeAccent}
                    onChange={(e) => setAccentColor(e.target.value.toUpperCase())}
                    className="h-9 w-11 rounded border border-neutral-300 bg-white cursor-pointer p-0.5"
                    aria-label="Pick accent brand color"
                  />
                  <input
                    type="text"
                    required
                    maxLength={7}
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    placeholder="#FFCC00"
                    className="flex-1 px-3 py-2 text-sm font-mono border border-neutral-300 rounded-md"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Contact & Legal Footer */}
          <div className="space-y-4 pt-4 border-t border-neutral-100">
            <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
              Support Contact &amp; Footer Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Support Email
                </label>
                <input
                  type="email"
                  required
                  maxLength={FIELD_LIMITS.emailMax}
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Support Phone
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.supportPhoneMax}
                  value={supportPhone}
                  onChange={(e) => setSupportPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Footer Copyright Notice
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.footerCopyrightMax}
                value={footerCopyright}
                onChange={(e) => setFooterCopyright(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>
          </div>

          {/* Section 3: Division / Service Labels */}
          <div className="space-y-4 pt-4 border-t border-neutral-100">
            <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
              Service Division Names
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Express Division Label
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.divisionLabelMax}
                  value={expressLabel}
                  onChange={(e) => setExpressLabel(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Forwarding Division Label
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.divisionLabelMax}
                  value={forwardingLabel}
                  onChange={(e) => setForwardingLabel(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Supply Chain Division Label
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.divisionLabelMax}
                  value={supplyChainLabel}
                  onChange={(e) => setSupplyChainLabel(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Sustainability Program Label
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.divisionLabelMax}
                  value={sustainabilityLabel}
                  onChange={(e) => setSustainabilityLabel(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Storefront Hero & Tariffs */}
          <div className="space-y-4 pt-4 border-t border-neutral-100">
            <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
              Homepage Messaging &amp; Tariff Controls
            </h4>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Top Announcement Banner (leave blank to hide)
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.bannerMax}
                value={announcementBanner}
                onChange={(e) => setAnnouncementBanner(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Hero Display Headline
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.heroHeadlineMax}
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Hero Subheadline
              </label>
              <textarea
                rows={2}
                required
                maxLength={FIELD_LIMITS.heroSubheadlineMax}
                value={heroSubheadline}
                onChange={(e) => setHeroSubheadline(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Express ($/kg)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={expressRatePerKg}
                  onChange={(e) => setExpressRatePerKg(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-neutral-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Forwarding ($/kg)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={forwardingRatePerKg}
                  onChange={(e) => setForwardingRatePerKg(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-neutral-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Ground ($/kg)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={groundRatePerKg}
                  onChange={(e) => setGroundRatePerKg(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-neutral-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  SLA Target (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="50"
                  max="100"
                  value={onTimeSlaPercent}
                  onChange={(e) => setOnTimeSlaPercent(Number(e.target.value) || 99)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-neutral-300 rounded-md"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-neutral-100">
            <button
              type="submit"
              disabled={savingConfig}
              style={{ backgroundColor: siteConfig.primaryColor }}
              className="px-5 py-2.5 text-white text-xs font-semibold rounded-md hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
            >
              {savingConfig ? 'Publishing...' : 'Publish Brand & Storefront Settings'}
            </button>
          </div>
        </form>
      </div>

      {/* Right Column: Service Advisories CMS */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
          <h3 className="text-base font-bold text-neutral-900">
            Publish Trade or Customs Advisory
          </h3>
          <form onSubmit={handleAddAdvisory} className="space-y-3">
            <input
              type="text"
              required
              placeholder="Advisory headline"
              value={advTitle}
              onChange={(e) => setAdvTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Region"
                value={advRegion}
                onChange={(e) => setAdvRegion(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
              <select
                value={advSeverity}
                onChange={(e) => setAdvSeverity(e.target.value as AdvisorySeverity)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white"
              >
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <textarea
              rows={2}
              required
              placeholder="Detailed operational guidance for shippers..."
              value={advSummary}
              onChange={(e) => setAdvSummary(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <button
              type="submit"
              disabled={savingAdv}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{savingAdv ? 'Publishing...' : 'Publish Advisory'}</span>
            </button>
          </form>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg divide-y divide-neutral-100">
          <div className="px-5 py-3.5 bg-neutral-50 border-b border-neutral-200">
            <h4 className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
              Active &amp; Archived Bulletins ({allAdvisories.length})
            </h4>
          </div>
          {allAdvisories.map((adv) => (
            <div key={adv.id} className="p-4 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs text-neutral-500 capitalize">
                  {adv.severity} · {adv.region}
                </p>
                <p className="text-sm font-semibold text-neutral-900">{adv.title}</p>
                <p className="text-xs text-neutral-600 line-clamp-2">{adv.summary}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    saveServiceAdvisory({
                      id: adv.id,
                      title: adv.title,
                      summary: adv.summary,
                      region: adv.region,
                      severity: adv.severity,
                      active: !adv.active,
                    })
                  }
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded cursor-pointer ${
                    adv.active
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  {adv.active ? 'Live' : 'Hidden'}
                </button>
                {adv.id && (
                  <button
                    type="button"
                    onClick={() => deleteServiceAdvisory(adv.id!)}
                    className="p-1 text-neutral-400 hover:text-red-600 cursor-pointer"
                    aria-label="Delete advisory"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
