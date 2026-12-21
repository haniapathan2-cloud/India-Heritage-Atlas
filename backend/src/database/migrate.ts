import { createLogger } from '../common/logger.js';
import { loadConfig, loadEnvFile } from '../config/env.js';
import { createDatabaseConnection } from './connection.js';
import { runMigrations } from './migrator.js';

function main(): void {
  loadEnvFile();
  const config = loadConfig();
  const logger = createLogger({
    level: config.logLevel,
    includeStack: config.nodeEnv !== 'production',
  });

  const database = createDatabaseConnection(config.databaseUrl, logger);
  try {
    database.connect();
    const result = runMigrations(database.getDb(), logger);
    logger.info('Database migration run completed', {
      appliedCount: result.applied.length,
      skippedCount: result.skipped.length,
    });
  } finally {
    database.close();
  }
}

try {
  main();
} catch (error) {
  process.stderr.write(
    `${JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'error',
      message: 'Database migration failed',
      err: error instanceof Error ? { name: error.name, message: error.message } : error,
    })}\n`,
  );
  process.exitCode = 1;
}
