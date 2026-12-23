import { spawn } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.join(__dirname, "backend");
const frontendDir = path.join(__dirname, "frontend");
const isWin = process.platform === "win32";

const uvicornBin = isWin
  ? path.join(backendDir, ".venv", "Scripts", "uvicorn.exe")
  : path.join(backendDir, ".venv", "bin", "uvicorn");

function isBackendRunning() {
  return new Promise((resolve) => {
    const req = http.get("http://127.0.0.1:8000/api/health", (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on("error", () => resolve(false));
    req.setTimeout(800, () => {
      req.destroy();
      resolve(false);
    });
  });
}

const alreadyUp = await isBackendRunning();

console.log("\nStarting AyuAllopia Prakrthi (Full-Stack Dev Mode)");
console.log("  Backend API : http://127.0.0.1:8000  (Docs: http://127.0.0.1:8000/docs)");
console.log("  Frontend UI : http://localhost:3000\n");

let backend = null;
if (alreadyUp) {
  console.log("[backend] Already running on http://127.0.0.1:8000 - reusing existing server.");
} else {
  backend = spawn(
    uvicornBin,
    ["main:app", "--host", "127.0.0.1", "--port", "8000", "--reload"],
    { cwd: backendDir, stdio: "inherit" }
  );
  backend.on("exit", (code) => {
    if (code && code !== 0) {
      console.error(`[backend] exited with code ${code}`);
    }
  });
}

const frontend = spawn(
  isWin ? "npm.cmd" : "npm",
  ["run", "dev"],
  { cwd: frontendDir, stdio: "inherit", shell: isWin }
);

const shutdown = () => {
  if (backend) backend.kill();
  frontend.kill();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

frontend.on("exit", (code) => {
  if (code && code !== 0) {
    console.error(`[frontend] exited with code ${code}`);
  }
});
