import { useState } from 'react';
import { Copy, Map as MapIcon, Navigation } from 'lucide-react';
import { MAP_PINS, REGION_META, REGION_ORDER } from '../data/heritageData';
import type { Destination, RegionFilter, RegionName } from '../types';
import type { Translations } from '../data/translations';

interface MapViewProps {
  destinations: Destination[];
  onOpenSite: (site: Destination) => void;
  onToast: (message: string) => void;
  t: Translations;
}

const REGION_PATHS: Array<{
  region: RegionName;
  ariaLabel: string;
  path: string;
  labelX: number;
  labelY: number;
  labelSize?: string;
}> = [
  {
    region: 'North',
    ariaLabel: 'North India region',
    path: 'M165,35 L260,25 L305,75 L285,140 L185,145 L145,95 Z',
    labelX: 225,
    labelY: 72,
  },
  {
    region: 'West',
    ariaLabel: 'West India region including Maharashtra',
    path: 'M85,145 L185,145 L205,220 L185,295 L125,265 L75,205 Z',
    labelX: 135,
    labelY: 185,
  },
  {
    region: 'Central',
    ariaLabel: 'Central India region',
    path: 'M185,145 L285,140 L315,215 L255,260 L205,220 Z',
    labelX: 250,
    labelY: 192,
  },
  {
    region: 'East',
    ariaLabel: 'East India region',
    path: 'M285,140 L385,145 L405,225 L335,265 L315,215 Z',
    labelX: 352,
    labelY: 192,
  },
  {
    region: 'North-East',
    ariaLabel: 'North-East India region',
    path: 'M405,115 L505,105 L525,165 L475,205 L405,180 Z',
    labelX: 465,
    labelY: 148,
    labelSize: 'text-[13px]',
  },
  {
    region: 'South',
    ariaLabel: 'South India region',
    path: 'M185,295 L255,260 L335,265 L285,375 L230,415 L185,365 Z',
    labelX: 250,
    labelY: 315,
  },
];

const REGION_FILTER_OPTIONS: Array<{ value: RegionFilter; label: string }> = [
  { value: 'All', label: 'All India' },
  { value: 'West', label: 'West (Maharashtra)' },
  { value: 'North', label: 'North' },
  { value: 'South', label: 'South' },
  { value: 'East', label: 'East' },
  { value: 'Central', label: 'Central' },
  { value: 'North-East', label: 'North-East' },
];

