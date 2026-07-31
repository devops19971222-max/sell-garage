import { db } from "@/lib/db";

let schemaEnsured: Promise<void> | null = null;

export function ensureTimingEstimateSchema() {
  if (!schemaEnsured) {
    schemaEnsured = db.$executeRawUnsafe(`
      ALTER TABLE "EquipmentTimingEstimate" DROP COLUMN IF EXISTS "label";
      ALTER TABLE "LaborTimeEstimate" DROP COLUMN IF EXISTS "label";
    `).then(() => undefined);
  }

  return schemaEnsured;
}
