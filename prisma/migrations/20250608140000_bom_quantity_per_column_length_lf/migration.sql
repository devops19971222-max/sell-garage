-- AlterTable
ALTER TABLE "MaterialBomLine" ADD COLUMN IF NOT EXISTS "quantityPerColumn" DOUBLE PRECISION NOT NULL DEFAULT 1;
ALTER TABLE "MaterialBomLine" ADD COLUMN IF NOT EXISTS "lengthLf" DOUBLE PRECISION NOT NULL DEFAULT 1;

UPDATE "MaterialBomLine"
SET "quantityPerColumn" = "countMultiplier"
WHERE "countMultiplier" IS NOT NULL;

ALTER TABLE "MaterialBomLine" DROP COLUMN IF EXISTS "quantityField";
ALTER TABLE "MaterialBomLine" DROP COLUMN IF EXISTS "countMultiplier";
ALTER TABLE "MaterialBomLine" DROP COLUMN IF EXISTS "lengthField";
