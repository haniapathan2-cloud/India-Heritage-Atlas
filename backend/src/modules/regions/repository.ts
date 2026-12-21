import type { DatabaseSync } from 'node:sqlite';
import type { MapPin, RegionFilter, RegionMeta } from '../../common/domain.js';

interface RegionRow {
  code: RegionFilter;
  title: string;
  best_window: string;
  gateways: string;
  spotlight: string;
  description: string;
  site_count: number;
}

interface PinRow {
  site_id: string;
  label: string;
  cx: number;
  cy: number;
  label_x: number;
  label_y: number;
  name: string;
  city: string;
  state: string;
  region: MapPin['region'];
  popularity: MapPin['popularity'];
  coords: string;
  lat: number;
  lng: number;
}

function mapRegionRow(row: RegionRow): RegionMeta {
  return {
    code: row.code,
    title: row.title,
    window: row.best_window,
    gateways: row.gateways,
    spotlight: row.spotlight,
    desc: row.description,
    siteCount: row.site_count,
  };
}

export function listRegions(db: DatabaseSync): RegionMeta[] {
  const rows = db
    .prepare(`
      SELECT
        r.code,
        r.title,
        r.best_window,
        r.gateways,
        r.spotlight,
        r.description,
        CASE
          WHEN r.code = 'All' THEN (SELECT COUNT(*) FROM destinations)
          ELSE (SELECT COUNT(*) FROM destinations d WHERE d.region = r.code)
        END AS site_count
      FROM regions r
      ORDER BY r.sort_order ASC
    `)
    .all() as unknown as RegionRow[];

  return rows.map(mapRegionRow);
}

export function findRegionByCode(db: DatabaseSync, code: RegionFilter): RegionMeta | null {
  const row = db
    .prepare(`
      SELECT
        r.code,
        r.title,
        r.best_window,
        r.gateways,
        r.spotlight,
        r.description,
        CASE
          WHEN r.code = 'All' THEN (SELECT COUNT(*) FROM destinations)
          ELSE (SELECT COUNT(*) FROM destinations d WHERE d.region = r.code)
        END AS site_count
      FROM regions r
      WHERE LOWER(r.code) = LOWER(?)
    `)
    .get(code) as RegionRow | undefined;

  return row ? mapRegionRow(row) : null;
}

export function listMapPins(db: DatabaseSync, region?: RegionFilter): MapPin[] {
  const filterByRegion = region && region !== 'All';
  const rows = (
    filterByRegion
      ? db
          .prepare(`
            SELECT
              p.site_id, p.label, p.cx, p.cy, p.label_x, p.label_y,
              d.name, d.city, d.state, d.region, d.popularity, d.coords, d.lat, d.lng
            FROM map_pins p
            JOIN destinations d ON d.id = p.site_id
            WHERE d.region = ?
            ORDER BY p.sort_order ASC
          `)
          .all(region)
      : db
          .prepare(`
            SELECT
              p.site_id, p.label, p.cx, p.cy, p.label_x, p.label_y,
              d.name, d.city, d.state, d.region, d.popularity, d.coords, d.lat, d.lng
            FROM map_pins p
            JOIN destinations d ON d.id = p.site_id
            ORDER BY p.sort_order ASC
          `)
          .all()
  ) as unknown as PinRow[];

  return rows.map((row) => ({
    siteId: row.site_id,
    label: row.label,
    cx: row.cx,
    cy: row.cy,
    labelX: row.label_x,
    labelY: row.label_y,
    name: row.name,
    city: row.city,
    state: row.state,
    region: row.region,
    popularity: row.popularity,
    coords: row.coords,
    lat: row.lat,
    lng: row.lng,
  }));
}
