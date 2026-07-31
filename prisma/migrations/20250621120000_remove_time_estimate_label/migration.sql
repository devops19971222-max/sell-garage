-- Remove redundant display labels from labor and equipment time estimates.
ALTER TABLE "LaborTimeEstimate" DROP COLUMN IF EXISTS "label";
ALTER TABLE "EquipmentTimingEstimate" DROP COLUMN IF EXISTS "label";
