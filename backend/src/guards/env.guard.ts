import type { Request, Response, NextFunction } from 'express';
import { ValidationError } from '../common/errors/app.error';

export function requireEnvVars(...keys: string[]) {
  return (_req: Request, _res: Response, next: NextFunction): void => {
    const missing = keys.filter((key) => !process.env[key]);
    if (missing.length > 0) {
      next(new ValidationError(`Missing required environment variables: ${missing.join(', ')}`));
      return;
    }
    next();
  };
}
