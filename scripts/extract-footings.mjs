import * as XLSX from "xlsx";
import { readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const filePath = join(__dirname, "../doc/Footings.xlsx");
const wb = XLSX.read(readFileSync(filePath), { type: "buffer" });
const rows = XLSX.utils.sheet_to_json(wb.Sheets["Footings"], { header: 1, defval: null });

const BOM_BLOCK_COLS = [6, 22, 37];
const VALUE_OFFSET = 3;
const BLOCK_PRODUCT_BY_COL = {
  6: "Vetro",
  22: "Luise",
  37: "Carson",
};

const QTY_COMPONENTS = new Set([
  "AnchorBolts",
  "FootingPlate",
  "HelixColumns",
]);

const LENGTH_DRIVERS = new Set([
  "ColumnLength",
  "ReBarCage",
  "Concrete",
  "SpreadFootingDeepth",
  "Spread Footing",
]);

const CATALOG_PRICE_LABELS = new Set([
  "Concrete",
  "AnchorBolt",
  "HelixPile",
  "OneTimeDelivery",
  "ExtraCharge",
]);

const MATERIAL_KEY_MAP = {
  AnchorBolts: "AnchorBolt",
  FootingPlate: "FootingPlate",
  HelixColumns: "HelixPile",
  ColumnLength: "Column",
  "Spread Footing": "SpreadFooting",
  OneTimeDelivery: "ConcreteDelivery",
  ExtraCharge: "ConcreteService",
};

function num(value) {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(String(value).replace(/[$,\s]/g, ""));
  return Number.isNaN(parsed) ? null : parsed;
}

function normalizeStructureType(value) {
  const text = String(value ?? "").trim();
  if (!text) return text;
  const lower = text.toLowerCase();
  if (lower === "full-cantilever") return "Full-cantilever";
  if (lower === "semi-cantilever") return "Semi-cantilever";
  if (lower === "t-span") return "T-span";
  return text;
}

function normalizeProductCode(value) {
  return String(value ?? "").trim();
}

function normalizeFootingType(value) {
  const text = String(value ?? "").trim();
  if (text === "Inserted Column") return "Inserted";
  return text;
}

function materialKeyFor(label) {
  const trimmed = String(label ?? "").trim();
  return MATERIAL_KEY_MAP[trimmed] ?? trimmed;
}

function isStopLabel(label) {
  if (!label) return false;
  const text = String(label).trim();
  return (
    text === "BOM" ||
    text === "ProductCode" ||
    text === "Material Database" ||
    text === "Service Database" ||
    text === "Please select your footing type"
  );
}

function parseBomBlocks(sheetRows) {
  const bomLines = [];
  const lengthLines = [];
  let sortOrder = 0;
  let lengthSortOrder = 0;

  for (let rowIndex = 0; rowIndex < sheetRows.length; rowIndex++) {
    const row = sheetRows[rowIndex] ?? [];

    for (const col of BOM_BLOCK_COLS) {
      if (row[col] !== "BOM") continue;

      const footingType = normalizeFootingType(row[col + 1]);
      const productCode = normalizeProductCode(row[col + VALUE_OFFSET]);
      const structureType = normalizeStructureType(row[col + VALUE_OFFSET + 1]);
      if (!footingType || !productCode || !structureType) continue;

      let inQtySection = false;

      for (let scan = rowIndex + 1; scan < sheetRows.length; scan++) {
        const scanRow = sheetRows[scan] ?? [];
        const label = scanRow[col];

        if (isStopLabel(label)) break;
        if (scanRow[col] === "BOM" && scan > rowIndex + 1) break;

        const value = num(scanRow[col + VALUE_OFFSET]);

        if (label === "QuantityPerColumn (in Number)") {
          inQtySection = true;
          continue;
        }

        if (!label) continue;

        const text = String(label).trim();

        if (!inQtySection) {
          if (LENGTH_DRIVERS.has(text) && value !== null) {
            lengthLines.push({
              footingType,
              productCode,
              structureType,
              component: text,
              materialKey: materialKeyFor(text),
              lengthLf: value,
              sortOrder: lengthSortOrder++,
            });
          }
          continue;
        }

        if (!QTY_COMPONENTS.has(text) || value === null) continue;

        bomLines.push({
          footingType,
          productCode,
          structureType,
          component: text,
          materialKey: materialKeyFor(text),
          quantityPerColumn: value,
          lengthLf: 1,
          sortOrder: sortOrder++,
        });
      }
    }
  }

  return { bomLines, lengthLines };
}

function isPriceTableStopLabel(label) {
  if (!label) return false;
  const text = String(label).trim();
  return text === "BOM" || text === "Material Database" || text === "Please select your footing type";
}

function isCatalogPriceLabel(label) {
  const text = String(label ?? "").trim();
  return (
    CATALOG_PRICE_LABELS.has(text) || text === "OneTimeDelivery" || text === "ExtraCharge"
  );
}

function structureTypesInPriceTable(sheetRows, col, startRow, endRow) {
  const types = new Set();

  for (let scan = startRow; scan < endRow; scan++) {
    const scanRow = sheetRows[scan] ?? [];
    const label = String(scanRow[col] ?? "").trim();
    if (!label || isCatalogPriceLabel(label) || label === "Service Database") continue;

    const structureType = normalizeStructureType(scanRow[col + 1]);
    if (structureType) types.add(structureType);
  }

  return [...types];
}

function parsePriceTables(sheetRows) {
  const prices = [];
  const seen = new Set();

  function pushPrice(row) {
    const key = [
      row.footingType,
      row.productCode,
      row.structureType,
      row.material,
      row.structure,
    ].join("|");
    if (seen.has(key)) return;
    seen.add(key);
    prices.push(row);
  }

  function pushCatalogPricesFromRow(scanRow, col, structureTypes) {
    const label = String(scanRow[col] ?? "").trim();
    if (!isCatalogPriceLabel(label)) return false;

    const material = materialKeyFor(label);
    const structure = String(scanRow[col + 3] ?? "").trim();
    const priceUsd = num(scanRow[col + 4]);
    const weightLf = num(scanRow[col + 5]);
    const measure = String(scanRow[col + 6] ?? "QTY").trim();
    if (!structure || priceUsd === null) return true;

    const blockProduct = BLOCK_PRODUCT_BY_COL[col];
    const scopedStructureTypes = structureTypes.length > 0 ? structureTypes : ["*"];

    for (const structureType of scopedStructureTypes) {
      pushPrice({
        footingType: "*",
        productCode: blockProduct,
        structureType,
        material,
        structure,
        priceUsd,
        weightLf: weightLf ?? 0,
        measure: measure || "QTY",
      });
    }

    return true;
  }

  for (let rowIndex = 0; rowIndex < sheetRows.length; rowIndex++) {
    const row = sheetRows[rowIndex] ?? [];

    for (const col of BOM_BLOCK_COLS) {
      if (row[col] !== "ProductCode" || row[col + 4] !== "Price") continue;

      let tableEnd = sheetRows.length;
      for (let scan = rowIndex + 1; scan < sheetRows.length; scan++) {
        const scanRow = sheetRows[scan] ?? [];
        const label = String(scanRow[col] ?? "").trim();
        if (label === "BOM" || label === "Material Database" || label === "ProductCode") {
          tableEnd = scan;
          break;
        }
      }

      const structureTypes = structureTypesInPriceTable(sheetRows, col, rowIndex + 1, tableEnd);

      for (let scan = rowIndex + 1; scan < tableEnd; scan++) {
        const scanRow = sheetRows[scan] ?? [];
        const label = String(scanRow[col] ?? "").trim();

        if (label === "Service Database") continue;

        if (pushCatalogPricesFromRow(scanRow, col, structureTypes)) continue;

        const productCode = normalizeProductCode(scanRow[col]);
        if (!productCode || isCatalogPriceLabel(productCode)) continue;

        const structureType = normalizeStructureType(scanRow[col + 1]);
        const material = String(scanRow[col + 2] ?? "").trim();
        const structure = String(scanRow[col + 3] ?? "").trim();
        const priceUsd = num(scanRow[col + 4]);
        const weightLf = num(scanRow[col + 5]);
        const measure = String(scanRow[col + 6] ?? "LF").trim();

        if (!structureType || !material || !structure || priceUsd === null) continue;
        if (material === "Column") continue;

        const blockProduct = BLOCK_PRODUCT_BY_COL[col] ?? productCode;

        pushPrice({
          footingType: "*",
          productCode: blockProduct,
          structureType,
          material,
          structure,
          priceUsd,
          weightLf: weightLf ?? 0,
          measure,
        });
      }
    }
  }

  pushPrice({
    footingType: "*",
    productCode: "*",
    structureType: "*",
    material: "SpreadFooting",
    structure: "SPREAD",
    priceUsd: 100,
    weightLf: 0,
    measure: "LF",
  });

  return prices;
}

const { bomLines, lengthLines } = parseBomBlocks(rows);
const footingPriceTable = parsePriceTables(rows);

const extracted = {
  footingPriceTable,
  bomLines,
  lengthLines,
  config: {
    spreadFootingCostPerLf: 100,
    defaultSpreadFootingDepth: 5,
  },
};

const outPath = join(__dirname, "../doc/footings-module-extracted.json");
writeFileSync(outPath, JSON.stringify(extracted, null, 2));

console.log("Wrote", outPath);
console.log({
  source: "doc/Footings.xlsx",
  prices: footingPriceTable.length,
  bomLines: bomLines.length,
  lengthLines: lengthLines.length,
  footingTypes: [...new Set(bomLines.map((line) => line.footingType))],
});
