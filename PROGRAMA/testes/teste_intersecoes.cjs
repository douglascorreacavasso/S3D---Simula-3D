const M=require('../web/malhas/malha.js')();const I=require('../web/malhas/intersecoes.js')(M);
function test(M,I){
 let total=0,failed=0;const groups={},failures=[];function t(g,f){total++;const x=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");x.pass++;}catch(e){x.fail++;failed++;if(failures.length<20)failures.push({g,cycle:total,error:String(e)});}}
 const face=v=>({normal:[0,0,1],vertices:v}),a=face([[0,0,0],[4,0,0],[0,4,0]]),crossing=face([[1,1,-1],[1,1,1],[3,1,0]]),inside=face([[.5,.5,0],[1.5,.5,0],[.5,1.5,0]]),separate=face([[3,3,0],[4,3,0],[3,4,0]]);
 t("crossing reference",()=>I.scan([a,crossing]).possibleContacts===1);
 t("coplanar reference",()=>I.scan([a,inside]).possibleContacts===1);
 t("overlapping boxes but separated",()=>I.scan([a,separate]).possibleContacts===0);
 t("adjacent tetrahedron",()=>{const r=I.scan(M.example());return r.possibleContacts===0&&r.adjacentExcluded===6;});
 t("budget",()=>I.scan([a,crossing,inside],1).truncated);
 t("degenerate uncertain",()=>I.scan([a,face([[1,1,0],[2,2,0],[3,3,0]])]).uncertain===1);
 t("collapsed point uncertain",()=>I.scan([a,face([[1,1,0],[1,1,0],[1,1,0]])]).uncertain===1);
 let seed=0x13dec027;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<5000;i++){const s=.1+r()*100,shift=[r()*100,r()*100,r()*100],perm=[[0,1,2],[2,0,1],[1,2,0]][i%3],tr=f=>face(f.vertices.map(v=>perm.map((k,j)=>s*v[k]+shift[j])));
 t("crossing transformed",()=>I.scan([tr(a),tr(crossing)]).possibleContacts===1);
 t("coplanar transformed",()=>I.scan([tr(a),tr(inside)]).possibleContacts===1);
 t("separated transformed",()=>I.scan([tr(a),tr(separate)]).possibleContacts===0);
 t("parallel separated",()=>I.scan([tr(a),tr(face(inside.vertices.map(v=>[v[0],v[1],.001])))]).possibleContacts===0);
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec027"};
}
const result=test(M,I);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
