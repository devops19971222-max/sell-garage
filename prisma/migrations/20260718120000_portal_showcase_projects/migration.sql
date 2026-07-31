-- CreateTable
CREATE TABLE "PortalShowcaseProject" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "productLine" TEXT NOT NULL,
    "structureType" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "stats" JSONB NOT NULL,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PortalShowcaseProject_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PortalShowcaseProject_slug_key" ON "PortalShowcaseProject"("slug");

-- CreateIndex
CREATE INDEX "PortalShowcaseProject_sortOrder_idx" ON "PortalShowcaseProject"("sortOrder");

-- CreateIndex
CREATE INDEX "PortalShowcaseProject_published_featured_idx" ON "PortalShowcaseProject"("published", "featured");
