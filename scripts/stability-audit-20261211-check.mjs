import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync('index.html','utf8');
const inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const scope=inline.findIndex(s=>s.includes("const k='igr_v11_session'"));
const probe=inline.findIndex(s=>s.includes('Hide the door before first paint'));
assert(scope>=0&&probe>scope,'Storage isolation must precede the prepaint session probe');
const saved=JSON.stringify({room:'ABCDE',token:'opaque',view:'game'});
function prepaint({native=false,standalone=false,local=null,session=null}={}){
 class Storage{
  constructor(value){this.data=new Map(value?[['igr_v11_session',value]]:[])}
  getItem(k){return this.data.get(k)??null}
  setItem(k,v){this.data.set(k,String(v))}
  removeItem(k){this.data.delete(k)}
 }
 const localStorage=new Storage(local),sessionStorage=new Storage(session),classes=new Set();
 const context=vm.createContext({Storage,localStorage,sessionStorage,
  location:{protocol:native?'file:':'https:',hostname:'example.test',search:''},
  matchMedia:()=>({matches:standalone}),navigator:{standalone},
  document:{documentElement:{classList:{add:k=>classes.add(k)}}}});
 vm.runInContext(inline[scope],context);
 vm.runInContext(inline[probe],context);
 return classes.has('igr831-resume-room');
}
assert.equal(prepaint({session:saved}),true,'Browser tab reload must resume before first paint');
assert.equal(prepaint({local:saved}),false,'Other tab/old local session must not hide the door');
assert.equal(prepaint({native:true,local:saved}),true,'Native session must persist');
assert.equal(prepaint({standalone:true,local:saved}),true,'Installed PWA session must persist');
assert.equal(prepaint({session:'invalid-json'}),false,'Invalid session must not hide door');

const handlers=new Map(),writes=new Map();
const origin='https://example.test';
let offline=false;
const cache={put:async(k,v)=>writes.set(typeof k==='string'?k:k.url,v),keys:async()=>[],delete:async()=>true};
const caches={open:async()=>cache,match:async(k)=>writes.get(typeof k==='string'?k:k.url),keys:async()=>[]};
const worker=readFileSync('service-worker.js','utf8');
vm.runInNewContext(worker,{self:{location:{origin},addEventListener:(n,f)=>handlers.set(n,f)},URL,Request,Response,caches,
 fetch:async(req)=>{if(offline)throw new Error('offline');return new Response(new URL(req.url).pathname)},console});
async function navigate(path){
 let result;const waits=[];
 handlers.get('fetch')({request:{method:'GET',mode:'navigate',url:origin+path},respondWith:p=>{result=Promise.resolve(p)},waitUntil:p=>waits.push(p)});
 if(!result)return null;
 const response=await result;await Promise.all(waits);return response.text();
}
assert.equal(await navigate('/'),'/');
assert.equal(await navigate('/privacy.html'),'/privacy.html');
assert.equal(await navigate('/terms.html'),'/terms.html');
assert.equal(await navigate('/unrelated'),null,'Unknown paths must bypass navigation cache');
assert.equal(await navigate('/api/casino'),null,'Private routes must never be cached');
offline=true;
assert.equal(await navigate('/index.html'),'/','Legal pages must not replace the game shell');
assert.equal(await navigate('/privacy.html'),'/privacy.html','Offline legal page must retain its own content');
assert.equal(await navigate('/terms.html'),'/terms.html');
const pkg=JSON.parse(readFileSync('package.json','utf8'));
assert.equal(pkg.scripts.postinstall,'npm run build','Install must run the same canonical web build');
for(const name of ['build','mobile:build']){
 for(const check of ['v728-all-role-cards-check','v729-heritage-online-role-selection-check','v771-dossier-check','v773-solo-dossier-check','stability-audit-20261211-check']){
  assert(pkg.scripts[name].includes(check),name+' missing '+check);
 }
}
console.log('PASS stability audit: scoped session restoration, offline navigation isolation and release parity');
