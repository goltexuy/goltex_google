import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

for (const envFile of [".env.local", ".env"]) {
  try {
    process.loadEnvFile?.(path.join(__dirname, envFile));
  } catch (err) {
    if (err?.code !== "ENOENT") throw err;
  }
}

const port = String(Number(process.env.PORT) || 8080);
const hostname = process.env.K_SERVICE ? "0.0.0.0" : "127.0.0.1";
const standaloneDir = path.join(__dirname, ".next", "standalone");
const standaloneServer = path.join(standaloneDir, "server.js");

console.log(`GOLTEX.uy disponible en http://localhost:${port}`);

const child = spawn(process.execPath, [standaloneServer], {
  cwd: standaloneDir,
  stdio: "inherit",
  env: {
    ...process.env,
    PORT: port,
    HOSTNAME: hostname,
  },
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 0);
  }
});
