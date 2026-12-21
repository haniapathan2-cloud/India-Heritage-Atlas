import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_FAVORITES,
  DEFAULT_ITINERARY,
  DEFAULT_PACKING,
  DESTINATIONS,
  STAYS,
} from './data/heritageData';
import { TRANSLATIONS } from './data/translations';
import { safeGet, safeSet } from './utils/storage';
import type {
  CategoryFilter,
  CrowdFilter,
  DayNumber,
  Destination,
  Itinerary,
  LangCode,
  PopularityFilter,
  RegionFilter,
  SlotName,
  SortOption,
  StayTier,
  ViewId,
} from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { DestinationDrawer } from './components/DestinationDrawer';
import { ExploreView } from './components/ExploreView';
import { MapView } from './components/MapView';
import { StaysView } from './components/StaysView';
import { PlannerView } from './components/PlannerView';
import { EssentialsView } from './components/EssentialsView';

const VALID_VIEWS: ViewId[] = ['explore', 'map', 'stays', 'planner', 'essentials'];

function readInitialView(): ViewId {
  const hash = window.location.hash.replace('#', '') as ViewId;
  return VALID_VIEWS.includes(hash) ? hash : 'explore';
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>(readInitialView);
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    safeGet<'light' | 'dark'>('iha_theme', 'light'),
  );
  const [lang, setLang] = useState<LangCode>(() => safeGet<LangCode>('iha_lang', 'en'));
  const [favorites, setFavorites] = useState<string[]>(() =>
    safeGet<string[]>('iha_favorites', DEFAULT_FAVORITES),
  );
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [savedStayId, setSavedStayId] = useState<string | null>(() =>
    safeGet<string | null>('iha_saved_stay', null),
  );
  const [travelers, setTravelers] = useState<number>(() =>
    safeGet<number>('iha_travelers', 4),
  );
  const [plannerTier, setPlannerTier] = useState<StayTier>(() =>
    safeGet<StayTier>('iha_planner_tier', 'Mid-Range'),
  );
  const [itinerary, setItinerary] = useState<Itinerary>(() =>
    safeGet<Itinerary>('iha_itinerary', DEFAULT_ITINERARY),
  );
  const [packing, setPacking] = useState<Record<string, boolean>>(() =>
    safeGet<Record<string, boolean>>('iha_packing', DEFAULT_PACKING),
  );

  // Explore filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('All');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [crowdFilter, setCrowdFilter] = useState<CrowdFilter>('All');
  const [popularityFilter, setPopularityFilter] = useState<PopularityFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('curated');

  // Drawer / overlay state
  const [activeSite, setActiveSite] = useState<Destination | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Sync .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    safeSet('iha_theme', theme);
  }, [theme]);

  useEffect(() => {
    safeSet('iha_lang', lang);
  }, [lang]);

  useEffect(() => {
    safeSet('iha_favorites', favorites);
  }, [favorites]);

  useEffect(() => {
    safeSet('iha_saved_stay', savedStayId);
  }, [savedStayId]);

  useEffect(() => {
    safeSet('iha_travelers', travelers);
  }, [travelers]);

  useEffect(() => {
    safeSet('iha_planner_tier', plannerTier);
  }, [plannerTier]);

  useEffect(() => {
    safeSet('iha_itinerary', itinerary);
  }, [itinerary]);

  useEffect(() => {
    safeSet('iha_packing', packing);
  }, [packing]);

  // Hash navigation sync
  useEffect(() => {
    const onHashChange = () => {
      const next = readInitialView();
      setActiveView(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Escape key closes drawers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveSite(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = (view: ViewId) => {
    setActiveView(view);
    window.history.replaceState(null, '', `#${view}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (siteId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(siteId);
      showToast(exists ? 'Removed from favorites' : 'Saved to favorites');
      return exists ? prev.filter((id) => id !== siteId) : [...prev, siteId];
    });
  };

  const handleHeaderFavoritesClick = () => {
    if (activeView !== 'explore') {
      handleNavigate('explore');
      setShowFavoritesOnly(true);
    } else {
      setShowFavoritesOnly((prev) => !prev);
    }
  };

  const handleResetExploreFilters = () => {
    setSearchQuery('');
    setRegionFilter('All');
    setCategoryFilter('All');
    setCrowdFilter('All');
    setPopularityFilter('All');
    setSortBy('curated');
    setShowFavoritesOnly(false);
  };

  const handleUpdateSlot = (day: DayNumber, slot: SlotName, siteId: string | null) => {
    setItinerary((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [slot]: siteId,
      },
    }));
    if (siteId) {
      const site = DESTINATIONS.find((d) => d.id === siteId);
      if (site) {
        showToast(`Added ${site.name} to Day ${day} (${slot})`);
      }
    }
  };

  const handleAddFromDrawer = (site: Destination, day: DayNumber, slot: SlotName) => {
    handleUpdateSlot(day, slot, site.id);
  };

  const handleToggleSaveStay = (stayId: string) => {
    setSavedStayId((prev) => {
      const next = prev === stayId ? null : stayId;
      showToast(next ? 'Stay saved — synced with Trip Planner' : 'Stay removed from Trip Planner');
      return next;
    });
  };

  const handleTogglePacking = (itemId: string) => {
    setPacking((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const handleResetPacking = () => {
    setPacking({});
    showToast('Packing checklist cleared');
  };

  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        favoritesCount={favorites.length}
        showFavoritesOnly={showFavoritesOnly}
        onToggleFavorites={handleHeaderFavoritesClick}
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        mobileMenuOpen={mobileMenuOpen}
        onSetMobileMenuOpen={setMobileMenuOpen}
        t={t}
      />

      <div className="flex-1">
        {activeView === 'explore' && (
          <ExploreView
            destinations={DESTINATIONS}
            favorites={favorites}
            showFavoritesOnly={showFavoritesOnly}
            searchQuery={searchQuery}
            regionFilter={regionFilter}
            categoryFilter={categoryFilter}
            crowdFilter={crowdFilter}
            popularityFilter={popularityFilter}
            sortBy={sortBy}
            onSearchChange={setSearchQuery}
            onRegionChange={setRegionFilter}
            onCategoryChange={setCategoryFilter}
            onCrowdChange={setCrowdFilter}
            onPopularityChange={setPopularityFilter}
            onSortChange={setSortBy}
            onResetFilters={handleResetExploreFilters}
            onToggleFavorite={handleToggleFavorite}
            onOpenSite={setActiveSite}
            t={t}
          />
        )}

        {activeView === 'map' && (
          <MapView
            destinations={DESTINATIONS}
            onOpenSite={setActiveSite}
            onToast={showToast}
            t={t}
          />
        )}

        {activeView === 'stays' && (
          <StaysView
            stays={STAYS}
            savedStayId={savedStayId}
            onToggleSaveStay={handleToggleSaveStay}
            t={t}
          />
        )}

        {activeView === 'planner' && (
          <PlannerView
            destinations={DESTINATIONS}
            stays={STAYS}
            itinerary={itinerary}
            savedStayId={savedStayId}
            travelers={travelers}
            plannerTier={plannerTier}
            packing={packing}
            onUpdateSlot={handleUpdateSlot}
            onChangeTravelers={setTravelers}
            onChangeTier={setPlannerTier}
            onTogglePacking={handleTogglePacking}
            onResetPacking={handleResetPacking}
            onNavigate={handleNavigate}
            onToast={showToast}
            t={t}
          />
        )}

        {activeView === 'essentials' && (
          <EssentialsView
            packing={packing}
            onTogglePacking={handleTogglePacking}
            onResetPacking={handleResetPacking}
            t={t}
          />
        )}
      </div>

      <Footer activeView={activeView} onNavigate={handleNavigate} t={t} />

      <DestinationDrawer
        site={activeSite}
        stays={STAYS}
        savedStayId={savedStayId}
        isFavorite={activeSite ? favorites.includes(activeSite.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onToggleSaveStay={handleToggleSaveStay}
        onOpenAllStays={() => handleNavigate('stays')}
        onClose={() => setActiveSite(null)}
        onAddToTrip={handleAddFromDrawer}
        onToast={showToast}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 px-4 py-3 rounded-md bg-light-inverse-surface dark:bg-dark-inverse-surface text-light-inverse-on-surface dark:text-dark-inverse-on-surface text-[13px] font-semibold border border-light-outline-variant dark:border-dark-outline-variant shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
