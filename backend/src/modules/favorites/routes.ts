import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { NotFoundError } from '../../common/errors.js';
import { sendSuccess } from '../../common/response.js';
import type { DatabaseClient } from '../../database/connection.js';
import { resolveWorkspaceId } from '../auth/workspace.js';
import { findDestinationById } from '../destinations/repository.js';

export interface FavoritesRouterDeps {
  database: DatabaseClient;
  authSecret: string;
}

function getFavoriteIds(db: DatabaseSync, workspaceId: string): string[] {
  const rows = db
    .prepare(
      'SELECT site_id FROM workspace_favorites WHERE workspace_id = ? ORDER BY created_at ASC, site_id ASC',
    )
    .all(workspaceId) as Array<{ site_id: string }>;
  return rows.map((row) => row.site_id);
}

export function createFavoritesRouter(deps: FavoritesRouterDeps): Router {
  const router = Router();

  router.get('/', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      const siteIds = getFavoriteIds(db, workspaceId);
      const items = siteIds
        .map((id) => findDestinationById(db, id))
        .filter((d): d is NonNullable<typeof d> => d !== null);

      sendSuccess(res, 200, { siteIds, items, total: siteIds.length });
    } catch (error) {
      next(error);
    }
  });

  router.post('/:siteId', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      const site = findDestinationById(db, req.params.siteId);
      if (!site) {
        throw new NotFoundError(`Destination not found: ${req.params.siteId}`);
      }

      db.prepare(
        'INSERT OR IGNORE INTO workspace_favorites (workspace_id, site_id, created_at) VALUES (?, ?, ?)',
      ).run(workspaceId, site.id, new Date().toISOString());

      const siteIds = getFavoriteIds(db, workspaceId);
      sendSuccess(res, 200, { siteId: site.id, isFavorite: true, siteIds });
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:siteId', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      db.prepare('DELETE FROM workspace_favorites WHERE workspace_id = ? AND site_id = ?').run(
        workspaceId,
        req.params.siteId,
      );

      const siteIds = getFavoriteIds(db, workspaceId);
      sendSuccess(res, 200, { siteId: req.params.siteId, isFavorite: false, siteIds });
    } catch (error) {
      next(error);
    }
  });

  router.put('/:siteId/toggle', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      const site = findDestinationById(db, req.params.siteId);
      if (!site) {
        throw new NotFoundError(`Destination not found: ${req.params.siteId}`);
      }

      const existing = db
        .prepare('SELECT 1 AS ok FROM workspace_favorites WHERE workspace_id = ? AND site_id = ?')
        .get(workspaceId, site.id);

      let isFavorite: boolean;
      if (existing) {
        db.prepare('DELETE FROM workspace_favorites WHERE workspace_id = ? AND site_id = ?').run(
          workspaceId,
          site.id,
        );
        isFavorite = false;
      } else {
        db.prepare(
          'INSERT INTO workspace_favorites (workspace_id, site_id, created_at) VALUES (?, ?, ?)',
        ).run(workspaceId, site.id, new Date().toISOString());
        isFavorite = true;
      }

      const siteIds = getFavoriteIds(db, workspaceId);
      sendSuccess(res, 200, { siteId: site.id, isFavorite, siteIds });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
