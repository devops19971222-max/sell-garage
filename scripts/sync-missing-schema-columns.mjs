import pg from "pg";
import { loadEnv } from "./load-env.mjs";

loadEnv();

const databaseUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: databaseUrl });
await client.connect();

try {
  const { rows } = await client.query(`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_name = 'MaterialConfig'
    ORDER BY column_name
  `);
  console.log("MaterialConfig columns:", rows.map((r) => r.column_name).join(", "));

  const hasFabrication = rows.some((r) => r.column_name === "fabricationChargePercent");
  if (!hasFabrication) {
    console.log("Adding MaterialConfig.fabricationChargePercent...");
    await client.query(`
      ALTER TABLE "MaterialConfig"
      ADD COLUMN IF NOT EXISTS "fabricationChargePercent" DOUBLE PRECISION NOT NULL DEFAULT 0.3;
    `);
    console.log("Column added.");
  } else {
    console.log("fabricationChargePercent already exists.");
  }

  const quoteCols = await client.query(`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_name = 'Quote'
    ORDER BY column_name
  `);
  const quoteColumnNames = quoteCols.rows.map((r) => r.column_name);
  if (!quoteColumnNames.includes("footingType")) {
    console.log("Adding Quote footing columns...");
    await client.query(`
      ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "footingType" TEXT NOT NULL DEFAULT 'Inserted';
      ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "spreadFootingDepth" DOUBLE PRECISION;
    `);
    console.log("Quote footing columns added.");
  }

  const buildingCols = await client.query(`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_name = 'QuoteBuilding'
    ORDER BY column_name
  `);
  const buildingColumnNames = buildingCols.rows.map((row) => row.column_name);
  if (!buildingColumnNames.includes("finish")) {
    console.log("Adding QuoteBuilding appearance columns...");
    await client.query(`
      ALTER TABLE "QuoteBuilding" ADD COLUMN IF NOT EXISTS "finish" TEXT NOT NULL DEFAULT 'Hot-Dip Galvanizing (HDG)';
      ALTER TABLE "QuoteBuilding" ADD COLUMN IF NOT EXISTS "color" TEXT;
      ALTER TABLE "QuoteBuilding" ADD COLUMN IF NOT EXISTS "trim" TEXT NOT NULL DEFAULT 'NA';
      ALTER TABLE "QuoteBuilding" ADD COLUMN IF NOT EXISTS "angleDegrees" INTEGER;
      ALTER TABLE "QuoteBuilding" ADD COLUMN IF NOT EXISTS "clearHeightFt" INTEGER NOT NULL DEFAULT 9;
    `);
    console.log("QuoteBuilding appearance columns added.");
  }

  const userTable = await client.query(`
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'User'
  `);
  if (userTable.rowCount === 0) {
    console.log("Adding portal User table and Quote.userId...");
    await client.query(`
      CREATE TABLE "User" (
        "id" TEXT NOT NULL,
        "email" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "passwordHash" TEXT NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "User_pkey" PRIMARY KEY ("id")
      );
      CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
      ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "userId" TEXT;
      CREATE INDEX IF NOT EXISTS "Quote_userId_idx" ON "Quote"("userId");
      ALTER TABLE "Quote" ADD CONSTRAINT "Quote_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    `);
    console.log("Portal user schema added.");
  } else if (!quoteColumnNames.includes("userId")) {
    console.log("Adding Quote.userId...");
    await client.query(`
      ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "userId" TEXT;
      CREATE INDEX IF NOT EXISTS "Quote_userId_idx" ON "Quote"("userId");
      ALTER TABLE "Quote" ADD CONSTRAINT "Quote_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    `);
    console.log("Quote.userId added.");
  } else {
    console.log("Portal user schema already exists.");
  }

  if (!quoteColumnNames.includes("deliveryReference")) {
    console.log("Adding Quote delivery proposal columns...");
    await client.query(`
      ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "deliveryReference" TEXT;
      ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "deliveryOther" TEXT;
    `);
    console.log("Quote delivery proposal columns added.");
  } else {
    console.log("Quote delivery proposal columns already exist.");
  }
} finally {
  await client.end();
}
