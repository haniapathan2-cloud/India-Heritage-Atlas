import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createLogger, type LoggerSink } from '../../src/common/logger.js';

function createMemorySink() {
  const entries: Array<{ level: string; parsed: Record<string, unknown> }> = [];
  const sink: LoggerSink = {
    write(level, line) {
      entries.push({ level, parsed: JSON.parse(line) as Record<string, unknown> });
    },
  };
  return { sink, entries };
}

describe('createLogger', () => {
  it('filters messages below configured level', () => {
    const { sink, entries } = createMemorySink();
    const logger = createLogger({ level: 'warn', sink });

    logger.debug('hidden debug');
    logger.info('hidden info');
    logger.warn('visible warn');
    logger.error('visible error');

    assert.equal(entries.length, 2);
    assert.equal(entries[0].level, 'warn');
    assert.equal(entries[1].level, 'error');
  });

  it('suppresses all output when level is silent', () => {
    const { sink, entries } = createMemorySink();
    const logger = createLogger({ level: 'silent', sink });

    logger.error('should not emit');
    assert.equal(entries.length, 0);
  });

  it('includes child bindings and serializes Error instances', () => {
    const { sink, entries } = createMemorySink();
    const logger = createLogger({ level: 'info', includeStack: false, sink });
    const child = logger.child({ component: 'db' });

    child.error('query failed', { err: new Error('boom') });

    assert.equal(entries.length, 1);
    const entry = entries[0].parsed;
    assert.equal(entry.component, 'db');
    assert.equal(entry.message, 'query failed');
    assert.deepEqual(entry.err, { name: 'Error', message: 'boom' });
  });
});
