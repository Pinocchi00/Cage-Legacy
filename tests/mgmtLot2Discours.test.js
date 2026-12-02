"use strict";
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {newGameWindow}=require('./helpers/loadGame');

test('Lot 2 — Discours : seules les places 1 et 2 sont principal et co-principal',()=>{
  const w=newGameWindow({runMain:true});
  try {
    const r=JSON.parse(w.eval(`JSON.stringify((()=>{
      const m=mgmtDefault();
      m.card={sizeMain:4,sizePrelims:0,main:[
        {a:'a',b:'b',slot:'main'}, {a:'c',b:'d',slot:'main'},
        {a:'e',b:'f',slot:'main',ouverture:true}, {a:'g',b:'h',slot:'main',ouverture:true}
      ],prelims:[]};
      const positions=mgmtCartePlaces(m).map((p)=>p&&p.index);
      const reduced={...m,card:{...m.card,sizeMain:3,main:m.card.main.slice(0,3)}};
      return {positions,reduced:mgmtCartePlaces(reduced).map((p)=>p&&p.index)};
    })())`));
    assert.deepEqual(r,{positions:[0,1,2,3],reduced:[0,1,2]});
  } finally { w.close(); }
});
