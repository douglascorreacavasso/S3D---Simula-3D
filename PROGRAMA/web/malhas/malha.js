function meshCore(){
 const MAX=100000,LIMIT=20*1024*1024;
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 function vector(v){if(!Array.isArray(v)||v.length!==3||Array.from(v).some(x=>typeof x!=="number"||!Number.isFinite(x)||Math.abs(x)>1e12))throw Error("Vetor inválido.");return v;}
 function parse(buffer){
  if(!(buffer instanceof ArrayBuffer)||!buffer.byteLength||buffer.byteLength>LIMIT)throw Error("Arquivo inválido ou acima de 20 MiB.");
  const d=new DataView(buffer);
  if(buffer.byteLength>=84){const n=d.getUint32(80,true);if(84+50*n===buffer.byteLength){if(!n||n>MAX)throw Error("Quantidade de triângulos fora do limite.");const faces=[];for(let i=0;i<n;i++){const p=84+i*50,v=k=>vector([0,1,2].map(j=>d.getFloat32(p+4*(k+j),true)));faces.push({normal:v(0),vertices:[v(3),v(6),v(9)]});}return {format:"binary",faces};}}
  const bytes=new Uint8Array(buffer);let content="";for(let i=0;i<bytes.length;i+=8192){const chunk=bytes.subarray(i,i+8192);if(chunk.some(x=>x>127||x<32&&![9,10,13].includes(x)))throw Error("STL ASCII inválido ou binário truncado.");content+=String.fromCharCode(...chunk);}
  const lines=content.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!/^solid(?:\s|$)/i.test(lines[0]||"")||!/^endsolid(?:\s|$)/i.test(lines.at(-1)||""))throw Error("STL ASCII inválido.");
  const faces=[];let i=1;const number=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
  function vec(line,prefix){const a=line?.split(/\s+/)||[];if(a.slice(0,prefix.length).join(" ").toLowerCase()!==prefix.join(" ")||a.length!==prefix.length+3||a.slice(prefix.length).some(x=>!number.test(x)))throw Error("Linha STL inválida.");return vector(a.slice(prefix.length).map(Number));}
  while(i<lines.length-1){if(faces.length>=MAX)throw Error("Limite de triângulos.");const normal=vec(lines[i++],["facet","normal"]);if(!/^outer\s+loop$/i.test(lines[i++]||""))throw Error("outer loop ausente.");const vertices=[vec(lines[i++],["vertex"]),vec(lines[i++],["vertex"]),vec(lines[i++],["vertex"])];if(lines[i++]?.toLowerCase()!=="endloop"||lines[i++]?.toLowerCase()!=="endfacet")throw Error("Faceta incompleta.");faces.push({normal,vertices});}
  if(!faces.length||i!==lines.length-1)throw Error("STL vazio ou incompleto.");return {format:"ascii",faces};
 }
 function inspect(faces){
  if(!Array.isArray(faces)||!faces.length||faces.length>MAX)throw Error("Malha fora do limite.");
  const vertices=[],lookup=new Map(),edges=new Map(),seen=new Set(),valid=[],min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  let degenerate=0,duplicate=0,normalMismatch=0,zeroNormals=0,area=0;
  function id(v){const k=JSON.stringify(v);if(!lookup.has(k)){lookup.set(k,vertices.length);vertices.push(v.slice());}return lookup.get(k);}
  for(const f of faces){if(!Array.isArray(f.vertices)||f.vertices.length!==3)throw Error("Face inválida.");const vs=f.vertices.map(vector),normal=vector(f.normal),idx=vs.map(id);
   for(const v of vs)for(let j=0;j<3;j++){min[j]=Math.min(min[j],v[j]);max[j]=Math.max(max[j],v[j]);}
   const n=cross(sub(vs[1],vs[0]),sub(vs[2],vs[0])),a=Math.hypot(...n)/2;
   if(new Set(idx).size!==3||a===0){degenerate++;continue;}
   const key=idx.slice().sort((a,b)=>a-b).join(":");if(seen.has(key)){duplicate++;continue;}seen.add(key);
   if(Math.hypot(...normal)===0)zeroNormals++;else if(dot(n,normal)<=0)normalMismatch++;
   area+=a;const fi=valid.length;valid.push({idx,vs});
   for(let j=0;j<3;j++){const a=idx[j],b=idx[(j+1)%3],k=a<b?a+":"+b:b+":"+a;if(!edges.has(k))edges.set(k,[]);edges.get(k).push({face:fi,dir:a<b?1:-1});}
  }
  const parent=valid.map((_,i)=>i);function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;}
  let boundary=0,nonManifold=0,winding=0;
  for(const es of edges.values()){if(es.length===1)boundary++;else if(es.length>2)nonManifold++;else if(es[0].dir===es[1].dir)winding++;for(let i=1;i<es.length;i++)parent[root(es[i].face)]=root(es[0].face);}
  const components=new Map();for(let i=0;i<valid.length;i++){const r=root(i),v=valid[i].vs;if(!components.has(r))components.set(r,{faces:0,signedVolume:0,origin:v[0]});const c=components.get(r),o=c.origin;c.faces++;c.signedVolume+=dot(sub(v[0],o),cross(sub(v[1],o),sub(v[2],o)))/6;}
  const links=new Map();for(const {idx} of valid)for(let j=0;j<3;j++){const v=idx[j],a=idx[(j+1)%3],b=idx[(j+2)%3];if(!links.has(v))links.set(v,new Map());const m=links.get(v);if(!m.has(a))m.set(a,new Set());if(!m.has(b))m.set(b,new Set());m.get(a).add(b);m.get(b).add(a);}
  let nonManifoldVertices=0;for(const m of links.values()){const start=m.keys().next().value,stack=[start],visited=new Set([start]);let endpoints=0,bad=false;for(const adj of m.values()){if(adj.size===1)endpoints++;else if(adj.size!==2)bad=true;}while(stack.length){for(const v of m.get(stack.pop()))if(!visited.has(v)){visited.add(v);stack.push(v);}}if(bad||visited.size!==m.size||![0,2].includes(endpoints))nonManifoldVertices++;}
  const closedTopology=valid.length>0&&!boundary&&!nonManifold&&!nonManifoldVertices&&!winding&&!degenerate&&!duplicate;
  const cs=[...components.values()].map(c=>({faces:c.faces,signedVolume:closedTopology?c.signedVolume:null}));
  return {format:"s3d.mesh-audit",version:1,triangles:faces.length,uniqueVertices:vertices.length,validTriangles:valid.length,degenerate,duplicate,boundaryEdges:boundary,nonManifoldEdges:nonManifold,nonManifoldVertices,windingConflicts:winding,normalMismatch,zeroNormals,components:cs,dimensions:max.map((v,i)=>v-min[i]),surfaceArea:area,closedTopology,inwardOrZeroComponents:closedTopology?cs.filter(c=>c.signedVolume<=0).length:null,selfIntersections:"not-tested",fabricationReady:false,limitations:"União por igualdade exata. Unidades STL não definidas. Área exclui degeneradas e duplicadas. Volume assinado diagnóstico. Sem autointerseção, quase-degeneração, espessura ou encaixe físico."};
 }
 function example(){const v=[[0,0,0],[1,0,0],[0,1,0],[0,0,1]];return [[0,2,1],[0,1,3],[0,3,2],[1,2,3]].map(ids=>{const vertices=ids.map(i=>v[i].slice());return {vertices,normal:cross(sub(vertices[1],vertices[0]),sub(vertices[2],vertices[0]))};});}
 function repair(faces){
  const before=inspect(faces),seen=new Set(),clean=[];let removed=0;
  for(const f of faces){const vs=f.vertices.map(v=>v.slice()),keys=vs.map(v=>JSON.stringify(v)),n=cross(sub(vs[1],vs[0]),sub(vs[2],vs[0])),length=Math.hypot(...n),key=JSON.stringify(keys.slice().sort());
   if(new Set(keys).size!==3||length===0||seen.has(key)){removed++;continue;}
   seen.add(key);clean.push({vertices:vs,normal:n.map(x=>x/length)});
  }
  if(!clean.length)throw Error("Nenhuma face válida para exportar.");
  const edges=new Map();for(const [i,f] of clean.entries()){const vs=f.vertices.map(v=>JSON.stringify(v));for(let j=0;j<3;j++){const a=vs[j],b=vs[(j+1)%3],key=JSON.stringify([a,b].sort());if(!edges.has(key))edges.set(key,[]);edges.get(key).push({i,dir:a<b?1:-1});}}
  const adj=clean.map(()=>[]);for(const e of edges.values())if(e.length===2){const [a,b]=e;adj[a.i].push([b.i,a.dir===b.dir]);adj[b.i].push([a.i,a.dir===b.dir]);}
  const topology=inspect(clean),flips=Array(clean.length).fill(null);let conflict=false,flipped=0;
  if(!topology.nonManifoldEdges&&!topology.nonManifoldVertices){
   for(let i=0;i<clean.length;i++){if(flips[i]!==null)continue;flips[i]=false;const stack=[i];while(stack.length){const a=stack.pop();for(const [b,opposite] of adj[a]){const expected=flips[a]!==opposite;if(flips[b]===null){flips[b]=expected;stack.push(b);}else if(flips[b]!==expected)conflict=true;}}}
   if(!conflict)for(let i=0;i<clean.length;i++)if(flips[i]){const f=clean[i];[f.vertices[1],f.vertices[2]]=[f.vertices[2],f.vertices[1]];f.normal=f.normal.map(x=>-x);flipped++;}
  }
  return {faces:clean,before,after:inspect(clean),removed,flipped,orientationSkipped:conflict||!!topology.nonManifoldEdges||!!topology.nonManifoldVertices,limitations:"Remove duplicatas exatas e degeneradas; recalcula normais e tenta orientar faces vizinhas. Não fecha buracos, não corrige autointerseção, não determina interior de cavidades nem certifica fabricação."};
 }
 function exportAscii(faces){inspect(faces);return "solid s3d_reparado\n"+faces.map(f=>"facet normal "+f.normal.join(" ")+"\nouter loop\n"+f.vertices.map(v=>"vertex "+v.join(" ")).join("\n")+"\nendloop\nendfacet").join("\n")+"\nendsolid s3d_reparado\n";}
 return {parse,inspect,example,repair,exportAscii};
}
if(typeof module!=='undefined')module.exports=meshCore;
