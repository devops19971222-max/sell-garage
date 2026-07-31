import * as XLSX from "xlsx";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { defaultFootingConfig, parseFootingPriceTable } from "./lib/footing-price-table.mjs";
import { parseLaborRowsInBlock } from "./lib/labor-time-drivers.mjs";
import { resolveEquipmentTimingRow } from "./lib/equipment-timing-drivers.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const docDir = join(__dirname, "../doc");
const v3Path = join(docDir, "Full_BOM_v3.xlsx");
const footingsPricePath = join(docDir, "Footings.xlsx");

const MATERIAL_COMPONENTS = new Set([
  "Column",
  "Beam",
  "Purlin",
  "SPurlin",
  "SPurlin ",
  "Plates",
  "PlateFasteners",
  "PurlinFasteners",
  "SpurlinFasteners",
  "SupportTube",
  "ConnectionArm",
  "ConnectionFastener",
  "Arm",
  "Yolk",
  "MainColumn",
  "ArmFastener",
]);

const FOOTING_BLOCKS = [
  { col: 16, footingType: "Inserted Column" },
  { col: 22, footingType: "Anchor Bolts" },
  { col: 28, footingType: "Spread Footing" },
  { col: 34, footingType: "Helix Pile" },
];

const FOOTING_SECTION_HEADERS = new Set(["Footing", "Variables", "Quantity (in Number)"]);

function isFootingSectionHeader(text) {
  return FOOTING_SECTION_HEADERS.has(String(text ?? "").trim());
}

const PRICE_BLOCK_COLS = [0, 8, 16];

function readJsonIfExists(path) {
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8"));
}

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
  if (text === "Anchor Bolts") return "AnchorBolts";
  if (text === "Helix Pile") return "HelixPile";
  return text;
}

function normalizeComponent(value) {
  const text = String(value ?? "").trim();
  const map = {
    SPurlin: "Spurlin",
    Plates: "Plate",
    PlateFasteners: "PlateFastener",
    PurlinFasteners: "PurlingFastener",
    SpurlinFasteners: "SpurlinFastener",
  };
  return map[text] ?? text;
}

function materialKeyForComponent(component) {
  const map = {
    Plate: "Plates",
    PlateFastener: "PlateFasteners",
    PurlingFastener: "PurlinFasteners",
    Spurlin: "SPurlin",
    SpurlinFastener: "SpurlinFasteners",
  };
  return map[component] ?? component;
}

function footingMaterialKey(label) {
  const map = {
    AnchorBolts: "AnchorBolt",
    BasePlate: "FootingPlate",
    HelixPile: "HelixPile",
    Plate: "FootingPlate",
    ColumnHeight: "Column",
    RebarCageHeight: "ReBarCage",
    RebarCage: "ReBarCage",
    ConcreteVolume: "Concrete",
    Concrete: "Concrete",
    SpreadFootingDeepth: "SpreadFooting",
    "Spread Footing": "SpreadFooting",
    OneTimeDelivery: "ConcreteDelivery",
    ExtraCharge: "ConcreteService",
  };
  return map[String(label ?? "").trim()] ?? String(label ?? "").trim();
}

function footingVariableComponentName(label) {
  return String(label ?? "").trim();
}

function footingQtyComponentName(label) {
  return String(label ?? "").trim();
}

function driverFromLabel(text) {
  const normalized = String(text ?? "").trim().toLowerCase();
  if (normalized.includes("coumn") && normalized.includes("- 1")) return "purlinBay";
  if (normalized.includes("columns - 1")) return "purlinBay";
  if (normalized === "per purlin") return "purlin";
  if (normalized === "per spurlin") return "sPurlin";
  if (normalized === "per plate") return "column";
  if (normalized === "per column" || normalized === "percolumn") return "column";
  return "column";
}

function defaultQuantityDriverForComponent(component, driverLabel) {
  const fromLabel = driverFromLabel(driverLabel);
  if (fromLabel !== "column") return fromLabel;
  switch (component) {
    case "Purlin":
    case "Spurlin":
      return "purlinBay";
    case "PurlingFastener":
      return "purlin";
    case "SpurlinFastener":
      return "sPurlin";
    default:
      return "column";
  }
}

