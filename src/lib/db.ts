import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaSchemaVersion?: number;
};

// Bump when a schema change requires discarding a hot-reloaded Prisma client.
const PRISMA_SCHEMA_VERSION = 15;

function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function getPrismaClient() {
  const cached = globalForPrisma.prisma;
  if (
    cached &&
    "user" in cached &&
    "contactInquiry" in cached &&
    "contactInquiryMessage" in cached &&
    "portalShowcaseProject" in cached &&
    "unexpectedErrorEvent" in cached &&
    globalForPrisma.prismaSchemaVersion === PRISMA_SCHEMA_VERSION
  ) {
    return cached;
  }

  const client = createPrismaClient();
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
    globalForPrisma.prismaSchemaVersion = PRISMA_SCHEMA_VERSION;
  }
  return client;
}

export const db = getPrismaClient();

/** Client shape inside `db.$transaction(async (tx) => ...)`. */
export type DbTransaction = Parameters<Parameters<typeof db.$transaction>[0]>[0];

export function getDbClient(tx?: DbTransaction): DbTransaction {
  return (tx ?? db) as DbTransaction;
}

