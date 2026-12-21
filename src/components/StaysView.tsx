import { useMemo, useRef, useState } from 'react';
import { BookmarkCheck, Building2, RotateCcw, Search } from 'lucide-react';
import type { RegionFilter, Stay, StayTier, StayTierFilter } from '../types';
import type { Translations } from '../data/translations';

interface StaysViewProps {
  stays: Stay[];
  savedStayId: string | null;
  onToggleSaveStay: (stayId: string) => void;
  t: Translations;
}

const TIER_CARDS: Array<{
  tier: StayTier;
  label: string;
  priceRange: string;
  title: string;
  desc: string;
  bestFor: string;
  accentClass: string;
}> = [
  {
    tier: 'Budget',
    label: 'Tier 1',
    priceRange: '₹800 – ₹1,800',
    title: 'Budget & Backpacker',
    desc: 'Hostels, homestays, and clean dharamshalas near railway stations and bus stands.',
    bestFor: 'Best for Solo & Students',
    accentClass: 'text-light-primary dark:text-dark-primary',
  },
  {
    tier: 'Mid-Range',
    label: 'Tier 2',
    priceRange: '₹2,500 – ₹5,500',
    title: 'Mid-Range Comfort',
    desc: 'Family-friendly boutique hotels with breakfast, parking, and elder-accessible rooms.',
    bestFor: 'Best for Family & Culture',
    accentClass: 'text-light-tertiary dark:text-dark-tertiary',
  },
  {
    tier: 'Heritage',
    label: 'Tier 3',
    priceRange: '₹7,500 – ₹14,000+',
    title: 'Heritage & Luxury',
    desc: 'Restored Maratha wadas, Rajput havelis, and historic courtyard retreats.',
    bestFor: 'Best for Cultural Immersion',
    accentClass: 'text-accent dark:text-dark-secondary',
  },
];

