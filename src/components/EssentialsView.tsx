import { CreditCard, PhoneCall, ShieldCheck, Shirt, TrainFront } from 'lucide-react';
import { PACKING_ITEMS } from '../data/heritageData';
import type { Translations } from '../data/translations';

interface EssentialsViewProps {
  packing: Record<string, boolean>;
  onTogglePacking: (itemId: string) => void;
  onResetPacking: () => void;
  t: Translations;
}

export function EssentialsView({
  packing,
  onTogglePacking,
  onResetPacking,
  t,
}: EssentialsViewProps) {
  const checkedCount = PACKING_ITEMS.filter((item) => Boolean(packing[item.id])).length;
  const pct = Math.round((checkedCount / PACKING_ITEMS.length) * 100);

  return (
    <main>
      {/* Hero & 4 Core Readiness Pillars */}
      <section className="py-10 md:py-12 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 flex flex-col gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-light-primary dark:text-dark-primary mb-2.5">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Ground Readiness &amp; Cultural Etiquette</span>
            </div>
            <h1 className="font-display text-[34px] md:text-[50px] font-bold leading-[1.1] tracking-tight text-light-on-surface dark:text-dark-on-surface">
              {t.essentialsTitle}
            </h1>
            <p className="text-[15px] md:text-[16px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
              {t.essentialsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <article className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary inline-flex items-center justify-center shrink-0">
                  <TrainFront className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-[26px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  Local Transport &amp; Last-Mile
                </h2>
              </div>
              <p className="text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Use Indian Railways (IRCTC) and state buses for intercity routes. At heritage hubs, prefer pre-paid airport/station booths, metro rail, or metered auto-rickshaws.
              </p>
            </article>

            <article className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary inline-flex items-center justify-center shrink-0">
                  <CreditCard className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-[26px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  UPI, Cards &amp; Small Cash
                </h2>
              </div>
              <p className="text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                UPI (BHIM, GPay, PhonePe) is widely accepted across India. Always carry ₹500–₹1,500 in small notes (₹20/₹50/₹100) for rural forts, shoe-keepers, and local ferries.
              </p>
            </article>

            <article className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary inline-flex items-center justify-center shrink-0">
                  <Shirt className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-[26px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  Temple &amp; Monument Etiquette
                </h2>
              </div>
              <p className="text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Remove footwear before entering sacred sanctums, wear modest attire covering shoulders and knees, and follow ASI bans on flash photography, tripods, and drones.
              </p>
            </article>

            <article className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-light-tertiary dark:bg-dark-tertiary text-light-on-tertiary dark:text-dark-on-tertiary inline-flex items-center justify-center shrink-0">
                  <PhoneCall className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-[26px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  Emergency Helplines (Verify Live)
                </h2>
              </div>
              <p className="text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                National Emergency: <strong className="text-light-on-surface dark:text-dark-on-surface font-mono tabular-nums">112</strong> · Incredible India Tourist Helpline: <strong className="text-light-on-surface dark:text-dark-on-surface font-mono tabular-nums">1800-11-1363 / 1363</strong> · Railway Assistance: <strong className="text-light-on-surface dark:text-dark-on-surface font-mono tabular-nums">139</strong>. (Sample placeholder note — verify live numbers.)
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Interactive Packing Checklist */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6">
          <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 md:p-8 flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-[30px] md:text-[36px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  {t.packingTitle}
                </h2>
                <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  Checked items persist automatically in your browser’s localStorage across sessions.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-[13px] font-medium text-light-primary dark:text-dark-primary tabular-nums whitespace-nowrap">
                  {checkedCount}/{PACKING_ITEMS.length} packed ({pct}%)
                </span>
                <button
                  type="button"
                  onClick={onResetPacking}
                  className="px-3.5 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.resetChecklist}
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div
              className="w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Packing completion progress"
            >
              <div
                className="h-full bg-success transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>

            {/* Checklist Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PACKING_ITEMS.map((item) => {
                const checked = Boolean(packing[item.id]);
                return (
                  <label
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low cursor-pointer hover:border-light-primary/60 dark:hover:border-dark-primary/60 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onTogglePacking(item.id)}
                        className="rounded accent-light-primary dark:accent-dark-primary w-4 h-4 shrink-0"
                      />
                      <span
                        className={`text-[14px] ${
                          checked
                            ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                      {item.cat}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
