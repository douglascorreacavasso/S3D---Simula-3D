const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(S){
 let total=0,failed=0;const groups={},failures=[],near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<15)failures.push({g,cycle:total,error:String(e)});}}
 const base={leftId:"p2",rightId:"p4",radiusM:.03,trackM:.15,leftFactor:1,rightFactor:1},zero={xM:0,zM:0,yawRad:0,leftAngle:0,rightAngle:0,distanceM:0},project=S.robotExample(),run=(robot,duration=2,steps=100)=>S.transient(project,{duration,steps,robot});
 test("straight",()=>{const q=S.robotStep(base,zero,10,10);return near(q.xM,0)&&near(q.zM,.3)&&near(q.yawRad,0);});
 test("spin",()=>{const q=S.robotStep(base,zero,10,-10);return near(q.xM,0)&&near(q.zM,0)&&near(q.yawRad,4);});
 test("same motor",()=>reject(()=>run({...base,rightId:"p2"})));
 test("missing motor",()=>reject(()=>run({...base,rightId:"p99"})));
 test("zero radius",()=>reject(()=>run({...base,radiusM:0})));
 test("trajectory export",()=>{const q=run(base),e=S.robotTrajectory(q),x=q.samples.at(-1),f=e.frames.at(-1);return e.frames.length===101&&near(f.positionMm[0],x.robot_xM*1000)&&near(f.positionMm[2],x.robot_zM*1000)&&near(f.yawRad,x.robot_yawRad)&&q.robot.loadCoupled===false;});
 test("electrical unchanged",()=>{const a=run(base),b=S.transient(project,{duration:2,steps:100});return a.samples.every((x,i)=>near(x.p2_A,b.samples[i].p2_A)&&near(x.p4_A,b.samples[i].p4_A));});
 let seed=0x13dec033;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<2000;i++){const p={...base,radiusM:.01+r()*.1,trackM:.1+r()*.4,leftFactor:r()<.5?-1:1,rightFactor:r()<.5?-1:1},a=(r()-.5)*20,b=(r()-.5)*20,angle=(r()-.5)*6;
 test("arc analytic",()=>{const pose={...zero,yawRad:angle},q=S.robotStep(p,pose,a,b),dl=p.radiusM*p.leftFactor*a,dr=p.radiusM*p.rightFactor*b,turn=(dl-dr)/p.trackM,ds=(dl+dr)/2,R=ds/turn;return near(q.yawRad,angle+turn)&&near(q.xM,R*(Math.cos(angle)-Math.cos(angle+turn)))&&near(q.zM,R*(Math.sin(angle+turn)-Math.sin(angle)));});
 test("subdivision invariant",()=>{const q=S.robotStep(p,zero,a,b),half=S.robotStep(p,zero,a/2,b/2),end=S.robotStep(p,half,a,b);return near(q.xM,end.xM)&&near(q.zM,end.zM)&&near(q.yawRad,end.yawRad)&&near(q.distanceM,end.distanceM);});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec033"};
}
const result=tests(S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
