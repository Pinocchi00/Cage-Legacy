"use strict";
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { newGameWindow } = require('./helpers/loadGame');

function partie() {
  const win = newGameWindow({ runMain: true });
  win.eval('setSeed(4015); mgmtPasseGenerer("split",{soirees:2}); mgmtMondeVivantGenerer(G.mgmt,{soirees:2}); CL.go("mgmt_guerre");');
  return win;
}

test('Lot 2 — les voisines affichent le nom du Split et le rang de la voisine', () => {
  const win = partie();
  const rangs = JSON.parse(win.eval('JSON.stringify(mgmtGuerreClassement(G.mgmt))'));
  const split = rangs.find(x => x.estSplit);
  const voisineDevant = rangs.find(x => x.rang === split.rang - 1);
  const nomSplit = win.eval('mgmtOrgNom(G.mgmt)');
  const html = win.document.getElementById('app').innerHTML;
  assert.ok(voisineDevant, 'le Split a une organisation devant lui dans cette partie');
  assert.ok(html.includes(`Devant ${nomSplit} : ${voisineDevant.nom} · ${voisineDevant.rang}e`));
});

test('Lot 2 — première place : personne devant le Split', () => {
  const win = partie();
  win.eval(`(function(){ const rangs=mgmtGuerreClassement(G.mgmt), split=rangs.find(x=>x.estSplit); split.rang=1; split.duelSplit={devant:null,derriere:null}; const original=mgmtGuerreClassement; mgmtGuerreClassement=function(){return rangs;}; })()`);
  win.eval('CL.go("mgmt_guerre")');
  const html = win.document.getElementById('app').innerHTML;
  assert.ok(html.includes('Personne devant Split'));
});
