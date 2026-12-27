import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8');
const source=read('heritage-context-v71.js');
const SESSION='igr_heritage_online_v13_8';
let current={code:'HABCD',token:'test-player-token-a',playerId:'p-a',campaign:'cendres',chapter:1};
const actor=()=>({...current});
const snapshot=(stage='role_reading',role='chef')=>({room:{code:current.code,campaign_id:current.campaign,chapter:current.chapter,stage},player:{id:current.playerId,role_id:role}});
const response=d=>({ok:true,campaign:d.room.campaign_id,chapter:d.room.chapter,stage:d.room.stage,own_role:d.player.role_id,role_card:{secret:'private test only',objective:'test objective'}});
let calls=0,storageWrites=0,next=async()=>response(snapshot());
const win={IGR_HERITAGE_PLAY:{publicRoles:()=>[{id:'chef',name:'Test role',public:'public intro'},{id:'sigint',name:'Second role',public:'second intro'}]},IGR_HERITAGE_MAITRE_DATA:{ROLES:[{id:'avocat',name:'Law role',public:'public law intro'}]}};
const storage={getItem:k=>k===SESSION?JSON.stringify(current):null,setItem:()=>{storageWrites++;throw Error('private storage write')}};
const ctx=vm.createContext({window:win,STORAGE:storage,rpc:async(name,args)=>{calls++;assert.equal(name,'igr_heritage_online_projection_v1');assert.equal(args.p_code,current.code);assert.equal(args.p_player_token,current.token);return next()},console});
vm.runInContext(source,ctx);
const projection=win.IGR_HERITAGE_PROJECTION_V1;
assert.equal(projection.read(snapshot()),null,'No projection before server approval');
const card=await projection.load(snapshot(),actor());assert.equal(card.secret,'private test only');assert.equal(card.objective,'test objective');assert.equal(card.name,'Test role');assert.equal(calls,1);
assert.equal((await projection.load(snapshot('play'),actor())).secret,card.secret);assert.equal(calls,1,'Do not ask server repeatedly for an immutable own card');
assert.equal(projection.read(snapshot('play','sigint')),null,'Never return another role from cache');
assert.equal(projection.read(snapshot('lobby')),null,'Lobby must never consume a card');
assert.equal(projection.readLive({online:true,stage:'reveal',onlineRoomCode:current.code,campaignId:current.campaign,chapter:1,players:[{id:'p-a',roleId:'chef'}],revealIndex:0},'chef').secret,card.secret);
assert.equal(projection.readLive({online:true,stage:'reveal',onlineRoomCode:'HZZZZ',campaignId:current.campaign,chapter:1,players:[{id:'p-a',roleId:'chef'}],revealIndex:0},'chef'),null);
projection.clear();assert.equal(projection.read(snapshot()),null);
for(const bad of [{ok:false},{campaign:'kuroi'},{chapter:2},{stage:'decision'},{own_role:'sigint'},{role_card:{secret:'',objective:'test objective'}},{base_outcome:{title:'premature'}}]){
 next=async()=>({...response(snapshot()),...bad});await assert.rejects(projection.load(snapshot(),actor()),/heritage_projection_unavailable/);assert.equal(projection.read(snapshot()),null);
}
// A late response after switching rooms cannot populate the cache.
let resolve;next=()=>new Promise(r=>{resolve=r});const old=snapshot(),pending=projection.load(old,actor());const saved=actor();current={...current,code:'HEFGH',token:'test-player-token-b',playerId:'p-b'};resolve(response(old));await assert.rejects(pending,/heritage_projection_unavailable/);assert.equal(projection.read(snapshot()),null);current=saved;
// Two simultaneous reads of the same room/phase share a server request.
let finish;next=()=>new Promise(r=>{finish=r});const before=calls;const p1=projection.load(snapshot(),actor()),p2=projection.load(snapshot(),actor());finish(response(snapshot()));await Promise.all([p1,p2]);assert.equal(calls-before,1);
projection.clear();
// Same session token still cannot reuse a card under another chapter or campaign.
current={...current,campaign:'maitre',chapter:3};next=async()=>response(snapshot('role_reading','avocat'));const maitre=await projection.load(snapshot('role_reading','avocat'),actor());assert.equal(maitre.name,'Law role');
current={...current,chapter:4};assert.equal(projection.read(snapshot('role_reading','avocat')),null);
assert.equal(storageWrites,0,'Private text must never be persisted');
const play=read('heritage-play-v13-7.js'),modes=read('play-modes-v13-8.js'),maitreOnline=read('heritage-maitre-online-v34-4.js'),overlay=read('heritage-audit-v55.js');
const start=play.indexOf('function secretFor('),end=play.indexOf('function renderReveal(',start);assert(start>=0&&end>start);
const mini=vm.createContext({window:{IGR_HERITAGE_PROJECTION_V1:{readLive:()=>null}},PACKS:{cendres:{chapters:{1:{secrets:{chef:['offline secret','offline objective']}}}}}});
const secretFor=vm.runInContext(play.slice(start,end)+';secretFor',mini);
assert.equal(secretFor({online:true,campaignId:'cendres',chapter:1},'chef'),null,'Online card must fail closed, not use static text');
assert.equal(secretFor({online:false,campaignId:'cendres',chapter:1},'chef')[0],'offline secret');
assert(modes.includes('IGR_HERITAGE_PROJECTION_V1.load(d,s)')&&modes.includes('onlineRoomCode:d.room.code'));
assert(maitreOnline.includes('IGR_HERITAGE_PROJECTION_V1?.read(d)')&&!maitreOnline.includes('IGR_HERITAGE_MAITRE?.roleCard?.'));
assert(overlay.includes('IGR_HERITAGE_PROJECTION_V1?.read(d)')&&!overlay.includes('IGR_HERITAGE_PLAY?.roleCard?.')&&!overlay.includes('IGR_HERITAGE_MAITRE_ONLINE?.roleCard?.'));
assert(play.includes('Carte privée indisponible')&&maitreOnline.includes('Carte privée indisponible'));
console.log('PASS: online role projection, token/room/role/phase binding, stale reply and cache defenses, no persistence; offline card path stays independent.');
