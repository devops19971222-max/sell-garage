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

const REQUIRED_COLUMNS = [
  "customerCompany",
  "customerAddress",
  "customerCity",
  "customerState",
  "customerZipCode",
  "customerInteriorNumber",
];

try {
  const host = new URL(databaseUrl).host;
  console.log(`Connected database host: ${host}`);

  const existing = await prisma.$queryRaw`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'Quote'
      AND column_name LIKE 'customer%'
    ORDER BY column_name
  `;

  const existingNames = new Set(existing.map((row) => row.column_name));
  console.log("Existing customer columns:", [...existingNames].join(", ") || "(none)");

  const missing = REQUIRED_COLUMNS.filter((column) => !existingNames.has(column));
  if (missing.length === 0) {
    console.log("All required customer columns already exist.");
    process.exit(0);
  }

  console.log("Missing columns:", missing.join(", "));
  console.log("Applying migration...");

  const statements = [
    'ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "customerCompany" TEXT',
    'ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "customerAddress" TEXT',
    'ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "customerCity" TEXT',
    'ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "customerState" CHAR(2)',
    'ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "customerZipCode" TEXT',
    'ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "customerInteriorNumber" TEXT',
  ];

  for (const statement of statements) {
    await prisma.$executeRawUnsafe(statement);
    console.log(`Applied: ${statement}`);
  }

  const after = await prisma.$queryRaw`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'Quote'
      AND column_name LIKE 'customer%'
    ORDER BY column_name
  `;

  console.log("Columns after migration:", after.map((row) => row.column_name).join(", "));
} catch (error) {
  console.error("Migration check failed:", error);
  process.exit(1);
} finally {
  await prisma.$disconnect();
}
