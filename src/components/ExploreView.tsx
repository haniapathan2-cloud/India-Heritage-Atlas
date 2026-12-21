import { useMemo } from 'react';
import { Compass, Heart, Navigation, RotateCcw, Search } from 'lucide-react';
import type {
  CategoryFilter,
  CrowdFilter,
  CrowdLevel,
  Destination,
  PopularityFilter,
  RegionFilter,
  SortOption,
} from '../types';
import type { Translations } from '../data/translations';
import { DestinationImage } from './DestinationImage';

interface ExploreViewProps {
  destinations: Destination[];
  favorites: string[];
  showFavoritesOnly: boolean;
  searchQuery: string;
  regionFilter: RegionFilter;
  categoryFilter: CategoryFilter;
  crowdFilter: CrowdFilter;
  popularityFilter: PopularityFilter;
  sortBy: SortOption;
  onSearchChange: (q: string) => void;
  onRegionChange: (r: RegionFilter) => void;
  onCategoryChange: (c: CategoryFilter) => void;
  onCrowdChange: (c: CrowdFilter) => void;
  onPopularityChange: (p: PopularityFilter) => void;
  onSortChange: (s: SortOption) => void;
  onResetFilters: () => void;
  onToggleFavorite: (siteId: string) => void;
  onOpenSite: (site: Destination) => void;
  t: Translations;
}

const CROWD_RANK: Record<CrowdLevel, number> = {
  Low: 0,
  Moderate: 1,
  High: 2,
};

const TRENDING_CHIPS = [
  { label: 'Meenakshi Temple', query: 'Meenakshi' },
  { label: 'Golden Temple', query: 'Golden Temple' },
  { label: 'Hawa Mahal', query: 'Hawa Mahal' },
  { label: 'Mysore Palace', query: 'Mysore Palace' },
  { label: 'Modhera', query: 'Modhera', highlight: true },
  { label: 'Jahaz Mahal', query: 'Mandu', highlight: true },
  { label: 'Spiti Valley', query: 'Spiti', highlight: true },
  { label: 'Sangamner', query: 'Sangamner', highlight: true },
];

