import { Login } from "./login";
import { staffId } from "../../lib/staff";
import { publishedSpec, draftSpec } from "../../lib/store";
import { staffStore, specStoreBackend } from "../../lib/spec-store";
import { renderSlug } from "../../lib/render-page";
import { catalogComponentNames } from "../../lib/catalog";
import media from "../../lib/media-registry.json";
import { mediaSource, r2MediaCount } from "../../lib/media-url";
import { EveChatPanel } from "./eve-chat";
export const dynamic = "force-dynamic";
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ spec?: string; version?: string; code?: string; failed?: string }> }) {
  const { spec = "home", version = "draft" } = await searchParams;
  const id = process.env.NODE_ENV === "production" ? await staffId() : undefined;
  if (id === null) return <Login code={!!(await searchParams).code} failed={!!(await searchParams).failed} />;
  const specStore = staffStore(id);
  const docs = await specStore.list();
  const preview = await renderSlug(spec, version === "published" ? "published" : "draft", specStore);
  return (
    <main className="dash">
      <div className="panel">
        <h1>DJ YS specs</h1>
        <p className="note">{catalogComponentNames.length} catalog entries · {media.length} media assets ({r2MediaCount} on R2 dj-ys-public-media) · media source: {mediaSource === "r2" ? "R2 (r2.dev)" : "LOCAL FALLBACK (/media-files streaming)"} · specs backend: {specStoreBackend}</p>
        <ul>
          {docs.map((d) => (
            <li key={d.slug}>
              <a href={`/dashboard?spec=${d.slug}&version=draft`}>{d.title}</a>
              <span className="note"> {d.route} · published v{publishedSpec(d)?.version} · draft v{draftSpec(d)?.version}</span>
              {" "}<a href={`/dashboard?spec=${d.slug}&version=published`}>published</a>
            </li>
          ))}
        </ul>
        <p><a href="/">Open site preview →</a></p>
      </div>
      <div className="preview" aria-label={`Preview of ${spec} (${version})`}>{preview}</div>
      {process.env.DJYS_EVE_ENABLED === "true" ? (
        <EveChatPanel />
      ) : (
        <section className="panel"><h2>Eve agent</h2>
        <p className="note">Held: set DJYS_EVE_ENABLED=true and restart to mount the Eve dashboard agent (eve 1.31.0).</p></section>
      )}
    </main>
  );
}
