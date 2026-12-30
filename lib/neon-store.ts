import { Pool } from "@neondatabase/serverless";
import { createHash } from "node:crypto";
import { assertValidSpec, type SpecDoc, type SpecStore, type SpecVersion } from "./store.ts";

// Neon SpecStore: specs authoritative in the DJ YS product DB (render schema).
// Server-side only. Connects as the RLS-enforced `render_app` login role via
// DATABASE_AUTHENTICATED_URL (never the owner DATABASE_URL, which bypasses
// RLS). Every transaction sets app.subject so RLS policies and
// render.publish_spec() see the acting Neon Auth subject. In production the
// subject comes from the verified Neon Auth session; the preview uses
// DJYS_AGENT_SUBJECT (the dashboard agent's tenant-member subject).
// Env names only here; values live in .env.local / deployment secrets.

const TENANT_SLUG = process.env.DJYS_TENANT_SLUG ?? "dj-ys";
const PROJECT_SLUG = process.env.DJYS_PROJECT_SLUG ?? "dj-ys-site";
const CATALOG_NAME = "djys-public";
const CATALOG_VERSION = "0.1.0";

let pool: Pool | null = null;
function db(): Pool {
  const url = process.env.DATABASE_AUTHENTICATED_URL;
  if (!url) throw new Error("DATABASE_AUTHENTICATED_URL not set (env name only)");
  if (!pool) {
    pool = new Pool({ connectionString: url, max: 5 });
    // Idle websocket closes must not crash the server process.
    pool.on("error", () => undefined);
  }
  return pool;
}


type Row = {
  slug: string; title: string; route: string | null;
  version: number | null; state: string | null; spec: unknown;
  note: string | null; created_at: string | null;
};

function toDocs(rows: Row[]): SpecDoc[] {
  const docs = new Map<string, SpecDoc>();
  for (const r of rows) {
    let doc = docs.get(r.slug);
    if (!doc) {
      doc = { slug: r.slug, title: r.title, route: r.route ?? "/", versions: [] };
      docs.set(r.slug, doc);
    }
    if (r.version != null && r.state) {
      const status = r.state === "archived" ? "superseded" : (r.state as SpecVersion["status"]);
      doc.versions.push({
        version: r.version, status, spec: r.spec,
        updatedAt: r.created_at ?? new Date(0).toISOString(), note: r.note ?? "",
      });
    }
  }
  return [...docs.values()].sort((a, b) => a.slug.localeCompare(b.slug));
}

// Anonymous readers cannot see render.tenants. Scope by configured UUID
// without opening the tenant directory or using a staff identity.
const tenantId = process.env.DJYS_TENANT_ID;
const SELECT_DOCS = `
  select s.slug, s.title, s.route, v.version, v.state, v.spec, v.note, v.created_at
  from render.specs s
  join render.projects p on p.id = s.project_id
  ${tenantId ? "" : "join render.tenants t on t.id = s.tenant_id"}
  left join render.spec_versions v on v.spec_id = s.id
  where ${tenantId ? "s.tenant_id = $1::uuid" : "t.slug = $1"} and p.slug = $2 and s.status = 'active'`;

