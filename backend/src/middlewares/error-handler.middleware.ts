import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../common/errors/app.error';
import { errorResponse } from '../common/response/api-response';
import { createModuleLogger } from '../utils/logger.factory';

const logger = createModuleLogger('error-handler');

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    logger.warn(err.message, { statusCode: err.statusCode, code: err.code, details: err.details });
    res.status(err.statusCode).json(errorResponse(err.message, err.code, err.details));
    return;
  }

  if (err instanceof Error) {
    logger.error(err.message, { stack: err.stack });
    res.status(500).json(errorResponse('Internal server error', 'INTERNAL_ERROR'));
    return;
  }

  logger.error('Unknown error', { err });
  res.status(500).json(errorResponse('Internal server error', 'INTERNAL_ERROR'));
}
