-- Footing BOM drivers and line types (Full_BOM_v3)
ALTER TABLE "FootingBomLine" ADD COLUMN "lineType" TEXT NOT NULL DEFAULT 'material';
ALTER TABLE "FootingBomLine" ADD COLUMN "equipmentProduct" TEXT;
ALTER TABLE "FootingBomLine" ADD COLUMN "quantityDriver" TEXT NOT NULL DEFAULT 'perColumn';

ALTER TABLE "FootingLengthLine" ADD COLUMN "valueDriver" TEXT NOT NULL DEFAULT 'lfPerColumn';
ALTER TABLE "FootingLengthLine" ADD COLUMN "inputTarget" TEXT NOT NULL DEFAULT 'material';
