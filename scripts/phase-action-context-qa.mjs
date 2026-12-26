import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const app=readFileSync(new URL('../app-v11.js',import.meta.url),'utf8');
const start=app.indexOf('function timerIsPaused()');
const end=app.indexOf('async function confirmLeaveGame(',start);
assert(start>=0&&end>start,'Missing shipped phase handlers');
const source=app.slice(start,end);
const snapshot=(phase='initial_debrief',start='2026-12-26T12:00:00Z')=>({room:{
 code:'CHECK',scenario_id:'001',status:'playing',cycle:1,phase,phase_started_at:start,
 phase_ends_at:'2026-12-26T12:05:00Z',state:{match_no:1,current_target:'p1'}
},player:{id:'host'}});
const deferred=()=>{let resolve;const promise=new Promise(r=>{resolve=r});return{promise,resolve}};
function client(){
 const calls=[],syncCalls=[],messages=[],confirm=deferred();
 const STATE={room:'CHECK',token:'player',hostToken:'host',roomSyncEpoch:1,view:'game',sync:snapshot(),serverOffset:0};
 const c={STATE,console:{error(){}},byId(){return null},phaseLabel:p=>p,appConfirm:()=>confirm.promise,
  toast:m=>messages.push(m),cancelBriefingVoice(){},rpc:async(name,params)=>{calls.push({name,params});return{}},
  syncNow:async(...args)=>{syncCalls.push(args);return STATE.sync}};
 vm.createContext(c);vm.runInContext(source,c);
 return{c,STATE,calls,syncCalls,messages,confirm};
}
let count=0;
async function check(name,fn){await fn();count++;console.log('PASS '+name)}
await check('old confirmation cannot skip the new phase',async()=>{
 const x=client(),pending=x.c.advancePhaseNow();
 x.STATE.sync=snapshot('interrogation_select');x.confirm.resolve(true);await pending;
 assert.equal(x.calls.length,0);
});
await check('same phase name in a later cycle is not the confirmed phase',async()=>{
 const x=client(),pending=x.c.advancePhaseNow();
 x.STATE.sync=snapshot();x.STATE.sync.room.cycle=2;x.confirm.resolve(true);await pending;
 assert.equal(x.calls.length,0);
});
await check('confirmation cannot be reused after exit and same-room resume',async()=>{
 const x=client(),pending=x.c.advancePhaseNow();
 x.STATE.roomSyncEpoch++;x.confirm.resolve(true);await pending;assert.equal(x.calls.length,0);
});
await check('fresh server snapshot must still match the confirmed phase',async()=>{
 const x=client();x.c.syncNow=async()=>{x.STATE.sync=snapshot('interrogation_select');return x.STATE.sync};
 const pending=x.c.advancePhaseNow();x.confirm.resolve(true);await pending;assert.equal(x.calls.length,0);
});
await check('no advance when the preflight sync fails',async()=>{
 const x=client();x.c.syncNow=async()=>null;const pending=x.c.advancePhaseNow();x.confirm.resolve(true);
 await pending;assert.equal(x.calls.length,0);
});
await check('confirmed current phase advances once after fresh sync',async()=>{
 const x=client(),pending=x.c.advancePhaseNow(),duplicate=x.c.advancePhaseNow();
 x.confirm.resolve(true);await Promise.all([pending,duplicate]);
 assert.equal(x.calls.length,1);assert.equal(x.calls[0].name,'igr_v4_advance_phase');
 assert.equal(x.calls[0].params.p_code,'CHECK');assert.deepEqual(x.syncCalls[0],[false,true]);
});
await check('cancelling the prompt sends no mutation and unlocks next action',async()=>{
 const x=client(),pending=x.c.advancePhaseNow();x.confirm.resolve(false);await pending;
 assert.equal(x.calls.length,0);
 x.c.appConfirm=async()=>true;await x.c.advancePhaseNow();assert.equal(x.calls.length,1);
});
await check('pause cannot land on a later phase after a fresh snapshot',async()=>{
 const x=client();x.c.syncNow=async()=>{x.STATE.sync=snapshot('interrogation_select');return x.STATE.sync};
 await x.c.togglePhaseTimer(true);assert.equal(x.calls.length,0);
});
await check('pause is not sent if a second host already paused the phase',async()=>{
 const x=client();x.c.syncNow=async()=>{x.STATE.sync.room.state.timer_paused=true;return x.STATE.sync};
 await x.c.togglePhaseTimer(true);assert.equal(x.calls.length,0);
});
await check('valid pause and resume retain the server-controlled timer RPC',async()=>{
 const x=client();await x.c.togglePhaseTimer(true);assert.equal(x.calls.length,1);
 assert.equal(x.calls[0].name,'igr_v4_timer_toggle');assert.equal(x.calls[0].params.p_pause,true);
 x.STATE.sync.room.state.timer_paused=true;await x.c.togglePhaseTimer(false);
 assert.equal(x.calls.length,2);assert.equal(x.calls[1].params.p_pause,false);
});
await check('no timer mutation when authoritative state is unavailable',async()=>{
 const x=client();x.c.syncNow=async()=>null;await x.c.togglePhaseTimer(true);assert.equal(x.calls.length,0);
});
await check('network failure does not claim a mutation definitely failed',async()=>{
 const x=client();x.c.rpc=async()=>{throw new Error('network')};
 const pending=x.c.advancePhaseNow();x.confirm.resolve(true);await pending;
 assert(x.messages.some(m=>m.includes('non confirmée')));assert(!x.messages.some(m=>m.includes('aucune étape')));
});

