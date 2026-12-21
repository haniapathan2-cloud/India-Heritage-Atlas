import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { DatabaseError } from '../../src/common/errors.js';
import { createLogger } from '../../src/common/logger.js';
import { createDatabaseConnection } from '../../src/database/connection.js';
import { runMigrations } from '../../src/database/migrator.js';

const silentLogger = createLogger({ level: 'silent' });

describe('database foundation', () => {
  it('connects to in-memory SQLite, pings, and closes idempotently', () => {
    const client = createDatabaseConnection(':memory:', silentLogger);
    assert.equal(client.isConnected(), false);
    assert.throws(() => client.getDb(), DatabaseError);

    client.connect();
    assert.equal(client.isConnected(), true);

    const ping = client.ping();
    assert.equal(ping.ok, true);
    assert.ok(ping.latencyMs >= 0);

    client.close();
    assert.equal(client.isConnected(), false);
    assert.doesNotThrow(() => client.close());
  });

  it('runs SQL migrations in order and skips already applied versions', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-migrations-'));
    const client = createDatabaseConnection(':memory:', silentLogger);

    try {
      client.connect();

      fs.writeFileSync(
        path.join(tmpDir, '001_create_probe.sql'),
        'CREATE TABLE _probe (id INTEGER PRIMARY KEY, label TEXT NOT NULL);',
      );
      fs.writeFileSync(
        path.join(tmpDir, '002_insert_probe.sql'),
        "INSERT INTO _probe (label) VALUES ('ok');",
      );

      const firstRun = runMigrations(client.getDb(), silentLogger, tmpDir);
      assert.deepEqual(firstRun.applied, ['001_create_probe.sql', '002_insert_probe.sql']);
      assert.deepEqual(firstRun.skipped, []);

      const row = client.getDb().prepare('SELECT label FROM _probe WHERE id = 1').get() as {
        label: string;
      };
      assert.equal(row.label, 'ok');

      const secondRun = runMigrations(client.getDb(), silentLogger, tmpDir);
      assert.deepEqual(secondRun.applied, []);
      assert.deepEqual(secondRun.skipped, ['001_create_probe.sql', '002_insert_probe.sql']);
    } finally {
      client.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('handles missing migrations directory cleanly', () => {
    const client = createDatabaseConnection(':memory:', silentLogger);
    try {
      client.connect();
      const missingDir = path.join(os.tmpdir(), `atlas-nonexistent-${Date.now()}`);
      const result = runMigrations(client.getDb(), silentLogger, missingDir);
      assert.deepEqual(result, { applied: [], skipped: [] });

      const table = client
        .getDb()
        .prepare(
          "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'schema_migrations'",
        )
        .get() as { name: string } | undefined;
      assert.equal(table?.name, 'schema_migrations');
    } finally {
      client.close();
    }
  });
});
