import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import { ensureMigrationsTable } from "./ensure-migrations-table.mjs";
import { loadEnv, projectRoot } from "./load-env.mjs";

loadEnv();

const migrationName = "20250622150000_footing_equipment_drop_component";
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
  `DROP INDEX IF EXISTS "FootingEquipmentLine_footingType_productCode_structureType_component_key"`,
  `ALTER TABLE "FootingEquipmentLine" DROP COLUMN IF EXISTS "component"`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "FootingEquipmentLine_footingType_productCode_structureType_equipmentProduct_key"
   ON "FootingEquipmentLine"("footingType", "productCode", "structureType", "equipmentProduct")`,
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
