import { Prisma, PrismaClient } from "@prisma/client";

const RETRIES = 2;
const RETRY_DELAY_MS = 1500;

/**
 * Neon усыпляет базу после простоя, и первый запрос падает с «Can't reach database server».
 * Повторяем запрос, если не удалось подключиться: до выполнения запроса ничего не записано,
 * поэтому повтор безопасен и для записи.
 */
function createClient() {
  return new PrismaClient({ log: process.env.PRISMA_QUERY_LOG ? ["query", "error", "warn"] : ["error", "warn"] }).$extends({
    query: {
      async $allOperations({ args, query }) {
        for (let attempt = 0; ; attempt++) {
          try {
            return await query(args);
          } catch (error) {
            const isConnectionError = error instanceof Prisma.PrismaClientInitializationError;
            if (!isConnectionError || attempt >= RETRIES) {
              throw error;
            }
            await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
          }
        }
      },
    },
  });
}

// Расширенный клиент по типам не совпадает с PrismaClient (например, с Prisma.TransactionClient,
// который принимают хелперы в транзакциях), хотя API у него тот же. Отдаём его как PrismaClient.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma: PrismaClient = globalForPrisma.prisma ?? (createClient() as unknown as PrismaClient);

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
