-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "QuoteStatus" AS ENUM ('DRAFT', 'SENT', 'SIGNED', 'ACCEPTED', 'REJECTED');

-- CreateTable
CREATE TABLE "QuoteConfig" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "marginPercent" DOUBLE PRECISION NOT NULL DEFAULT 0.3,
    "sqFtPerParkingSpace" DOUBLE PRECISION NOT NULL DEFAULT 162,
    "costPerSqFtUsd" DOUBLE PRECISION NOT NULL DEFAULT 72,
    "prevailingWageChargeUsd" DOUBLE PRECISION NOT NULL DEFAULT 10,
    "perDiemChargeUsd" DOUBLE PRECISION NOT NULL DEFAULT 10,
    "industryBenchmarkLow" DOUBLE PRECISION NOT NULL DEFAULT 25,
    "industryBenchmarkHigh" DOUBLE PRECISION NOT NULL DEFAULT 45,
    "highWindOrSnowBenchmark" DOUBLE PRECISION NOT NULL DEFAULT 45,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuoteConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaterialPrice" (
    "id" TEXT NOT NULL,
    "productCode" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "material" TEXT NOT NULL,
    "structure" TEXT NOT NULL,
    "priceUsd" DOUBLE PRECISION NOT NULL,
    "measure" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaterialPrice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LaborRole" (
    "id" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "rateUsd" DOUBLE PRECISION NOT NULL,
    "metric" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LaborRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UsState" (
    "id" TEXT NOT NULL,
    "stateCode" CHAR(2) NOT NULL,
    "isInState" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UsState_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FootingProduct" (
    "id" TEXT NOT NULL,
    "product" TEXT NOT NULL,
    "priceUsd" DOUBLE PRECISION NOT NULL,
    "metric" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FootingProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EquipmentProduct" (
    "id" TEXT NOT NULL,
    "product" TEXT NOT NULL,
    "costUsd" DOUBLE PRECISION NOT NULL,
    "metric" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EquipmentProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Quote" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "projectName" TEXT,
    "streetName" TEXT,
    "exteriorNumber" TEXT,
    "city" TEXT,
    "state" CHAR(2),
    "zipCode" TEXT,
    "deliveryReference" TEXT,
    "deliveryOther" TEXT,
    "deliveredOnSite" BOOLEAN NOT NULL DEFAULT false,
    "installedOnSite" BOOLEAN NOT NULL DEFAULT false,
    "customerName" TEXT,
    "customerCompany" TEXT,
    "customerAddress" TEXT,
    "customerCity" TEXT,
    "customerState" CHAR(2),
    "customerZipCode" TEXT,
    "customerInteriorNumber" TEXT,
    "telephone" TEXT,
    "email" TEXT,
    "productCode" TEXT NOT NULL,
    "structureType" TEXT NOT NULL,
    "parkingSpaces" INTEGER NOT NULL,
    "solarOrNonSolar" TEXT,
    "solarPanelSelected" TEXT,
    "solarPanelWidthIn" DOUBLE PRECISION,
    "solarPanelLengthIn" DOUBLE PRECISION,
    "prevailingWage" BOOLEAN NOT NULL DEFAULT false,
    "totalSqFt" DOUBLE PRECISION,
    "materialTotalUsd" DECIMAL(12,2),
    "laborTotalUsd" DECIMAL(12,2),
    "footingsTotalUsd" DECIMAL(12,2),
    "equipmentTotalUsd" DECIMAL(12,2),
    "subtotalUsd" DECIMAL(12,2),
    "sellingPriceUsd" DECIMAL(12,2),
    "status" "QuoteStatus" NOT NULL DEFAULT 'DRAFT',
    "signNowDocumentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Quote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuoteLineItem" (
    "id" TEXT NOT NULL,
    "quoteId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "unitPrice" DECIMAL(12,2) NOT NULL,
    "lineTotal" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "QuoteLineItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MaterialPrice_productCode_type_idx" ON "MaterialPrice"("productCode", "type");

-- CreateIndex
CREATE UNIQUE INDEX "MaterialPrice_productCode_type_material_structure_key" ON "MaterialPrice"("productCode", "type", "material", "structure");

-- CreateIndex
CREATE UNIQUE INDEX "LaborRole_role_key" ON "LaborRole"("role");

-- CreateIndex
CREATE UNIQUE INDEX "UsState_stateCode_key" ON "UsState"("stateCode");

-- CreateIndex
CREATE UNIQUE INDEX "FootingProduct_product_metric_key" ON "FootingProduct"("product", "metric");

-- CreateIndex
CREATE UNIQUE INDEX "EquipmentProduct_product_metric_key" ON "EquipmentProduct"("product", "metric");

-- CreateIndex
CREATE UNIQUE INDEX "Quote_reference_key" ON "Quote"("reference");
CREATE UNIQUE INDEX "Quote_signNowDocumentId_key" ON "Quote"("signNowDocumentId");

-- AddForeignKey
ALTER TABLE "QuoteLineItem" ADD CONSTRAINT "QuoteLineItem_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote"("id") ON DELETE CASCADE ON UPDATE CASCADE;

