import { readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import { loadEnv, projectRoot } from "./load-env.mjs";
import { ensureMigrationsTable } from "./ensure-migrations-table.mjs";
import { createHash, randomUUID } from "node:crypto";

loadEnv();

const databaseUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const migrationName = "20250625120000_quote_building_appearance";
const migrationFile = path.join(
  projectRoot,
  "prisma",
  "migrations",
  migrationName,
  "migration.sql",
);
const sql = readFileSync(migrationFile, "utf8");

const client = new pg.Client({ connectionString: databaseUrl });
await client.connect();

try {
  await client.query("BEGIN");
  await client.query(sql);

  await ensureMigrationsTable(client);
  const existing = await client.query(
    `SELECT migration_name FROM "_prisma_migrations" WHERE migration_name = $1`,
    [migrationName],
  );

  if (existing.rowCount === 0) {
    const checksum = createHash("sha256").update(readFileSync(migrationFile)).digest("hex");
    await client.query(
      `INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count")
       VALUES ($3, $1, NOW(), $2, 1)`,
      [checksum, migrationName, randomUUID()],
    );
  }

  await client.query("COMMIT");

  const { rows } = await client.query(`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_name = 'QuoteBuilding'
      AND column_name IN ('finish', 'color', 'trim', 'angleDegrees', 'clearHeightFt')
    ORDER BY column_name
  `);

  console.log("Applied quote building appearance migration.");
  console.log("Columns:", rows.map((row) => row.column_name).join(", "));
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
