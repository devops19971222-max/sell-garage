-- LaborTimeEstimate: scope time estimates by product + structure type
ALTER TABLE "LaborTimeEstimate" ADD COLUMN IF NOT EXISTS "productCode" TEXT;
ALTER TABLE "LaborTimeEstimate" ADD COLUMN IF NOT EXISTS "structureType" TEXT;

UPDATE "LaborTimeEstimate"
SET "productCode" = '*', "structureType" = '*'
WHERE "productCode" IS NULL OR "structureType" IS NULL;

ALTER TABLE "LaborTimeEstimate" ALTER COLUMN "productCode" SET NOT NULL;
ALTER TABLE "LaborTimeEstimate" ALTER COLUMN "structureType" SET NOT NULL;

DROP INDEX IF EXISTS "LaborTimeEstimate_itemKey_key";

CREATE UNIQUE INDEX IF NOT EXISTS "LaborTimeEstimate_productCode_structureType_itemKey_key"
ON "LaborTimeEstimate"("productCode", "structureType", "itemKey");

CREATE INDEX IF NOT EXISTS "LaborTimeEstimate_productCode_structureType_idx"
ON "LaborTimeEstimate"("productCode", "structureType");

-- EquipmentTimingEstimate: scope timing estimates by product + structure type
ALTER TABLE "EquipmentTimingEstimate" ADD COLUMN IF NOT EXISTS "productCode" TEXT;
ALTER TABLE "EquipmentTimingEstimate" ADD COLUMN IF NOT EXISTS "structureType" TEXT;

UPDATE "EquipmentTimingEstimate"
SET "productCode" = '*', "structureType" = '*'
WHERE "productCode" IS NULL OR "structureType" IS NULL;

ALTER TABLE "EquipmentTimingEstimate" ALTER COLUMN "productCode" SET NOT NULL;
ALTER TABLE "EquipmentTimingEstimate" ALTER COLUMN "structureType" SET NOT NULL;

DROP INDEX IF EXISTS "EquipmentTimingEstimate_itemKey_key";

CREATE UNIQUE INDEX IF NOT EXISTS "EquipmentTimingEstimate_productCode_structureType_itemKey_key"
ON "EquipmentTimingEstimate"("productCode", "structureType", "itemKey");

CREATE INDEX IF NOT EXISTS "EquipmentTimingEstimate_productCode_structureType_idx"
ON "EquipmentTimingEstimate"("productCode", "structureType");
