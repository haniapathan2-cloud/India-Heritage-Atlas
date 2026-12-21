import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { DatabaseError } from '../common/errors.js';
import type { Logger } from '../common/logger.js';

export interface MigrationResult {
  applied: string[];
  skipped: string[];
}

const currentDir = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_MIGRATIONS_DIR = path.resolve(currentDir, 'migrations');

function ensureMigrationsTable(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);
}

export function runMigrations(
  db: DatabaseSync,
  logger: Logger,
  migrationsDir: string = DEFAULT_MIGRATIONS_DIR,
): MigrationResult {
  const migrationLogger = logger.child({ component: 'migrator' });
  ensureMigrationsTable(db);

  if (!fs.existsSync(migrationsDir)) {
    migrationLogger.info('No migrations directory present; schema_migrations table ensured', {
      migrationsDir,
    });
    return { applied: [], skipped: [] };
  }

  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b));

  if (files.length === 0) {
    migrationLogger.info('No SQL migrations found');
    return { applied: [], skipped: [] };
  }

  const appliedRows = db.prepare('SELECT version FROM schema_migrations').all() as Array<{
    version: string;
  }>;
  const appliedSet = new Set(appliedRows.map((row) => row.version));

  const applied: string[] = [];
  const skipped: string[] = [];

  for (const file of files) {
    if (appliedSet.has(file)) {
      skipped.push(file);
      continue;
    }

    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8').trim();
    if (!sql) {
      skipped.push(file);
      continue;
    }

    try {
      db.exec('BEGIN IMMEDIATE;');
      db.exec(sql);
      db.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)').run(
        file,
        new Date().toISOString(),
      );
      db.exec('COMMIT;');
      applied.push(file);
      migrationLogger.info('Applied migration', { version: file });
    } catch (error) {
      try {
        db.exec('ROLLBACK;');
      } catch {
        // Ignore rollback failure if transaction was already closed.
      }
      migrationLogger.error('Migration failed', { version: file, err: error });
      throw new DatabaseError(`Migration failed: ${file}`, { version: file }, error);
    }
  }

  return { applied, skipped };
}
