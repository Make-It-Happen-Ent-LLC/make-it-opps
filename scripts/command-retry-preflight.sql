-- Read-only prerequisite. Any returned group blocks the migration/deployment.
-- Preserve the full audit history; do not automatically deduplicate it.
SELECT actor_email, action, json_extract(data_json, '$.submissionKey') AS submission_key,
       COUNT(*) AS conflicting_rows
FROM audit_events
WHERE CASE WHEN json_valid(data_json) THEN json_type(data_json, '$.submissionKey') = 'text' ELSE 0 END
GROUP BY actor_email, action, json_extract(data_json, '$.submissionKey')
HAVING COUNT(*) > 1;
