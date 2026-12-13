import assert from 'node:assert/strict';

/* Browser-level color, touch, crop and overflow tests.
   All fixtures are synthetic: no real accounts, rooms or hidden role data. */
export async function runHeritageV760VisualChecks({page,css,read,check}){
 const journey=await read('heritage-journey-v755.js');
 const poster='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="941" height="1672" viewBox="0 0 941 1672"><rect width="941" height="1672" fill="#a99782"/><rect x="90" y="140" width="761" height="1280" fill="#514a43"/></svg>');
 const steps=[
  ['cendres','hplay-theme-cendres'],
  ['kuroi','hplay-theme-kuroi'],
  ['maitre','hplay-theme-maitre maitre-page']
 ];
 const screen=markup=>'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><div id="app">'+markup+'</div></body></html>';

 // V846: all four names must be visually present with one UI typeface.
 const hubCards=[
  ['cendres','CONTRE-ESPIONNAGE / SERVICE NATIONAL','CENDRES',"Identifiez une compromission interne avant qu'elle ne déforme toute la chaîne de renseignement."],
  ['kuroi','JAPON / DETTES / POLICE','KUROI','Une alliance contre nature. Des dettes qui survivront à chaque dossier.'],
  ['maitre','DROIT PÉNAL / DÉFENSE','MAÎTRE',"Construisez une défense. Laissez des traces. Assumez ce qu'elles deviendront."]
 ];
 for(const width of [320,393,430,600]){
  await check('heritage-v824-premium-covers-'+width,async()=>{
   await page.setViewportSize({width,height:852});
   const cards=hubCards.map(([id,eyebrow,title,description])=>
    '<button type="button" class="hplay-campaign-card hplay-theme-'+id+(id==='maitre'?' maitre-hub-card':'')+'"><img alt="" src="'+poster+'"><span class="hplay-campaign-shade"></span>'+
    '<span class="hplay-campaign-body"><em>'+eyebrow+'</em><strong>'+title+'</strong><small>'+description+'</small>'+
    '<span class="hplay-campaign-foot"><b>0/5 DOSSIERS</b><i>COMMENCER →</i></span></span></button>').join('');
   await page.setContent(screen('<main class="page hplay hplay-hub"><section class="hplay-hub-grid">'+cards+'</section></main>'));
   const measured=await page.evaluate(()=>[...document.querySelectorAll('.hplay-hub-grid>.hplay-campaign-card')].map(card=>{
    const rect=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
    const img=card.querySelector('img'),shade=card.querySelector('.hplay-campaign-shade');
    const body=card.querySelector('.hplay-campaign-body'),title=body.querySelector('strong'),footer=body.querySelector('.hplay-campaign-foot');
    return {
     display:getComputedStyle(card).display,flexDirection:getComputedStyle(card).flexDirection,card:rect(card),image:rect(img),
     imageFit:getComputedStyle(img).objectFit,imagePosition:getComputedStyle(img).position,
     artAlignment:getComputedStyle(img).objectPosition,titlePosition:getComputedStyle(title).position,
     shade:getComputedStyle(shade).backgroundImage,shadeDisplay:getComputedStyle(shade).display,
     body:rect(body),title:rect(title),footer:rect(footer),
     titleFont:parseFloat(getComputedStyle(title).fontSize),titleFamily:getComputedStyle(title).fontFamily,titleWeight:getComputedStyle(title).fontWeight,clip:getComputedStyle(title).clip,clipPath:getComputedStyle(title).clipPath,
     color:getComputedStyle(title).color,accent:getComputedStyle(card).getPropertyValue('--igr-poster-accent').trim(),
     overflow:body.scrollWidth>body.clientWidth+1
    };
   }));
   assert.equal(measured.length,3);
   for(const [i,m] of measured.entries()){
    const name=hubCards[i][0];
    // V845: compact horizontal cards, complete artwork, readable titles.
    assert.equal(m.display,'grid','Compact campaign card layout '+name);
    assert.equal(m.imageFit,'contain','Complete campaign art '+name);
    assert.equal(m.imagePosition,'static','Artwork in normal flow '+name);
    assert.equal(m.shadeDisplay,'none','No overlay on artwork '+name);
    assert(m.image.w>=75&&m.image.w<=m.card.w*.45,'Compact portrait column '+name);
    assert(m.image.h>=120&&m.image.bottom<=m.card.bottom+2,'Artwork inside card '+name);
    assert(m.body.x>=m.image.right-1,'Text beside image '+name);
    assert(m.titleFont>=17&&m.title.w>50&&m.title.h>=18&&m.clip==='auto'&&m.clipPath==='none','Readable unclipped title '+name);
    assert(m.card.h>=140&&m.card.h<=260,'Compact card '+name);
    assert(m.footer.bottom<=m.card.bottom+1,'Bottom navigation must stay inside the campaign card '+name);
    assert(m.body.right<=m.card.right+1&&!m.overflow,'No campaign text clipping '+name);
   }
   assert.equal(new Set(measured.map(m=>m.titleFamily+'|'+m.titleWeight+'|'+m.titleFont)).size,1,'Uniform campaign title typography');
   assert.equal(new Set(measured.map(m=>m.accent)).size,3,'Each premium campaign keeps a separate art direction accent');
   // Artwork width and portrait height stay aligned even when editorial footers differ.
   assert(Math.max(...measured.map(m=>m.image.h))-Math.min(...measured.map(m=>m.image.h))<2,
    'The three campaign introductions use a uniform poster format');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No sideways scrolling on iPhone');
  });
 }

 // The Casino uses one 435x1024 tile in a 1536x1024 sprite.
 // A fixed-height wrapper with incorrect ratio cuts its printed strip.
 for(const width of [320,393,430,1180]){
  await check('heritage-v846-casino-complete-sprite-'+width,async()=>{
   await page.setViewportSize({width,height:852});
   const sprite='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024"><rect width="435" height="1024" fill="#ad865f"/><rect y="900" width="435" height="124" fill="#e7d7bf"/><rect x="435" width="1101" height="1024" fill="#888"/></svg>');
   const cards=hubCards.map(([id,eyebrow,title])=>'<button class="hplay-campaign-card hplay-theme-'+id+(id==='maitre'?' maitre-hub-card':'')+'"><img src="'+poster+'"><span class="hplay-campaign-body"><strong>'+title+'</strong><span class="hplay-campaign-foot"><b>0/5 DOSSIERS</b><i>COMMENCER</i></span></span></button>').join('');
   await page.setContent(screen('<main class="page hplay hplay-hub"><section class="hplay-hub-grid">'+cards+'<button class="hplay-campaign-card casino-entry"><span class="casino-poster" style="--poster-x:0;--poster-width:435"><img src="'+sprite+'" width="1536" height="1024"></span><span class="hplay-campaign-body"><em>MACAO · YONGHE</em><strong>Casino</strong><small>Poker, enquêtes, alliances et succession.</small><span class="hplay-campaign-foot"><b>3 SCÉNARIOS · 8 PHASES</b><i>EXPLORER</i></span></span></button></section></main>'));
   const m=await page.evaluate(()=>{const c=document.querySelector('.casino-entry'),p=c.querySelector('.casino-poster'),i=p.querySelector('img');const r=p.getBoundingClientRect(),im=i.getBoundingClientRect(),titles=[...document.querySelectorAll('.hplay-campaign-body>strong')];return {ratio:r.width/r.height,spriteRatio:im.width/im.height,top:im.top-r.top,bottom:im.bottom-r.bottom,left:im.left-r.left,titles:titles.map(t=>({h:t.getBoundingClientRect().height,w:t.getBoundingClientRect().width,font:getComputedStyle(t).font,clip:getComputedStyle(t).clipPath})),overflow:document.documentElement.scrollWidth>innerWidth}});
   assert(Math.abs(m.ratio-435/1024)<.01,'Casino strip retains full tile ratio '+JSON.stringify(m));
   assert(Math.abs(m.spriteRatio-1536/1024)<.02&&Math.abs(m.top)<1&&Math.abs(m.bottom)<1&&Math.abs(m.left)<1,'Casino sprite tile is not cropped or stretched '+JSON.stringify(m));
   assert(m.titles.length===4&&m.titles.every(t=>t.h>=18&&t.w>=50&&t.clip==='none')&&new Set(m.titles.map(t=>t.font)).size===1,'All four visible titles share one font');
   assert(!m.overflow,'Heritage hub has no horizontal overflow');
  });
 }

 // The 18:06 recording also showed cropped chapter banners and near-invisible
 // locked chapters. Verify both from real responsive browser styles.
 for(const campaign of ['cendres','kuroi']){
  for(const width of [320,393,430]){
   await check('heritage-v824-chapter-progress-'+campaign+'-'+width,async()=>{
    await page.setViewportSize({width,height:852});
    await page.setContent(screen('<main class="page hplay hplay-campaign hplay-theme-'+campaign+'">'+
     '<section class="hplay-campaign-hero"><img src="'+poster+'" alt="Affiche de campagne">'+
     '<div><span>0/5 DOSSIERS</span><strong>DOSSIER 035 ACTIF</strong></div></section>'+
     '<button class="hplay-case" type="button" disabled><span class="hplay-case-poster"><img src="'+poster+'" alt=""></span>'+
     '<span class="hplay-case-copy"><em>036</em><strong>04:17</strong><small>Un faux drapeau transforme l’enquête en crise.</small><b>VERROUILLÉ</b></span></button></main>'));
    const m=await page.evaluate(()=>{
     const q=s=>document.querySelector(s),b=q('.hplay-campaign-hero'),img=q('.hplay-campaign-hero>img'),
      status=q('.hplay-campaign-hero>div'),locked=q('.hplay-case');
     const rect=e=>{const x=e.getBoundingClientRect();return {x:x.x,y:x.y,right:x.right,bottom:x.bottom,w:x.width,h:x.height}};
     return {banner:rect(b),art:rect(img),status:rect(status),fit:getComputedStyle(img).objectFit,
      disabled:getComputedStyle(locked).opacity,artFilter:getComputedStyle(locked.querySelector('img')).filter,
      scroll:document.documentElement.scrollWidth,viewport:innerWidth};
    });
    assert.equal(m.fit,'contain','Chapter hero must show the COMPLETE portrait cover');
    assert(m.art.w>=62&&m.art.w<=72&&m.art.h>=110&&m.art.h<=123,'Portrait must be a legible compact element');
    assert(m.status.x>m.art.right&&m.status.right<=m.banner.right+1,'Status alongside art, never on top of it');
    assert(m.banner.h>=138&&m.banner.h<=175,'Avoid oversized campaign hero');
    assert(Number(m.disabled)>=.7,'Locked chapter descriptions must remain readable');
    assert(m.scroll<=m.viewport+1,'No sideways chapter scrolling');
   });
  }
 }


 // v825: measure the report link against the end of the actual shell.
 for(const width of [320,393,430]){
  await check('heritage-v825-footer-adjacency-'+width,async()=>{
   await page.setViewportSize({width,height:852});
   const fixture='<div class="app"><main class="page hplay hplay-hub"><section class="hplay-hub-grid">'+
    '<button class="hplay-campaign-card hplay-theme-cendres"><img src="'+poster+'"><span class="hplay-campaign-shade"></span><span class="hplay-campaign-body"><strong>CENDRES</strong></span></button>'+
    '<button class="hplay-campaign-card casino-entry"><span class="casino-poster" style="--poster-x:0;--poster-width:435"><img src="'+poster+'"></span><span class="hplay-campaign-body"><strong>CASINO</strong></span></button>'+
    '</section></main></div>';
   await page.setContent(screen(fixture).replace('</body>','<footer class="igr-beta-footer" style="display:flex;justify-content:center;padding:20px"><a href="support.html">Signaler un problème</a></footer></body>'));
   const d=await page.evaluate(()=>{
    const c=document.querySelector('.casino-entry').getBoundingClientRect();
    const f=document.querySelector('.igr-beta-footer').getBoundingClientRect();
    const a=document.querySelector('.igr-beta-footer a').getBoundingClientRect();
    return {gap:f.top-c.bottom,linkGap:a.top-c.bottom,height:a.height,scroll:document.documentElement.scrollWidth,viewport:innerWidth};
   });
   assert(d.gap>=-1&&d.gap<=12,'No blank region between the final campaign and report footer: '+JSON.stringify(d));
   assert(d.linkGap<=16&&d.height>=44,'Report action sits directly under campaign with accessible tap area');
   assert(d.scroll<=d.viewport+1,'Footer layout has no sideways scroll');
  });
 }

 for(const [campaign,theme] of steps){
  for(const [width,height] of [[320,700],[393,852],[1180,850]]){
   await check('heritage-v760-'+campaign+'-mode-'+width,async()=>{
    await page.setViewportSize({width,height});
    await page.setContent(screen('<main class="page hplay hplay-dossier '+theme+'">'+
     '<header class="hplay-top"><button class="hplay-back">← RETOUR</button><div class="hplay-mode">DOSSIER 01</div></header>'+
     '<div class="hplay-dossier-grid"><div class="hplay-poster"><img alt="Affiche de test" src="'+poster+'"></div>'+
     '<section class="hplay-dossier-copy"><span class="hplay-eyebrow">HÉRITAGE · DOSSIER 01</span><h1>PERSONNE N’EXISTE</h1><div class="hplay-launch-box"><b>MODE DE JEU</b><p>En ligne ou en local.</p>'+
     '<div class="heritage-dual-row"><button class="btn primary heritage-online-btn">MULTIJOUEUR EN LIGNE</button>'+
     '<button class="btn ghost heritage-local-btn">LOCAL · 1 TÉLÉPHONE</button></div></div></section></div></main>'));
    await page.addScriptTag({content:journey});
    await page.waitForFunction(()=>document.querySelectorAll('.hj-mode-icon svg').length===2);
    await page.locator('.hplay-poster img').evaluate(img=>img.decode());
    const data=await page.evaluate(()=>{
     const pick=q=>document.querySelector(q),rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height}};
     const online=pick('.hj-mode-online'),local=pick('.hj-mode-local'),poster=pick('.hplay-poster img');
     const modeCopy=pick('.hj-mode-online .hj-mode-copy'),onlineIcon=pick('.hj-mode-online .hj-mode-icon svg'),localIcon=pick('.hj-mode-local .hj-mode-icon svg');
     return {
      scroll:document.documentElement.scrollWidth,viewport:innerWidth,
      online:rect(online),local:rect(local),poster:rect(poster),
      title:rect(pick('.hplay-dossier-copy h1')),grid:rect(pick('.hplay-dossier-grid')),chooser:rect(pick('.hplay-launch-box')),
      copyDisplay:getComputedStyle(pick('.hplay-dossier-copy')).display,
      icon:rect(onlineIcon),iconColor:getComputedStyle(onlineIcon).color,
      iconStroke:getComputedStyle(onlineIcon).stroke,
      localIconColor:getComputedStyle(localIcon).color,
      localIconStroke:getComputedStyle(localIcon).stroke,
      onlineColor:getComputedStyle(online).color,
      localColor:getComputedStyle(local).color,
      copyOverflow:modeCopy.scrollWidth>modeCopy.clientWidth+2,
      realIcons:document.querySelectorAll('.hj-mode-icon svg[stroke="currentColor"]').length
     };
    });
    assert.equal(data.realIcons,2,'Use two real SVG icons, not unreliable text glyphs');
    assert(data.icon.w>=20&&data.icon.h>=20,'The multiplayer icon must actually be visible');
    assert(data.iconStroke!=='none'&&data.iconColor===data.onlineColor,'Online icon must match the readable button label: '+campaign+' '+width+' '+JSON.stringify({svg:data.iconColor,button:data.onlineColor,stroke:data.iconStroke}));
    assert(data.localIconStroke!=='none'&&data.localIconColor===data.localColor,'Local icon must match the readable button label: '+campaign+' '+width+' '+JSON.stringify({svg:data.localIconColor,button:data.localColor,stroke:data.localIconStroke}));
    if(campaign==='maitre'){
     assert(!data.iconColor.includes('116, 46, 50'),'Burgundy-on-burgundy multiplayer icon would be invisible');
     assert(data.iconColor==='rgb(255, 245, 234)','MAÎTRE online icon must match ivory text on burgundy');
     assert(data.localColor==='rgb(92, 50, 49)','MAÎTRE local action must use dark ink on ivory');
     assert(data.localIconColor==='rgb(92, 50, 49)','MAÎTRE local icon must use the same dark ink on ivory');
    }
    for(const el of [data.online,data.local,data.poster]){
     assert(el.x>=-.5&&el.right<=data.viewport+.5,'Content must fit viewport '+campaign+' '+width);
    }
    assert(data.scroll<=data.viewport+1,'No sideways scroll in campaign chooser');
    assert(data.online.h>=44&&data.local.h>=44,'Both modes need 44px touch targets');
    assert(!data.copyOverflow,'Mode labels must not be clipped');
    assert(Math.abs(data.poster.w/data.poster.h-941/1672)<.012,'Dossier poster must keep native proportions');
    if(width<=393)assert(data.online.bottom<=data.local.y+1,'Touch modes should stack without overlap on iPhone');
    if(width<=393){
     assert.equal(data.copyDisplay,'contents','Dossier title and poster share an integrated header');
     assert(data.title.x>=data.poster.right+4,'Title beside original portrait, not separated below');
     assert(data.title.y<data.poster.bottom&&data.title.bottom>data.poster.y,'Title and poster belong to one header');
     assert(data.poster.h<245,'No oversized poster-only scroll');
     assert(data.chooser.y>=data.poster.bottom&&data.chooser.y-data.poster.bottom<38,'Play modes immediately beneath header');
     assert(data.chooser.w>=data.grid.w-2,'Play mode buttons use full available width');
    }
   });
  }
 }
 for(const [campaign,theme,roleZone] of [
  ['cendres','hplay-theme-cendres','hnet-role-minimal'],
  ['kuroi','hplay-theme-kuroi','hnet-role-minimal'],
  ['maitre','hplay-theme-maitre maitre-page','mnet-role-simplified']
 ]){
  for(const width of [320,393]){
   await check('heritage-v760-'+campaign+'-roles-'+width,async()=>{
    await page.setViewportSize({width,height:852});
    await page.setContent(screen('<main class="page hnet '+theme+'"><header class="hnet-head">Salon</header>'+
     '<section class="hnet-lobby"><div class="hnet-title"><h1>Le dossier</h1></div>'+
     '<section class="hnet-role-zone '+roleZone+'"><div class="hnet-role-head"><div><h2>Ton rôle</h2></div></div>'+
     '<div class="hnet-selected-role"><span>TON CHOIX</span><b>ENQUÊTEUR</b><small>Enquête et recoupement des faits.</small></div>'+
     '<div class="hnet-role-grid">'+Array.from({length:6},(_,i)=>'<button class="hnet-role-card"><span class="hnet-role-top"><b>Rôle '+(i+1)+'</b></span><span class="hnet-stars">★★★★☆</span></button>').join('')+'</div>'+
     '<div class="'+(campaign==='maitre'?'mnet-role-actions':'hnet-role-actions')+'"><button type="button" class="hnet-role-random '+(campaign==='maitre'?'mnet-random-action':'hnet-random-action')+'"><b>Tirer un rôle</b></button></div></section></section></main>'));
    const result=await page.evaluate(()=>{
     const q=s=>document.querySelector(s),r=e=>e.getBoundingClientRect();
     const action=q('.hnet-role-random'),cards=[...document.querySelectorAll('.hnet-role-grid .hnet-role-card')];
     return {width:innerWidth,scroll:document.documentElement.scrollWidth,action:{width:r(action).width,height:r(action).height,right:r(action).right},cards:cards.map(x=>({height:r(x).height,right:r(x).right})),largeTile:action.classList.contains('hnet-role-card')};
    });
    assert(!result.largeTile,'Random must be a secondary action, not another giant card');
    assert(result.action.height>=44&&result.action.width<=190,'Random needs a compact accessible touch target');
    assert(result.action.right<=width+.5&&result.scroll<=width+1,'Lobby cannot scroll sideways');
    assert(result.cards.every(c=>c.height>=44&&c.right<=width+.5),'Role cards must stay usable without overflow');
   });
  }
 }
 for(const width of [320,393]){
  await check('heritage-v760-casino-roles-'+width,async()=>{
   await page.setViewportSize({width,height:852});
   await page.setContent(screen('<div class="casino-live" id="casino-live-v105"><div class="casino-lobby-top"><div class="casino-lobby-access"><h1>H4321</h1></div></div>'+
    '<section class="casino-role-choice-zone"><div class="casino-role-choice-heading"><h2>Choisis où jouer</h2></div>'+
    '<div class="casino-selected-role"><span>TON CHOIX</span><b>YONGHE</b><small>Le camp du casino.</small></div>'+
    '<div class="casino-role-choice-grid">'+['Yonghe','Agent','Enquêteur','Analyste','Procureur','Juge'].map(x=>'<button class="casino-role-choice-card"><span class="casino-role-choice-top"><b>'+x+'</b></span><small>Fonction disponible</small></button>').join('')+'</div></section></div>'));
   const sizes=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,cards:[...document.querySelectorAll('.casino-role-choice-card')].map(x=>({x:x.getBoundingClientRect().x,right:x.getBoundingClientRect().right,h:x.getBoundingClientRect().height}))}));
   assert(sizes.scroll<=sizes.w+1,'Casino must not horizontally overflow');
   assert(sizes.cards.every(c=>c.x>=-.5&&c.right<=sizes.w+.5&&c.h>=44),'Casino role cards must stay usable');
  });
 }
 // v762: A direct, accessible guest action exists on the Heritage hub,
 // Cendres, Kuroi and Maître campaign pages. Existing server join path is reused.
 for(const [campaign,klass] of [
  ['hub','hplay-hub'],['cendres','hplay-campaign hplay-theme-cendres'],
  ['kuroi','hplay-campaign hplay-theme-kuroi'],
  ['maitre','hplay-campaign hplay-theme-maitre maitre-page']
 ]){
  await check('heritage-v762-guest-entry-'+campaign,async()=>{
   await page.setViewportSize({width:393,height:852});
   const isHub=campaign==='hub';
   await page.setContent(screen('<main class="page hplay '+klass+'">'+
    '<header class="hplay-top"><button class="hplay-back">Retour</button><div class="hplay-mode">HÉRITAGE</div></header>'+
    (isHub?'<section class="hplay-hub-intro"><h1>Héritage</h1></section>'
     :'<section class="hplay-campaign-hero"><div><strong>'+campaign+'</strong></div></section>')+
    '</main>'));
   await page.addScriptTag({content:'window.__heritageJoinHits=0;function goJoin(){window.__heritageJoinHits++}'});
   await page.addScriptTag({content:journey});
   await page.waitForSelector('.hj-join-entry');
   const rect=await page.locator('.hj-join-entry').evaluate(el=>{
    const r=el.getBoundingClientRect();
    return {height:r.height,left:r.left,right:r.right,
     scroll:document.documentElement.scrollWidth,width:innerWidth,text:el.textContent.trim()};
   });
   assert.equal(rect.text,'Rejoindre une partie','Each campaign should expose the same clear Join CTA');
   assert(rect.height>=44&&rect.left>=0&&rect.right<=393&&rect.scroll<=393+1,'Join CTA must fit a mobile viewport');
   await page.locator('.hj-join-entry').click();
   assert.equal(await page.evaluate(()=>window.__heritageJoinHits),1,
    'Joining must delegate exactly once to the established invitation-code flow');
  });
 }

 console.log('PASS HÉRITAGE v760: 3 camp identity contrast, 3 responsive mode choosers, 3 compact role lobbies, Casino role choices');
 console.log('PASS HÉRITAGE v762: join action exists and works for hub, Cendres, Kuroi and Maître');
}
