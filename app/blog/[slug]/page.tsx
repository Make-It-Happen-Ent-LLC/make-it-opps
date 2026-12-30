import { notFound } from "next/navigation";
import { renderSlug } from "../../../lib/render-page";
import { specStore } from "../../../lib/spec-store";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const docs = await specStore.list();
  const doc = docs.find((d) => d.route === `/blog/${slug}`) ?? docs.find((d) => d.slug === `blog-${slug}`);
  if (!doc) notFound();
  return renderSlug(doc.slug);
}
