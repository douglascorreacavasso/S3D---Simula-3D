'use strict';
const assert=require('node:assert/strict'),criar=require('../web/simulacao/aprendizado.js'),Grafo=require('../web/simulacao/grafo_aprendizado.js');
const m=new Map(),loja={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},a=criar(Grafo,loja);
a.rodou('dc',true);a.rodou('dc',true);a.rodou('rc',false);
const b=criar(Grafo,loja);
assert.deepEqual(b.resumo(),[{modo:'dc',acertos:2,erros:0},{modo:'rc',acertos:0,erros:1}]);
const e=b.exportarMnemos();assert.equal(e.length,3);
for(const k of ['project','task','schema_id','x','y','event_id','source'])assert.ok(k in e[0]);
console.log('grafo de aprendizado: registra, reabre, sugere e exporta');
