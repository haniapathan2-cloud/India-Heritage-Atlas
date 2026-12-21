import { Router } from 'express';
import type { AppConfig } from '../config/env.js';
import type { DatabaseClient } from '../database/connection.js';
import type { AiClient } from '../modules/ai/client.js';
import { createAiRouter } from '../modules/ai/routes.js';
import { createAuthRouter } from '../modules/auth/routes.js';
import { createDestinationsRouter } from '../modules/destinations/routes.js';
import { createEssentialsRouter } from '../modules/essentials/routes.js';
import { createFavoritesRouter } from '../modules/favorites/routes.js';
import { createPlannerRouter } from '../modules/planner/routes.js';
import { createPreferencesRouter } from '../modules/preferences/routes.js';
import { createRegionsRouter } from '../modules/regions/routes.js';
import { createStaysRouter } from '../modules/stays/routes.js';

export interface ApiRouterDeps {
  config: AppConfig;
  database: DatabaseClient;
  aiClient: AiClient | null;
}

/**
 * Central API router mounted at config.apiPrefix (default: /api/v1).
 */
export function createApiRouter(deps: ApiRouterDeps): Router {
  const router = Router();
  const { config, database, aiClient } = deps;

  router.use(
    '/auth',
    createAuthRouter({
      database,
      authSecret: config.authSecret,
      tokenTtlSeconds: config.authTokenTtlSeconds,
    }),
  );
  router.use(
    '/destinations',
    createDestinationsRouter({ database, authSecret: config.authSecret }),
  );
  router.use('/regions', createRegionsRouter({ database }));
  router.use('/stays', createStaysRouter({ database }));
  router.use(
    '/favorites',
    createFavoritesRouter({ database, authSecret: config.authSecret }),
  );
  router.use(
    '/planner',
    createPlannerRouter({ database, authSecret: config.authSecret }),
  );
  router.use(
    '/essentials',
    createEssentialsRouter({ database, authSecret: config.authSecret }),
  );
  router.use(
    '/preferences',
    createPreferencesRouter({ database, authSecret: config.authSecret }),
  );
  router.use(
    '/ai',
    createAiRouter({
      database,
      aiClient,
      geminiModel: config.geminiModel,
    }),
  );

  return router;
}
