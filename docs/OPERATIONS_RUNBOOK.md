# Operations runbook

## Prepare an isolated Preview

1. Record the commit, intended Vercel target and Neon branch. Verify that Preview uses development Clerk identities and separate private storage. Check Vercel Environment Variables by name and scope without exporting values.
2. Review pending SQL against the branch migration journal. Obtain a recovery point and apply pending changes only to the authorized branch. Confirm schema and index parity with [the data model](DATA_MODEL.md).
3. Run [verification](VERIFICATION.md). Inspect public routes and the private preview indexing policy. Confirm the Clerk subject used for owner access through a trusted administrative channel.
4. With authorized staff access, inspect `/api/admin/health`. Distinguish database and private storage read checks from provider configuration flags. For approved asset intake use `/api/admin/assets` and the [private asset guide](../private-assets/README.md).

## Diagnose failures

| Symptom | Check first | Safe response |
| --- | --- | --- |
| 401 or 403 | Clerk instance, verified subject, role and booking scope | Preserve denial until membership is verified |
| 429 | Request namespace and retry window | Wait for the documented retry interval |
| Missing lead after timeout | Existing submission key and audit row | Reuse the key and reconcile notification separately |
| File unavailable | Visibility, inventory name, storage selection and bucket policy | Check private reads with a known test object |
| Stale inquiries | Subscription renewal and branch pairing | Refresh authorization and compare the staff snapshot |
| Eve unavailable | Activation flag, signing configuration and model availability | Keep the standard booking path available |

## Recovery

Record the affected revision, time and sanitized error. Halt further changes and preserve database history. With release approval, restore the last known compatible deployment. Evaluate schema compatibility before rollback. Rehearse data restoration on an isolated branch, reconcile pending events and verify access controls before reopening writes.
