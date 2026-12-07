import { spawnSync } from "node:child_process";
import path from "node:path";
import url from "node:url";

const args = process.argv.slice(2);

const preloadUrl = url.pathToFileURL(
  path.join(process.cwd(), "scripts", "win32-cpsync-preload.mjs")
).href;

const cliEntry = path.join(
  process.cwd(),
  "node_modules",
  "@opennextjs",
  "cloudflare",
  "dist",
  "cli",
  "index.js"
);

const nodeArgs =
  process.platform === "win32"
    ? ["--import", preloadUrl, cliEntry, ...args]
    : [cliEntry, ...args];

const result = spawnSync(process.execPath, nodeArgs, {
  stdio: "inherit",
  env: process.env,
});

process.exit(result.status ?? 1);
