import { execSync } from "node:child_process";
import pg from "pg";
import { loadEnv } from "./load-env.mjs";

loadEnv();

const databaseUrl = process.env.DATABASE_URL;
const sql = execSync(
  `npx prisma migrate diff --from-url "${databaseUrl}" --to-schema-datamodel prisma/schema.prisma --script`,
  { encoding: "utf8" },
).trim();

console.log("--- SQL ---");
console.log(sql || "(empty)");
console.log("--- end ---");
