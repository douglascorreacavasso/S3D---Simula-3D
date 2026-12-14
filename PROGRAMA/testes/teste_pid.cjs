const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(S){
 let total=0,failed=0;const groups={},failures=[],near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<15)failures.push({g,cycle:total,error:String(e)});}}
 const project=S.motorExample(),base={sourceId:"p1",motorId:"p2",targetRpm:150,kp:.005,ki:.02,kd:0,countsPerRev:4096},run=(pid,duration=4,steps=800,gear)=>S.transient(project,{duration,steps,pid,...(gear?{gear}:{})});
 test("invalid encoder",()=>reject(()=>run({...base,countsPerRev:0})));
 test("invalid gain",()=>reject(()=>run({...base,kp:-1})));
 test("invalid motor",()=>reject(()=>run({...base,motorId:"p99"})));
 test("exclusive PWM",()=>reject(()=>S.transient(project,{duration:1,steps:50,pid:base,pwm:{sourceId:"p1",duty:.5,periodSteps:10,direction:1,reverseStep:null}})));
 test("zero target",()=>run({...base,targetRpm:0},1,50).samples.every(x=>x.p2_A===0&&x.encoder_count===0));
 test("saturation anti-windup",()=>{const q=S.pidStep({...base,targetRpm:10000},{integral:0,measured:0},0,.01);return q.command===1&&q.integral===0;});
 test("tracking default",()=>{const q=run(base),tail=q.samples.slice(-100);return Math.abs(tail.reduce((a,x)=>a+x.p2_rpm,0)/tail.length-150)<3;});
 test("negative tracking",()=>{const q=run({...base,targetRpm:-150});return Math.abs(q.samples.slice(-100).reduce((a,x)=>a+x.p2_rpm,0)/100+150)<3;});
 test("gear combination",()=>{const q=run(base,4,800,{motorId:"p2",teethIn:12,teethOut:36,inertia:.003,drag:.01});return q.samples.every(x=>near(x.p2_rad,-3*x.p2_out_rad))&&q.maxMotorEnergyResidualJ<1e-8;});
 let seed=0x13dec032;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<2000;i++){const pid={...base,targetRpm:(r()-.5)*500,kp:r()*.01,ki:r()*.05,kd:r()*.0001,countsPerRev:100+Math.floor(r()*10000)},steps=20,dt=.005+r()*.02,duration=steps*dt;
 test("encoder quantization",()=>{const q=run(pid,duration,steps);let prev=0;return q.samples.every(x=>{const expected=Math.round(x.p2_rad*pid.countsPerRev/(2*Math.PI)),ok=x.encoder_count===expected&&near(x.encoder_rpm,(expected-prev)*60/(pid.countsPerRev*dt))&&Math.abs(x.encoder_rad-x.p2_rad)<=Math.PI/pid.countsPerRev+1e-10;prev=expected;return ok;});});
 test("controller and plant recurrence",()=>{const q=run(pid,duration,steps),p=q.motors[0].parameters;let measured=0,oldMeasured=0,integral=0,I=0,w=0,theta=0,count=0;for(const x of q.samples){const error=pid.targetRpm-measured,d=(measured-oldMeasured)/dt,candidate=integral+pid.ki*error*dt,raw=pid.kp*error+candidate-pid.kd*d;if(!((raw>1&&error>0)||(raw< -1&&error<0)))integral=candidate;const command=Math.max(-1,Math.min(1,pid.kp*error+integral-pid.kd*d)),V=5*command,a=p.R+p.L/dt,b=p.J/dt+p.B+p.D,det=a*b+p.K*p.K,f=V+p.L/dt*I,z=p.J/dt*w;I=(b*f-p.K*z)/det;w=(a*z+p.K*f)/det;theta+=dt*w;if(!near(x.pid_command,command)||!near(x.pid_feedbackRpm,measured)||!near(x.p2_A,I)||!near(x.p2_rad,theta))return false;const next=Math.round(theta*pid.countsPerRev/(2*Math.PI));oldMeasured=measured;measured=(next-count)*60/(pid.countsPerRev*dt);count=next;}return q.maxKclResidualA<1e-8&&q.maxMotorEnergyResidualJ<1e-8;});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec032"};
}
const result=tests(S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
