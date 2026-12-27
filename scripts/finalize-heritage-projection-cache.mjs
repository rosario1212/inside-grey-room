import assert from 'node:assert/strict';
import {readFile,writeFile,stat} from 'node:fs/promises';
import path from 'node:path';
const output=path.resolve(process.argv[2]||'dist');
const native=path.basename(output)==='www';
const revision=await readFile('service-worker.js','utf8').then(s=>s.match(/const CACHE='([^']+)'/)?.[1]);
assert(revision?.includes('heritage-projection-20261227'),'Source PWA revision missing');
for(const name of ['index.html','en.html']){
 const html=await readFile(path.join(output,name),'utf8');
 // Worker entrypoints use these aliases; publish the final optimized page, not a former build.
 await writeFile(path.join(output,name.replace('.html','-latest-release.txt')),html,'utf8');
 const urls=[...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map(m=>m[1]);
 const local=urls.map(url=>url.split(/[?#]/,1)[0].replace(/^\.\//,'').replace(/^\//,'')).filter(f=>/^[A-Za-z0-9._-]+\.js$/.test(f));
 if(name==='en.html'&&!local.length){assert(html.includes("localStorage.setItem('igr_locale','en')")&&html.includes("location.replace('./')"),'English redirect missing');continue}
 assert(local.length>0,`${name}: no runtime scripts`);
 const scripts=await Promise.all(local.map(f=>readFile(path.join(output,f),'utf8')));
 const packed=scripts.join('\n');
 assert.equal((packed.match(/window\.IGR_HERITAGE_PROJECTION_V1=Object\.freeze/g)||[]).length,1,`${name}: projection runtime must load exactly once`);
 assert((packed.match(/IGR_HERITAGE_PROJECTION_V1\.load\(d,s\)/g)||[]).length>=3,`${name}: private role reading and overlay must use server projection`);
 assert(packed.includes('onlineRoomCode:d.room.code')&&packed.includes('Carte privée indisponible'),`${name}: missing fail-closed online card`);
}
const swfile=path.join(output,'service-worker.js');
if(native){
 try{await stat(swfile);throw Error('Native bundle must not install a PWA service worker')}catch(e){if(e.code!=='ENOENT')throw e}
}else{
 const old=await readFile(swfile,'utf8');
 assert.equal((old.match(/const CACHE='[^']+'/g)||[]).length,1,'Expected exactly one generated cache revision');
 // Historical patchers publish their own local revisions. Set the final global
 // cache only once all of them and the content-addressed JS bundler have run.
 const next=old.replace(/const CACHE='[^']+'/,`const CACHE='${revision}'`);
 assert(next.includes("fetch(req,{cache:'no-store'})")&&next.includes('isSensitiveServicePath'),'Do not weaken network/PWA sensitive-data boundaries');
 await writeFile(swfile,next);
 assert((await readFile(swfile,'utf8')).includes(`const CACHE='${revision}'`),'Final PWA revision did not persist');
}
console.log(`PASS: final ${native?'native':'web'} loaded scripts include server projection, ${native?'PWA worker excluded':'PWA cache revision '+revision}`);
