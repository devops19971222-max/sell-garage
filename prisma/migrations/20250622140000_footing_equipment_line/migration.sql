-- Create footing equipment lines table
CREATE TABLE IF NOT EXISTS "FootingEquipmentLine" (
    "id" TEXT NOT NULL,
    "footingType" TEXT NOT NULL,
    "productCode" TEXT NOT NULL,
    "structureType" TEXT NOT NULL,
    "component" TEXT NOT NULL,
    "hoursPerColumn" DOUBLE PRECISION NOT NULL,
    "valueDriver" TEXT NOT NULL DEFAULT 'hoursPerColumn',
    "equipmentProduct" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FootingEquipmentLine_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "FootingEquipmentLine_footingType_productCode_structureType_component_key"
ON "FootingEquipmentLine"("footingType", "productCode", "structureType", "component");

CREATE INDEX IF NOT EXISTS "FootingEquipmentLine_footingType_productCode_structureType_idx"
ON "FootingEquipmentLine"("footingType", "productCode", "structureType");

INSERT INTO "FootingEquipmentLine" (
    "id",
    "footingType",
    "productCode",
    "structureType",
    "component",
    "hoursPerColumn",
    "valueDriver",
    "equipmentProduct",
    "sortOrder",
    "createdAt",
    "updatedAt"
)
SELECT
    'mfe_' || ll."id",
    ll."footingType",
    ll."productCode",
    ll."structureType",
    CASE
      WHEN ll."component" = 'ExcavatorWithDrillHours' THEN 'ExcavatorWithDrill'
      ELSE ll."component"
    END,
    ll."lengthLf",
    'hoursPerColumn',
    CASE
      WHEN ll."component" IN ('ExcavatorWithDrill', 'ExcavatorWithDrillHours') THEN 'FootingExcavatorWithDrill'
      WHEN ll."component" = 'XLExcavatorWithHelixA' THEN 'FootingXLExcavatorWithHelixA'
      ELSE 'FootingEquipment'
    END,
    ll."sortOrder",
    ll."createdAt",
    ll."updatedAt"
FROM "FootingLengthLine" ll
WHERE ll."inputTarget" = 'equipment'
   OR ll."component" IN ('ExcavatorWithDrill', 'ExcavatorWithDrillHours', 'XLExcavatorWithHelixA')
ON CONFLICT ("footingType", "productCode", "structureType", "component") DO NOTHING;

INSERT INTO "FootingEquipmentLine" (
    "id",
    "footingType",
    "productCode",
    "structureType",
    "component",
    "hoursPerColumn",
    "valueDriver",
    "equipmentProduct",
    "sortOrder",
    "createdAt",
    "updatedAt"
)
SELECT
    'mfb_' || bom."id",
    bom."footingType",
    bom."productCode",
    bom."structureType",
    bom."component",
    bom."quantityPerColumn",
    'hoursPerColumn',
    COALESCE(
      NULLIF(bom."equipmentProduct", ''),
      CASE
        WHEN bom."component" = 'XLExcavatorWithHelixA' THEN 'FootingXLExcavatorWithHelixA'
        ELSE 'FootingEquipment'
      END
    ),
    bom."sortOrder",
    bom."createdAt",
    bom."updatedAt"
FROM "FootingBomLine" bom
WHERE bom."lineType" = 'equipment'
ON CONFLICT ("footingType", "productCode", "structureType", "component") DO NOTHING;

DELETE FROM "FootingLengthLine"
WHERE "inputTarget" = 'equipment'
   OR "component" IN ('ExcavatorWithDrill', 'ExcavatorWithDrillHours', 'XLExcavatorWithHelixA');

DELETE FROM "FootingBomLine" WHERE "lineType" = 'equipment';

ALTER TABLE "FootingBomLine" DROP COLUMN IF EXISTS "lineType";
ALTER TABLE "FootingBomLine" DROP COLUMN IF EXISTS "equipmentProduct";
