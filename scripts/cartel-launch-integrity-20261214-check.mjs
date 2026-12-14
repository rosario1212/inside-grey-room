import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const source=readFileSync('live-cell-v12-44.js','utf8');
const clean=readFileSync('gameplay-clean-v12.js','utf8');
for(const file of ['live-cell-v12-44.js','gameplay-clean-v12.js'])execFileSync(process.execPath,['--check',file],{stdio:'pipe'});
const from=source.indexOf('  startGame = async function(){');
const to=source.indexOf('\n  const localLeaveRoom',from);
assert(from>=0&&to>from);
const factory=new Function('STATE','ROLE','window','toast','syncNow','rpc','startRoomWatcher','launchButtonBusy','transient','cancelBriefingVoice','stopAmbient','isOmerta','roomScenario','setTimeout','console','let launchBusy=false,startGame;'+source.slice(from,to)+';return startGame;');
const lobby=id=>({room:{code:'ROOM1',scenario_id:id,status:'lobby',min_players:id==='030'?7:6,max_players:11},players:Array.from({length:id==='030'?7:6},()=>({preferred_role:null}))});
const playing=id=>({...lobby(id),room:{...lobby(id).room,status:'playing'}});
async function run(id,{snapshots,errors=[],onRpc,roleBusy=false}){
 const STATE={room:'ROOM1',token:'player',hostToken:'host',view:'lobby',sync:lobby(id)};
 let requests=0,watchers=0;const messages=[];
 const launch=factory(STATE,{busy:roleBusy},{},m=>messages.push(m),async()=>{const next=snapshots.shift()??null;if(next)STATE.sync=next;return next},async(name,args)=>{
  requests++;assert.equal(name,'igr_v4_start_game');assert.equal(args.p_code,'ROOM1');onRpc?.(STATE);if(errors.length)throw new Error(errors.shift());return{auto_assigned_roles:6};
 },()=>watchers++,()=>{},e=>/network/.test(e.message),()=>{},()=>{},()=>false,()=>id,fn=>fn(),{error:()=>{}});
 await launch();return{requests,watchers,messages};
}
for(const id of ['029','030','031']){
 const ok=await run(id,{snapshots:[lobby(id),playing(id)]});assert.equal(ok.requests,1);assert.equal(ok.watchers,1);
 const offline=await run(id,{snapshots:[null,null]});assert.equal(offline.requests,0);assert.equal(offline.watchers,0);
 const invalid=await run(id,{snapshots:[lobby(id),lobby(id)],errors:['chosen roles do not match scenario composition']});assert.equal(invalid.watchers,0);assert.match(invalid.messages.join(' '),/composition/);
 const retry=await run(id,{snapshots:[lobby(id),null,null],errors:['network']});assert.equal(retry.requests,1);assert.equal(retry.watchers,0);
 const recovered=await run(id,{snapshots:[lobby(id),playing(id),playing(id)],errors:['network']});assert.equal(recovered.requests,1);assert.equal(recovered.watchers,1);
 const changed=await run(id,{snapshots:[lobby(id)],onRpc:s=>{s.room='OTHER';s.token='new';s.hostToken='new'}});assert.equal(changed.watchers,0);assert.equal(changed.messages.length,0);
 const busy=await run(id,{snapshots:[],roleBusy:true});assert.equal(busy.requests,0);
}
assert.match(clean,/\['029','030','031'\]\.includes/);
assert.match(clean,/rpc\('igr_v4_choose_random_role',\{p_code:room,p_player_token:token\}\)/);
const catalogue=readFileSync('dlc-suite-v12-37.js','utf8');
const posters=readFileSync('scripts/build-cartel-posters.mjs','utf8');
for(const [id,title] of [['029','LE CYCLE MORT'],['030','LA COUR ACHETÉE'],['031','LA DETTE']]){
 assert(catalogue.includes("id:'"+id+"',title:'"+title+"'"));
 assert(catalogue.includes("'"+id+"':'assets/cartel-"+id+"-poster-v2.svg"));
 assert(posters.includes("title:'"+title+"'"));
}
console.log('PASS Cartel launch: confirmed snapshots, scoped retries, role conflicts, pending role, and three poster identities.');
