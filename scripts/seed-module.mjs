import { execSync } from "node:child_process";
import { loadEnv, projectRoot } from "./load-env.mjs";

loadEnv();

const moduleName = process.argv[2];
if (!moduleName) {
  console.error("Usage: node scripts/seed-module.mjs <legacy|material|labor|equipment|footings>");
  process.exit(1);
}

execSync("npx prisma db seed", {
  cwd: projectRoot,
  stdio: "inherit",
  env: { ...process.env, SEED_MODULES: moduleName },
});
