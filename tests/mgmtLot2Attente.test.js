"use strict";
/* ==== [ANCRE: TEST_LOT2_ATTENTE] ==== */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');

function partie(){
  const w=newGameWindow({runMain:true});
  w.eval("setSeed(20261024); mgmtPasseGenerer('split',{soirees:3}); mgmtMondeVivantGenerer(G.mgmt,{soirees:3});");
  return w;
}

test('Lot 2 attente — diagnostic des bases de cycles des combattants rouillés',()=>{
  const w=partie();
  try{
    const lignes=JSON.parse(w.eval(`(()=>{const m=G.mgmt;m.cycle=556;const roster=[...(m.roster||[]),...Object.values(m.orgs||{}).flatMap(o=>o.roster||[])],vus=new Set();return JSON.stringify(roster.filter(f=>f&&!vus.has(f.id)&&vus.add(f.id)).map(f=>{const docs=mgmtStatsCombats(m,f.id),dernier=docs.slice().sort((a,b)=>(b.t.c||0)-(a.t.c||0))[0];return {id:f.id,nom:f.nom,cycle:m.cycle,cyclesDepuisDernier:mgmtTraitsContexte(m,f.id,m.cycle).k.cyclesDepuisDernier,dernierC:dernier&&dernier.t.c,source:dernier&&(m.hist||[]).includes(dernier.t)?'m.hist':dernier?'m.orgs[id].hist':null,rouille:mgmtTraitsDe(m,f.id,m.cycle).includes('rouille')};}).filter(x=>x.cyclesDepuisDernier>=39&&x.dernierC!==undefined).slice(0,8));})()`));
    console.log('Diagnostic Rouillé — bases/cycles:',JSON.stringify(lignes));
    assert.ok(lignes.length>=3);
    assert.ok(lignes.every(x=>x.rouille&&Number.isInteger(x.dernierC)&&x.cyclesDepuisDernier===x.cycle-x.dernierC));
    assert.ok(lignes.every(x=>x.source==='m.hist'||x.source==='m.orgs[id].hist'));
    const aucunCycle=w.eval(`(()=>{const m=G.mgmt;return [...new Set([...(m.roster||[]),...Object.values(m.orgs||{}).flatMap(o=>o.roster||[])].filter(f=>f&&mgmtTraitsDe(m,f.id,m.cycle).includes('rouille')).map(f=>mgmtTraitTexte('rouille',mgmtTraitsContexte(m,f.id,m.cycle).k).fait))].every(x=>!x.toLowerCase().includes('cycle'));})()`);
    assert.equal(aucunCycle,true);
  }finally{w.close();}
});

test('Lot 2 attente — la durée en mois s’affiche en mois puis en années',()=>{
  const w=partie();
  try{
    const result=JSON.parse(w.eval(`JSON.stringify([1,23,24,53].map(mgmtTraitDureeMois))`));
    assert.deepEqual(result,['1 mois','23 mois','2 ans','4 ans']);
  }finally{w.close();}
});

test('Lot 2 attente — la voix d’inactivité reprend le dernier combat réel et parle en années au-delà de 24 mois',()=>{
  const w=partie();
  try{
    const result=JSON.parse(w.eval(`(()=>{const m=G.mgmt;m.cycle=1000;const f=(m.roster||[]).find(x=>mgmtResultatsDetail(m,x).length);if(!f)return null;const trace=mgmtResultatsDetail(m,f),dernier=trace[0].c;f.lastCycle=dernier-100;const ctx=mgmtVoixContexte(m,f,'inactivite');return JSON.stringify({dernier,attente:ctx.attente,attenteAttendue:mgmtTraitDureeMois(Math.max(1,Math.round((m.cycle-dernier)*MGMT_VOIX_MOIS_PAR_CYCLE))),mois:ctx.mois});})()`));
    assert.ok(result);
    assert.equal(result.attente,result.attenteAttendue);
    assert.ok(result.mois>=24);
    assert.match(result.attente,/ans$/);
  }finally{w.close();}
});
