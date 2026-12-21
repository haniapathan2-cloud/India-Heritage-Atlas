import type { DatabaseSync } from 'node:sqlite';
import {
  STAY_TIER_VALUES,
  TIER_RATES,
  type RegionFilter,
  type Stay,
  type StayTierFilter,
} from '../../common/domain.js';

interface StayRow {
  id: string;
  name: string;
  location: string;
  area: string;
  region: Stay['region'];
  tier: Stay['tier'];
  price: number;
  distance: string;
  rating: number;
  near_site: string;
  best_for: string;
  amenities_json: string;
}

export type StaySortOption = 'curated' | 'price-asc' | 'price-desc' | 'rating-desc';

function attachSiteIds(db: DatabaseSync, rows: StayRow[]): Stay[] {
  if (rows.length === 0) {
    return [];
  }
  const links = db
    .prepare('SELECT stay_id, site_id FROM stay_destinations')
    .all() as Array<{ stay_id: string; site_id: string }>;
  const map = new Map<string, string[]>();
  for (const link of links) {
    const list = map.get(link.stay_id) ?? [];
    list.push(link.site_id);
    map.set(link.stay_id, list);
  }

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    location: row.location,
    area: row.area,
    region: row.region,
    tier: row.tier,
    price: row.price,
    distance: row.distance,
    rating: row.rating.toFixed(1),
    nearSite: row.near_site,
    siteIds: map.get(row.id) ?? [],
    bestFor: row.best_for,
    amenities: JSON.parse(row.amenities_json) as string[],
  }));
}

export function listAllStays(db: DatabaseSync): Stay[] {
  const rows = db
    .prepare('SELECT * FROM stays ORDER BY sort_order ASC')
    .all() as unknown as StayRow[];
  return attachSiteIds(db, rows);
}

export function findStayById(db: DatabaseSync, id: string): Stay | null {
  const row = db.prepare('SELECT * FROM stays WHERE id = ?').get(id) as StayRow | undefined;
  if (!row) {
    return null;
  }
  return attachSiteIds(db, [row])[0] ?? null;
}

export function listStaysForDestination(db: DatabaseSync, siteId: string): Stay[] {
  const rows = db
    .prepare(`
      SELECT s.*
      FROM stays s
      JOIN stay_destinations sd ON sd.stay_id = s.id
      WHERE sd.site_id = ?
      ORDER BY s.sort_order ASC
    `)
    .all(siteId) as unknown as StayRow[];
  return attachSiteIds(db, rows);
}

export interface StayQuery {
  q?: string;
  region?: RegionFilter;
  tier?: StayTierFilter;
  siteId?: string;
  maxPrice?: number;
  sort?: StaySortOption;
}

export function queryStays(db: DatabaseSync, query: StayQuery) {
  const all = listAllStays(db);
  const q = query.q?.trim().toLowerCase() ?? '';

  let filtered = all.filter((s) => {
    if (query.region && query.region !== 'All' && s.region !== query.region) {
      return false;
    }
    if (query.tier && query.tier !== 'All' && s.tier !== query.tier) {
      return false;
    }
    if (query.siteId && !s.siteIds.includes(query.siteId)) {
      return false;
    }
    if (query.maxPrice !== undefined && s.price > query.maxPrice) {
      return false;
    }
    if (q) {
      const hay =
        `${s.name} ${s.location} ${s.area} ${s.region} ${s.tier} ${s.nearSite} ${s.bestFor} ${s.amenities.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }
    return true;
  });

  if (query.sort === 'price-asc') {
    filtered = [...filtered].sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
  } else if (query.sort === 'price-desc') {
    filtered = [...filtered].sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
  } else if (query.sort === 'rating-desc') {
    filtered = [...filtered].sort(
      (a, b) => Number.parseFloat(b.rating) - Number.parseFloat(a.rating) || a.price - b.price,
    );
  }

  const tierSummary = STAY_TIER_VALUES.map((tier) => {
    const items = all.filter((s) => s.tier === tier);
    const prices = items.map((s) => s.price);
    return {
      tier,
      count: items.length,
      defaultRate: TIER_RATES[tier],
      minPrice: prices.length > 0 ? Math.min(...prices) : 0,
      maxPrice: prices.length > 0 ? Math.max(...prices) : 0,
    };
  });

  return {
    items: filtered,
    total: filtered.length,
    catalogTotal: all.length,
    tierSummary,
  };
}
