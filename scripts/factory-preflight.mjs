import { existsSync, readFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
export function isCanonicalOrigin(origin) {
  return /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)Make-It-Happen-Ent-LLC\/make-it-opps(?:\.git)?\/?$/i.test(origin);
}

export function runNpm(args, env = process.env) {
  if (!process.env.npm_execpath) throw new Error("Run through npm run, not a standalone Node invocation.");
  const result = spawnSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd: root, env, stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error("npm " + args.join(" ") + " failed (" + (result.status ?? result.signal) + ")");
}

export function preflight({ verify = false } = {}) {
  if (Number(process.versions.node.split(".")[0]) < 24) throw new Error("Node 24+ required; use the pinned .node-version where possible.");
  const npm = execFileSync(process.execPath, [process.env.npm_execpath, "--version"], { encoding: "utf8", cwd: root }).trim();
  if (npm !== manifest.packageManager.split("@")[1]) throw new Error("Use " + manifest.packageManager + " (current npm " + npm + ").");
  if (!isCanonicalOrigin(git("remote", "get-url", "origin"))) throw new Error("Wrong repository; clone the canonical DJ YS repo.");
  if (!existsSync(resolve(root, "package-lock.json"))) throw new Error("Missing lockfile.");
  if (verify) {
    // Next loads dotenv files on its own; a disposable clean worktree is the
    // predictable, credential-free test environment. Never print their values.
    const envFiles = [".env", ".env.local", ".env.production", ".env.production.local", ".env.test", ".env.test.local"];
    if (envFiles.some(name => existsSync(resolve(root, name)))) throw new Error("Verify in a clean checkout without application dotenv files.");
    if (!existsSync(resolve(root, "node_modules", "turbo", "package.json"))) throw new Error("Run npm run factory:bootstrap first.");
  }
  console.log("DJ YS factory: " + git("rev-parse", "HEAD") + " | " + git("branch", "--show-current") + " | Node " + process.version + " | npm " + npm);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    preflight();
    if (process.argv.includes("--bootstrap")) runNpm(["ci", "--no-audit", "--no-fund"]);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
