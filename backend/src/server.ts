import type { Server } from 'node:http';
import { createApp } from './app.js';
import { createLogger } from './common/logger.js';
import { loadConfig, loadEnvFile } from './config/env.js';
import { createDatabaseConnection } from './database/connection.js';
import { runMigrations } from './database/migrator.js';
import { seedDatabase, seedDefaultWorkspace } from './database/seed.js';
import { createGeminiAiClient } from './modules/ai/client.js';

function startServer(): void {
  loadEnvFile();
  const config = loadConfig();
  const logger = createLogger({
    level: config.logLevel,
    includeStack: config.nodeEnv !== 'production',
  });

  const database = createDatabaseConnection(config.databaseUrl, logger);
  database.connect();
  runMigrations(database.getDb(), logger);
  seedDatabase(database.getDb(), logger);
  seedDefaultWorkspace(database.getDb(), 'default');

  const aiClient = config.geminiApiKey
    ? createGeminiAiClient(config.geminiApiKey, config.geminiModel)
    : null;

  const app = createApp({ config, logger, database, aiClient });

  let server: Server;
  let isShuttingDown = false;

  const shutdown = (signal: NodeJS.Signals): void => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;
    logger.info('Graceful shutdown initiated', { signal });

    const forceExitTimer = setTimeout(() => {
      logger.error('Shutdown timed out; forcing exit', {
        timeoutMs: config.shutdownTimeoutMs,
      });
      database.close();
      process.exit(1);
    }, config.shutdownTimeoutMs);
    forceExitTimer.unref();

    server.close((closeErr) => {
      clearTimeout(forceExitTimer);
      if (closeErr) {
        logger.error('Error while closing HTTP server', { err: closeErr });
        database.close();
        process.exit(1);
      }
      database.close();
      logger.info('Shutdown complete');
      process.exit(0);
    });
  };

  server = app.listen(config.port, config.host, () => {
    logger.info('Backend server started', {
      environment: config.nodeEnv,
      host: config.host,
      port: config.port,
      apiPrefix: config.apiPrefix,
      aiConfigured: aiClient !== null,
    });
  });

  server.on('error', (error) => {
    logger.error('HTTP server failed to start', { err: error });
    database.close();
    process.exit(1);
  });

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

try {
  startServer();
} catch (error) {
  process.stderr.write(
    `${JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'error',
      message: 'Backend bootstrap failed',
      err: error instanceof Error ? { name: error.name, message: error.message } : error,
    })}\n`,
  );
  process.exitCode = 1;
}
