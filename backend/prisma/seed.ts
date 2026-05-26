import { prisma } from '../src/config/database.config';
import { createModuleLogger } from '../src/utils/logger.factory';

const logger = createModuleLogger('seed');

async function main(): Promise<void> {
  // Seed intentionally minimal. Add enterprise seed data here when needed.
  logger.info('Seed completed (no-op)');
}

main()
  .catch((e) => {
    logger.error('Seed failed', { error: String(e) });
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
