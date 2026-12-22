import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const SHA = /^[a-f0-9]{40}$/;

export function normalizeReleaseSha(value) {
  const sha = String(value || "").trim().toLowerCase();
  return SHA.test(sha) ? sha : undefined;
}

export function resolveReleaseSha(env = process.env, cwd = process.cwd()) {
  for (const key of ["VERCEL_GIT_COMMIT_SHA", "DJYS_RELEASE_COMMIT", "GITHUB_SHA"]) {
    const sha = normalizeReleaseSha(env[key]);
    if (sha) return sha;
  }

  try {
    const gitSha = normalizeReleaseSha(
      execSync("git rev-parse HEAD", { cwd, stdio: ["ignore", "pipe", "ignore"] }).toString(),
    );
    if (gitSha) return gitSha;
  } catch {
    // Git metadata is unavailable in some Vercel build containers.
  }

  // Vercel CLI uploads can include a leftover local marker. Trust it only off Vercel,
  // after Git metadata and explicit env SHAs have already been tried.
  if (!env.VERCEL) {
    const marker = join(cwd, ".release-sha");
    if (existsSync(marker)) {
      return normalizeReleaseSha(readFileSync(marker, "utf8"));
    }
  }

  return undefined;
}
