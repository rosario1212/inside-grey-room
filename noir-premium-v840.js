/* Noir Premium. Adds only decoration and public phase metadata to existing nodes. */
(()=>{
'use strict';
if(window.IGR_NOIR_PREMIUM)return;
const S=()=>{try{return typeof STATE!=='undefined'?STATE:window.STATE}catch(_){return window.STATE}};
const paths={
 card:['M4 4h16v16H4z','M8 9h4','M8 13h8','M8 17h5'],
 cycle:['M4 12a8 8 0 0 1 13-6l3 3','M20 4v5h-5','M20 12a8 8 0 0 1-13 6l-3-3','M4 20v-5h5'],
 search:['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z','m16 16 5 5'],
 chat:['M4 5h16v12H9l-5 4z','M8 9h8','M8 13h5'],
 folder:['M3 7h7l2 2h9v11H3z','M3 7V4h7l2 3h7'],
 video:['M3 6h13v12H3z','m16 10 5-3v10l-5-3'],
 users:['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z','M5 21v-3a7 7 0 0 1 14 0v3'],
 scale:['M12 3v17','M5 21h14','M4 7h16','m4 7-3 7h6l-3-7','m16 7-3 7h6l-3-7'],
 lock:['M6 10h12v11H6z','M8 10V7a4 4 0 0 1 8 0v3','M12 14v3'],
 note:['M5 3h14v18H5z','M8 8h8','M8 12h8','M8 16h5'],
 evidence:['M7 3h10l4 4v14H7z','M17 3v5h4','M3 7v14','M10 12h7','M10 16h7'],
 more:['M5 12h.01','M12 12h.01','M19 12h.01'],
 target:['M12 3v3','M12 18v3','M3 12h3','M18 12h3','M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z'],
 mic:['M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z','M5 11a7 7 0 0 0 14 0','M12 18v3','M8 21h8']
};
const tabs={card:'card',cycle:'cycle',investigation:'search',channel:'chat',timeline:'folder',video:'video',rules:'users',final52:'scale',lawyer:'scale',judicial:'scale',prosecutor:'scale',profiling:'note',field50:'search',expert50:'evidence',press50:'note',notes:'lock'};
function campaign(id,klass=''){
 const known=['cendres','kuroi','maitre','casino','omerta','cartel','terror','regime'];
 const k=known.find(x=>new RegExp('(?:^|\\s)hplay-theme-'+x+'(?:\\s|$)').test(klass));
 if(k)return k;
 if(!/^\d{3}$/.test(String(id)))return 'base';
 const n=Number(id);
 if(n>=21&&n<=25)return 'omerta';
 if(n>=26&&n<=28)return 'terror';
 if(n>=29&&n<=31)return 'cartel';
 if(n>=32&&n<=34)return 'regime';
 return 'base';
}
function sectionKind(node){
 if(node.closest('.igr-private-priority'))return 'target';
 if(node.closest('.danger-soft,.secret-alert'))return 'lock';
 return 'note';
}
function icon(node,kind){
 if(!node||!paths[kind])return;
 if(node.firstElementChild?.matches('.np-icon[data-np-icon="'+kind+'"]'))return;
 if(node.firstElementChild?.classList.contains('np-icon'))node.firstElementChild.remove();
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('class','np-icon');svg.setAttribute('data-np-icon',kind);svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 for(const d of paths[kind]){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);svg.append(p)}
 node.prepend(svg);
}
function patch(){
 const root=document.getElementById('app');if(!root)return;
 const s=S(),r=s?.sync?.room,main=root.querySelector('main,.home');
 if(!main)return;
 const id=['game','lobby','briefing','role','reveal'].includes(s?.view)?r?.scenario_id:'';
 const c=campaign(id,main.className||'');if(main.dataset.noirCampaign!==c)main.dataset.noirCampaign=c;
 const game=root.querySelector('main.game-v11');
 if(game){
  const phase=String(r?.phase||'');if(game.dataset.noirPhase!==phase)game.dataset.noirPhase=phase;
  const seconds=game.querySelector('.phase-clock')?.textContent?.trim().match(/^(\d+):(\d{2})$/);
  const urgent=seconds&&Number(seconds[1])*60+Number(seconds[2])<=30&&Number(seconds[1])*60+Number(seconds[2])>0?'true':'false';
  if(game.dataset.noirUrgent!==urgent)game.dataset.noirUrgent=urgent;
  const cycle=Number(r?.cycle)||0,head=game.querySelector('.game-head-v11 .kicker');
  if(head&&cycle>=1&&cycle<=3){
   let meter=head.querySelector('.np-cycle-meter');
   if(!meter){meter=document.createElement('span');meter.className='np-cycle-meter';meter.setAttribute('aria-hidden','true');for(let i=0;i<3;i++)meter.append(document.createElement('i'));head.append(meter)}
   [...meter.children].forEach((e,i)=>{const value=String(i<cycle);if(e.dataset.filled!==value)e.dataset.filled=value});
  }
  for(const b of game.querySelectorAll('.tabs-v11 .tab[data-view]'))icon(b,tabs[b.dataset.view]||'note');
  icon(game.querySelector('.igr838-more-btn'),'more');
  icon(game.querySelector('#igr830InterviewEvidence>summary'),'evidence');
  const groups={'igr634-evidence':'evidence','igr634-actions':'cycle','igr634-notebook':'note','igr634-personal':'lock'};
  for(const [id,kind] of Object.entries(groups))icon(game.querySelector('#'+id+'>summary'),kind);
  icon(game.querySelector('#igr835Spotlight .igr835-eyebrow'),phase==='interrogation'?'mic':'users');
 }
 for(const n of root.querySelectorAll('.private-card-v11 .private-block>h4,.private-card-v11 .private-block>summary,.private-card-v11 .igr-private-priority>b'))icon(n,sectionKind(n));
}
window.IGR_NOIR_PREMIUM=Object.freeze({campaign,tabs,patch});
if(typeof document==='undefined'||typeof window.addEventListener!=='function')return;
let pending=false;
function queue(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;patch()})}
function boot(){const root=document.getElementById('app');if(!root)return;new MutationObserver(queue).observe(root,{childList:true,subtree:true,characterData:true});window.addEventListener('igr:sync',queue,{passive:true});queue()}
if(document.readyState==='complete')boot();else window.addEventListener('load',boot,{once:true});
})();
