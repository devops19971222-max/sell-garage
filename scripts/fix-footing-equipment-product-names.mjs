import { randomUUID } from "node:crypto";
import pg from "pg";
import { loadEnv } from "./load-env.mjs";

loadEnv();

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const FOOTING_ONLY_PRODUCTS = ["ExcavatorWithDrill", "XLExcavatorWithHelixA"];

const RENAMES = [
  ["FootingExcavatorWithDrill", "ExcavatorWithDrill"],
  ["FootingXLExcavatorWithHelixA", "XLExcavatorWithHelixA"],
];

const client = new pg.Client({ connectionString });
await client.connect();

try {
  await client.query("BEGIN");

  for (const [from, to] of RENAMES) {
    const footing = await client.query(
      `UPDATE "FootingEquipmentLine" SET "equipmentProduct" = $2, "updatedAt" = NOW() WHERE "equipmentProduct" = $1`,
      [from, to],
    );
    if (footing.rowCount > 0) {
      console.log(`FootingEquipmentLine: ${from} -> ${to} (${footing.rowCount} rows)`);
    }
  }

  const upserts = [
    { product: "Excavator", costUsd: 600, metric: "day" },
    { product: "ExcavatorWithDrill", costUsd: 600, metric: "day" },
    { product: "XLExcavatorWithHelixA", costUsd: 1500, metric: "day" },
  ];

  for (const row of upserts) {
    await client.query(
      `INSERT INTO "EquipmentProduct" ("id", "product", "costUsd", "metric", "createdAt", "updatedAt")
       VALUES ($4, $1, $2, $3, NOW(), NOW())
       ON CONFLICT ("product", "metric")
       DO UPDATE SET "costUsd" = EXCLUDED."costUsd", "updatedAt" = NOW()`,
      [row.product, row.costUsd, row.metric, randomUUID()],
    );
    console.log(`Ensured equipment product ${row.product}`);
  }

  for (const product of FOOTING_ONLY_PRODUCTS) {
    const fleet = await client.query(`DELETE FROM "EquipmentFleetSetting" WHERE "product" = $1`, [
      product,
    ]);
    if (fleet.rowCount > 0) {
      console.log(`Removed fleet setting for footing-only product ${product}`);
    }
  }

  await client.query("COMMIT");
  console.log("Footing equipment products separated from excavator/helix fleet.");
} catch (error) {
  await client.query("ROLLBACK");
  console.error("Failed:", error.message);
  process.exit(1);
} finally {
  await client.end();
}
