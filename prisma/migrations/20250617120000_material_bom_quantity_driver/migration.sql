-- Material BOM quantity drivers (per column / per purlin bay / per purlin / per S purlin)
ALTER TABLE "MaterialBomLine" ADD COLUMN IF NOT EXISTS "quantityDriver" TEXT NOT NULL DEFAULT 'column';

UPDATE "MaterialBomLine"
SET "quantityDriver" = 'purlinBay'
WHERE component IN ('Purlin', 'Spurlin');

UPDATE "MaterialBomLine"
SET "quantityDriver" = 'purlin'
WHERE component = 'PurlingFastener';

UPDATE "MaterialBomLine"
SET "quantityDriver" = 'sPurlin'
WHERE component = 'SpurlinFastener';

UPDATE "MaterialBomLine"
SET "quantityPerColumn" = 4
WHERE component IN ('PurlingFastener', 'SpurlinFastener');

UPDATE "MaterialConfig"
SET "fieldBoltsPerPurlin" = 4
WHERE id = 'default' AND "fieldBoltsPerPurlin" = 2;
