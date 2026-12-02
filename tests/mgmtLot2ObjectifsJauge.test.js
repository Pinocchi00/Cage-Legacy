"use strict";
/* ==== [ANCRE: TEST_BRIEF009_OBJECTIFS_JAUGE] ==== */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');

test('Brief 009 — un objectif rang-orgs en cours n’a pas de jauge pleine',()=>{
  const w=newGameWindow({runMain:true});
  const html=w.eval(`(()=>{setSeed(34);const m=mgmtPasseGenerer('split',{soirees:3});mgmtPosteInit(m);m.poste.obj=[{t:'rang-orgs',cible:4,e:'cours',garder:false}];return mgmtPosteRendu(m)})()`);
  assert.match(html,/4e sur 8 · EN COURS/);
  assert.match(html,/EN COURS/);
  assert.match(html,/width:0%/);
});

test('Brief 009 — quantité progresse sans atteindre 100 % avant clôture',()=>{
  const w=newGameWindow({runMain:true});
  const html=w.eval(`(()=>{setSeed(34);const m=mgmtPasseGenerer('split',{soirees:3});mgmtPosteInit(m);m.poste.obj=[{t:'popularite',cible:100,e:'cours',v:100}];return mgmtPosteRendu(m)})()`);
  assert.match(html,/EN COURS/);
  assert.match(html,/width:(?!100%)[0-9]+%/);
});
