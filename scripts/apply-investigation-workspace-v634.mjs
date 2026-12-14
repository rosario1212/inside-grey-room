/* Last-pass investigation hierarchy. Preserve all existing scenario-specific renderers. */
import {copyFile,readFile,stat,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const root=process.cwd(),target=path.resolve(process.argv[2]||'dist');
const VERSION='v634-investigation-workspace';
const assets=['investigation-workspace-v634.css','investigation-workspace-v634.js'];
await stat(target);
for(const asset of assets){
 const source=path.join(root,asset);
 await stat(source);
 if(asset.endsWith('.js')){
  const status=spawnSync(process.execPath,['--check',source],{encoding:'utf8'});
  if(status.status!==0)throw new Error('Investigation UX invalid: '+status.stderr);
 }
 await copyFile(source,path.join(target,asset));
}
for(const name of ['index.html','en.html']){
 const f=path.join(target,name);let html=await readFile(f,'utf8');
 html=html.replace(/\s*<link[^>]*href=["']investigation-workspace-v634\.css[^"']*["'][^>]*>/gi,'');
 html=html.replace(/\s*<script[^>]*src=["']investigation-workspace-v634\.js[^"']*["'][^>]*><\/script>/gi,'');
 html=html.replace('</head>',`  <link rel="stylesheet" href="investigation-workspace-v634.css?v=${VERSION}">\n</head>`);
 html=html.replace('</body>',`  <script src="investigation-workspace-v634.js?v=${VERSION}"></script>\n</body>`);
 await writeFile(f,html,'utf8');
}
const swfile=path.join(target,'service-worker.js');
try{
 let sw=await readFile(swfile,'utf8');
 sw=sw.replace(/const CACHE='[^']*';/,`const CACHE='igr-${VERSION}';`);
 for(const asset of assets){
  const old=new RegExp('^\\s*[\\x27\\x22]/'+asset.replaceAll('.','\\.')+'\\?v=[^\\x27\\x22]+[\\x27\\x22],?\\s*$','gmi');
  sw=sw.replace(old,'');
  sw=sw.replace('const SHELL=[',`const SHELL=[\n  '/${asset}?v=${VERSION}',`);
 }
 await writeFile(swfile,sw,'utf8');
}catch(err){if(err?.code!=='ENOENT')throw err}
const core=path.join(target,'app-v11.js');
let app=await readFile(core,'utf8');
app=app.replace(/\/service-worker\.js\?v=[A-Za-z0-9._-]+/g,`/service-worker.js?v=${VERSION}`);
await writeFile(core,app,'utf8');
console.log('Investigation workspace '+VERSION+': scenario-neutral hierarchy applied to '+path.basename(target));


/* v635 final UI layer: loaded after every gameplay and investigation stylesheet.
   No changes to room state, private access rules, scenario variants or scoring. */
const polishVersion='v872-luminous-threshold';
const polishFile='reading-stability-v635.css';
await stat(path.join(root,polishFile));
await copyFile(path.join(root,polishFile),path.join(target,polishFile));
for(const name of ['index.html','en.html']){
 const filename=path.join(target,name);
 let html=await readFile(filename,'utf8');
 html=html.replace(/\s*<link[^>]+href=["']reading-stability-v635\.css[^"']*["'][^>]*>/gi,'');
 html=html.replace('</head>','  <link rel="stylesheet" href="reading-stability-v635.css?v=v872-luminous-threshold">\n</head>');
 html=html.replace(/app-v11\.js\?v=[^"']+/g,'app-v11.js?v=v872-luminous-threshold');
 html=html.replace(/notifications-v12\.js\?v=[^"']+/g,'notifications-v12.js?v=v872-luminous-threshold');
 await writeFile(filename,html,'utf8');
}
try{
 const swFile=path.join(target,'service-worker.js');
 let sw=await readFile(swFile,'utf8');
 sw=sw.replace(/const CACHE='[^']*';/,"const CACHE='igr-v872-luminous-threshold';");
 sw=sw.replace('const SHELL=[',"const SHELL=[\n  '/reading-stability-v635.css?v=v872-luminous-threshold',");
 sw=sw.replace(/\/app-v11\.js\?v=[^'"]+/g,'/app-v11.js?v=v872-luminous-threshold');
 sw=sw.replace(/\/notifications-v12\.js\?v=[^'"]+/g,'/notifications-v12.js?v=v872-luminous-threshold');
 await writeFile(swFile,sw,'utf8');
}catch(err){if(err.code!=='ENOENT')throw err}
console.log('v635 ergonomic reading/notifications/settings layer applied: '+path.basename(target));

// Final release seal: invalidate installed home-screen PWA scripts consistently.
// Prevent an older iPad asset graph from pairing with the freshly-started host phase.
const release='santoro-display-audit-20261108';
const changedAssets=['investigation-workspace-v634.js','investigation-workspace-v634.css',
 'reading-stability-v635.css','gameplay-flow-v13.js','live-cell-v12-44.js',
 'narrative-dossier-v87.js','app-v11.js'];
const versioned=(source)=>{
 let out=source;
 for(const asset of changedAssets){
  const escaped=asset.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  out=out.replace(new RegExp('('+escaped+'\\?v=)[^\\s\x22\x27]+','g'),'$1'+release);
 }
 return out;
};
for(const page of ['index.html','en.html']){
 const filename=path.join(target,page);
 await writeFile(filename,versioned(await readFile(filename,'utf8')),'utf8');
}
try{
 const swFile=path.join(target,'service-worker.js');
 let sw=versioned(await readFile(swFile,'utf8'));
 sw=sw.replace(/const CACHE='[^']*';/,"const CACHE='igr-santoro-display-audit-20261108';");
 await writeFile(swFile,sw,'utf8');
}catch(error){if(error?.code!=='ENOENT')throw error}
const appSourceFile=path.join(target,'app-v11.js');
let currentApp=await readFile(appSourceFile,'utf8');
currentApp=currentApp.replace(/\/service-worker\.js\?v=[A-Za-z0-9._-]+/g,
 '/service-worker.js?v=santoro-display-audit-20261108');
await writeFile(appSourceFile,currentApp,'utf8');
console.log('Santoro PWA freshness seal applied: '+path.basename(target));


// v834 — last-pass Cycle / Enquête split. Reuses the role-authorized
// investigation renderer; leaves the server as the sole gameplay authority.
const cycleRevision='v834-cycle-workspace-20261122';
const cycleAssets=['cycle-workspace-v834.css','cycle-workspace-v834.js'];
for(const asset of cycleAssets){
 const source=path.join(root,asset);
 await stat(source);
 if(asset.endsWith('.js')){
  const result=spawnSync(process.execPath,['--check',source],{encoding:'utf8'});
  if(result.status!==0)throw new Error('v834 Cycle syntax: '+result.stderr);
 }
 await copyFile(source,path.join(target,asset));
}
for(const page of ['index.html','en.html']){
 const file=path.join(target,page);let html=await readFile(file,'utf8');
 html=html.replace(/\s*<link[^>]+href=["']cycle-workspace-v834\.css[^"']*["'][^>]*>/gi,'');
 html=html.replace(/\s*<script[^>]+src=["']cycle-workspace-v834\.js[^"']*["'][^>]*><\/script>/gi,'');
 html=html.replace('</head>','  <link rel="stylesheet" href="cycle-workspace-v834.css?v='+cycleRevision+'">\n</head>');
 html=html.replace('</body>','  <script src="cycle-workspace-v834.js?v='+cycleRevision+'"></script>\n</body>');
 await writeFile(file,html,'utf8');
}
try{
 const file=path.join(target,'service-worker.js');let sw=await readFile(file,'utf8');
 for(const asset of cycleAssets){
  sw=sw.split('\n').filter(line=>!line.includes('/'+asset+'?v=')).join('\n');
  const url='/'+asset+'?v='+cycleRevision;
  sw=sw.replace('const SHELL=[',"const SHELL=[\n  '"+url+"',");
 }
 // Keep the v634 release cache key expected by existing cross-platform gates.
 // The v834 versioned asset URLs are still new SW install entries.
 await writeFile(file,sw,'utf8');
}catch(error){if(error?.code!=='ENOENT')throw error}
console.log('v834 Cycle/Enquête split and mobile roster overlap correction installed.');


// v835 — live-player focus, public party roster and action clarity.
// Install after the v834 tab split; keep underlying phases and RPC handlers unchanged.
const playerFocusRevision='v835-player-focus-20261122';
const playerFocusAssets=['live-player-focus-v835.css','live-player-focus-v835.js'];
for(const asset of playerFocusAssets){
 const src=path.join(root,asset);
 await stat(src);
 if(asset.endsWith('.js')){
  const check=spawnSync(process.execPath,['--check',src],{encoding:'utf8'});
  if(check.status!==0)throw new Error('v835 player focus syntax failed: '+check.stderr);
 }
 await copyFile(src,path.join(target,asset));
}
for(const page of ['index.html','en.html']){
 const file=path.join(target,page);let html=await readFile(file,'utf8');
 html=html.replace(/\s*<link[^>]+href=["']live-player-focus-v835\.css[^"']*["'][^>]*>/gi,'');
 html=html.replace(/\s*<script[^>]+src=["']live-player-focus-v835\.js[^"']*["'][^>]*><\/script>/gi,'');
 html=html.replace('</head>','  <link rel="stylesheet" href="live-player-focus-v835.css?v='+playerFocusRevision+'">\n</head>');
 html=html.replace('</body>','  <script src="live-player-focus-v835.js?v='+playerFocusRevision+'"></script>\n</body>');
 await writeFile(file,html,'utf8');
}
try{
 const file=path.join(target,'service-worker.js');let sw=await readFile(file,'utf8');
 for(const asset of playerFocusAssets){
  sw=sw.split('\n').filter(line=>!line.includes('/'+asset+'?v=')).join('\n');
  sw=sw.replace('const SHELL=[',"const SHELL=[\n  '/"+asset+"?v="+playerFocusRevision+"',");
 }
 // Existing v634 build gates assert the historical cache key; versioned v835
 // resources in the SW manifest still trigger service-worker script updates.
 await writeFile(file,sw,'utf8');
}catch(error){if(error?.code!=='ENOENT')throw error}
const playerFocusQA=spawnSync(process.execPath,
 ['scripts/v835-live-player-focus-check.mjs',target],{encoding:'utf8'});
if(playerFocusQA.status!==0)throw new Error('v835 player focus regression: '+playerFocusQA.stderr);
console.log(playerFocusQA.stdout.trim());
console.log('v835 public live player focus installed: '+path.basename(target));

// v836 — premium on-phone hierarchy. Keep v835 role and roster protections;
// only presentation/labels change. Bundled after all gameplay renderers.
const screenRevision='v836-premium-20261123';
const screenAssets=['live-screen-ux-v836.css','live-screen-ux-v836.js'];
for(const asset of screenAssets){
 const src=path.join(root,asset);await stat(src);
 if(asset.endsWith('.js')){
  const check=spawnSync(process.execPath,['--check',src],{encoding:'utf8'});
  if(check.status!==0)throw new Error('v836 screen syntax failed: '+check.stderr);
 }
 await copyFile(src,path.join(target,asset));
}
for(const page of ['index.html','en.html']){
 const file=path.join(target,page);let html=await readFile(file,'utf8');
 for(const asset of screenAssets){
  const escaped=asset.replaceAll('.','\\.');
  const re=asset.endsWith('.css')
   ?new RegExp('\\s*<link[^>]+href=["\\x27]'+escaped+'[^"\\x27]*["\\x27][^>]*>','gi')
   :new RegExp('\\s*<script[^>]+src=["\\x27]'+escaped+'[^"\\x27]*["\\x27][^>]*><\\/script>','gi');
  html=html.replace(re,'');
 }
 html=html.replace('</head>','  <link rel="stylesheet" href="live-screen-ux-v836.css?v='+screenRevision+'">\n</head>');
 html=html.replace('</body>','  <script src="live-screen-ux-v836.js?v='+screenRevision+'"></script>\n</body>');
 await writeFile(file,html,'utf8');
}
try{
 const file=path.join(target,'service-worker.js');let sw=await readFile(file,'utf8');
 for(const asset of screenAssets){
  sw=sw.split('\n').filter(line=>!line.includes('/'+asset+'?v=')).join('\n');
  sw=sw.replace('const SHELL=[',"const SHELL=[\n  '/"+asset+"?v="+screenRevision+"',");
 }
 await writeFile(file,sw,'utf8');
}catch(error){if(error?.code!=='ENOENT')throw error}
console.log('v836 premium mobile game screen installed: '+path.basename(target));

// v837 — dedicated regular-dossier role selection viewport stability on iOS.
// Applied after all lobby renderers; no RPC, timer or role logic modification.
const roleStabilityVersion='v837-classic-role-scroll-20261123';
const roleStabilityAsset='lobby-role-stability-v837.js';
const roleSource=path.join(root,roleStabilityAsset);
await stat(roleSource);
const roleSyntax=spawnSync(process.execPath,['--check',roleSource],{encoding:'utf8'});
if(roleSyntax.status!==0)throw new Error('v837 role stability JS invalid: '+roleSyntax.stderr);
await copyFile(roleSource,path.join(target,roleStabilityAsset));
for(const page of ['index.html','en.html']){
 const file=path.join(target,page);let html=await readFile(file,'utf8');
 html=html.replace(/\s*<script[^>]+src=["']lobby-role-stability-v837\.js[^"']*["'][^>]*><\/script>/gi,'');
 html=html.replace('</body>','  <script src="'+roleStabilityAsset+'?v='+roleStabilityVersion+'"></script>\n</body>');
 await writeFile(file,html,'utf8');
}
try{
 const file=path.join(target,'service-worker.js');let sw=await readFile(file,'utf8');
 sw=sw.split('\n').filter(line=>!line.includes('/'+roleStabilityAsset+'?v=')).join('\n');
 sw=sw.replace('const SHELL=[',"const SHELL=[\n  '/"+roleStabilityAsset+"?v="+roleStabilityVersion+"',");
 await writeFile(file,sw,'utf8');
}catch(error){if(error?.code!=='ENOENT')throw error}
console.log('v837 classic role stability bundled: '+path.basename(target));



// Official evidence presentations, server-side authorization and quota.
const interviewAsset='interview-evidence-v830.js';
const interviewVersion='v830-interview-evidence-20261213';
const interviewSyntax=spawnSync(process.execPath,['--check',path.join(root,interviewAsset)],{encoding:'utf8'});
if(interviewSyntax.status!==0)throw new Error(interviewSyntax.stderr);
await copyFile(path.join(root,interviewAsset),path.join(target,interviewAsset));
for(const page of ['index.html','en.html']){
 const file=path.join(target,page);let html=await readFile(file,'utf8');
 html=html.replace(/\s*<script[^>]*src=["']interview-evidence-v830\.js[^"']*["'][^>]*><\/script>/gi,'');
 html=html.replace('</body>','  <script src="'+interviewAsset+'?v='+interviewVersion+'"></script>\n</body>');
 await writeFile(file,html,'utf8');
}
try{
 const file=path.join(target,'service-worker.js');let sw=await readFile(file,'utf8');
 sw=sw.split('\n').filter(line=>!line.includes('/'+interviewAsset+'?v=')).join('\n');
 sw=sw.replace('const SHELL=[',"const SHELL=[\n  '/"+interviewAsset+"?v="+interviewVersion+"',");
 await writeFile(file,sw,'utf8');
}catch(error){if(error?.code!=='ENOENT')throw error}
const interviewQA=spawnSync(process.execPath,['scripts/v830-interview-evidence-check.mjs',target],{encoding:'utf8'});
if(interviewQA.status!==0)throw new Error(interviewQA.stderr);
console.log(interviewQA.stdout.trim());


// Psychological Noir replaces v840 (not an accumulating override).
const pnVersion='premium-interface-v872-20261214';
const pnAssets=['psychological-noir-v841.css','psychological-noir-v841.js'];
const drawAsset='omerta-v12-39.js';
const versionDraw=source=>source.replace(/(omerta-v12-39\.js|omerta-polish-v12\.js|omerta-v12-30\.js|role-tree-polish-v12-29\.js|omerta-hotfix-v12\.js|interface-polish-v14\.js|locale-runtime-v12-23\.js|heritage-premium-v13-6\.js|ui-polish-v12\.js|lobby-ui-fix-v13\.js|dlc-suite-v12-37\.js)\?v=[A-Za-z0-9._-]+/g,(_,asset)=>asset+'?v='+pnVersion);
await copyFile(path.join(root,drawAsset),path.join(target,drawAsset));
for(const asset of ['omerta-polish-v12.js','omerta-v12-30.js','role-tree-polish-v12-29.js','omerta-hotfix-v12.js','interface-polish-v14.js','locale-runtime-v12-23.js','heritage-premium-v13-6.js','ui-polish-v12.js','lobby-ui-fix-v13.js','dlc-suite-v12-37.js'])await copyFile(path.join(root,asset),path.join(target,asset));
const pnArt=['assets/intro-v10-14.webp','assets/scenario-001-v10-13.webp','assets/omerta-021-l-enveloppe.webp','assets/terror-026-la-ville-tombe-v750.webp','assets/cartel-029-poster-v2.svg','assets/regime-032-les-archives-du-palais.webp']; // Existing canonical artwork, reused for navigation.
for(const asset of [...pnAssets,...pnArt])await copyFile(path.join(root,asset),path.join(target,asset));
for(const page of ['index.html','en.html']){
 const file=path.join(target,page);let html=await readFile(file,'utf8');
 html=html.replace(/<link[^>]*href="noir-premium-v840\.css[^"]*"[^>]*>/g,'').replace(/<script[^>]*src="noir-premium-v840\.js[^"]*"[^>]*><\/script>/g,'');
 html=versionDraw(html);
 html=html.replace('</head>','  <link rel="stylesheet" href="'+pnAssets[0]+'?v='+pnVersion+'">\n</head>');
 html=html.replace('</body>','  <script src="'+pnAssets[1]+'?v='+pnVersion+'"></script>\n</body>');
 await writeFile(file,html,'utf8');
}
try{
 const file=path.join(target,'service-worker.js');let sw=await readFile(file,'utf8');
 sw=versionDraw(sw);
 sw=sw.split('\n').filter(line=>!line.includes('/noir-premium-v840.')).join('\n');
 for(const asset of pnAssets){
  sw=sw.split('\n').filter(line=>!line.includes('/'+asset)).join('\n');
  const url='/'+asset+(asset.startsWith('assets/')?'':'?v='+pnVersion);
  sw=sw.replace('const SHELL=[',"const SHELL=[\n  '"+url+"',");
 }
 await writeFile(file,sw,'utf8');
}catch(error){if(error?.code!=='ENOENT')throw error}
const pnQA=spawnSync(process.execPath,['scripts/v841-psychological-noir-check.mjs',target],{encoding:'utf8'});
if(pnQA.status!==0)throw new Error(pnQA.stderr);
console.log(pnQA.stdout.trim());


// V873: the final live ergonomics patch updates both language shells and
// their precached URLs. Leave the earlier v634 cache contract intact.
const v873Files=['app-v11.js','objective-dedupe-v56.js','authoritative-runtime-v40.js','intuitive-live-v838.js','game-tab-stability-host-v827.js','psychological-noir-v841.js'];
const v873Version='v873-live-ergonomics-20261214';
const v873Url=source=>source.replace(/(app-v11\.js|objective-dedupe-v56\.js|authoritative-runtime-v40\.js|intuitive-live-v838\.js|game-tab-stability-host-v827\.js|psychological-noir-v841\.js)\?v=[A-Za-z0-9._-]+/g,(_,asset)=>asset+'?v='+v873Version);
for(const page of ['index.html','en.html']){
 const filename=path.join(target,page);
 await writeFile(filename,v873Url(await readFile(filename,'utf8')),'utf8');
}
try{
 const filename=path.join(target,'service-worker.js');
 let sw=v873Url(await readFile(filename,'utf8'));
 for(const asset of v873Files)if(!sw.includes('/'+asset+'?v='+v873Version)){
  sw=sw.replace('const SHELL=[',"const SHELL=[\n  '/"+asset+"?v="+v873Version+"',");
 }
 await writeFile(filename,sw,'utf8');
}catch(error){if(error?.code!=='ENOENT')throw error}


// V874 final freshness seal for the three live-information paths and core.
const v874Version='v874-live-information-20261214';
const v874Assets=['app-v11.js','notifications-v12.js','interview-evidence-v830.js','public-broadcasts-v49.js'];
const v874Url=source=>source.replace(/(app-v11\.js|notifications-v12\.js|interview-evidence-v830\.js|public-broadcasts-v49\.js)\?v=[A-Za-z0-9._-]+/g,(_,asset)=>asset+'?v='+v874Version);
for(const page of ['index.html','en.html']){
 const filename=path.join(target,page);
 await writeFile(filename,v874Url(await readFile(filename,'utf8')),'utf8');
}
try{
 const filename=path.join(target,'service-worker.js');
 let sw=v874Url(await readFile(filename,'utf8'));
 for(const asset of v874Assets)if(!sw.includes('/'+asset+'?v='+v874Version)){
  sw=sw.replace('const SHELL=[',"const SHELL=[\n  '/"+asset+"?v="+v874Version+"',");
 }
 await writeFile(filename,sw,'utf8');
}catch(error){if(error?.code!=='ENOENT')throw error}


// V875: final app asset version; both language shells and the installed PWA.
const v875Version='v875-live-stability-20261214';
const v875Url=source=>source.replace(/app-v11\.js\?v=[A-Za-z0-9._-]+/g,'app-v11.js?v='+v875Version);
for(const page of ['index.html','en.html']){
 const filename=path.join(target,page);
 await writeFile(filename,v875Url(await readFile(filename,'utf8')),'utf8');
}
try{
 const filename=path.join(target,'service-worker.js');
 let sw=v875Url(await readFile(filename,'utf8'));
 if(!sw.includes('/app-v11.js?v='+v875Version))sw=sw.replace('const SHELL=[',"const SHELL=[\n  '/app-v11.js?v="+v875Version+"',");
 await writeFile(filename,sw,'utf8');
}catch(error){if(error?.code!=='ENOENT')throw error}


// V876: final asset freshness for display deduplication and stable reading.
const v876Version='v876-display-deduplication-20261214';
const v876Assets=['common-dossier-v106.js','public-broadcasts-v49.js','interview-evidence-v830.js','psychological-noir-v841.js'];
const v876Url=source=>source.replace(/(common-dossier-v106\.js|public-broadcasts-v49\.js|interview-evidence-v830\.js|psychological-noir-v841\.js)\?v=[A-Za-z0-9._-]+/g,(_,asset)=>asset+'?v='+v876Version);
for(const page of ['index.html','en.html']){
 const filename=path.join(target,page);
 await writeFile(filename,v876Url(await readFile(filename,'utf8')),'utf8');
}
try{
 const filename=path.join(target,'service-worker.js');
 let sw=v876Url(await readFile(filename,'utf8'));
 for(const asset of v876Assets)if(!sw.includes('/'+asset+'?v='+v876Version))sw=sw.replace('const SHELL=[',"const SHELL=[\n  '/"+asset+"?v="+v876Version+"',");
 await writeFile(filename,sw,'utf8');
}catch(error){if(error?.code!=='ENOENT')throw error}
