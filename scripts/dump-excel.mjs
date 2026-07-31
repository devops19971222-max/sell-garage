import * as XLSX from "xlsx";
import { readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const filePath = join(__dirname, "../doc/NextSpan QuotingEngine.xlsx");
const wb = XLSX.read(readFileSync(filePath), { type: "buffer", cellFormula: true });

const dump = {};

for (const name of wb.SheetNames) {
  const ws = wb.Sheets[name];
  const cells = [];
  const range = XLSX.utils.decode_range(ws["!ref"] ?? "A1:A1");
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      const cell = ws[addr];
      if (!cell) continue;
      cells.push({
        addr,
        v: cell.v,
        t: cell.t,
        f: cell.f ?? null,
        w: cell.w ?? null,
      });
    }
  }
  dump[name] = cells;
}

writeFileSync(join(__dirname, "../doc/excel-cells.json"), JSON.stringify(dump, null, 2));
console.log("Wrote excel-cells.json");
