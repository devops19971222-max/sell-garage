import pg from "pg";
import { loadEnv } from "./load-env.mjs";

loadEnv();

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const result = await client.query(
  "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename",
);
console.log(result.rows.map((row) => row.tablename).join("\n"));
await client.end();
