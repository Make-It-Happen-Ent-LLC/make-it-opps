#!/usr/bin/env node
/**
 * prune-vercel-previews.mjs — keep the Vercel preview count inside the Neon Free
 * branch budget (10 branches incl. root, one branch per live preview deployment).
 *
 * Dry-run by default: prints a table of kept/deleted preview deployments and
 * deletes nothing. Pass --apply to delete.
 *
 * Rules (never broken):
 *   - production deployments (target === "production") are never deleted;
 *   - BUILDING / QUEUED / INITIALIZING deployments are never deleted;
 *   - the newest preview deployment per open-PR head SHA is kept. Keep SHAs come
 *     from --keep <sha> (repeatable) and, unless --no-gh is given, from the open
 *     pull requests of the repo (`gh pr list`, falling back to `gh api`);
 *   - with --max-age-hours N only ad-hoc CLI previews (`source: "cli"`) older
 *     than N hours are deleted; git-integration previews are left alone.
 *
 * Zero dependencies: Node stdlib + the authenticated `vercel` CLI (`vercel api`)
 * or VERCEL_TOKEN for direct REST calls.
 *
 * Usage:
 *   node scripts/prune-vercel-previews.mjs                 # dry run, keep open PR heads
 *   node scripts/prune-vercel-previews.mjs --apply         # delete the stale previews
 *   node scripts/prune-vercel-previews.mjs --keep <sha> --keep <sha> --apply
 *   node scripts/prune-vercel-previews.mjs --max-age-hours 4 --apply
 *
 * See docs/PREVIEW_DEPLOYMENT_BUDGET.md for the runbook.
 */

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

export const DEFAULT_PROJECT_ID = "prj_4ATolAkRjpJGUmOdM1dSnFoqMb0g";
export const DEFAULT_TEAM_ID = "team_eHaNP4dzaTUp1hiryconCJJm";
export const DEFAULT_REPO = "Make-It-Happen-Ent-LLC/dj-ys-official";

export const IN_PROGRESS_STATES = new Set(["BUILDING", "QUEUED", "INITIALIZING"]);

const USAGE = `Usage: node scripts/prune-vercel-previews.mjs [options]

Deletes stale preview deployments of dj-ys-official so the Vercel–Neon
"Create database branch for deployment" action stays inside the Neon Free
10-branch limit. Dry-run unless --apply is passed.

Options:
  --apply                 Actually delete the preview deployments selected for deletion.
  --keep <sha>            Keep the newest preview deployment for this commit SHA or
                          PR head (repeatable; short SHAs >= 7 chars accepted).
  --no-gh                 Do not resolve open-PR head SHAs via the GitHub CLI.
  --no-keep               Allow running with no keep SHAs (all previews are candidates
                          in default mode; in-progress states are still protected).
  --max-age-hours <N>     Ad-hoc CLI mode: only previews with source "cli" older than
                          N hours are deleted; git-integration previews are kept.
  --repo <owner/name>     GitHub repo for open-PR head resolution
                          (default: $GITHUB_REPOSITORY or ${DEFAULT_REPO}).
  --project <id>          Vercel project id (default: ${DEFAULT_PROJECT_ID}).
  --team <id>             Vercel team id (default: ${DEFAULT_TEAM_ID}).
  --json                  Print the plan as JSON instead of a table.
  -h, --help              Show this help.

Auth: the authenticated \`vercel\` CLI on this machine (\`vercel api\`), or
VERCEL_TOKEN for direct REST calls. Override the CLI path with VERCEL_CLI_PATH.

Exit codes: 0 ok, 1 a delete (or post-apply verification) failed, 2 usage/config error.
`;

// ---------------------------------------------------------------------------
// Pure planning logic (unit-tested in tests/prune-vercel-previews.test.mjs)
// ---------------------------------------------------------------------------

export function deploymentSha(d) {
  const sha = d?.meta?.githubCommitSha || d?.gitSource?.sha || "";
  return String(sha).toLowerCase();
}

