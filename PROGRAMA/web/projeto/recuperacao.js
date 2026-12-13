function recoveryCore(P,storage){
 const key="s3d.circuit.checkpoint.v1",limit=2000000;
 function read(){const raw=storage.getItem(key);if(raw===null)return {current:null,previous:null};if(typeof raw!=="string"||raw.length>limit)throw Error("Cópia inválida ou acima do limite.");const q=JSON.parse(raw);if(!q||q.version!==1||!Object.hasOwn(q,"current")||!Object.hasOwn(q,"previous")||Object.keys(q).some(k=>!["version","current","previous"].includes(k)))throw Error("Cópia local incompatível. Não foi sobrescrita.");return {current:P.read(q.current),previous:q.previous===null?null:P.read(q.previous)};}
 function save(project){const next=P.read(project),old=read();const data=JSON.stringify({version:1,current:next,previous:old.current});if(data.length>limit)throw Error("Cópia acima do limite de armazenamento.");storage.setItem(key,data);return read();}
 function restore(which){if(which!=="current"&&which!=="previous")throw Error("Versão inválida.");const p=read()[which];if(!p)throw Error("Nenhuma cópia nessa posição.");return p;}
 return {read,save,restore};
}
if(typeof module!=='undefined')module.exports=recoveryCore;
