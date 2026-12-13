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
