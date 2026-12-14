const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(S){
 let total=0,failed=0;const groups={},failures=[],reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<15)failures.push({g,cycle:total,error:String(e)});}}
 const env={rangeM:1,bodyRadiusM:.05,obstacles:[{minX:-.2,maxX:.2,minZ:.4,maxZ:.5}]},l={beams:8,stride:1},pose={xM:.025,zM:.025,yawRad:0};
 const map=(scans,cell=.05)=>S.occupancyMap({lidar:{...l,rangeM:env.rangeM,scans}},cell);
 const scan=S.lidarScan(env,pose,l,0),q=map([scan]),at=(m,x,z)=>m.cells.find(c=>c.x===x&&c.z===z);
 test("front return occupied",()=>at(q,0,8)?.occupied>0);
 test("free ray before obstacle",()=>at(q,0,4)?.free>0);
 test("negative indexes",()=>q.cells.some(c=>c.x<0&&c.z<0));
 test("unknown not invented",()=>q.counts.unknownWithinBounds>0&&q.cells.every(c=>c.state!=="unknown"));
 test("invalid cell",()=>reject(()=>map([scan],0)));
 test("invalid scan",()=>reject(()=>map([{...scan,hits:[]}])));
 test("no returns no occupied",()=>map([S.lidarScan({...env,obstacles:[]},pose,l,0)]).counts.occupied===0);
 test("conflicting evidence",()=>map([scan,S.lidarScan({...env,obstacles:[]},pose,l,1)]).counts.conflict>0);
 test("duplicate scans counts",()=>{const b=map([scan,{...scan,t:1}]);return q.cells.every((c,i)=>b.cells[i].free===2*c.free&&b.cells[i].occupied===2*c.occupied&&b.cells[i].state===c.state);});
 test("zero distance",()=>{const a=map([S.lidarScan(env,{...pose,zM:.45},l,0)]);return a.cells.length===1&&a.cells[0].occupied===8&&a.cells[0].free===0;});
 test("work guard",()=>reject(()=>S.occupancyMap({lidar:{...l,rangeM:1000,scans:[S.lidarScan({rangeM:1000,obstacles:[]},pose,l,0)]}},.005)));
 let seed=0x13dec03b;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<1000;i++){
  const p={xM:(r()-.5)*2,zM:(r()-.5)*2,yawRad:r()*2*Math.PI},e={rangeM:1,bodyRadiusM:.05,obstacles:[{minX:p.xM-.2,maxX:p.xM+.2,minZ:p.zM+.3,maxZ:p.zM+.4}]},a=S.lidarScan(e,p,l,0),c=.025+r()*.075,m=map([a],c);
  test("all hit endpoints marked",()=>a.hits.every((hit,j)=>{if(!hit)return true;const d=a.rangesM[j],ang=p.yawRad+j*2*Math.PI/l.beams;return at(m,Math.floor((p.xM+d*Math.sin(ang))/c),Math.floor((p.zM+d*Math.cos(ang))/c))?.occupied>0;}));
  test("counts conserved",()=>m.cells.reduce((v,c)=>v+c.occupied,0)===a.hitCount&&m.cells.reduce((v,c)=>v+c.occupied+c.free,0)===m.visits&&m.counts.free+m.counts.occupied+m.counts.conflict===m.cells.length);
  test("deterministic and input unchanged",()=>{const before=JSON.stringify(a),b=map([a],c);return JSON.stringify(m)===JSON.stringify(b)&&before===JSON.stringify(a);});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec03b"};
}
const result=tests(S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
