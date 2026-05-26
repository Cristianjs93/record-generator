import { PrismaClient } from '@prisma/client';
import { env } from './env.config';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

const prismaLogLevels =
  env.PRISMA_LOG_QUERIES && env.NODE_ENV === 'development'
    ? (['query', 'warn', 'error'] as const)
    : env.NODE_ENV === 'development'
      ? (['warn', 'error'] as const)
      : (['error'] as const);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: [...prismaLogLevels],
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
