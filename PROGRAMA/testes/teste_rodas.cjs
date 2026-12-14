const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(C,S){
 let total=0,failed=0;const groups={},failures=[],near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<12)failures.push({g,cycle:total,error:String(e)});}}
 const robot={leftId:"p2",rightId:"p4",radiusM:.03,trackM:.15,leftFactor:1,rightFactor:1},project=S.robotExample(),base={leftSource:"p1",rightSource:"p3",segments:[{until:20,left:1,right:1}]},run=(wheelDrive,steps=20,duration=.2)=>S.transient(project,{duration,steps,robot,wheelDrive});
 test("duplicate source",()=>reject(()=>run({...base,rightSource:"p1"})));
 test("swapped source",()=>reject(()=>run({...base,leftSource:"p3",rightSource:"p1"})));
 test("incomplete sequence",()=>reject(()=>run({...base,segments:[{until:19,left:1,right:1}]})));
 test("unordered segments",()=>reject(()=>run({...base,segments:[{until:10,left:1,right:1},{until:10,left:0,right:0},{until:20,left:1,right:1}]})));
 test("out of bounds",()=>reject(()=>run({...base,segments:[{until:20,left:1.01,right:0}]})));
 test("zero command",()=>run({...base,segments:[{until:20,left:0,right:0}]}).samples.every(x=>x.robot_distanceM===0&&x.p2_A===0&&x.p4_A===0));
 test("full command legacy",()=>{const a=run(base),b=S.transient(project,{duration:.2,steps:20,robot});return a.samples.every((x,i)=>near(x.robot_xM,b.samples[i].robot_xM)&&near(x.robot_zM,b.samples[i].robot_zM));});
 test("exclusive PWM",()=>reject(()=>S.transient(project,{duration:.2,steps:20,robot,wheelDrive:base,pwm:{sourceId:"p1",duty:.5,periodSteps:4,direction:1,reverseStep:null}})));
 test("exclusive PID",()=>reject(()=>S.transient(project,{duration:.2,steps:20,robot,wheelDrive:base,pid:{sourceId:"p1",motorId:"p2",targetRpm:100,kp:.005,ki:.02,kd:0,countsPerRev:4096}})));
 test("no robot",()=>reject(()=>S.transient(project,{duration:.2,steps:20,wheelDrive:base})));
 let seed=0x13dec034;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<2000;i++){const steps=20,cut=1+Math.floor(r()*19),segments=[{until:cut,left:2*r()-1,right:2*r()-1},{until:steps,left:2*r()-1,right:2*r()-1}],drive={...base,segments},dt=.001+r()*.03,duration=dt*steps;
 test("independent motor recurrences",()=>{const q=run(drive,steps,duration),state=q.motors.map(x=>({p:x.parameters,i:0,w:0,theta:0}));for(let k=0;k<steps;k++){const row=q.samples[k],u=segments[k<cut?0:1];for(let j=0;j<2;j++){const m=state[j],p=m.p,V=j===0?5*u.left:3*u.right,a=p.R+p.L/dt,b=p.J/dt+p.B+p.D,det=a*b+p.K*p.K,f=V+p.L/dt*m.i,z=p.J/dt*m.w,id=j===0?"p2":"p4";m.i=(b*f-p.K*z)/det;m.w=(a*z+p.K*f)/det;m.theta+=dt*m.w;if(!near(row[id+"_A"],m.i)||!near(row[id+"_rad"],m.theta)||!near(row[id+"_V"],V))return false;}}return q.maxMotorEnergyResidualJ<1e-8&&q.maxKclResidualA<1e-8;});
 test("sequence and trajectory",()=>{const q=run(drive,steps,duration),last=q.samples.at(-1),exported=S.robotTrajectory(q);return q.samples.every((x,k)=>{const j=k<cut?0:1;return x.wheel_segment===j+1&&near(x.wheel_left_command,segments[j].left)&&near(x.wheel_right_command,segments[j].right)})&&near(last.robot_yawRad,robot.radiusM*(last.p2_rad-last.p4_rad)/robot.trackM)&&near(exported.frames.at(-1).positionMm[2],last.robot_zM*1000);});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec034"};
}
const result=tests(C,S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
