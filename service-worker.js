// Roster layout hotfix: refresh the installed worker and re-cache the new stylesheet.
// Kuroi artwork and stylesheet have independent versioned URLs; preserve the existing cache contract.
const CACHE='igr-v833-four-device-launch-20261122-heritage-projection-20261227-objective-first-20261228';
const SHELL=[
  '/kuroi-irezumi-v1.css?v=20261126-5',
  '/cendres-classified-v1.css?v=20261126-1',
  '/assets/cendres-classified-banner-v1.svg?v=20261126-1',
  '/assets/kuroi-dossier-irezumi-hd.webp?v=20261126-2',
  '/cycle-workspace-v834.css?v=20261123-v838',
  '/live-player-focus-v835.css?v=20261123-v838',
  '/live-screen-ux-v836.css?v=20261123-v838',
  '/intuitive-live-v838.css?v=20261123-v838',
  '/cycle-workspace-v834.js?v=20261123-v838',
  '/live-player-focus-v835.js?v=20261123-v838',
  '/intuitive-live-v838.js?v=20261123-v838',
  '/heritage-hub-v820.css?v=20261122-campaign-intro',
  '/heritage-recording-fixes-v819.css?v=20261121-v819-1',
  '/heritage-ux-v818.css?v=20261121-v820-1',
  '/heritage-ux-v818.js?v=20261121-v820-1',
  '/video-ui-refinements-v817.css?v=20261121-v817-1',
  '/terror-live-v681.js?v=20261121-v817-city-1',
  '/interface-consistency-v816.css?v=20261121-v816-1',
  '/role-viewport-stability-v816.js?v=20261121-v816-1',
  '/lobby-role-stability-v837.js?v=v839-role-tap-stability-20261123',
  '/game-tab-stability-v827.css?v=20261122-v827-1',
  '/game-tab-stability-host-v827.js?v=20261122-v830-ballot-guard',
  '/audit-gameplay-v828.css?v=20261122-audit-v828',
  '/audit-gameplay-v828.js?v=20261122-audit-v828',
  '/gameplay-integrity-v829.css?v=20261122-audit-v829',
  '/gameplay-integrity-v829.js?v=20261122-audit-v829',
  '/lobby-mobile-polish-v831.css?v=v831-mobile-ux-20261122-rosterfix1',
  '/lobby-mobile-polish-v831.js?v=v831-mobile-ux-20261122',
  '/heritage-mobile-polish-v815.css?v=20261121-v815-1',
  '/video-mobile-polish-v814.css?v=20261121-v814-1',
  '/video-mobile-polish-v814.js?v=20261121-v826-1',
  '/suspect-natural-cards-v777.js?v=v811-spy-status-v787-20261121-objective-first-20261228',
  '/judicial-card-v773.js?v=v776-20261117',
  '/judicial-card-v773.css?v=v776-20261117',
  '/private-card-readability-v773.css?v=private-readability-v773-20261117',
  '/cast-names-v772.js?v=cycle-audit-v772',
  '/idle-choice-v772.js?v=cycle-audit-v772',
  '/live-game-v772.css?v=cycle-audit-v772',
  '/regime-live-v13.css?v=regime-v16-rosters-20261115',
  '/catalog-descriptions-v1.css?v=v730-direct-dlc-selector-poster-fit-20261116',
  '/catalogue-navigation-v731.css?v=omerta-posters-v757-20261117',
  '/assets/catalogue-corridor-ink-v731.svg',
  '/intro-poster-v18.css?v=v20-original-door-embedded-20261116',
  '/regime-live-v13.js?v=regime-v16-rosters-20261115',
  '/analyst-profiling-v700.css?v=v701-progressive-psychology',
  '/analyst-profiling-v700.js?v=v828-optional-profiles-20261122',
  '/terror-crisis-v696.css?v=terror-carbon-v697-20261115',
  '/terror-lobby-unified-v1.css?v=terror-lobby-modes-v2-20261116',
  '/', '/index.html', '/en.html',
  '/role-cadence-v694.css?v=role-balance-v694-20261115','/role-cadence-v694.js?v=v701-analyst-guidance',
  '/styles-v11.css?v=20261116-entry-raised','/polish-v12.css?v=v12.22-mobile-ui','/ui-polish-v12.css?v=v12.22-mobile-ui',
  '/gameplay-flow-v13.css?v=v13.2-final','/dlc-experience-v13.css?v=v13.2-final','/lobby-ui-fix-v13.css?v=v810-role-stability-20261120',
  '/startup-stability-v13-3.css?v=20261116-entry-safearea-v728','/heritage-v13-5.css?v=v13.8-dual-play','/heritage-premium-v13-6.css?v=v13.8-dual-play','/heritage-play-v13-7.css?v=v768-private-roles-20261117','/play-modes-v13-8.css?v=v733-role-lobby',
  '/heritage-maitre-v34.css?v=v34.9-maitre-theme-posters','/heritage-maitre-judicial-v34.css?v=v34.9-maitre-theme-posters','/heritage-maitre-polish-v34.css?v=v34.9-maitre-theme-posters',
  '/omerta-v12.css?v=v12.24-omerta','/omerta-polish-v12.css?v=santoro-visual-fix-20261108','/role-tree-polish-v12-29.css?v=v12.29-role-tree','/omerta-v12-30.css?v=v12.32-omerta-final',
  '/omerta-v12-40.css?v=v12.41-uniform-dlc','/omerta-money-intel-v1.css?v=om021-1','/omerta-santoro-verdict-v28.css?v=santoro-verdict-v28','/omerta-023-spy-v1.css?v=omerta-023-spy-v1','/terror-v12-40.css?v=terror-fdr-context-20261116','/dlc-suite-v12-40.css?v=catalog-picker-v729-20261116','/live-cell-v12-44.css?v=v12.44-live-cell','/dlc-profile-ui-v12-44.css?v=v12.44-ui','/dlc-invites-v12-45.css?v=v12.45-dlc-invites','/dlc-copy-v12-46.css?v=v12.46-copy',
  '/app-v11.js?v=v833-four-device-launch-20261122','/qa-fixes-v12.js?v=v12.22-mobile-ui','/investigation-sheet-v12.js?v=v12.22-mobile-ui','/video-v12-3.js?v=v12.22-mobile-ui-auditfix-20261227',
  '/turn-v12-4.js?v=security-v701-room-authorized-20261115','/profile-dossier-v12.js?v=v12.22-mobile-ui','/playstore-ready-v12.js?v=v12.22-mobile-ui','/social-v12.js?v=v12.22-mobile-ui',
  '/notifications-v12.js?v=v12.22-mobile-ui','/native-lifecycle-v12.js?v=v12.22-mobile-ui','/runtime-optimization-v12.js?v=v12.22-mobile-ui','/gameplay-simple-v12.js?v=v12.22-mobile-ui',
  '/apple-ui-stability-v12.js?v=v12.22-mobile-ui','/gameplay-clean-v12.js?v=v813-single-role-choice-20261121',
  '/scenario-flow-v13.js?v=v13.2-final','/gameplay-flow-v13.js?v=v13.2-final','/dlc-experience-v13.js?v=v13.2-final','/scenario-replay-contracts-v13.json?v=v13.2-final','/lobby-ui-fix-v13.js?v=v812-spy-lobby-viewport-20261121',
  '/startup-stability-v13-3.js?v=v13.8-dual-play','/heritage-v13-5.js?v=v13.8-dual-play','/heritage-premium-v13-6.js?v=v13.8-dual-play','/heritage-play-v13-7.js?v=v781-dlc-clarity-20261118','/play-modes-v13-8.js?v=v13.8-dual-play',
  '/heritage-maitre-data-v34.js?v=v781-dlc-clarity-20261118','/heritage-maitre-assets-v34.js?v=v34.9-maitre-theme-posters','/heritage-maitre-v34.js?v=v768-private-roles-20261117','/heritage-maitre-online-v34-4.js?v=v827-maitre-inplace-20261121','/heritage-maitre-polish-v34.js?v=v34.9-maitre-theme-posters','/heritage-maitre-mobile-v34-5.js?v=v34.9-maitre-theme-posters',
  '/language-v12.js?v=v777-editorial-consistency-20261117','/i18n-en-v12.js?v=v12.22-mobile-ui',
  '/rules-v12.js?v=20261018-grey-room-protocol','/locale-settings-v12.js?v=v12.22-mobile-ui','/ui-polish-v12.js?v=v12.22-mobile-ui','/locale-runtime-v12-23.js?v=v12.23-locale-home',
  '/omerta-v12.js?v=v781-dlc-clarity-20261118','/omerta-polish-v12.js?v=santoro-visual-fix-20261108-v724-role-ux-20261116','/omerta-hotfix-v12.js?v=santoro-visual-fix-20261108','/role-tree-polish-v12-29.js?v=v810-static-role-selection-20261120','/omerta-v12-30.js?v=omerta-021-rain-v758-20261117',
  '/omerta-v12-39.js?v=omerta-021-rain-v758-20261117','/omerta-money-intel-v1.js?v=santoro-display-audit-20261108','/omerta-santoro-verdict-v28.js?v=omerta-023-spy-v1','/omerta-023-spy-v1.js?v=omerta-023-spy-v1','/terror-v12-37.js?v=v755-uniform-dlc-hooks-20261117','/dlc-suite-v12-37.js?v=v781-dlc-clarity-20261118-scrollfix-20261121','/live-cell-v12-44.js?v=v12.44-live-cell','/dlc-profile-ui-v12-44.js?v=v12.44-ui','/dlc-invites-v12-45.js?v=v12.45-dlc-invites','/dlc-copy-v12-46.js?v=v781-dlc-clarity-20261118',
  '/manifest.webmanifest','/privacy.html','/terms.html','/delete-account.html','/support.html',
  '/assets/intro-v10-16.webp?v=20261018-intro-v16','/assets/home-v10-14.webp','/assets/icon-192-v9.png','/assets/icon-512-v9.png','/assets/apple-touch-icon-v9.png','/assets/favicon-v9.png',
  '/assets/heritage-cendres-01-personne-n-existe.webp?v=v13.6-heritage-premium','/assets/heritage-cendres-02-04-17.webp?v=v13.6-heritage-premium','/assets/heritage-cendres-03-la-chambre.webp?v=v13.6-heritage-premium','/assets/heritage-cendres-04-cendres.webp?v=v13.6-heritage-premium','/assets/heritage-cendres-05-point-zero.webp?v=v13.6-heritage-premium',
  '/assets/heritage-kuroi-01-l-oyabun.webp?v=v13.6-heritage-premium','/assets/heritage-kuroi-02-giri.webp?v=v13.6-heritage-premium','/assets/heritage-kuroi-03-les-mains-sales.webp?v=v13.6-heritage-premium','/assets/heritage-kuroi-04-la-dette.webp?v=v13.6-heritage-premium','/assets/heritage-kuroi-05-le-conseil.webp?v=v13.6-heritage-premium',
  '/assets/heritage-maitre-01-le-client-final.webp?v=v34.9-maitre-theme-posters','/assets/heritage-maitre-02-le-deal-final.webp?v=v34.9-maitre-theme-posters','/assets/heritage-maitre-03-deux-choix-final.webp?v=v34.9-maitre-theme-posters','/assets/heritage-maitre-04-le-proces-final.webp?v=v34.9-maitre-theme-posters','/assets/heritage-maitre-05-l-honneur-final.webp?v=v34.9-maitre-theme-posters',
  '/assets/omerta-021-l-enveloppe.webp?v=omerta-021-rain-v758-20261117','/assets/omerta-022-omerta.webp?v=omerta-posters-v757-20261117','/assets/omerta-023-la-table.webp?v=omerta-posters-v757-20261117','/assets/omerta-024-il-pentito.webp?v=omerta-posters-v757-20261117','/assets/omerta-025-il-don.webp?v=omerta-posters-v757-20261117',
  '/assets/terror-026-la-ville-tombe-v750.webp?v=v751-terreur-fullbleed','/assets/terror-027-la-zone-rouge-v750.webp?v=v751-terreur-fullbleed','/assets/terror-028-dernier-perimetre-v750.webp?v=v751-terreur-fullbleed',
  '/assets/cartel-029-poster-v2.svg?v=v20261018-cartel-clean-scene-v6','/assets/cartel-030-poster-v2.svg?v=v20261018-cartel-clean-scene-v6','/assets/cartel-031-poster-v2.svg?v=v20261018-cartel-clean-scene-v6',
  '/assets/regime-032-les-archives-du-palais.webp?v=v753-regime-silver-fullbleed-20261117','/assets/regime-033-la-dynastie.webp?v=v753-regime-silver-fullbleed-20261117','/assets/regime-034-les-noms-quils-portaient.webp?v=v753-regime-silver-fullbleed-20261117'
];

