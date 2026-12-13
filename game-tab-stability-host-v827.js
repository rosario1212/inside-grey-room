/* v827: stable in-game tabs + investigator-only stopping of interviews/confrontations */
(()=>{
'use strict';
if(window.IGR_GAME_TABS_HOST_V827)return;
const root=()=>document.getElementById('app');
const S=()=>{try{return typeof STATE!=='undefined'?STATE:window.STATE;}catch(_){return window.STATE;}};
const game=()=>root()?.querySelector('main.game-v11');
const room=()=>S()?.sync?.room;
const investigator=()=>room()?.status==='playing' && (S()?.sync?.player?.public_role||S()?.role)==='enqueteur';
const en=()=>window.IGR_LOCALE==='en';
let finishing=false;
const legacySetTab=window.setTab;
if(typeof legacySetTab==='function')window.setTab=function(tab){
 if(!game()||typeof window.renderGame!=='function'||typeof window.saveSession!=='function')
   return legacySetTab.apply(this,arguments);
 if(S()?.tab===tab)return;
 const navBefore=game()?.querySelector('.tabs-v11'),x=navBefore?.scrollLeft||0;
 const before=navBefore?.getBoundingClientRect(),railTop=navBefore?.scrollTop||0;
 const focused=navBefore?.contains?.(document.activeElement);
 // A real tab change may shorten the page; do not add a phantom minimum
 // height or launch delayed scroll corrections that override the next tap.
 S().tab=tab;
 window.saveSession();
 window.renderGame();
 const nav=game()?.querySelector('.tabs-v11');
 if(nav){
   nav.scrollLeft=x;nav.scrollTop=railTop;
   const active=nav.querySelector?.('.tab.active');
   if(active){
     const bounds=nav.getBoundingClientRect(),item=active.getBoundingClientRect();
     if(item.left<bounds.left)nav.scrollLeft-=bounds.left-item.left;
     else if(item.right>bounds.right)nav.scrollLeft+=item.right-bounds.right;
     if(item.top<bounds.top)nav.scrollTop-=bounds.top-item.top;
     else if(item.bottom>bounds.bottom)nav.scrollTop+=item.bottom-bounds.bottom;
     if(focused)active.focus({preventScroll:true});
   }
   // Keep the navigation in view without centring or focusing an unrelated action.
   if(before&&before.bottom>0&&before.top<innerHeight){
     const after=nav.getBoundingClientRect();
     const delta=after.top-before.top;
     if(Math.abs(delta)>2)window.scrollTo({top:Math.max(0,window.scrollY+delta),left:0,behavior:'instant'});
   }
 }
};
const legacyPanel=window.renderInvestigationTab;
if(typeof legacyPanel==='function'){
 window.renderInvestigationTab=function(){
   const out=String(legacyPanel.apply(this,arguments)||'');
   if(!investigator()||room()?.phase!=='event_confrontation')return out;
   const label=en()?'End confrontation':'Terminer la confrontation';
   return out+'<section class="action-section igr827-investigator-controls"><button type="button" class="btn danger block" onclick="igr827InvestigatorEndConfrontation()">'+label+'</button></section>';
 };
}
// The investigator already has the canonical, server-authorized
// endInterrogation() control. No host token is required or exposed.
window.igr827InvestigatorEndConfrontation=async function(){
 if(finishing||!investigator()||room()?.phase!=='event_confrontation')return;
 const title=en()?'End this confrontation?':'Terminer cette confrontation ?';
 const detail=en()?'This confrontation will end for everybody, and will count toward the cycle limit.':
   'La confrontation prendra fin pour tous et restera comptabilisée dans le cycle.';
 const accepted=typeof window.appConfirm==='function'
   ? await window.appConfirm({title,text:detail,confirmLabel:en()?'End now':'Terminer maintenant'})
   : window.confirm(title+'\n'+detail);
 if(!accepted||!investigator()||room()?.phase!=='event_confrontation')return;
 finishing=true;
 try{
   await window.rpc('igr_v827_end_confrontation',{p_code:S().room,p_player_token:S().token});
   await window.syncNow(true);
 }catch(error){
   console.error('[IGR v827] investigator confrontation end',error);
   if(typeof window.toast==='function')window.toast(error?.message||(en()?'Unable to end this confrontation.':'Impossible de terminer cette confrontation.'));
 }finally{finishing=false;}
};
// Host remains sole owner of "Étape suivante", but must not use
// this shortcut to replace an investigator's live conversation controls.
const originalCanAdvance=window.phaseCanAdvance;
if(typeof originalCanAdvance==='function')window.phaseCanAdvance=function(){
 if(['interrogation','event_confrontation'].includes(room()?.phase))return false;
 // v830: final ballots are individual decisions. The host has no
 // shortcut to reveal a reconstruction before the required votes exist.
 if(room()?.phase==='locking'&&
   (room()?.state?.v52_final_reassessment===true||
    room()?.state?.v52_final_reassessment==='true'))return false;
 return originalCanAdvance.apply(this,arguments);
};
const legacyInstruction=window.phaseInstruction;
if(typeof legacyInstruction==='function')window.phaseInstruction=function(){
 const text=legacyInstruction.apply(this,arguments);
 return typeof text==='string'?text.replace('Aucun arrêt anticipé.',"L'Enquêteur peut arrêter cet interrogatoire avant la fin."):text;
};
window.IGR_GAME_TABS_HOST_V827=Object.freeze({version:'827.1',investigatorEnds:true,hostSkips:true});
})();