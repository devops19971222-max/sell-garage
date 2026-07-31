-- CreateEnum
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ContactInquiryMessageSender') THEN
    CREATE TYPE "ContactInquiryMessageSender" AS ENUM ('USER', 'ADMIN');
  END IF;
END $$;

-- AlterTable
ALTER TABLE "ContactInquiry" ADD COLUMN IF NOT EXISTS "userId" TEXT;
ALTER TABLE "ContactInquiry" ADD COLUMN IF NOT EXISTS "lastMessageAt" TIMESTAMP(3);
ALTER TABLE "ContactInquiry" ADD COLUMN IF NOT EXISTS "userLastReadAt" TIMESTAMP(3);
ALTER TABLE "ContactInquiry" ADD COLUMN IF NOT EXISTS "adminLastReadAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE IF NOT EXISTS "ContactInquiryMessage" (
    "id" TEXT NOT NULL,
    "inquiryId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "senderRole" "ContactInquiryMessageSender" NOT NULL,
    "senderName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactInquiryMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "ContactInquiry_userId_idx" ON "ContactInquiry"("userId");
CREATE INDEX IF NOT EXISTS "ContactInquiry_lastMessageAt_idx" ON "ContactInquiry"("lastMessageAt");
CREATE INDEX IF NOT EXISTS "ContactInquiryMessage_inquiryId_createdAt_idx" ON "ContactInquiryMessage"("inquiryId", "createdAt");

-- AddForeignKey
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ContactInquiry_userId_fkey'
  ) THEN
    ALTER TABLE "ContactInquiry"
      ADD CONSTRAINT "ContactInquiry_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ContactInquiryMessage_inquiryId_fkey'
  ) THEN
    ALTER TABLE "ContactInquiryMessage"
      ADD CONSTRAINT "ContactInquiryMessage_inquiryId_fkey"
      FOREIGN KEY ("inquiryId") REFERENCES "ContactInquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- Backfill first chat message from existing inquiry bodies
INSERT INTO "ContactInquiryMessage" ("id", "inquiryId", "body", "senderRole", "senderName", "createdAt")
SELECT
  md5(random()::text || clock_timestamp()::text || ci."id"),
  ci."id",
  ci."message",
  'USER'::"ContactInquiryMessageSender",
  ci."name",
  ci."createdAt"
FROM "ContactInquiry" ci
WHERE NOT EXISTS (
  SELECT 1 FROM "ContactInquiryMessage" m WHERE m."inquiryId" = ci."id"
);

UPDATE "ContactInquiry" ci
SET
  "lastMessageAt" = COALESCE(ci."lastMessageAt", ci."createdAt"),
  "userLastReadAt" = COALESCE(ci."userLastReadAt", ci."createdAt")
WHERE ci."lastMessageAt" IS NULL OR ci."userLastReadAt" IS NULL;
