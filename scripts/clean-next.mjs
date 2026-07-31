import { rmSync } from "node:fs";
import { execSync } from "node:child_process";

function killDevPorts() {
  if (process.platform !== "win32") return;

  for (const port of [3000, 3001]) {
    try {
      const out = execSync(
        `netstat -ano | findstr :${port}`,
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
      );
      const pids = new Set(
        out
          .split(/\r?\n/)
          .map((line) => line.trim().split(/\s+/).pop())
          .filter((pid) => pid && /^\d+$/.test(pid)),
      );

      for (const pid of pids) {
        try {
          execSync(`taskkill /PID ${pid} /F`, { stdio: "ignore" });
          console.log(`Stopped process ${pid} on port ${port}`);
        } catch {
          // ignore
        }
      }
    } catch {
      // port not in use
    }
  }
}

killDevPorts();

for (const dir of [".next", "node_modules/.cache"]) {
  try {
    rmSync(dir, { recursive: true, force: true });
    console.log(`Removed ${dir}`);
  } catch {
    // ignore
  }
}
