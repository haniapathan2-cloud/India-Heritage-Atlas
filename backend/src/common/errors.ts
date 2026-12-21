export interface AppErrorOptions {
  statusCode: number;
  code: string;
  message: string;
  details?: unknown;
  isOperational?: boolean;
  cause?: unknown;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly isOperational: boolean;

  constructor(options: AppErrorOptions) {
    super(options.message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = new.target.name;
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.details = options.details;
    this.isOperational = options.isOperational ?? true;
    Error.captureStackTrace?.(this, new.target);
  }
}

export class ConfigError extends AppError {
  constructor(message: string, details?: unknown) {
    super({
      statusCode: 500,
      code: 'CONFIG_ERROR',
      message,
      details,
      isOperational: false,
    });
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Bad request', details?: unknown) {
    super({
      statusCode: 400,
      code: 'BAD_REQUEST',
      message,
      details,
    });
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required', details?: unknown) {
    super({
      statusCode: 401,
      code: 'UNAUTHORIZED',
      message,
      details,
    });
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found', details?: unknown) {
    super({
      statusCode: 404,
      code: 'NOT_FOUND',
      message,
      details,
    });
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource conflict', details?: unknown) {
    super({
      statusCode: 409,
      code: 'CONFLICT',
      message,
      details,
    });
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message = 'Service unavailable', code = 'SERVICE_UNAVAILABLE', details?: unknown) {
    super({
      statusCode: 503,
      code,
      message,
      details,
    });
  }
}

export class DatabaseError extends AppError {
  constructor(message = 'Database error', details?: unknown, cause?: unknown) {
    super({
      statusCode: 503,
      code: 'DATABASE_ERROR',
      message,
      details,
      cause,
    });
  }
}
