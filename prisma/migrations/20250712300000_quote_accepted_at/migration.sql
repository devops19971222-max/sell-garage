-- AlterTable
ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "acceptedAt" TIMESTAMP(3);

-- Backfill existing accepted quotes
UPDATE "Quote"
SET "acceptedAt" = "updatedAt"
WHERE "status" = 'ACCEPTED' AND "acceptedAt" IS NULL;
