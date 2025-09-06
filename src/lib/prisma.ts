import { PrismaClient } from '@prisma/client'
import { join } from 'path'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const sqliteUrl = (() => {
  const envUrl = process.env.DATABASE_URL?.trim();
  if (envUrl && envUrl.length > 0) {
    // Normalize relative file: URLs to absolute path for Turbopack/server chunks
    if (envUrl.startsWith('file:./')) {
      const absolutePath = join(process.cwd(), envUrl.replace('file:./', ''));
      return `file:${absolutePath}`;
    }
    return envUrl;
  }
  // Fallback: resolve to absolute path from project root
  const absolutePath = join(process.cwd(), 'prisma', 'dev.db');
  return `file:${absolutePath}`;
})();

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  datasources: {
    db: {
      url: sqliteUrl,
    },
  },
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
