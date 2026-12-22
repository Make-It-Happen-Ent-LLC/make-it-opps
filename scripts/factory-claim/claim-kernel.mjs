const HEX = /^[a-f0-9]{40}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
class Refusal extends Error {
  constructor(code) { super(code); this.code = code; }
}
function require(ok, code) { if (!ok) throw new Refusal(code); }
function safeId(n) { return Number.isSafeInteger(n) && n > 0; }
function trustedProof(proof, identity, repoId, issueId, previewSHA, at) {
  return proof?.verified === true
    && proof.issuer === identity.issuer && proof.workflowRef === identity.workflowRef
    && proof.workflowSHA === identity.workflowSHA && proof.runId === identity.runId && proof.runAttempt === identity.runAttempt
    && proof.repositoryId === repoId && proof.issueId === issueId
    && proof.previewSHA === previewSHA && Number.isFinite(proof.expiresAt)
    && proof.expiresAt > at;
}
/**
 * All adapters are privileged trusted-controller methods, not agent callbacks.
 * createRefAtomic must use GitHub POST /git/refs (create-only), map 422 existing
 * ref to { status:"exists" }, and never PATCH or DELETE. Unknown outcomes fail
 * closed. persistReceipt must atomically store one immutable receipt per ref.
 * No adapter may use unverified caller-supplied proof or issue metadata.
 */
