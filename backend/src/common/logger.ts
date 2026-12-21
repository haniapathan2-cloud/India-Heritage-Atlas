import type { LogLevel } from './types.js';

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: 100,
};

export interface LoggerSink {
  write: (level: Exclude<LogLevel, 'silent'>, line: string) => void;
}

export interface LoggerOptions {
  level: LogLevel;
  includeStack?: boolean;
  bindings?: Record<string, unknown>;
  sink?: LoggerSink;
}

export interface Logger {
  debug: (message: string, context?: Record<string, unknown>) => void;
  info: (message: string, context?: Record<string, unknown>) => void;
  warn: (message: string, context?: Record<string, unknown>) => void;
  error: (message: string, context?: Record<string, unknown>) => void;
  child: (bindings: Record<string, unknown>) => Logger;
}

function serializeValue(value: unknown, includeStack: boolean): unknown {
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      ...(includeStack && value.stack ? { stack: value.stack } : {}),
    };
  }
  return value;
}

function normalizeContext(
  context: Record<string, unknown> | undefined,
  includeStack: boolean,
): Record<string, unknown> {
  if (!context) {
    return {};
  }
  const normalized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(context)) {
    normalized[key] = serializeValue(value, includeStack);
  }
  return normalized;
}

const defaultSink: LoggerSink = {
  write(level, line) {
    if (level === 'warn' || level === 'error') {
      process.stderr.write(`${line}\n`);
      return;
    }
    process.stdout.write(`${line}\n`);
  },
};

export function createLogger(options: LoggerOptions): Logger {
  const threshold = LEVEL_PRIORITY[options.level];
  const includeStack = options.includeStack ?? true;
  const baseBindings = options.bindings ?? {};
  const sink = options.sink ?? defaultSink;

  function emit(
    level: Exclude<LogLevel, 'silent'>,
    message: string,
    context?: Record<string, unknown>,
  ): void {
    if (LEVEL_PRIORITY[level] < threshold) {
      return;
    }
    const payload = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...normalizeContext(baseBindings, includeStack),
      ...normalizeContext(context, includeStack),
    };
    sink.write(level, JSON.stringify(payload));
  }

  return {
    debug: (message, context) => emit('debug', message, context),
    info: (message, context) => emit('info', message, context),
    warn: (message, context) => emit('warn', message, context),
    error: (message, context) => emit('error', message, context),
    child: (bindings) =>
      createLogger({
        level: options.level,
        includeStack,
        sink,
        bindings: { ...baseBindings, ...bindings },
      }),
  };
}
