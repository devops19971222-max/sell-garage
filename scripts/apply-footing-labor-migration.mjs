import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import { ensureMigrationsTable } from "./ensure-migrations-table.mjs";
import { loadEnv, projectRoot } from "./load-env.mjs";

loadEnv();

const migrationName = "20250622160000_footing_labor_line";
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
  `CREATE TABLE IF NOT EXISTS "FootingLaborLine" (
    "id" TEXT NOT NULL,
    "footingType" TEXT NOT NULL,
    "productCode" TEXT NOT NULL,
    "structureType" TEXT NOT NULL,
    "hoursPerColumn" DOUBLE PRECISION NOT NULL,
    "valueDriver" TEXT NOT NULL DEFAULT 'hoursPerColumn',
    "laborRole" TEXT NOT NULL DEFAULT 'Field Worker',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FootingLaborLine_pkey" PRIMARY KEY ("id")
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "FootingLaborLine_footingType_productCode_structureType_laborRole_key"
   ON "FootingLaborLine"("footingType", "productCode", "structureType", "laborRole")`,
  `CREATE INDEX IF NOT EXISTS "FootingLaborLine_footingType_productCode_structureType_idx"
   ON "FootingLaborLine"("footingType", "productCode", "structureType")`,
  `INSERT INTO "FootingLaborLine" (
      "id", "footingType", "productCode", "structureType",
      "hoursPerColumn", "valueDriver", "laborRole", "sortOrder", "createdAt", "updatedAt"
    )
    SELECT
      'mfl_' || ll."id",
      ll."footingType",
      ll."productCode",
      ll."structureType",
      ll."lengthLf",
      COALESCE(NULLIF(ll."valueDriver", ''), 'hoursPerColumn'),
      COALESCE(
        NULLIF(ll."materialKey", ''),
        CASE WHEN ll."component" = 'FieldLabor' THEN 'Field Worker' ELSE ll."component" END
      ),
      ll."sortOrder",
      ll."createdAt",
      ll."updatedAt"
    FROM "FootingLengthLine" ll
    WHERE ll."component" = 'FieldLabor'
       OR ll."inputTarget" = 'labor'
    ON CONFLICT ("footingType", "productCode", "structureType", "laborRole") DO NOTHING`,
  `DELETE FROM "FootingLengthLine"
    WHERE "component" = 'FieldLabor'
       OR "inputTarget" = 'labor'`,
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
