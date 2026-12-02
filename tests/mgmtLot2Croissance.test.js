"use strict";
/* ==== [ANCRE: TEST_BRIEF016_CROISSANCE] ==== */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');

test('Brief 016 — les détails de croissance reflètent les effets calculés',()=>{
  const w=newGameWindow({runMain:true});
  const niveaux=w.eval(`(()=>{
    const original=mgmtPaliersCalculer;
    mgmtPaliersCalculer=()=>({next:null,popularite:50,rang:2,effets:{salle:2,diffuseur:3,recruteur:2,agents:2}});
    const html=mgmtCroissanceHtml({croissance:{sallesPleines:1}});
    mgmtPaliersCalculer=original;
    return html;
  })()`);
  assert.match(niveaux,/>2 % de réduction</);
  assert.match(niveaux,/>\+2 % de remplissage</);
  assert.match(niveaux,/>\+3 % de droits TV</);
  assert.equal((niveaux.match(/Pas encore d’effet en jeu/g)||[]).length,4);
  assert.doesNotMatch(niveaux,/LA FRANCE|2 missions/);
});

test('Brief 016 — les taux affichés utilisent les effets déclarés par chaque palier',()=>{
  const w=newGameWindow({runMain:true});
  const details=w.eval(`MGMT_PALIERS.slice(1).map(p=>[p.salle,p.diffuseur,p.recruteur])`);
  assert.deepEqual(Array.from(details,row=>Array.from(row)),[[1,1,1],[2,2,2],[3,3,3],[3,3,3]]);
});
