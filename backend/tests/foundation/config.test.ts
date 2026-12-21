import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ConfigError } from '../../src/common/errors.js';
import { loadConfig } from '../../src/config/env.js';

describe('loadConfig', () => {
  it('applies development defaults when env is empty', () => {
    const config = loadConfig({});
    assert.equal(config.nodeEnv, 'development');
    assert.equal(config.host, '127.0.0.1');
    assert.equal(config.port, 4000);
    assert.equal(config.apiPrefix, '/api/v1');
    assert.equal(config.databaseUrl, './data/atlas.sqlite');
    assert.equal(config.logLevel, 'info');
    assert.deepEqual(config.corsOrigins, ['http://localhost:3000']);
    assert.equal(config.shutdownTimeoutMs, 10000);
  });

  it('uses silent logging and in-memory database by default in test env', () => {
    const config = loadConfig({ NODE_ENV: 'test' });
    assert.equal(config.nodeEnv, 'test');
    assert.equal(config.logLevel, 'silent');
    assert.equal(config.databaseUrl, ':memory:');
  });

  it('normalizes API_PREFIX and parses CORS_ORIGIN list', () => {
    const config = loadConfig({
      API_PREFIX: 'api/v2///',
      CORS_ORIGIN: 'http://localhost:3000, https://example.com',
      PORT: '5050',
    });
    assert.equal(config.apiPrefix, '/api/v2');
    assert.deepEqual(config.corsOrigins, ['http://localhost:3000', 'https://example.com']);
    assert.equal(config.port, 5050);
  });

  it('rejects invalid NODE_ENV, PORT, and LOG_LEVEL with ConfigError', () => {
    assert.throws(
      () =>
        loadConfig({
          NODE_ENV: 'staging',
          PORT: '99999',
          LOG_LEVEL: 'verbose',
          SHUTDOWN_TIMEOUT_MS: '0',
        }),
      (err: unknown) => {
        assert.ok(err instanceof ConfigError);
        assert.match(err.message, /NODE_ENV/);
        assert.match(err.message, /PORT/);
        assert.match(err.message, /LOG_LEVEL/);
        assert.match(err.message, /SHUTDOWN_TIMEOUT_MS/);
        return true;
      },
    );
  });

  it('requires persistent DATABASE_URL in production', () => {
    assert.throws(
      () => loadConfig({ NODE_ENV: 'production' }),
      (err: unknown) => {
        assert.ok(err instanceof ConfigError);
        assert.match(err.message, /DATABASE_URL is required/);
        return true;
      },
    );

    assert.throws(
      () => loadConfig({ NODE_ENV: 'production', DATABASE_URL: ':memory:' }),
      (err: unknown) => {
        assert.ok(err instanceof ConfigError);
        assert.match(err.message, /persistent path/);
        return true;
      },
    );
  });
});
