const M=require('../web/malhas/malha.js')();
function tests(M){
 let total=0,failed=0;const groups={},failures=[];const check=(g,f)=>{total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){a.fail++;failed++;if(failures.length<20)failures.push({g,cycle:total,error:String(e)});}};const reject=f=>{try{f();return false}catch{return true}},near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(b));
 const ascii=f=>Uint8Array.from("solid s\n"+f.map(x=>"facet normal "+x.normal.join(" ")+"\nouter loop\n"+x.vertices.map(v=>"vertex "+v.join(" ")).join("\n")+"\nendloop\nendfacet").join("\n")+"\nendsolid s",c=>c.charCodeAt(0)).buffer;
 const binary=f=>{const b=new ArrayBuffer(84+50*f.length),d=new DataView(b);d.setUint32(80,f.length,true);f.forEach((x,i)=>[x.normal,...x.vertices].flat().forEach((v,j)=>d.setFloat32(84+50*i+4*j,v,true)));return b;};
 check("reference",()=>{const q=M.inspect(M.example());return q.closedTopology&&q.components.length===1&&near(q.components[0].signedVolume,1/6)&&near(q.surfaceArea,(3+Math.sqrt(3))/2);});
 check("ASCII",()=>M.inspect(M.parse(ascii(M.example())).faces).closedTopology);
 check("binary",()=>M.inspect(M.parse(binary(M.example())).faces).closedTopology);
 check("truncated",()=>reject(()=>M.parse(binary(M.example()).slice(0,-1))));
 check("bad coordinates",()=>{const f=M.example();f[0].vertices[0][0]=Infinity;return reject(()=>M.inspect(f));});
 check("touching vertex",()=>{const f=M.example(),g=M.example().map(x=>({...x,vertices:x.vertices.map(v=>v.map(z=>-z))}));const q=M.inspect([...f,...g]);return q.nonManifoldVertices===1&&!q.closedTopology;});
 check("multiple shells",()=>{const f=M.example(),g=M.example().map(x=>({...x,vertices:x.vertices.map(v=>v.map(z=>z+100))}));const q=M.inspect([...f,...g]);return q.closedTopology&&q.components.length===2&&q.components.every(c=>near(c.signedVolume,1/6));});
 check("reversed shell",()=>{const f=M.example().map(x=>({...x,normal:x.normal.map(n=>-n),vertices:x.vertices.slice().reverse()}));return M.inspect(f).inwardOrZeroComponents===1;});
 check("nonmanifold edge",()=>{const f=M.example();f.push({normal:[0,0,1],vertices:[[0,0,0],[1,0,0],[0,-1,0]]});return M.inspect(f).nonManifoldEdges===1;});
 let seed=0x3213abcd;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<10000;i++){
 const s=.1+r()*100,t=[r()*100,r()*100,r()*100],f=M.example().map(x=>({...x,vertices:x.vertices.map(v=>v.map((z,j)=>z*s+t[j]))}));
 check("scaled translated",()=>{const q=M.inspect(f);return q.closedTopology&&near(q.components[0].signedVolume,s**3/6)&&near(q.surfaceArea,s*s*(3+Math.sqrt(3))/2);});
 check("hole",()=>{const q=M.inspect(f.slice(1));return q.boundaryEdges===3&&!q.closedTopology;});
 check("duplicate",()=>{const q=M.inspect([...f,f[0]]);return q.duplicate===1&&!q.closedTopology;});
 check("winding",()=>{const z=f.map(x=>({...x,vertices:x.vertices.slice()}));z[0].vertices.reverse();const q=M.inspect(z);return q.windingConflicts===3&&q.normalMismatch===1&&!q.closedTopology;});
 check("degenerate",()=>{const q=M.inspect([...f,{normal:[0,0,0],vertices:[f[0].vertices[0],f[0].vertices[0],f[0].vertices[1]]}]);return q.degenerate===1&&!q.closedTopology;});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x3213abcd"};
}
const result=tests(M);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
