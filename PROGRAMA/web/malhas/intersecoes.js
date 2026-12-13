function intersectionCore(M){
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>Math.hypot(...a);
 function pair(a,b){
  const origin=a[0],aa=a.map(v=>sub(v,origin)),bb=b.map(v=>sub(v,origin)),scale=Math.max(...aa.concat(bb).map(norm));
  if(!scale)return "uncertain";
  const A=aa.map(v=>v.map(x=>x/scale)),B=bb.map(v=>v.map(x=>x/scale)),edges=t=>t.map((v,i)=>sub(t[(i+1)%3],v)),ea=edges(A),eb=edges(B),na=cross(ea[0],ea[1]),nb=cross(eb[0],eb[1]);
  const quality=(n,e)=>{const max=Math.max(...e.map(norm));return max>0?norm(n)/max**2:0;};
  if(quality(na,ea)<1e-10||quality(nb,eb)<1e-10)return "uncertain";
  const axes=[na,nb,...ea.flatMap(x=>eb.map(y=>cross(x,y))),...ea.map(x=>cross(na,x)),...eb.map(x=>cross(nb,x))];
  for(const axis of axes){const n=norm(axis);if(n<1e-15)continue;const u=axis.map(x=>x/n),p=A.map(v=>dot(v,u)),q=B.map(v=>dot(v,u));if(Math.max(...p)<Math.min(...q)-1e-10||Math.max(...q)<Math.min(...p)-1e-10)return "separated";}
  return "possible-contact";
 }
 function scan(faces,budget=100000){
  if(!Number.isInteger(budget)||budget<1||budget>200000)throw Error("Limite de pares inválido.");
  M.inspect(faces);
  const boxes=faces.map((f,i)=>({i,v:f.vertices,keys:new Set(f.vertices.map(v=>JSON.stringify(v))),min:[0,1,2].map(k=>Math.min(...f.vertices.map(v=>v[k]))),max:[0,1,2].map(k=>Math.max(...f.vertices.map(v=>v[k])))})).sort((a,b)=>a.min[0]-b.min[0]||a.i-b.i);
  let examined=0,adjacentExcluded=0,narrowTested=0,possibleContacts=0,uncertain=0,truncated=false;const samples=[];
  outer:for(let i=0;i<boxes.length;i++){const a=boxes[i];for(let j=i+1;j<boxes.length;j++){const b=boxes[j];if(b.min[0]>a.max[0])break;if(examined>=budget){truncated=true;break outer;}examined++;
    if([1,2].some(k=>b.min[k]>a.max[k]||a.min[k]>b.max[k]))continue;
    if([...a.keys].some(k=>b.keys.has(k))){adjacentExcluded++;continue;}
    narrowTested++;const r=pair(a.v,b.v);
    if(r==="possible-contact"){possibleContacts++;if(samples.length<100)samples.push([Math.min(a.i,b.i)+1,Math.max(a.i,b.i)+1]);}
    if(r==="uncertain")uncertain++;
  }}
  return {format:"s3d.surface-contact-scan",version:1,faces:faces.length,budget,examined,adjacentExcluded,narrowTested,possibleContacts,uncertain,truncated,samples,coverage:"partial",fabricationReady:false,limitations:"Triagem numérica SAT com caixas AABB e tolerância relativa. Contatos, cruzamentos e sobreposições coplanares possíveis não são distinguidos. Pares que compartilham qualquer vértice exato são excluídos; degeneração e limites numéricos podem ocultar defeitos. Sem teste de contenção de volumes, espessura, distância mínima ou certificação."};
 }
 return {scan};
}
if(typeof module!=='undefined')module.exports=intersectionCore;
