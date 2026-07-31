-- Global material quantity rules (component qty per component)
CREATE TABLE IF NOT EXISTS "MaterialQuantityRule" (
    "id" TEXT NOT NULL,
    "component" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "perComponent" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaterialQuantityRule_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "MaterialQuantityRule_component_key" ON "MaterialQuantityRule"("component");