function quantityPerUnitForComponent(component, qtyFromSheet) {
  if (component === "PurlingFastener" || component === "SpurlinFastener") {
    return qtyFromSheet ?? 4;
  }
  return qtyFromSheet;
}

function lengthLfForComponent(component, blockLengths) {
  switch (component) {
    case "Column":
    case "MainColumn":
      return blockLengths.column ?? 14;
    case "Beam":
    case "ConnectionArm":
    case "Arm":
      return blockLengths.beam ?? 18;
    case "Purlin":
      return blockLengths.purlin ?? 18;
    case "Spurlin":
      return blockLengths.sPurlin ?? 18;
    case "SupportTube":
      return blockLengths.supportTube ?? blockLengths.purlin ?? 18;
    default:
      return 1;
  }
}

function parseMaterialBomBlocks(rows) {
  const bomLines = [];
  let sortOrder = 0;

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    if (rows[rowIndex]?.[0] !== "Model") continue;

    const productCode = normalizeProductCode(rows[rowIndex][1]);
    const structureType = normalizeStructureType(rows[rowIndex][4]);
    if (!productCode || !structureType) continue;

    const blockLengths = {};
    let inQuantitySection = false;

    for (let scan = rowIndex + 1; scan < rows.length; scan++) {
      const scanRow = rows[scan] ?? [];
      if (scanRow[0] === "Model") break;

      const label = scanRow[0];
      const qty = num(scanRow[2]);
      const driver = scanRow[3];

      if (label === "Length (in LF)") {
        inQuantitySection = false;
        continue;
      }

      if (label === "Quantity (in Number)") {
        inQuantitySection = true;
        continue;
      }

      if (!inQuantitySection) {
        if (label === "ColumnHeight" && qty !== null) blockLengths.column = qty;
        if (label === "BeamLength" && qty !== null) blockLengths.beam = qty;
        if (label === "PurlinLength" && qty !== null) blockLengths.purlin = qty;
        if (label === "SPurlinLength" && qty !== null) blockLengths.sPurlin = qty;
        if (label === "SupportTube" && qty !== null) blockLengths.supportTube = qty;
        continue;
      }

      if (!label || !MATERIAL_COMPONENTS.has(String(label).trim())) continue;
      if (qty === null) continue;

      const component = normalizeComponent(label);
      bomLines.push({
        productCode,
        structureType,
        component,
        materialKey: materialKeyForComponent(component),
        quantityDriver: defaultQuantityDriverForComponent(component, driver),
        quantityPerColumn: quantityPerUnitForComponent(component, qty),
        lengthLf: lengthLfForComponent(component, blockLengths),
        sortOrder: sortOrder++,
      });
    }
  }

  return bomLines;
}

function parseMaterialPriceTables(rows) {
  const materialPriceTable = [];
  const seen = new Set();

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const row = rows[rowIndex] ?? [];

    for (const col of PRICE_BLOCK_COLS) {
      if (row[col] !== "ProductCode" || row[col + 4] !== "Price") continue;

      for (let scan = rowIndex + 1; scan < rows.length; scan++) {
        const scanRow = rows[scan] ?? [];
        const productCode = normalizeProductCode(scanRow[col]);
        if (!productCode) break;
        if (productCode === "ProductCode") break;

        const type = normalizeStructureType(scanRow[col + 1]);
        const material = String(scanRow[col + 2] ?? "").trim();
        const structure = String(scanRow[col + 3] ?? "").trim();
        const priceUsd = num(scanRow[col + 4]);
        const weightLf = num(scanRow[col + 5]);
        const measure = String(scanRow[col + 6] ?? "LF").trim();

        if (!type || !material || !structure || priceUsd === null) continue;

        const key = [productCode, type, material, structure].join("|");
        if (seen.has(key)) continue;
        seen.add(key);

        materialPriceTable.push({
          productCode,
          type,
          material,
          structure,
          priceUsd,
          weightLf: weightLf ?? 0,
          measure,
        });
      }
    }
  }

  return materialPriceTable;
}

