"use strict";
/* ==== [ANCRE: TEST_LOT2_DEFIS_PASSE] — Brief 004 ==== */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');
const jouerSoirees=require('./helpers/jouerSoirees');

function partieAvecPasse(){
  const w=newGameWindow({runMain:true});
  w.eval("setSeed(20261024); mgmtPasseGenerer('split',{soirees:3}); mgmtMondeVivantGenerer(G.mgmt,{soirees:3});");
  return w;
}

test('Brief 004 — 0 défi réussi à l’arrivée après le passé hérité',()=>{
  const w=partieAvecPasse();
  try{assert.equal(w.eval('mgmtDefisListe(G.mgmt).filter(x=>x.ok).length'),0);}finally{w.close();}
});

test('Brief 004-c — une défense du joueur compte après un couronnement du passé',()=>{
  const w=partieAvecPasse();
  try{
    const ok=w.eval(`(()=>{const m=G.mgmt,champ=m.roster.find(x=>x&&!x.retired),i=m.passe.nHist,ancien=Object.assign({},m.hist[0],{a:champ,b:{id:'adversaire-passe'},winner:'A',p:true}),defense=Object.assign({},m.hist[i]||m.hist[0],{a:champ,b:{id:'adversaire-joueur'},winner:'A',p:false});m.hist[0]=ancien;m.hist[i]=defense;m.facts.push({k:'title_fight',c:ancien.c,fight:0},{k:'title_fight',c:defense.c,fight:i});return mgmtCarnetProgressionContexte(m).defenses===1&&mgmtDefiReussi(m,'carriere-cinq-defenses')===false;})()`);
    assert.equal(ok,true);
  }finally{w.close();}
});

test('Brief 004 — les réussites héritées sont ignorées sans effacer la sauvegarde',()=>{
  const w=partieAvecPasse();
  try{
    const r=JSON.parse(w.eval(`(()=>{const m=G.mgmt,d=mgmtDefisListe(m)[0];m.defis={ok:{[d.id]:{s:m.passe.soirees}}};return JSON.stringify({liste:mgmtDefisListe(m).find(x=>x.id===d.id),stocke:m.defis.ok[d.id]});})()`));
    assert.equal(r.liste.ok,false);
    assert.deepEqual(r.stocke,{s:3});
  }finally{w.close();}
});

test('Brief 004 — une soirée du joueur compte, le passé ne remplit pas les défis cumulés',()=>{
  const w=partieAvecPasse();
  try{
    const before=w.eval('G.mgmt.passe.soirees');
    jouerSoirees(w,1);
    const r=JSON.parse(w.eval(`JSON.stringify({m:G.mgmt,defis:mgmtDefisListe(G.mgmt)})`));
    assert.ok(r.defis.some(x=>x.ok&&x.famille==='soiree'));
    assert.ok(r.m.eventsPlayed>before);
  }finally{w.close();}
});
