'use strict';
importScripts('../oficina_circuitos/core.js','../projeto/projeto.js','simulacao.js','cain-s3d-planner.js','cain-s3d-experiments.js');
const C0=circuitCore(),P0=projectCore(C0),L=S3DCainVirtual(simulationCore(C0,P0),SGCainPlan);
self.onmessage=e=>{const m=e.data;try{if(!m||!Number.isInteger(m.id))throw Error('Pedido invalido');let result;if(m.action==='generate')result=L.generate(m.brief);else if(m.action==='verify')result=L.verify(m.receipt);else throw Error('Acao invalida');self.postMessage({id:m.id,ok:true,result})}catch(e){self.postMessage({id:m?.id,ok:false,error:e.message})}};
