-- Equipment module tables
CREATE TABLE IF NOT EXISTS "EquipmentTimingEstimate" (
    "id" TEXT NOT NULL,
    "itemKey" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "inputField" TEXT NOT NULL,
    "equipmentProduct" TEXT NOT NULL,
    "hoursPerUnit" DOUBLE PRECISION NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EquipmentTimingEstimate_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "EquipmentConfig" (
    "id" TEXT NOT NULL,
    "totalExcavators" INTEGER NOT NULL DEFAULT 1,
    "totalScissorLifts" INTEGER NOT NULL DEFAULT 1,
    "helixHoursPerDay" DOUBLE PRECISION NOT NULL DEFAULT 7,
    "totalHelixExcavators" INTEGER NOT NULL DEFAULT 1,
    "excavatorWorkingHoursPerDay" DOUBLE PRECISION NOT NULL DEFAULT 6,
    "scissorWorkingHoursPerDay" DOUBLE PRECISION NOT NULL DEFAULT 6,
    "hoursPerHolePerColumn" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EquipmentConfig_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "EquipmentTimingEstimate_itemKey_key" ON "EquipmentTimingEstimate"("itemKey");
