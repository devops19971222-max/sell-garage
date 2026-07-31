-- CreateTable
CREATE TABLE "PortalLoginEvent" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "email" TEXT NOT NULL,
    "success" BOOLEAN NOT NULL,
    "reason" TEXT,
    "ip" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PortalLoginEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PortalLoginEvent_createdAt_idx" ON "PortalLoginEvent"("createdAt");

-- CreateIndex
CREATE INDEX "PortalLoginEvent_userId_idx" ON "PortalLoginEvent"("userId");

-- CreateIndex
CREATE INDEX "PortalLoginEvent_email_idx" ON "PortalLoginEvent"("email");

-- AddForeignKey
ALTER TABLE "PortalLoginEvent" ADD CONSTRAINT "PortalLoginEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
