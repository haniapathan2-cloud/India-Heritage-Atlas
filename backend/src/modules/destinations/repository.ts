import type { DatabaseSync } from 'node:sqlite';
import type {
  CategoryFilter,
  CrowdFilter,
  CrowdLevel,
  Destination,
  DestinationDish,
  DestinationHighlight,
  PopularityFilter,
  RegionFilter,
  SortOption,
} from '../../common/domain.js';

interface DestinationRow {
  id: string;
  name: string;
  city: string;
  state: string;
  region: Destination['region'];
  category: Destination['category'];
  popularity: Destination['popularity'];
  tag: string;
  season: string;
  crowd: CrowdLevel;
  hours: number;
  img: string;
  summary: string;
  history_detail: string;
  timeline_json: string;
  highlights_json: string;
  airport: string;
  rail: string;
  how_to_reach: string;
  nearby_json: string;
  coords: string;
  lat: number;
  lng: number;
  fees: string;
  timings: string;
  closed_on: string;
  best_time_of_day: string;
  booking_tip: string;
  dress_code: string;
  photography: string;
  etiquette: string;
  entry_tips_json: string;
  accessibility: string;
  stay_area_tip: string | null;
  cuisine: string;
  dishes_json: string;
  food_spots: string;
  audio_text: string;
  fun_fact: string;
}

const CROWD_RANK: Record<CrowdLevel, number> = {
  Low: 0,
  Moderate: 1,
  High: 2,
};

function mapDestinationRow(row: DestinationRow): Destination {
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    state: row.state,
    region: row.region,
    category: row.category,
    popularity: row.popularity,
    tag: row.tag,
    season: row.season,
    crowd: row.crowd,
    hours: row.hours,
    img: row.img,
    summary: row.summary,
    historyDetail: row.history_detail,
    timeline: JSON.parse(row.timeline_json) as string[],
    highlights: JSON.parse(row.highlights_json) as DestinationHighlight[],
    airport: row.airport,
    rail: row.rail,
    howToReach: row.how_to_reach,
    nearby: JSON.parse(row.nearby_json) as string[],
    coords: row.coords,
    lat: row.lat,
    lng: row.lng,
    fees: row.fees,
    timings: row.timings,
    closedOn: row.closed_on,
    bestTimeOfDay: row.best_time_of_day,
    bookingTip: row.booking_tip,
    dressCode: row.dress_code,
    photography: row.photography,
    etiquette: row.etiquette,
    entryTips: JSON.parse(row.entry_tips_json) as string[],
    accessibility: row.accessibility,
    ...(row.stay_area_tip ? { stayAreaTip: row.stay_area_tip } : {}),
    cuisine: row.cuisine,
    dishes: JSON.parse(row.dishes_json) as DestinationDish[],
    foodSpots: row.food_spots,
    audioText: row.audio_text,
    funFact: row.fun_fact,
  };
}

export interface DestinationQuery {
  q?: string;
  region?: RegionFilter;
  category?: CategoryFilter;
  crowd?: CrowdFilter;
  popularity?: PopularityFilter;
  sort?: SortOption;
  favoriteIds?: string[];
}

export function listAllDestinations(db: DatabaseSync): Destination[] {
  const rows = db
    .prepare('SELECT * FROM destinations ORDER BY sort_order ASC')
    .all() as unknown as DestinationRow[];
  return rows.map(mapDestinationRow);
}

export function findDestinationById(db: DatabaseSync, id: string): Destination | null {
  const row = db.prepare('SELECT * FROM destinations WHERE id = ?').get(id) as
    | DestinationRow
    | undefined;
  return row ? mapDestinationRow(row) : null;
}

export function queryDestinations(db: DatabaseSync, query: DestinationQuery) {
  const all = listAllDestinations(db);
  const favSet = query.favoriteIds ? new Set(query.favoriteIds) : null;
  const baseForCounts = favSet ? all.filter((d) => favSet.has(d.id)) : all;

  const counts = {
    all: baseForCounts.length,
    popular: baseForCounts.filter((d) => d.popularity === 'popular').length,
    hiddenGem: baseForCounts.filter((d) => d.popularity === 'hidden-gem').length,
  };

  const q = query.q?.trim().toLowerCase() ?? '';

  let filtered = baseForCounts.filter((d) => {
    if (query.popularity && query.popularity !== 'All' && d.popularity !== query.popularity) {
      return false;
    }
    if (query.region && query.region !== 'All' && d.region !== query.region) {
      return false;
    }
    if (query.category && query.category !== 'All' && d.category !== query.category) {
      return false;
    }
    if (query.crowd && query.crowd !== 'All' && d.crowd !== query.crowd) {
      return false;
    }
    if (q) {
      const hay =
        `${d.name} ${d.city} ${d.state} ${d.region} ${d.category} ${d.tag} ${d.summary} ${d.popularity === 'hidden-gem' ? 'hidden gem offbeat' : 'popular icon'}`.toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }
    return true;
  });

  if (query.sort === 'crowd-asc') {
    filtered = [...filtered].sort(
      (a, b) => CROWD_RANK[a.crowd] - CROWD_RANK[b.crowd] || a.name.localeCompare(b.name),
    );
  } else if (query.sort === 'hours-asc') {
    filtered = [...filtered].sort((a, b) => a.hours - b.hours || a.name.localeCompare(b.name));
  } else if (query.sort === 'alpha') {
    filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }

  return {
    items: filtered,
    total: filtered.length,
    catalogTotal: all.length,
    counts,
  };
}
