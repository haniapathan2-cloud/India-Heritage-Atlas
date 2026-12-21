import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createApp } from '../../src/app.js';
import { createLogger } from '../../src/common/logger.js';
import { loadConfig } from '../../src/config/env.js';
import { createDatabaseConnection } from '../../src/database/connection.js';
import { startTestServer } from './helpers.js';

describe('health endpoints', () => {
  it('returns 200 on /health and echoes X-Request-Id', async (t) => {
    const config = loadConfig({ NODE_ENV: 'test' });
    const logger = createLogger({ level: config.logLevel });
    const database = createDatabaseConnection(config.databaseUrl, logger);
    database.connect();

    const app = createApp({ config, logger, database });
    const server = await startTestServer(app);
    t.after(async () => {
      await server.close();
      database.close();
    });

    const response = await fetch(`${server.baseUrl}/health`, {
      headers: { 'x-request-id': 'req-health-check-1' },
    });
    const body = (await response.json()) as {
      success: boolean;
      data: { status: string; environment: string; uptimeSeconds: number };
      meta: { requestId: string; timestamp: string };
    };

    assert.equal(response.status, 200);
    assert.equal(response.headers.get('x-request-id'), 'req-health-check-1');
    assert.equal(response.headers.get('x-powered-by'), null);
    assert.equal(body.success, true);
    assert.equal(body.data.status, 'ok');
    assert.equal(body.data.environment, 'test');
    assert.equal(typeof body.data.uptimeSeconds, 'number');
    assert.equal(body.meta.requestId, 'req-health-check-1');
  });

  it('returns 200 on /health/ready when database is connected', async (t) => {
    const config = loadConfig({ NODE_ENV: 'test' });
    const logger = createLogger({ level: config.logLevel });
    const database = createDatabaseConnection(config.databaseUrl, logger);
    database.connect();

    const app = createApp({ config, logger, database });
    const server = await startTestServer(app);
    t.after(async () => {
      await server.close();
      database.close();
    });

    const response = await fetch(`${server.baseUrl}/health/ready`);
    const body = (await response.json()) as {
      success: boolean;
      data: { status: string; database: { status: string; engine: string; latencyMs: number } };
    };

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, 'ready');
    assert.equal(body.data.database.status, 'up');
    assert.equal(body.data.database.engine, 'sqlite');
    assert.ok(body.data.database.latencyMs >= 0);
  });

  it('returns 503 on /health/ready when database is disconnected', async (t) => {
    const config = loadConfig({ NODE_ENV: 'test' });
    const logger = createLogger({ level: config.logLevel });
    const database = createDatabaseConnection(config.databaseUrl, logger);

    const app = createApp({ config, logger, database });
    const server = await startTestServer(app);
    t.after(() => server.close());

    const response = await fetch(`${server.baseUrl}/health/ready`);
    const body = (await response.json()) as {
      success: boolean;
      error: { code: string; message: string };
    };

    assert.equal(response.status, 503);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'DATABASE_UNAVAILABLE');
  });
});
