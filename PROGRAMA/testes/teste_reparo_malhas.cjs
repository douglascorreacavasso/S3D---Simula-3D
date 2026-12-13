const M=require('../web/malhas/malha.js')();
function tests(M){
 let total=0,failed=0;const groups={},failures=[],test=(g,f)=>{total++;const x=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");x.pass++;}catch(e){x.fail++;failed++;if(failures.length<20)failures.push({g,error:String(e)});}};
 const reject=f=>{try{f();return false}catch{return true}};
 test("all degenerate refused",()=>reject(()=>M.repair([{normal:[0,0,0],vertices:[[0,0,0],[0,0,0],[0,0,0]]}])));
 test("nonmanifold not oriented",()=>{const f=M.example();f.push({normal:[0,0,1],vertices:[[0,0,0],[1,0,0],[0,-1,0]]});return M.repair(f).orientationSkipped;});
 test("holes remain explicit",()=>{const q=M.repair(M.example().slice(1));return q.after.boundaryEdges===3&&!q.after.closedTopology&&!q.after.fabricationReady;});
 let seed=12361213;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<5000;i++){const scale=.1+rnd()*100,shift=[rnd()*50,rnd()*50,rnd()*50],f=M.example().map(x=>({normal:x.normal,vertices:x.vertices.map(v=>v.map((n,j)=>n*scale+shift[j]))}));const bad=[...f,f[0],{normal:[0,0,0],vertices:[f[0].vertices[0],f[0].vertices[0],f[0].vertices[1]]}];const original=JSON.stringify(bad);
 test("clean and preserve source",()=>{const q=M.repair(bad);return q.removed===2&&q.after.closedTopology&&q.after.normalMismatch===0&&q.after.zeroNormals===0&&JSON.stringify(bad)===original;});
 test("orientation",()=>{const z=f.map(x=>({...x,vertices:x.vertices.slice()}));z[1].vertices.reverse();const q=M.repair(z);return q.flipped>0&&q.after.closedTopology&&!q.after.windingConflicts;});
 test("ASCII roundtrip",()=>{const q=M.repair(bad),buffer=Uint8Array.from(M.exportAscii(q.faces),c=>c.charCodeAt(0)).buffer,after=M.inspect(M.parse(buffer).faces);return JSON.stringify(q.after)===JSON.stringify(after);});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:12361213};
}
const result=tests(M);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