export function MapView({ destinations, onOpenSite, onToast, t }: MapViewProps) {
  const [selectedRegion, setSelectedRegion] = useState<RegionFilter>('All');
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);

  const meta = REGION_META[selectedRegion];
  const zoneSites = destinations.filter(
    (s) => selectedRegion === 'All' || s.region === selectedRegion,
  );

  const handleSelectRegion = (region: RegionFilter, pinId?: string) => {
    setSelectedRegion(region);
    setSelectedPinId(pinId ?? null);
  };

  const handleCopyCoords = (site: Destination) => {
    const txt = `${site.name} (${site.city}, ${site.state}) — ${site.coords}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(txt)
        .then(() => onToast('Coordinates copied'))
        .catch(() => onToast(txt));
    } else {
      onToast(txt);
    }
  };

  return (
    <main>
      {/* Interactive Map Workspace */}
      <section className="py-10 md:py-12 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 flex flex-col gap-8">
          {/* Header & Zone Filter Buttons */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-light-tertiary dark:text-dark-tertiary mb-2.5">
                <MapIcon className="w-4 h-4" aria-hidden="true" />
                <span>Zero-API Client-Side Cartography</span>
              </div>
              <h1 className="font-display text-[34px] md:text-[50px] font-bold leading-[1.1] tracking-tight text-light-on-surface dark:text-dark-on-surface">
                {t.mapTitle}
              </h1>
              <p className="text-[15px] md:text-[16px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
                {t.mapSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {REGION_FILTER_OPTIONS.map((opt) => {
                const active = selectedRegion === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelectRegion(opt.value)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-primary dark:border-dark-primary'
                        : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Split Workspace: SVG Map + Live Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Interactive SVG Map */}
            <div className="lg:col-span-7 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-6 flex flex-col justify-between gap-4">
              <svg
                viewBox="0 0 560 440"
                className="w-full h-auto"
                role="img"
                aria-label="Interactive regional map of India with six zones and heritage site pins"
              >
                {REGION_PATHS.map((r) => {
                  const isActive = selectedRegion === r.region;
                  return (
                    <g
                      key={r.region}
                      className="cursor-pointer focus:outline-none group"
                      tabIndex={0}
                      role="button"
                      aria-label={r.ariaLabel}
                      onClick={() => handleSelectRegion(r.region)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectRegion(r.region);
                        }
                      }}
                    >
                      <path
                        d={r.path}
                        className={`stroke-2 transition-colors ${
                          isActive
                            ? 'fill-light-primary dark:fill-dark-primary stroke-light-primary dark:stroke-dark-primary'
                            : 'fill-light-surface-container-highest dark:fill-dark-surface-container-high stroke-light-outline dark:stroke-dark-outline group-hover:fill-light-secondary-container/60 dark:group-hover:fill-dark-secondary-container'
                        }`}
                      />
                      <text
                        x={r.labelX}
                        y={r.labelY}
                        textAnchor="middle"
                        className={`${r.labelSize ?? 'text-[14px]'} font-semibold pointer-events-none transition-colors ${
                          isActive
                            ? 'fill-light-on-primary dark:fill-dark-on-primary'
                            : 'fill-light-on-surface dark:fill-dark-on-surface'
                        }`}
                      >
                        {r.region}
                      </text>
                    </g>
                  );
                })}

                {/* Heritage Pin Markers */}
                {MAP_PINS.map((pin) => {
                  const site = destinations.find((d) => d.id === pin.siteId);
                  if (!site) return null;
                  const isPinSelected = selectedPinId === pin.siteId;
                  const dotFill = pin.isSpotlight
                    ? 'fill-accent'
                    : pin.isHiddenGem
                    ? 'fill-success'
                    : pin.isPrimary
                    ? 'fill-light-primary dark:fill-dark-primary'
                    : 'fill-light-tertiary dark:fill-dark-tertiary';

                  return (
                    <g
                      key={pin.siteId}
                      className="cursor-pointer focus:outline-none"
                      tabIndex={0}
                      role="button"
                      aria-label={`${site.name} pin`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectRegion(site.region, site.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          handleSelectRegion(site.region, site.id);
                        }
                      }}
                    >
                      {isPinSelected && (
                        <circle
                          cx={pin.cx}
                          cy={pin.cy}
                          r="13"
                          className="fill-light-primary/20 dark:fill-dark-primary/30 stroke-light-primary dark:stroke-dark-primary stroke-1"
                        />
                      )}
                      <circle
                        cx={pin.cx}
                        cy={pin.cy}
                        r={pin.isSpotlight ? 8 : 7}
                        className={`${dotFill} stroke-light-surface-container-lowest dark:stroke-dark-surface stroke-2`}
                      />
                      <text
                        x={pin.labelX}
                        y={pin.labelY}
                        className="fill-light-on-surface dark:fill-dark-on-surface text-[11px] font-semibold"
                      >
                        {pin.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex flex-wrap items-center gap-4 text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-accent inline-block" aria-hidden="true" />
                    Maharashtra Spotlight
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-success inline-block" aria-hidden="true" />
                    Hidden Gem
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-light-tertiary dark:bg-dark-tertiary inline-block" aria-hidden="true" />
                    Popular Icon
                  </span>
                </div>
                <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Vector SVG · Offline Ready
                </span>
              </div>
            </div>

            {/* Right: Live Region & Site Inspector */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-semibold text-light-tertiary dark:text-dark-tertiary">
                    {selectedRegion === 'All' ? 'All-India Overview' : `${selectedRegion} Zone`}
                  </span>
                  <span className="font-mono font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    Best: {meta.window}
                  </span>
                </div>
                <h2 className="font-headline text-[26px] font-bold leading-snug text-light-on-surface dark:text-dark-on-surface">
                  {meta.title}
                </h2>
                <p className="text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {meta.desc}
                </p>
              </div>

              <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-5 flex-1 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Sites in Selected Zone
                  </h3>
                  <span className="font-mono text-[13px] font-medium text-light-primary dark:text-dark-primary tabular-nums">
                    {zoneSites.length} {zoneSites.length === 1 ? 'site' : 'sites'}
                  </span>
                </div>

                <div className="flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {zoneSites.map((site) => {
                    const highlighted = selectedPinId === site.id;
                    return (
                      <div
                        key={site.id}
                        className={`p-3 rounded-md border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors ${
                          highlighted
                            ? 'border-light-primary dark:border-dark-primary bg-light-surface-container dark:bg-dark-surface-container-high'
                            : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenSite(site)}
                          className="min-w-0 text-left cursor-pointer group"
                        >
                          <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary block truncate">
                            {site.name}
                          </span>
                          <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate tabular-nums">
                            {site.city}, {site.state} · {site.coords}
                          </span>
                        </button>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${site.lat},${site.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Google Maps directions for ${site.name}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
                          >
                            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Directions</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyCoords(site)}
                            aria-label={`Copy coordinates for ${site.name}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-[12px] font-semibold hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Regional Comparison Matrix */}
      <section className="py-12 bg-light-surface-container-low dark:bg-dark-surface-container-low">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6">
          <h2 className="font-headline text-[30px] md:text-[36px] font-bold text-light-on-surface dark:text-dark-on-surface mb-6">
            All-India Regional Travel Windows
          </h2>
          <div className="overflow-x-auto rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high">
                  <th className="py-3.5 px-4 text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Region
                  </th>
                  <th className="py-3.5 px-4 text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Best Window
                  </th>
                  <th className="py-3.5 px-4 text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Primary Gateways
                  </th>
                  <th className="py-3.5 px-4 text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Key Spotlight
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-[14px]">
                {REGION_ORDER.map((region) => {
                  const row = REGION_META[region];
                  const isSelected = selectedRegion === region;
                  return (
                    <tr
                      key={region}
                      onClick={() => handleSelectRegion(region)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-light-surface-container dark:bg-dark-surface-container-high'
                          : 'hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container-low/70'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                        {region === 'West' ? 'West (Maharashtra & Rajasthan)' : region}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[13px] font-medium tabular-nums whitespace-nowrap">
                        {row.window}
                      </td>
                      <td className="py-3.5 px-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {row.gateways}
                      </td>
                      <td className="py-3.5 px-4 text-light-on-surface dark:text-dark-on-surface">
                        {row.spotlight}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
