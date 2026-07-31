import * as XLSX from "xlsx";
import { readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const filePath = join(__dirname, "../doc/NextSpan QuotingEngine.xlsx");
const wb = XLSX.read(readFileSync(filePath), { type: "buffer", cellFormula: true, cellNF: true, cellStyles: false });

const analysis = {
  sheetNames: wb.SheetNames,
  sheets: {},
  definedNames: wb.Workbook?.Names?.map((n) => ({ name: n.Name, ref: n.Ref })) ?? [],
};

for (const name of wb.SheetNames) {
  const ws = wb.Sheets[name];
  const range = XLSX.utils.decode_range(ws["!ref"] ?? "A1:A1");
  const rows = [];
  let formulaCount = 0;
  let valueCount = 0;
  const headers = [];
  const sampleDataRows = [];

  for (let r = range.s.r; r <= Math.min(range.e.r, range.s.r + 80); r++) {
    const row = [];
    let hasContent = false;
    for (let c = range.s.c; c <= Math.min(range.e.c, range.s.c + 30); c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      const cell = ws[addr];
      if (!cell) {
        row.push(null);
        continue;
      }
      hasContent = true;
      if (cell.f) {
        formulaCount++;
        row.push({ t: "f", v: cell.v, f: cell.f });
      } else {
        valueCount++;
        row.push(cell.v ?? null);
      }
    }
    if (hasContent) {
      rows.push(row);
      if (r === range.s.r) {
        headers.push(...row.map((x) => (typeof x === "object" && x?.f ? `[formula]${x.v}` : x)));
      } else if (sampleDataRows.length < 25) {
        sampleDataRows.push(
          row.map((x) => {
            if (x === null) return null;
            if (typeof x === "object" && x.f) return `=${x.f}`;
            return x;
          }),
        );
      }
    }
  }

  // Full sheet as JSON for smaller sheets
  const json = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null, raw: false });
  const compactJson = json.slice(0, 100);

  analysis.sheets[name] = {
    range: ws["!ref"],
    rowCount: range.e.r - range.s.r + 1,
    colCount: range.e.c - range.s.c + 1,
    formulaCountInSample: formulaCount,
    valueCountInSample: valueCount,
    firstRow: headers.length ? headers : (compactJson[0] ?? []),
    sampleRows: sampleDataRows.slice(0, 20),
    allRowsPreview: compactJson.slice(0, 60),
  };
}

writeFileSync(join(__dirname, "../doc/excel-analysis.json"), JSON.stringify(analysis, null, 2));
console.log("Sheets:", wb.SheetNames.join(", "));
for (const name of wb.SheetNames) {
  const s = analysis.sheets[name];
  console.log(`\n=== ${name} ===`);
  console.log(`Range: ${s.range}, ~${s.rowCount}x${s.colCount}`);
  console.log("First row:", JSON.stringify(s.firstRow?.slice(0, 15)));
}
