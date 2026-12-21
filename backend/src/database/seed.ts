import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { createLogger } from '../common/logger.js';
import { loadConfig, loadEnvFile } from '../config/env.js';
import { createDatabaseConnection } from './connection.js';
import { runMigrations } from './migrator.js';
import { SEED_DATA } from './seedData.js';

export interface SeedSummary {
  regions: number;
  destinations: number;
  mapPins: number;
  stays: number;
  packingItems: number;
}

export function seedDatabase(db: DatabaseSync, logger = createLogger({ level: 'silent' })): SeedSummary {
  const seedLogger = logger.child({ component: 'seed' });

  db.exec('BEGIN IMMEDIATE;');
  try {
    const upsertRegion = db.prepare(`
      INSERT INTO regions (code, title, best_window, gateways, spotlight, description, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(code) DO UPDATE SET
        title = excluded.title,
        best_window = excluded.best_window,
        gateways = excluded.gateways,
        spotlight = excluded.spotlight,
        description = excluded.description,
        sort_order = excluded.sort_order
    `);

    const regionOrder = ['All', ...SEED_DATA.regionOrder] as const;
    regionOrder.forEach((code, idx) => {
      const meta = SEED_DATA.regionMeta[code];
      upsertRegion.run(
        code,
        meta.title,
        meta.window,
        meta.gateways,
        meta.spotlight,
        meta.desc,
        idx,
      );
    });

    const upsertDestination = db.prepare(`
      INSERT INTO destinations (
        id, name, city, state, region, category, popularity, tag, season, crowd, hours,
        img, summary, history_detail, timeline_json, highlights_json, airport, rail,
        how_to_reach, nearby_json, coords, lat, lng, fees, timings, closed_on,
        best_time_of_day, booking_tip, dress_code, photography, etiquette, entry_tips_json,
        accessibility, stay_area_tip, cuisine, dishes_json, food_spots, audio_text,
        fun_fact, sort_order
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?
      )
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        city = excluded.city,
        state = excluded.state,
        region = excluded.region,
        category = excluded.category,
        popularity = excluded.popularity,
        tag = excluded.tag,
        season = excluded.season,
        crowd = excluded.crowd,
        hours = excluded.hours,
        img = excluded.img,
        summary = excluded.summary,
        history_detail = excluded.history_detail,
        timeline_json = excluded.timeline_json,
        highlights_json = excluded.highlights_json,
        airport = excluded.airport,
        rail = excluded.rail,
        how_to_reach = excluded.how_to_reach,
        nearby_json = excluded.nearby_json,
        coords = excluded.coords,
        lat = excluded.lat,
        lng = excluded.lng,
        fees = excluded.fees,
        timings = excluded.timings,
        closed_on = excluded.closed_on,
        best_time_of_day = excluded.best_time_of_day,
        booking_tip = excluded.booking_tip,
        dress_code = excluded.dress_code,
        photography = excluded.photography,
        etiquette = excluded.etiquette,
        entry_tips_json = excluded.entry_tips_json,
        accessibility = excluded.accessibility,
        stay_area_tip = excluded.stay_area_tip,
        cuisine = excluded.cuisine,
        dishes_json = excluded.dishes_json,
        food_spots = excluded.food_spots,
        audio_text = excluded.audio_text,
        fun_fact = excluded.fun_fact,
        sort_order = excluded.sort_order
    `);

    SEED_DATA.destinations.forEach((d, idx) => {
      const stayAreaTip = 'stayAreaTip' in d && typeof d.stayAreaTip === 'string' ? d.stayAreaTip : null;
      upsertDestination.run(
        d.id,
        d.name,
        d.city,
        d.state,
        d.region,
        d.category,
        d.popularity,
        d.tag,
        d.season,
        d.crowd,
        d.hours,
        d.img,
        d.summary,
        d.historyDetail,
        JSON.stringify(d.timeline),
        JSON.stringify(d.highlights),
        d.airport,
        d.rail,
        d.howToReach,
        JSON.stringify(d.nearby),
        d.coords,
        d.lat,
        d.lng,
        d.fees,
        d.timings,
        d.closedOn,
        d.bestTimeOfDay,
        d.bookingTip,
        d.dressCode,
        d.photography,
        d.etiquette,
        JSON.stringify(d.entryTips),
        d.accessibility,
        stayAreaTip,
        d.cuisine,
        JSON.stringify(d.dishes),
        d.foodSpots,
        d.audioText,
        d.funFact,
        idx,
      );
    });

    const upsertPin = db.prepare(`
      INSERT INTO map_pins (site_id, label, cx, cy, label_x, label_y, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(site_id) DO UPDATE SET
        label = excluded.label,
        cx = excluded.cx,
        cy = excluded.cy,
        label_x = excluded.label_x,
        label_y = excluded.label_y,
        sort_order = excluded.sort_order
    `);

    SEED_DATA.mapPins.forEach((pin, idx) => {
      upsertPin.run(pin.siteId, pin.label, pin.cx, pin.cy, pin.labelX, pin.labelY, idx);
    });

    const upsertStay = db.prepare(`
      INSERT INTO stays (
        id, name, location, area, region, tier, price, distance, rating,
        near_site, best_for, amenities_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        location = excluded.location,
        area = excluded.area,
        region = excluded.region,
        tier = excluded.tier,
        price = excluded.price,
        distance = excluded.distance,
        rating = excluded.rating,
        near_site = excluded.near_site,
        best_for = excluded.best_for,
        amenities_json = excluded.amenities_json,
        sort_order = excluded.sort_order
    `);

    const clearStayLinks = db.prepare('DELETE FROM stay_destinations WHERE stay_id = ?');
    const insertStayLink = db.prepare(
      'INSERT OR IGNORE INTO stay_destinations (stay_id, site_id) VALUES (?, ?)',
    );

    SEED_DATA.stays.forEach((s, idx) => {
      upsertStay.run(
        s.id,
        s.name,
        s.location,
        s.area,
        s.region,
        s.tier,
        s.price,
        s.distance,
        Number.parseFloat(s.rating),
        s.nearSite,
        s.bestFor,
        JSON.stringify(s.amenities),
        idx,
      );
      clearStayLinks.run(s.id);
      for (const siteId of s.siteIds) {
        insertStayLink.run(s.id, siteId);
      }
    });

    const upsertPacking = db.prepare(`
      INSERT INTO packing_items (id, label, short_label, category, sort_order)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        label = excluded.label,
        short_label = excluded.short_label,
        category = excluded.category,
        sort_order = excluded.sort_order
    `);

    SEED_DATA.packingItems.forEach((item, idx) => {
      upsertPacking.run(item.id, item.label, item.shortLabel, item.cat, idx);
    });

    db.exec('COMMIT;');

    const summary: SeedSummary = {
      regions: regionOrder.length,
      destinations: SEED_DATA.destinations.length,
      mapPins: SEED_DATA.mapPins.length,
      stays: SEED_DATA.stays.length,
      packingItems: SEED_DATA.packingItems.length,
    };

    seedLogger.info('Database seed completed', { ...summary });
    return summary;
  } catch (error) {
    try {
      db.exec('ROLLBACK;');
    } catch {
      // Ignore rollback failure.
    }
    throw error;
  }
}

