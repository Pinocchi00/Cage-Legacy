"use strict";
/* ==== [ANCRE: TEST_BRIEF008_OBJECTIFS] ==== */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');

test('Brief 008 — aucun objectif non garder déjà atteint à l’arrivée pour trois graines',()=>{
  const w=newGameWindow({runMain:true});
  for(const seed of [8,34,2048]){
    const atteint=w.eval(`(()=>{setSeed(${seed});const m=mgmtPasseGenerer('split',{soirees:3});mgmtPosteInit(m);return m.poste.obj.filter(o=>!o.garder&&mgmtPosteAtteint(m,o)).map(o=>o.t)})()`);
    assert.deepEqual(Array.from(atteint),[]);
  }
});

test('Brief 008 — ancien objectif lourd-top15 conserve son seuil historique',()=>{
  const w=newGameWindow({runMain:true});
  const resultat=w.eval(`(()=>{const m=mgmtPasseGenerer('split',{soirees:3});const o={t:'lourd-top15',cible:15,e:'cours',v:0};return {valeur:mgmtPosteValeur(m,o),atteint:mgmtPosteAtteint(m,o)}})()`);
  assert.equal(typeof resultat.valeur,'number');
  assert.equal(resultat.atteint,resultat.valeur>0);
});

test('Brief 008 — libellé rang-orgs reprend la cible réelle',()=>{
  const w=newGameWindow({runMain:true});
  assert.match(w.eval(`mgmtPosteObjectifTexte({t:'rang-orgs',cible:2})`),/2 premières organisations/);
  assert.match(w.eval(`mgmtPosteObjectifTexte({t:'lourd-top15',cible:10})`),/top 10 mondial/);
});
