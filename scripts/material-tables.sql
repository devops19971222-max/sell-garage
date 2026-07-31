-- CreateTable
CREATE TABLE "MaterialConfig" (
    "id" TEXT NOT NULL,
    "columnLength" DOUBLE PRECISION NOT NULL DEFAULT 14,
    "fullCantileverBeamLength" DOUBLE PRECISION NOT NULL DEFAULT 18,
    "semiCantileverBeamLength" DOUBLE PRECISION NOT NULL DEFAULT 22,
    "tSpanBeamLength" DOUBLE PRECISION NOT NULL DEFAULT 36,
    "purlinLength" DOUBLE PRECISION NOT NULL DEFAULT 18,
    "sPurlinLength" DOUBLE PRECISION NOT NULL DEFAULT 18,
    "tSpanPurlinsPerBeam" INTEGER NOT NULL DEFAULT 8,
    "cantileverPurlinsPerBeam" INTEGER NOT NULL DEFAULT 4,
    "fieldBoltsPerPurlin" INTEGER NOT NULL DEFAULT 2,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaterialConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaterialBomLine" (
    "id" TEXT NOT NULL,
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

    CONSTRAINT "MaterialBomLine_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MaterialBomLine_productCode_structureType_idx" ON "MaterialBomLine"("productCode", "structureType");

-- CreateIndex
CREATE UNIQUE INDEX "MaterialBomLine_productCode_structureType_component_key" ON "MaterialBomLine"("productCode", "structureType", "component");
