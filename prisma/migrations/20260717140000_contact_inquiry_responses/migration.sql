-- AlterTable
ALTER TABLE "ContactInquiry" ADD COLUMN "responseSubject" TEXT;
ALTER TABLE "ContactInquiry" ADD COLUMN "responseMessage" TEXT;
ALTER TABLE "ContactInquiry" ADD COLUMN "respondedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "ContactInquiry_respondedAt_idx" ON "ContactInquiry"("respondedAt");
