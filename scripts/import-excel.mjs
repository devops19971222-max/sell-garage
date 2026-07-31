import { execSync } from "child_process";
import { loadEnv, projectRoot } from "./load-env.mjs";

loadEnv();

console.log("1/4 Extracting material module…");
execSync("node scripts/extract-material-module.mjs", { cwd: projectRoot, stdio: "inherit", env: process.env });

console.log("2/4 Extracting labor module…");
execSync("node scripts/extract-labor-module.mjs", { cwd: projectRoot, stdio: "inherit", env: process.env });

console.log("3/4 Extracting equipment module…");
execSync("node scripts/extract-equipment-module.mjs", { cwd: projectRoot, stdio: "inherit", env: process.env });

console.log("4/4 Seeding PostgreSQL…");
execSync("npx prisma db seed", { cwd: projectRoot, stdio: "inherit", env: process.env });

console.log("Import complete.");
