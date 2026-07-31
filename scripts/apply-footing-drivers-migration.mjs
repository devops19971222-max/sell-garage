import { existsSync, readFileSync } from "node:fs";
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
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadDotEnv();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const statements = [
  `ALTER TABLE "FootingBomLine" ADD COLUMN IF NOT EXISTS "lineType" TEXT NOT NULL DEFAULT 'material'`,
  `ALTER TABLE "FootingBomLine" ADD COLUMN IF NOT EXISTS "equipmentProduct" TEXT`,
  `ALTER TABLE "FootingBomLine" ADD COLUMN IF NOT EXISTS "quantityDriver" TEXT NOT NULL DEFAULT 'perColumn'`,
  `ALTER TABLE "FootingLengthLine" ADD COLUMN IF NOT EXISTS "valueDriver" TEXT NOT NULL DEFAULT 'lfPerColumn'`,
  `ALTER TABLE "FootingLengthLine" ADD COLUMN IF NOT EXISTS "inputTarget" TEXT NOT NULL DEFAULT 'material'`,
];

try {
  for (const sql of statements) {
    await db.$executeRawUnsafe(sql);
    console.log("OK:", sql);
  }

  console.log("Footing driver columns applied.");
} catch (error) {
  console.error("Failed:", error.message);
  process.exit(1);
} finally {
  await db.$disconnect();
}
