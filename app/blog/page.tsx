import Link from 'next/link';
import { SiteHeader } from '@/app/components/SiteHeader';
import { SiteFooter } from '@/app/components/SiteFooter';
import { publishedBlogs } from '@/lib/neon-site-editor';
import { isPrivatePreview } from '@/lib/public-seo';
import archiveStyles from '@/app/components/vertical-editorial.module.css';
import { articleHref, editorialArchiveHref, editorialCategories, editorialEditions, isEditorialCategory } from '@/lib/djys-editorial';
export const dynamic='force-dynamic';
export const metadata={title:'Field Notes',description:'Event planning notes from DJ YS.',alternates:{canonical:'/blog'},robots:isPrivatePreview()?{index:false,follow:false}:undefined};
type Props = { searchParams: Promise<{ category?: string | string[] }> };
export default async function Page({ searchParams }: Props){
 const value=(await searchParams).category;
 const category=isEditorialCategory(value)?value:undefined;
 const edition=category?editorialEditions[category]:undefined;
 const posts=await publishedBlogs(category);
 return <div className="public-site"><SiteHeader/><main className="djys-blog"><p>DJ YS / JOURNAL</p><h1>{edition?.title??'Field Notes'}</h1><p>{edition?.intro??'Planning notes from behind the decks.'}</p><nav className={archiveStyles.sectionNav} aria-label="Article sections"><Link href={editorialArchiveHref()} aria-current={!category?'page':undefined}>All</Link>{editorialCategories.map((cat)=><Link key={cat} href={editorialArchiveHref(cat)} aria-current={cat===category?'page':undefined}>{editorialEditions[cat].label}</Link>)}</nav>{posts.length?<ul>{posts.map(p=><li key={p.slug}><h2><Link href={articleHref(p.slug)}>{p.title}</Link></h2><p>{p.excerpt}</p></li>)}</ul>:<p>No posts published yet.</p>}</main><SiteFooter/></div>;
}

