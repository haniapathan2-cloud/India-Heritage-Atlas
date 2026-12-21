import type { NextFunction, Request, Response } from 'express';

export function createCorsMiddleware(allowedOrigins: string[]) {
  const allowAll = allowedOrigins.includes('*');

  return (req: Request, res: Response, next: NextFunction): void => {
    if (allowedOrigins.length === 0) {
      next();
      return;
    }

    const requestOrigin = req.header('origin');
    if (allowAll) {
      res.setHeader('Access-Control-Allow-Origin', '*');
    } else if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      res.setHeader('Vary', 'Origin');
    } else {
      next();
      return;
    }

    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Request-Id');

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    next();
  };
}
