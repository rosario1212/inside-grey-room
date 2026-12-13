import assert from 'node:assert/strict';
import {readFile,stat,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {spawnSync,spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import path from 'node:path';
const dir=path.resolve(process.argv[2]||'dist'),read=n=>readFile(path.join(dir,n),'utf8');
const js=await read('psychological-noir-v841.js'),css=await read('psychological-noir-v841.css');
const window={};runInNewContext(js,{window},{timeout:2000});
const a=window.IGR_PSYCHOLOGICAL_NOIR;
for(const [id,f] of [['001','base'],['020','base'],['021','omerta'],['025','omerta'],['026','terror'],['028','terror'],['029','cartel'],['031','cartel'],['032','regime'],['034','regime']])assert.equal(a.family(id),f);
for(const f of ['cendres','kuroi','maitre','casino'])assert.equal(a.family('','hplay hplay-theme-'+f),f);
const dedupeBoundary=js.indexOf('/* V873 — one authored objective');
assert(dedupeBoundary>0,'Separate private-card presentation cleanup');
assert.doesNotMatch(js.slice(0,dedupeBoundary),/\b(?:rpc|fetch|localStorage|sessionStorage|secret_role|private_state|setTab|innerHTML|outerHTML)\b/);
assert.doesNotMatch(js.slice(dedupeBoundary),/\b(?:rpc|fetch|localStorage|sessionStorage|secret_role|private_state|setTab)\b/);
assert.match(css,/prefers-reduced-motion/);
assert.doesNotMatch(css,/url\(["']?assets\/psych-noir-/);
for(const page of ['index.html','en.html']){
 const html=await read(page);assert.match(html,/psychological-noir-v841\.css\?v=premium-interface-v872-20261214/);assert.match(html,/psychological-noir-v841\.js\?v=premium-interface-v872-20261214/);assert.doesNotMatch(html,/(?:src|href)="noir-premium-v840\./);if(html.includes('omerta-v12-39.js'))assert.match(html,/omerta-v12-39\.js\?v=premium-interface-v872-20261214/);
}
const family=await read('omerta-polish-v12.js');
const treeStart=family.indexOf('window.igrOmertaPublicFamilyTree=function('),treeEnd=family.indexOf('// No scenario copy mutation:',treeStart);
const diagramStart=family.indexOf('function crimsonPublicTree('),diagramEnd=family.indexOf('function familyTreeHtml(',diagramStart);
assert(treeStart>=0&&treeEnd>treeStart&&diagramStart>=0&&diagramEnd>diagramStart);
const treeScope={window:{},isOmerta:id=>/^02[1-5]$/.test(id),h:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')};
runInNewContext(family.slice(treeStart,treeEnd)+family.slice(diagramStart,diagramEnd)+';window.diagram=crimsonPublicTree;',treeScope);
for(const sid of ['021','022','023','024','025']){
 const publicTree=treeScope.window.igrOmertaPublicFamilyTree(sid),diagram=treeScope.window.diagram(publicTree);
 assert.equal(publicTree.length,7);assert.equal((diagram.match(/data-rank=/g)||[]).length,7);
 for(const node of publicTree)assert(diagram.includes('data-rank="'+node.id+'" data-parent="'+(node.parent||'')+'"'));
 assert(!diagram.includes('RANG PUBLIC'));
 assert.equal(treeScope.window.diagram(publicTree.map(n=>n.id==='uomini'?{...n,parent:'famiglia'}:n)),'','Do not silently invent hierarchy');
}
assert.equal(treeScope.window.igrOmertaPublicFamilyTree('001').length,0);
console.log('PASS V852 public-only topology, 7 ranks and 6 canonical parent links.');
console.log('PASS clean interface public-only styling, campaign mapping and versioned packaging.');
const chrome=[process.env.CHROME_BIN,'google-chrome','chromium','chromium-browser','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).find(bin=>spawnSync(bin,['--version'],{encoding:'utf8',timeout:5000}).status===0);
if(!chrome){console.log('SKIP real-browser visual test: Chromium unavailable');process.exit(0)}
const work=await mkdtemp(path.join(tmpdir(),'igr-pn-'));
const index=await read('index.html');
// Exercise the real, fully layered application HTML and local production assets.
// No external network or live room changes: mock only transport in this isolated browser.
// Default gate: render actual home template and representative room/catalogue markup
// with all built CSS, without booting unrelated network-dependent runtimes.
// Full application startup remains an explicit diagnostic; no claim of live-room QA.
const full=process.env.IGR_PN_FULL_RUNTIME==='1';
const app=await read('app-v11.js');
const start=app.indexOf('function renderHome(){'),end=app.indexOf('\nfunction pauseRoomSyncForNavigation',start);
assert.ok(start>=0&&end>start,'canonical home renderer not found');
const renderer=app.slice(start,end).trim();
const cut=renderer.lastIndexOf('}');
const homeSource=renderer.slice(0,cut+1);
const lobbyStart=app.indexOf('function patchLobbyV844('),lobbyEnd=app.indexOf('let LOBBY_KICK_BUSY',lobbyStart);
const roleStart=app.indexOf('let LOBBY_ROLE_SELECTING=false;'),roleEnd=app.indexOf('function secureRandomIndex',roleStart);
assert.ok(lobbyStart>=0&&lobbyEnd>lobbyStart&&roleStart>=0&&roleEnd>roleStart,'canonical lobby/role handlers available');
const lobbySource=app.slice(lobbyStart,lobbyEnd)+app.slice(roleStart,roleEnd);
const styles=[...index.matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi)].map(m=>m[0]).join('\n');
const stubs='const STATE={view:"home",sync:null};const STORAGE={getItem:()=>"session"};const sessionKey=()=>"";const HOME_ART="assets/intro-v10-14.webp";const SOUND={enabled:false};const byId=id=>document.getElementById(id);const shell=html=>html;const ensureAmbient=()=>{};function resumeSession(){};function avatarSource(id){return id==="target"?"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aXioAAAAASUVORK5CYII=":""}function goCreate(){STATE.view="create-list";byId("app").innerHTML=CATALOG}';
const lobbyStubs=`const h=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const scenario=id=>({id,title:'Dossier test'}),publicScenarioSummary=()=> 'Résumé public',lobbyThemeForScenario=()=> 'base';
const avatarHtml=()=>'',publicRoleLabel=x=>x,toast=()=>{};
function roleChoiceSummary(sc,count,players){return ['enqueteur','analyste','juge','procureur','maitre','expert','suspect'].map(id=>({id,cap:id==='suspect'?3:1,taken:players.filter(p=>p.preferred_role===id).length,info:{label:id,short:'Description publique du rôle',body:'Fiche détaillée'}}))}
async function rpc(name,p){if(name!=='igr_v4_choose_role')throw Error('unexpected RPC');await new Promise(r=>setTimeout(r,70));const me=STATE.sync.players.find(x=>x.id===STATE.sync.player.id);me.preferred_role=p.p_role;STATE.sync.player.preferred_role=p.p_role;window.qaRpcCount=(window.qaRpcCount||0)+1}
async function syncNow(){renderLobby(STATE.sync)}
`;
const catalog='<main class="page page-create-v10-13"><div class="page-head"><h1>Choisissez un scénario</h1></div><nav class="igr-scenario-filters igr-family-picker igr-family-picker-v731"><div class="igr-collection-choices">'+['base','omerta','cartel','terror','regime'].map(k=>'<button class="igr-collection-choice" data-family="'+k+'"><span class="igr-family-name">'+k+'</span><span class="igr-family-range">Dossiers</span></button>').join('')+'</div></nav><section class="panel scenario-panel-v10-13"><article class="scenario"><h3>Dossier 001</h3></article></section></main>';
const isolated='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+styles+'</head><body><div id="app"></div><script>'+stubs+';const CATALOG='+JSON.stringify(catalog)+';'+homeSource+';'+lobbyStubs+';'+lobbySource+'</script><script src="psychological-noir-v841.js"></script></body></html>';

const bootstrap='<script>window.fetch=async()=>new Response("{}",{status:503});try{Object.defineProperty(navigator,"serviceWorker",{value:{register:async()=>({}),addEventListener(){},ready:new Promise(()=>{})}})}catch(_){}</script>';
const testScript=String.raw`<script>
window.addEventListener('load',()=>{
 setTimeout(async()=>{
 const output=[];console.info('PN TEST entered');
 const check=(x,m)=>{if(!x)throw Error(m)};
 const pause=()=>new Promise(r=>setTimeout(r,220));
 try{
  console.info('PN TEST before home');if(typeof hideIntroImmediately==='function')hideIntroImmediately();
  if(typeof SOUND!=='undefined')SOUND.enabled=false;
  const patch=()=>window.IGR_PSYCHOLOGICAL_NOIR.patch();
  const fits=(e)=>e&&e.getBoundingClientRect().width>0&&e.scrollWidth<=e.clientWidth+5;
  STATE.view='home';renderHome();const initialJoin=document.querySelector('[onclick*="goJoin"] .icon svg');const initialHeritage=document.querySelector('.heritage-premium-home-action');check(initialJoin?.dataset.pnIcon==='join'&&initialHeritage,'first paint contains final join glyph and Heritage slot');check(document.querySelector('[onclick*="goProfile"] > img.igr-home-static-glyph')?.dataset.homeGlyph==='user','profile has the human silhouette glyph');check(initialHeritage.querySelector('.icon svg')?.getAttribute('data-pn-icon')==='heritage'&&initialHeritage.querySelector('.icon svg path')?.getAttribute('d')==='M12 2 21 6v6c0 5-4 8-9 10-5-2-9-5-9-10V6z','Heritage uses the archive shield');check(document.querySelector('[onclick*="goProfile"]')?.hasAttribute('onkeydown'),'profile action supports keyboard activation');await pause();patch();check(initialJoin===document.querySelector('[onclick*="goJoin"] .icon svg'),'join glyph is not replaced after loading');for(const [selector,kind] of [['[onclick*="goRules"]','book'],['[onclick*="goProfile"]','user']]){const action=document.querySelector(selector),glyph=action.querySelector('img.igr-home-static-glyph');check(glyph?.dataset.homeGlyph===kind&&action.querySelectorAll('img.igr-home-static-glyph').length===1&&!action.querySelector('.icon'),'single static glyph without legacy icon');await glyph.decode();check(glyph.naturalWidth>0&&getComputedStyle(glyph).visibility==='visible'&&getComputedStyle(glyph).opacity==='1','static glyph is decoded and visible');patch();await pause();check(action.querySelector('img.igr-home-static-glyph')===glyph,'decoration never replaces static glyph');const legacy=document.createElement('span');legacy.className='icon';legacy.textContent='◉';action.prepend(legacy);await pause();check(getComputedStyle(legacy).display==='none','injected legacy glyph cannot appear');legacy.remove();check(getComputedStyle(action,'::before').content==='none'&&getComputedStyle(action,'::after').content==='none','no action pseudo glyph');}
  const home=document.querySelector('.home-card-v10-13'),create=home?.querySelector('[onclick*="goCreate"]');
  check(home&&create&&fits(home),'home layout');
  check(getComputedStyle(home).backgroundImage==='none','no forced home scenery');check(parseFloat(getComputedStyle(home.querySelector('.home-title-spaced')).fontSize)>=36,'readable home title');check(getComputedStyle(home.querySelector('.home-title-spaced')).textAlign==='center','centered home title');check(parseFloat(getComputedStyle(create.querySelector('h3')).fontSize)>=16,'readable home action');check(create.getBoundingClientRect().width>=home.clientWidth*.8,'full-width primary action');
  check(create.querySelector('svg.pn-icon'),'home action icon');check(home.querySelector('.igr843-resume>svg'),'resume icon');check(home.querySelectorAll('.home-action .icon svg,.home-action > img.igr-home-static-glyph').length===5,'all home action icons');check(create.querySelector('svg').getBoundingClientRect().width>=28,'large home action glyph');
  check(create.getBoundingClientRect().height>=42,'home touch target');const resume=home.querySelector('.igr843-resume');check(resume&&!resume.classList.contains('primary'),'resume is not a competing primary action');check(getComputedStyle(create).backgroundImage.includes('112, 33, 39'),'create remains red with saved session');check(getComputedStyle(resume).backgroundColor==='rgb(29, 24, 26)','resume surface is dark');
  output.push('home');console.info('PN TEST home');
  create.click();await pause();patch();
  const cat=document.querySelector('.page-create-v10-13');
  check(cat&&fits(cat),'real catalogue');
  check(cat.querySelector('.igr-collection-choice[data-family="base"]'),'collection navigation');
  check(getComputedStyle(cat.querySelector('.igr-collection-choice[data-family="base"]')).backgroundImage.includes('scenario-001-v10-13.webp'),'original classic art');const boxes=[...cat.querySelectorAll('.igr-collection-choice')].map(b=>b.getBoundingClientRect());check(boxes[0].width>boxes[1].width*1.9,'classics full width');check(boxes.slice(1).every(b=>Math.abs(b.width-boxes[1].width)<2&&Math.abs(b.height-boxes[1].height)<2),'equal DLC tiles');check(boxes[1].top===boxes[2].top&&boxes[3].top===boxes[4].top,'DLC two by two');check(parseFloat(getComputedStyle(cat.querySelector('.igr-family-name')).fontSize)>=15,'readable catalogue labels');
  output.push('catalogue');console.info('PN TEST catalogue');
  // Isolated, representative authorized DOM for room-dependent views; original markup and handlers remain unchanged.
  const root=document.getElementById('app');
  STATE.view='lobby';STATE.sync={room:{scenario_id:'029',phase:'lobby'}};
  root.innerHTML='<main class="page"><div class="page-head lobby-head"><h1>Salon test</h1></div><section class="panel lobby-v11" data-igr-lobby-theme="cartel"><div class="lobby-code">QATEST</div><div class="player-line">Joueur test</div><div class="role-choice-grid"><div class="igr-role-option"><button class="role-choice-card selected" data-role-id="enqueteur" aria-pressed="true" onclick="window.qaRole=true"><span><b>Enquêteur</b><small>Interroge les suspects.</small><span class="igr50-activity">ACTIVITÉ · ★★★★☆</span></span><em>TON RÔLE</em></button><details class="igr-role-more"><summary>Lire la fiche complète</summary><p>Fiche de test</p></details></div><div class="igr-role-option"><button class="role-choice-card" data-role-id="suspect"><span><b>Suspect</b><small>Défends ta version.</small></span><em>1/3</em></button></div></div><button class="btn primary" onclick="window.qaClick=true">Lancer</button></section></main>';
  patch();check(root.querySelector('main').dataset.pnFamily==='cartel','lobby campaign');check(fits(root.querySelector('.lobby-v11')),'lobby width');const rb=root.querySelector('.role-choice-card');check(rb.querySelector('svg.pn-icon'),'role icon');rb.click();check(window.qaRole,'role choice handler');const summary=root.querySelector('.igr-role-more summary'),beforeSheet=rb.getBoundingClientRect().top;const status=rb.querySelector('em'),activity=rb.querySelector('.igr50-activity'),description=rb.querySelector('small');check(Math.abs(status.getBoundingClientRect().top+status.getBoundingClientRect().height/2-activity.getBoundingClientRect().top-activity.getBoundingClientRect().height/2)<3,'activity and status share the same row');check(description.getBoundingClientRect().width>=rb.clientWidth*.8,'full-width role description');check(summary.getBoundingClientRect().top<description.getBoundingClientRect().top,'compact sheet action beside title');check(getComputedStyle(rb.querySelector('.pn-icon')).color===getComputedStyle(activity).color,'matching per-role icon and activity accent');check(getComputedStyle(rb.querySelector('.pn-icon')).color!==getComputedStyle(root.querySelector('[data-role-id="suspect"] .pn-icon')).color,'different public role accents');const roleRows=[...root.querySelectorAll('.igr-role-option')].map(n=>n.getBoundingClientRect());check(roleRows[1].top-roleRows[0].bottom>=12,'role cards have visible separation');summary.click();const sheet=document.querySelector('#igr848RoleSheet[open]');check(sheet&&sheet.querySelector('.igr848-sheet-body').textContent==='Fiche de test','public role sheet opens separately');check(sheet.dataset.igrLobbyTheme==='cartel','sheet retains room theme');check(!root.querySelector('.igr-role-more').open&&Math.abs(rb.getBoundingClientRect().top-beforeSheet)<1,'sheet does not expand role grid');sheet.querySelector('button').click();await pause();check(!document.querySelector('#igr848RoleSheet'),'sheet closes');
  root.querySelector('.btn').click();check(window.qaClick,'original control remains usable');output.push('lobby fixture');console.info('PN TEST lobby fixture');
  if(!document.querySelector('.app')&&typeof patchLobbyV844==='function'){
   STATE.room='QA844';STATE.token='token844';STATE.hostToken='host';
   STATE.sync={room:{scenario_id:'001',phase:'lobby',status:'lobby',code:'QA844',min_players:4,max_players:12,state:{}},player:{id:'me',pseudo:'Moi',preferred_role:null},players:[{id:'me',pseudo:'Moi',is_host:true},...Array.from({length:10},(_,i)=>({id:'p'+i,pseudo:'Joueur '+i}))]};
   renderLobby(STATE.sync);patch();
   const lobby=root.querySelector('.lobby-v11'),judge=lobby.querySelector('[data-role-id="juge"].role-choice-card'),details=judge.parentElement.querySelector('details');
   check(judge.querySelector('svg[data-pn-icon="scale"]'),'judge scale');check(lobby.querySelector('[data-role-id="procureur"] svg[data-pn-icon="landmark"]'),'distinct prosecutor');
   check(lobby.querySelector('[data-role-id="maitre"] svg[data-pn-icon="briefcase"]'),'distinct lawyer');
   const scale=judge.querySelector('svg[data-pn-icon="scale"]');
   check(scale.querySelectorAll('path')[1].getAttribute('d').includes('M19 7'),'symmetric scale geometry');
   details.open=true;
   // Force a genuinely scrollable test fixture even on large displays where compact cards fit.
   const scrollFixture=document.createElement('div');scrollFixture.style.height='420px';scrollFixture.setAttribute('aria-hidden','true');root.prepend(scrollFixture);
   judge.scrollIntoView({block:'center',behavior:'instant'});await pause();
   const before=judge.getBoundingClientRect().top,y=window.scrollY,ownRow=lobby.querySelector('[data-igr-player-id="me"]');check(ownRow,'native roster key');
   check(y>50,'test actually scrolled');
   judge.click();await pause();patch();
   check(window.qaRpcCount===1&&STATE.sync.player.preferred_role==='juge','canonical handler + asynchronous server acknowledgment');
   check(root.querySelector('.lobby-v11')===lobby&&lobby.querySelector('[data-role-id="juge"].role-choice-card')===judge,'no lobby or role remount');
   check(judge.getAttribute('aria-pressed')==='true'&&judge.classList.contains('selected')&&details.open,'server-confirmed role and details preserved');
   check(Math.abs(judge.getBoundingClientRect().top-before)<=3,'role viewport preserved');check(lobby.querySelector('[data-igr-player-id="me"]')===ownRow,'roster row not remounted');
   const second=lobby.querySelector('[data-role-id="analyste"].role-choice-card');const y2=window.scrollY;second.click();await pause();patch();check(window.qaRpcCount===2&&second.getAttribute('aria-pressed')==='true','second choice');check(Math.abs(window.scrollY-y2)<=3&&judge.getAttribute('aria-pressed')==='false','second choice no scroll jump');judge.click();await pause();patch();check(window.qaRpcCount===3&&judge.getAttribute('aria-pressed')==='true','third choice');STATE.sync.players.push({id:'new',pseudo:'Nouveau',preferred_role:'procureur'});renderLobby(STATE.sync);patch();
   check(root.querySelector('.lobby-v11')===lobby&&details.open,'join preserves role DOM');
   check(lobby.querySelector('[data-role-id="procureur"].role-choice-card').disabled,'server occupied quota reflected');
   check(judge.querySelector('svg')===scale,'icon node stable across sync');check(Math.abs(scale.getBoundingClientRect().width-18)<1,'compact role icon');details.open=false;await pause();const cards=[...lobby.querySelectorAll('.igr-role-option')].map(n=>n.getBoundingClientRect());check(cards.length===7&&cards.every(c=>Math.abs(c.width-cards[0].width)<2),'equal widths including seventh role');check(cards.every(c=>Math.abs(c.height-cards[0].height)<3),'equal role heights');check(cards.every((c,i)=>!i||(c.top>=cards[i-1].bottom-1&&Math.abs(c.left-cards[0].left)<1)),'one full-width role per row, no empty grid cells');check(cards.every(c=>c.height<230),'compact cards without oversized reserved blank tracks');
   scrollFixture.remove();output.push('canonical asynchronous role update');console.info('PN TEST stable role update');
  }

  const duplicateCard=document.createElement('div');duplicateCard.className='private-card-v11';
  duplicateCard.innerHTML='<div class="role-summary igr-private-identity"><b>QUI TU ES</b><span>Ancien ami</span></div><details class="private-block"><summary>TA DÉFENSE</summary><details><summary>Conseils facultatifs (pas des preuves)</summary><div class="private-block"><h4>TA DÉFENSE</h4><p>Expliquer la dispute.</p></div></details></details><details><summary>TA DÉFENSE</summary><p>Expliquer la dispute.</p></details><div class="role-summary igr-private-priority"><b>OBJECTIF</b><span>Expliquer la dispute.</span></div><details><summary>TA DÉFENSE</summary><p>Une consigne différente.</p></details><div class="private-block"><h4>TA DÉFENSE</h4><p>Expliquer la dispute.</p><button>Action</button></div>';
  const ergonomics=window.IGR_LIVE_ERGONOMICS_V873;check(ergonomics,'V873 runtime');ergonomics.cleanCard(duplicateCard);ergonomics.cleanCard(duplicateCard);
  check(duplicateCard.querySelector('.igr-private-identity span').textContent==='Ancien ami','V873 identity preserved');
  check(duplicateCard.querySelector('.igr-private-priority span').textContent==='Expliquer la dispute.','V873 objective preserved');
  check(duplicateCard.querySelectorAll('details').length===1&&duplicateCard.textContent.includes('Une consigne différente.'),'V873 duplicate defence removed, distinct guidance kept');
  check(duplicateCard.querySelector('button'),'V873 interactive section kept');
  output.push('V873 exact defence deduplication');
  if(typeof captureDrafts==='function'&&typeof restoreDrafts==='function'){
   STATE.view='role';
   root.innerHTML='<div class="app"><main class="page"><section class="role-card-v11" style="height:160px;overflow:auto"><details id="v873Reading"><summary>Lecture</summary><p style="height:650px">Texte privé autorisé</p></details></section></main></div>';
   const initial=root.querySelector('.role-card-v11');root.querySelector('#v873Reading').open=true;initial.scrollTop=210;
   const saved=captureDrafts(),actual=initial.scrollTop;
   check(actual>100,'V873 scroll fixture must really scroll');
   initial.innerHTML='<details id="v873Reading"><summary>Lecture</summary><p style="height:650px">Texte privé autorisé</p></details>';
   restoreDrafts(saved);
   check(root.querySelector('#v873Reading').open&&Math.abs(initial.scrollTop-actual)<=2,'V873 same-view refresh preserves opened sections and real nested scroll');
   output.push('V873 reading position and disclosure state');
  }
  STATE.view='role';root.innerHTML='<main class="page"><section class="role-card-v11"><div class="private-card-v11"><header class="igr-private-heading"><h2>Enquêteur</h2></header><div class="private-block danger-soft"><h4>Secret</h4><p>Texte de test autorisé</p></div><div class="igr-private-priority"><b>Objectif</b></div></div></section></main>';
  patch();check(root.querySelector('.danger-soft .pn-icon'),'private icon');check(fits(root.querySelector('.private-card-v11')),'private card width');output.push('private fixture');console.info('PN TEST private fixture');
  STATE.view='game';STATE.sync.room.phase='interrogation';STATE.sync.room.state={current_target:'target'};STATE.sync.players=[{id:'target',pseudo:'Suspect B'},{id:'other',pseudo:'Autre'}];
  root.innerHTML='<main class="page game-v11"><div class="game-head-v11"><h1>Dossier test</h1></div><div class="phase-strip"><span class="phase-clock">00:29</span></div><div id="igr835Spotlight"><div class="igr835-eyebrow">Interrogatoire</div><strong class="igr835-focus-names">Suspect B</strong></div><details id="igr830InterviewEvidence"><summary>Présenter une preuve · 1/2</summary></details><div class="tabs-v11 igr838-ready igr838-nav" style="--igr838-count:4"><button data-view="card" class="tab igr838-main-tab">Ma fiche</button><button data-view="cycle" class="tab igr838-main-tab">Actions</button><button data-view="investigation" class="tab igr838-main-tab">Preuves</button><button class="igr838-more-btn">Plus</button></div></main>';
  patch();patch();check(root.querySelector('main').dataset.pnUrgent==='true','urgent clock');check(root.querySelectorAll('[data-view=card] svg').length===1,'idempotent icons');check(fits(root.querySelector('.tabs-v11')),'navigation overflow');check(root.querySelector('#igr830InterviewEvidence summary svg'),'evidence control');check(root.querySelector('.igr843-portrait img')?.src.startsWith('data:image/png;'),'authorized avatar');STATE.sync.room.state.current_target='other';patch();check(!root.querySelector('.igr843-portrait img')&&root.querySelector('.igr843-portrait svg'),'anonymous fallback');STATE.sync.room.state.current_target='missing';patch();check(!root.querySelector('.igr843-portrait'),'no stale unknown portrait');output.push('interview fixture');console.info('PN TEST interview fixture');
  STATE.sync.room.phase='final_suspect_defenses';root.innerHTML='<main class="page game-v11"><section class="igr52-page"><div class="igr52-flow"><span class="on">Tribunal</span><span>Vote secret</span></div><article class="igr52-card"><h3>Dernier mot</h3><button>Confirmer</button></article></section></main>';
  patch();check(getComputedStyle(root.querySelector('.igr52-page')).backgroundImage==='none','no decorative courtroom filler');check(fits(root.querySelector('.igr52-page')),'court width');output.push('court fixture');console.info('PN TEST court fixture');
  STATE.view='home';root.innerHTML='<main class="page hplay hplay-hub"><section class="hplay-hub-intro"><span class="hplay-eyebrow">CAMPAGNES</span><h1>MODE HÉRITAGE</h1><p>Une partie laisse des traces.</p></section><section class="hplay-hub-grid"><button class="hplay-campaign-card hplay-theme-cendres" data-hp-campaign="cendres"><img src="assets/heritage-cendres-campaign-intro.webp" alt="Cendres"><span class="hplay-campaign-body"><span class="hplay-campaign-foot"><b>0/5 DOSSIERS</b><i>COMMENCER</i></span></span></button></section></main>';patch();check(getComputedStyle(root.querySelector('h1')).textAlign==='center','Heritage centered');check(root.querySelector('.igr843-campaign-name')?.textContent==='Cendres','Heritage name');const heading=root.querySelector('.igr843-campaign-name');check(heading.getBoundingClientRect().height>=18&&heading.getBoundingClientRect().width>=60&&getComputedStyle(heading).clipPath==='none'&&getComputedStyle(heading).clip==='auto','Cendres title is visually present, not screen-reader-only');check(root.querySelector('.hplay-campaign-foot').textContent.includes('0/5'),'real progress retained');check(root.querySelector('.hplay-campaign-card').getBoundingClientRect().height>=200,'editorial campaign card size');output.push('heritage fixture');document.body.setAttribute('data-pn-test','PASS');document.body.setAttribute('data-pn-coverage',output.join(','));
 }catch(e){document.body.setAttribute('data-pn-test','FAIL');document.body.setAttribute('data-pn-error',String(e));document.body.setAttribute('data-pn-coverage',output.join(','))}
 },300);
});
</script>`;
const html=(full?index.replace('<head>','<head>'+bootstrap):isolated).replace('</body>',testScript+'</body>');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const server=createServer(async(req,res)=>{
 try{const n=new URL(req.url,'http://localhost').pathname;if(n==='/__pn_test'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)}
 const f=path.resolve(dir,'.'+n);if(!f.startsWith(dir+path.sep)){res.statusCode=404;return res.end()}
 const buf=await readFile(f);res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(buf)
 }catch{res.statusCode=404;res.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 for(const [w,h] of [[390,844],[1366,900]]){
  // DevTools rather than --dump-dom: virtual time and app intervals can prevent the latter from exiting.
  let browser,port,ws,body='',startupLog='';
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  // Retry only process startup, never a failed assertion or browser interaction.
  try{
   for(let attempt=0;attempt<3&&!port;attempt++){
    const profile=path.join(work,'p'+w+'-'+attempt);
    browser=spawn(chrome,['--headless','--disable-gpu','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--window-size='+w+','+h,'--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
    browser.stderr?.on('data',buf=>{startupLog=(startupLog+buf.toString()).slice(-2500)});
    browser.on('error',err=>{startupLog=(startupLog+String(err)).slice(-2500)});
    for(let i=0;i<200&&!port;i++){try{port=Number((await readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0])}catch{}if(!port){if(browser.exitCode!==null)break;await sleep(100)}}
    if(!port){browser.kill('SIGKILL');await sleep(300)}
   }
   assert.ok(port,'Chrome debugging port unavailable after startup retries: '+startupLog);
   const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
   ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
   await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true})});
   let seq=0;const pending=new Map();
   ws.addEventListener('message',e=>{const r=JSON.parse(e.data);if(r.method==='Runtime.consoleAPICalled'){const msg=(r.params?.args||[]).map(x=>x.value||'').join(' ');if(msg.startsWith('PN TEST'))console.log(msg)}const fn=pending.get(r.id);if(fn){pending.delete(r.id);fn(r)}});
   const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method))},20000);pending.set(id,r=>{clearTimeout(timer);if(r.error)reject(Error(r.error.message));else resolve(r.result)});ws.send(JSON.stringify({id,method,params}))});
   await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<700});
   await call('Runtime.enable');await call('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/__pn_test'});
   for(let i=0;i<100;i++){
    const r=await call('Runtime.evaluate',{expression:'document.body ? document.body.outerHTML.slice(0,1600) : ""',returnByValue:true});
    body=r.result?.value||'';
    if(/data-pn-test="(?:PASS|FAIL)"/.test(body))break;
    await sleep(200);
   }
   body=body.match(/<body\b[^>]*>/)?.[0]||body;
  }finally{
   if(ws)ws.close();
   if(browser&&browser.exitCode===null){browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1500)]);if(browser.exitCode===null)browser.kill('SIGKILL')}
  }
  assert.match(body,/data-pn-test="PASS"/,w+'x'+h+' '+body.slice(0,1000));
  console.log('PASS approved interface Chromium '+w+'x'+h+' canonical home template and catalogue/room fixtures: '+body.match(/data-pn-coverage="([^"]+)"/)?.[1]);
 }
}finally{server.close();await rm(work,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(e=>console.warn('Temporary Chrome cleanup:',e.code))}

// V854: retain room-bound draw protection and red settings controls.
const draw854=await read('omerta-v12-39.js');
assert.doesNotMatch(draw854,/applyVisual\(String\(roleLabel\(visual\.labels/,'Draw animation must not show a competing role label');
assert.match(draw854,/const drawIsCurrent=\(\)=>STATE\.view==='lobby'&&STATE\.room===visual\.room&&STATE\.token===visual\.token/);
assert.match(draw854,/await chooseRoleOnServer\(picked, sid\);\s*if\(!drawIsCurrent\(\)\)return;/);
assert.match(draw854,/finishVisual\(drawCopy\('TIRER','DRAW'\)\)/);
assert.match(css,/igr-settings-footer>\.btn\.primary\{min-height:48px/);

assert.match(css,/@keyframes igr872DoorPassage/);
assert.match(css,/boot-waiting \.intro-whiteout\{\s*display:block!important;opacity:1!important;animation:none!important;\s*background:#0b0b0d!important/);

 {
 // V855: execute the production role draw with simulated authoritative room snapshots.
 const legacyDraw=await read('omerta-v12-30.js');
 assert.match(legacyDraw,/if\(window\.IGR_ROLE_DRAW_V855\)return/);
 const start=draw854.indexOf('  function secureIndex('),end=draw854.indexOf('  const beforeManualChoice=',start);
 assert(start>=0&&end>start);
 for(const sid of ['001','020','021','025','026','028','029','030','031','032','034']){
   const data={room:{scenario_id:sid,status:'lobby'},player:{id:'p1',preferred_role:null},players:[{id:'p1',preferred_role:null},{id:'p2',preferred_role:'full'}]};
   const STATE={view:'lobby',room:'A',token:'T',sync:data,playerId:'p1'};
   let calls=[],choice=null,notes=[],errors=[];
   const context={STATE,window:{IGR_LOCALE:'fr'},crypto:{getRandomValues:b=>{b[0]=0;return b}},performance:{now:()=>1000},DRAW_MIN_MS:0,DRAW_RESULT_MS:0,
     scenario:id=>({id}),visibleScenarioId:()=>sid,publicRoleLabel:id=>id,roleInfo:id=>({label:id}),isOmerta:id=>/^02[1-5]$/.test(id),
     roleChoiceSummary:()=>[{id:'full',cap:1,taken:1},{id:'rejected',cap:1,taken:0},{id:'valid',cap:1,taken:0}],
     syncNow:async()=>structuredClone(data),rpc:async(name,args)=>{calls.push([name,args.p_role]);if(args.p_role==='rejected')throw Error('role_not_allowed');data.player.preferred_role=args.p_role;data.players[0].preferred_role=args.p_role;return{ok:true,role:args.p_role}},
     requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{},clearTimeout:()=>{},setTimeout:()=>1,queueMicrotask:()=>{},document:{querySelector:()=>null},ensureChoiceStatusCard:()=>{choice=data.player.preferred_role},refreshOmertaUi:()=>{},toast:s=>notes.push(s),console:{error:(...e)=>errors.push(e)},chooseRandomLobbyRole:null};
   runInNewContext(draw854.slice(start,end),context);
   await context.chooseRandomLobbyRole();
   assert.equal(choice,'valid',sid+' must confirm an available role after a rejected candidate');
   assert.equal(calls.length,2,sid+' must not retry the rejected role');
   assert.equal(calls[0][0],/^02[1-5]$/.test(sid)?'igr_omerta_choose_role':'igr_v4_choose_role');
   assert(!notes.some(n=>/Rôle tiré|Role drawn/i.test(n))&&errors.length===0,'Successful draws must not show a duplicate bottom toast');
 }
 console.log('PASS V855 authoritative random role flow across Base, Omerta, Terror, Cartel and Regime fixtures.');

}

assert.match(css,/igr872DoorPassage 1\.15s/);assert.match(css,/opening:not\(\.boot-waiting\) \.intro-whiteout\{\s*display:block!important/);

assert.match(css,/V860 — one painted glyph/);
assert.match(css,/casino-entry \.hplay-campaign-foot>i\{justify-self:end!important/);
assert.match(css,/\.igr-join-actions\{display:flex!important;width:auto!important;flex:0 0 auto!important;justify-content:flex-end!important/);
const app860=await read('app-v11.js');assert.match(app860,/if\(awake&&sequence===INTRO\.sequence&&INTRO\.playing&&performance\.now\(\)-cueStart<140\)playDoorPassageCue\(\)/);assert.match(app860,/reduced\?30:1370\)/);

assert.match(css,/V861 — restrained monochrome Heritage status/);
assert.match(css,/\.heritage-premium-badge\{color:#f0f1f3!important/);

assert.match(css,/V863 — stable home shortcut glyphs/);
assert.doesNotMatch(css,/\.home-action\[onclick\*="go(?:Rules|Profile)"\]>\.icon:not\(:has/);

assert.match(css,/@keyframes igr872DoorPassage\{\s*0%\{[^}]+\}\s*30%\{[^}]+\}\s*55%\{[^}]+\}\s*71%\{[^}]+\}\s*86%,100%\{[^}]+\}\s*\}/);
assert.match(app860,/e\.animationName==='igr872DoorPassage'\)finishDoorEntry/);
const nav865=await read('lobby-ui-fix-v13.js');const navSection865=nav865.slice(nav865.indexOf('function returnToScenarioList()'),nav865.indexOf('function openLobbySettings()'));assert.doesNotMatch(navSection865,/requestAnimationFrame\(\(\)=>requestAnimationFrame/);assert.match(navSection865,/behavior:'instant'/);

assert.match(css,/@keyframes igr872DoorFlash/);
assert.match(css,/scale\(2\.05\)/);
const dlc866=await read('dlc-suite-v12-37.js');const dlcEntry866=dlc866.slice(dlc866.indexOf('async function enterRoomState('),dlc866.indexOf('async function createDlcRoom('));assert.doesNotMatch(dlcEntry866,/await pushProfile(?:Avatar|Cosmetics)/);assert.match(dlcEntry866,/startRoomWatcher\(\);\s*const fresh=await syncNow/);

const originalPoster=await read('intro-poster-v18.css');
const originalDoor=originalPoster.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/)[0];
assert(originalDoor.length>50000,'Original high-resolution photographic asset');
assert(css.includes(originalDoor),'Use the exact original photographic door');
assert.doesNotMatch(css,/--igr870-room:|--igr867-photo:/);
assert.match(css,/@keyframes igr872PosterExit\{0%,72%\{opacity:1\}82%,100%\{opacity:0\}\}/);
assert.match(css,/@keyframes igr872DoorReveal\{0%,84%\{opacity:1\}100%\{opacity:0\}\}/);
assert.match(css,/@keyframes igr872ThresholdLight/);

assert.match(css,/V871 — restore the original monochrome photographic threshold/);
assert.match(css,/@keyframes igr872WhiteFill\{\s*0%,48%\{opacity:0\}\s*64%\{opacity:\.40\}\s*72%,100%\{opacity:1\}\s*\}/);
assert.match(css,/\.intro-whiteout::after\{\s*content:"";position:absolute;inset:0;background:#fff/);
