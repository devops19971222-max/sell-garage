-- Create footing labor lines table
CREATE TABLE IF NOT EXISTS "FootingLaborLine" (
    "id" TEXT NOT NULL,
    "footingType" TEXT NOT NULL,
    "productCode" TEXT NOT NULL,
    "structureType" TEXT NOT NULL,
    "hoursPerColumn" DOUBLE PRECISION NOT NULL,
    "valueDriver" TEXT NOT NULL DEFAULT 'hoursPerColumn',
    "laborRole" TEXT NOT NULL DEFAULT 'Field Worker',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FootingLaborLine_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "FootingLaborLine_footingType_productCode_structureType_laborRole_key"
ON "FootingLaborLine"("footingType", "productCode", "structureType", "laborRole");

CREATE INDEX IF NOT EXISTS "FootingLaborLine_footingType_productCode_structureType_idx"
ON "FootingLaborLine"("footingType", "productCode", "structureType");

INSERT INTO "FootingLaborLine" (
    "id",
    "footingType",
    "productCode",
    "structureType",
    "hoursPerColumn",
    "valueDriver",
    "laborRole",
    "sortOrder",
    "createdAt",
    "updatedAt"
)
SELECT
    'mfl_' || ll."id",
    ll."footingType",
    ll."productCode",
    ll."structureType",
    ll."lengthLf",
    COALESCE(NULLIF(ll."valueDriver", ''), 'hoursPerColumn'),
    COALESCE(
      NULLIF(ll."materialKey", ''),
      CASE WHEN ll."component" = 'FieldLabor' THEN 'Field Worker' ELSE ll."component" END
    ),
    ll."sortOrder",
    ll."createdAt",
    ll."updatedAt"
FROM "FootingLengthLine" ll
WHERE ll."component" = 'FieldLabor'
   OR ll."inputTarget" = 'labor'
ON CONFLICT ("footingType", "productCode", "structureType", "laborRole") DO NOTHING;

DELETE FROM "FootingLengthLine"
WHERE "component" = 'FieldLabor'
   OR "inputTarget" = 'labor';
