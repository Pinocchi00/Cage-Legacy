"use strict";
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');

test('Contrats — le champion de chaque catégorie apparaît avant le n°1 et les autres classés',()=>{
  const win=newGameWindow({runMain:true});
  const r=JSON.parse(win.eval(`JSON.stringify((()=>{
    setSeed(7); CL.mgmtEnter(1); const m=G.mgmt;
    for(const d of allDivisions()){
      const title=mgmtSplitTitle(m,d.id);
      const champ=title.id&&m.roster.find(f=>f.id===title.id&&f.div===d.id);
      if(champ){ const ranked=mgmtDivisionRanking(m,d.id,'organization'); const pos=ranked.indexOf(champ); if(pos>0){ const first=ranked[0]; [champ.W,first.W]=[first.W,champ.W]; [champ.L,first.L]=[first.L,champ.L]; } }
    }
    MGMT_CONTRATS.mode='contrats'; MGMT_CONTRATS.sexe='H'; MGMT_CONTRATS.div='';
    return allDivisions().filter(d=>d.gender==='H').map(d=>{ const title=mgmtSplitTitle(m,d.id); const rows=mgmtContratsLignes(m).filter(x=>x.f.div===d.id); return {id:title.id,first:rows[0]&&rows[0].id,rank:rows[0]&&mgmtRangAffichable(m,rows[0].f)}; });
  })())`));
  const champs=r.filter(x=>x.id);
  assert.ok(champs.length>0);
  assert.ok(champs.every(x=>x.first===x.id&&x.rank==='C'),JSON.stringify(champs));
});
