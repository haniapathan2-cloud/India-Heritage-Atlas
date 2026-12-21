import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { Logger } from '../common/logger.js';
import type { AppLocals } from '../common/types.js';

export function createRequestLogger(logger: Logger) {
  const httpLogger = logger.child({ component: 'http' });

  return (req: Request, res: Response, next: NextFunction): void => {
    const incomingId = req.header('x-request-id')?.trim();
    const requestId = incomingId && incomingId.length <= 128 ? incomingId : randomUUID();

    (res.locals as AppLocals).requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    const start = performance.now();

    res.on('finish', () => {
      const durationMs = Math.round((performance.now() - start) * 100) / 100;
      const context = {
        requestId,
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs,
      };
      if (res.statusCode >= 500) {
        httpLogger.error('Request failed', context);
      } else if (res.statusCode >= 400) {
        httpLogger.warn('Request completed with client error', context);
      } else {
        httpLogger.info('Request completed', context);
      }
    });

    next();
  };
}
