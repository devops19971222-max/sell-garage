-- Per-product fleet settings (min/max units, working hours per day)
CREATE TABLE IF NOT EXISTS "EquipmentFleetSetting" (
    "id" TEXT NOT NULL,
    "product" TEXT NOT NULL,
    "minUnits" INTEGER NOT NULL DEFAULT 1,
    "maxUnits" INTEGER NOT NULL DEFAULT 8,
    "workingHoursPerDay" DOUBLE PRECISION NOT NULL DEFAULT 6,
    "hoursPerHolePerColumn" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EquipmentFleetSetting_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "EquipmentFleetSetting_product_key" ON "EquipmentFleetSetting"("product");

-- Seed fleet rows from legacy EquipmentConfig + existing day/hour rate products
INSERT INTO "EquipmentFleetSetting" ("id", "product", "minUnits", "maxUnits", "workingHoursPerDay", "hoursPerHolePerColumn", "updatedAt")
SELECT
    'efs_' || md5(p.product),
    p.product,
    CASE
        WHEN lower(trim(p.product)) IN ('scissor lift', 'scisor lift') THEN COALESCE(c."totalScissorLifts", 1)
        WHEN lower(trim(p.product)) = 'excavator' THEN COALESCE(c."totalExcavators", 1)
        WHEN trim(p.product) = 'CostHelixPileExacator' THEN COALESCE(c."totalHelixExcavators", 1)
        ELSE 1
    END,
    CASE
        WHEN lower(trim(p.product)) IN ('scissor lift', 'scisor lift') THEN COALESCE(c."maxScissorLifts", 8)
        WHEN lower(trim(p.product)) = 'excavator' THEN COALESCE(c."maxExcavators", 8)
        WHEN trim(p.product) = 'CostHelixPileExacator' THEN COALESCE(c."maxHelixExcavators", 8)
        ELSE 8
    END,
    CASE
        WHEN lower(trim(p.product)) IN ('scissor lift', 'scisor lift') THEN COALESCE(c."scissorWorkingHoursPerDay", 6)
        WHEN lower(trim(p.product)) = 'excavator' THEN COALESCE(c."excavatorWorkingHoursPerDay", 6)
        WHEN trim(p.product) = 'CostHelixPileExacator' THEN COALESCE(c."helixHoursPerDay", 7)
        ELSE 6
    END,
    CASE
        WHEN trim(p.product) = 'CostHelixPileExacator' THEN COALESCE(c."hoursPerHolePerColumn", 0.5)
        ELSE NULL
    END,
    CURRENT_TIMESTAMP
FROM (
    SELECT DISTINCT trim("product") AS product
    FROM "EquipmentProduct"
    WHERE lower(trim("metric")) IN ('day', 'hour')
) p
CROSS JOIN "EquipmentConfig" c
WHERE c."id" = 'default'
ON CONFLICT ("product") DO NOTHING;

ALTER TABLE "EquipmentConfig" DROP COLUMN IF EXISTS "totalExcavators";
ALTER TABLE "EquipmentConfig" DROP COLUMN IF EXISTS "maxExcavators";
ALTER TABLE "EquipmentConfig" DROP COLUMN IF EXISTS "totalScissorLifts";
ALTER TABLE "EquipmentConfig" DROP COLUMN IF EXISTS "maxScissorLifts";
ALTER TABLE "EquipmentConfig" DROP COLUMN IF EXISTS "helixHoursPerDay";
ALTER TABLE "EquipmentConfig" DROP COLUMN IF EXISTS "totalHelixExcavators";
ALTER TABLE "EquipmentConfig" DROP COLUMN IF EXISTS "maxHelixExcavators";
ALTER TABLE "EquipmentConfig" DROP COLUMN IF EXISTS "excavatorWorkingHoursPerDay";
ALTER TABLE "EquipmentConfig" DROP COLUMN IF EXISTS "scissorWorkingHoursPerDay";
ALTER TABLE "EquipmentConfig" DROP COLUMN IF EXISTS "hoursPerHolePerColumn";
