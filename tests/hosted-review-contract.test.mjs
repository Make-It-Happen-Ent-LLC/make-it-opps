import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
const read=(path)=>readFileSync(path,'utf8');
test('the legacy Explore URL resolves to the event choices on a real page',()=>{
 assert.match(read('next.config.ts'), /source: '\/explore', destination: '\/#experiences', permanent: true/);
 assert.match(read('app/components/CinemaHome.tsx'), /id="experiences"/);
});
test('mobile clipping is scoped to the wedding planning page',()=>{
 assert.match(read('app/[...slug]/page.tsx'), /data-public-route=\{key\}/);
 assert.match(read('app/launch-fixes.css'), /\[data-public-route="weddings\/planning-process"\]\{overflow-x:clip\}/);
});
test('private review has independent noindex and robots guards',()=>{
 assert.match(read('next.config.ts'), /X-Robots-Tag.*noindex, nofollow/);
 assert.match(read('app/robots.ts'), /isPrivatePreview\(\).*disallow: '\/'/);
 assert.match(read('app/sitemap.ts'), /if \(isPrivatePreview\(\)\) return \[\]/);
});
