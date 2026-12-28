/* Inside Grey Room v71 — public HÉRITAGE carry sync.
   Only public campaign state is published. Hidden MAÎTRE canon/variant is never sent. */
(()=>{'use strict';
const VERSION='71.0-heritage-carry';
const readSession=()=>{try{return JSON.parse((typeof STORAGE!=='undefined'?STORAGE:localStorage).getItem('igr_heritage_online_v13_8')||'null')}catch{return null}};
function snapshot(id){
  const s=id==='maitre'?(window.IGR_HERITAGE_MAITRE?.get?.()||window.IGR_HERITAGE?.get?.('maitre')):window.IGR_HERITAGE?.get?.(id);if(!s)return null;
  const out={id,completed:Array.isArray(s.completed)?s.completed:[]};
  if(id==='cendres'){
    out.cendres={flags:s.cendres?.flags||{},crisis:s.cendres?.crisis||{},network:s.cendres?.network||{nodes:[],links:[]}};
  }else if(id==='kuroi'){
    out.kuroi={
      flags:s.kuroi?.flags||{},
      debts:(s.kuroi?.debts||[]).filter(d=>!d.private),
      chronicle:(s.kuroi?.chronicle||[]).filter(e=>e.visibility!=='private')
    };
  }else if(id==='maitre'){
    const m=s.maitre||{},traces=(m.traces||[]).filter(t=>t.category==='conclusion');
    out.maitre={facts:m.facts||[],links:m.links||[],relationships:m.relationships||{},reputation:m.reputation||{},decisions:m.decisions||{},traces};
    out.summary=traces.map(t=>`Dossier ${t.chapter} : ${t.title}. ${t.detail}`).join(' · ').slice(0,6000);
  }
  return out;
}
async function publish(){
  const s=readSession();if(!s?.hostToken||!s?.campaign)return false;
  const context=snapshot(s.campaign);if(!context)return false;
  await rpc('igr_heritage_online_context_v57',{p_code:s.code,p_host_token:s.hostToken,p_context:context});
  return true;
}

// Online private cards are delivered by a player-token RPC, never by the
// local/offline pack. Only our own card is retained in memory.
let privateCard=null,pending=null,projectionEpoch=0;
const sameSession=(s)=>{const cur=readSession();return !!(cur&&s&&cur.code===s.code&&cur.token===s.token&&cur.playerId===s.playerId&&cur.campaign===s.campaign&&Number(cur.chapter)===Number(s.chapter))};
function clearProjection(){projectionEpoch++;privateCard=null;pending=null}
function binding(d,s){
 const r=d?.room,p=d?.player;
 if(!r||!p||!sameSession(s)||r.code!==s.code||p.id!==s.playerId||r.campaign_id!==s.campaign||Number(r.chapter)!==Number(s.chapter)||!p.role_id||!['role_reading','play','decision','reveal'].includes(r.stage))return null;
 return JSON.stringify([s.code,s.token,p.id,r.campaign_id,Number(r.chapter),p.role_id]);
}
function publicRole(d){
 const id=d?.player?.role_id,campaign=d?.room?.campaign_id;
 if(!id)return null;
 const r=campaign==='maitre'?window.IGR_HERITAGE_MAITRE_DATA?.ROLES?.find(x=>x.id===id):window.IGR_HERITAGE_PLAY?.publicRoles?.(campaign,7)?.find(x=>x.id===id);
 return r?{name:r.name,public:r.public||''}:null;
}
function readProjection(d){
 const key=binding(d,readSession());if(!key||privateCard?.key!==key)return null;
 const identity=publicRole(d);return identity?{...identity,secret:privateCard.secret,objective:privateCard.objective}:null;
}
function readLiveProjection(live,roleId){
 if(!live?.online||live.stage!=='reveal')return null;
 const s=readSession(),p=live.players?.[live.revealIndex];
 if(!p||p.roleId!==roleId)return null;
 return readProjection({room:{code:live.onlineRoomCode,campaign_id:live.campaignId,chapter:live.chapter,stage:'role_reading'},player:{id:p.id,role_id:p.roleId}});
}
async function loadProjection(d,s){
 const key=binding(d,s);if(!key)throw Error('heritage_projection_unavailable');
 const cached=readProjection(d);if(cached)return cached;
 const phase=d.room.stage,epoch=projectionEpoch;
 if(pending?.key===key&&pending.phase===phase)return pending.promise;
 const promise=(async()=>{
  const v=await rpc('igr_heritage_online_projection_v1',{p_code:s.code,p_player_token:s.token});
  if(epoch!==projectionEpoch||binding(d,s)!==key||v?.ok!==true||v.campaign!==d.room.campaign_id||Number(v.chapter)!==Number(d.room.chapter)||v.stage!==phase||v.own_role!==d.player.role_id||typeof v.role_card?.secret!=='string'||!v.role_card.secret.trim()||typeof v.role_card?.objective!=='string'||!v.role_card.objective.trim()||(!['reveal','finished'].includes(phase)&&Object.hasOwn(v,'base_outcome')))throw Error('heritage_projection_unavailable');
  privateCard={key,secret:v.role_card.secret,objective:v.role_card.objective};
  const card=readProjection(d);if(!card)throw Error('heritage_projection_unavailable');return card;
 })();
 pending={key,phase,promise};
 try{return await promise}finally{if(pending?.promise===promise)pending=null}
}
window.IGR_HERITAGE_PROJECTION_V1=Object.freeze({load:loadProjection,read:readProjection,readLive:readLiveProjection,publicRole,clear:clearProjection});

window.IGR_HERITAGE_CONTEXT_V71=Object.freeze({version:VERSION,snapshot,publish});
})();
