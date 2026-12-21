import { Router } from 'express';
import {
  CATEGORY_VALUES,
  CROWD_VALUES,
  POPULARITY_VALUES,
  REGION_FILTER_VALUES,
  type CategoryFilter,
  type CrowdFilter,
  type PopularityFilter,
  type RegionFilter,
  type SortOption,
} from '../../common/domain.js';
import { BadRequestError, NotFoundError } from '../../common/errors.js';
import { sendSuccess } from '../../common/response.js';
import type { DatabaseClient } from '../../database/connection.js';
import { resolveWorkspaceId } from '../auth/workspace.js';
import { listStaysForDestination } from '../stays/repository.js';
import { findDestinationById, queryDestinations } from './repository.js';

const VALID_SORTS: readonly SortOption[] = ['curated', 'crowd-asc', 'hours-asc', 'alpha'];

export interface DestinationsRouterDeps {
  database: DatabaseClient;
  authSecret: string;
}

export function createDestinationsRouter(deps: DestinationsRouterDeps): Router {
  const router = Router();

  router.get('/', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const q = typeof req.query.q === 'string' ? req.query.q : undefined;
      const region =
        typeof req.query.region === 'string' ? (req.query.region as RegionFilter) : 'All';
      const category =
        typeof req.query.category === 'string' ? (req.query.category as CategoryFilter) : 'All';
      const crowd =
        typeof req.query.crowd === 'string' ? (req.query.crowd as CrowdFilter) : 'All';
      const popularity =
        typeof req.query.popularity === 'string'
          ? (req.query.popularity as PopularityFilter)
          : 'All';
      const sort =
        typeof req.query.sort === 'string' ? (req.query.sort as SortOption) : 'curated';
      const favoritesOnly = req.query.favoritesOnly === 'true';

      if (!REGION_FILTER_VALUES.includes(region)) {
        throw new BadRequestError(`Invalid region filter: ${region}`);
      }
      if (category !== 'All' && !CATEGORY_VALUES.includes(category)) {
        throw new BadRequestError(`Invalid category filter: ${category}`);
      }
      if (crowd !== 'All' && !CROWD_VALUES.includes(crowd)) {
        throw new BadRequestError(`Invalid crowd filter: ${crowd}`);
      }
      if (popularity !== 'All' && !POPULARITY_VALUES.includes(popularity)) {
        throw new BadRequestError(`Invalid popularity filter: ${popularity}`);
      }
      if (!VALID_SORTS.includes(sort)) {
        throw new BadRequestError(`Invalid sort option: ${sort}`);
      }

      let favoriteIds: string[] | undefined;
      if (favoritesOnly) {
        const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
        const rows = db
          .prepare('SELECT site_id FROM workspace_favorites WHERE workspace_id = ?')
          .all(workspaceId) as Array<{ site_id: string }>;
        favoriteIds = rows.map((row) => row.site_id);
      }

      const result = queryDestinations(db, {
        q,
        region,
        category,
        crowd,
        popularity,
        sort,
        favoriteIds,
      });

      sendSuccess(res, 200, result);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const destination = findDestinationById(db, req.params.id);
      if (!destination) {
        throw new NotFoundError(`Destination not found: ${req.params.id}`);
      }
      const nearbyStays = listStaysForDestination(db, destination.id);
      sendSuccess(res, 200, {
        ...destination,
        nearbyStays,
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
