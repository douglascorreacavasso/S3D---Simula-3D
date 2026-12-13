const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(S){
 let total=0,failed=0;const groups={},failures=[],near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<15)failures.push({g,cycle:total,error:String(e)});}}
 const project=S.motorExample(),base={sourceId:"p1",duty:1,periodSteps:20,direction:1,reverseStep:null},run=(pwm,duration=2,steps=100,gear)=>S.transient(project,{duration,steps,pwm,...(gear?{gear}:{})});
 test("invalid source",()=>reject(()=>run({...base,sourceId:"p9"})));
 test("invalid duty",()=>reject(()=>run({...base,duty:1.1})));
 test("invalid period",()=>reject(()=>run({...base,periodSteps:2.5})));
 test("invalid reverse step",()=>reject(()=>run({...base,reverseStep:100})));
 test("zero duty",()=>run({...base,duty:0}).samples.every(x=>x.p2_A===0&&x.p2_rad===0));
 test("full duty matches original",()=>{const a=run(base),b=S.transient(project,{duration:2,steps:100});return a.samples.every((x,i)=>near(x.p2_A,b.samples[i].p2_A)&&near(x.p2_rad,b.samples[i].p2_rad));});
 test("reverse after interval",()=>{const q=run({...base,reverseStep:50});return q.samples[49].p1_pwm_V===5&&q.samples[50].p1_pwm_V===-5&&q.samples.at(-1).p2_rpm<0;});
 test("gear combined",()=>{const q=run({...base,duty:.6},2,100,{motorId:"p2",teethIn:12,teethOut:36,inertia:.003,drag:.01});return q.samples.every(x=>near(x.p2_rad,-3*x.p2_out_rad))&&q.maxMotorEnergyResidualJ<1e-8;});
 let seed=0x13dec031;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<2000;i++){const period=4+Math.floor(r()*15),duty=r(),direction=r()<.5?-1:1,steps=period*2,dt=.001+r()*.01,duration=dt*steps,pwm={...base,duty,periodSteps:period,direction,reverseStep:i%2?period:null};
 test("exact period duty",()=>{const q=run(pwm,duration,steps);const sum=q.samples.slice(0,period).reduce((a,x)=>a+x.p1_duty_interval,0);return near(sum,period*duty)&&near(q.pwm.frequencyHz,1/(dt*period))&&q.samples.every(x=>x.p1_duty_interval>=0&&x.p1_duty_interval<=1);});
 test("independent coupled recurrence",()=>{const q=run(pwm,duration,steps),p=q.motors[0].parameters;let I=0,w=0,theta=0;for(let k=0;k<steps;k++){const x=q.samples[k],V=5*direction*(pwm.reverseStep!==null&&k>=pwm.reverseStep?-1:1)*Math.max(0,Math.min(1,period*duty-k%period)),a=p.R+p.L/dt,b=p.J/dt+p.B+p.D,det=a*b+p.K*p.K,f=V+p.L/dt*I,z=p.J/dt*w;I=(b*f-p.K*z)/det;w=(a*z+p.K*f)/det;theta+=dt*w;if(!near(x.p1_pwm_V,V)||!near(x.p2_A,I)||!near(x.p2_rad,theta))return false;}return q.maxKclResidualA<1e-8&&q.maxMotorEnergyResidualJ<1e-8;});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec031"};
}
const result=tests(S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
