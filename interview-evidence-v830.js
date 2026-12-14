/* Two official pieces per interview; server remains authoritative. */
(()=>{
'use strict';
const RPC='igr_v830_interview_evidence',ID='igr830InterviewEvidence';
const FINAL=new Set(['final_audience','final_suspect_defenses','final_lawyer_opinions','locking','judge_speech','judge_integrity_vote','final_debrief','provisional_orals','provisional_lock','defense']);
const EXCLUDED=new Set(['021','022','023','024','025','029','031']);
const tr=(fr,en)=>window.IGR_LOCALE==='en'?en:fr;
const S=()=>{try{return typeof STATE!=='undefined'?STATE:window.STATE}catch(_){return window.STATE}};
function scope(s){
 const r=s?.sync?.room,p=s?.sync?.player,id=String(r?.scenario_id||'');
 if(s?.view!=='game'||!s.token||!p?.id||r?.status!=='playing'||!/^\d{3}$/.test(id)||id<'001'||id>'034'||EXCLUDED.has(id))return '';
 if(r.phase!=='interrogation'&&!FINAL.has(r.phase))return '';
 if(r.phase==='interrogation'&&!['enqueteur','analyste','maitre','suspect'].includes(p.public_role))return '';
 if(r.phase==='interrogation'&&p.public_role==='suspect'&&String(r.state?.current_target)!==String(p.id))return '';
 return JSON.stringify([r.code||s.room,r.scenario_id,p.id,p.public_role,r.state?.match_no||1,r.cycle,r.phase,r.phase_started_at,r.state?.current_target||'']);
}
function canSend(d,id){return d?.active===true&&d.can_present===true&&typeof d.session_id==='string'&&d.presented.length<2&&d.available.some(x=>x.id===id)&&!d.presented.some(x=>x.id===id)}
window.IGR_INTERVIEW_EVIDENCE_V830=Object.freeze({scope,canSend});
if(typeof window.setInterval!=='function'||typeof document.querySelector!=='function')return;
let key='',data=null,selected='',opened=false,busy=false,writing=false,serial=0,next=0,signature='',message='';
function el(tag,text,klass){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(klass)n.className=klass;return n}
function scoped(){
 const k=scope(S());
 if(k!==key){key=k;data=null;selected='';opened=false;busy=false;writing=false;serial++;next=0;signature='';message='';document.getElementById(ID)?.remove()}
 return k;
}
function card(p,history){const c=el('div',undefined,'private-block');c.style.margin='8px 0';if(history)c.append(el('small',tr('Cycle ','Cycle ')+p.cycle+' · '+p.target+' · '+p.ordinal+'/2'));c.append(el('strong',p.title),el('p',p.text));return c}
function updateSelection(panel,select){
 const preview=panel.querySelector('[data-igr876-preview]'),button=panel.querySelector('[data-igr876-submit]');
 const piece=data?.available?.find(x=>x.id===select.value);
 if(preview){preview.replaceChildren();if(piece)preview.append(card(piece,false))}
 if(button)button.disabled=writing||!canSend(data,select.value);
}
function mount(){
 if(!scoped()||!data||(!data.active&&!data.history)||(data.history&&!data.presented.length)){document.getElementById(ID)?.remove();signature='';return}
 const host=document.querySelector('.phase-strip');if(!host)return;
 const sig=JSON.stringify([key,data,selected,writing,opened,message]),prev=document.getElementById(ID);if(prev&&sig===signature)return;
 const priorPicker=prev?.querySelector('select');
 const panel=el('details',undefined,'igr634-group');panel.id=ID;panel.open=opened;panel.style.margin='10px 0';
 const title=data.history?tr('Pièces présentées aux interrogatoires','Documents presented during interviews'):(data.can_present?tr('Présenter une preuve au suspect','Present evidence to suspect'):tr('Pièces présentées','Presented evidence'))+' · '+data.presented.length+'/2';
 panel.append(el('summary',title,'igr634-summary'));
 const body=el('div',undefined,'igr634-body');panel.append(body);
 body.append(el('p',data.history?tr('Historique des documents déjà publics.','History of already public documents.'):tr('Confronte le suspect aux pièces officielles déjà publiées (2 maximum). La discussion orale reste libre.','Challenge the suspect with already published official documents (2 maximum). Oral discussion remains unrestricted.')));
 for(const p of data.presented)body.append(card(p,data.history));
 if(data.can_present&&data.presented.length<2){
  if(!data.available.length)body.append(el('p',tr('Aucune pièce déjà publiée. Les communications officielles se font dans le Dossier commun.','No document already released. Use the Shared case file for official disclosures.')));
  else{
   const label=el('label',tr('Choisir une pièce déjà publique','Choose an already public document'));label.htmlFor='igr830EvidenceSelect';
   const select=el('select');select.id='igr830EvidenceSelect';const placeholder=el('option',tr('Sélectionner…','Select…'));placeholder.value='';select.append(placeholder);
   for(const p of data.available){const o=el('option',p.title);o.value=p.id;select.append(o)}
   if(!data.available.some(x=>x.id===selected))selected='';
   select.value=selected;select.disabled=writing;
   body.append(label,select);
   const preview=el('div');preview.dataset.igr876Preview='1';body.append(preview);
   const button=el('button',writing?tr('Envoi…','Sending…'):tr('Présenter officiellement','Present officially'),'btn primary');
   button.type='button';button.dataset.igr876Submit='1';button.onclick=()=>{if(!writing&&canSend(data,selected))void request(selected)};body.append(button);
   updateSelection(panel,select);
   select.onchange=()=>{selected=select.value;opened=true;updateSelection(panel,select);signature=JSON.stringify([key,data,selected,writing,opened,message])};
  }
 }
 if(message)body.append(el('p',message));
 panel.addEventListener('toggle',()=>{if(document.getElementById(ID)===panel){opened=panel.open;signature=JSON.stringify([key,data,selected,writing,opened,message])}});
 // Reuse the native picker when its authorized options are unchanged.
 // The selection and submit button still reflect the current server data.
 const freshPicker=panel.querySelector('select');
 if(priorPicker&&freshPicker&&priorPicker.innerHTML===freshPicker.innerHTML){
  const focused=document.activeElement===priorPicker;
  priorPicker.value=freshPicker.value;priorPicker.disabled=freshPicker.disabled;
  // Handler must read the retained element, not the detached fresh picker.
  priorPicker.onchange=()=>{selected=priorPicker.value;opened=true;updateSelection(panel,priorPicker);signature=JSON.stringify([key,data,selected,writing,opened,message])};
  freshPicker.replaceWith(priorPicker);
  if(prev)prev.replaceWith(panel);else host.after(panel);
  if(focused&&!priorPicker.disabled)priorPicker.focus({preventScroll:true});
 }else if(prev)prev.replaceWith(panel);else host.after(panel);
 signature=JSON.stringify([key,data,selected,writing,opened,message]);
}
async function request(id){
 const k=scoped(),s=S();if(!k||typeof window.rpc!=='function'||(id?(writing||!canSend(data,id)):busy))return;
 const ticket=++serial;busy=true;writing=!!id;if(id){message='';mount()}
 try{
  const result=await window.rpc(RPC,{p_code:s.room||s.sync.room.code,p_player_token:s.token,p_session_id:id?data.session_id:null,p_event_id:id||null});
  if(ticket!==serial||scope(S())!==k)return;
  if(!result||!Array.isArray(result.presented)||!Array.isArray(result.available))throw Error('invalid response');
  if(result.active&&(!data&&result.can_present||result.presented.length>(data?.presented?.length||0)))opened=true;
  data=result;if(id){selected='';opened=true;message=''}
 }catch(_){if(ticket===serial&&scope(S())===k&&id)message=tr('Présentation non confirmée. Vérifie après synchronisation.','Presentation not confirmed. Check after synchronization.')}
 finally{if(ticket===serial){busy=false;writing=false;next=Date.now()+(id?250:1500);mount()}}
}
window.setInterval(()=>{if(!scoped())return;mount();if(!document.hidden&&!busy&&Date.now()>=next)void request(null)},500);
})();
