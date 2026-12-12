import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=path=>readFileSync(path,'utf8');
const court=read('final-audience-v52.js');
const rules=read('self-guided-rules-v51.js');
const roles=read('natural-role-gameplay-v50.js');
const roomPlayers=[
 {id:'j',pseudo:'Présidente',public_role:'juge'},
 {id:'p',pseudo:'Procureur',public_role:'procureur'},
 {id:'e',pseudo:'Enquêteur',public_role:'enqueteur'},
 {id:'l',pseudo:'Avocate',public_role:'maitre'},
 {id:'s1',pseudo:'Suspect <A>',public_role:'suspect'},
 {id:'s2',pseudo:'Suspect B',public_role:'suspect'}
];
const doc={
 createElement(){return {dataset:{},style:{},innerHTML:''}},
 head:{appendChild(){}},querySelector(){return null},querySelectorAll(){return []},
 getElementById(){return null}
};
const env=(source,who,step,locale='fr',withJudge=true,{absent=[],scenario='014',cartelReady=false,heard=[],last=[]}={})=>{
 const players=roomPlayers.filter(p=>withJudge||p.public_role!=='juge');
 const player=players.find(p=>p.id===who)||players[0];
 const STATE={tab:'final52',room:'C712',token:'sample-token',sync:{
  room:{code:'C712',scenario_id:scenario,status:'playing',phase:'final_suspect_defenses',
   state:{v52_stage:withJudge?'courtroom':'defenses',v708_court_step:step,v708_checks:['charges'],
    v708_heard:heard,v708_last_word:last,v59_absent:absent,cartel029_ready:cartelReady,private_card:'DO_NOT_DISPLAY_PRIVATE_CARD',private_ballot:'DO_NOT_DISPLAY_BALLOT',v52_queue:[],duration_mode:'short'}},
  players,player}};
 const window={STATE,IGR_LOCALE:locale,renderGameTab(){return'fallback'},renderRules(){return''},
  IGR_RUNTIME_COORDINATOR:{every(){}}};
 const context={window,document:doc,STATE,console:{info(){}},setTimeout(){},setInterval(){}};
 runInNewContext(source,context,{timeout:5000});
 return {window,STATE};
};
for(const [id,step] of [['j','seating'],['j','debate'],['j','conclusions'],['s1','debate'],['s1','conclusions'],['p','opening'],['l','debate']]){
 const h=env(court,id,step).window.renderGameTab();
 for(const marker of ['igr712-hero','igr712-timeline','igr712-seating','igr712-role','igr712-defendants'])
  assert(h.includes(marker),'missing '+marker+' for '+id+' / '+step);
 assert(!h.includes('<h2>Fin de l’enquête</h2>'),'duplicate header in court');
 assert(!h.includes('<A>'),'unescaped pseudonym exposed');
 assert(h.includes('Suspect &lt;A&gt;'),'pseudonym not escaped');
 if(id==='j')assert(h.includes('igr712-topic-grid'),'judge agenda missing');
 if(id==='s1')assert(h.includes('igr712-participant-controls'),'defendant controls missing');
}
for(const locale of ['fr','en']){
 const labels=locale==='fr'?['Qui parle ?','Qu’est-ce qui est public ?','Qui décide quoi ?']:['Who speaks?','What is public?','Who decides what?'];
 for(const step of ['seating','opening','debate','conclusions']){
  const pages=['j','p','e','l','s1'].map(id=>env(court,id,step,locale).window.renderGameTab());
  const guides=pages.map(h=>h.match(/<dl class="igr712-phase-guide">([\s\S]*?)<\/dl>/)?.[1]);
  assert(guides[0]&&guides.every(g=>g===guides[0]),'phase guide must be identical across seats');
  assert(labels.every(label=>guides[0].includes(label)),'phase guide is missing a label');
  assert(pages.every(h=>!h.includes('DO_NOT_DISPLAY_')),'private card or ballot exposed');
 }
}
const prosecutorPresent=env(court,'j','opening').window.renderGameTab();
assert(prosecutorPresent.includes('Le procureur.'));
const prosecutorAbsent=env(court,'j','opening','fr',true,{absent:['p']}).window.renderGameTab();
assert(prosecutorAbsent.includes('L’enquêteur, sans procureur.'));
const rolesAbsent=env(court,'j','conclusions','en',true,{absent:['p','e','l']}).window.renderGameTab();
assert(rolesAbsent.includes('defendants’ final word')&&!rolesAbsent.includes('Prosecutor → lawyer'));
for(const locale of ['fr','en']){
 const french=locale==='fr';
 const investigatorPage=env(court,'e','opening',locale,true,{absent:['p']}).window.renderGameTab();
 assert(investigatorPage.includes(french?'En l’absence de Procureur, présente les accusations':'Without a Prosecutor, present the charges'),'role cue contradicts public guide');
 const absentPage=env(court,'s1','conclusions',locale,true,{absent:['s1']}).window.renderGameTab();
 assert(absentPage.includes(french?'Absence confirmée':'Absence confirmed'),'absent player status missing');
 assert(!absentPage.includes("igr708Court('defense_done')")&&!absentPage.includes("igr708Court('last_word_done')"),'absent player has active controls');
 const lastWord=env(court,'s1','conclusions',locale,true,{heard:['s1']}).window.renderGameTab();
 assert(lastWord.includes(french?'Ton dernier mot':'Your final word')&&lastWord.includes("igr708Court('last_word_done')"),'pending final word not identified');
 const ordinary=env(court,'j','conclusions',locale).window.renderGameTab();
 assert(ordinary.includes(french?'La majorité absolue décide':'A strict majority decides'),'standard majority missing');
 const special=env(court,'j','conclusions',locale,true,{scenario:'029',cartelReady:true}).window.renderGameTab();
 assert(special.includes(french?'Rapport final':'Final report')&&special.includes(french?'dernier mot des témoins':'witnesses’ final word'),'case 029 must show report and witnesses');
 assert(!special.includes(french?'La majorité absolue décide':'A strict majority decides'),'case 029 guide incorrectly promises standard scoring');
 assert(special.includes(french?'CLÔTURER ET PASSER AU RAPPORT FINAL':'CLOSE COURT AND OPEN FINAL REPORT'),'case 029 close action label');
 assert(!special.includes('DO_NOT_DISPLAY_'),'private sentinel exposed');
}
const seatingAbsent=env(court,'j','seating','fr',true,{absent:['p']}).window.renderGameTab();
const seatingOnly=seatingAbsent.match(/<details class="igr708-seating[\s\S]*?<\/details>/)?.[0];
assert(seatingOnly&&!seatingOnly.includes('>Procureur</b>'),'absent prosecutor appears in seating');
const absentJudge=env(court,'j','opening','fr',true,{absent:['j']}).window.renderGameTab();
assert(!absentJudge.includes('igr712-judge-controls')&&!absentJudge.includes('igr712-topic-grid'),'absent judge has controls');
const navigation=env(court,'j','opening');
assert(navigation.window.renderGameTab().includes("igr708Court('next','opening')"),'opening button lacks expected step');
let calls=[],release;
navigation.window.rpc=async(name,args)=>{calls.push({name,args});await new Promise(resolve=>{release=resolve})};
navigation.window.syncNow=async()=>{navigation.STATE.sync.room.state.v708_court_step='debate'};
const first=navigation.window.igr708Court('next','opening');
await navigation.window.igr708Court('next','opening');
assert.equal(calls.length,1,'concurrent duplicate RPC');
assert.equal(calls[0].args.p_item,'opening','expected step not sent');
release();await first;
await navigation.window.igr708Court('next','opening');
assert.equal(calls.length,1,'stale button sent another RPC');
const next=navigation.window.igr708Court('next','debate');
assert.equal(calls.length,2,'valid next step blocked');
release();await next;
const noJudge=env(court,'e','opening','fr',false).window.renderGameTab();
assert(noJudge.includes('Défenses')&&!noJudge.includes('igr712-phase-guide')&&!noJudge.includes('igr712-hero')&&!noJudge.includes('Audience des rôles'),'no-Judge must start with the suspect defences');
for(const locale of ['fr','en']){
 const h=env(rules,'j','seating',locale).window.IGR_SELF_GUIDED_RULES_V51.rulebookHtml(false);
 assert(h.includes('igr712-rule-lanes')&&h.includes('igr712-majority-strip'),'visual rule comparison missing');
 assert(h.includes('★★★★★'),'five-star range missing');
 assert(h.includes(locale==='fr'?'Majorité absolue':'Strict majority'),'majority rule missing in '+locale);
 assert(h.includes(locale==='fr'?'Fil conducteur':'Judge')||h.includes(locale==='fr'?'Le tribunal':'The courtroom'),'Judge court guide missing');
}
const missingJudge=env(rules,'e','seating','fr',false).window.IGR_SELF_GUIDED_RULES_V51.rulebookHtml(false);
assert(missingJudge.includes('SANS JUGE'),'no-Judge rule branch missing');
assert(court.includes('igr712-timeline-stage')&&court.includes('igr712-topic-grid'),'visual components not present');
assert(court.includes('@media(max-width:430px)'),'court layout lacks narrow-screen mode');
assert(rules.includes('@media(max-width:490px)'),'rulebook layout lacks narrow-screen mode');
assert(roles.includes('Math.min(5'),'lobby stars regressed');
console.log('PASS v712 courtroom visual: judges, defendants, role cards, FR/EN rules, strict majority and no-Judge preservation.');