export function shasMatch(a, b) {
  if (!a || !b) return false;
  a = String(a).toLowerCase();
  b = String(b).toLowerCase();
  if (Math.min(a.length, b.length) < 7) return false;
  return a === b || a.startsWith(b) || b.startsWith(a);
}

/**
 * @param {Array<object>} deployments  raw /v6/deployments items
 * @param {{keepShas?: Array<{sha: string, label?: string, explicit?: boolean}>,
 *          maxAgeHours?: number|null, now?: number}} opts
 * @returns {{rows: Array<object>, previewCount: number, productionSkipped: number,
 *            keepCount: number, deleteCount: number, matchedKeepShas: string[],
 *            unmatchedExplicitKeepShas: Array<{sha: string, label?: string}>}}
 */
export function planPrune(deployments, { keepShas = [], maxAgeHours = null, now = Date.now() } = {}) {
  const previews = deployments.filter((d) => d.target !== "production");
  const productionSkipped = deployments.length - previews.length;

  // Newest preview deployment per keep SHA (the one that survives).
  const keepOwner = new Map();
  for (const k of keepShas) {
    const matches = previews
      .filter((d) => shasMatch(deploymentSha(d), k.sha))
      .sort((a, b) => (b.created || 0) - (a.created || 0));
    if (matches.length > 0) keepOwner.set(k.sha, matches[0].uid || matches[0].id);
  }

  const rows = previews.map((d) => {
    const uid = d.uid || d.id;
    const state = d.readyState || d.state || "UNKNOWN";
    const sha = deploymentSha(d);
    const keep = keepShas.find((k) => shasMatch(sha, k.sha));
    const ageHours = typeof d.created === "number" ? (now - d.created) / 3600000 : null;
    const row = {
      uid,
      created: d.created ?? null,
      ageHours,
      state,
      source: d.source || null,
      sha: sha || null,
      ref: d.meta?.githubCommitRef || null,
      url: d.url || null,
    };
    if (IN_PROGRESS_STATES.has(state)) {
      return { ...row, action: "keep", reason: `in progress (${state})` };
    }
    if (keep && keepOwner.get(keep.sha) === uid) {
      return {
        ...row,
        action: "keep",
        reason: `newest for PR head ${keep.sha.slice(0, 8)}${keep.label ? ` (${keep.label})` : ""}`,
      };
    }
    if (maxAgeHours !== null) {
      if (row.source !== "cli") {
        return { ...row, action: "keep", reason: `max-age mode: source=${row.source || "unknown"} (not ad-hoc cli)` };
      }
      if (ageHours === null) {
        return { ...row, action: "keep", reason: "max-age mode: creation time unknown" };
      }
      if (ageHours < maxAgeHours) {
        return { ...row, action: "keep", reason: `max-age mode: younger than ${maxAgeHours}h` };
      }
      return {
        ...row,
        action: "delete",
        reason: `ad-hoc cli preview older than ${maxAgeHours}h${
          keep ? ` (superseded for PR head ${keep.sha.slice(0, 8)})` : ""
        }`,
      };
    }
    if (keep) {
      return { ...row, action: "delete", reason: `superseded for PR head ${keep.sha.slice(0, 8)} (newer deployment kept)` };
    }
    return {
      ...row,
      action: "delete",
      reason: row.source === "cli" ? "ad-hoc cli preview not tied to an open PR head" : "preview not tied to an open PR head",
    };
  });

  rows.sort((a, b) => (b.created || 0) - (a.created || 0));

  const matchedKeepShas = keepShas.filter((k) => keepOwner.has(k.sha)).map((k) => k.sha);
  const unmatchedExplicitKeepShas = keepShas
    .filter((k) => k.explicit && !keepOwner.has(k.sha))
    .map((k) => ({ sha: k.sha, label: k.label }));

  return {
    rows,
    previewCount: previews.length,
    productionSkipped,
    keepCount: rows.filter((r) => r.action === "keep").length,
    deleteCount: rows.filter((r) => r.action === "delete").length,
    matchedKeepShas,
    unmatchedExplicitKeepShas,
  };
}

