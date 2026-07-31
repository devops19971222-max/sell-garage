-- Drop component from FootingEquipmentLine. equipmentProduct is the row identity.

DROP INDEX IF EXISTS "FootingEquipmentLine_footingType_productCode_structureType_component_key";

ALTER TABLE "FootingEquipmentLine" DROP COLUMN IF EXISTS "component";

CREATE UNIQUE INDEX IF NOT EXISTS "FootingEquipmentLine_footingType_productCode_structureType_equipmentProduct_key"
ON "FootingEquipmentLine"("footingType", "productCode", "structureType", "equipmentProduct");
