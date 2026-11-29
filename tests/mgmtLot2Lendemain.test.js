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

test('Brief 002 — Le lendemain consultable depuis les résultats sans refaire la clôture',()=>{
  const w=neuve();
  const r=res(w,`${JOUER} jouer(); const m=G.mgmt,c=m.cycle,cal=JSON.stringify(m.cal); MGMT_SOIREE.index=m.lastEvent.fights.length; CL.mgmtSoFin();
    const affichage=G.screen==='mgmt_lendemain'&&String(scr_mgmt_lendemain_cadre()).includes('Le lendemain de');
    CL.mgmtLendemainResultats(); const avant={cal:JSON.stringify(m.cal),cycle:m.cycle};
    const bouton=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Le lendemain')); if(bouton) bouton.click(); const ouvert=G.screen;
    CL.mgmtLendemainResultats(); return {affichage,ouvert,retour:G.screen,calIdentique:avant.cal===JSON.stringify(m.cal),cycleIdentique:avant.cycle===m.cycle,calAvant:cal,cycleAvant:c};`);
  assert.equal(r.affichage,true);
  assert.equal(r.ouvert,'mgmt_lendemain');
  assert.equal(r.retour,'mgmt_resultats');
  assert.equal(r.calIdentique,true);
  assert.equal(r.cycleIdentique,true);
});

test('Brief 002 — Le bouton Le lendemain est absent pour une soirée plus ancienne',()=>{
  const w=neuve();
  const r=res(w,`${JOUER} jouer(); const m=G.mgmt; MGMT_SOIREE.index=m.lastEvent.fights.length; CL.mgmtSoFin(); CL.mgmtLendemainResultats();
    m.hist.push(...m.hist.map(x=>({...x,c:(x.c||0)+1000000}))); m.eventsPlayed++; MGMT_SU_RE.s=1; render();
    return {soiree:mgmtSuReSoirees(m)[MGMT_SU_RE.s].n,html:document.querySelector('#app').innerHTML};`);
  assert.notEqual(r.soiree,undefined);
  assert.doesNotMatch(r.html,/Le lendemain/);
});

test('Brief 002-b — Quitter une consultation puis terminer la soirée suivante clôture le lendemain',()=>{
  const w=neuve();
  const r=res(w,`${JOUER} jouer(); const m=G.mgmt; MGMT_SOIREE.index=m.lastEvent.fights.length; CL.mgmtSoFinResultats();
    CL.mgmtLendemainConsulter(); CL.go('mgmt_accueil'); const avant=m.cal.jour;
    jouer(); MGMT_SOIREE.index=m.lastEvent.fights.length; CL.mgmtSoFin(); CL.mgmtLendemainNext();
    return {consultation:MGMT_LENDEMAIN_CONSULTATION,jourAvant:avant,jourApres:m.cal.jour,screen:G.screen};`);
  assert.equal(r.consultation,false);
  assert.ok(r.jourApres>r.jourAvant);
  assert.equal(r.screen,'mgmt_accueil');
});
