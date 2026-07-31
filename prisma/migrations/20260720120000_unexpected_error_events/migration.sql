-- CreateTable
CREATE TABLE "UnexpectedErrorEvent" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "stack" TEXT,
    "route" TEXT,
    "userId" TEXT,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UnexpectedErrorEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UnexpectedErrorEvent_createdAt_idx" ON "UnexpectedErrorEvent"("createdAt");

-- CreateIndex
CREATE INDEX "UnexpectedErrorEvent_source_idx" ON "UnexpectedErrorEvent"("source");

-- CreateIndex
CREATE INDEX "UnexpectedErrorEvent_userId_idx" ON "UnexpectedErrorEvent"("userId");

-- AddForeignKey
ALTER TABLE "UnexpectedErrorEvent" ADD CONSTRAINT "UnexpectedErrorEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
