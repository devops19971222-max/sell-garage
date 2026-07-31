-- Drop legacy footing products
DROP TABLE IF EXISTS "FootingProduct";

-- CreateTable
CREATE TABLE "FootingPrice" (
    "id" TEXT NOT NULL,
    "footingType" TEXT NOT NULL DEFAULT '*',
    "productCode" TEXT NOT NULL DEFAULT '*',
    "structureType" TEXT NOT NULL DEFAULT '*',
    "material" TEXT NOT NULL,
    "structure" TEXT NOT NULL,
    "priceUsd" DOUBLE PRECISION NOT NULL,
    "weightLf" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "measure" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FootingPrice_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "FootingBomLine" (
    "id" TEXT NOT NULL,
    "footingType" TEXT NOT NULL,
    "productCode" TEXT NOT NULL,
    "structureType" TEXT NOT NULL,
    "component" TEXT NOT NULL,
    "materialKey" TEXT NOT NULL,
    "quantityPerColumn" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "lengthLf" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FootingBomLine_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "FootingLengthLine" (
    "id" TEXT NOT NULL,
    "footingType" TEXT NOT NULL,
    "productCode" TEXT NOT NULL,
    "structureType" TEXT NOT NULL,
    "component" TEXT NOT NULL,
    "materialKey" TEXT NOT NULL,
    "lengthLf" DOUBLE PRECISION NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FootingLengthLine_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "FootingConfig" (
    "id" TEXT NOT NULL,
    "spreadFootingCostPerLf" DOUBLE PRECISION NOT NULL DEFAULT 100,
    "defaultSpreadFootingDepth" DOUBLE PRECISION NOT NULL DEFAULT 5,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FootingConfig_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FootingPrice_footingType_productCode_structureType_material_structure_key" ON "FootingPrice"("footingType", "productCode", "structureType", "material", "structure");
CREATE INDEX "FootingPrice_footingType_productCode_structureType_idx" ON "FootingPrice"("footingType", "productCode", "structureType");

CREATE UNIQUE INDEX "FootingBomLine_footingType_productCode_structureType_component_key" ON "FootingBomLine"("footingType", "productCode", "structureType", "component");
CREATE INDEX "FootingBomLine_footingType_productCode_structureType_idx" ON "FootingBomLine"("footingType", "productCode", "structureType");

CREATE UNIQUE INDEX "FootingLengthLine_footingType_productCode_structureType_component_key" ON "FootingLengthLine"("footingType", "productCode", "structureType", "component");
CREATE INDEX "FootingLengthLine_footingType_productCode_structureType_idx" ON "FootingLengthLine"("footingType", "productCode", "structureType");
