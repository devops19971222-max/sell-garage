import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import { ensureMigrationsTable } from "./ensure-migrations-table.mjs";
import { loadEnv, projectRoot } from "./load-env.mjs";

loadEnv();

const migrationName = "20250622140000_footing_equipment_line";
const migrationFile = path.join(
  projectRoot,
  "prisma",
  "migrations",
  migrationName,
  "migration.sql",
);

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const statements = [
  `CREATE TABLE IF NOT EXISTS "FootingEquipmentLine" (
    "id" TEXT NOT NULL,
    "footingType" TEXT NOT NULL,
    "productCode" TEXT NOT NULL,
    "structureType" TEXT NOT NULL,
    "component" TEXT NOT NULL,
    "hoursPerColumn" DOUBLE PRECISION NOT NULL,
    "valueDriver" TEXT NOT NULL DEFAULT 'hoursPerColumn',
    "equipmentProduct" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FootingEquipmentLine_pkey" PRIMARY KEY ("id")
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "FootingEquipmentLine_footingType_productCode_structureType_component_key"
   ON "FootingEquipmentLine"("footingType", "productCode", "structureType", "component")`,
  `CREATE INDEX IF NOT EXISTS "FootingEquipmentLine_footingType_productCode_structureType_idx"
   ON "FootingEquipmentLine"("footingType", "productCode", "structureType")`,
  `INSERT INTO "FootingEquipmentLine" (
      "id", "footingType", "productCode", "structureType", "component",
      "hoursPerColumn", "valueDriver", "equipmentProduct", "sortOrder", "createdAt", "updatedAt"
    )
    SELECT
      'mfe_' || ll."id",
      ll."footingType",
      ll."productCode",
      ll."structureType",
      CASE WHEN ll."component" = 'ExcavatorWithDrillHours' THEN 'ExcavatorWithDrill' ELSE ll."component" END,
      ll."lengthLf",
      'hoursPerColumn',
      CASE
        WHEN ll."component" IN ('ExcavatorWithDrill', 'ExcavatorWithDrillHours') THEN 'ExcavatorWithDrill'
        WHEN ll."component" = 'XLExcavatorWithHelixA' THEN 'XLExcavatorWithHelixA'
        ELSE ll."component"
      END,
      ll."sortOrder",
      ll."createdAt",
      ll."updatedAt"
    FROM "FootingLengthLine" ll
    WHERE ll."inputTarget" = 'equipment'
       OR ll."component" IN ('ExcavatorWithDrill', 'ExcavatorWithDrillHours', 'XLExcavatorWithHelixA')
    ON CONFLICT ("footingType", "productCode", "structureType", "component") DO NOTHING`,
  `INSERT INTO "FootingEquipmentLine" (
      "id", "footingType", "productCode", "structureType", "component",
      "hoursPerColumn", "valueDriver", "equipmentProduct", "sortOrder", "createdAt", "updatedAt"
    )
    SELECT
      'mfb_' || bom."id",
      bom."footingType",
      bom."productCode",
      bom."structureType",
      bom."component",
      bom."quantityPerColumn",
      'hoursPerColumn',
      COALESCE(
        NULLIF(bom."equipmentProduct", ''),
        bom."component"
      ),
      bom."sortOrder",
      bom."createdAt",
      bom."updatedAt"
    FROM "FootingBomLine" bom
    WHERE bom."lineType" = 'equipment'
    ON CONFLICT ("footingType", "productCode", "structureType", "component") DO NOTHING`,
  `DELETE FROM "FootingLengthLine"
    WHERE "inputTarget" = 'equipment'
       OR "component" IN ('ExcavatorWithDrill', 'ExcavatorWithDrillHours', 'XLExcavatorWithHelixA')`,
  `DELETE FROM "FootingBomLine" WHERE "lineType" = 'equipment'`,
  `ALTER TABLE "FootingBomLine" DROP COLUMN IF EXISTS "lineType"`,
  `ALTER TABLE "FootingBomLine" DROP COLUMN IF EXISTS "equipmentProduct"`,
];

const client = new pg.Client({ connectionString });
await client.connect();

try {
  const existing = await client.query(
    `SELECT 1 FROM "_prisma_migrations" WHERE "migration_name" = $1 AND "finished_at" IS NOT NULL LIMIT 1`,
    [migrationName],
  );
  if (existing.rowCount > 0) {
    console.log(`Migration ${migrationName} already applied.`);
    process.exit(0);
  }

  await client.query("BEGIN");

  for (const sql of statements) {
    await client.query(sql);
    console.log("OK:", sql.split("\n")[0].slice(0, 80));
  }

  await ensureMigrationsTable(client);
  const checksum = createHash("sha256").update(readFileSync(migrationFile)).digest("hex");
  await client.query(
    `INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count")
     VALUES ($3, $1, NOW(), $2, 1)`,
    [checksum, migrationName, randomUUID()],
  );

  await client.query("COMMIT");
  console.log(`Applied migration ${migrationName}`);
} catch (error) {
  await client.query("ROLLBACK");
  console.error("Failed:", error.message);
  process.exit(1);
} finally {
  await client.end();
}
