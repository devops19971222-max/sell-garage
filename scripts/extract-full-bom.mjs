import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { execSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, "..");

execSync("node scripts/extract-full-bom-v3.mjs", {
  cwd: projectRoot,
  stdio: "inherit",
});

console.log("Material module refreshed via Full_BOM_v3.xlsx");
