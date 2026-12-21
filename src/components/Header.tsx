import { Heart, Landmark, Menu, Moon, Sun, ShieldCheck, X } from 'lucide-react';
import type { LangCode, ViewId } from '../types';
import type { Translations } from '../data/translations';

interface HeaderProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  favoritesCount: number;
  showFavoritesOnly: boolean;
  onToggleFavorites: () => void;
  lang: LangCode;
  onChangeLang: (lang: LangCode) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  mobileMenuOpen: boolean;
  onSetMobileMenuOpen: (open: boolean) => void;
  t: Translations;
}

export function Header({
  activeView,
  onNavigate,
  favoritesCount,
  showFavoritesOnly,
  onToggleFavorites,
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  mobileMenuOpen,
  onSetMobileMenuOpen,
  t,
}: HeaderProps) {
  const navItems: Array<{ id: ViewId; label: string; isEssentials?: boolean }> = [
    { id: 'explore', label: t.navExplore },
    { id: 'map', label: t.navMap },
    { id: 'stays', label: t.navStays },
    { id: 'planner', label: t.navPlanner },
    { id: 'essentials', label: t.navEssentials, isEssentials: true },
  ];

  const handleNavClick = (view: ViewId) => {
    onNavigate(view);
    onSetMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-sm">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNavClick('explore')}
            className="flex items-center gap-2.5 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary rounded cursor-pointer shrink-0"
          >
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary inline-flex items-center justify-center shrink-0">
              <Landmark className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
            <span className="font-headline text-[19px] sm:text-[21px] font-bold leading-none tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              {t.brandTitle}
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6 shrink-0">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary'
                      : item.isEssentials
                      ? 'text-light-primary dark:text-dark-primary border-transparent hover:border-light-primary/50 dark:hover:border-dark-primary/50'
                      : 'text-light-on-surface dark:text-dark-on-surface border-transparent hover:text-light-primary dark:hover:text-dark-primary'
                  }`}
                >
                  {item.isEssentials && <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Global Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleFavorites}
              aria-pressed={activeView === 'explore' && showFavoritesOnly}
              aria-label="Toggle saved favorites filter"
              title="Saved favorites"
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-[13px] font-mono font-medium tabular-nums transition-colors cursor-pointer shrink-0 ${
                activeView === 'explore' && showFavoritesOnly
                  ? 'border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  activeView === 'explore' && showFavoritesOnly
                    ? 'fill-current'
                    : 'text-light-primary dark:text-dark-primary fill-light-primary/20 dark:fill-dark-primary/20'
                }`}
                aria-hidden="true"
              />
              <span>{favoritesCount}</span>
            </button>

            <label htmlFor="lang-select" className="sr-only">
              Language
            </label>
            <select
              id="lang-select"
              aria-label="Select interface language"
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as LangCode)}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[12px] font-semibold py-1.5 px-2 focus:outline-none focus:border-light-primary dark:focus:border-dark-primary cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="hi">हिंदी</option>
              <option value="mr">मराठी</option>
              <option value="ta">தமிழ்</option>
              <option value="fr">FR</option>
            </select>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
              ) : (
                <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onSetMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => onSetMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface">
                Menu
              </span>
              <button
                type="button"
                onClick={() => onSetMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:border-light-primary cursor-pointer"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => {
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-md text-[15px] font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    {item.isEssentials && <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
