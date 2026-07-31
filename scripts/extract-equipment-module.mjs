import { existsSync, readFileSync, writeFileSync } from "fs";
import * as XLSX from "xlsx";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const xlsxPath = join(__dirname, "../doc/Labor and Equipment Modules.xlsx");
const masterPath = join(__dirname, "../doc/master-data-extracted.json");
const outPath = join(__dirname, "../doc/equipment-module-extracted.json");

function num(addr, ws) {
  const value = ws[addr]?.v;
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(String(value).replace(/[$,\s]/g, ""));
  return Number.isNaN(parsed) ? null : parsed;
}

function str(addr, ws) {
  const value = ws[addr]?.v;
  return value === undefined || value === null ? "" : String(value).trim();
}

let extracted;

if (existsSync(xlsxPath)) {
  const wb = XLSX.read(readFileSync(xlsxPath), { type: "buffer" });
  const ws = wb.Sheets["EQUIPMENT RENTAL"];

  extracted = {
    inputs: {
      totalColumns: num("C33", ws),
      totalBeams: num("C34", ws),
      totalPurlins: num("C36", ws),
      totalSPurlins: num("C37", ws),
    },
    equipmentProducts: [
      { product: str("M5", ws), costUsd: num("N5", ws), metric: str("O5", ws) },
      { product: str("M6", ws), costUsd: num("N6", ws), metric: str("O6", ws) },
      { product: str("M7", ws), costUsd: num("N7", ws), metric: str("O7", ws) },
      { product: str("M8", ws), costUsd: num("N8", ws), metric: str("O8", ws) },
      { product: str("M9", ws), costUsd: num("N9", ws), metric: str("O9", ws) },
      { product: str("M10", ws), costUsd: num("N10", ws), metric: str("O10", ws) },
    ],
    timingEstimates: [
      {
        itemKey: "columns_excavator",
        inputField: "totalColumns",
        equipmentProduct: str("N15", ws),
        hoursPerUnit: num("O15", ws),
      },
      {
        itemKey: "beams_excavator",
        inputField: "totalBeams",
        equipmentProduct: str("N16", ws),
        hoursPerUnit: num("O16", ws),
      },
      {
        itemKey: "beams_scissor",
        inputField: "totalBeams",
        equipmentProduct: str("N17", ws),
        hoursPerUnit: num("O17", ws),
      },
      {
        itemKey: "purlins_scissor",
        inputField: "totalPurlins",
        equipmentProduct: str("N18", ws),
        hoursPerUnit: num("O18", ws),
      },
      {
        itemKey: "s_purlins_scissor",
        inputField: "totalSPurlins",
        equipmentProduct: str("N19", ws),
        hoursPerUnit: num("O19", ws),
      },
    ],
    constraints: {
      maxDaysPerJob: 3,
      totalExcavators: num("C42", ws),
      maxExcavators: 8,
      totalScissorLifts: num("C43", ws),
      maxScissorLifts: 8,
      helixHoursPerDay: num("C44", ws),
      totalHelixExcavators: num("C45", ws),
      maxHelixExcavators: 8,
      excavatorWorkingHoursPerDay: num("C55", ws),
      scissorWorkingHoursPerDay: num("C73", ws),
      hoursPerHolePerColumn: num("C92", ws),
    },
  };
} else if (existsSync(masterPath)) {
  const master = JSON.parse(readFileSync(masterPath, "utf-8"));
  if (!master.equipment) {
    console.error("master-data-extracted.json has no equipment section");
    process.exit(1);
  }
  extracted = master.equipment;
} else {
  console.error(
    "Missing doc/Labor and Equipment Modules.xlsx and doc/master-data-extracted.json",
  );
  process.exit(1);
}

writeFileSync(outPath, JSON.stringify(extracted, null, 2));
console.log("Wrote", outPath);
