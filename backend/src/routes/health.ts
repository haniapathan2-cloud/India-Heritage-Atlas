import { Router } from 'express';
import { sendError, sendSuccess } from '../common/response.js';
import type { NodeEnv } from '../common/types.js';
import type { DatabaseClient } from '../database/connection.js';

export interface HealthRouterOptions {
  environment: NodeEnv;
  database: DatabaseClient;
}

export function createHealthRouter(options: HealthRouterOptions): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    sendSuccess(res, 200, {
      status: 'ok',
      environment: options.environment,
      uptimeSeconds: Math.round(process.uptime() * 100) / 100,
    });
  });

  router.get('/health/ready', (_req, res) => {
    if (!options.database.isConnected()) {
      sendError(res, 503, 'DATABASE_UNAVAILABLE', 'Database connection is not ready');
      return;
    }

    try {
      const ping = options.database.ping();
      if (!ping.ok) {
        sendError(res, 503, 'DATABASE_UNAVAILABLE', 'Database readiness probe failed');
        return;
      }

      sendSuccess(res, 200, {
        status: 'ready',
        database: {
          status: 'up',
          engine: 'sqlite',
          latencyMs: ping.latencyMs,
        },
      });
    } catch {
      sendError(res, 503, 'DATABASE_UNAVAILABLE', 'Database readiness probe failed');
    }
  });

  return router;
}
