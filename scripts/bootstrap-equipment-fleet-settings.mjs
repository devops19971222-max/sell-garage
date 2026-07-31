import { readFileSync } from "fs";
import { join } from "path";
import { db } from "../src/lib/db";
import { syncEquipmentFleetSettings } from "../src/server/admin/equipment-fleet-settings";

async function main() {
  const sqlPath = join(
    process.cwd(),
    "prisma/migrations/20250621180000_equipment_fleet_settings/migration.sql",
  );
  const sql = readFileSync(sqlPath, "utf8");

  await db.$executeRawUnsafe(sql);

  const rows = await syncEquipmentFleetSettings();
  console.log(`Fleet settings ready (${rows.length} products):`);
  for (const row of rows) {
    console.log(`- ${row.product}: min ${row.minUnits}, max ${row.maxUnits}, ${row.workingHoursPerDay} hrs/day`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
