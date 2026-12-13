function projectCore(C){
 const FORMAT="s3d.project",VERSION=1;
 const copy=x=>JSON.parse(JSON.stringify(x));
 function nameOf(n){if(typeof n!=="string"||!n.trim()||n.length>120||/[\u0000-\u001f\u007f]/.test(n))throw Error("Nome de projeto inválido.");return n.trim();}
 function create(circuit,name="Invenção S3D"){C.validate(circuit);const cloned=copy(circuit);C.validate(cloned);return {format:FORMAT,version:VERSION,name:nameOf(name),circuit:cloned};}
 function read(value){
  if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Arquivo de projeto inválido.");
  if(Object.hasOwn(value,"format")){
   if(value.format!==FORMAT||value.version!==VERSION||!Object.hasOwn(value,"circuit")||!Object.hasOwn(value,"name"))throw Error("Formato ou versão de projeto não suportado.");
   if(Object.keys(value).some(k=>!["format","version","name","circuit"].includes(k)))throw Error("Campos de projeto não suportados; arquivo original preservado.");
   return create(value.circuit,value.name);
  }
  return create(value);
 }
 function outputs(value){
  const p=read(value),c=p.circuit,n=C.networks(c),groups=new Map();
  for(const part of c.parts){const pinSignature=part.type==="custom"?part.pins:[];const k=JSON.stringify([part.type,part.name,part.value,pinSignature]);if(!groups.has(k))groups.set(k,{type:part.type,name:part.name,value:part.value,quantity:0,refs:[],...(part.type==="custom"?{pins:part.pins.slice()}: {})});const item=groups.get(k);item.quantity++;item.refs.push(part.id);}
  const bom=[...groups.values()].sort((a,b)=>{const x=JSON.stringify([a.type,a.name,a.value,a.pins??[]]),y=JSON.stringify([b.type,b.name,b.value,b.pins??[]]);return x<y?-1:x>y?1:0;});
  for(const row of bom)row.refs.sort();
  const nets=n.nets.map(x=>x.slice().sort()).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
  return {format:"s3d.report",version:1,project:p.name,counts:{parts:c.parts.length,wires:c.wires.length,nets:nets.length,bomLines:bom.length},bom,netlist:{nets,warnings:n.warnings.slice().sort()},firmware:{status:c.sketch.trim()?"source-only":"absent",characters:c.sketch.length},fabrication:{ready:false,missing:["electrical-simulation","verified-footprints","pcb-layout","erc-drc","physical-validation"]}};
 }
 function csv(rows){
  function cell(v){let s=String(v);if(/^[\s\uFEFF]*[=+\-@]/u.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
  return [["Tipo","Componente","Valor","Quantidade","Referências","Pinagem personalizada (JSON)"],...rows.map(r=>[r.type,r.name,r.value,r.quantity,r.refs.join(" "),r.pins?JSON.stringify(r.pins):""])].map(row=>row.map(cell).join(",")).join("\r\n")+"\r\n";
 }
 return {create,read,outputs,csv};
}
if(typeof module !== 'undefined') module.exports = projectCore;
