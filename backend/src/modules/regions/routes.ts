import { Router } from 'express';
import { REGION_FILTER_VALUES, type RegionFilter } from '../../common/domain.js';
import { BadRequestError, NotFoundError } from '../../common/errors.js';
import { sendSuccess } from '../../common/response.js';
import type { DatabaseClient } from '../../database/connection.js';
import { queryDestinations } from '../destinations/repository.js';
import { findRegionByCode, listMapPins, listRegions } from './repository.js';

export interface RegionsRouterDeps {
  database: DatabaseClient;
}

export function createRegionsRouter(deps: RegionsRouterDeps): Router {
  const router = Router();

  router.get('/', (_req, res, next) => {
    try {
      const db = deps.database.getDb();
      const items = listRegions(db);
      sendSuccess(res, 200, { items, total: items.length });
    } catch (error) {
      next(error);
    }
  });

  router.get('/pins', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const region =
        typeof req.query.region === 'string' ? (req.query.region as RegionFilter) : 'All';
      if (!REGION_FILTER_VALUES.includes(region)) {
        throw new BadRequestError(`Invalid region filter: ${region}`);
      }
      const items = listMapPins(db, region);
      sendSuccess(res, 200, { items, total: items.length });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:code', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const region = findRegionByCode(db, req.params.code as RegionFilter);
      if (!region) {
        throw new NotFoundError(`Region not found: ${req.params.code}`);
      }
      const destinations = queryDestinations(db, { region: region.code }).items;
      const pins = listMapPins(db, region.code);
      sendSuccess(res, 200, {
        ...region,
        destinations,
        pins,
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
