import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { requireAdminPage } from '@/lib/admin-auth';
import { siteEditorEnabled } from '@/lib/site-editor-contract';
import { SiteEditorForm } from './site-editor-form';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'DJ YS Site Editor',robots:{index:false,follow:false,nocache:true}};
export default async function Page(){
 const auth=await requireAdminPage('/admin/site-editor');
 if(auth.role!=='owner')redirect('/unauthorized');
 return <main className="djys-editor"><Link href="/admin">Back to Command Center</Link><h1>Site Editor</h1><p>Write posts or make small homepage updates. Saving a draft never changes the public page.</p>
 {siteEditorEnabled()?<SiteEditorForm/>:<p role="status">The site editor is not connected to its database.</p>}</main>;
}
