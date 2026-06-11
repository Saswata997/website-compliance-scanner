import { PrismaClient } from '@prisma/client';

const globalForPrismaClient = global as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrismaClient.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrismaClient.prisma = prisma;
