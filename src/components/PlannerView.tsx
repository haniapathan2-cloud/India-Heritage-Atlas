import { Building2, CalendarDays, Copy, Minus, Plus, Printer, Trash2 } from 'lucide-react';
import { DAILY_PER_PERSON, PACKING_ITEMS, TIER_RATES } from '../data/heritageData';
import type {
  DayNumber,
  Destination,
  Itinerary,
  SlotName,
  Stay,
  StayTier,
  ViewId,
} from '../types';
import type { Translations } from '../data/translations';

interface PlannerViewProps {
  destinations: Destination[];
  stays: Stay[];
  itinerary: Itinerary;
  savedStayId: string | null;
  travelers: number;
  plannerTier: StayTier;
  packing: Record<string, boolean>;
  onUpdateSlot: (day: DayNumber, slot: SlotName, siteId: string | null) => void;
  onChangeTravelers: (count: number) => void;
  onChangeTier: (tier: StayTier) => void;
  onTogglePacking: (itemId: string) => void;
  onResetPacking: () => void;
  onNavigate: (view: ViewId) => void;
  onToast: (message: string) => void;
  t: Translations;
}

const DAYS: DayNumber[] = [1, 2, 3];
const SLOTS: SlotName[] = ['Morning', 'Afternoon', 'Evening'];

