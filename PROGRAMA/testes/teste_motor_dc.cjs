const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(C,S){
 let total=0,failed=0;const groups={},failures=[],near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<20)failures.push({g,cycle:total,error:String(e)});}}
 const fmt=p=>Object.entries(p).map(([k,v])=>k+"="+v).join(";");
 function setup(V,R,p,reverse=false){const d=C.fresh(),v=C.add(d,"battery"),m=C.add(d,"motor"),r=C.add(d,"resistor");v.value=V+" V";m.value=fmt(p);r.value=R+" Ω";C.wire(d,"p1:+","p3:1");C.wire(d,"p3:2",reverse?"p2:2":"p2:1");C.wire(d,reverse?"p2:1":"p2:2","p1:-");return d;}
 test("reference",()=>{const q=S.transient(S.motorExample(),{duration:2,steps:500});return q.model==="electromechanical-network-be-v1"&&q.samples.at(-1).p2_rpm>0&&q.samples.at(-1).p2_loadW>0&&q.maxMotorEnergyResidualJ<1e-8;});
 test("invalid parameters",()=>["","R=2;L=0;K=1;J=1;B=0;D=0","R=2;L=1;K=1;J=1;B=0;D=0;R=2","R=NaN;L=1;K=1;J=1;B=0;D=0"].every(x=>reject(()=>S.motorParameters(x))));
 test("legacy RC",()=>S.transient(S.transientExample(),{duration:1,steps:10}).model==="rc-network-backward-euler-v1");
 test("DC rejects motor",()=>reject(()=>S.dc(S.motorExample())));
 test("steady state",()=>{const q=S.transient(S.motorExample(),{duration:10,steps:1000}),p=q.motors[0].parameters,w=p.K*5/(p.R*(p.B+p.D)+p.K*p.K);return near(q.samples.at(-1).p2_rpm,w*60/(2*Math.PI));});
 let seed=0x13dec029;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<3000;i++){const V=.2+r()*20,R=.1+r()*5,p=Object.fromEntries(Object.entries({R:1+r()*5,L:.01+r()*.1,K:.01+r()*.2,J:.001+r()*.01,B:.001+r()*.005,D:.001+r()*.01}).map(([k,v])=>[k,Number(v.toPrecision(5))])),n=4+Math.floor(r()*12),duration=.05+r()*.5,dt=duration/n;
 test("coupled recurrence",()=>{const q=S.transient(setup(V,R,p),{duration,steps:n});let I=0,w=0,theta=0;for(const x of q.samples){const a=p.R+R+p.L/dt,b=p.J/dt+p.B+p.D,det=a*b+p.K*p.K,f=V+p.L/dt*I,g=p.J/dt*w;I=(b*f-p.K*g)/det;w=(a*g+p.K*f)/det;theta+=dt*w;if(!near(x.p2_A,I)||!near(x.p2_rpm,w*60/(2*Math.PI))||!near(x.p2_rad,theta)||!near(x.p2_Nm,p.K*I)||!near(x.p2_loadW,p.D*w*w))return false;}return q.maxKclResidualA<1e-8&&q.maxMotorEnergyResidualJ<1e-8;});
 test("polarity symmetry",()=>{const a=S.transient(setup(V,R,p),{duration,steps:n}).samples.at(-1),b=S.transient(setup(V,R,p,true),{duration,steps:n}).samples.at(-1);return near(a.p2_A,-b.p2_A)&&near(a.p2_rad,-b.p2_rad)&&near(a.p2_J,b.p2_J)&&near(a.p2_loadW,b.p2_loadW);});
 test("load reduces equilibrium speed",()=>{const options={duration:50,steps:50},a=S.transient(setup(V,R,p),options).samples.at(-1),b=S.transient(setup(V,R,{...p,D:Number((p.D*3).toPrecision(5))}),options).samples.at(-1);return b.p2_rpm<a.p2_rpm&&b.p2_A>a.p2_A;});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec029"};
}
const result=tests(C,S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
