const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(S){
 let total=0,failed=0;const groups={},failures=[],near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<15)failures.push({g,cycle:total,error:String(e)});}}
 const project=S.motorExample(),base={motorId:"p2",teethIn:12,teethOut:36,inertia:.003,drag:.01},run=(gear,duration=2,steps=50)=>S.transient(project,{duration,steps,gear});
 test("bad motor id",()=>reject(()=>run({...base,motorId:"p9"})));
 test("bad teeth",()=>reject(()=>run({...base,teethOut:12.5})));
 test("negative load",()=>reject(()=>run({...base,drag:-1})));
 test("unknown field",()=>reject(()=>run({...base,efficiency:.8})));
 test("legacy unchanged",()=>S.transient(project,{duration:2,steps:50}).model==="electromechanical-network-be-v1");
 test("zero load unchanged",()=>{const a=run({...base,inertia:0,drag:0}),b=S.transient(project,{duration:2,steps:50});return a.samples.every((x,i)=>near(x.p2_A,b.samples[i].p2_A)&&near(x.p2_rad,b.samples[i].p2_rad));});
 let seed=0x13dec030;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<2000;i++){const g={...base,teethIn:8+Math.floor(r()*60),teethOut:8+Math.floor(r()*120),inertia:r()*.01,drag:r()*.02},duration=.1+r()*2,steps=10+Math.floor(r()*20),ratio=g.teethOut/g.teethIn,dt=duration/steps;
 test("independent recurrence",()=>{const q=run(g,duration,steps),p=q.gear.baseMotorParameters,J=p.J+g.inertia/ratio**2,D=p.D+g.drag/ratio**2;let I=0,w=0,theta=0;for(const x of q.samples){const a=p.R+p.L/dt,b=J/dt+p.B+D,det=a*b+p.K*p.K,f=5+p.L/dt*I,z=J/dt*w,prev=w;I=(b*f-p.K*z)/det;w=(a*z+p.K*f)/det;theta+=dt*w;const outW=-w/ratio,torque=-g.inertia*(w-prev)/dt/ratio+g.drag*outW;if(!near(x.p2_A,I)||!near(x.p2_rad,theta)||!near(x.p2_out_rad,-theta/ratio)||!near(x.p2_out_rpm,outW*60/(2*Math.PI))||!near(x.p2_out_Nm,torque))return false;}return q.maxMotorEnergyResidualJ<1e-8;});
 test("kinematics and power",()=>{const q=run(g,duration,steps);return q.samples.every(x=>near(x.p2_out_rad*ratio,-x.p2_rad)&&near(x.p2_out_rpm*ratio,-x.p2_rpm)&&near(x.p2_out_loadW,g.drag*(x.p2_out_rpm*2*Math.PI/60)**2)&&near(x.p2_out_J,.5*g.inertia*(x.p2_out_rpm*2*Math.PI/60)**2));});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec030"};
}
const result=tests(S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
