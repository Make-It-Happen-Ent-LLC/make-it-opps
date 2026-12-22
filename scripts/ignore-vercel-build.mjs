// Vercel Ignored Build Step: 0 skips deployment build, 1 continues.
// Compare against the actual last successful branch deployment; fail open for
// deployment (never skip) for first builds, manual redeploys, missing history,
// malformed SHA, Git errors, or anything other than a known documentation path.
import { execFileSync } from "node:child_process";
const base = process.env.VERCEL_GIT_PREVIOUS_SHA;
const head = process.env.VERCEL_GIT_COMMIT_SHA;
const sha = /^[a-f0-9]{40}$/;
if (!sha.test(base ?? "") || !sha.test(head ?? "") || base === head) process.exit(1);
try {
  const actual = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  if (actual !== head) process.exit(1);
  execFileSync("git", ["merge-base", "--is-ancestor", base, head], { stdio: "ignore" });
  const changed = execFileSync("git", ["diff", "--name-only", "-z", "--no-renames", base, head, "--"], { encoding: "utf8" }).split("\0").filter(Boolean);
  const onlyDocs = changed.length > 0 && changed.every(path => path === "README.md" || /^docs\/.+\.md$/.test(path));
  console.log(onlyDocs ? "Documentation-only changes: skipping build." : "Runtime/configuration change: building.");
  process.exit(onlyDocs ? 0 : 1);
} catch {
  process.exit(1);
}
