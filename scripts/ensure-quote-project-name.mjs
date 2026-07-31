import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

function loadDotEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!existsSync(envPath)) return;

  const content = readFileSync(envPath, "utf8").replace(/^\uFEFF/, "");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadDotEnv();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const adapter = new PrismaPg({ connectionString: databaseUrl });
const prisma = new PrismaClient({ adapter });

try {
  const host = new URL(databaseUrl).host;
  console.log(`Connected database host: ${host}`);

  const existing = await prisma.$queryRaw`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'Quote'
      AND column_name = 'projectName'
  `;

  if (existing.length > 0) {
    console.log("projectName column already exists.");
    process.exit(0);
  }

  await prisma.$executeRawUnsafe(
    'ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "projectName" TEXT',
  );
  console.log('Applied: ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "projectName" TEXT');
} catch (error) {
  console.error("Migration failed:", error);
  process.exit(1);
} finally {
  await prisma.$disconnect();
}
