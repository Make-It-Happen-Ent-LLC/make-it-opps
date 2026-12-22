import { readFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { createAdapter, makeGitHubClient } from "./github-claim-adapter.mjs";

const REPO = "Make-It-Happen-Ent-LLC/make-it-opps";
const ID = 1445143963;
const PATH = ".github/workflows/factory-bootstrap-proof.yml";
const env = process.env;
const need = (ok, message) => { if (!ok) throw Error(message); };
const sha = env.EXPECTED_SHA;
const runId = env.GITHUB_RUN_ID;
const runAttempt = env.GITHUB_RUN_ATTEMPT;
const actorId = env.GITHUB_ACTOR_ID;
const workflowRef = REPO + "/" + PATH + "@refs/heads/preview";
need(env.GITHUB_ACTIONS === "true" && env.RUNNER_ENVIRONMENT === "github-hosted"
  && env.GITHUB_REPOSITORY === REPO && Number(env.GITHUB_REPOSITORY_ID) === ID
  && env.GITHUB_EVENT_NAME === "workflow_dispatch" && env.GITHUB_REF === "refs/heads/preview"
  && env.GITHUB_REF_PROTECTED === "true" && env.GITHUB_SHA === sha && env.GITHUB_WORKFLOW_SHA === sha
  && env.GITHUB_WORKFLOW_REF === workflowRef && /^[a-f0-9]{40}$/.test(sha ?? "")
  && /^\d+$/.test(runId ?? "") && /^\d+$/.test(actorId ?? "") && /^\d+$/.test(runAttempt ?? ""),
  "Untrusted exact-ref dispatch");

const request = makeGitHubClient(env.GITHUB_TOKEN);
// Read workflow/run metadata from GitHub independently of runner-supplied fields.
// This evidence is not a cryptographic attestation or privileged entrypoint approval.
async function verifyRun() {
  const run = (await request("/repos/" + REPO + "/actions/runs/" + runId)).data;
  need(String(run.id) === runId && String(run.run_attempt) === runAttempt
    && run.repository?.id === ID && run.head_repository?.id === ID
    && run.head_sha === sha && run.head_branch === "preview" && run.event === "workflow_dispatch"
    && String(run.actor?.id) === actorId && run.path === PATH && run.status === "in_progress",
    "GitHub run identity mismatch");
  return { workflowId: run.workflow_id, runId, runAttempt, actorId, headSha: sha,
    workflowRef, workflowSha: env.GITHUB_WORKFLOW_SHA, event: run.event,
    repositoryId: ID, url: "https://github.com/" + REPO + "/actions/runs/" + runId + "/attempts/" + runAttempt };
}
const before = await verifyRun();
const cwd = process.cwd();
const graph = JSON.parse(readFileSync(join(cwd, "OS-TARGET.json"), "utf8"));
const adapter = createAdapter({ request, graph, expectedPreviewSHA: sha, env, allowWrite: false });
// Metadata-only deliberately: no child processes, npm install, package scripts,
 // local build or provider grants in the token-bearing job. The distinct future
 // build proof must establish real isolation; runner environment filtering alone
 // is insufficient evidence of credential containment.
const proof = await adapter.bootstrapProof();
need(proof.scope === "metadata-only" && proof.previewSHA === sha
  && proof.productTasksReleased === false && proof.port === "blocked",
  "Unexpected bootstrap metadata");
const after = await verifyRun();
need(JSON.stringify(before) === JSON.stringify(after), "Run identity changed");
// Do not manufacture a FACTORY-00 acceptance receipt, issue state, provider grant,
// trusted-entrypoint approval or task authorization.
const result = { kind: "factory-104-metadata-observation", evidenceSchema: 1, ...proof,
  run: after, workflowFileSha256: createHash("sha256").update(readFileSync(join(cwd, PATH))).digest("hex"),
  releaseAuthority: false, factoryComplete: false, productTasksReleased: false,
  trustedEntrypointAttestation: false, providerGrantsIssued: false,
  localBootstrap: "not-run", localVerify: "not-run", credentialIsolation: "not-proven",
  note: "Independently verify completed run/job conclusions and exact ref; observations alone never authorize work." };
const encoded = JSON.stringify(result, null, 2);
const digest = createHash("sha256").update(encoded).digest("hex");
need(env.GITHUB_STEP_SUMMARY, "No step summary path");
appendFileSync(env.GITHUB_STEP_SUMMARY, "### Metadata observations (not an acceptance receipt)\n\nSHA-256: " + digest + "\n\n```json\n" + encoded + "\n```\n");
console.log("Factory #104 read-only metadata observations SHA-256: " + digest);
