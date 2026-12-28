// Regression of IGR-03, IGR-04, IGR-07 and IGR-08 (offline, no actual player data).
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import worker from '../cloudflare-worker.mjs';
const production='https://inside-grey-room-last.alial-khafaji2002.workers.dev';
const previews=['https://chalet-preview-2027-01-f102955-inside-grey-room.alial-khafaji2002.workers.dev','https://chalet-audit-fix-2027-01-inside-grey-room.alial-khafaji2002.workers.dev','https://chalet-audit-followup-2027-01-inside-grey-room.alial-khafaji2002.workers.dev'];
const req=(target,origin,method='OPTIONS')=>new Request(target+'/api/turn',{method,headers:{Origin:origin,'Content-Type':'application/json',apikey:'sb_publishable_qa_only'},...(method==='POST'?{body:JSON.stringify({p_code:'QA123',p_player_token:'00000000-0000-4000-8000-000000000123'})}:{})});
const env={CF_TURN_KEY_ID:'fixture',CF_TURN_KEY_TOKEN:'fixture'};
const originalFetch=globalThis.fetch;
let auth=0,relay=0,allow=false;
try{
  globalThis.fetch=async (url,init)=>{
    if(url.includes('/rpc/igr_v701_turn_authorize')){
      auth++;assert.equal(init.redirect,'manual');return Response.json(allow);
    }
    if(url.startsWith('https://rtc.live.cloudflare.com/')){
      relay++;assert.equal(init.redirect,'manual');return Response.json({iceServers:[{urls:'turn:fixture.example'}]});
    }
    throw new Error('Unexpected network request');
  };
  for(const preview of previews){
    let r=await worker.fetch(req(preview,preview),env);
    assert.equal(r.status,204);assert.equal(r.headers.get('Access-Control-Allow-Origin'),preview);
    r=await worker.fetch(req(preview,preview,'POST'),env);
    assert.equal(r.status,403);assert.equal(relay,0,'Origin validation must not replace room authorization');
  }
  allow=true;
  for(const preview of previews){
    const r=await worker.fetch(req(preview,preview,'POST'),env);
    assert.equal(r.status,200);assert.match(r.headers.get('Cache-Control'),/no-store/);
  }
  assert.equal(relay,previews.length);const prior=auth;
  for(const origin of ['https://arbitrary-inside-grey-room.alial-khafaji2002.workers.dev',previews[0]+'.evil.example','https://evil.example']){
    const r=await worker.fetch(req(previews[0],origin,'POST'),env);
    assert.equal(r.status,403);assert.equal(r.headers.get('Access-Control-Allow-Origin'),'');
  }
  assert.equal((await worker.fetch(req(production,previews[0],'POST'),env)).status,403,'Preview origin is scoped to its own host');
  assert.equal(auth,prior);
  assert.equal((await worker.fetch(req(previews[0],previews[0],'POST'),{})).status,503,'Missing provider secrets fail closed');
}finally{globalThis.fetch=originalFetch}
console.log('PASS TURN approved previews only, room authorization, CORS, no-store, missing-secrets boundary');
// A previous release hash must never cache the Cloudflare SPA HTML fallback.
for(const name of ['igr-v702-js-0123456789abcdef.js','igr-v702-css-0123456789abcdef.css']){
 const url='https://chalet-audit-followup-2027-01-inside-grey-room.alial-khafaji2002.workers.dev/'+name;
 const missing=await worker.fetch(new Request(url),{ASSETS:{fetch:async()=>new Response('<!doctype html>',{headers:{'Content-Type':'text/html'}})}});
 assert.equal(missing.status,404);assert.match(missing.headers.get('Cache-Control'),/no-store/);
 const present=await worker.fetch(new Request(url),{ASSETS:{fetch:async()=>new Response('fixture',{headers:{'Content-Type':name.endsWith('.js')?'application/javascript':'text/css'}})}});
 assert.equal(present.status,200);assert.match(present.headers.get('Cache-Control'),/immutable/);
}
console.log('PASS hashed runtime assets: valid content cached, stale HTML fallback denied');


