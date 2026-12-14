/* Psychological Noir — decorate existing public DOM only; never read secret roles or facts. */
(()=>{
'use strict';
if(window.IGR_PSYCHOLOGICAL_NOIR)return;
const S=()=>{try{return typeof STATE!=='undefined'?STATE:window.STATE}catch(_){return window.STATE}};
const p={landmark:['M3 9 12 3l9 6H3zM5 10v8M10 10v8M14 10v8M19 10v8M3 21h18'],briefcase:['M3 7h18v14H3zM8 7V4h8v3M3 13h18M10 12v3h4v-3'],eye:['M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z','M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],microscope:['M9 3h4v8H9zM11 11v3M7 21h14M16 7a7 7 0 0 1-3 13H7M4 16h8'],newspaper:['M4 4h16v16H4zM8 8h4v4H8zM15 8h2M15 12h2M8 16h9'],shieldcheck:['M12 2l9 4v6c0 5-4 8-9 10-5-2-9-5-9-10V6z','m8 12 3 3 5-5'],settings:['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z','M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2'],plus:['M12 5v14M5 12h14'],people:['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2','M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z','M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8'],chart:['M4 20v-5M10 20V9M16 20V4M22 20v-8'],fingerprint:['M3 12a9 9 0 0 1 18 0M6 14v-2a6 6 0 0 1 12 0v3M9 19v-7a3 3 0 0 1 6 0v6M12 12v10M3 16v2M21 16v2'],shuffle:['M3 5h3l12 14h3M17 15l4 4-4 4M3 19h3l4-5M14 10l4-5h3M17 1l4 4-4 4'],shield:['M12 2l9 4v6c0 5-4 8-9 10-5-2-9-5-9-10V6z'],play:['m8 4 12 8-12 8z'],join:['M12 5h8v14h-8','M3 12h12','m10 7 5 5-5 5'],book:['M12 5q-4-3-9-1v15q5-2 9 1 4-3 9-1V4q-5-2-9 1z','M12 5v15'],user:['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z','M5 21v-3a7 7 0 0 1 14 0v3'],heritage:["M12 2 21 6v6c0 5-4 8-9 10-5-2-9-5-9-10V6z","M7 9h10M7 12h10M9 15h6"],identity:["M3 5h18v14H3z","M6 9h5v6H6z","M14 9h4M14 12h4M14 15h3"],card:['M4 4h16v16H4z','M8 9h4M8 13h8M8 17h5'],cycle:['M4 12a8 8 0 0 1 13-6l3 3','M20 4v5h-5','M20 12a8 8 0 0 1-13 6l-3-3','M4 20v-5h5'],search:['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z','m16 16 5 5'],chat:['M4 5h16v12H9l-5 4z','M8 9h8M8 13h5'],folder:['M3 7h7l2 2h9v11H3z'],video:['M3 6h13v12H3z','m16 10 5-3v10l-5-3'],scale:['M12 3v18M8 21h8M5 7h14','M5 7 2 14h6L5 7ZM19 7l-3 7h6l-3-7Z'],lock:['M6 10h12v11H6z','M8 10V7a4 4 0 0 1 8 0v3','M12 14v3'],note:['M5 3h14v18H5z','M8 8h8M8 12h8M8 16h5'],evidence:['M7 3h10l4 4v14H7z','M17 3v5h4M3 7v14M10 12h7M10 16h7'],more:['M5 12h.01M12 12h.01M19 12h.01'],target:['M12 3v3M12 18v3M3 12h3M18 12h3','M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z'],mic:['M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z','M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8']};
const tabs={card:'card',cycle:'cycle',investigation:'search',channel:'chat',timeline:'folder',video:'video',rules:'user',final52:'scale',lawyer:'briefcase',judicial:'scale',prosecutor:'landmark',profiling:'note',field50:'search',expert50:'evidence',press50:'note',notes:'lock'};
function family(id,cls=''){
 const k=['cendres','kuroi','maitre','casino','omerta','cartel','terror','regime'].find(x=>new RegExp('(?:^|\\s)hplay-theme-'+x+'(?:\\s|$)').test(cls));if(k)return k;
 const n=/^\d{3}$/.test(String(id))?Number(id):0;
 return n>=21&&n<=25?'omerta':n>=26&&n<=28?'terror':n>=29&&n<=31?'cartel':n>=32&&n<=34?'regime':'base';
}
function glyphMatches(svg,kind){
 return !!svg?.matches('.pn-icon[data-pn-icon="'+kind+'"]')&&svg.childElementCount===p[kind]?.length&&[...svg.children].every((path,i)=>path.localName==='path'&&path.getAttribute('d')===p[kind][i]);
}
function add(node,kind,replace=false){
 if(!node||!p[kind])return;
 const icons=[...node.children].filter(el=>el.matches('svg.pn-icon'));
 const existing=icons.find(el=>glyphMatches(el,kind));
 if(existing){
  if(replace){if(node.childNodes.length!==1||node.firstChild!==existing)node.replaceChildren(existing)}
  else{for(const icon of icons)if(icon!==existing)icon.remove();if(node.firstChild!==existing)node.prepend(existing)}
  return;
 }
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('class','pn-icon');svg.setAttribute('data-pn-icon',kind);svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 for(const d of p[kind]){const path=document.createElementNS(ns,'path');path.setAttribute('d',d);svg.append(path)}
 if(replace)node.replaceChildren(svg);else{for(const icon of icons)icon.remove();node.prepend(svg)}
}
function patch(){
 const root=document.getElementById('app');if(!root)return;
 const s=S(),r=s?.sync?.room,main=root.querySelector('main,.home');
 if(!main)return;
 const id=['game','lobby','briefing','role','reveal'].includes(s?.view)?r?.scenario_id:'';
 const f=family(id,main.className||'');if(main.dataset.pnFamily!==f)main.dataset.pnFamily=f;
 const home=root.querySelector('.home-actions');
 if(home)for(const action of home.querySelectorAll('.home-action')){
  const handler=action.getAttribute('onclick')||'';
  const kind=handler.includes('goCreate')?'plus':handler.includes('goJoin')?'join':handler.includes('goRules')?'book':handler.includes('goProfile')?'user':action.matches('.heritage-premium-home-action,.heritage-home-action')?'heritage':null;
  // These two shortcuts render their final image synchronously, outside the SVG decorator.
  if(kind==='book'||kind==='user')continue;
  if(kind)add(action.querySelector('.icon'),kind,true);
 }

 if(home){
  const heritage=home.querySelector('.heritage-premium-home-action');
  if(heritage)heritage.classList.add('igr844-heritage');
  const resume=home.querySelector('button[onclick*="resumeSession"]');
  if(resume){resume.classList.add('igr843-resume');add(resume,'play')}
  home.classList.toggle('igr843-has-resume',!!resume);
 }
 const hub=root.querySelector('main.hplay-hub');
 if(hub)for(const card of hub.querySelectorAll('.hplay-hub-grid>button.hplay-campaign-card:not(.casino-entry)')){
  const body=card.querySelector('.hplay-campaign-body');
  if(!body||body.querySelector('.igr843-campaign-name, :scope > strong'))continue;
  const key=card.dataset.hpCampaign||(['cendres','kuroi','maitre'].find(k=>card.classList.contains('hplay-theme-'+k)))||'';
  const title={cendres:'Cendres',kuroi:'Kuroi',maitre:'Maîtres'}[key]||'';
  if(title){const name=document.createElement('strong');name.className='igr843-campaign-name';name.textContent=title;body.prepend(name)}
 }
 const roles={enqueteur:'search',analyste:'chart',suspect:'fingerprint',juge:'scale',procureur:'landmark',maitre:'briefcase',temoin:'eye',avocat:'briefcase',associato:'people',uomo_d_onore:'shieldcheck',contabile:'chart',caporegime:'shield',consigliere:'book',expert:'microscope',journaliste:'newspaper',inspecteur:'shieldcheck',officier_liaison:'shield',officier:'shieldcheck',don:'shield'};
 for(const b of root.querySelectorAll('.lobby-v11 .igr-role-option > .role-choice-card[data-role-id]')){
  add(b.querySelector('span>b'),roles[b.dataset.roleId]||'user');
 }
 for(const b of root.querySelectorAll('.lobby-v11 .random-role-card,.lobby-v11 .igr-random-role-cta'))add(b.querySelector('span>b'),'shuffle');
 const g=root.querySelector('main.game-v11');
 if(g){
  const phase=String(r?.phase||'');if(g.dataset.pnPhase!==phase)g.dataset.pnPhase=phase;
  const m=g.querySelector('.phase-clock')?.textContent?.trim().match(/^(\d+):(\d{2})$/);
  const urgent=String(!!m&&Number(m[1])*60+Number(m[2])<=30&&Number(m[1])*60+Number(m[2])>0);
  if(g.dataset.pnUrgent!==urgent)g.dataset.pnUrgent=urgent;
  for(const b of g.querySelectorAll('.tabs-v11 .tab[data-view]'))add(b,tabs[b.dataset.view]||'note');
  const banner=g.querySelector('#igr835Spotlight');
  if(banner){
   const target=phase==='interrogation'?String(r?.state?.current_target||''):'';
   const player=target&&s?.sync?.players?.find(p=>String(p.id)===target);
   let portrait=banner.querySelector('.igr843-portrait');
   if(!player){portrait?.remove()}
   else{
    let src='';
    try{if(typeof avatarSource==='function')src=avatarSource(player.id)||''}catch(_){}
    // Only the canonical, already-authorized room avatar cache; never arbitrary remote URLs.
    if(!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src))src='';
    if(!portrait){
     portrait=document.createElement('span');portrait.className='igr843-portrait';portrait.setAttribute('aria-hidden','true');banner.prepend(portrait);
    }
    if(portrait.dataset.player!==target||portrait._igr843Source!==src){
     portrait.dataset.player=target;portrait._igr843Source=src;portrait.replaceChildren();
     if(src){
      const img=document.createElement('img');img.alt='';img.src=src;
      img.addEventListener('error',()=>{img.remove();add(portrait,'user',true)},{once:true});portrait.append(img);
     }else add(portrait,'user',true);
    }
   }
  }
  add(g.querySelector('.igr838-more-btn'),'more');add(g.querySelector('#igr830InterviewEvidence>summary'),'evidence');
  add(g.querySelector('#igr835Spotlight .igr835-eyebrow'),phase==='interrogation'?'mic':'user');
  for(const [id,k] of Object.entries({'igr634-evidence':'evidence','igr634-actions':'cycle','igr634-notebook':'note','igr634-personal':'lock'}))add(g.querySelector('#'+id+'>summary'),k);
 }
 for(const n of root.querySelectorAll('.private-card-v11 .private-block>h4,.private-card-v11 .private-block>summary,.private-card-v11 .igr-private-priority>b'))add(n,n.closest('.igr-private-priority')?'target':n.closest('.danger-soft,.secret-alert')?'lock':'note');
}
/* V848: public role details in a native dialog; the lobby grid never expands. */
function showRoleSheet(summary){
 const details=summary.closest('.igr-role-more'),row=details?.closest('.igr-role-option');
 const source=details?.querySelector('p'),heading=row?.querySelector('.role-choice-card span>b');
 if(!source||!heading||typeof HTMLDialogElement==='undefined')return false;
 const old=document.getElementById('igr848RoleSheet');if(old){old.close();old.remove()}
 const dialog=document.createElement('dialog');dialog.id='igr848RoleSheet';const theme=row.closest('.lobby-v11')?.dataset.igrLobbyTheme;if(theme)dialog.dataset.igrLobbyTheme=theme;dialog.setAttribute('aria-labelledby','igr848RoleTitle');
 const kicker=document.createElement('div');kicker.className='igr848-sheet-kicker';kicker.textContent='FICHE PUBLIQUE · RÔLE';
 const title=document.createElement('h2');title.id='igr848RoleTitle';title.textContent=heading.textContent.trim();
 const activity=row.querySelector('.igr50-activity');const meta=document.createElement('p');meta.className='igr848-sheet-meta';meta.textContent=activity?.textContent||'';
 const body=document.createElement('p');body.className='igr848-sheet-body';body.textContent=source.textContent;
 const close=document.createElement('button');close.type='button';close.textContent='Fermer';close.className='igr848-sheet-close';close.autofocus=true;
 dialog.append(kicker,title);if(meta.textContent)dialog.append(meta);dialog.append(body,close);
 const y=window.scrollY;document.body.append(dialog);
 close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>{dialog.remove();if(summary.isConnected){summary.focus({preventScroll:true});if(Math.abs(window.scrollY-y)>1)window.scrollTo({top:y,left:0,behavior:'instant'})}},{once:true});
 try{dialog.showModal();return true}catch(_){dialog.remove();return false}
}
if(typeof document!=='undefined')document.addEventListener('click',e=>{const summary=e.target.closest?.('.lobby-v11 .igr-role-more>summary');if(summary&&showRoleSheet(summary)){e.preventDefault();e.stopPropagation()}});
window.IGR_PSYCHOLOGICAL_NOIR=Object.freeze({family,tabs,patch});
if(typeof document==='undefined'||typeof window.addEventListener!=='function')return;
let queued=false;
function queue(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;patch()})}
function boot(){const root=document.getElementById('app');if(!root)return;new MutationObserver(changes=>{if(changes.some(m=>{const target=m.target.nodeType===1?m.target:m.target.parentElement;const icon=target?.closest?.('.home-actions .home-action .icon');if(icon){const svg=icon.firstElementChild,kind=svg?.dataset?.pnIcon;if(icon.childNodes.length!==1||!kind||!p[kind]||!glyphMatches(svg,kind))return true;}return [...m.addedNodes].some(n=>n.nodeType===1&&!n.matches?.('.pn-icon,.pn-icon *, .igr843-portrait')&&(n.matches?.('.home-action,.role-choice-card,.hplay-campaign-card,main,.app,#igr835Spotlight')||n.querySelector?.('.home-action,.role-choice-card,.hplay-campaign-card,main,#igr835Spotlight')))}))queue()}).observe(root,{childList:true,characterData:true,subtree:true});window.addEventListener('igr:sync',queue,{passive:true});window.addEventListener('pageshow',queue,{passive:true});queue()}
if(document.readyState==='complete')boot();else window.addEventListener('load',boot,{once:true});
})();


