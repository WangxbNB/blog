import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const root = process.cwd();
const standaloneDir = path.join(root, ".next", "standalone");
const rootStaticDir = path.join(root, ".next", "static");
const standaloneStaticDir = path.join(standaloneDir, ".next", "static");
const rootPublicDir = path.join(root, "public");
const standalonePublicDir = path.join(standaloneDir, "public");
const serverEntry = path.join(standaloneDir, "server.js");
const envFile = path.join(root, ".env");

function syncDir(source, target) {
  if (!existsSync(source)) {
    return;
  }

  if (existsSync(target)) {
    rmSync(target, { recursive: true, force: true });
  }

  mkdirSync(target, { recursive: true });

  const entries = readdirSync(source, { withFileTypes: true });
  for (const entry of entries) {
    const sourcePath = path.join(source, entry.name);
    const targetPath = path.join(target, entry.name);
    const stats = lstatSync(sourcePath);

    if (stats.isDirectory()) {
      syncDir(sourcePath, targetPath);
      continue;
    }

    // Ignore symlinks to avoid platform-specific copy issues in standalone startup.
    if (stats.isSymbolicLink()) {
      continue;
    }

    copyFileSync(sourcePath, targetPath);
  }
}

function loadEnv(filePath) {
  if (!existsSync(filePath)) {
    return {};
  }

  const envText = readFileSync(filePath, "utf8");
  const result = {};

  for (const rawLine of envText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) {
      continue;
    }

    const key = match[1];
    let value = match[2] || "";

    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    result[key] = value;
  }

  return result;
}

if (!existsSync(serverEntry)) {
  console.error("[start] Missing standalone server. Run `pnpm build` first.");
  process.exit(1);
}

// Standalone output does not always include browser assets. Ensure they are present.
syncDir(rootStaticDir, standaloneStaticDir);
syncDir(rootPublicDir, standalonePublicDir);

const loadedEnv = loadEnv(envFile);
const child = spawn(process.execPath, [serverEntry], {
  stdio: "inherit",
  cwd: root,
  env: {
    ...process.env,
    ...loadedEnv,
  },
});

child.on("error", (error) => {
  console.error("[start] Failed to launch standalone server:", error);
  process.exit(1);
});

child.on("exit", (code) => {
  process.exit(code ?? 1);
});
