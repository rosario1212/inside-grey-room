// v777 — smoke checks for the unified fact-led suspect-card layout.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const load=p=>readFileSync(p,'utf8');
const render=load('suspect-natural-cards-v777.js');
const html=load('index.html');
const web=load('scripts/build-web.mjs');
const mobile=load('scripts/build-mobile.mjs');
new Function(render);
for(const label of ['TON HISTOIRE','CE QUE TU AS FAIT','CE QUE TU SAIS','CE QUE TU CACHES','TES RELATIONS','TON OBJECTIF']){
 assert(render.includes(label),'Missing natural card section: '+label);
}
for(const label of ['TA DEFENSE','POUR ECHANGER','CE QUE TU PEUX DEMANDER']){
 assert(render.includes("'"+label+"':'guidance'"),'Directive not classified: '+label);
}
for(const marker of ['player?.public_role','player.private_state','groupSections','storyFallback','igr-private-priority','special.push(child)']){
 assert(render.includes(marker),'Missing preservation/private-only guard: '+marker);
}
assert(!/state\.sync\.players\b|pack\.truth\b|answer_key\b|variant_id\b/.test(render),
  'The card transformer must not use other players, an answer key or variant identifiers');
assert(html.lastIndexOf('suspect-natural-cards-v777.js')>html.lastIndexOf('judicial-card-v773.js'),
  'The final suspect-card layout must load after the other private-card renderers');
assert(web.includes("'suspect-natural-cards-v777.js'"),'Missing Cloudflare file');
assert(mobile.includes("'suspect-natural-cards-v777.js'"),'Missing mobile file');
const dir=process.argv[2];
if(dir){
 assert(existsSync(dir+'/suspect-natural-cards-v777.js'),'Built script missing');
 assert(load(dir+'/index.html').includes('suspect-natural-cards-v777.js'),'Built entry point missing script');
}
console.log('PASS v777: 5 fact-led sections + objective, no scripted guidance, authenticated card only, special secrets preserved, web/mobile inclusion.');


// Run the real wrapper on a small DOM fixture. The fixture contains only
// invented facts, so no private manuscript enters GitHub or CI logs.
class Element {
 constructor(tag,classes='',value=''){this.tagName=tag.toUpperCase();this.className=classes;this.value=value;this.children=[];}
 get textContent(){return this.value+this.children.map(x=>x.textContent).join(' ')}
 set textContent(v){this.value=String(v);this.children=[]}
 appendChild(n){this.children.push(n);return n}
 append(...nodes){nodes.forEach(n=>this.appendChild(n))}
 replaceChildren(...nodes){this.children=nodes}
 matches(selector){return selector.split(',').some(s=>{
   const [tag,...classes]=s.split('.');return (!tag||this.tagName===tag.toUpperCase())&&classes.every(k=>this.className.split(' ').includes(k))
 })}
 querySelector(selector){for(const child of this.children){if(child.matches(selector))return child;const hit=child.querySelector(selector);if(hit)return hit}return null}
 cloneNode(deep){const n=new Element(this.tagName,this.className,this.value);if(deep)n.children=this.children.map(x=>x.cloneNode(true));return n}
 get classList(){return {add:k=>{this.className+=' '+k}}}
}
const make=(tag,classes,value)=>new Element(tag,classes,value);
const block=(title,body)=>{const n=make('div','private-block');n.append(make('h4','',title),make('p','',body));return n};
const fixture=make('div','private-card-v11');
const identity=make('div','igr-private-identity');identity.append(make('b','','QUI TU ES'),make('span','','Comptable'));
const objective=make('div','igr-private-priority');objective.append(make('b','','COMMENT TU GAGNES'),make('span','','Objectif vérifiable'));
const mission=make('div','igr-spy-private-mission','ACTION PRIVÉE');
fixture.append(identity,block('TON HISTOIRE','Tu es Comptable.'),block('CE QUE TU AS FAIT','Tu arrives.'),block('CE QUE TU SAIS','Tu lis le registre.'),block('CE QUE TU SAIS — TA VARIANTE','Tu lis le registre.'),block('CE QUE TU CACHES','Tu caches un document.'),block('TES RELATIONS','Une relation factuelle.'),block('POUR ÉCHANGER','Une question facultative.'),block('TA DÉFENSE','Un conseil distinct.'),objective,mission);
const root=make('div','');root.append(fixture);
Object.defineProperty(root,'innerHTML',{get(){return fixture.textContent},set(_){ }});
const window={privateCardHtml:()=>'<fixture>',IGR_LOCALE:'fr'};
const STATE={sync:{room:{scenario_id:'001'},player:{public_role:'suspect',private_state:{story:'Tu es Comptable.'}}}};
const document={createElement:tag=>tag==='div'&&!root.used?(root.used=true,root):make(tag,'')};
new Function('window','STATE','document',render)(window,STATE,document);
window.privateCardHtml();
const order=fixture.children.map(n=>n.querySelector('h4')?.textContent||n.querySelector('b')?.textContent||n.querySelector('summary')?.textContent||n.textContent);
assert(order.includes('QUI TU ES'),'Identity must remain even if mentioned in story');
assert(order.indexOf('QUI TU ES')<order.indexOf('TON OBJECTIF'),'Identity must precede the objective');
assert(order.indexOf('TON OBJECTIF')<order.indexOf('TON HISTOIRE'),'The actionable objective must precede the facts');
assert(order.indexOf('TON OBJECTIF')<order.indexOf('TES RELATIONS'),'Objective must precede relations');
assert.equal(fixture.children.filter(n=>n.className.split(' ').includes('igr-private-priority')).length,1,'Objective must stay unique');
assert.equal(fixture.children.filter(n=>n.textContent.includes('Une question facultative.')).length,1);
const optional=fixture.children.at(-1);
assert.equal(optional.tagName,'DETAILS','Advice must be collapsed by default');
assert(optional.textContent.includes('pas des preuves'));
assert(optional.textContent.includes('Un conseil distinct.'));
assert.equal(fixture.children.find(n=>n.querySelector('h4')?.textContent==='CE QUE TU SAIS').children.length,2,'Exact duplicates within one knowledge section must be removed');
assert(fixture.children.includes(mission),'Official private mission must remain visible, not optional');
console.log('PASS editorial layout: explicit identity, separate optional help, objective order, exact dedupe and active mission preservation');
