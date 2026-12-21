import { Router } from 'express';
import {
  REGION_FILTER_VALUES,
  STAY_TIER_VALUES,
  type RegionFilter,
  type StayTierFilter,
} from '../../common/domain.js';
import { BadRequestError, NotFoundError } from '../../common/errors.js';
import { sendSuccess } from '../../common/response.js';
import type { DatabaseClient } from '../../database/connection.js';
import { findStayById, queryStays, type StaySortOption } from './repository.js';

const VALID_STAY_SORTS: readonly StaySortOption[] = [
  'curated',
  'price-asc',
  'price-desc',
  'rating-desc',
];

export interface StaysRouterDeps {
  database: DatabaseClient;
}

export function createStaysRouter(deps: StaysRouterDeps): Router {
  const router = Router();

  router.get('/', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const q = typeof req.query.q === 'string' ? req.query.q : undefined;
      const region =
        typeof req.query.region === 'string' ? (req.query.region as RegionFilter) : 'All';
      const tier =
        typeof req.query.tier === 'string' ? (req.query.tier as StayTierFilter) : 'All';
      const siteId = typeof req.query.siteId === 'string' ? req.query.siteId.trim() : undefined;
      const sort =
        typeof req.query.sort === 'string' ? (req.query.sort as StaySortOption) : 'curated';

      let maxPrice: number | undefined;
      if (typeof req.query.maxPrice === 'string' && req.query.maxPrice.trim() !== '') {
        const parsed = Number(req.query.maxPrice);
        if (!Number.isFinite(parsed) || parsed <= 0) {
          throw new BadRequestError(`Invalid maxPrice: ${req.query.maxPrice}`);
        }
        maxPrice = parsed;
      }

      if (!REGION_FILTER_VALUES.includes(region)) {
        throw new BadRequestError(`Invalid region filter: ${region}`);
      }
      if (tier !== 'All' && !STAY_TIER_VALUES.includes(tier)) {
        throw new BadRequestError(`Invalid tier filter: ${tier}`);
      }
      if (!VALID_STAY_SORTS.includes(sort)) {
        throw new BadRequestError(`Invalid sort option: ${sort}`);
      }

      const result = queryStays(db, {
        q,
        region,
        tier,
        siteId,
        maxPrice,
        sort,
      });

      sendSuccess(res, 200, result);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const stay = findStayById(db, req.params.id);
      if (!stay) {
        throw new NotFoundError(`Stay not found: ${req.params.id}`);
      }
      sendSuccess(res, 200, stay);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
