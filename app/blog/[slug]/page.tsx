import Link from 'next/link';
import {notFound} from 'next/navigation';
import {SiteHeader} from '@/app/components/SiteHeader';
import {SiteFooter} from '@/app/components/SiteFooter';
import {publishedBlog} from '@/lib/neon-site-editor';
import {isPrivatePreview} from '@/lib/public-seo';

export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){
 const {slug}=await params;
 const p=await publishedBlog(slug);
 return p?{title:p.title,description:p.excerpt,alternates:{canonical:'/blog/'+slug},robots:isPrivatePreview()?{index:false,follow:false}:undefined}:{robots:{index:false,follow:false}};
}
export default async function Page({params}:Props){
 const p=await publishedBlog((await params).slug);
 if(!p)notFound();
 return <div className="public-site"><SiteHeader/><main className="djys-blog"><Link href="/blog">All Field Notes</Link><article><h1>{p.title}</h1><p>{p.excerpt}</p><div className="djys-blog-text">{p.body}</div></article><Link className="djys-blog-book" href="/booking">Check your date</Link></main><SiteFooter/></div>;
}
