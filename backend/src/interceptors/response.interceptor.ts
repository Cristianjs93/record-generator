import type { Request, Response, NextFunction } from 'express';
import { successResponse } from '../common/response/api-response';

export interface ResponseMeta {
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

declare module 'express-serve-static-core' {
  interface Response {
    apiSuccess<T>(data: T, options?: ResponseMeta): void;
  }
}

export function responseInterceptor(_req: Request, res: Response, next: NextFunction): void {
  res.apiSuccess = function apiSuccess<T>(data: T, options?: ResponseMeta): void {
    this.json(successResponse(data, options));
  };
  next();
}