export function StaysView({ stays, savedStayId, onToggleSaveStay, t }: StaysViewProps) {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('All');
  const [tierFilter, setTierFilter] = useState<StayTierFilter>('All');
  const catalogRef = useRef<HTMLElement | null>(null);

  const savedStay = savedStayId ? stays.find((s) => s.id === savedStayId) ?? null : null;

  const filteredStays = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stays.filter((s) => {
      if (regionFilter !== 'All' && s.region !== regionFilter) return false;
      if (tierFilter !== 'All' && s.tier !== tierFilter) return false;
      if (q) {
        const hay = `${s.name} ${s.location} ${s.area} ${s.region} ${s.tier} ${s.nearSite} ${s.bestFor} ${s.amenities.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [stays, search, regionFilter, tierFilter]);

  const handleReset = () => {
    setSearch('');
    setRegionFilter('All');
    setTierFilter('All');
  };

  const handleTierSelect = (tier: StayTier) => {
    setTierFilter(tier);
    catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main>
      {/* Hero & 3-Tier Overview */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low py-8 md:py-12">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col gap-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-light-primary dark:text-dark-primary">
                <Building2 className="w-4 h-4" aria-hidden="true" />
                <span>3-Tier Accommodation Guide</span>
              </div>
              <h1 className="font-display text-[34px] md:text-[50px] font-bold leading-[1.1] tracking-tight text-light-on-surface dark:text-dark-on-surface">
                {t.staysTitle}
              </h1>
              <p className="text-[15px] md:text-[16px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {t.staysSubtitle}
              </p>
            </div>

            <div className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container flex items-center gap-3 shrink-0">
              <BookmarkCheck
                className="w-6 h-6 text-light-primary dark:text-dark-primary shrink-0"
                aria-hidden="true"
              />
              <div>
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                  Saved for Trip Planner
                </span>
                <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface block font-mono tabular-nums">
                  {savedStay
                    ? `${savedStay.name} (₹${savedStay.price.toLocaleString('en-IN')}/night)`
                    : 'None selected yet'}
                </span>
              </div>
            </div>
          </div>

          {/* 3-Tier Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {TIER_CARDS.map((card) => {
              const active = tierFilter === card.tier;
              return (
                <button
                  key={card.tier}
                  type="button"
                  onClick={() => handleTierSelect(card.tier)}
                  className={`text-left rounded-md border p-5 flex flex-col justify-between gap-3 transition-colors cursor-pointer ${
                    active
                      ? 'border-light-primary dark:border-dark-primary bg-light-surface-container dark:bg-dark-surface-container-high'
                      : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-light-primary dark:hover:border-dark-primary'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2 text-[12px]">
                      <span className={`font-semibold ${card.accentClass}`}>{card.label}</span>
                      <span className="font-mono font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {card.priceRange}
                      </span>
                    </div>
                    <h2 className="font-headline text-[26px] font-bold text-light-on-surface dark:text-dark-on-surface">
                      {card.title}
                    </h2>
                    <p className="text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1.5">
                      {card.desc}
                    </p>
                  </div>
                  <span className="text-[12px] font-semibold text-light-primary dark:text-dark-primary pt-2">
                    {card.bestFor}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filterable Stay Catalog */}
      <section ref={catalogRef} className="py-12">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6">
          <div className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label
                htmlFor="stay-search"
                className="block text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1.5"
              >
                Search Stays
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="stay-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Madurai, Amritsar, Mysuru, Mandu, Modhera, Jaipur..."
                  className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[14px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="stay-region"
                className="block text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1.5"
              >
                Region
              </label>
              <select
                id="stay-region"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value as RegionFilter)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[14px] py-2 px-3 focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              >
                <option value="All">All Regions</option>
                <option value="West">West (Maharashtra &amp; Rajasthan)</option>
                <option value="North">North</option>
                <option value="South">South</option>
                <option value="East">East</option>
                <option value="Central">Central</option>
                <option value="North-East">North-East</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="stay-tier"
                className="block text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1.5"
              >
                Accommodation Tier
              </label>
              <select
                id="stay-tier"
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value as StayTierFilter)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[14px] py-2 px-3 focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              >
                <option value="All">All Tiers</option>
                <option value="Budget">Budget / Backpacker</option>
                <option value="Mid-Range">Mid-Range</option>
                <option value="Heritage">Heritage / Luxury</option>
              </select>
            </div>

            <div>
              <button
                type="button"
                onClick={handleReset}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[14px] font-semibold hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{t.resetFilters}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <h2 className="font-headline text-[30px] md:text-[36px] font-bold text-light-on-surface dark:text-dark-on-surface">
              Curated Sample Stays
            </h2>
            <span className="font-mono text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Showing {filteredStays.length} of {stays.length} stays
            </span>
          </div>

          {filteredStays.length === 0 ? (
            <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-10 text-center max-w-lg mx-auto">
              <Building2 className="w-10 h-10 text-light-primary dark:text-dark-primary mx-auto mb-3" aria-hidden="true" />
              <h3 className="font-headline text-[26px] font-bold text-light-on-surface dark:text-dark-on-surface mb-2">
                No matching stays found
              </h3>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-4">
                Try resetting the region or tier filter.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                {t.resetFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredStays.map((stay) => {
                const isSaved = savedStayId === stay.id;
                return (
                  <article
                    key={stay.id}
                    className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-4 h-full transition-colors hover:border-light-outline dark:hover:border-dark-outline"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 text-[12px]">
                        <span className="font-semibold text-light-primary dark:text-dark-primary">
                          {stay.tier} · {stay.region}
                        </span>
                        <span className="font-mono font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          ★ {stay.rating}
                        </span>
                      </div>
                      <h3 className="text-[19px] font-semibold text-light-on-surface dark:text-dark-on-surface leading-snug">
                        {stay.name}
                      </h3>
                      <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {stay.area}, {stay.location}
                      </p>
                      <p className="text-[13px] font-medium text-light-tertiary dark:text-dark-tertiary">
                        {stay.distance} · Near {stay.nearSite}
                      </p>
                      <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1">
                        {stay.bestFor} · {stay.amenities.join(' · ')}
                      </p>
                    </div>

                    <footer className="pt-3.5 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                      <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                        ₹{stay.price.toLocaleString('en-IN')}/night
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleSaveStay(stay.id)}
                        className={`px-3.5 py-1.5 rounded text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isSaved
                            ? 'bg-success text-on-success'
                            : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary'
                        }`}
                      >
                        {isSaved ? 'Saved to Trip' : 'Save Stay to Trip'}
                      </button>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
