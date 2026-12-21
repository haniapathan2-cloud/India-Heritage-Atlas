import { Router } from 'express';
import {
  LANG_VALUES,
  THEME_VALUES,
  type LangCode,
  type ThemeMode,
} from '../../common/domain.js';
import { BadRequestError } from '../../common/errors.js';
import { sendSuccess } from '../../common/response.js';
import type { DatabaseClient } from '../../database/connection.js';
import { resolveWorkspaceId } from '../auth/workspace.js';

export interface PreferencesRouterDeps {
  database: DatabaseClient;
  authSecret: string;
}

export function createPreferencesRouter(deps: PreferencesRouterDeps): Router {
  const router = Router();

  router.get('/', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      const row = db
        .prepare('SELECT theme, lang FROM workspaces WHERE id = ?')
        .get(workspaceId) as { theme: ThemeMode; lang: LangCode };
      sendSuccess(res, 200, row);
    } catch (error) {
      next(error);
    }
  });

  router.patch('/', (req, res, next) => {
    try {
      const db = deps.database.getDb();
      const { workspaceId } = resolveWorkspaceId(db, req, deps.authSecret);
      const body = (req.body ?? {}) as Record<string, unknown>;

      const updates: string[] = [];
      const params: string[] = [];

      if ('theme' in body) {
        const theme = body.theme as ThemeMode;
        if (!THEME_VALUES.includes(theme)) {
          throw new BadRequestError(`theme must be one of ${THEME_VALUES.join(', ')}`);
        }
        updates.push('theme = ?');
        params.push(theme);
      }

      if ('lang' in body) {
        const lang = body.lang as LangCode;
        if (!LANG_VALUES.includes(lang)) {
          throw new BadRequestError(`lang must be one of ${LANG_VALUES.join(', ')}`);
        }
        updates.push('lang = ?');
        params.push(lang);
      }

      if (updates.length === 0) {
        throw new BadRequestError('Provide at least one preference: theme or lang');
      }

      updates.push('updated_at = ?');
      params.push(new Date().toISOString());
      params.push(workspaceId);

      db.prepare(`UPDATE workspaces SET ${updates.join(', ')} WHERE id = ?`).run(...params);

      const row = db
        .prepare('SELECT theme, lang FROM workspaces WHERE id = ?')
        .get(workspaceId) as { theme: ThemeMode; lang: LangCode };
      sendSuccess(res, 200, row);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
