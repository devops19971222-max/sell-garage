import { readFileSync } from "node:fs";
import pg from "pg";
import { loadEnv } from "./load-env.mjs";

loadEnv();

const databaseUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
const sql = readFileSync(new URL("./material-tables.sql", import.meta.url), "utf8");

const client = new pg.Client({ connectionString: databaseUrl });
await client.connect();

try {
  await client.query("BEGIN");
  await client.query(sql);
  await client.query("COMMIT");
  console.log("Applied material tables SQL.");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
