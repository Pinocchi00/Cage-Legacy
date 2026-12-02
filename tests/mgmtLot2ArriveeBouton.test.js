"use strict";
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');

test('Brief 012 — espoirs à choisir : le bloc annonce le contrat et ouvre les espoirs',()=>{
  const w=newGameWindow({runMain:true});
  try{
    const r=JSON.parse(w.eval(`JSON.stringify((()=>{setSeed(20261129);CL.mgmtEnter(1);const html=document.getElementById('app').innerHTML;CL.mgmtArriveeFin();return {html,screen:G.screen};})())`));
    assert.match(r.html,/Ton contrat et tes espoirs/);
    assert.match(r.html,/Lis ton contrat et choisis tes espoirs/);
    assert.equal(r.screen,'mgmt_espoirs_arrivee');
  }finally{w.close();}
});

test('Brief 012 — espoirs choisis : le bloc garde son titre et ouvre la Carte',()=>{
  const w=newGameWindow({runMain:true});
  try{
    const r=JSON.parse(w.eval(`JSON.stringify((()=>{setSeed(20261129);CL.mgmtEnter(1);CL.mgmtArriveeFin();CL.go('mgmt_arrivee');const m=G.mgmt;m.espoirs=[{id:'fixture'}];const html=document.getElementById('app').innerHTML;CL.mgmtArriveeFin();return {html,screen:G.screen};})())`));
    assert.match(r.html,/Finir la carte/);
    assert.doesNotMatch(r.html,/Ton contrat et tes espoirs/);
    assert.equal(r.screen,'mgmt_carte');
  }finally{w.close();}
});
