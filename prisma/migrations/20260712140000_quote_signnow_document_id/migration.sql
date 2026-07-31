-- AlterTable
ALTER TABLE "Quote" ADD COLUMN IF NOT EXISTS "signNowDocumentId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Quote_signNowDocumentId_key" ON "Quote"("signNowDocumentId");
