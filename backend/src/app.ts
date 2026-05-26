import express from 'express';
import helmet from 'helmet';
import { corsMiddleware } from './middlewares/cors.middleware';
import { rateLimiter } from './middlewares/rate-limit.middleware';
import { errorHandler } from './middlewares/error-handler.middleware';
import { requestLogger } from './interceptors/request-logger.interceptor';
import { responseInterceptor } from './interceptors/response.interceptor';
import { documentRoutes } from './modules/documents/document.module';
import { userRoutes } from './modules/users/user.module';
import { createModuleLogger } from './utils/logger.factory';

const logger = createModuleLogger('app');

export function createApp(): express.Application {
  const app = express();

  app.use(helmet());
  app.use(corsMiddleware);
  app.use(rateLimiter);
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requestLogger);
  app.use(responseInterceptor);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/documents', documentRoutes);
  app.use('/api/users', userRoutes);

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: { message: 'Route not found', code: 'NOT_FOUND' },
      timestamp: new Date().toISOString(),
    });
  });

  app.use(errorHandler);

  logger.info('Express application configured');
  return app;
}
