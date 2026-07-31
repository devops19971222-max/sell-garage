import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const STATE_NAME_TO_CODE = {
  Alabama: "AL",
  Alaska: "AK",
  Arizona: "AZ",
  Arkansas: "AR",
  California: "CA",
  Colorado: "CO",
  Connecticut: "CT",
  Delaware: "DE",
  Florida: "FL",
  Georgia: "GA",
  Hawaii: "HI",
  Idaho: "ID",
  Illinois: "IL",
  Indiana: "IN",
  Iowa: "IA",
  Kansas: "KS",
  Kentucky: "KY",
  Louisiana: "LA",
  Maine: "ME",
  Maryland: "MD",
  Massachusetts: "MA",
  Michigan: "MI",
  Minnesota: "MN",
  Mississippi: "MS",
  Missouri: "MO",
  Montana: "MT",
  Nebraska: "NE",
  Nevada: "NV",
  "New Hampshire": "NH",
  "New Jersey": "NJ",
  "New Mexico": "NM",
  "New York": "NY",
  "North Carolina": "NC",
  "North Dakota": "ND",
  Ohio: "OH",
  Oklahoma: "OK",
  Oregon: "OR",
  Pennsylvania: "PA",
  "Rhode Island": "RI",
  "South Carolina": "SC",
  "South Dakota": "SD",
  Tennessee: "TN",
  Texas: "TX",
  Utah: "UT",
  Vermont: "VT",
  Virginia: "VA",
  Washington: "WA",
  "West Virginia": "WV",
  Wisconsin: "WI",
  Wyoming: "WY",
};

const sourcePath =
  process.argv[2] ??
  path.join(root, "src", "data", "usa-cities-source.json");

const raw = JSON.parse(readFileSync(sourcePath, "utf8"));
const byState = {};

for (const entry of raw) {
  const code = STATE_NAME_TO_CODE[entry.state];
  if (!code) continue;
  if (!byState[code]) byState[code] = new Set();
  byState[code].add(entry.city);
}

const output = {};
for (const [code, cities] of Object.entries(byState)) {
  output[code] = [...cities].sort((a, b) => a.localeCompare(b));
}

const outPath = path.join(root, "src", "data", "us-cities-by-state.json");
writeFileSync(outPath, `${JSON.stringify(output)}\n`);
console.log(`Wrote ${outPath} (${Object.keys(output).length} states)`);
