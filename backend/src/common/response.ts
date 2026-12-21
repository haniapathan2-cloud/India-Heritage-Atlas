import type { Response } from 'express';
import type { ApiErrorResponse, ApiSuccessResponse, AppLocals, ResponseMeta } from './types.js';

function buildMeta(res: Response): ResponseMeta {
  const locals = res.locals as AppLocals;
  return {
    ...(locals.requestId ? { requestId: locals.requestId } : {}),
    timestamp: new Date().toISOString(),
  };
}

export function sendSuccess<T>(
  res: Response,
  statusCode: number,
  data: T,
): Response<ApiSuccessResponse<T>> {
  return res.status(statusCode).json({
    success: true,
    data,
    meta: buildMeta(res),
  });
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  details?: unknown,
): Response<ApiErrorResponse> {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
    meta: buildMeta(res),
  });
}
