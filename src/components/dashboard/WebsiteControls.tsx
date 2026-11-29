import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, Plus, Trash2 } from 'lucide-react';
import {
  deleteServiceAdvisory,
  saveServiceAdvisory,
  saveSiteConfig,
  seedInitialNetworkData,
} from '../../lib/logisticsService';
import {
  AdvisorySeverity,
  ServiceAdvisory,
  SiteConfig,
} from '../../types/logistics';

interface WebsiteControlsProps {
  siteConfig: SiteConfig;
  allAdvisories: ServiceAdvisory[];
}

export function WebsiteControls({ siteConfig, allAdvisories }: WebsiteControlsProps) {
  const [heroHeadline, setHeroHeadline] = useState(siteConfig.heroHeadline);
  const [heroSubheadline, setHeroSubheadline] = useState(siteConfig.heroSubheadline);
  const [announcementBanner, setAnnouncementBanner] = useState(siteConfig.announcementBanner);
  const [expressRatePerKg, setExpressRatePerKg] = useState(siteConfig.expressRatePerKg);
  const [forwardingRatePerKg, setForwardingRatePerKg] = useState(siteConfig.forwardingRatePerKg);
  const [groundRatePerKg, setGroundRatePerKg] = useState(siteConfig.groundRatePerKg);
  const [onTimeSlaPercent, setOnTimeSlaPercent] = useState(siteConfig.onTimeSlaPercent);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configMsg, setConfigMsg] = useState<string | null>(null);

  // Advisory form
  const [advTitle, setAdvTitle] = useState('');
  const [advSummary, setAdvSummary] = useState('');
  const [advRegion, setAdvRegion] = useState('North America');
  const [advSeverity, setAdvSeverity] = useState<AdvisorySeverity>('info');
  const [savingAdv, setSavingAdv] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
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
    setSavingConfig(true);
    setConfigMsg(null);
    try {
      await saveSiteConfig({
        heroHeadline,
        heroSubheadline,
        announcementBanner,
        expressRatePerKg,
        forwardingRatePerKg,
        groundRatePerKg,
        onTimeSlaPercent,
      });
      setConfigMsg('Public homepage content and rate tariffs published.');
    } finally {
      setSavingConfig(false);
    }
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Column: Homepage Content & Rate Multipliers */}
      <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-lg p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-neutral-900">
              Homepage Content &amp; Tariff Controls
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Changes reflect immediately on the public DHL US landing page and quote calculator.
            </p>
          </div>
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

        {configMsg && (
          <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md p-3">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{configMsg}</span>
          </div>
        )}

        <form onSubmit={handleSaveConfig} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">
              Top Announcement Banner (leave blank to hide)
            </label>
            <input
              type="text"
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
              value={heroSubheadline}
              onChange={(e) => setHeroSubheadline(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-neutral-100">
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

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingConfig}
              className="px-5 py-2.5 bg-[#D40511] hover:bg-[#B0040E] text-white text-xs font-semibold rounded-md disabled:opacity-60 cursor-pointer"
            >
              {savingConfig ? 'Publishing...' : 'Publish Homepage Settings'}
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
                    className="p-1 text-neutral-400 hover:text-[#D40511] cursor-pointer"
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
