import Link from 'next/link';
import { SiteHeader } from '@/app/components/SiteHeader';
import { SiteFooter } from '@/app/components/SiteFooter';
import { publishedBlogs } from '@/lib/neon-site-editor';
import { isPrivatePreview } from '@/lib/public-seo';
export const dynamic='force-dynamic';
export const metadata={title:'Field Notes',description:'Event planning notes from DJ YS.',alternates:{canonical:'/blog'},robots:isPrivatePreview()?{index:false,follow:false}:undefined};
export default async function Page(){
 const posts=await publishedBlogs();
 return <div className="public-site"><SiteHeader/><main className="djys-blog"><p>DJ YS / JOURNAL</p><h1>Field Notes</h1><p>Planning notes from behind the decks.</p>{posts.length?<ul>{posts.map(p=><li key={p.slug}><h2><Link href={'/blog/'+p.slug}>{p.title}</Link></h2><p>{p.excerpt}</p></li>)}</ul>:<p>No posts published yet.</p>}</main><SiteFooter/></div>;
}