function parseLaborTimeEstimates(rows) {
  const estimates = [];
  let sortOrder = 0;

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    if (rows[rowIndex]?.[0] !== "Model") continue;

    const productCode = normalizeProductCode(rows[rowIndex][1]);
    const structureType = normalizeStructureType(rows[rowIndex][4]);
    if (!productCode || !structureType) continue;

    for (let scan = rowIndex + 1; scan < rows.length; scan++) {
      const scanRow = rows[scan] ?? [];
      if (scanRow[0] === "Model") break;

      const parsed = parseLaborRowsInBlock(scanRow);
      if (!parsed || Number.isNaN(parsed.hoursPerUnit)) continue;

      estimates.push({
        productCode,
        structureType,
        itemKey: parsed.itemKey,
        hoursPerUnit: parsed.hoursPerUnit,
        sortOrder: sortOrder++,
      });
    }
  }

  return estimates;
}

function parseEquipmentTiming(rows) {
  const timingEstimates = [];
  let sortOrder = 0;

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    if (rows[rowIndex]?.[0] !== "Model") continue;

    const productCode = normalizeProductCode(rows[rowIndex][1]);
    const structureType = normalizeStructureType(rows[rowIndex][4]);
    if (!productCode || !structureType) continue;

    const seenItemKeys = new Set();

    for (let scan = rowIndex + 1; scan < rows.length; scan++) {
      const scanRow = rows[scan] ?? [];
      if (scanRow[0] === "Model") break;

      const parsed = resolveEquipmentTimingRow(scanRow);
      if (!parsed || seenItemKeys.has(parsed.itemKey)) continue;

      seenItemKeys.add(parsed.itemKey);
      timingEstimates.push({
        productCode,
        structureType,
        itemKey: parsed.itemKey,
        inputField: parsed.inputField,
        equipmentProduct: parsed.equipmentProduct,
        hoursPerUnit: parsed.hoursPerUnit,
        sortOrder: sortOrder++,
      });
    }
  }

  return timingEstimates;
}

const EQUIPMENT_PRODUCT_ALIASES = {
  "Scisor Lift": "Scissor Lift",
};

function normalizeEquipmentProductName(name) {
  const trimmed = String(name ?? "").trim();
  return EQUIPMENT_PRODUCT_ALIASES[trimmed] ?? trimmed;
}

function syncEquipmentModuleProducts(products, timingEstimates) {
  const byProduct = new Map();

  for (const row of products) {
    const product = normalizeEquipmentProductName(row.product);
    if (!product) continue;
    byProduct.set(product, {
      ...row,
      product,
      metric: row.metric ?? "day",
    });
  }

  for (const estimate of timingEstimates) {
    const product = normalizeEquipmentProductName(estimate.equipmentProduct);
    if (!product || byProduct.has(product)) continue;
    byProduct.set(product, { product, costUsd: 0, metric: "day" });
  }

  return [...byProduct.values()].sort((a, b) => a.product.localeCompare(b.product));
}

