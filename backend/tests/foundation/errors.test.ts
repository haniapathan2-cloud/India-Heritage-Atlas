import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import express from 'express';
import { createApp } from '../../src/app.js';
import { BadRequestError } from '../../src/common/errors.js';
import { createLogger } from '../../src/common/logger.js';
import { loadConfig } from '../../src/config/env.js';
import { createDatabaseConnection } from '../../src/database/connection.js';
import { createErrorHandler } from '../../src/middleware/errorHandler.js';
import { startTestServer } from './helpers.js';

describe('error handling', () => {
  it('returns standard 404 envelope for unknown routes', async (t) => {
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

    const response = await fetch(`${server.baseUrl}/api/v1/does-not-exist`);
    const body = (await response.json()) as {
      success: boolean;
      error: { code: string; message: string };
      meta: { requestId?: string; timestamp: string };
    };

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'NOT_FOUND');
    assert.match(body.error.message, /GET \/api\/v1\/does-not-exist/);
    assert.ok(body.meta.requestId);
    assert.ok(body.meta.timestamp);
  });

  it('returns 400 INVALID_JSON envelope for malformed JSON bodies', async (t) => {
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

    const response = await fetch(`${server.baseUrl}/api/v1/anything`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{"bad": json}',
    });
    const body = (await response.json()) as {
      success: boolean;
      error: { code: string };
    };

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'INVALID_JSON');
  });

  it('formats AppError subclasses and hides internal error details in production', async (t) => {
    const logger = createLogger({ level: 'silent' });
    const app = express();
    app.get('/bad', (_req, _res, next) => {
      next(new BadRequestError('Missing field', { field: 'name' }));
    });
    app.get('/boom', (_req, _res, next) => {
      next(new Error('sensitive internal detail'));
    });
    app.use(createErrorHandler(logger, 'production'));

    const server = await startTestServer(app);
    t.after(() => server.close());

    const badRes = await fetch(`${server.baseUrl}/bad`);
    const badBody = (await badRes.json()) as {
      success: boolean;
      error: { code: string; message: string; details: { field: string } };
    };
    assert.equal(badRes.status, 400);
    assert.equal(badBody.error.code, 'BAD_REQUEST');
    assert.deepEqual(badBody.error.details, { field: 'name' });

    const boomRes = await fetch(`${server.baseUrl}/boom`);
    const boomBody = (await boomRes.json()) as {
      success: boolean;
      error: { code: string; message: string; details?: unknown };
    };
    assert.equal(boomRes.status, 500);
    assert.equal(boomBody.error.code, 'INTERNAL_SERVER_ERROR');
    assert.equal(boomBody.error.details, undefined);
  });
});
