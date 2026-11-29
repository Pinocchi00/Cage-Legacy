"use strict";
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');

test('Lot 2 — un nom de l’Accueil ouvre la fiche et le retour revient à l’Accueil',()=>{
  const w=newGameWindow({runMain:true});
  w.eval(`setSeed(7);CL.mgmtEnter(1);CL.go('mgmt_accueil');`);
  const nom=w.document.querySelector('.mf-ac-nom');
  assert.ok(nom,'un nom est affiché dans l’Accueil');
  nom.click();
  assert.equal(w.eval('G.screen'),'mgmt_fiche');
  assert.equal(w.eval('MGMT_FICHE.retour'),'mgmt_accueil');
  w.eval(`CL.mgmtFicheRetour()`);
  assert.equal(w.eval('G.screen'),'mgmt_accueil');
  w.eval(`G.mgmt.facts.push({k:'injury',a:MGMT_FICHE.id,c:G.mgmt.cycle});render();MGMT_ACCUEIL.cur=0;CL.mgmtAccueilOuvrir();`);
  assert.equal(w.eval('G.screen'),'mgmt_fiche');
  assert.equal(w.eval('MGMT_FICHE.retour'),'mgmt_accueil');
});