function parseFootingBlocks(rows) {
  const bomLines = [];
  const lengthLines = [];
  const laborLines = [];
  const equipmentLines = [];
  let bomSortOrder = 0;
  let lengthSortOrder = 0;
  let laborSortOrder = 0;
  let equipmentSortOrder = 0;

  const FOOTING_EQUIPMENT_PRODUCTS = new Set([
    "ExcavatorWithDrill",
    "XLExcavatorWithHelixA",
  ]);

  const FOOTING_VARIABLE_COMPONENTS = new Set([
    "ColumnHeight",
    "RebarCageHeight",
    "ConcreteVolume",
    "SpreadFootingDeepth",
    "Spread Footing",
  ]);

  const FOOTING_QUANTITY_COMPONENTS = new Set([
    "AnchorBolts",
    "BasePlate",
    "RebarCage",
    "Concrete",
    "OneTimeDelivery",
    "ExtraCharge",
    "HelixPile",
    "Plate",
  ]);

  function footingEquipmentProductName(text) {
    const trimmed = String(text ?? "").trim();
    if (trimmed === "ExcavatorWithDrillHours") return "ExcavatorWithDrill";
    return trimmed;
  }

  function normalizeQuantityDriver(label) {
    const key = String(label ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "");
    if (key === "perworkingday") return "perWorkingDay";
    if (key === "hourspercolumn") return "hoursPerColumn";
    return "perColumn";
  }

  function normalizeValueDriver(label) {
    const key = String(label ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "");
    if (key === "sqftpercolumn") return "sqftPerColumn";
    if (key === "hourspercolumn") return "hoursPerColumn";
    return "lfPerColumn";
  }

  function inputTargetForComponent(_component) {
    return "material";
  }

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    if (rows[rowIndex]?.[0] !== "Model") continue;

    const productCode = normalizeProductCode(rows[rowIndex][1]);
    const structureType = normalizeStructureType(rows[rowIndex][4]);
    if (!productCode || !structureType) continue;

    for (const block of FOOTING_BLOCKS) {
      const footingType = normalizeFootingType(block.footingType);
      let inQuantitySection = false;

      for (let scan = rowIndex + 1; scan < rows.length; scan++) {
        const scanRow = rows[scan] ?? [];
        if (scanRow[0] === "Model") break;

        const label = scanRow[block.col];
        const value = num(scanRow[block.col + 2]);
        const driverLabel = scanRow[block.col + 3];

        if (!label) continue;

        const text = String(label).trim();

        if (isFootingSectionHeader(text)) {
          if (text === "Quantity (in Number)") inQuantitySection = true;
          continue;
        }

        if (value === null) continue;

        if (!inQuantitySection) {
          const rawComponent = footingVariableComponentName(text);
          const equipmentProduct = footingEquipmentProductName(rawComponent);
          if (FOOTING_EQUIPMENT_PRODUCTS.has(equipmentProduct)) {
            equipmentLines.push({
              footingType,
              productCode,
              structureType,
              hoursPerColumn: value,
              valueDriver: "hoursPerColumn",
              equipmentProduct,
              sortOrder: equipmentSortOrder++,
            });
            continue;
          }

          const component = rawComponent;
          if (component === "FieldLabor") {
            laborLines.push({
              footingType,
              productCode,
              structureType,
              hoursPerColumn: value,
              valueDriver: "hoursPerColumn",
              laborRole: "Field Worker",
              sortOrder: laborSortOrder++,
            });
            continue;
          }
          if (!FOOTING_VARIABLE_COMPONENTS.has(component)) continue;
          lengthLines.push({
            footingType,
            productCode,
            structureType,
            component,
            materialKey: footingMaterialKey(text),
            valueDriver: normalizeValueDriver(driverLabel),
            inputTarget: inputTargetForComponent(component),
            lengthLf: value,
            sortOrder: lengthSortOrder++,
          });
          continue;
        }

        const component = footingQtyComponentName(text);
        if (!FOOTING_QUANTITY_COMPONENTS.has(component)) continue;
        bomLines.push({
          footingType,
          productCode,
          structureType,
          component,
          materialKey: footingMaterialKey(text),
          quantityDriver: normalizeQuantityDriver(driverLabel),
          quantityPerColumn: value,
          lengthLf: 1,
          sortOrder: bomSortOrder++,
        });
      }
    }
  }

  return { bomLines, lengthLines, laborLines, equipmentLines };
}

if (!existsSync(v3Path)) {
  console.error("Missing doc/Full_BOM_v3.xlsx");
  process.exit(1);
}

const wb = XLSX.read(readFileSync(v3Path), { type: "buffer" });
const fullBomRows = XLSX.utils.sheet_to_json(wb.Sheets["Full_BOM"], { header: 1, defval: null });
const legacyPriceRows = wb.SheetNames.includes("Full BOM")
  ? XLSX.utils.sheet_to_json(wb.Sheets["Full BOM"], { header: 1, defval: null })
  : null;

