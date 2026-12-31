-- 0007: direct-Postgres booking leads role (option 3, 2026-12-31).
-- The Neon Data API does not support Postgres 19 yet (provision POST
-- returns 500 on this PG19 project), so /api/leads inserts over direct PG
-- as a dedicated insert-only login role instead of anon REST. Same RLS
-- shape as the Data API path: the app does SET LOCAL ROLE anonymous, so
-- leads_anon_insert / projects_public_read and the insert-only grant from
-- 0002_rls.sql apply verbatim. No new policies, no policy changes.
--
-- Apply ONCE per Neon branch (preview first:
-- preview/feature/djys-json-render, br-old-boat-bo9pjvzy) as the branch
-- owner. The password is set outside this file (Neon console/API role
-- creation, or ALTER ROLE ... PASSWORD from a secret store) and the
-- connection string goes only into branch-scoped Vercel env
-- DJYS_LEADS_DATABASE_URL on dj-ys-official. Never commit a value.
--
-- Preferred provisioning: create role `render_leads` via Neon API/console
-- (generates the password), then run the grants below. The DO block makes
-- this file safe to run either way; a SQL-created role has no password
-- (cannot log in) until one is set out-of-band.

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'render_leads') then
    create role render_leads login;
  end if;
end $$;

-- Member of anonymous ONLY: inherits exactly the anon grants/policies
-- (insert render.leads; select published specs/projects/media/blog/
-- packages/tenants per 0002). Not authenticated, not render_app.
grant anonymous to render_leads;

-- No direct grants of its own, no schema creation, no bypass.
revoke all on all tables in schema render from render_leads;
revoke all on schema render from render_leads;
alter role render_leads nobypassrls nocreatedb nocreaterole noreplication;

comment on role render_leads is
  'DJ YS public booking leads: insert-only via anonymous RLS (0007). '
  'Credential lives in branch-scoped DJYS_LEADS_DATABASE_URL only.';

-- Verification (run as owner; expect f/t/f/f):
--   select has_table_privilege('render_leads','render.leads','select'),
--          has_table_privilege('render_leads','render.leads','insert'),
--          has_table_privilege('render_leads','render.leads','update'),
--          has_table_privilege('render_leads','render.leads','delete');
-- And as render_leads itself:
--   set role anonymous;
--   select count(*) from render.leads;  -- must ERROR: permission denied