export function neonFor(id: string): SpecStore {
const subject = () => id;
async function withSubject<T>(fn: (q: (sql: string, params?: unknown[]) => Promise<{ rows: never[] }>) => Promise<T>): Promise<T> {
  const client = await db().connect();
  try {
    await client.query("begin");
    await client.query("select set_config('app.subject', $1, true)", [subject()]);
    const out = await fn((sql, params) => client.query(sql, params as never[]));
    await client.query("commit");
    return out;
  } catch (e) {
    await client.query("rollback").catch(() => undefined);
    throw e;
  } finally {
    client.release();
  }
}

return  {
  async list() {
    return withSubject(async (q) => {
      const { rows } = await q(`${SELECT_DOCS} order by s.slug, v.version`, [tenantId || TENANT_SLUG, PROJECT_SLUG]);
      return toDocs(rows as Row[]);
    });
  },
  async read(slug) {
    return withSubject(async (q) => {
      const { rows } = await q(`${SELECT_DOCS} and s.slug = $3 order by v.version`, [tenantId || TENANT_SLUG, PROJECT_SLUG, slug]);
      return toDocs(rows as Row[])[0] ?? null;
    });
  },
  async saveDraft(slug, title, route, spec, note, expected) {
    assertValidSpec(spec);
    if (!subject()) throw new Error("No staff subject: draft writes need a tenant-member subject (RLS)");
    const checksum = createHash("sha256").update(JSON.stringify(spec)).digest("hex");
    const kind = slug.startsWith("blog") ? "blog" : "page";
    await withSubject(async (q) => {
      const up = await q(
        `insert into render.specs (tenant_id, project_id, slug, kind, title, route, catalog_name, catalog_version, created_by)
         select t.id, p.id, $3, $4, $5, $6, $7, $8, $9
         from render.tenants t join render.projects p on p.tenant_id = t.id
         where t.slug = $1 and p.slug = $2
         on conflict (project_id, slug) do update
           set updated_at = now()
         returning id, tenant_id, project_id`,
        [TENANT_SLUG, PROJECT_SLUG, slug, kind, title, route, CATALOG_NAME, CATALOG_VERSION, subject()],
      );
      const s = (up.rows as { id: string; tenant_id: string; project_id: string }[])[0];
      if (!s) throw new Error(`tenant/project not found: ${TENANT_SLUG}/${PROJECT_SLUG}`);
      const ins = await q(
        `insert into render.spec_versions
           (tenant_id, project_id, spec_id, version, state, spec, catalog_name, catalog_version, checksum, note, created_by)
         select $1, $2, $3, coalesce(max(version), 0) + 1, 'draft', $4::jsonb, $5, $6, $7, $8, $9
         from render.spec_versions where spec_id = $3
         returning version`,
        [s.tenant_id, s.project_id, s.id, JSON.stringify(spec), CATALOG_NAME, CATALOG_VERSION, checksum, note, subject()],
      );
      const version = (ins.rows as { version: number }[])[0].version;
      if (expected !== undefined && version !== expected + 1) throw Error("Page changed. Read it again.");
      await q("update render.specs set current_draft_version = $2, updated_at = now() where id = $1", [s.id, version]);
    });
    const doc = await this.read(slug);
    if (!doc) throw new Error(`spec ${slug} vanished after draft save`);
    return doc;
  },
  async publish(slug, expectedVersion) {
    if (!subject()) throw new Error("No staff subject: publish needs a tenant-member subject (RLS)");
    await withSubject(async (q) => {
      const found = await q(
        `select s.id, v.version as draft_version, v.spec as draft_spec
         from render.specs s
         join render.projects p on p.id = s.project_id
         join render.tenants t on t.id = s.tenant_id
         left join render.spec_versions v
           on v.spec_id = s.id and v.state = 'draft' and v.version = s.current_draft_version
         where t.slug = $1 and p.slug = $2 and s.slug = $3
         order by v.version desc nulls last
         limit 1 for update of s`,
        [TENANT_SLUG, PROJECT_SLUG, slug],
      );
      const row = (found.rows as { id: string; draft_version: number | null; draft_spec: unknown }[])[0];
      if (!row) throw new Error(`unknown spec ${slug}`);
      if (row.draft_version == null) throw new Error(`no draft to publish for ${slug}`);
      if (row.draft_version !== expectedVersion) throw new Error("Draft changed. Review the new version before publishing.");
      // Validate the exact draft row being published, inside the same
      // transaction (no separate read that could race a newer draft).
      assertValidSpec(row.draft_spec);
      // Atomic archive-old / publish-new / pointer move, role-checked in DB.
      await q("select render.publish_spec($1, $2, $3)", [row.id, row.draft_version, subject()]);
    });
    const doc = await this.read(slug);
    if (!doc) throw new Error(`spec ${slug} vanished after publish`);
    return doc;
  },
};
}
