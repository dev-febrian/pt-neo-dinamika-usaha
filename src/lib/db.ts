import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  __nduPrisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.__nduPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__nduPrisma = prisma;
}

export async function checkDatabaseConnection(): Promise<boolean> {
  if (!process.env.DATABASE_URL) {
    return false;
  }
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}
