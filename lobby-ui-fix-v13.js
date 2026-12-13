/* Inside Grey Room — v13.3 lobby navigation + settings access + base-role visual fix
   - Adds real back-to-scenarios and settings actions from the role-selection lobby.
   - Opens the existing Settings modal without leaving or resetting the current room.
   - Returns to the scenario list at the scenario/scroll position previously consulted.
   - Keeps scenarios 001–020 strictly neutral: OMERTÀ red cannot leak into base role selection.
*/
(()=>{
  'use strict';

  const OMERTA_IDS=new Set(['021','022','023','024','025']);
  const BASE_IDS=new Set(Array.from({length:20},(_,i)=>String(i+1).padStart(3,'0')));
  const THEME_CLASSES=['igr-theme-omerta','igr-theme-terror','igr-theme-cartel','igr-theme-regime'];
  let enhancing=false,enhanceQueued=false;

  const currentScenarioId=()=>String(
    document.querySelector('.lobby-v11[data-igr-scenario-id]')?.dataset.igrScenarioId ||
    STATE?.sync?.room?.scenario_id ||
    STATE?.scenarioId ||
    STATE?.selectedScenario || ''
  );

  function isLobbyVisible(){
    return !!document.querySelector('.role-choice-zone') && !!STATE?.room;
  }

  function setText(node,value){if(node && node.textContent!==value)node.textContent=value}
  function setAttribute(node,name,value){if(node && node.getAttribute(name)!==value)node.setAttribute(name,value)}
  function removeClasses(node,names){
    const present=names.filter(name=>node?.classList.contains(name));
    if(present.length)node.classList.remove(...present);
  }

  function syncLobbyTheme(){
    const sid=currentScenarioId();
    const base=BASE_IDS.has(sid) && isLobbyVisible();
    const omerta=OMERTA_IDS.has(sid) && isLobbyVisible();
    const body=document.body;
    if(!body)return;

    body.classList.toggle('igr-v13-base-lobby',base);

    const zone=document.querySelector('.role-choice-zone');
    if(zone){
      zone.classList.toggle('is-base-scenario',base);
      zone.classList.toggle('is-omerta-scenario',omerta);
    }

    const panel=zone?.closest('.lobby-v11');
    if(panel && isLobbyVisible()){
      const theme=lobbyThemeForScenario(sid);
      setAttribute(panel,'data-igr-lobby-theme',theme);
      for(const name of THEME_CLASSES)body.classList.toggle(name,name===`igr-theme-${theme}`);
      removeClasses(document.documentElement,[...THEME_CLASSES,'igr-omerta-active']);
      if(!omerta)removeClasses(body,['igr-omerta-active']);
      const random=zone.querySelector('.igr-random-role-cta,.random-role-card');
      random?.classList.toggle('is-omerta',omerta);
      random?.classList.toggle('is-base',!omerta);
    }
  }

  function stopRoomForScenarioReturn(){
    try{stopRoomWatcher?.()}catch(_){ }
    try{connectionStatus?.(false)}catch(_){ }
    try{VIDEO.lastSignalId=0}catch(_){ }
    try{cancelBriefingVoice?.()}catch(_){ }
    try{AVATARS.map.clear();AVATARS.sig=''}catch(_){ }
    try{
      if(VIDEO.poller){clearInterval(VIDEO.poller);VIDEO.poller=null}
      VIDEO.localStream?.getTracks?.().forEach(track=>{try{track.stop()}catch(_){}});
      VIDEO.localStream=null;
    }catch(_){ }
    try{closeAllPeers?.()}catch(_){ }
  }

  function returnToScenarioList(){
    const sid=currentScenarioId() || '001';
    const savedY=Number(STATE?.createListScrollY);
    if(STATE?.view==='create-list'&&!STATE?.room)return;
    const html=document.documentElement;
    html.classList.add('igr865-catalogue-return');
    removeClasses(document.body,[...THEME_CLASSES,'igr-omerta-active','igr-v13-base-lobby']);
    removeClasses(html,[...THEME_CLASSES,'igr-omerta-active']);

    stopRoomForScenarioReturn();

    try{
      Object.assign(STATE,{
        view:'create-list',
        selectedScenario:sid,
        scenarioId:sid,
        room:null,
        token:null,
        hostToken:null,
        playerId:null,
        playerPseudo:'',
        role:'suspect',
        players:[],
        tab:'card',
        sync:null,
        syncSig:'',
        cycle:0
      });
      clearSession?.();
      renderCreateList?.();
    }catch(err){
      html.classList.remove('igr865-catalogue-return');
      console.error('back to scenarios',err);
      try{leaveRoom?.()}catch(_){ }
      return;
    }

    // The render wrappers complete synchronously. Restore the final position
    // now, before a frame of the catalogue is visible, rather than two frames later.
    const catalogue=document.querySelector('#app .page-create-v10-13');
    const target=document.getElementById(`scenario-${sid}`);
    try{
      if(Number.isFinite(savedY)&&savedY>=0)window.scrollTo({top:savedY,left:0,behavior:'instant'});
      else if(target&&target.getClientRects().length)target.scrollIntoView({block:'center',behavior:'instant'});
      else window.scrollTo({top:0,left:0,behavior:'instant'});
    }catch(_){window.scrollTo(0,Number.isFinite(savedY)&&savedY>=0?savedY:0)}
    if(catalogue)catalogue.classList.add('igr865-catalogue-arrival');
    requestAnimationFrame(()=>html.classList.remove('igr865-catalogue-return'));
  }

  function openLobbySettings(){
    try{
      if(typeof window.openSettings==='function'){
        window.openSettings();
        return;
      }
      toast?.(window.IGR_LOCALE==='en'?'Settings are temporarily unavailable.':'Paramètres momentanément indisponibles.');
    }catch(err){
      console.error('lobby settings',err);
    }
  }

  globalThis.igrBackToScenarios=returnToScenarioList;
  globalThis.igrLobbyOpenSettings=openLobbySettings;

  // v724 shared role action gate: one pending server-side choice per client.
  // Capture the effective handlers after all Omerta overrides have loaded.
  let roleActionBusy=false,roleActionRoom=null,roleActionToken=null;
  function reflectRoleAction(){
    const zone=document.querySelector('.role-choice-zone');
    if(!zone)return;
    const active=roleActionBusy&&STATE?.room===roleActionRoom&&STATE?.token===roleActionToken;
    zone.classList.toggle('igr-role-selecting',active);
    if(active)zone.setAttribute('aria-busy','true');
    else zone.removeAttribute('aria-busy');
  }
  async function runRoleAction(handler,context,args){
    if(roleActionBusy||STATE?.view!=='lobby'||!STATE?.room||!STATE?.token)return;
    roleActionBusy=true;roleActionRoom=STATE.room;roleActionToken=STATE.token;
    // Stable native lobby: keep the user's viewport across the first server acknowledgement.
    const lobby=typeof window.addEventListener==='function'&&typeof window.removeEventListener==='function'&&document.querySelector('.lobby-v11[data-igr-stable-lobby="true"]');
    const y=window.scrollY,room=roleActionRoom;
    let cancelled=false;const cancel=()=>{cancelled=true};
    const events=['touchmove','wheel','pagehide'];if(lobby)for(const e of events)window.addEventListener(e,cancel,{passive:true,capture:true});
    const keys=e=>{if(['PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' '].includes(e.key))cancel()};if(lobby)window.addEventListener('keydown',keys,true);
    reflectRoleAction();
    try{return await handler.apply(context,args)}
    finally{
      roleActionBusy=false;roleActionRoom=null;roleActionToken=null;
      reflectRoleAction();
      const finish=()=>{for(const e of events)window.removeEventListener(e,cancel,true);window.removeEventListener('keydown',keys,true)};
      if(lobby){const frame=typeof window.requestAnimationFrame==='function'?window.requestAnimationFrame.bind(window):fn=>fn();frame(()=>{try{if(!cancelled&&lobby?.isConnected&&STATE?.room===room&&STATE?.view==='lobby'&&Math.abs(window.scrollY-y)>1)window.scrollTo({top:y,left:0,behavior:'instant'})}finally{finish()}})}
    }
  }
  const manualRoleHandler=window.chooseLobbyRole,randomRoleHandler=window.chooseRandomLobbyRole;
  if(typeof manualRoleHandler==='function'){
    window.chooseLobbyRole=function(...args){return runRoleAction(manualRoleHandler,this,args)};
  }
  if(typeof randomRoleHandler==='function'){
    window.chooseRandomLobbyRole=function(...args){return runRoleAction(randomRoleHandler,this,args)};
  }
  window.IGR_ROLE_ACTION_V724=Object.freeze({isBusy:()=>roleActionBusy});
  // v724 shared role action gate end

  function enhanceLobby(){
    if(enhancing)return;
    enhancing=true;
    try{
      const zone=document.querySelector('.role-choice-zone');
      const pageHead=zone?.closest('main')?.querySelector('.page-head');
      if(!zone||!pageHead){syncLobbyTheme();return}

      const en=window.IGR_LOCALE==='en';
      let back=pageHead.querySelector('.igr-v13-back-scenarios');
      if(!back){
        const quit=Array.from(pageHead.querySelectorAll('button')).find(btn=>/quitter|leave|exit/i.test(btn.textContent||''));
        back=document.createElement('button');
        back.type='button';
        back.className='btn ghost small igr-v13-back-scenarios';
        back.addEventListener('click',returnToScenarioList);
        if(quit){
          quit.replaceWith(back);
        }else{
          pageHead.appendChild(back);
        }
      }
      setText(back,en?'← Scenarios':'← Scénarios');
      setAttribute(back,'aria-label',en?'Leave this room and return to scenarios':'Quitter cette cellule et revenir aux scénarios');

      let actions=pageHead.querySelector('.igr-v13-lobby-actions');
      if(!actions){
        actions=document.createElement('div');
        actions.className='igr-v13-lobby-actions';
        if(back.parentNode)back.parentNode.insertBefore(actions,back);
        else pageHead.appendChild(actions);
      }
      if(back.parentElement!==actions)actions.appendChild(back);

      let settings=actions.querySelector('.igr-v13-lobby-settings');
      if(!settings){
        settings=document.createElement('button');
        settings.type='button';
        settings.className='btn ghost small igr-v13-lobby-settings';
        settings.addEventListener('click',openLobbySettings);
        actions.appendChild(settings);
      }
      setText(settings,en?'Settings':'Paramètres');
      setAttribute(settings,'aria-label',en?'Open settings without leaving the room':'Ouvrir les paramètres sans quitter la cellule');

      syncLobbyTheme();
      reflectRoleAction();
    }finally{
      enhancing=false;
    }
  }

  function queueEnhanceLobby(){
    if(enhanceQueued)return;
    enhanceQueued=true;
    const run=()=>{enhanceQueued=false;enhanceLobby()};
    if(typeof requestAnimationFrame==='function')requestAnimationFrame(run);else queueMicrotask(run);
  }

  try{
    const previous=renderLobby;
    if(typeof previous==='function'){
      renderLobby=function(){
        // Changing a role (including a random draw) is an in-place lobby
        // update, never a navigation event. Preserve the exact viewport Y.
        const root=document.getElementById('app');
        const oldLobby=root?.querySelector('.lobby-v11');
        const sameLobby=!!(root&&oldLobby&&STATE?.view==='lobby'&&
          oldLobby.dataset.igrScenarioId===String(STATE?.sync?.room?.scenario_id||''));
        // v844 stable lobby owns viewport preservation; bypass legacy scroll locks.
        if(sameLobby&&oldLobby.dataset.igrStableLobby==='true'){const out=previous.apply(this,arguments);enhanceLobby();return out}
        const scrollY=sameLobby?window.scrollY:0;
        const previousMinHeight=sameLobby?root.style.minHeight:'';
        if(sameLobby){
          // The full lobby DOM is replaced on sync. Keep sufficient height
          // during the replacement so mobile Safari cannot clamp scrollY to 0.
          const height=Math.max(root.getBoundingClientRect().height,window.innerHeight+scrollY);
          root.style.minHeight=Math.ceil(height)+'px';
        }
        try{
          const out=previous.apply(this,arguments);
          enhanceLobby();
          if(sameLobby&&root.querySelector('.lobby-v11')){
            // Old code anchored to the pending role/zone, then restoreDrafts()
            // scrolled to a different Y. Those competing corrections jumped.
            if(Math.abs(window.scrollY-scrollY)>1){
              try{window.scrollTo({top:scrollY,left:0,behavior:'instant'})}
              catch(_){window.scrollTo(0,scrollY)}
            }
          }
          return out;
        }finally{
          if(sameLobby)root.style.minHeight=previousMinHeight;
        }
      };
    }
  }catch(err){console.warn('lobby back/settings hook',err)}

  // Only new/removed lobby mounts need another enhancement pass; not every badge.
  const observer=new MutationObserver(mutations=>{
    if(mutations.some(m=>[...m.addedNodes,...m.removedNodes].some(n=>
      n.nodeType===1&&(n.matches?.('.page,.lobby-v11,.role-choice-zone')||n.querySelector?.('.role-choice-zone'))
    )))queueEnhanceLobby();
  });
  const app=document.getElementById('app');
  if(app)observer.observe(app,{childList:true,subtree:true});

  const observeBodyTheme=()=>{
    if(!document.body)return;
    const themeObserver=new MutationObserver(()=>{
      const sid=currentScenarioId();
      if(BASE_IDS.has(sid) && isLobbyVisible())syncLobbyTheme();
    });
    themeObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
  };
  if(document.body)observeBodyTheme();
  else document.addEventListener('DOMContentLoaded',observeBodyTheme,{once:true});
  window.addEventListener('pageshow',queueEnhanceLobby,{passive:true});
  document.addEventListener('DOMContentLoaded',queueEnhanceLobby,{once:true});
  setTimeout(queueEnhanceLobby,0);
})();

/* v13.5 — HÉRITAGE + startup fixes bootstrap.
   This file is already referenced by index.html in v13.2, so uploading/replacing it
   activates the new mode without requiring an installer or an index.html edit. */
(()=>{
  'use strict';
  const BUILD='v70-fluidity1';
  const head=document.head||document.documentElement;

  function loadStyle(id,href){
    if(document.getElementById(id))return;
    const link=document.createElement('link');
    link.id=id;link.rel='stylesheet';link.href=href;
    head.appendChild(link);
  }
  function loadScript(id,src){
    return new Promise((resolve,reject)=>{
      if(document.getElementById(id))return resolve();
      const script=document.createElement('script');
      script.id=id;script.src=src;script.async=false;
      script.onload=resolve;script.onerror=()=>reject(new Error(`Unable to load ${src}`));
      (document.body||head).appendChild(script);
    });
  }
  async function bootHeritage(){
    loadStyle('igr-startup-stability-v13-3-css',`startup-stability-v13-3.css?v=${BUILD}`);
    loadStyle('igr-heritage-v13-5-css',`heritage-v13-5.css?v=${BUILD}`);
    try{
      if(!window.IGR_STARTUP_STABILITY)await loadScript('igr-startup-stability-v13-3-js',`startup-stability-v13-3.js?v=${BUILD}`);
      if(!window.IGR_HERITAGE)await loadScript('igr-heritage-v13-5-js',`heritage-v13-5.js?v=${BUILD}`);
    }catch(err){console.error('[IGR v13.5 bootstrap]',err)}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootHeritage,{once:true});
  else queueMicrotask(bootHeritage);
})();