await check('same phase name with a different interrogation start is stale',async()=>{
 const x=client(),pending=x.c.advancePhaseNow();
 x.STATE.sync=snapshot('initial_debrief','2026-12-26T12:01:00Z');x.confirm.resolve(true);await pending;
 assert.equal(x.calls.length,0);
});
await check('clock uses server offset and ignores pause metadata from past phases',async()=>{
 const x=client();
 x.c.Date=class extends Date{static now(){return Date.parse('2026-12-26T12:00:00Z')}};
 x.STATE.serverOffset=10000;
 assert.equal(x.c.phaseSeconds(),290);
 Object.assign(x.STATE.sync.room.state,{timer_paused:true,timer_paused_phase:'briefing',timer_remaining_seconds:63});
 assert.equal(x.c.phaseSeconds(),290);
 x.STATE.sync.room.state.timer_paused_phase='initial_debrief';
 assert.equal(x.c.phaseSeconds(),63);
});
await check('malformed clock values show no countdown instead of NaN',async()=>{
 const x=client();x.STATE.serverOffset=NaN;assert.equal(x.c.phaseSeconds(),null);
 assert.equal(x.c.fmtSeconds(x.c.phaseSeconds()),'—');
 Object.assign(x.STATE.sync.room.state,{timer_paused:true,timer_remaining_seconds:'invalid'});
 assert.equal(x.c.phaseSeconds(),null);
});
await check('invalid server timestamp cannot overwrite last known good offset',async()=>{
 const a=app.indexOf('async function rpc(name,payload)'),b=app.indexOf('function shell(',a);
 assert(a>=0&&b>a);
 const STATE={room:'CHECK',token:'player',serverOffset:5000};
 const c={STATE,API:'https://example.invalid',AbortController,
  setTimeout:()=>1,clearTimeout(){},headers:()=>({}),
  Date:class extends Date{static now(){return Date.parse('2026-12-26T12:00:00Z')}},
  fetch:async()=>({ok:true,json:async()=>({server_now:'invalid'})})};
 vm.createContext(c);vm.runInContext(app.slice(a,b),c);
 await c.rpc('igr_v4_sync',{p_code:'CHECK',p_player_token:'player'});assert.equal(STATE.serverOffset,5000);
 c.fetch=async()=>({ok:true,json:async()=>({server_now:'2026-12-26T12:00:10Z'})});
 await c.rpc('igr_v4_sync',{p_code:'CHECK',p_player_token:'player'});assert.equal(STATE.serverOffset,10000);
});
console.log('Phase action context: '+count+' behavioral checks passed.');
