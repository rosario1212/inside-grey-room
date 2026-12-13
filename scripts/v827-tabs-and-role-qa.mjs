import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = path => readFileSync(path,'utf8');
const html = read('index.html');
const css = read('game-tab-stability-v827.css');
const ui = read('game-tab-stability-host-v827.js');
const nav = read('global-navigation-v766.js');
const db = read('supabase/migrations/20261122135000_v827_investigator_confrontation_and_skip_guard.sql');
const build = read('scripts/build-web.mjs');
const sw = read('service-worker.js');
const core = read('app-v11.js');

assert.match(html,/game-tab-stability-v827\.css/,'v827 CSS loaded');
assert.match(html,/game-tab-stability-host-v827\.js/,'v827 JS loaded');
assert.match(build,/'game-tab-stability-v827\.css'/,'CSS shipped in dist');
assert.match(build,/'game-tab-stability-host-v827\.js'/,'JS shipped in dist');
assert.match(sw,/game-tab-stability-v827\.css/,'CSS cached for PWA');
assert.match(sw,/game-tab-stability-host-v827\.js/,'JS cached for PWA');
assert.match(css,/flex-wrap:\s*nowrap/,'tab rail stays one row');
assert.match(ui,/window\.setTab\s*=\s*function/,'game tab switch overridden');
// Exercise the real navigation wrapper, not the name of a removed helper.
const moves=[];let currentTop=80,renderCount=0;
const rail={scrollLeft:23,getBoundingClientRect:()=>({top:currentTop,bottom:currentTop+44})};
const game={querySelector:()=>rail};
const STATE={tab:'card',sync:{room:{status:'playing',phase:'event_select'},player:{public_role:'enqueteur'}}};
const window={STATE,scrollY:300,setTab(){throw Error('unexpected fallback')},saveSession(){},
 renderGame(){renderCount++;currentTop+=45;window.scrollY=255;rail.scrollLeft=0;},
 scrollTo(options){moves.push(options);window.scrollY=options.top;}};
new Function('window','document','innerHeight',ui)(window,{getElementById:()=>({querySelector:()=>game})},800);
window.setTab('cycle');
assert.equal(STATE.tab,'cycle');assert.equal(renderCount,1);assert.equal(rail.scrollLeft,23);
assert.deepEqual(moves,[{top:300,left:0,behavior:'instant'}],'Restore the visible navigation position once');
window.setTab('cycle');assert.equal(renderCount,1,'Selected tab must not rerender');
assert.equal(moves.length,1,'No delayed viewport correction after the click');
assert.doesNotMatch(ui,/requestAnimationFrame|\.style\.minHeight/,'No delayed scroll or artificial page height');
assert.doesNotMatch(ui,/scrollTo\(\s*0\s*,\s*0\s*\)/,'game tab handler never jumps to top');
assert.match(nav,/switchingGameTab/,'navigation distinguishes tab from route');
assert.match(nav,/!switchingGameTab\)noSmoothTop/,'global navigation preserves tab scroll');
assert.match(core,/role==='enqueteur'\)body\+=.*endInterrogation/,'interrogation stop is investigator-only');
assert.match(ui,/public_role\|\|S\(\)\?\.role\)==='enqueteur'/,'investigator privilege checked');
assert.match(ui,/igr_v827_end_confrontation/,'investigator sends token, not host token');
assert.match(ui,/if\(\['interrogation','event_confrontation'\]\.includes\(room\(\)\?\.phase\)\)return false/,'host cannot skip live conversations');
assert.match(db,/p\.public_role <> 'enqueteur'/,'server checks investigator role');
assert.match(db,/r\.phase in \('interrogation','event_confrontation'\)/,'server rejects host skip during live conversations');
assert.match(db,/igr_v13_complete_event\(r\.code,'confrontation'\)/,'canonical completion preserves confrontation count');
console.log('v827 regression checks passed (assets, stable tabs, role separation, server guards).');