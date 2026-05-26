import { createApp } from './app';
import { env } from './config/env.config';
import { prisma } from './config/database.config';
import { createModuleLogger } from './utils/logger.factory';

const logger = createModuleLogger('server');

async function bootstrap(): Promise<void> {
  try {
    await prisma.$connect();
    logger.info('Database connected');

    const app = createApp();
    app.listen(env.PORT, () => {
      logger.info(`Server running on port ${env.PORT}`, { env: env.NODE_ENV });
    });
  } catch (error) {
    logger.error('Failed to start server', { error: String(error) });
    process.exit(1);
  }
}

void bootstrap();

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down');
  await prisma.$disconnect();
  process.exit(0);
});
