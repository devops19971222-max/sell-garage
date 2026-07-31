import { execSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import { ensureMigrationsTable } from "./ensure-migrations-table.mjs";
import { loadEnv, projectRoot } from "./load-env.mjs";

loadEnv();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env and configure PostgreSQL.");
  process.exit(1);
}

const initMigrationName = "20250609000000_init";
const initMigrationFile = path.join(
  projectRoot,
  "prisma",
  "migrations",
  initMigrationName,
  "migration.sql",
);

const sql = execSync(
  "npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script",
  { cwd: projectRoot, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
).trim();

const client = new pg.Client({ connectionString: databaseUrl });
await client.connect();

try {
  await client.query("BEGIN");
  await client.query(`
    DROP TABLE IF EXISTS "QuoteLineItem" CASCADE;
    DROP TABLE IF EXISTS "Quote" CASCADE;
    DROP TABLE IF EXISTS "SteelSection" CASCADE;
    DROP TABLE IF EXISTS "ProductModel" CASCADE;
    DROP TABLE IF EXISTS "MaterialPrice" CASCADE;
    DROP TABLE IF EXISTS "LaborRole" CASCADE;
    DROP TABLE IF EXISTS "UsState" CASCADE;
    DROP TABLE IF EXISTS "FootingProduct" CASCADE;
    DROP TABLE IF EXISTS "EquipmentProduct" CASCADE;
    DROP TABLE IF EXISTS "QuoteConfig" CASCADE;
    DROP TYPE IF EXISTS "QuoteStatus" CASCADE;
  `);
  await client.query(sql);

  await ensureMigrationsTable(client);

  const checksum = createHash("sha256").update(readFileSync(initMigrationFile)).digest("hex");
  await client.query(`DELETE FROM "_prisma_migrations"`);
  await client.query(
    `INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count")
     VALUES ($3, $1, NOW(), $2, 1)`,
    [checksum, initMigrationName, randomUUID()],
  );

  await client.query("COMMIT");
  console.log("Schema reset and applied successfully.");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
