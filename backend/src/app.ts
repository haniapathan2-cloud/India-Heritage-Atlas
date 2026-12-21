import express, { type Application } from 'express';
import type { Logger } from './common/logger.js';
import type { AppConfig } from './config/env.js';
import type { DatabaseClient } from './database/connection.js';
import { createCorsMiddleware } from './middleware/cors.js';
import { createErrorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { createRequestLogger } from './middleware/requestLogger.js';
import type { AiClient } from './modules/ai/client.js';
import { createHealthRouter } from './routes/health.js';
import { createApiRouter } from './routes/index.js';

export interface AppDependencies {
  config: AppConfig;
  logger: Logger;
  database: DatabaseClient;
  aiClient?: AiClient | null;
}

export function createApp(deps: AppDependencies): Application {
  const app = express();

  app.disable('x-powered-by');
  app.use(createRequestLogger(deps.logger));
  app.use(createCorsMiddleware(deps.config.corsOrigins));
  app.use(express.json({ limit: '1mb' }));

  app.use(
    createHealthRouter({
      environment: deps.config.nodeEnv,
      database: deps.database,
    }),
  );

  app.use(
    deps.config.apiPrefix,
    createApiRouter({
      config: deps.config,
      database: deps.database,
      aiClient: deps.aiClient ?? null,
    }),
  );

  app.use(notFoundHandler);
  app.use(createErrorHandler(deps.logger, deps.config.nodeEnv));

  return app;
}