export function ExploreView({
  destinations,
  favorites,
  showFavoritesOnly,
  searchQuery,
  regionFilter,
  categoryFilter,
  crowdFilter,
  popularityFilter,
  sortBy,
  onSearchChange,
  onRegionChange,
  onCategoryChange,
  onCrowdChange,
  onPopularityChange,
  onSortChange,
  onResetFilters,
  onToggleFavorite,
  onOpenSite,
  t,
}: ExploreViewProps) {
  const counts = useMemo(() => {
    const base = showFavoritesOnly
      ? destinations.filter((d) => favorites.includes(d.id))
      : destinations;
    return {
      all: base.length,
      popular: base.filter((d) => d.popularity === 'popular').length,
      hiddenGem: base.filter((d) => d.popularity === 'hidden-gem').length,
    };
  }, [destinations, favorites, showFavoritesOnly]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = destinations.filter((d) => {
      if (showFavoritesOnly && !favorites.includes(d.id)) return false;
      if (popularityFilter !== 'All' && d.popularity !== popularityFilter) return false;
      if (regionFilter !== 'All' && d.region !== regionFilter) return false;
      if (categoryFilter !== 'All' && d.category !== categoryFilter) return false;
      if (crowdFilter !== 'All' && d.crowd !== crowdFilter) return false;
      if (q) {
        const hay = `${d.name} ${d.city} ${d.state} ${d.region} ${d.category} ${d.tag} ${d.summary} ${d.popularity === 'hidden-gem' ? 'hidden gem offbeat' : 'popular icon'}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'crowd-asc') {
      return [...list].sort((a, b) => CROWD_RANK[a.crowd] - CROWD_RANK[b.crowd] || a.name.localeCompare(b.name));
    }
    if (sortBy === 'hours-asc') {
      return [...list].sort((a, b) => a.hours - b.hours || a.name.localeCompare(b.name));
    }
    if (sortBy === 'alpha') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [
    destinations,
    favorites,
    showFavoritesOnly,
    popularityFilter,
    searchQuery,
    regionFilter,
    categoryFilter,
    crowdFilter,
    sortBy,
  ]);

  return (
    <main>
      {/* Explore Header & Omnibar */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low py-8 md:py-10">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 flex flex-col gap-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="font-display text-[34px] md:text-[50px] font-bold leading-[1.1] tracking-tight text-light-on-surface dark:text-dark-on-surface">
                {t.exploreTitle}
              </h1>
              <p className="text-[15px] md:text-[16px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
                {t.exploreSubtitle}
              </p>
            </div>
            <span className="font-mono text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
              {showFavoritesOnly ? 'Favorites · ' : ''}Showing {filtered.length} of {destinations.length} sites
            </span>
          </div>

          {/* Live Omnibar + Trending Searches */}
          <div className="flex flex-col gap-3">
            <div className="relative">
              <Search
                className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="Search heritage destinations"
                placeholder={t.searchPlaceholder}
                className="w-full pl-11 pr-4 py-3 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[14px] placeholder:text-light-on-surface-variant/80 dark:placeholder:text-dark-on-surface-variant/80 focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1">
                {t.trending}
              </span>
              {TRENDING_CHIPS.map((chip) => {
                const isActive = searchQuery.toLowerCase() === chip.query.toLowerCase();
                return (
                  <button
                    key={chip.query}
                    type="button"
                    onClick={() => onSearchChange(isActive ? '' : chip.query)}
                    className={`px-3 py-1 rounded-full border text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                        : chip.highlight
                        ? 'border-light-primary dark:border-dark-primary bg-light-surface-container dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary'
                        : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Discovery Filter Tabs (All / Popular Icons / Hidden Gems) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter by popularity"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container"
            >
              {(
                [
                  { id: 'All', label: 'All Sites', count: counts.all },
                  { id: 'popular', label: 'Popular Icons', count: counts.popular },
                  { id: 'hidden-gem', label: 'Hidden Gems', count: counts.hiddenGem },
                ] as Array<{ id: PopularityFilter; label: string; count: number }>
              ).map((tab) => {
                const active = popularityFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onPopularityChange(tab.id)}
                    className={`px-3.5 py-1.5 rounded text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>

            <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Mix iconic UNESCO monuments with quieter offbeat valleys, islands &amp; palaces.
            </span>
          </div>

          {/* Multi-Facet Filter Bar */}
          <div className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label
                htmlFor="filter-region"
                className="block text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1.5"
              >
                Region
              </label>
              <select
                id="filter-region"
                value={regionFilter}
                onChange={(e) => onRegionChange(e.target.value as RegionFilter)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface text-[14px] py-2 px-3 focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              >
                <option value="All">All Regions</option>
                <option value="North">North</option>
                <option value="West">West (Maharashtra &amp; Rajasthan)</option>
                <option value="South">South</option>
                <option value="East">East</option>
                <option value="Central">Central</option>
                <option value="North-East">North-East</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-category"
                className="block text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1.5"
              >
                Category
              </label>
              <select
                id="filter-category"
                value={categoryFilter}
                onChange={(e) => onCategoryChange(e.target.value as CategoryFilter)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface text-[14px] py-2 px-3 focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              >
                <option value="All">All Categories</option>
                <option value="Forts & Palaces">Forts &amp; Palaces</option>
                <option value="Temples & Spiritual">Temples &amp; Spiritual</option>
                <option value="Nature & Hills">Nature &amp; Hills</option>
                <option value="Cultural & UNESCO">Cultural &amp; UNESCO</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-crowd"
                className="block text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1.5"
              >
                Crowd Level
              </label>
              <select
                id="filter-crowd"
                value={crowdFilter}
                onChange={(e) => onCrowdChange(e.target.value as CrowdFilter)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface text-[14px] py-2 px-3 focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              >
                <option value="All">Any Crowd Level</option>
                <option value="Low">Low Crowd</option>
                <option value="Moderate">Moderate Crowd</option>
                <option value="High">High / Popular</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-sort"
                className="block text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1.5"
              >
                Sort By
              </label>
              <select
                id="filter-sort"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface text-[14px] py-2 px-3 focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              >
                <option value="curated">Curated Order</option>
                <option value="crowd-asc">Least Crowded First</option>
                <option value="hours-asc">Quickest Visit</option>
                <option value="alpha">Alphabetical (A–Z)</option>
              </select>
            </div>

            <div>
              <button
                type="button"
                onClick={onResetFilters}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface text-[14px] font-semibold hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{t.resetFilters}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Destination Catalog Grid */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6">
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-10 text-center max-w-lg mx-auto">
              <Compass className="w-10 h-10 text-light-primary dark:text-dark-primary mx-auto mb-3" aria-hidden="true" />
              <h2 className="font-headline text-[26px] font-bold text-light-on-surface dark:text-dark-on-surface mb-2">
                No matching heritage sites
              </h2>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-5">
                Try clearing your search query or resetting the region and category filters.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="px-5 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                {t.resetFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filtered.map((site) => {
                const isFav = favorites.includes(site.id);
                return (
                  <article
                    key={site.id}
                    className="group rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden flex flex-col justify-between h-full transition-colors hover:border-light-outline dark:hover:border-dark-outline"
                  >
                    <div>
                      <div className="relative overflow-hidden">
                        <DestinationImage
                          src={site.img}
                          alt={site.name}
                          className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(site.id)}
                          aria-label={isFav ? `Remove ${site.name} from favorites` : `Save ${site.name} to favorites`}
                          aria-pressed={isFav}
                          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center backdrop-blur-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
                        >
                          <Heart
                            className={`w-[18px] h-[18px] ${
                              isFav
                                ? 'text-light-primary dark:text-dark-primary fill-current'
                                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <div className="p-5 flex flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                          <span
                            className={`font-semibold ${
                              site.popularity === 'hidden-gem'
                                ? 'text-light-tertiary dark:text-dark-tertiary'
                                : 'text-light-primary dark:text-dark-primary'
                            }`}
                          >
                            {site.popularity === 'hidden-gem' ? 'Hidden Gem' : 'Popular Icon'}
                          </span>
                          <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">
                            ·
                          </span>
                          <span className="font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {site.tag}
                          </span>
                          <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">
                            ·
                          </span>
                          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono tabular-nums">
                            {site.season}
                          </span>
                        </div>
                        <header>
                          <h2 className="text-[19px] font-semibold leading-snug text-light-on-surface dark:text-dark-on-surface">
                            {site.name}
                          </h2>
                          <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                            {site.city}, {site.state} · {site.region}
                          </p>
                        </header>
                        <p className="text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2 mt-1">
                          {site.summary}
                        </p>
                      </div>
                    </div>

                    <footer className="px-5 py-3.5 bg-light-surface-container-low dark:bg-dark-surface-container-high border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                      <span className="font-mono text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                        ~{site.hours} hrs · {site.crowd}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${site.lat},${site.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Get Google Maps directions to ${site.name}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[12px] font-semibold hover:border-light-primary dark:hover:border-dark-primary transition-colors whitespace-nowrap"
                        >
                          <Navigation className="w-3.5 h-3.5 text-light-tertiary dark:text-dark-tertiary" aria-hidden="true" />
                          <span>Map</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => onOpenSite(site)}
                          className="px-3.5 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {t.inspectGuide}
                        </button>
                      </div>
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