// ---------------------------------------------------------------------------
// Argument parsing
// ---------------------------------------------------------------------------

export function parseArgs(argv) {
  const opts = {
    apply: false,
    keep: [],
    useGh: true,
    allowEmptyKeep: false,
    maxAgeHours: null,
    repo: process.env.GITHUB_REPOSITORY || DEFAULT_REPO,
    projectId: process.env.VERCEL_PROJECT_ID || DEFAULT_PROJECT_ID,
    teamId: process.env.VERCEL_TEAM_ID || DEFAULT_TEAM_ID,
    json: false,
    help: false,
  };
  const need = (flag, i, inline) => {
    if (inline !== undefined) return inline;
    if (i + 1 >= argv.length || argv[i + 1].startsWith("--")) {
      throw new UsageError(`missing value for ${flag}`);
    }
    return argv[i + 1];
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const eq = arg.indexOf("=");
    const flag = arg.startsWith("--") && eq !== -1 ? arg.slice(0, eq) : arg;
    const inline = arg.startsWith("--") && eq !== -1 ? arg.slice(eq + 1) : undefined;
    switch (flag) {
      case "--apply":
        opts.apply = true;
        break;
      case "--keep": {
        const v = need("--keep", i, inline);
        if (inline === undefined) i++;
        if (!/^[0-9a-fA-F]{7,40}$/.test(v)) throw new UsageError(`--keep expects a hex commit SHA (7-40 chars), got "${v}"`);
        opts.keep.push(v.toLowerCase());
        break;
      }
      case "--no-gh":
        opts.useGh = false;
        break;
      case "--no-keep":
        opts.allowEmptyKeep = true;
        break;
      case "--max-age-hours": {
        const v = need("--max-age-hours", i, inline);
        if (inline === undefined) i++;
        const n = Number(v);
        if (!Number.isFinite(n) || n <= 0) throw new UsageError(`--max-age-hours expects a positive number, got "${v}"`);
        opts.maxAgeHours = n;
        break;
      }
      case "--repo": {
        const v = need("--repo", i, inline);
        if (inline === undefined) i++;
        if (!/^[^/\s]+\/[^/\s]+$/.test(v)) throw new UsageError(`--repo expects owner/name, got "${v}"`);
        opts.repo = v;
        break;
      }
      case "--project": {
        const v = need("--project", i, inline);
        if (inline === undefined) i++;
        opts.projectId = v;
        break;
      }
      case "--team": {
        const v = need("--team", i, inline);
        if (inline === undefined) i++;
        opts.teamId = v;
        break;
      }
      case "--json":
        opts.json = true;
        break;
      case "-h":
      case "--help":
        opts.help = true;
        break;
      default:
        throw new UsageError(`unknown argument: ${arg}`);
    }
  }
  return opts;
}

export class UsageError extends Error {}

// ---------------------------------------------------------------------------
// GitHub: open PR head SHAs
// ---------------------------------------------------------------------------

function runGh(args) {
  return execFileSync("gh", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 60_000,
    maxBuffer: 16 * 1024 * 1024,
  });
}

/**
 * Resolve open-PR head SHAs. Tries `gh pr list` first (as documented) and falls
 * back to `gh api` (works even when gh cannot exec git). Returns [] on failure.
 */
export function resolveOpenPrHeads(repo, { log = () => {} } = {}) {
  try {
    const out = runGh(["pr", "list", "--repo", repo, "--state", "open", "--limit", "300", "--json", "number,headRefName,headRefOid"]);
    const prs = JSON.parse(out);
    return prs
      .filter((p) => p && typeof p.headRefOid === "string" && /^[0-9a-f]{7,40}$/i.test(p.headRefOid))
      .map((p) => ({ sha: p.headRefOid.toLowerCase(), label: `#${p.number}`, explicit: false }));
  } catch (err) {
    log(`gh pr list failed (${firstLine(err)}); falling back to gh api`);
  }
  try {
    const out = runGh([
      "api",
      "--paginate",
      `repos/${repo}/pulls?state=open&per_page=100`,
      "--jq",
      ".[] | [(.number|tostring), .head.ref, .head.sha] | @tsv",
    ]);
    return out
      .split(/\r?\n/)
      .filter((l) => l.trim())
      .map((l) => l.split("\t"))
      .filter((cols) => cols.length >= 3 && /^[0-9a-f]{7,40}$/i.test(cols[2]))
      .map(([number, _ref, sha]) => ({ sha: sha.toLowerCase(), label: `#${number}`, explicit: false }));
  } catch (err) {
    log(`gh api failed (${firstLine(err)}); continuing with explicit --keep SHAs only`);
    return [];
  }
}

