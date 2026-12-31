import { Login } from "./login";
import { staffId } from "../../lib/staff";
import { draftSpec } from "../../lib/store";
import { staffStore } from "../../lib/spec-store";
import { renderSlug } from "../../lib/render-page";
import { EveChatPanel } from "./eve-chat";
export const dynamic = "force-dynamic";
export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{
    spec?: string;
    review?: string;
    code?: string;
    failed?: string;
  }>;
}) {
  const { spec = "home", review, code, failed } = await searchParams;
  const id =
    process.env.NODE_ENV === "production" ? await staffId() : undefined;
  if (id === null) return <Login code={!!code} failed={!!failed} />;
  const store = staffStore(id);
  if (review) return renderSlug(spec, "draft", store, Number(review));
  const pages = (await store.list()).map((d) => ({
    slug: d.slug,
    title: d.title,
    route: d.route,
    version: draftSpec(d)?.version,
  }));
  return (
    <main className="studio">
      <header>
        <strong>
          DJ YS <span>/ Studio</span>
        </strong>
        <a href="/" target="_blank" rel="noopener">
          View site ↗
        </a>
      </header>
      {process.env.DJYS_EVE_ENABLED === "true" ? (
        <EveChatPanel pages={pages} />
      ) : (
        <p>Eve is offline.</p>
      )}
    </main>
  );
}
