import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../common/errors.js';
import type { Logger } from '../common/logger.js';
import { sendError } from '../common/response.js';
import type { AppLocals, NodeEnv } from '../common/types.js';

interface JsonSyntaxError extends SyntaxError {
  status?: number;
  type?: string;
}

export function createErrorHandler(logger: Logger, nodeEnv: NodeEnv) {
  const errorLogger = logger.child({ component: 'error-handler' });

  return (err: unknown, req: Request, res: Response, next: NextFunction): void => {
    if (res.headersSent) {
      next(err);
      return;
    }

    const requestId = (res.locals as AppLocals).requestId;

    if (
      err instanceof SyntaxError &&
      (err as JsonSyntaxError).type === 'entity.parse.failed' &&
      (err as JsonSyntaxError).status === 400
    ) {
      errorLogger.warn('Malformed JSON request body', {
        requestId,
        method: req.method,
        path: req.originalUrl,
      });
      sendError(res, 400, 'INVALID_JSON', 'Request body contains invalid JSON');
      return;
    }

    if (err instanceof AppError) {
      const logContext = {
        requestId,
        method: req.method,
        path: req.originalUrl,
        statusCode: err.statusCode,
        code: err.code,
        err,
      };
      if (err.statusCode >= 500 || !err.isOperational) {
        errorLogger.error(err.message, logContext);
      } else {
        const { err: _ignored, ...warnContext } = logContext;
        errorLogger.warn(err.message, warnContext);
      }
      sendError(res, err.statusCode, err.code, err.message, err.details);
      return;
    }

    errorLogger.error('Unhandled application error', {
      requestId,
      method: req.method,
      path: req.originalUrl,
      err,
    });

    const details =
      nodeEnv !== 'production' && err instanceof Error
        ? { name: err.name, message: err.message }
        : undefined;

    sendError(res, 500, 'INTERNAL_SERVER_ERROR', 'An unexpected error occurred', details);
  };
}
