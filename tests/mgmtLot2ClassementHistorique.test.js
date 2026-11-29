"use strict";
/* ==== [ANCRE: TEST_LOT2_CLASSEMENT_HISTORIQUE] — Brief 011 ==== */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');

test('Brief 011 — chaque classé actif du top 15 a une série et un dernier combat', {todo:'À instruire : distinguer absence de combats détaillés d’un défaut de lecture.'}, ()=>{
  const cas=[];
  for(const graine of [20261024,20261025,20261026]){
    const w=newGameWindow({runMain:true});
    try{
      const result=JSON.parse(w.eval(`(()=>{setSeed(${graine});const m=mgmtPasseGenerer('split',{soirees:3});mgmtMondeVivantGenerer(m,{soirees:3});const out=[];for(const d of allDivisions()){for(const portee of ['organization','world']){const lignes=mgmtClassementLignes(m,d.id,portee);for(const x of lignes.slice(0,15)){if(x.W+x.L>0&&(!x.serie||!x.dernier)){const histories=[];if((m.hist||[]).some(t=>t&&t.a&&t.b&&(t.a.id===x.id||t.b.id===x.id)))histories.push('m.hist');for(const [orgId,org] of Object.entries(m.orgs||{})){if((org.hist||[]).some(t=>t&&t.a&&t.b&&(t.a.id===x.id||t.b.id===x.id)))histories.push('m.orgs['+orgId+'].hist');}out.push({id:x.id,div:d.id,portee,W:x.W,L:x.L,serie:x.serie,dernier:!!x.dernier,histories,fighter:mgmtFighterById(m,x.id)});}}}}return JSON.stringify(out);})()`));
      cas.push(...result.map(x=>({...x,graine})));
      const lus=JSON.parse(w.eval(`(()=>{const m=G.mgmt;return JSON.stringify(${JSON.stringify(result.map(x=>x.id))}.map(id=>({id,detail:mgmtSuHistoriqueExterne(m,id)})));})()`));
      for(const ligne of lus){
        const a=result.find(x=>x.id===ligne.id);
        if(a&&a.histories.length) assert.ok(ligne.detail&&ligne.detail.serie&&ligne.detail.dernier,`${ligne.id} possède des combats dans ${a.histories.join(', ')}`);
      }
    }finally{w.close();}
  }
  const sansTrace=cas.filter(x=>x.histories.length===0);
  console.log('Brief 011 :',JSON.stringify({casEnEchec:cas.length,casSansTrace:sansTrace.length,avecTrace:cas.length-sansTrace.length,exemples:sansTrace.slice(0,6).map(({id,div,portee,W,L,graine})=>({id,div,portee,W,L,graine})),exempleAvecTrace:cas.find(x=>x.histories.length)}));
});
