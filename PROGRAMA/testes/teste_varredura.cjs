const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(S){
 let total=0,failed=0;const groups={},failures=[];
 function test(g,f){total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<15)failures.push({g,cycle:total,error:String(e)});}}
 const robot={leftId:"p2",rightId:"p4",radiusM:.03,trackM:.15,leftFactor:1,rightFactor:1},zero={xM:0,zM:0,yawRad:0,leftAngle:0,rightAngle:0,distanceM:0},scene={rangeM:3,bodyRadiusM:.01,obstacles:[{minX:-.01,maxX:.01,minZ:.49,maxZ:.51}]},project=S.robotExample(),check=(e,a,b,budget)=>S.sweepRobot(robot,e,zero,a,b,budget);
 const reject=f=>{try{f();return false;}catch{return true;}};
 test("tunneling straight",()=>{const a=1/robot.radiusM,end=S.robotStep(robot,zero,a,a);return S.observeEnvironment(scene,zero).robot_contact===0&&S.observeEnvironment(scene,end).robot_contact===0&&check(scene,a,a).status===1;});
 test("endpoint contact",()=>check(scene,.5/robot.radiusM,.5/robot.radiusM).witnessFraction===1);
 test("initial contact",()=>check({...scene,obstacles:[{minX:-1,maxX:1,minZ:-1,maxZ:1}]},0,0).witnessFraction===0);
 test("stationary clear",()=>check(scene,0,0).status===0);
 test("spin clear",()=>check(scene,100,-100).status===0);
 test("empty",()=>check({...scene,obstacles:[]},100,100).status===0);
 test("budget inconclusive",()=>{const e={...scene,obstacles:[{minX:-.01,maxX:.01,minZ:.24,maxZ:.26}]};return check(e,1/robot.radiusM,1/robot.radiusM,1).status===2;});
 test("bad budget",()=>reject(()=>check(scene,1,1,0)));
 test("missing environment",()=>reject(()=>S.transient(project,{duration:1,steps:20,robot,sweepCheck:true})));
 test("bad option",()=>reject(()=>S.transient(project,{duration:1,steps:20,robot,environment:scene,sweepCheck:"true"})));
 test("solver integration",()=>{const options={duration:1,steps:2,robot,wheelDrive:{leftSource:"p1",rightSource:"p3",segments:[{until:2,left:.6,right:1}]}},raw=S.transient(project,options),first=raw.samples[0],z=first.robot_zM/2,e={rangeM:3,bodyRadiusM:.001,obstacles:[{minX:-.1,maxX:.1,minZ:z-.001,maxZ:z+.001}]},q=S.transient(project,{...options,environment:e,sweepCheck:true});return q.environment.contactSamples===0&&q.sweepCheck.contact>=1&&q.samples[0].sweep_status===1&&q.samples.every((x,i)=>x.p2_A===raw.samples[i].p2_A&&x.robot_zM===raw.samples[i].robot_zM);});
 let seed=0x13dec037;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<2000;i++){
  const len=.1+rand()*5,f=.1+rand()*.8,r=.001+rand()*.03,theta=len/robot.radiusM,e={rangeM:3,bodyRadiusM:r,obstacles:[{minX:-r,maxX:r,minZ:len*f-r/2,maxZ:len*f+r/2}]};
  test("straight hit never clear",()=>{const q=check(e,theta,theta);return q.status!==0&&q.evaluations<=65;});
  const gap=.01+rand(),clear={...e,obstacles:[{minX:r+gap,maxX:r+gap+.1,minZ:0,maxZ:len}]};
  test("separated straight never hit",()=>{const q=check(clear,theta,theta);return q.status!==1&&q.evaluations<=65;});
  const a=(rand()-.5)*120,b=(rand()-.5)*120,mid=S.robotStep(robot,zero,a*.5,b*.5),arc={...e,obstacles:[{minX:mid.xM-r/2,maxX:mid.xM+r/2,minZ:mid.zM-r/2,maxZ:mid.zM+r/2}]};
  test("curved midpoint contact",()=>check(arc,a,b).status===1);
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec037"};
}
const result=tests(S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