export function PlannerView({
  destinations,
  stays,
  itinerary,
  savedStayId,
  travelers,
  plannerTier,
  packing,
  onUpdateSlot,
  onChangeTravelers,
  onChangeTier,
  onTogglePacking,
  onResetPacking,
  onNavigate,
  onToast,
  t,
}: PlannerViewProps) {
  let totalHours = 0;
  let siteCount = 0;
  for (const d of DAYS) {
    for (const s of SLOTS) {
      const id = itinerary[d]?.[s];
      const site = id ? destinations.find((x) => x.id === id) : undefined;
      if (site) {
        totalHours += site.hours;
        siteCount += 1;
      }
    }
  }

  const savedStay = savedStayId ? stays.find((s) => s.id === savedStayId) ?? null : null;
  const stayRate = savedStay ? savedStay.price : TIER_RATES[plannerTier];
  const rooms = Math.ceil(travelers / 2);
  const stayCost = siteCount > 0 || savedStay ? stayRate * rooms * 2 : 0;
  const dailyCost = siteCount > 0 ? DAILY_PER_PERSON[plannerTier] * travelers * 3 : 0;
  const entryCost = siteCount > 0 ? siteCount * 150 * travelers : 0;
  const totalCost = stayCost + dailyCost + entryCost;

  const compactPacking = PACKING_ITEMS.slice(0, 8);
  const packedCount = compactPacking.filter((item) => Boolean(packing[item.id])).length;

  const handleCopySummary = () => {
    const lines = [
      'India Heritage Atlas — Sample Trip Summary',
      `Travelers: ${travelers} | Tier: ${plannerTier}`,
      '',
    ];
    let count = 0;
    for (const d of DAYS) {
      lines.push(`Day ${d}:`);
      for (const s of SLOTS) {
        const id = itinerary[d]?.[s];
        const site = id ? destinations.find((x) => x.id === id) : undefined;
        if (site) {
          count += 1;
          lines.push(`  - ${s}: ${site.name} (${site.city})`);
        }
      }
    }
    if (count === 0) {
      onToast('Add at least one destination to build your summary.');
      return;
    }
    lines.push(
      '',
      `Estimated Total: ₹${totalCost.toLocaleString('en-IN')}`,
      'Sample Guide Data — verify live timings & prices before visiting.',
    );
    const text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => onToast('Trip summary copied'))
        .catch(() => onToast('Use Print Summary to export'));
    } else {
      onToast('Use Print Summary to export');
    }
  };

  return (
    <main>
      <section className="py-10 md:py-12 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 flex flex-col gap-8">
          {/* Header & Actions */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-light-primary dark:text-dark-primary mb-2.5">
                <CalendarDays className="w-4 h-4" aria-hidden="true" />
                <span>Interactive Itinerary &amp; ₹ Estimator</span>
              </div>
              <h1 className="font-display text-[34px] md:text-[50px] font-bold leading-[1.1] tracking-tight text-light-on-surface dark:text-dark-on-surface">
                {t.plannerTitle}
              </h1>
              <p className="text-[15px] md:text-[16px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
                {t.plannerSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 no-print">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-[14px] font-semibold hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer whitespace-nowrap"
              >
                <Copy className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span>{t.copySummary}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>{t.printSummary}</span>
              </button>
            </div>
          </div>

          {/* Budget Estimator Dashboard */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Controls Card */}
            <div className="lg:col-span-5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-6 flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-5">
                <h2 className="font-headline text-[26px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  Trip Parameters
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="planner-travelers"
                      className="block text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1.5"
                    >
                      Travelers (1–10)
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Decrease travelers"
                        onClick={() => onChangeTravelers(Math.max(1, travelers - 1))}
                        className="w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container inline-flex items-center justify-center hover:border-light-primary dark:hover:border-dark-primary cursor-pointer"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <input
                        id="planner-travelers"
                        type="number"
                        min={1}
                        max={10}
                        value={travelers}
                        onChange={(e) =>
                          onChangeTravelers(Math.max(1, Math.min(10, Number(e.target.value) || 1)))
                        }
                        className="w-16 text-center rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-mono text-[14px] font-medium py-1.5 tabular-nums"
                      />
                      <button
                        type="button"
                        aria-label="Increase travelers"
                        onClick={() => onChangeTravelers(Math.min(10, travelers + 1))}
                        className="w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container inline-flex items-center justify-center hover:border-light-primary dark:hover:border-dark-primary cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="planner-tier"
                      className="block text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1.5"
                    >
                      Stay &amp; Travel Tier
                    </label>
                    <select
                      id="planner-tier"
                      value={plannerTier}
                      onChange={(e) => onChangeTier(e.target.value as StayTier)}
                      className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-[14px] py-2 px-3"
                    >
                      <option value="Budget">Budget (₹1,200/night)</option>
                      <option value="Mid-Range">Mid-Range (₹3,800/night)</option>
                      <option value="Heritage">Heritage (₹9,500/night)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Building2
                    className="w-[18px] h-[18px] text-light-primary dark:text-dark-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-[12px] text-light-on-surface dark:text-dark-on-surface truncate font-mono tabular-nums">
                    {savedStay
                      ? `${savedStay.name} (₹${savedStay.price.toLocaleString('en-IN')}/night)`
                      : `${plannerTier} tier (₹${stayRate.toLocaleString('en-IN')}/night)`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('stays')}
                  className="text-[12px] font-semibold text-light-primary dark:text-dark-primary hover:underline shrink-0 cursor-pointer whitespace-nowrap"
                >
                  Change Stay
                </button>
              </div>
            </div>

            {/* Cost Breakdown Card */}
            <div className="lg:col-span-7 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 flex flex-col justify-between gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-[26px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  Estimated ₹ Breakdown (Sample)
                </h2>
                <span className="font-mono text-[13px] font-medium text-light-tertiary dark:text-dark-tertiary tabular-nums">
                  {totalHours} hrs sightseeing · {rooms} {rooms === 1 ? 'room' : 'rooms'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                    Stay (2 Nights)
                  </span>
                  <span className="font-mono text-[20px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1 block">
                    ₹{stayCost.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                    Meals &amp; Transit
                  </span>
                  <span className="font-mono text-[20px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1 block">
                    ₹{dailyCost.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                    Site Entries
                  </span>
                  <span className="font-mono text-[20px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1 block">
                    ₹{entryCost.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                <span className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Total Estimated Budget
                </span>
                <span className="font-mono text-[26px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                  ₹{totalCost.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Day 1–3 Slot Builder */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {DAYS.map((day) => (
              <div
                key={day}
                className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-5 flex flex-col gap-4"
              >
                <h3 className="font-headline text-[26px] font-bold text-light-on-surface dark:text-dark-on-surface border-b border-light-outline-variant dark:border-dark-outline-variant pb-2">
                  Day {day}
                </h3>
                <div className="flex flex-col gap-3">
                  {SLOTS.map((slot) => {
                    const siteId = itinerary[day]?.[slot];
                    const site = siteId ? destinations.find((d) => d.id === siteId) : undefined;
                    if (site) {
                      return (
                        <div
                          key={slot}
                          className="p-3.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <span className="text-[12px] font-semibold text-light-primary dark:text-dark-primary block">
                              {slot}
                            </span>
                            <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface block truncate">
                              {site.name}
                            </span>
                            <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                              ~{site.hours} hrs · {site.city}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onUpdateSlot(day, slot, null)}
                            aria-label={`Remove ${site.name} from Day ${day} ${slot}`}
                            className="no-print w-8 h-8 rounded-full hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={slot}
                        className="p-3 rounded-md border border-dashed border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2"
                      >
                        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {slot}
                        </span>
                        <select
                          aria-label={`Add destination to Day ${day} ${slot}`}
                          defaultValue=""
                          onChange={(e) => {
                            if (!e.target.value) return;
                            onUpdateSlot(day, slot, e.target.value);
                            e.target.value = '';
                          }}
                          className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-[13px] py-1.5 px-2.5"
                        >
                          <option value="">+ Add heritage site...</option>
                          {destinations.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.city})
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Travel Essentials & Persistent Packing Checklist Preview */}
      <section className="py-12 bg-light-surface-container-low dark:bg-dark-surface-container-low no-print">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <h2 className="font-headline text-[30px] md:text-[36px] font-bold text-light-on-surface dark:text-dark-on-surface">
              {t.navEssentials}
            </h2>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Practical ground readiness for domestic families, international visitors, and solo travelers.
            </p>
            <div className="grid grid-cols-1 gap-4 mt-1">
              <div className="p-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container">
                <h3 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
                  UPI &amp; Small Cash
                </h3>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  UPI works across cities and towns; carry ₹500–₹1,500 in small notes for hill forts, shoe-keepers, and local transit.
                </p>
              </div>
              <div className="p-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container">
                <h3 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
                  Temple &amp; Monument Etiquette
                </h3>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  Remove footwear before sacred sanctums, cover shoulders and knees, and follow ASI flash/tripod restrictions.
                </p>
              </div>
              <div className="p-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container">
                <h3 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
                  Emergency Helplines (Verify Live)
                </h3>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  National Emergency: 112 · Incredible India Tourist Helpline: 1800-11-1363 / 1363.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="font-headline text-[26px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  Packing Checklist
                </h2>
                <span className="font-mono text-[13px] font-medium text-light-primary dark:text-dark-primary tabular-nums">
                  {packedCount}/{compactPacking.length} packed
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {compactPacking.map((item) => {
                  const checked = Boolean(packing[item.id]);
                  return (
                    <label
                      key={item.id}
                      className="flex items-center gap-2.5 p-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low cursor-pointer hover:border-light-primary/60 dark:hover:border-dark-primary/60 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onTogglePacking(item.id)}
                        className="rounded accent-light-primary dark:accent-dark-primary w-4 h-4 shrink-0"
                      />
                      <span
                        className={`text-[13px] ${
                          checked
                            ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {item.shortLabel}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onNavigate('essentials')}
                className="text-[12px] font-semibold text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
              >
                Open Full Packing Guide
              </button>
              <button
                type="button"
                onClick={onResetPacking}
                className="px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
              >
                {t.resetChecklist}
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