/**
 * Condense a child-process error into one useful line. The vercel CLI prints an
 * "AGENT MODE - DELETE CONFIRMATION BYPASSED" banner before the real API error,
 * so drop the banner lines and keep the tail of stderr.
 */
function firstLine(err) {
  const raw = String(err?.stderr || err?.message || err).trim();
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const meaningful = lines.filter(
    (l) =>
      !l.startsWith("⚠") &&
      !/AGENT MODE - DELETE/i.test(l) &&
      !/^An AI agent/i.test(l) &&
      !/^This operation will delete/i.test(l) &&
      !/dangerously-skip-permissions flag has bypassed/i.test(l),
  );
  const picked = (meaningful.length ? meaningful : lines).slice(-3).join(" | ");
  return (picked || "unknown error").slice(0, 400);
}

// ---------------------------------------------------------------------------
// Vercel API transport: `vercel api` CLI, or VERCEL_TOKEN REST
// ---------------------------------------------------------------------------

function findVercelCli() {
  const candidates = [
    process.env.VERCEL_CLI_PATH,
    process.env.APPDATA && path.join(process.env.APPDATA, "npm", "node_modules", "vercel", "dist", "vc.js"),
    process.env.HOME && path.join(process.env.HOME, ".npm-global", "lib", "node_modules", "vercel", "dist", "vc.js"),
    "/usr/local/lib/node_modules/vercel/dist/vc.js",
    "/opt/homebrew/lib/node_modules/vercel/dist/vc.js",
  ].filter(Boolean);
  return candidates.find((c) => existsSync(c)) || null;
}

