"use strict";
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');
const res=(w,code)=>JSON.parse(w.eval(`JSON.stringify((function(){ ${code} })())`));
const neuve=()=>{ const w=newGameWindow({runMain:true}); w.eval(`mgmtRetraitProb=function(){return 0;}; setSeed(7); CL.mgmtEnter(1);`); return w; };
const JOUER=`function jouer(){ const m=G.mgmt; m.pile.forEach(x=>{x.status='closed';x.decision='ignored';}); m.open=null;
  for(const f of m.roster){ delete f.susp; f.lastCycle=-9; if(f.libre){ delete f.libre; f.ct={n:6,f:0,b:mgmtBourseSouhaitee(m,f,false),since:m.cycle}; } else if(f.ct&&f.ct.n-f.ct.f<=1) f.ct.n+=5; }
  if(!m.cal.prochaines.length) mgmtAgendaPoser(m,m.cal.jour+10,'petite');
  const divs=[...new Set(mgmtCartRows(m).map(f=>f.div))]; let k=0;
  while(m.card.main.length<m.card.sizeMain&&k++<80){ const d=divs[k%divs.length]; const rows=mgmtCartRows(m).filter(f=>f.div===d&&mgmtSelectable(m,f,null)); const a=rows[0], b=a&&rows.find(x=>x.id!==a.id&&mgmtSelectable(m,x,a.id)); if(a&&b) mgmtBookMain(m,a.id,b.id); }
  const bulk=m.pile.find(a=>a.kind==='leila_bulk'&&a.status==='open'); if(bulk) mgmtDecide(m,bulk.id,'validate');
  const ev=mgmtAgendaJouer(m); if(!ev) throw new Error('la soirée ne se joue pas'); return ev; }`;

test('Lot 2 — Tous les résultats clôture la soirée et Échap retourne à l’accueil',()=>{
  const w=neuve();
  const r=res(w,`${JOUER} jouer(); const m=G.mgmt,c=m.cycle; MGMT_SOIREE.index=m.lastEvent.fights.length; CL.go('mgmt_soiree');
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'r',bubbles:true,cancelable:true})); const ecran=G.screen,avance=m.cycle===c+1,enCours=mgmtSoireeEnCours(m);
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
    return {ecran,avance,enCours,retour:G.screen};`);
  assert.deepEqual(r,{ecran:'mgmt_resultats',avance:true,enCours:false,retour:'mgmt_accueil'});
});

test('Lot 2 — Le lendemain garde son chemin de clôture normal',()=>{
  const w=neuve();
  const r=res(w,`${JOUER} jouer(); const m=G.mgmt,c=m.cycle; MGMT_SOIREE.index=m.lastEvent.fights.length;
    CL.mgmtSoFin(); const lendemain=G.screen,avant=m.cycle; CL.mgmtLendemainResultats();
    return {lendemain,avant,apres:m.cycle,ecran:G.screen,enCours:mgmtSoireeEnCours(m)};`);
  assert.equal(r.lendemain,'mgmt_lendemain'); assert.equal(r.avant,r.apres-1);
  assert.equal(r.ecran,'mgmt_resultats'); assert.equal(r.enCours,false);
});
