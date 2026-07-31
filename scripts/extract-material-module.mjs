import * as XLSX from "xlsx";
import { readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const filePath = join(__dirname, "../doc/MATERIAL.xlsx");
const wb = XLSX.read(readFileSync(filePath), { type: "buffer" });
const ws = wb.Sheets["MATERIAL T"];
const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });

function num(value) {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(String(value).replace(/[$,\s]/g, ""));
  return Number.isNaN(parsed) ? null : parsed;
}

const constraints = {};
for (const row of rows) {
  if (row[0] && typeof row[1] === "number") {
    constraints[row[0]] = row[1];
  }
}

const materialPriceTable = [];
for (let r = 5; r < 55; r++) {
  const row = rows[r];
  if (!row?.[12] || row[16] == null) continue;
  materialPriceTable.push({
    productCode: String(row[12]).trim(),
    type: String(row[13]).trim(),
    material: String(row[14]).trim(),
    structure: String(row[15]).trim(),
    priceUsd: num(row[16]),
    measure: row[18] ? String(row[18]).trim() : "LF",
  });
}

const COMPONENT_DEFAULTS = {
  Column: {
    materialKey: "Column",
    quantityField: "total_columns",
    lengthField: "column_length",
  },
  Beam: {
    materialKey: "Beam",
    quantityField: "total_beams",
    lengthField: "beam_length",
  },
  Purlin: {
    materialKey: "Purlin",
    quantityField: "total_purlins",
    lengthField: "purlin_length",
  },
  Spurlin: {
    materialKey: "Spurlin",
    quantityField: "total_s_purlins",
    lengthField: "s_purlin_length",
  },
  Plate: {
    materialKey: "Plate",
    quantityField: "total_bolting_plates",
    lengthField: "unit_length",
  },
  PlateFastener: {
    materialKey: "PlateFastener",
    quantityField: "total_bolting_plates",
    lengthField: "unit_length",
  },
  PurlingFastener: {
    materialKey: "BeamFastener",
    quantityField: "total_beams",
    lengthField: "unit_length",
  },
  ConnectionArm: {
    materialKey: "ConnectionArm",
    quantityField: "total_beams",
    lengthField: "beam_length",
  },
  ConnectionFastener: {
    materialKey: "ConnectionFastener",
    quantityField: "total_beams",
    lengthField: "unit_length",
  },
  Arm: {
    materialKey: "Arm",
    quantityField: "total_columns",
    lengthField: "beam_length",
  },
  Yolk: {
    materialKey: "Yolk",
    quantityField: "total_columns",
    lengthField: "unit_length",
  },
  MainColumn: {
    materialKey: "MainColumn",
    quantityField: "total_columns",
    lengthField: "column_length",
  },
  ArmFastener: {
    materialKey: "ArmFastener",
    quantityField: "total_columns",
    lengthField: "unit_length",
  },
};

// Matches the BOM block in MATERIAL T (rows 76-93) and the reference spreadsheet image.
const PRODUCT_BOM_TEMPLATES = {
  Carson: [
    { component: "Column", countMultiplier: 1 },
    { component: "Beam", countMultiplier: 1 },
    { component: "Purlin", countMultiplier: 1 },
    { component: "Spurlin", countMultiplier: 1 },
    { component: "Plate", countMultiplier: 1 },
    { component: "PlateFastener", countMultiplier: 4 },
    { component: "PurlingFastener", countMultiplier: 8 },
  ],
  Vetro: [
    { component: "Column", countMultiplier: 1 },
    { component: "Beam", countMultiplier: 1 },
    { component: "Purlin", countMultiplier: 1 },
    { component: "Spurlin", countMultiplier: 1 },
    { component: "ConnectionArm", countMultiplier: 1 },
    { component: "Plate", countMultiplier: 1 },
    { component: "PlateFastener", countMultiplier: 1 },
    { component: "ConnectionFastener", countMultiplier: 1 },
    { component: "PurlingFastener", countMultiplier: 8 },
  ],
  Luise: [
    { component: "Column", countMultiplier: 1 },
    { component: "Arm", countMultiplier: 1 },
    { component: "Yolk", countMultiplier: 1 },
    { component: "MainColumn", countMultiplier: 1 },
    { component: "ArmFastener", countMultiplier: 1 },
    { component: "PurlingFastener", countMultiplier: 8 },
  ],
};

const STRUCTURE_TYPES = ["Full-cantilever", "Semi-cantilever", "T-span"];

function buildBomLine(productCode, structureType, templateLine, sortOrder) {
  const defaults = COMPONENT_DEFAULTS[templateLine.component];
  if (!defaults) {
    throw new Error(`Unknown BOM component "${templateLine.component}" for ${productCode}`);
  }

  return {
    productCode,
    structureType,
    component: templateLine.component,
    materialKey: defaults.materialKey,
    quantityField: defaults.quantityField,
    lengthField: defaults.lengthField,
    countMultiplier: templateLine.countMultiplier,
    sortOrder,
  };
}

const bomLines = [];
let sortOrder = 0;

for (const productCode of Object.keys(PRODUCT_BOM_TEMPLATES)) {
  const template = PRODUCT_BOM_TEMPLATES[productCode];
  for (const structureType of STRUCTURE_TYPES) {
    for (const line of template) {
      bomLines.push(buildBomLine(productCode, structureType, line, sortOrder++));
    }
  }
}

const extracted = {
  config: {
    columnLength: constraints.Height ?? 14,
    fullCantileverBeamLength: constraints["Full-cantileverBeamLength"] ?? 18,
    semiCantileverBeamLength: constraints["Semi-cantileverBeamLength"] ?? 22,
    tSpanBeamLength: constraints["T-spanBeamLength"] ?? 36,
    purlinLength: constraints.PurlinLength ?? 18,
    sPurlinLength: constraints.SPurlinLength ?? 18,
    tSpanPurlinsPerBeam: 8,
    cantileverPurlinsPerBeam: 4,
    fieldBoltsPerPurlin: 2,
  },
  materialPriceTable,
  bomLines,
};

const outPath = join(__dirname, "../doc/material-module-extracted.json");
writeFileSync(outPath, JSON.stringify(extracted, null, 2));
console.log("Wrote", outPath);
console.log({
  prices: materialPriceTable.length,
  bomLines: bomLines.length,
  carsonTSpan: bomLines.filter(
    (b) => b.productCode === "Carson" && b.structureType === "T-span",
  ),
  vetroTSpan: bomLines.filter((b) => b.productCode === "Vetro" && b.structureType === "T-span"),
  luiseTSpan: bomLines.filter((b) => b.productCode === "Luise" && b.structureType === "T-span"),
});
