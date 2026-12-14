const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(S){
 let total=0,failed=0;const groups={},failures=[],near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<12)failures.push({g,cycle:total,error:String(e)});}}
 const pose={xM:0,zM:0,yawRad:0},base={rangeM:3,bodyRadiusM:.09,obstacles:[{minX:-.25,maxX:.25,minZ:1,maxZ:1.1}]},l={beams:72,stride:10},robot={leftId:"p2",rightId:"p4",radiusM:.03,trackM:.15,leftFactor:1,rightFactor:1};
 const scan=(e,p=pose)=>S.lidarScan(e,p,l,0);
 test("front",()=>{const q=scan(base);return q.hits[0]===1&&near(q.rangesM[0],1)&&q.hits[36]===0;});
 test("rear",()=>{const q=scan(base,{...pose,yawRad:Math.PI});return q.hits[36]===1&&near(q.rangesM[36],1)&&q.hits[0]===0;});
 test("empty",()=>scan({...base,obstacles:[]}).hits.every(v=>v===0));
 test("boundary range",()=>scan({...base,rangeM:1}).hits[0]===1);
 test("inside box",()=>scan(base,{...pose,zM:1.05}).rangesM.every(v=>v===0));
 test("budget",()=>reject(()=>S.lidarParameters({beams:180,stride:1},base,1000)));
 test("integer",()=>reject(()=>S.lidarParameters({beams:8.5,stride:1},base,10)));
 test("no scenario",()=>reject(()=>S.lidarParameters(l,null,10)));
 test("invalid export",()=>reject(()=>S.lidarMap({lidar:{...l,rangeM:3,scans:[{...scan(base),hits:[1]}]}})));
 test("no return excluded",()=>S.lidarMap({lidar:{...l,rangeM:3,scans:[scan({...base,obstacles:[]})]}}).points.length===0);
 test("solver integration",()=>{const opts={duration:1,steps:23,robot,environment:base},p=S.robotExample(),a=S.transient(p,{...opts,lidar:l}),b=S.transient(p,opts);return a.lidar.scans.length===4&&near(a.lidar.scans.at(-1).t,1)&&a.samples.every((x,i)=>x.p2_A===b.samples[i].p2_A&&x.robot_xM===b.samples[i].robot_xM)&&S.lidarMap(a).points.length===a.lidar.hitCount;});
 let seed=0x13dec03a;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<1500;i++){const x=(r()-.5)*10,z=(r()-.5)*10,d=.05+r()*2.5,w=.02+r()*.3,e={...base,obstacles:[{minX:x-w,maxX:x+w,minZ:z+d,maxZ:z+d+.1}]},p={xM:x,zM:z,yawRad:0},q=scan(e,p);
 test("translation",()=>q.hits[0]===1&&near(q.rangesM[0],d));
 test("rotation",()=>{const rot=scan(e,{...p,yawRad:Math.PI/2});return rot.hits.every((v,j)=>v===q.hits[(j+18)%72]&&near(rot.rangesM[j],q.rangesM[(j+18)%72]));});
 test("export on obstacle",()=>{const map=S.lidarMap({lidar:{...l,rangeM:e.rangeM,scans:[q]}});return map.points.length===q.hitCount&&map.points.every(v=>{const [px,py,pz]=v.positionMm.map(a=>a/1000),b=e.obstacles[0];return py===0&&px>=b.minX-1e-8&&px<=b.maxX+1e-8&&pz>=b.minZ-1e-8&&pz<=b.maxZ+1e-8&&Math.min(Math.abs(px-b.minX),Math.abs(px-b.maxX),Math.abs(pz-b.minZ),Math.abs(pz-b.maxZ))<1e-8;});});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec03a"};
}
const result=tests(S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