const materialBomLines = parseMaterialBomBlocks(fullBomRows);
const materialPriceTable = legacyPriceRows ? parseMaterialPriceTables(legacyPriceRows) : [];
const laborTimeEstimates = parseLaborTimeEstimates(fullBomRows);
const equipmentTimingEstimates = parseEquipmentTiming(fullBomRows);
const {
  bomLines: footingBomLines,
  lengthLines: footingLengthLines,
  laborLines: footingLaborLines,
  equipmentLines: footingEquipmentLines,
} = parseFootingBlocks(fullBomRows);

const existingLabor = readJsonIfExists(join(docDir, "labor-module-extracted.json"));
const existingEquipment = readJsonIfExists(join(docDir, "equipment-module-extracted.json"));
const existingFootings = readJsonIfExists(join(docDir, "footings-module-extracted.json"));

const laborModule = {
  constraints: existingLabor?.constraints ?? {
    minWorkers: 2,
    maxWorkers: 8,
    workingHoursPerDay: 8,
    supervisorHoursPerDay: 3,
    pmHoursPerDay: 1,
    maxDaysPerJob: 4,
    supervisorPerDiemUsd: 250,
    supervisorPrevailingWageUsd: 5,
  },
  timeEstimates: laborTimeEstimates.length > 0 ? laborTimeEstimates : existingLabor?.timeEstimates ?? [],
  laborRoles: existingLabor?.laborRoles ?? [],
};

const equipmentModule = {
  inputs: existingEquipment?.inputs ?? {},
  equipmentProducts: syncEquipmentModuleProducts(
    existingEquipment?.equipmentProducts ?? [],
    [
      ...(equipmentTimingEstimates.length > 0
        ? equipmentTimingEstimates
        : existingEquipment?.timingEstimates ?? []),
      ...footingEquipmentLines.map((line) => ({ equipmentProduct: line.equipmentProduct })),
    ],
  ),
  timingEstimates:
    equipmentTimingEstimates.length > 0
      ? equipmentTimingEstimates
      : existingEquipment?.timingEstimates ?? [],
  constraints: existingEquipment?.constraints ?? {
    maxDaysPerJob: 3,
    totalExcavators: 1,
    maxExcavators: 8,
    totalScissorLifts: 1,
    maxScissorLifts: 8,
    helixHoursPerDay: 7,
    totalHelixExcavators: 1,
    maxHelixExcavators: 8,
    excavatorWorkingHoursPerDay: 6,
    scissorWorkingHoursPerDay: 6,
    hoursPerHolePerColumn: 0.5,
  },
};

let footingPriceTable = existingFootings?.footingPriceTable ?? [];
if (existsSync(footingsPricePath)) {
  const footingsWb = XLSX.read(readFileSync(footingsPricePath), { type: "buffer" });
  const footingsRows = XLSX.utils.sheet_to_json(footingsWb.Sheets.Footings, { header: 1, defval: null });
  footingPriceTable = parseFootingPriceTable(footingsRows);
}

const footingsModule = {
  config: existingFootings?.config ?? defaultFootingConfig,
  footingPriceTable,
  bomLines: footingBomLines,
  lengthLines: footingLengthLines,
  laborLines: footingLaborLines,
  equipmentLines: footingEquipmentLines,
};

writeFileSync(join(docDir, "material-module-extracted.json"), JSON.stringify({ materialPriceTable, bomLines: materialBomLines }, null, 2));
writeFileSync(join(docDir, "labor-module-extracted.json"), JSON.stringify(laborModule, null, 2));
writeFileSync(join(docDir, "equipment-module-extracted.json"), JSON.stringify(equipmentModule, null, 2));
writeFileSync(join(docDir, "footings-module-extracted.json"), JSON.stringify(footingsModule, null, 2));

console.log("Extracted from doc/Full_BOM_v3.xlsx");
console.log({
  materialPrices: materialPriceTable.length,
  materialBomLines: materialBomLines.length,
  laborTimeEstimates: laborModule.timeEstimates.length,
  equipmentTimingEstimates: equipmentModule.timingEstimates.length,
  footingBomLines: footingBomLines.length,
  footingLengthLines: footingLengthLines.length,
  footingLaborLines: footingLaborLines.length,
  footingEquipmentLines: footingEquipmentLines.length,
  footingPrices: footingPriceTable.length,
});
