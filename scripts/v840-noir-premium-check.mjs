import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import path from 'node:path';
const dir=path.resolve(process.argv[2]||'dist');
const read=name=>readFile(path.join(dir,name),'utf8');
const [js,css]=await Promise.all([read('noir-premium-v840.js'),read('noir-premium-v840.css')]);
const window={};runInNewContext(js,{window},{timeout:2000});
const a=window.IGR_NOIR_PREMIUM;
for(const [id,expected] of [['001','base'],['020','base'],['021','omerta'],['025','omerta'],['026','terror'],['028','terror'],['029','cartel'],['031','cartel'],['032','regime'],['034','regime']])assert.equal(a.campaign(id),expected);
for(const key of ['kuroi','cendres','maitre','casino'])assert.equal(a.campaign('','hplay hplay-theme-'+key),key);
for(const key of ['card','cycle','investigation','channel','timeline','video','rules','final52'])assert.ok(a.tabs[key]);
assert.doesNotMatch(js,/\b(?:rpc|fetch|localStorage|sessionStorage|secret_role|private_state|setTab|innerHTML|outerHTML)\b/);
assert.doesNotMatch(css,/\bdisplay\s*:\s*none|pointer-events\s*:\s*none[^}]*button/);
assert.match(css,/prefers-reduced-motion/);assert.match(css,/focus-visible/);
for(const page of ['index.html','en.html']){
 const html=await read(page);
 assert.match(html,/noir-premium-v840\.css\?v=noir-premium-v840-20261213/);
 assert.match(html,/noir-premium-v840\.js\?v=noir-premium-v840-20261213/);
}
const sw=await read('service-worker.js').catch(e=>e.code==='ENOENT'?null:Promise.reject(e));
if(sw)for(const ext of ['css','js'])assert.ok(sw.includes('/noir-premium-v840.'+ext+'?v=noir-premium-v840-20261213'));
console.log('PASS Noir Premium: public theme mapping, navigation icons, no gameplay/private-state API, focus/reduced motion, bilingual bundle.');

// Real Chromium rendering on Linux runners (no additional dependency or network).
// Fixture uses production style assets and the actual Noir script; not a live room.
import {spawnSync} from 'node:child_process';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
const chrome=[process.env.CHROME_BIN,'google-chrome','chromium','chromium-browser','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean)
 .find(bin=>spawnSync(bin,['--version'],{encoding:'utf8',timeout:5000}).status===0);
if(chrome){
 const work=await mkdtemp(path.join(tmpdir(),'igr-noir-'));
 const file=path.join(work,'check.html');
 try{
  const styles=['styles-v11.css','live-screen-ux-v836.css','intuitive-live-v838.css','noir-premium-v840.css'];
  const links=styles.map(x=>'<link rel="stylesheet" href="'+pathToFileURL(path.join(dir,x)).href+'">').join('');
  const script=pathToFileURL(path.join(dir,'noir-premium-v840.js')).href;
  const fixture='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+links+'</head><body><div id="app"><main class="page game-v11"><div class="game-head-v11"><div class="kicker">DOSSIER 001 · Cycle 2/3</div><h1>La Chambre 222</h1></div><div class="phase-strip"><div><strong>Interrogatoire</strong></div><div class="phase-clock">00:29</div></div><div id="igr835Spotlight" data-action-type="interrogation"><div class="igr835-eyebrow">Interrogatoire</div><strong class="igr835-focus-names">Personnage de test</strong></div><div class="tabs-v11 igr838-nav igr838-ready" style="--igr838-count:5"><button data-view="card" class="tab igr838-main-tab active" onclick="window.clicked=true">Ma fiche</button><button data-view="cycle" class="tab igr838-main-tab">Actions</button><button data-view="investigation" class="tab igr838-main-tab">Preuves</button><button data-view="channel" class="tab igr838-main-tab">Messages</button><button class="igr838-more-btn">Plus</button></div><details id="igr830InterviewEvidence" class="igr634-group"><summary class="igr634-summary">Présenter une preuve · 1/2</summary><div class="igr634-body"><button>Présenter officiellement</button></div></details><section class="game-panel-v11"><div class="private-card-v11"><div class="private-block danger-soft"><h4>Ce que tu caches</h4><p>Texte de test.</p></div><div class="igr-private-priority"><b>Ton objectif</b></div></div></section></main></div><script>window.STATE={view:"game",sync:{room:{scenario_id:"001",phase:"interrogation",cycle:2}}};window.clicked=false;</script><script src="'+script+'"></script><script>addEventListener("load",()=>{try{const a=IGR_NOIR_PREMIUM;const main=document.querySelector("main");const b=document.querySelector("[data-view=card]");a.patch();a.patch();b.click();const nav=document.querySelector(".tabs-v11");const ev=document.querySelector("#igr830InterviewEvidence summary");const noOverflow=[nav,ev,main].every(e=>e.scrollWidth<=e.clientWidth+3);const visible=[b,ev].every(e=>e.getBoundingClientRect().height>=40);const pass=clicked&&noOverflow&&visible&&b.querySelectorAll("svg").length===1&&main.dataset.noirUrgent==="true"&&main.dataset.noirCampaign==="base"&&document.querySelectorAll(".np-cycle-meter [data-filled=true]").length===2&&!!ev.querySelector("svg")&&!!document.querySelector(".danger-soft svg");document.body.setAttribute("data-noir-result",pass?"PASS":"FAIL");}catch(e){document.body.setAttribute("data-noir-result","ERROR");document.body.append(String(e));}});</script></body></html>';
  await writeFile(file,fixture,'utf8');
  for(const [w,h] of [[390,844],[1366,900]]){
   const result=spawnSync(chrome,['--headless','--disable-gpu','--no-sandbox','--disable-dev-shm-usage','--allow-file-access-from-files','--window-size='+w+','+h,'--dump-dom','--virtual-time-budget=1500','--user-data-dir='+path.join(work,'profile-'+w),pathToFileURL(file).href],{encoding:'utf8',timeout:30000,maxBuffer:2*1024*1024});
   assert.equal(result.status,0,result.stderr);
   assert.match(result.stdout,/data-noir-result="PASS"/,'Browser fixture failed at '+w+'x'+h);
   console.log('PASS Noir Premium Chromium viewport '+w+'x'+h+' — visible controls, icon idempotence, handlers, phase and progress.');
  }
 }finally{await rm(work,{recursive:true,force:true})}
}else console.log('SKIP Noir Chromium fixture: browser not installed on this runner.');
