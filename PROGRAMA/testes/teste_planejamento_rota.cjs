const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(S){
 let total=0,failed=0;const groups={},failures=[],near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<15)failures.push({g,cycle:total,error:String(e)});}}
 const robot={leftId:"p2",rightId:"p4",radiusM:.03,trackM:.15,leftFactor:1,rightFactor:1},nav={leftSource:"p1",rightSource:"p3",waypoints:[{xM:0,zM:.95}],maxSpeedMps:.16,toleranceM:.025},env={rangeM:2,bodyRadiusM:.09,obstacles:[{minX:-.12,maxX:.12,minZ:.3,maxZ:.5}]},plan={marginM:.18},project=S.robotExample();
 function sampledClear(q,e){let a={xM:0,zM:0};for(const b of q.waypoints){for(let i=0;i<=100;i++){const f=i/100,x=a.xM+(b.xM-a.xM)*f,z=a.zM+(b.zM-a.zM)*f;for(const o of e.obstacles){const dx=Math.max(o.minX-x,0,x-o.maxX),dz=Math.max(o.minZ-z,0,z-o.maxZ);if(Math.hypot(dx,dz)<q.paddingM-1e-9)return false;}}a=b;}return true;}
 test("direct route",()=>{const q=S.planRoute(nav,{...env,obstacles:[]},plan);return q.waypoints.length===1&&near(q.lengthM,.95);});
 test("detour",()=>{const q=S.planRoute(nav,env,plan);return q.waypoints.length>1&&q.lengthM>.95&&sampledClear(q,env);});
 test("origin forbidden",()=>reject(()=>S.planRoute(nav,{...env,obstacles:[{minX:-1,maxX:1,minZ:-1,maxZ:1}]},plan)));
 test("goal forbidden",()=>reject(()=>S.planRoute({...nav,waypoints:[{xM:0,zM:.4}]},env,plan)));
 test("negative margin",()=>reject(()=>S.planRoute(nav,env,{marginM:-1})));
 test("too many obstacles",()=>reject(()=>S.planRoute(nav,{...env,obstacles:Array(17).fill(env.obstacles[0])},plan)));
 test("multi goal",()=>{const q=S.planRoute({...nav,waypoints:[{xM:0,zM:.95},{xM:1,zM:1}]},env,plan);return q.legs.length===2&&q.legs[1].endIndex===q.waypoints.length&&sampledClear(q,env);});
 test("requires environment",()=>reject(()=>S.transient(project,{duration:1,steps:20,robot,navigation:nav,routePlan:plan})));
 test("solver integration",()=>{const q=S.transient(project,{duration:18,steps:1000,robot,navigation:nav,environment:env,routePlan:plan,sweepCheck:true,proximityBrake:{marginM:.07}});return q.navigation.obstaclePlanning&&q.routePlan.waypoints.length>1&&q.navigation.completed&&q.routePlan.goalsReached===1&&q.sweepCheck.contact===0&&q.sweepCheck.uncertain===0;});
 let seed=0x13dec039;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<1000;i++){
  const w=.03+r()*.4,z=1+r()*2,height=.05+r()*.3,margin=r()*.15,e={rangeM:10,bodyRadiusM:.03+r()*.1,obstacles:[{minX:-w,maxX:w,minZ:z,maxZ:z+height}]},n={...nav,waypoints:[{xM:0,zM:z+height+1}]},p={marginM:margin};
  test("rectangle detour and clearance",()=>{const q=S.planRoute(n,e,p);return q.waypoints.length>=3&&q.lengthM>n.waypoints[0].zM&&sampledClear(q,e);});
  test("symmetry length",()=>{const q=S.planRoute(n,e,p),o=e.obstacles[0],shift=.02+r()*.2,a={...e,obstacles:[{...o,minX:o.minX+shift,maxX:o.maxX+shift}]},b={...e,obstacles:[{...o,minX:-o.maxX-shift,maxX:-o.minX-shift}]};return near(S.planRoute(n,a,p).lengthM,S.planRoute(n,b,p).lengthM)&&Number.isFinite(q.lengthM);});
  test("unobstructed route optimal",()=>{const q=S.planRoute(n,{...e,obstacles:[{...e.obstacles[0],minX:3,maxX:4}]},p);return q.waypoints.length===1&&near(q.lengthM,n.waypoints[0].zM);});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec039"};
}
const result=tests(S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