/* V873 — one authored objective, no redundant defence. Presentation only;
   never infer a fact, alter a winning condition or touch a playable control. */
(()=>{
'use strict';
if(window.IGR_LIVE_ERGONOMICS_V873)return;
const norm=value=>String(value??'').normalize('NFC').toLocaleLowerCase('fr')
 .replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'');
const objectiveLabels=new Set(['objectif','ton objectif','comment tu gagnes','objective','your objective','how you win']);
const defenseLabels=new Set(['ta défense','your defence','your defense','defence','defense']);
const adviceLabels=new Set(['conseils facultatifs (pas des preuves)','optional advice (not evidence)']);
const titleNodes='h4,summary,b,small';
const blockSelector='details,.private-block,.role-summary,.igr-private-priority';
const protectedSelector='button,input,textarea,select,form,a,[onclick],[role="button"],.igr-spy-private-mission,.secret-alert';
const kind=label=>objectiveLabels.has(label)?'objective':defenseLabels.has(label)?'defence':adviceLabels.has(label)?'advice':'';
function titleOf(block){
 return norm(block.querySelector(':scope > h4,:scope > summary,:scope > b,:scope > small')?.textContent);
}
function copyKey(block){
 const clone=block.cloneNode(true);
 for(const node of clone.querySelectorAll(titleNodes))if(kind(norm(node.textContent)))node.remove();
 // A shortened lead followed by its own full text is one authored passage.
 // Compare the full text, never merely the teaser or a similarity score.
 for(const detail of clone.querySelectorAll('details.igr774-detail')){
  const full=detail.querySelector('p'),lead=detail.previousElementSibling;
  if(!full||!lead?.matches('p'))continue;
  const prefix=norm(lead.textContent).replace(/…$|\.\.\.$/,'').trim();
  if(prefix&&norm(full.textContent).startsWith(prefix)){lead.replaceWith(full.cloneNode(true));detail.remove()}
 }
 for(const icon of clone.querySelectorAll('svg,[aria-hidden="true"]'))icon.remove();
 return norm(clone.textContent);
}
function cleanCard(card){
 if(!card?.matches('.private-card-v11'))return;
 const candidates=[];
 for(const block of card.querySelectorAll(blockSelector)){
  if(block.closest('.igr-spy-private-mission,.secret-alert')||block.querySelector(protectedSelector))continue;
  const label=kind(titleOf(block));
  if(!label)continue;
  // An advice container may also hold distinct conversation questions. Only
  // exact whole-text duplicates of known objective/defence blocks are removed.
  const key=copyKey(block);if(!key)continue;
  candidates.push({block,label,key,rank:label==='objective'?(block.matches('.igr-private-priority')?0:1):label==='advice'?2:3});
 }
 const groups=new Map();
 for(const entry of candidates){
  if(!groups.has(entry.key))groups.set(entry.key,[]);
  groups.get(entry.key).push(entry);
 }
 for(const group of groups.values()){
  if(group.length<2)continue;
  // An enclosing section that is just a duplicate of its own child is not
  // a separate fact; retain the outermost viable section unless an explicit
  // canonical objective in a separate branch wins.
  const outer=group.filter(entry=>!group.some(other=>other!==entry&&other.block.contains(entry.block)));
  if(outer.length<2)continue;
  outer.sort((a,b)=>a.rank-b.rank);
  const keep=outer[0].block;
  for(const {block} of outer.slice(1))if(block.parentElement&&!block.contains(keep)&&!keep.contains(block))block.remove();
 }
 // Remove an optional shell left empty after an exact duplicate was deleted.
 for(const block of [...card.querySelectorAll('details')].reverse()){
  if(!kind(titleOf(block))||block.querySelector(protectedSelector))continue;
  if(!copyKey(block))block.remove();
 }
}
function patch(root=document.getElementById('app')){
 if(root)for(const card of root.querySelectorAll('.private-card-v11'))cleanCard(card);
}
function boot(){
 const root=document.getElementById('app');if(!root)return;
 const original=window.privateCardHtml;
 if(typeof original==='function'){
  const wrapped=function(){
   const html=original.apply(this,arguments);
   if(typeof html!=='string'||!html.includes('private-card-v11'))return html;
   const template=document.createElement('template');template.innerHTML=html;
   patch(template.content);return template.innerHTML;
  };
  window.privateCardHtml=wrapped;
  try{privateCardHtml=wrapped}catch(_){}
 }
 // Older campaign decorators may append legacy summaries after rendering.
 // Observe only changes in a private card or newly attached card subtrees.
 let queued=false;
 const schedule=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;patch(root)})};
 new MutationObserver(records=>{
  if(records.some(record=>record.target.closest?.('.private-card-v11')||
   [...record.addedNodes].some(node=>node.nodeType===1&&(node.matches('.private-card-v11')||node.querySelector('.private-card-v11')))))schedule();
 }).observe(root,{childList:true,subtree:true});
 patch(root);
}
window.IGR_LIVE_ERGONOMICS_V873=Object.freeze({cleanCard,patch});
if(typeof document==='undefined')return;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
