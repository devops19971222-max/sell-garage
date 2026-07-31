-- Add fabrication charge percent to material config (default 30%)
ALTER TABLE "MaterialConfig" ADD COLUMN IF NOT EXISTS "fabricationChargePercent" DOUBLE PRECISION NOT NULL DEFAULT 0.3;