function parseJsonBody(text) {
  const t = (text || "").trim();
  if (!t) return {};
  try {
    return JSON.parse(t);
  } catch {
    const start = t.search(/[[{]/);
    if (start !== -1) {
      try {
        return JSON.parse(t.slice(start));
      } catch {
        /* fall through */
      }
    }
    throw new Error(`unexpected non-JSON response from Vercel API: ${t.slice(0, 200)}`);
  }
}

export function createVercelClient({ projectId, teamId }) {
  const token = process.env.VERCEL_TOKEN;
  if (!token) {
    const cli = findVercelCli();
    if (!cli) {
      throw new UsageError(
        "no Vercel auth: VERCEL_TOKEN is unset and the vercel CLI was not found. Install it (npm i -g vercel) or set VERCEL_CLI_PATH.",
      );
    }
    return {
      transport: `vercel cli (${cli})`,
      async request(endpoint, { method = "GET" } = {}) {
        const args = [cli, "api", endpoint, "--raw"];
        if (method !== "GET") args.push("-X", method, "--dangerously-skip-permissions");
        try {
          const out = execFileSync(process.execPath, args, {
            encoding: "utf8",
            stdio: ["ignore", "pipe", "pipe"],
            timeout: 120_000,
            maxBuffer: 64 * 1024 * 1024,
          });
          return parseJsonBody(out);
        } catch (err) {
          const detail = firstLine(err);
          throw new Error(`${method} ${endpoint} failed: ${detail}`);
        }
      },
    };
  }
  return {
    transport: "VERCEL_TOKEN rest",
    async request(endpoint, { method = "GET" } = {}) {
      const res = await fetch(`https://api.vercel.com${endpoint}`, {
        method,
        headers: { Authorization: `Bearer ${token}` },
      });
      const text = await res.text();
      if (!res.ok) {
        throw new Error(`${method} ${endpoint} -> HTTP ${res.status}: ${text.slice(0, 300)}`);
      }
      return parseJsonBody(text);
    },
  };
}

export async function listDeployments(client, { projectId, teamId, pageLimit = 100, maxPages = 20 }) {
  const all = [];
  let until = null;
  for (let page = 0; page < maxPages; page++) {
    const qs = `projectId=${encodeURIComponent(projectId)}&teamId=${encodeURIComponent(teamId)}&limit=${pageLimit}`;
    const endpoint = `/v6/deployments?${qs}${until !== null ? `&until=${until}` : ""}`;
    const res = await client.request(endpoint);
    const items = Array.isArray(res.deployments) ? res.deployments : [];
    all.push(...items);
    const next = res.pagination && res.pagination.next;
    if (next === null || next === undefined || items.length === 0) break;
    until = next;
  }
  return all;
}

// ---------------------------------------------------------------------------
// Presentation
// ---------------------------------------------------------------------------

function fmtAge(hours) {
  if (hours === null || hours === undefined) return "-";
  if (hours < 1) return `${Math.max(0, Math.round(hours * 60))}m`;
  if (hours < 48) return `${hours.toFixed(1)}h`;
  return `${(hours / 24).toFixed(1)}d`;
}

function fmtCreated(ms) {
  if (!ms) return "-";
  return new Date(ms).toISOString().replace("T", " ").replace(/\.\d+Z$/, "Z");
}

export function formatTable(rows) {
  const cols = [
    ["action", "ACTION", (r) => (r.action === "delete" ? "DELETE" : "keep")],
    ["uid", "DEPLOYMENT", (r) => r.uid],
    ["created", "CREATED (UTC)", (r) => fmtCreated(r.created)],
    ["age", "AGE", (r) => fmtAge(r.ageHours)],
    ["state", "STATE", (r) => r.state],
    ["source", "SOURCE", (r) => r.source || "-"],
    ["sha", "SHA", (r) => (r.sha ? r.sha.slice(0, 8) : "-")],
    ["reason", "REASON", (r) => r.reason],
  ];
  const widths = cols.map(([, header, get]) => Math.max(header.length, ...rows.map((r) => String(get(r)).length)));
  const line = (cells) => cells.map((c, i) => String(c).padEnd(widths[i])).join("  ").trimEnd();
  return [line(cols.map(([, h]) => h)), ...rows.map((r) => line(cols.map(([, , get]) => get(r))))].join("\n");
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

export async function main(argv = process.argv.slice(2)) {
  const log = (msg) => console.error(msg);
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (err) {
    if (err instanceof UsageError) {
      log(`error: ${err.message}\n\n${USAGE}`);
      process.exitCode = 2;
      return;
    }
    throw err;
  }
  if (opts.help) {
    console.log(USAGE);
    return;
  }

  // Keep SHA sources: explicit --keep + open PR heads from gh.
  const keepMap = new Map();
  for (const sha of opts.keep) keepMap.set(sha, { sha, label: "cli --keep", explicit: true });
  let ghResolved = [];
  if (opts.useGh) {
    ghResolved = resolveOpenPrHeads(opts.repo, { log });
    for (const k of ghResolved) {
      if (!keepMap.has(k.sha)) keepMap.set(k.sha, { ...k, explicit: false });
    }
  }
  const keepShas = [...keepMap.values()];

  if (keepShas.length === 0 && opts.maxAgeHours === null && !opts.allowEmptyKeep) {
    log(
      "error: no keep SHAs: no open PR heads resolved from GitHub and no --keep <sha> given.\n" +
        "Refusing to plan a prune that could delete every preview deployment.\n" +
        "Pass --keep <sha> (repeatable), fix gh auth, or pass --no-keep to accept that.",
    );
    process.exitCode = 2;
    return;
  }

  const client = createVercelClient(opts);
  const deployments = await listDeployments(client, { projectId: opts.projectId, teamId: opts.teamId });
  const now = Date.now();
  const plan = planPrune(deployments, { keepShas, maxAgeHours: opts.maxAgeHours, now });

  const mode = opts.apply ? "APPLY" : "DRY RUN";
  if (opts.json) {
    console.log(
      JSON.stringify(
        {
          mode: opts.apply ? "apply" : "dry-run",
          projectId: opts.projectId,
          teamId: opts.teamId,
          keepShas,
          maxAgeHours: opts.maxAgeHours,
          previewCount: plan.previewCount,
          productionSkipped: plan.productionSkipped,
          keepCount: plan.keepCount,
          deleteCount: plan.deleteCount,
          rows: plan.rows,
        },
        null,
        2,
      ),
    );
  } else {
    console.log(`Vercel preview prune — ${mode}`);
    console.log(`project: ${opts.projectId}  team: ${opts.teamId}  transport: ${client.transport}`);
    console.log(
      `keep SHAs (${keepShas.length}): ${keepShas.length ? keepShas.map((k) => `${k.sha.slice(0, 8)}${k.label ? ` ${k.label}` : ""}`).join(", ") : "(none)"}`,
    );
    if (opts.maxAgeHours !== null) console.log(`max-age mode: only ad-hoc cli previews older than ${opts.maxAgeHours}h are deleted`);
    for (const u of plan.unmatchedExplicitKeepShas) {
      console.log(`note: --keep ${u.sha.slice(0, 8)} has no preview deployment (nothing to protect)`);
    }
    console.log(
      `previews: ${plan.previewCount}  keep: ${plan.keepCount}  delete: ${plan.deleteCount}  production skipped: ${plan.productionSkipped}`,
    );
    console.log("");
    if (plan.rows.length === 0) console.log("(no preview deployments)");
    else console.log(formatTable(plan.rows));
    console.log("");
  }

  if (plan.deleteCount === 0) {
    console.log(opts.apply ? "Nothing to delete." : "DRY RUN: nothing to delete.");
    return;
  }

  if (!opts.apply) {
    console.log(`DRY RUN: would delete ${plan.deleteCount} preview deployment(s). Re-run with --apply to delete.`);
    return;
  }

  // --apply: delete every candidate, fail loudly on any error.
  const toDelete = plan.rows.filter((r) => r.action === "delete");
  const deleted = [];
  const failed = [];
  for (const row of toDelete) {
    try {
      await client.request(`/v13/deployments/${encodeURIComponent(row.uid)}?teamId=${encodeURIComponent(opts.teamId)}`, {
        method: "DELETE",
      });
      deleted.push(row.uid);
      if (!opts.json) console.log(`deleted ${row.uid} (${row.sha ? row.sha.slice(0, 8) : row.source || "preview"})`);
    } catch (err) {
      failed.push({ uid: row.uid, error: err.message });
      log(`FAILED to delete ${row.uid}: ${err.message}`);
    }
  }

  // Verify against a fresh listing: a delete call that returned 2xx is not proof.
  let remaining = [];
  try {
    const after = await listDeployments(client, { projectId: opts.projectId, teamId: opts.teamId });
    const afterIds = new Set(after.map((d) => d.uid || d.id));
    remaining = deleted.filter((uid) => afterIds.has(uid));
  } catch (err) {
    failed.push({ uid: "(verify)", error: `post-apply verification listing failed: ${err.message}` });
  }

  console.log("");
  const deleteFailed = failed.filter((f) => f.uid !== "(verify)").length;
  console.log(`deleted: ${deleted.length}  failed: ${deleteFailed}`);
  if (failed.length > 0) {
    for (const f of failed) log(`FAILED: ${f.uid}: ${f.error}`);
  }
  if (remaining.length > 0) log(`FAILED: still listed after delete: ${remaining.join(", ")}`);
  if (failed.length > 0 || remaining.length > 0) {
    process.exitCode = 1;
  }
}

const invokedDirectly = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (invokedDirectly) {
  main().catch((err) => {
    console.error(`error: ${err?.message || err}`);
    process.exitCode = 2;
  });
}
