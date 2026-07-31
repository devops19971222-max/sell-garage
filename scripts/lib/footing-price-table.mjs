const BOM_BLOCK_COLS = [6, 22, 37];

const BLOCK_PRODUCT_BY_COL = {
  6: "Vetro",
  22: "Luise",
  37: "Carson",
};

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

function materialKeyFor(label) {
  const trimmed = String(label ?? "").trim();
  return MATERIAL_KEY_MAP[trimmed] ?? trimmed;
}

function isCatalogPriceLabel(label) {
  const text = String(label ?? "").trim();
  return CATALOG_PRICE_LABELS.has(text);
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

export function parseFootingPriceTable(sheetRows) {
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

export const defaultFootingConfig = {
  spreadFootingCostPerLf: 100,
  defaultSpreadFootingDepth: 5,
};
