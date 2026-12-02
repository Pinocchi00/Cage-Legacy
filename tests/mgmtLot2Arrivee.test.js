"use strict";
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');

test('Lot 2 arrivée — Ton contrat et Ce qui manque fusionnent en une étape',()=>{
  const w=newGameWindow({runMain:true});
  try{
    const r=w.eval(`(()=>{setSeed(20261023);const m=mgmtPasseGenerer('split',{soirees:3});mgmtPosteInit(m);G.mgmt=m;mgmtEspArriveeOuvrir(1);const first=mgmtEspArriveeHtml();CL.mgmtEspArriveeEtape(2);const second=mgmtEspArriveeHtml();return {first,second,steps:document.querySelectorAll('.ma-step').length};})()`);
    assert.match(r.first,/TON CONTRAT/);
    assert.match(r.first,/CE QUI MANQUE/);
    assert.equal(r.steps,2);
    assert.notEqual(r.first,r.second);
    assert.match(r.second,/TES TROIS ESPOIRS/);
  }finally{w.close();}
});

test('Lot 2 arrivée — le style Ce qui manque ne s’applique pas aux espoirs',()=>{
  const w=newGameWindow({runMain:true});
  try{
    const r=w.eval(`(()=>{setSeed(20261023);const m=mgmtPasseGenerer('split',{soirees:3});mgmtPosteInit(m);G.mgmt=m;mgmtEspArriveeOuvrir(1);const manque=mgmtEspArriveeHtml();CL.mgmtEspArriveeEtape(2);const espoirs=mgmtEspArriveeHtml();return {manque,espoirs};})()`);
    assert.match(r.manque,/\.ma-title\{font:800 72px/);
    assert.doesNotMatch(r.espoirs,/\.ma-title\{font:800 72px/);
  }finally{w.close();}
});

test('Lot 2 arrivée — retour de fiche conserve sélection et sortie vers la Carte',()=>{
  const w=newGameWindow({runMain:true});
  try{
    const r=JSON.parse(w.eval(`JSON.stringify((()=>{setSeed(20261023);const m=mgmtPasseGenerer('split',{soirees:3});mgmtPosteInit(m);G.mgmt=m;mgmtEspArriveeOuvrir(1,'mgmt_carte');CL.mgmtEspArriveeEtape(2);const rows=mgmtEspArriveePropositions(m);rows.slice(0,3).forEach(x=>mgmtEspoirGarder(m,x.id));MGMT_ESP_ARRIVEE.i=2;const id=rows[2].id;CL.mgmtEspArriveeFiche(id);CL.go('mgmt_espoirs_arrivee');const retour={etape:MGMT_ESP_ARRIVEE.etape,i:MGMT_ESP_ARRIVEE.i,selection:mgmtEspArriveeSelection(m).id};CL.mgmtEspArriveeEntrer();return {retour,attendu:id,screen:G.screen};})())`));
    assert.deepEqual(r.retour,{etape:2,i:2,selection:r.attendu});
    assert.equal(r.screen,'mgmt_carte');
  }finally{w.close();}
});
