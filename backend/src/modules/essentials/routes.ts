import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import type { PackingItem } from '../../common/domain.js';
import { BadRequestError, NotFoundError } from '../../common/errors.js';
import { sendSuccess } from '../../common/response.js';
import type { DatabaseClient } from '../../database/connection.js';
import { resolveWorkspaceId } from '../auth/workspace.js';
import { EMERGENCY_HELPLINES, ESSENTIAL_PILLARS } from './data.js';

interface PackingRow {
  id: string;
  label: string;
  short_label: string;
  category: PackingItem['cat'];
  checked: number | null;
}

export interface EssentialsRouterDeps {
  database: DatabaseClient;
  authSecret: string;
}

function getEssentialsPayload(db: DatabaseSync, workspaceId: string) {
  const rows = db
    .prepare(`
      SELECT p.id, p.label, p.short_label, p.category, s.checked
      FROM packing_items p
      LEFT JOIN workspace_packing_state s
        ON s.item_id = p.id AND s.workspace_id = ?
      ORDER BY p.sort_order ASC
    `)
    .all(workspaceId) as unknown as PackingRow[];

  const packingItems = rows.map((row) => ({
    id: row.id,
    label: row.label,
    shortLabel: row.short_label,
    cat: row.category,
    checked: row.checked === 1,
  }));

  const checkedCount = packingItems.filter((item) => item.checked).length;
  const totalCount = packingItems.length;
  const progressPercent = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;

  return {
    pillars: ESSENTIAL_PILLARS,
    helplines: EMERGENCY_HELPLINES,
    packingItems,
    checkedCount,
    totalCount,
    progressPercent,
  };
}

export function createEssentialsRouter(deps: EssentialsRouterDeps): Router {
  const router = Router();

  router.get('/', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      sendSuccess(res, 200, getEssentialsPayload(db, workspaceId));
    } catch (error) {
      next(error);
    }
  });

  router.put('/packing/:itemId', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      const itemId = req.params.itemId;

      const exists = db.prepare('SELECT id FROM packing_items WHERE id = ?').get(itemId);
      if (!exists) {
        throw new NotFoundError(`Packing item not found: ${itemId}`);
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      let nextChecked: boolean;
      if ('checked' in body) {
        if (typeof body.checked !== 'boolean') {
          throw new BadRequestError('checked must be a boolean');
        }
        nextChecked = body.checked;
      } else {
        const current = db
          .prepare(
            'SELECT checked FROM workspace_packing_state WHERE workspace_id = ? AND item_id = ?',
          )
          .get(workspaceId, itemId) as { checked: number } | undefined;
        nextChecked = !(current?.checked === 1);
      }

      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO workspace_packing_state (workspace_id, item_id, checked, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(workspace_id, item_id) DO UPDATE SET
          checked = excluded.checked,
          updated_at = excluded.updated_at
      `).run(workspaceId, itemId, nextChecked ? 1 : 0, now);

      sendSuccess(res, 200, getEssentialsPayload(db, workspaceId));
    } catch (error) {
      next(error);
    }
  });

  router.post('/packing/reset', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      db.prepare('DELETE FROM workspace_packing_state WHERE workspace_id = ?').run(workspaceId);
      sendSuccess(res, 200, getEssentialsPayload(db, workspaceId));
    } catch (error) {
      next(error);
    }
  });

  return router;
}
