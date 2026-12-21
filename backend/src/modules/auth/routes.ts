import { Router } from 'express';
import { sendSuccess } from '../../common/response.js';
import type { DatabaseClient } from '../../database/connection.js';
import { createAuthService } from './service.js';
import { requireAuthPayload } from './workspace.js';

export interface AuthRouterDeps {
  database: DatabaseClient;
  authSecret: string;
  tokenTtlSeconds: number;
}

export function createAuthRouter(deps: AuthRouterDeps): Router {
  const router = Router();

  const getService = () =>
    createAuthService({
      db: deps.database.getDb(),
      authSecret: deps.authSecret,
      tokenTtlSeconds: deps.tokenTtlSeconds,
    });

  router.post('/register', (req, res, next) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const result = getService().register(body);
      sendSuccess(res, 201, result);
    } catch (error) {
      next(error);
    }
  });

  router.post('/login', (req, res, next) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const result = getService().login(body);
      sendSuccess(res, 200, result);
    } catch (error) {
      next(error);
    }
  });

  router.get('/me', (req, res, next) => {
    try {
      const payload = requireAuthPayload(req, deps.authSecret);
      const user = getService().getUserById(payload.sub);
      sendSuccess(res, 200, { user });
    } catch (error) {
      next(error);
    }
  });

  router.post('/logout', (_req, res) => {
    sendSuccess(res, 200, { loggedOut: true });
  });

  return router;
}
