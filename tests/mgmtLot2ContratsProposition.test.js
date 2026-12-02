"use strict";
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');

test('Brief 014 — Contrats : la proposition reste vide avant les réglages',()=>{
  const w=newGameWindow({runMain:true});
  try{
    const r=JSON.parse(w.eval(`JSON.stringify((()=>{setSeed(20261129);CL.mgmtEnter(1);CL.go('mgmt_contrats');const x=mgmtContratsLignes(G.mgmt)[0];MGMT_CONTRATS.curseur=0;const html=scr_mgmt_contrats();const calls=[];mgmtContratRenouveler=(...a)=>{calls.push(a);return {ok:false,raison:'offre'};};mgmtContratSigner=(...a)=>{calls.push(a);return {ok:false,raison:'offre'};};CL.mgmtContratsPropose();const apresVide=calls.length;CL.mgmtContratsBourse(1);CL.mgmtContratsNBouge(1);CL.mgmtContratsPropose();return {html,apresVide,calls,n:MGMT_CONTRATS.n,b:MGMT_CONTRATS.b};})())`));
    assert.match(r.html,/Tu proposes, par combat[\s\S]*?<b>—<\/b>/);
    assert.doesNotMatch(r.html,/<button[^>]*class="on"[^>]*>\d<\/button>/);
    assert.equal(r.apresVide,0);
    assert.equal(r.calls.length,1);
    assert.equal(r.calls[0][2],4);
    assert.equal(r.calls[0][3],r.b);
  }finally{w.close();}
});

test('Brief 014-b — changer de combattant efface la durée choisie',()=>{
  const w=newGameWindow({runMain:true});
  try{
    const r=JSON.parse(w.eval(`JSON.stringify((()=>{setSeed(20261129);CL.mgmtEnter(1);CL.go('mgmt_contrats');CL.mgmtContratsN(6);CL.mgmtContratsBouge(1);return MGMT_CONTRATS.n;})())`));
    assert.equal(r,null);
  }finally{w.close();}
});

test('Brief 014-b — une signature réussie efface la durée choisie',()=>{
  const w=newGameWindow({runMain:true});
  try{
    const r=JSON.parse(w.eval(`JSON.stringify((()=>{setSeed(20261129);CL.mgmtEnter(1);CL.go('mgmt_contrats');MGMT_CONTRATS.curseur=0;MGMT_CONTRATS.b=100;MGMT_CONTRATS.n=6;mgmtContratSigner=()=>({ok:true,prime:0});mgmtContratRenouveler=()=>({ok:true,prime:0});CL.mgmtContratsPropose();return MGMT_CONTRATS.n;})())`));
    assert.equal(r,null);
  }finally{w.close();}
});