function isSensitiveServicePath(pathname){
  // API and identity endpoints may return short-lived TURN credentials,
  // capabilities or player data. The Cache API ignores Cache-Control:no-store
  // on cache.put(), so these requests must never reach a caching branch.
  return /^\/(?:api|rest|auth|functions|storage)(?:\/|$)/.test(pathname);
}

async function precacheShell(){
  const cache=await caches.open(CACHE);
  const failed=[];
  // Precache only the PWA entrypoints. Loading every poster and script in
  // parallel during install can starve mobile room RPCs and stall the UI.
  // Other resources are cached when the player actually opens them.
  const critical=['/index.html','/en.html','/manifest.webmanifest'];
  for(const url of critical){
    try{
      const request=new Request(url,{cache:'reload'});
      const response=await fetch(request);
      if(!response.ok)throw new Error(`HTTP ${response.status}`);
      await cache.put(request,response);
    }catch(error){failed.push(`${url} (${String(error?.message||error)})`)}
  }
  if(failed.length)console.warn('[IGR SW] precache partial failure',failed);
}

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    await precacheShell();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('igr-')&&k!==CACHE).map(k=>caches.delete(k)));
    // Upgrade from earlier releases: wipe any API credentials accidentally
    // stored in the retained cache, without discarding offline shell assets.
    const activeCache=await caches.open(CACHE);
    const cachedRequests=await activeCache.keys();
    await Promise.all(cachedRequests.filter(request=>{
      try{return isSensitiveServicePath(new URL(request.url).pathname)}catch{return false}
    }).map(request=>activeCache.delete(request)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  // Prevent identity, WebRTC and future service endpoints from being cached,
  // served stale offline or exposed to Cache Storage scripts on this origin.
  if(isSensitiveServicePath(url.pathname))return;

  // Reuse immutable, versioned illustrations without hitting the network
  // each time a player revisits a scenario. Scripts stay network-first.
  if(url.pathname.startsWith('/assets/') && url.searchParams.has('v')){
    event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(response=>{
      if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{}))}
      return response;
    })));
    return;
  }

  // Content-addressed v702 bundles cannot change at the same URL. Cache-first
  // makes repeat opens/offline resumes fast without caching any private RPC.
  if(/^\/igr-v702-(?:js|css)-[a-f0-9]{16}\.(?:js|css)$/.test(url.pathname)){
    event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(response=>{
      if(response.ok){
        const copy=response.clone();
        event.waitUntil(caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{}));
      }
      return response;
    })));
    return;
  }

  const runtimeFile=req.mode==='navigate'||/\.(?:js|css|html)$/.test(url.pathname);
  // Only canonical game and static document navigations are cached. Never let
  // an unrelated page or redirect overwrite the offline game entrypoint.
  const navigationKey=url.pathname==='/'||url.pathname==='/index.html'
    ?'/index.html':url.pathname==='/en.html'?'/en.html':
    /^\/(?:privacy|terms|delete-account|support)\.html$/.test(url.pathname)?url.pathname:null;
  if(req.mode==='navigate'&&!navigationKey)return;
  const key=req.mode==='navigate'?navigationKey:req;

  if(runtimeFile){
    event.respondWith(fetch(req,{cache:'no-store'}).then(r=>{
      if(r.ok){
        const copy=r.clone();
        event.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)).catch(()=>{}));
      }
      return r;
    }).catch(()=>caches.match(key).then(cached=>cached||Response.error())));
    return;
  }

  event.respondWith(fetch(req,{cache:'no-store'}).then(r=>{
    if(r.ok){
      const copy=r.clone();
      event.waitUntil(caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{}));
    }
    return r;
  }).catch(()=>caches.match(req).then(cached=>cached||Response.error())));
});

