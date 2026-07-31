-- AlterTable
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "emailVerifiedAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "emailVerificationTokenHash" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "emailVerificationExpiresAt" TIMESTAMP(3);

-- Existing accounts keep emailVerifiedAt NULL until they verify via email link.
-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "User_emailVerificationTokenHash_key"
ON "User"("emailVerificationTokenHash");
