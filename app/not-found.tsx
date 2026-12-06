import type { Metadata } from 'next';
import Link from 'next/link';
import {SiteHeader} from './components/SiteHeader';
import {SiteFooter} from './components/SiteFooter';
export const metadata:Metadata={title:'Page not found',robots:{index:false,follow:false}};
export default function NotFound(){return <div className="public-site studio-site"><SiteHeader surface="paper"/><main id="main" className="px-legal"><header><p>DJ YS / Page not found</p><h1>Wrong room.</h1><span>The page you requested isn’t here. Find the right experience or send your event details.</span></header><div className="public-error-actions"><Link className="button primary" href="/weddings">Weddings</Link><Link className="nm-link" href="/booking">Check your date</Link><Link className="nm-link" href="/">Home</Link></div></main><SiteFooter/></div>}
