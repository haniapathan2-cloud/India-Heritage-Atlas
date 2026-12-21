import type { DatabaseSync } from 'node:sqlite';
import {
  DAILY_PER_PERSON,
  DAY_VALUES,
  SLOT_VALUES,
  TIER_RATES,
  type DayNumber,
  type Destination,
  type Itinerary,
  type SlotName,
  type Stay,
  type StayTier,
} from '../../common/domain.js';
import { SEED_DATA } from '../../database/seedData.js';
import { listAllDestinations } from '../destinations/repository.js';
import { findStayById } from '../stays/repository.js';

export interface BudgetBreakdown {
  travelers: number;
  tier: StayTier;
  rooms: number;
  nights: number;
  days: number;
  stayRate: number;
  stayCost: number;
  dailyPerPerson: number;
  dailyCost: number;
  entryPerSitePerPerson: number;
  entryCost: number;
  totalCost: number;
  currency: 'INR';
}

export interface PlannerState {
  travelers: number;
  plannerTier: StayTier;
  savedStayId: string | null;
  savedStay: Stay | null;
  itinerary: Itinerary;
  siteCount: number;
  totalHours: number;
  budget: BudgetBreakdown;
  summaryText: string;
}

interface WorkspaceRow {
  travelers: number;
  planner_tier: StayTier;
  saved_stay_id: string | null;
}

interface SlotRow {
  day: DayNumber;
  slot: SlotName;
  site_id: string;
}

export function calculateBudget(params: {
  travelers: number;
  tier: StayTier;
  stayRate: number;
  siteCount: number;
  hasSavedStay: boolean;
}): BudgetBreakdown {
  const rooms = Math.ceil(params.travelers / 2);
  const nights = 2;
  const days = 3;
  const entryPerSitePerPerson = 150;
  const dailyPerPerson = DAILY_PER_PERSON[params.tier];

  const stayCost = params.siteCount > 0 || params.hasSavedStay ? params.stayRate * rooms * nights : 0;
  const dailyCost = params.siteCount > 0 ? dailyPerPerson * params.travelers * days : 0;
  const entryCost = params.siteCount > 0 ? params.siteCount * entryPerSitePerPerson * params.travelers : 0;
  const totalCost = stayCost + dailyCost + entryCost;

  return {
    travelers: params.travelers,
    tier: params.tier,
    rooms,
    nights,
    days,
    stayRate: params.stayRate,
    stayCost,
    dailyPerPerson,
    dailyCost,
    entryPerSitePerPerson,
    entryCost,
    totalCost,
    currency: 'INR',
  };
}

function emptyItinerary(): Itinerary {
  return {
    1: { Morning: null, Afternoon: null, Evening: null },
    2: { Morning: null, Afternoon: null, Evening: null },
    3: { Morning: null, Afternoon: null, Evening: null },
  };
}

function buildSummaryText(
  travelers: number,
  tier: StayTier,
  itinerary: Itinerary,
  destMap: Map<string, Destination>,
  totalCost: number,
): string {
  const lines = [
    'India Heritage Atlas — Trip Summary',
    `Travelers: ${travelers} | Tier: ${tier}`,
    '',
  ];
  let count = 0;
  for (const day of DAY_VALUES) {
    lines.push(`Day ${day}:`);
    for (const slot of SLOT_VALUES) {
      const siteId = itinerary[day][slot];
      const site = siteId ? destMap.get(siteId) : undefined;
      if (site) {
        count += 1;
        lines.push(`  - ${slot}: ${site.name} (${site.city})`);
      }
    }
  }
  if (count === 0) {
    return 'No destinations added to your itinerary yet.';
  }
  lines.push(
    '',
    `Estimated Total: ₹${totalCost.toLocaleString('en-IN')}`,
    'Sample Guide Data — verify live timings & prices before visiting.',
  );
  return lines.join('\n');
}

export function getPlannerState(db: DatabaseSync, workspaceId: string): PlannerState {
  const workspace = db
    .prepare('SELECT travelers, planner_tier, saved_stay_id FROM workspaces WHERE id = ?')
    .get(workspaceId) as unknown as WorkspaceRow;

  const slotRows = db
    .prepare(
      'SELECT day, slot, site_id FROM workspace_itinerary_slots WHERE workspace_id = ? ORDER BY day ASC',
    )
    .all(workspaceId) as unknown as SlotRow[];

  const itinerary = emptyItinerary();
  for (const row of slotRows) {
    itinerary[row.day][row.slot] = row.site_id;
  }

  const destMap = new Map(listAllDestinations(db).map((d) => [d.id, d]));
  let totalHours = 0;
  let siteCount = 0;
  for (const day of DAY_VALUES) {
    for (const slot of SLOT_VALUES) {
      const siteId = itinerary[day][slot];
      const site = siteId ? destMap.get(siteId) : undefined;
      if (site) {
        totalHours += site.hours;
        siteCount += 1;
      }
    }
  }

  const savedStay = workspace.saved_stay_id ? findStayById(db, workspace.saved_stay_id) : null;
  const stayRate = savedStay ? savedStay.price : TIER_RATES[workspace.planner_tier];

  const budget = calculateBudget({
    travelers: workspace.travelers,
    tier: workspace.planner_tier,
    stayRate,
    siteCount,
    hasSavedStay: savedStay !== null,
  });

  return {
    travelers: workspace.travelers,
    plannerTier: workspace.planner_tier,
    savedStayId: savedStay ? savedStay.id : null,
    savedStay,
    itinerary,
    siteCount,
    totalHours,
    budget,
    summaryText: buildSummaryText(
      workspace.travelers,
      workspace.planner_tier,
      itinerary,
      destMap,
      budget.totalCost,
    ),
  };
}

export function resetItinerary(
  db: DatabaseSync,
  workspaceId: string,
  mode: 'empty' | 'default',
): PlannerState {
  const now = new Date().toISOString();
  db.exec('BEGIN IMMEDIATE;');
  try {
    db.prepare('DELETE FROM workspace_itinerary_slots WHERE workspace_id = ?').run(workspaceId);

    if (mode === 'default') {
      const insertSlot = db.prepare(
        'INSERT INTO workspace_itinerary_slots (workspace_id, day, slot, site_id, updated_at) VALUES (?, ?, ?, ?, ?)',
      );
      for (const dayKey of ['1', '2', '3'] as const) {
        const daySlots = SEED_DATA.defaultItinerary[dayKey];
        for (const slot of SLOT_VALUES) {
          const siteId = daySlots[slot];
          if (siteId) {
            insertSlot.run(workspaceId, Number(dayKey), slot, siteId, now);
          }
        }
      }
    }

    db.prepare('UPDATE workspaces SET updated_at = ? WHERE id = ?').run(now, workspaceId);
    db.exec('COMMIT;');
  } catch (error) {
    try {
      db.exec('ROLLBACK;');
    } catch {
      // Ignore rollback failure.
    }
    throw error;
  }

  return getPlannerState(db, workspaceId);
}
