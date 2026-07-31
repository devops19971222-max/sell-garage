-- AlterTable
ALTER TABLE "Quote" ADD COLUMN "footingType" TEXT NOT NULL DEFAULT 'Inserted';
ALTER TABLE "Quote" ADD COLUMN "spreadFootingDepth" DOUBLE PRECISION;
