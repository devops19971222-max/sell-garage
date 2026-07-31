import { execSync } from "node:child_process";
import pg from "pg";
import { loadEnv } from "./load-env.mjs";

loadEnv();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env and configure PostgreSQL.");
  process.exit(1);
}

const sql = execSync(
  `npx prisma migrate diff --from-url "${databaseUrl}" --to-schema-datamodel prisma/schema.prisma --script`,
  { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
).trim();

if (sql) {
  const client = new pg.Client({
    connectionString: process.env.DIRECT_URL ?? databaseUrl,
  });
  await client.connect();
  try {
    await client.query("BEGIN");
    await client.query(sql);
    await client.query("COMMIT");
    console.log("Applied schema diff.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
} else {
  console.log("Schema is already in sync.");
}

execSync("node scripts/sync-missing-schema-columns.mjs", { stdio: "inherit" });
execSync("npx prisma generate", { stdio: "inherit" });
