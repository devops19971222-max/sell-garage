import { existsSync, readFileSync, writeFileSync } from "fs";
import * as XLSX from "xlsx";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const xlsxPath = join(__dirname, "../doc/LABOR Module.xlsx");
const masterPath = join(__dirname, "../doc/master-data-extracted.json");
const outPath = join(__dirname, "../doc/labor-module-extracted.json");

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
  const ws = wb.Sheets.LABOR;

  extracted = {
    inputs: {
      totalColumns: num("D6", ws),
      totalBeams: num("D7", ws),
      totalPurlins: num("D8", ws),
      totalSPurlins: num("D9", ws),
    },
    timeEstimates: [
      { itemKey: "columns", hoursPerUnit: num("N10", ws) },
      { itemKey: "beams", hoursPerUnit: num("N11", ws) },
      { itemKey: "purlins", hoursPerUnit: num("N12", ws) },
      { itemKey: "s_purlins", hoursPerUnit: num("N13", ws) },
    ],
    constraints: {
      minWorkers: num("D14", ws),
      maxWorkers: num("D15", ws),
      workingHoursPerDay: num("D16", ws),
      supervisorHoursPerDay: num("D17", ws),
      pmHoursPerDay: num("D18", ws),
      maxDaysPerJob: num("D19", ws),
      supervisorPerDiemUsd: num("D42", ws),
      supervisorPrevailingWageUsd: num("D43", ws),
    },
    laborRoles: [
      { role: str("M23", ws), rateUsd: num("N23", ws), metric: str("O23", ws) },
      { role: str("M24", ws), rateUsd: num("N24", ws), metric: str("O24", ws) },
      { role: str("M25", ws), rateUsd: num("N25", ws), metric: str("O25", ws) },
      { role: str("M26", ws), rateUsd: num("N26", ws), metric: str("O26", ws) },
      { role: str("M27", ws), rateUsd: num("N27", ws), metric: str("O27", ws) },
    ],
  };
} else if (existsSync(masterPath)) {
  const master = JSON.parse(readFileSync(masterPath, "utf-8"));
  if (!master.labor) {
    console.error("master-data-extracted.json has no labor section");
    process.exit(1);
  }
  extracted = master.labor;
} else {
  console.error("Missing doc/LABOR Module.xlsx and doc/master-data-extracted.json");
  process.exit(1);
}

writeFileSync(outPath, JSON.stringify(extracted, null, 2));
console.log("Wrote", outPath);
