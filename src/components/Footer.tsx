import type { ViewId } from '../types';
import type { Translations } from '../data/translations';

interface FooterProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  t: Translations;
}

export function Footer({ activeView, onNavigate, t }: FooterProps) {
  const isPlanner = activeView === 'planner';

  return (
    <footer className="bg-light-surface-container-low dark:bg-dark-surface-container-low py-10 border-t border-light-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface">
            {t.brandTitle}
          </p>
          <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 max-w-xl">
            {t.footerNotice}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate(isPlanner ? 'explore' : 'planner')}
            className="text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline cursor-pointer whitespace-nowrap"
          >
            {isPlanner ? t.backToExplore : t.openTripPlanner}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.navMap}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('essentials')}
            className="text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.navEssentials}
          </button>
        </div>
      </div>
    </footer>
  );
}
