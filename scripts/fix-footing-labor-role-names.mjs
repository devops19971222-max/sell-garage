import { loadEnv } from "./load-env.mjs";
import pg from "pg";

loadEnv();

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const client = new pg.Client({ connectionString });
await client.connect();

try {
  const result = await client.query(
    `UPDATE "FootingLaborLine"
     SET "laborRole" = 'Field Worker', "updatedAt" = NOW()
     WHERE "laborRole" IN ('FieldLabor', 'fieldlabor')`,
  );
  console.log(`Updated ${result.rowCount} footing labor rows to laborRole "Field Worker"`);
} finally {
  await client.end();
}
