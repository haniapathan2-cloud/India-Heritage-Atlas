import { Router } from 'express';
import {
  DAY_VALUES,
  SLOT_VALUES,
  STAY_TIER_VALUES,
  TIER_RATES,
  type DayNumber,
  type SlotName,
  type StayTier,
} from '../../common/domain.js';
import { BadRequestError, NotFoundError } from '../../common/errors.js';
import { sendSuccess } from '../../common/response.js';
import type { DatabaseClient } from '../../database/connection.js';
import { resolveWorkspaceId } from '../auth/workspace.js';
import { findDestinationById } from '../destinations/repository.js';
import { findStayById } from '../stays/repository.js';
import { calculateBudget, getPlannerState, resetItinerary } from './service.js';

export interface PlannerRouterDeps {
  database: DatabaseClient;
  authSecret: string;
}

export function createPlannerRouter(deps: PlannerRouterDeps): Router {
  const router = Router();

  router.get('/', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      sendSuccess(res, 200, getPlannerState(db, workspaceId));
    } catch (error) {
      next(error);
    }
  });

  router.patch('/settings', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      const body = (req.body ?? {}) as Record<string, unknown>;

      const updates: string[] = [];
      const params: Array<string | number | null> = [];

      if ('travelers' in body) {
        const travelers = Number(body.travelers);
        if (!Number.isInteger(travelers) || travelers < 1 || travelers > 10) {
          throw new BadRequestError('travelers must be an integer between 1 and 10');
        }
        updates.push('travelers = ?');
        params.push(travelers);
      }

      if ('plannerTier' in body) {
        const tier = body.plannerTier as StayTier;
        if (!STAY_TIER_VALUES.includes(tier)) {
          throw new BadRequestError(`plannerTier must be one of ${STAY_TIER_VALUES.join(', ')}`);
        }
        updates.push('planner_tier = ?');
        params.push(tier);
      }

      if ('savedStayId' in body) {
        if (body.savedStayId === null || body.savedStayId === '') {
          updates.push('saved_stay_id = ?');
          params.push(null);
        } else if (typeof body.savedStayId === 'string') {
          const stay = findStayById(db, body.savedStayId);
          if (!stay) {
            throw new NotFoundError(`Stay not found: ${body.savedStayId}`);
          }
          updates.push('saved_stay_id = ?');
          params.push(stay.id);
        } else {
          throw new BadRequestError('savedStayId must be a string or null');
        }
      }

      if (updates.length === 0) {
        throw new BadRequestError('Provide at least one setting: travelers, plannerTier, savedStayId');
      }

      updates.push('updated_at = ?');
      params.push(new Date().toISOString());
      params.push(workspaceId);

      db.prepare(`UPDATE workspaces SET ${updates.join(', ')} WHERE id = ?`).run(...params);
      sendSuccess(res, 200, getPlannerState(db, workspaceId));
    } catch (error) {
      next(error);
    }
  });

  router.put('/slots', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      const body = (req.body ?? {}) as Record<string, unknown>;

      const day = Number(body.day) as DayNumber;
      const slot = body.slot as SlotName;
      const siteId = body.siteId;

      if (!DAY_VALUES.includes(day)) {
        throw new BadRequestError('day must be 1, 2, or 3');
      }
      if (!SLOT_VALUES.includes(slot)) {
        throw new BadRequestError(`slot must be one of ${SLOT_VALUES.join(', ')}`);
      }

      const now = new Date().toISOString();
      if (siteId === null || siteId === '') {
        db.prepare(
          'DELETE FROM workspace_itinerary_slots WHERE workspace_id = ? AND day = ? AND slot = ?',
        ).run(workspaceId, day, slot);
      } else if (typeof siteId === 'string') {
        const destination = findDestinationById(db, siteId);
        if (!destination) {
          throw new NotFoundError(`Destination not found: ${siteId}`);
        }
        db.prepare(`
          INSERT INTO workspace_itinerary_slots (workspace_id, day, slot, site_id, updated_at)
          VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(workspace_id, day, slot) DO UPDATE SET
            site_id = excluded.site_id,
            updated_at = excluded.updated_at
        `).run(workspaceId, day, slot, destination.id, now);
      } else {
        throw new BadRequestError('siteId must be a string or null');
      }

      db.prepare('UPDATE workspaces SET updated_at = ? WHERE id = ?').run(now, workspaceId);
      sendSuccess(res, 200, getPlannerState(db, workspaceId));
    } catch (error) {
      next(error);
    }
  });

  router.post('/reset', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      const rawMode = typeof req.query.mode === 'string' ? req.query.mode : 'empty';
      if (rawMode !== 'empty' && rawMode !== 'default') {
        throw new BadRequestError('mode must be "empty" or "default"');
      }
      sendSuccess(res, 200, resetItinerary(db, workspaceId, rawMode));
    } catch (error) {
      next(error);
    }
  });

  router.get('/estimate', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const travelersRaw = req.query.travelers;
      const tierRaw = req.query.tier;
      const siteCountRaw = req.query.siteCount;
      const stayIdRaw = typeof req.query.stayId === 'string' ? req.query.stayId.trim() : undefined;

      const travelers = travelersRaw !== undefined ? Number(travelersRaw) : 4;
      if (!Number.isInteger(travelers) || travelers < 1 || travelers > 10) {
        throw new BadRequestError('travelers must be an integer between 1 and 10');
      }

      const tier = (tierRaw !== undefined ? String(tierRaw) : 'Mid-Range') as StayTier;
      if (!STAY_TIER_VALUES.includes(tier)) {
        throw new BadRequestError(`tier must be one of ${STAY_TIER_VALUES.join(', ')}`);
      }

      const siteCount = siteCountRaw !== undefined ? Number(siteCountRaw) : 2;
      if (!Number.isInteger(siteCount) || siteCount < 0 || siteCount > 9) {
        throw new BadRequestError('siteCount must be an integer between 0 and 9');
      }

      let stayRate = TIER_RATES[tier];
      let hasSavedStay = false;
      if (stayIdRaw) {
        const stay = findStayById(db, stayIdRaw);
        if (!stay) {
          throw new NotFoundError(`Stay not found: ${stayIdRaw}`);
        }
        stayRate = stay.price;
        hasSavedStay = true;
      }

      sendSuccess(
        res,
        200,
        calculateBudget({ travelers, tier, stayRate, siteCount, hasSavedStay }),
      );
    } catch (error) {
      next(error);
    }
  });

  return router;
}
