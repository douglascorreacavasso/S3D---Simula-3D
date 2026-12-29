/* Quais simulações rodam bem e onde costuma dar erro. Fica só neste navegador; não guarda o circuito. */
function s3dAprendizado(Grafo,armazenamento){
 const g=new Grafo('S3D',armazenamento===undefined?{}:{armazenamento});
 return {
  rodou(modo,certo){try{g.registrar('bancada','simular:'+modo,certo?'resultado':'erro',certo)}catch(e){}},
  resumo(){return g.sugerir('bancada',20).map(s=>({modo:s.acao.slice(8),acertos:s.acertos,erros:s.erros}))},
  exportarMnemos(){return g.exportarMnemos()}
 };
}
if(typeof module!=='undefined'&&module.exports)module.exports=s3dAprendizado;