export async function claimTask(request, adapter, policy, now = Date.now) {
  let ref, created = false, uncertain = false;
  try {
    require(safeId(policy.repositoryId) && HEX.test(policy.workflowSHA), "INVALID_POLICY");
    require(safeId(request.issueNumber) && safeId(request.issueId)
      && request.repositoryId === policy.repositoryId && HEX.test(request.expectedPreviewSHA), "INVALID_REQUEST");
    const identity = await adapter.authenticateWorkflow();
    require(identity?.verified === true && identity.issuer === policy.issuer
      && identity.workflowRef === policy.workflowRef && identity.workflowSHA === policy.workflowSHA
      && typeof identity.runId === "string" && identity.runId.length > 0
      && typeof identity.runAttempt === "string" && /^[1-9]\d*$/.test(identity.runAttempt)
      && typeof identity.actorId === "string" && identity.actorId.length > 0
      && identity.repositoryId === policy.repositoryId, "UNTRUSTED_WORKFLOW");
    const repo = await adapter.readRepository();
    require(repo?.id === policy.repositoryId, "REPOSITORY_MISMATCH");
    const issue = await adapter.readIssueMap(request.issueNumber);
    require(issue?.repositoryId === repo.id && issue.id === request.issueId
      && issue.number === request.issueNumber && issue.state === "open"
      && issue.contractVerified === true && SLUG.test(issue.stableSlug)
      && issue.stableSlug.length <= 60, "ISSUE_MAP_MISMATCH");
    require(issue.taskReady === true, "TASK_NOT_READY");
    if (issue.boardTaskId || issue.claimAuthority === "board") throw new Refusal("BOARD_AUTHORITY_REQUIRED");
    require(issue.claimAuthority === "github-ref", "UNKNOWN_CLAIM_AUTHORITY");
    ref = "refs/heads/task/" + issue.number + "-" + issue.stableSlug;
    const before = await adapter.readPreview();
    require(before?.protected === true && before.ref === "refs/heads/preview"
      && before.sha === request.expectedPreviewSHA, "STALE_OR_UNPROTECTED_PREVIEW");
    const at = now();
    const proof = await adapter.readVerifiedFactoryReceipt(issue, before, identity);
    require(trustedProof(proof, identity, repo.id, issue.id, before.sha, at)
      && proof.acceptanceVerified === true && proof.policyVerified === true, "INVALID_FACTORY_RECEIPT");
    const deps = await adapter.readVerifiedDependencyReceipt(issue, before, identity);
    require(trustedProof(deps, identity, repo.id, issue.id,before.sha,at)
      && deps.readComplete === true && deps.ready === true && deps.cycle === false
      && typeof deps.graphDigest === "string" && /^[a-f0-9]{64}$/.test(deps.graphDigest), "DEPENDENCIES_NOT_READY");
    const existing = await adapter.inspectClaim(ref, identity);
    require(existing?.state === "absent", existing?.state === "expired" ? "RECOVERY_REQUIRED" : "EXISTING_OR_UNKNOWN_CLAIM");
    // Stable canonical branch is the sole exclusive lock, not an issue label.
    // Exactly one atomic create operation; never retry ambiguous failures.
    uncertain = true;
    const result = await adapter.createRefAtomic(ref, before.sha);
    uncertain = false;
    if (result?.status === "exists") throw new Refusal("DUPLICATE_CLAIM");
    if (result?.status !== "created") { uncertain = true; throw new Refusal("UNKNOWN_CREATE_OUTCOME"); }
    created = true;
    const after = await adapter.readPreview();
    require(after?.protected === true && after.ref === before.ref && after.sha === before.sha, "PREVIEW_MOVED_AFTER_CLAIM");
    const actual = await adapter.readRef(ref);
    require(actual?.sha === before.sha, "REF_CHANGED_AFTER_CLAIM");
    // Recheck dependency/claim context because GitHub ref creation doesn't
    // atomically snapshot dependency edges or the protected preview ref.
    const finalIssue = await adapter.readIssueMap(request.issueNumber);
    require(finalIssue?.id === issue.id && finalIssue.repositoryId === repo.id
      && finalIssue.number === issue.number && finalIssue.stableSlug === issue.stableSlug
      && finalIssue.state === "open" && finalIssue.contractVerified === true && finalIssue.taskReady === true
      && finalIssue.claimAuthority === "github-ref" && !finalIssue.boardTaskId, "ISSUE_CHANGED_AFTER_CLAIM");
    const finalDeps = await adapter.readVerifiedDependencyReceipt(finalIssue, after, identity);
    require(trustedProof(finalDeps,identity,repo.id,issue.id,after.sha,now())
      && finalDeps.ready === true && finalDeps.readComplete === true && finalDeps.cycle === false
      && finalDeps.graphDigest === deps.graphDigest, "DEPENDENCIES_CHANGED_AFTER_CLAIM");
    const finalAt = now();
    require(proof.expiresAt > finalAt && policy.leaseMs > 0 && policy.leaseMs <= 3600000, "LEASE_INVALID");
    const receipt = Object.freeze({schemaVersion:1, repositoryId:repo.id, issueId:issue.id,
      issueNumber:issue.number, ref, baseSHA:before.sha,
      issuer:identity.issuer, workflowRef:identity.workflowRef, workflowSHA:identity.workflowSHA,
      runId:identity.runId, runAttempt:identity.runAttempt, actorId:identity.actorId, graphDigest:deps.graphDigest,
      issuedAt:finalAt, expiresAt:Math.min(finalAt+policy.leaseMs,proof.expiresAt,deps.expiresAt,finalDeps.expiresAt),
      providerCredentials:false});
    require(receipt.expiresAt > finalAt, "LEASE_INVALID");
    const stored = await adapter.persistReceipt(receipt);
    require(stored?.committed === true, "RECEIPT_NOT_PERSISTED");
    const grantedRef = await adapter.readRef(ref);
    require(grantedRef?.sha === before.sha, "REF_CHANGED_BEFORE_GRANT");
    const grantedPreview = await adapter.readPreview();
    require(grantedPreview?.protected === true && grantedPreview.ref === before.ref && grantedPreview.sha === before.sha, "PREVIEW_MOVED_BEFORE_GRANT");
    const grantedIssue = await adapter.readIssueMap(request.issueNumber);
    require(grantedIssue?.id === issue.id && grantedIssue.repositoryId === repo.id && grantedIssue.number === issue.number
      && grantedIssue.stableSlug === issue.stableSlug && grantedIssue.state === "open" && grantedIssue.contractVerified === true
      && grantedIssue.taskReady === true && grantedIssue.claimAuthority === "github-ref" && !grantedIssue.boardTaskId, "ISSUE_CHANGED_BEFORE_GRANT");
    require(receipt.expiresAt > now(), "RECEIPT_EXPIRED_BEFORE_GRANT");
    return {status:"claimed",receipt};
  } catch (error) {
    // Never delete a branch on failure, including partially completed claims.
    // Errors after create must be reconciled by trusted owner, not a new agent.
    const code = error instanceof Refusal ? error.code : "TRUSTED_ADAPTER_FAILURE";
    return {status:created || uncertain ? "recovery-required" : "refused", code,
      ...(ref ? {ref} : {})};
  }
}
