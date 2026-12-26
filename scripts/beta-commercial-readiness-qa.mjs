import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import {resolveNativeRelease} from './mobile-release-version.mjs';

// The store gate runs after the full build; exercise the actual packaged JS there.
const bundle=existsSync(new URL('../www/index.html',import.meta.url))?'www/':'';
const read=p=>readFileSync(new URL('../'+bundle+p,import.meta.url),'utf8');
const slice=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,'Missing shipped implementation: '+a);return s.slice(i,j)};
let count=0;
async function check(name,fn){await fn();count++;console.log('PASS '+name)}
function client(native=true){
 const calls=[],notices=[],events=[],elements=[];
 const root={querySelector:()=>null,appendChild:n=>elements.push(n)};
 const document={readyState:'complete',documentElement:{},querySelector:()=>root,querySelectorAll:()=>[],getElementById:()=>null,
  createElement:()=>({dataset:{},innerHTML:'',setAttribute(){},querySelector:()=>null,addEventListener(){}}),addEventListener(){},body:root};
 const c={window:null,document,location:{hostname:native?'insidegreyroom.local':'example.test',protocol:'https:'},IGR_LOCALE:'fr',
  MutationObserver:class{observe(){}},CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts?.detail}},queueMicrotask,
  addEventListener(){},dispatchEvent:e=>events.push(e),console:{error(){},warn(){}},toast:m=>notices.push(m),h:s=>String(s),
  closeModal(){},refresh:async()=>{},accessStatus:async()=>{},STATE:{view:'home'},omertaScenarios:()=>[],dlcCard:()=>''};
 c.window=c;vm.createContext(c);
 vm.runInContext(read('store-catalog-v69.js'),c);
 if(native)vm.runInContext(read('native-store-boundary-v14.js'),c);
 const adapter=price=>({configured:true,products:Object.fromEntries(c.IGR_STORE_CATALOG.keys.map(k=>[k,{displayPrice:price}])),
  purchase:async(k,p)=>{calls.push(['purchase',k,p.androidProductId]);return{ok:true}},restore:async()=>{calls.push(['restore']);return{}},refresh:async()=>{calls.push(['refresh']);return{}}});
 return{c,calls,notices,events,elements,adapter};
}
function generic(x){
 const p=read('premium-access-sync-v17.js');
 vm.runInContext(slice(p,'  const nativeBuild=','  const store=')+slice(p,'  async function purchaseHostLicence(','  function sectionHtml('),x.c);
}
function omerta(x){
 const p=read('omerta-v12.js');
 vm.runInContext(slice(p,'  const IDS =','  const ROLE_SETS =')+slice(p,'  function accessLabel(','  const baseRenderCreateList=')+slice(p,'  async function purchaseOmerta(','  function renderAccessModal('),x.c);
}
function heritage(x){
 const p=read('heritage-premium-v13-6.js');
 vm.runInContext(slice(p,'  const fr=','  function storage(')+slice(p,'  async function purchaseHeritage(','  async function openCodeAccess(')+slice(p,'  function showModal(','  function openHeritage('),x.c);
}
await check('both native platforms share public 1.0.0 and internal-derived build',()=>{
 const i=resolveNativeRelease('12.11.0','ios',{}),a=resolveNativeRelease('12.11.0','android',{});
 assert.deepEqual(i,a);assert.equal(i.marketingVersion,'1.0.0');assert.equal(i.build,121100);
 assert.equal(resolveNativeRelease('12.11.1','ios',{}).build,121101);
});
await check('shared and platform store overrides are valid and reject malformed values',()=>{
 const env={IGR_STORE_VERSION:'1.0.1',IGR_STORE_BUILD:'121103'};
 assert.deepEqual(resolveNativeRelease('12.11.0','ios',env),resolveNativeRelease('12.11.0','android',env));
 assert.equal(resolveNativeRelease('12.11.0','ios',{IOS_MARKETING_VERSION:'1.1.0',IOS_BUILD_NUMBER:'121105'}).build,121105);
 assert.equal(resolveNativeRelease('12.11.0','android',{ANDROID_VERSION_NAME:'1.1.0',ANDROID_VERSION_CODE:'121105'}).marketingVersion,'1.1.0');
 for(const bad of ['0','-2','1xyz','1.3','2100000001'])assert.throws(()=>resolveNativeRelease('12.11.0','android',{ANDROID_VERSION_CODE:bad}));
 assert.throws(()=>resolveNativeRelease('12.11.0','ios',{IOS_MARKETING_VERSION:'1.0-beta'}));
});
await check('native bridge has no advertised or callable purchase without a complete adapter',async()=>{
 const x=client(),s=x.c.IGR_STORE_COMMERCE;
 for(const key of s.productKeys){assert.equal(s.displayPrice(key),'');assert.equal(s.canPurchase(key),false);await assert.rejects(s.purchase(key))}
 x.c.IGR_STORE_COMMERCE_ADAPTER={configured:true,purchase:async()=>x.calls.push('invalid')};
 assert.equal(s.isConfigured(),false);await assert.rejects(s.purchase('terror'));await assert.rejects(s.restore());assert.equal(x.calls.length,0);
});
await check('configured adapter needs live price, restore stays available',async()=>{
 const x=client(),s=x.c.IGR_STORE_COMMERCE;
 x.c.IGR_STORE_COMMERCE_ADAPTER=x.adapter('');assert(s.isConfigured());assert.equal(s.canPurchase('omerta'),false);
 await assert.rejects(s.purchase('omerta'));await s.restore();assert.equal(x.calls.length,1);
 x.c.IGR_STORE_COMMERCE_ADAPTER=x.adapter('€2.49');assert(s.canPurchase('terror'));assert.equal(s.displayPrice('terror'),'€2.49');
 await s.purchase('terror');assert.deepEqual(x.calls[1],['purchase','terror','igr_dlc_terror']);assert.equal(x.events.at(-1).type,'igr:store-entitlement-changed');
 await assert.rejects(s.purchase('unknown'));
});
await check('standard premium DLC: no broken CTA or fallback price in native beta; existing licence stays usable',async()=>{
 const x=client();generic(x);
 for(const key of ['omerta','terror','cartel','regime']){
  const html=x.c.accessButton(key,{active:false});assert.match(html,/Achats indisponibles/);assert.doesNotMatch(html,/Acheter|onclick|CHF/);
  assert.equal(x.c.accessButton(key,{active:true}),'');
  await x.c.igrPurchaseHostLicence(key);assert.equal(x.calls.length,0);
 }
 assert.doesNotMatch(vm.runInContext("hostOffer('terror')",x.c),/CHF/);
 x.c.IGR_LOCALE='en';assert.match(x.c.accessButton('terror',{}),/Purchases unavailable/);
 x.c.IGR_STORE_COMMERCE_ADAPTER=x.adapter('€2.49');assert.match(x.c.accessButton('terror',{}),/Buy · €2.49/);
 const w=client(false);w.c.igrDlcOpenAccess=()=>{};generic(w);assert.match(w.c.accessButton('terror',{}),/Accès bêta/);
});
await check('OMERTÀ renders an unavailable message, then uses actual store price if ready',async()=>{
 const x=client();omerta(x);x.c.decorateCreateList();assert.match(x.elements.at(-1).innerHTML,/Achats indisponibles/);
 assert.doesNotMatch(x.elements.at(-1).innerHTML,/Acheter ·|CHF|onclick="igrOmertaOpenAccess/);
 await x.c.igrOmertaStorePurchase();assert.equal(x.calls.length,0);
 x.c.IGR_STORE_COMMERCE_ADAPTER=x.adapter('€3.49');x.c.decorateCreateList();assert.match(x.elements.at(-1).innerHTML,/Acheter · €3.49/);
 vm.runInContext("ACCESS.active=true;ACCESS.level='tester'",x.c);x.c.decorateCreateList();assert.match(x.elements.at(-1).innerHTML,/LICENCE TEST HÔTE/);
 const w=client(false);omerta(w);w.c.decorateCreateList();assert.match(w.elements.at(-1).innerHTML,/Accès bêta/);
});
await check('HÉRITAGE native dialog preserves retry and free guest licence text, no unavailable buy button',async()=>{
 const x=client();heritage(x);x.c.showModal({active:false});let html=x.elements.at(-1).innerHTML;
 assert.match(html,/Achats indisponibles/);assert.match(html,/data-action="retry"/);assert.doesNotMatch(html,/data-action="heritage-purchase"|CHF/);
 x.c.showModal({active:true});assert.match(x.elements.at(-1).innerHTML,/invités rejoignent gratuitement/);
 x.c.IGR_STORE_COMMERCE_ADAPTER=x.adapter('€15.49');x.c.showModal({active:false});assert.match(x.elements.at(-1).innerHTML,/Acheter · €15.49/);
 const w=client(false);heritage(w);w.c.showModal({active:false});assert.match(w.elements.at(-1).innerHTML,/data-action="heritage-code"/);
});
console.log('Beta commercial-readiness: '+count+' checks passed.');