export function seedDefaultWorkspace(db: DatabaseSync, workspaceId: string): void {
  const existing = db.prepare('SELECT id FROM workspaces WHERE id = ?').get(workspaceId) as
    | { id: string }
    | undefined;
  if (existing) {
    return;
  }

  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO workspaces (id, user_id, theme, lang, travelers, planner_tier, saved_stay_id, created_at, updated_at)
    VALUES (?, NULL, 'light', 'en', 4, 'Mid-Range', NULL, ?, ?)
  `).run(workspaceId, now, now);

  if (workspaceId === 'default') {
    const insertFav = db.prepare(
      'INSERT OR IGNORE INTO workspace_favorites (workspace_id, site_id, created_at) VALUES (?, ?, ?)',
    );
    for (const siteId of SEED_DATA.defaultFavorites) {
      insertFav.run(workspaceId, siteId, now);
    }

    const insertSlot = db.prepare(
      'INSERT OR IGNORE INTO workspace_itinerary_slots (workspace_id, day, slot, site_id, updated_at) VALUES (?, ?, ?, ?, ?)',
    );
    for (const dayKey of ['1', '2', '3'] as const) {
      const daySlots = SEED_DATA.defaultItinerary[dayKey];
      for (const slot of ['Morning', 'Afternoon', 'Evening'] as const) {
        const siteId = daySlots[slot];
        if (siteId) {
          insertSlot.run(workspaceId, Number(dayKey), slot, siteId, now);
        }
      }
    }

    const insertPacking = db.prepare(
      'INSERT OR IGNORE INTO workspace_packing_state (workspace_id, item_id, checked, updated_at) VALUES (?, ?, ?, ?)',
    );
    for (const [itemId, checked] of Object.entries(SEED_DATA.defaultPacking)) {
      insertPacking.run(workspaceId, itemId, checked ? 1 : 0, now);
    }
  }
}

const isMainModule =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMainModule) {
  loadEnvFile();
  const config = loadConfig();
  const logger = createLogger({
    level: config.logLevel,
    includeStack: config.nodeEnv !== 'production',
  });
  const database = createDatabaseConnection(config.databaseUrl, logger);
  try {
    database.connect();
    runMigrations(database.getDb(), logger);
    const summary = seedDatabase(database.getDb(), logger);
    seedDefaultWorkspace(database.getDb(), 'default');
    logger.info('Seed CLI finished', { ...summary });
  } catch (error) {
    process.stderr.write(
      `${JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'error',
        message: 'Database seed failed',
        err: error instanceof Error ? { name: error.name, message: error.message } : error,
      })}\n`,
    );
    process.exitCode = 1;
  } finally {
    database.close();
  }
}
