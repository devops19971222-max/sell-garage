import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import { ensureMigrationsTable } from "./ensure-migrations-table.mjs";
import { loadEnv, projectRoot } from "./load-env.mjs";

loadEnv();

const migrationName = "20250713140000_user_email_verification";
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
  `ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "emailVerifiedAt" TIMESTAMP(3)`,
  `ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "emailVerificationTokenHash" TEXT`,
  `ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "emailVerificationExpiresAt" TIMESTAMP(3)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "User_emailVerificationTokenHash_key" ON "User"("emailVerificationTokenHash")`,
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

  const columnCheck = await client.query(`
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'User' AND column_name = 'emailVerifiedAt'
    LIMIT 1
  `);
  if (columnCheck.rowCount > 0) {
    console.log('Column "User"."emailVerifiedAt" already exists.');
    await ensureMigrationsTable(client);
    const checksum = createHash("sha256").update(readFileSync(migrationFile)).digest("hex");
    await client.query(
      `INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count")
       VALUES ($3, $1, NOW(), $2, 1)
       ON CONFLICT DO NOTHING`,
      [checksum, migrationName, randomUUID()],
    );
    console.log(`Recorded migration ${migrationName}.`);
    process.exit(0);
  }

  await client.query("BEGIN");

  for (const sql of statements) {
    await client.query(sql);
    console.log("OK:", sql);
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
