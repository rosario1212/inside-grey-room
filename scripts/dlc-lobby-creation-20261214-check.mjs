import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const read=p=>readFileSync(p,'utf8');
const d=read('dlc-suite-v12-37.js'),o=read('omerta-v12.js');
for(const p of ['dlc-suite-v12-37.js','omerta-v12.js','play-modes-v13-8.js','premium-access-sync-v17.js'])execFileSync(process.execPath,['--check',p],{stdio:'pipe'});
const section=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)};
const src=section(d,'  async function createDlcRoom(){','\n  const baseCreateRoom');
const factory=new Function('STATE','PREMIUM_IDS','primeNarrationFromGesture','wakeAudioFromGesture','byId','saveProfileData','ensureIdentity','newCode','rpc','enterRoomState','toast','console','let dlcCreateBusy=false;'+src+';return createDlcRoom');
for(const id of ['026','027','028','029','030','031','032','033','034']){
 const STATE={view:'create-confirm',selectedScenario:id},calls=[],entered=[],msgs=[];
 let error=null,delay=null;
 const create=factory(STATE,new Set([id]),()=>{},async()=>{},()=>({value:'Test'}),()=>{},async()=>({id:'profile',token:'opaque'}),()=> 'ABCDE',async(name,args)=>{calls.push([name,args.p_scenario_id]);if(delay)await delay;if(error)throw Error(error);return{player_token:'p',host_token:'h',player_id:'i'}},async(...args)=>entered.push(args),m=>msgs.push(m),{error:()=>{}});
 await create();assert.equal(calls.length,1);assert.equal(calls[0][0],'igr_dlc_create_room');assert.equal(calls[0][1],id);assert.equal(entered[0][4],id);
 error='dlc_locked:cartel';await create();assert.equal(entered.length,1);assert.match(msgs.at(-1),/ne détient pas/);
 error='network';await create();assert.match(msgs.at(-1),/connexion/);
 error=null;let release;delay=new Promise(r=>release=r);const pending=create();await Promise.resolve();await create();release();await pending;assert.equal(calls.length,4);
}
assert.match(d,/scenarioId:scenarioId\|\|null/);
assert.match(o,/scenarioId:scenarioId\|\|null/);
assert.match(o,/saveSession\(\);startRoomWatcher\(\)/);
assert.doesNotMatch(section(o,'const baseCreateRoom=createRoom;','\n  joinRoom='),/await accessStatus/);
assert.match(read('play-modes-v13-8.js'),/try\{await createRoom\(\)\}/);
console.log('PASS DLC create: nine routes, licence denial, transport failure, duplicate taps; Omerta recovery and scenario scoping.');

const ui=read('ui-polish-v12.js'),play=read('play-modes-v13-8.js');
const lock=section(ui,'  let localNavigationLock=true;','\n  const baseShowIntro');
const state={view:'create-confirm',room:'OLDXX',token:'old',playerId:'old-id',sync:{room:{code:'OLDXX'},player:{id:'old-id'}}};
let routes=0;
const win={routeFromServer:()=>++routes};
const nav=new Function('window','STATE',lock+';return {lockLocal,unlockSession}')(win,state);
win.routeFromServer();assert.equal(routes,0,'old snapshot cannot interrupt catalogue');
state.view='lobby';state.room='NEWXX';state.token='new';state.playerId='new-id';
win.routeFromServer();assert.equal(routes,0,'stale room must not unlock navigation');
state.sync={room:{code:'NEWXX'},player:{id:'new-id'}};
win.routeFromServer();assert.equal(routes,1,'confirmed DLC session must mount even when old wrapper was bypassed');
nav.lockLocal();state.view='profile';win.routeFromServer();assert.equal(routes,1);
assert.match(play,/dual-mode-icon" aria-hidden="true"><svg/);
assert.doesNotMatch(play,/dual-mode-icon">⌁/);
for(const [src,next] of [[d,'  async function createDlcRoom'],[o,'  const baseCreateRoom']]){
 const entry=section(src,'  async function enterRoomState',next);
 const S={view:'create-confirm',selectedScenario:'032'},order=[];
 const enter=new Function('STATE','STORAGE','saveProfileData','stopRoomWatcher','saveSession','startRoomWatcher','pendingRoomSyncPanel','syncNow','byId','renderLobby','pushProfileAvatar','pushProfileCosmetics','console',entry+';return enterRoomState')(
 S,{setItem(){}},()=>{},()=>order.push('stop'),()=>order.push('save'),()=>order.push('watch'),()=>order.push('pending'),async()=>{order.push('sync');S.sync={room:{code:'NEWXX',status:'lobby'},player:{id:'id'}};return null},()=>({querySelector:()=>null}),()=>order.push('mount'),async()=>{},async()=>{},{warn(){}});
 await enter({room_code:'NEWXX',player_id:'id',player_token:'token',host_token:'host'},'NEWXX','QA',true,'032');
 assert.deepEqual(order,src===d?['stop','save','pending','watch','sync','mount']:['stop','save','watch','pending','sync','mount']);
}
console.log('PASS DLC lobby navigation: authenticated unlock, stale snapshot isolation, confirmed room recovery and two-player icon.');
