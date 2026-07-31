-- CreateTable
CREATE TABLE "QuoteBuilding" (
    "id" TEXT NOT NULL,
    "quoteId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "productCode" TEXT NOT NULL,
    "structureType" TEXT NOT NULL,
    "parkingSpaces" INTEGER NOT NULL,
    "solarOrNonSolar" TEXT,
    "solarPanelSelected" TEXT,
    "solarPanelWidthIn" DOUBLE PRECISION,
    "solarPanelLengthIn" DOUBLE PRECISION,
    "prevailingWage" BOOLEAN NOT NULL DEFAULT false,
    "footingType" TEXT NOT NULL DEFAULT 'Inserted',
    "spreadFootingDepth" DOUBLE PRECISION,
    "totalSqFt" DOUBLE PRECISION,
    "materialTotalUsd" DECIMAL(12,2),
    "laborTotalUsd" DECIMAL(12,2),
    "footingsTotalUsd" DECIMAL(12,2),
    "equipmentTotalUsd" DECIMAL(12,2),
    "subtotalUsd" DECIMAL(12,2),
    "sellingPriceUsd" DECIMAL(12,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuoteBuilding_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "QuoteLineItem" ADD COLUMN "buildingId" TEXT;

-- CreateIndex
CREATE INDEX "QuoteBuilding_quoteId_idx" ON "QuoteBuilding"("quoteId");

-- CreateIndex
CREATE INDEX "QuoteLineItem_buildingId_idx" ON "QuoteLineItem"("buildingId");

-- AddForeignKey
ALTER TABLE "QuoteBuilding" ADD CONSTRAINT "QuoteBuilding_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuoteLineItem" ADD CONSTRAINT "QuoteLineItem_buildingId_fkey" FOREIGN KEY ("buildingId") REFERENCES "QuoteBuilding"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill one building per existing quote
INSERT INTO "QuoteBuilding" (
    "id",
    "quoteId",
    "label",
    "sortOrder",
    "productCode",
    "structureType",
    "parkingSpaces",
    "solarOrNonSolar",
    "solarPanelSelected",
    "solarPanelWidthIn",
    "solarPanelLengthIn",
    "prevailingWage",
    "footingType",
    "spreadFootingDepth",
    "totalSqFt",
    "materialTotalUsd",
    "laborTotalUsd",
    "footingsTotalUsd",
    "equipmentTotalUsd",
    "subtotalUsd",
    "sellingPriceUsd",
    "createdAt",
    "updatedAt"
)
SELECT
    'bld_' || q."id",
    q."id",
    'A',
    0,
    q."productCode",
    q."structureType",
    q."parkingSpaces",
    q."solarOrNonSolar",
    q."solarPanelSelected",
    q."solarPanelWidthIn",
    q."solarPanelLengthIn",
    q."prevailingWage",
    q."footingType",
    q."spreadFootingDepth",
    q."totalSqFt",
    q."materialTotalUsd",
    q."laborTotalUsd",
    q."footingsTotalUsd",
    q."equipmentTotalUsd",
    q."subtotalUsd",
    q."sellingPriceUsd",
    q."createdAt",
    q."updatedAt"
FROM "Quote" q;

-- Link existing line items to their quote's first building
UPDATE "QuoteLineItem" li
SET "buildingId" = (
    SELECT b."id"
    FROM "QuoteBuilding" b
    WHERE b."quoteId" = li."quoteId"
    ORDER BY b."sortOrder" ASC
    LIMIT 1
);
