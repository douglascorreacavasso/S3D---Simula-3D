const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(C,P,S){
 let total=0,failed=0;const groups={},failures=[];const test=(g,f)=>{total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<15)failures.push({g,cycle:total,error:String(e)});}};
 const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function rl(v,r,l){const d=C.fresh(),a=C.add(d,"battery"),b=C.add(d,"resistor"),c=C.add(d,"inductor");a.value=v+" V";b.value=r+" Ω";c.value=l+" H";C.wire(d,"p1:+","p2:1");C.wire(d,"p2:2","p3:1");C.wire(d,"p3:2","p1:-");return d;}
 test("units",()=>near(S.inductance("100 mH"),.1)&&near(S.inductance("2,2 µH"),2.2e-6)&&reject(()=>S.inductance("0 H"))&&reject(()=>S.inductance("1 F")));
 test("RLC reference",()=>{const q=S.transient(S.rlcExample(),{duration:.2,steps:1000});return q.samples.some(x=>x.p4_V>5)&&Math.abs(q.samples.at(-1).p4_V-5)<.01&&q.maxKclResidualA<1e-8;});
 test("DC still rejects inductor",()=>reject(()=>S.dc(rl(5,10,.1))));
 test("RC model retained",()=>S.transient(S.transientExample(),{duration:1,steps:10}).model==="rc-network-backward-euler-v1");
 let seed=0x5333abc1;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<4000;i++){const V=.1+rnd()*20,R=1+rnd()*100,L=.001+rnd(),cap=.00001+rnd()*.002,n=3+Math.floor(rnd()*15),dt=L/R/(2+n),duration=n*dt;
 test("RL response",()=>{const q=S.transient(rl(V,R,L),{duration,steps:n}),z=q.samples.at(-1),expected=V/R*(1-(1+dt*R/L)**-n);return near(z.p3_A,expected)&&near(z.p3_V,V-R*expected)&&near(z.p3_J,.5*L*expected**2)&&q.maxKclResidualA<1e-8;});
 test("RLC recurrence",()=>{const d=rl(V,R,L);const c=C.add(d,"capacitor");c.value=cap+" F";d.wires.pop();C.wire(d,"p3:2","p4:1");C.wire(d,"p4:2","p1:-");const q=S.transient(d,{duration,steps:n});let I=0,U=0;for(const x of q.samples){I=(V-U+L/dt*I)/(R+L/dt+dt/cap);U+=dt/cap*I;if(!near(x.p3_A,I)||!near(x.p4_V,U)||!near(x.p4_A,I))return false;}return q.maxKclResidualA<1e-8;});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x5333abc1"};
}
const result=tests(C,P,S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
