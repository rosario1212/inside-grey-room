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


// Exercise the actual core room navigation/sync/restore functions with
// deferred synthetic RPCs. No game content, credentials or live backend writes.
const roomApp=readFileSync('app-v11.js','utf8');
function roomSection(from,to){
 const start=roomApp.indexOf(from),end=roomApp.indexOf(to,start);
 assert(start>=0&&end>start,'Missing room sync test section: '+from);
 return roomApp.slice(start,end);
}
const coreRoomCode=[
 roomSection(roomApp.includes('function roomSyncContextMatches(')?'function roomSyncContextMatches(':'function pauseRoomSyncForNavigation(','function goHome('),
 roomSection('async function syncNow(','function routeFromServer('),
 roomSection('async function probeLobbyLaunch(','function startRoomWatcher('),
 roomSection('async function restore(','function renderCurrent(')
].join('\n');
function deferredRoom(){
 let resolve,reject;
 const promise=new Promise((ok,no)=>{resolve=ok;reject=no});
 return {promise,resolve,reject};
}
function roomFixture(marker='current',status='lobby'){
 return {room:{code:'ABCDE',scenario_id:'001',status,cycle:1,phase:status==='lobby'?'lobby':'briefing'},player:{id:'test-player',pseudo:'Tester',public_role:'enqueteur'},players:[],events:[],marker};
}
function roomHarness({avatar=false,savedView='home'}={}){
 const STATE={room:'ABCDE',token:'test-only',view:'lobby',sync:null,syncSig:'',syncBusy:false,syncPromise:null,lastEventId:0,launchWatcher:7};
 const calls=[],notices=[],renders=[],saves=[],timers=[];
 const avatarTask=avatar?deferredRoom():null;
 const context=vm.createContext({
  STATE,document:{getElementById:()=>null,visibilityState:'visible'},navigator:{onLine:true},
  rpc:(name)=>{const task=deferredRoom();calls.push({name,...task});return task.promise},
  syncSignature:d=>JSON.stringify(d),captureDrafts:()=>null,restoreDrafts:()=>{},
  connectionStatus:()=>{},saveSession:()=>saves.push(STATE.sync?.marker),
  markGameStarted:()=>{},markGameCompleted:()=>{},
  routeFromServer:()=>{renders.push(STATE.sync?.marker);STATE.view=STATE.sync?.room?.status==='lobby'?'lobby':'game'},
  manageVideoState:()=>{},refreshAvatars:()=>avatarTask?.promise??Promise.resolve(false),
  maybeShowRoleNotice:d=>notices.push(d.marker),playCue:()=>{},
  hideIntroImmediately:()=>{},hideAudioWakePrompt:()=>{},
  stopRoomWatcher:()=>{},startRoomWatcher:()=>{STATE.watcher='resumed'},
  leaveRoomLocal:()=>{STATE.room=null;STATE.token=null},toast:()=>{},
  STORAGE:{getItem:()=>JSON.stringify({room:'ABCDE',token:'test-only',view:savedView})},sessionKey:()=> 'test',
  setTimeout:fn=>{timers.push(fn);return timers.length},clearInterval:()=>{},
  console:{warn:()=>{},error:()=>{}}
 });
 vm.runInContext(coreRoomCode,context);
 const navigate=()=>{context.pauseRoomSyncForNavigation();STATE.view='home'};
 return {STATE,context,calls,renders,saves,notices,timers,avatarTask,navigate};
}
async function flushRoom(){for(let i=0;i<12;i++)await Promise.resolve()}
{
 const h=roomHarness(),pending=h.context.syncNow(true);
 assert.equal(h.calls.length,1);
 h.navigate();
 h.calls[0].resolve(roomFixture('obsolete'));
 assert.equal(await pending,null,'Delayed snapshot after navigation must be discarded');
 assert.equal(h.STATE.view,'home','Delayed room must never reopen the menu');
 assert.equal(h.STATE.room,'ABCDE','Do not erase the saved room credential');
 assert.deepEqual(h.renders,[]);
 assert.deepEqual(h.saves,[]);
}
{
 const h=roomHarness({avatar:true}),pending=h.context.syncNow(true);
 h.calls[0].resolve(roomFixture('mounted'));
 assert.equal((await pending).marker,'mounted');
 assert.deepEqual(h.renders,['mounted']);
 h.navigate();
 h.avatarTask.resolve(true);
 h.timers.forEach(fn=>fn());
 await flushRoom();
 assert.equal(h.STATE.view,'home','Late avatar refresh must never reopen a room');
 assert.deepEqual(h.renders,['mounted']);
 assert.deepEqual(h.notices,[],'Late phase notices must not appear on the menu');
}
{
 const h=roomHarness(),old=h.context.syncNow(true);
 h.navigate();
 const fresh=h.context.syncNow(true,true); // explicit resume of the same credentials
 h.calls[0].resolve(roomFixture('old-generation'));
 await flushRoom();
 assert.equal(h.calls.length,2,'Explicit resume queues a new authoritative snapshot');
 h.calls[1].resolve(roomFixture('new-generation'));
 assert.equal(await old,null,'Caller from the old navigation must not receive new snapshot');
 assert.equal((await fresh).marker,'new-generation');
 assert.deepEqual(h.renders,['new-generation']);
 assert.deepEqual(h.saves,['new-generation']);
}
{
 const h=roomHarness(),pending=h.context.restore();
 h.navigate();
 h.calls[0].resolve(roomFixture('obsolete-restore'));
 assert.equal(await pending,false,'Leaving a pending restore cancels its UI effects');
 assert.equal(h.STATE.view,'home');
 assert.equal(h.STATE.room,'ABCDE','Cancel preserves credentials');
 assert.deepEqual(h.renders,[]);
 assert.equal(h.calls.length,1,'Canceled restore cannot start another retry');
}
{
 const h=roomHarness(),pending=h.context.restore();
 h.calls[0].resolve(roomFixture('resumed'));
 assert.equal(await pending,true,'Explicit resume from saved home view remains possible');
 assert.equal(h.STATE.watcher,'resumed');
 assert.deepEqual(h.renders,['resumed']);
}
{
 const h=roomHarness();
 h.STATE.sync=roomFixture('lobby');
 const pending=h.context.probeLobbyLaunch();
 h.navigate();
 h.calls[0].resolve({status:'playing'});
 await flushRoom();
 assert.equal(h.calls.length,1,'Late launch signal must not request a new snapshot after navigation');
 await pending;
 assert.equal(h.STATE.view,'home');
}
{
 const h=roomHarness();
 h.STATE.sync=roomFixture('lobby');
 const pending=h.context.probeLobbyLaunch();
 h.calls[0].resolve({status:'playing'});
 await flushRoom();
 assert.equal(h.calls.length,2);
 h.calls[1].reject(new Error('transient network outage'));
 await pending;
 assert.equal(h.STATE.launchWatcher,7,'A failed launch snapshot must retain the launch fallback');
}
console.log('PASS: current-session room resume, late snapshot/avatar/launch isolation and retry protection');