const source=readFileSync('video-v12-3.js','utf8');
async function simulate(interval,{healthy=false,leaveAt=Infinity,changeAt=Infinity,diagnosticsHang=false}={}){
  let now=0,sequence=0,joins=0,diagnoses=0;
  const jobs=new Map(),video={video_active:true,video_session:'session-A'};
  const pcs=new Map(),status={dataset:{}};
  const rv={readyState:healthy?2:0,videoWidth:healthy?480:0,videoHeight:healthy?720:0,play:async()=>{}};
  const track={kind:'video',readyState:'live',muted:!healthy,enabled:true};
  function pc(){return {getStats:async()=>new Map(),addEventListener(){},close(){}}}
  pcs.set('investigator',pc());
  const context={
    VIDEO:{pcs,remoteStream:{getVideoTracks:()=>[track],getAudioTracks:()=>[]}},
    STATE:{room:'QA123',token:'fixture-player',sync:{room:{status:'playing',phase:'interrogation'},player:{public_role:'analyste'},players:[{id:'investigator',public_role:'enqueteur'}]}},
    videoState:()=>video,byId:id=>id==='remoteVideo'?rv:id==='videoConnectionStatus'?status:null,
    rpc:async(_n,p)=>{if(p.p_stage.includes('viewer-video-'))diagnoses++;if(diagnosticsHang)return new Promise(()=>{});},
    setTimeout(fn,delay){const id=++sequence;jobs.set(id,{at:now+delay,fn});return id},
    clearTimeout(id){jobs.delete(id)},toast(){},console,
    closePeer(id){pcs.delete(id)},
    newPeer(id){const p=pc();pcs.set(id,p);return p},
    async joinVideoAsViewer(force){if(force){joins++;context.closePeer('investigator');context.newPeer('investigator')}},
    manageVideoState(){},stopLocalCapture(){pcs.clear()}
  };
  vm.runInNewContext(source,context);
  context.manageVideoState();
  let next=interval;
  while(now<30000){
    let due=[...jobs].sort((a,b)=>a[1].at-b[1].at)[0];
    const t=Math.min(due?.[1].at??Infinity,next,leaveAt,changeAt,30000);
    now=t;
    if(now===leaveAt){context.STATE.sync.room.phase='resolution';context.manageVideoState();leaveAt=Infinity}
    if(now===changeAt){video.video_session='session-B';context.closePeer('investigator');context.newPeer('investigator');context.manageVideoState();changeAt=Infinity}
    if(now===next){context.manageVideoState();next+=interval}
    // Drain all timers and promises at this tick, including callbacks whose
    // diagnostic RPC never settles; a real relay retry cannot depend on it.
    for(let rounds=0;rounds<30;rounds++){
      for(const [id,j] of [...jobs])if(j.at<=now){jobs.delete(id);void j.fn()}
      await Promise.resolve();
    }
  }
  return {joins,diagnoses};
}
for(const ms of [900,1100,2500,6000]){
  const result=await simulate(ms);
  assert.equal(result.joins,2,'Bounded retries must survive sync every '+ms+'ms');
  assert(result.diagnoses>=2);
}
assert.equal((await simulate(1100,{healthy:true})).joins,0,'Healthy stream must not reconnect');
assert.equal((await simulate(1100,{leaveAt:4000})).joins,0,'No retry after interrogation ends');
assert.equal((await simulate(1100,{changeAt:4000})).joins,2,'Old session must not use new session retry budget');
assert.equal((await simulate(1100,{diagnosticsHang:true})).joins,2,'Telemetry outage must not prevent recovery');
console.log('PASS video: 0.9/1.1/2.5/6s sync, bounded recovery, healthy stream, phase exit, session rotation, telemetry outage');

const maitre=readFileSync('heritage-maitre-data-v34.js','utf8');
const separate=maitre.match(/\{id:'separate',[^\n]+/)[0];
assert.match(separate,/La représentation commune prend fin/);
assert.match(separate,/trace:'La défense commune prend fin/);
const suite=readFileSync('dlc-suite-v12-37.js','utf8');
const eng=suite.slice(suite.indexOf('const englishCartel='),suite.indexOf('for(const sc of CARTEL)Object.assign'));
assert(!eng.includes('The investigation has three cycles'));
const entry=eng.match(/'030':\{short:'([^']+)',context:'([^']+)'/);
assert(entry&&entry[1]!==entry[2],'English teaser and context must be distinct');
console.log('PASS editorial: Maître consequence/trace consistency and Cartel 030/031 bilingual copy');

