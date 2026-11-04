import {mkdir,writeFile} from 'node:fs/promises';
const {default:worker}=await import('../dist/server/index.js');
const routes=['/','/weddings','/weddings/planning-process','/weddings/planners-and-venues','/corporate-events','/sports','/live','/live-music','/music','/about','/press','/media','/booking','/contact'];
await mkdir('.audit/public-routes',{recursive:true});
for(const path of routes){const response=await worker.fetch(new Request('http://localhost'+path,{headers:{accept:'text/html'}}),{ASSETS:{fetch:async()=>new Response('Not found',{status:404})}},{waitUntil(){},passThroughOnException(){}});if(response.status!==200)throw new Error(`${path}: ${response.status}`);await writeFile('.audit/public-routes/'+(path==='/'?'home':path.slice(1).replaceAll('/','__'))+'.html',await response.text());}
console.log(`Rendered ${routes.length} public routes without backend mutation`);
