import { execSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import { ensureMigrationsTable } from "./ensure-migrations-table.mjs";
import { loadEnv, projectRoot } from "./load-env.mjs";

loadEnv();

const migrationName = process.argv[2];
const databaseUrl = process.env.DATABASE_URL;

if (!migrationName) {
  console.error("Usage: npm run db:migrate -- <migration_name>");
  process.exit(1);
}

if (!databaseUrl) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env and configure PostgreSQL.");
  process.exit(1);
}

const migrationsDir = path.join(projectRoot, "prisma", "migrations");
const timestamp = new Date()
  .toISOString()
  .replace(/[-:TZ.]/g, "")
  .slice(0, 14);
const folderName = `${timestamp}_${migrationName}`;
const migrationDir = path.join(migrationsDir, folderName);
const migrationFile = path.join(migrationDir, "migration.sql");

const sql = execSync(
  `npx prisma migrate diff --from-url "${databaseUrl}" --to-schema-datamodel prisma/schema.prisma --script`,
  { cwd: projectRoot, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
).trim();

if (!sql) {
  console.log("No schema changes to migrate.");
  process.exit(0);
}

mkdirSync(migrationDir, { recursive: true });
writeFileSync(migrationFile, `${sql}\n`, "utf8");

const client = new pg.Client({ connectionString: databaseUrl });
await client.connect();

try {
  await client.query("BEGIN");
  await client.query(sql);
  await ensureMigrationsTable(client);

  const checksum = createHash("sha256").update(readFileSync(migrationFile)).digest("hex");
  await client.query(
    `INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count")
     VALUES ($3, $1, NOW(), $2, 1)`,
    [checksum, folderName, randomUUID()],
  );
  await client.query("COMMIT");
  console.log(`Applied migration ${folderName}`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
