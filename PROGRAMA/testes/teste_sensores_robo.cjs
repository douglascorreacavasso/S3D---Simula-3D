const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(S){
 let total=0,failed=0;const groups={},failures=[],near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<12)failures.push({g,cycle:total,error:String(e)});}}
 const pose={xM:0,zM:0,yawRad:0},base={rangeM:2,bodyRadiusM:.1,obstacles:[{minX:-.2,maxX:.2,minZ:.5,maxZ:.6}]},robot={leftId:"p2",rightId:"p4",radiusM:.03,trackM:.15,leftFactor:1,rightFactor:1},project=S.robotExample(),observe=(env,p=pose)=>S.observeEnvironment(S.environmentParameters(env),p);
 test("front",()=>{const x=observe(base);return near(x.sensor_front_M,.5)&&x.sensor_front_hit===1&&x.sensor_left_hit===0&&near(x.robot_clearanceM,.4);});
 test("inside",()=>{const x=observe(base,{...pose,zM:.55});return x.sensor_front_M===0&&x.robot_contact===1;});
 test("range boundary",()=>observe({...base,rangeM:.5}).sensor_front_hit===1);
 test("no return",()=>{const x=observe({...base,rangeM:.49});return x.sensor_front_hit===0&&x.sensor_front_M===.49;});
 test("empty",()=>{const x=observe({...base,obstacles:[]});return x.sensor_front_hit===0&&x.robot_clearanceM===2&&!x.robot_contact;});
 test("bad box",()=>reject(()=>S.environmentParameters({...base,obstacles:[{minX:1,maxX:0,minZ:0,maxZ:1}]})));
 test("bad range",()=>reject(()=>S.environmentParameters({...base,rangeM:0})));
 test("requires robot",()=>reject(()=>S.transient(project,{duration:1,steps:20,environment:base})));
 test("initial contact",()=>{const q=S.transient(project,{duration:1,steps:20,robot,environment:{...base,obstacles:[{minX:-.2,maxX:.2,minZ:-.2,maxZ:.2}]}});return q.environment.firstContactS===0&&q.environment.initialObservation.robot_contact===1;});
 test("does not alter trajectory",()=>{const a=S.transient(project,{duration:1,steps:100,robot,environment:base}),b=S.transient(project,{duration:1,steps:100,robot});return a.samples.every((x,i)=>x.robot_xM===b.samples[i].robot_xM&&x.robot_zM===b.samples[i].robot_zM&&x.p2_A===b.samples[i].p2_A)&&a.environment.continuousCollision===false;});
 let seed=0x13dec035;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<2000;i++){const x=(r()-.5)*20,z=(r()-.5)*20,dist=.01+r()*1.8,w=.01+r()*.5,radius=.01+r()*.3,env={rangeM:3,bodyRadiusM:radius,obstacles:[{minX:x-w,maxX:x+w,minZ:z+dist,maxZ:z+dist+.1}]};
 test("translated ray and clearance",()=>{const q=observe(env,{xM:x,zM:z,yawRad:0});return near(q.sensor_front_M,dist)&&q.sensor_front_hit===1&&near(q.robot_clearanceM,dist-radius)&&q.robot_contact===Number(dist<=radius);});
 test("rotated sensor",()=>{const q=observe(env,{xM:x,zM:z,yawRad:Math.PI/2});return near(q.sensor_left_M,dist)&&q.sensor_left_hit===1&&q.sensor_front_hit===0;});
 test("nearest obstacle order",()=>{const b={minX:x-w,maxX:x+w,minZ:z+dist/2,maxZ:z+dist/2+.001},q=observe({...env,obstacles:[...env.obstacles,b]},{xM:x,zM:z,yawRad:0});return near(q.sensor_front_M,dist/2)&&q.sensor_front_hit===1;});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec035"};
}
const result=tests(S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
