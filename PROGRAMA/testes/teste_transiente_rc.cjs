const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(C,P,S){
 let total=0,failed=0;const groups={},failures=[],near=(a,b)=>Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const x=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");x.pass++;}catch(e){failed++;x.fail++;if(failures.length<20)failures.push({g,cycle:total,error:String(e)});}}
 function setup(v,r,c1,c2=null,series=false){const d=C.fresh(),b=C.add(d,"battery"),r1=C.add(d,"resistor"),a=C.add(d,"capacitor");b.value=v+" V";r1.value=r+" Ω";a.value=c1+" F";C.wire(d,"p1:+","p2:1");C.wire(d,"p2:2","p3:1");if(c2===null||!series)C.wire(d,"p3:2","p1:-");if(c2!==null){const c=C.add(d,"capacitor");c.value=c2+" F";C.wire(d,series?"p3:2":"p3:1","p4:1");C.wire(d,"p4:2","p1:-");}return d;}
 test("units",()=>near(S.capacitance("100 nF"),1e-7)&&near(S.capacitance("2,2 µF"),2.2e-6)&&S.capacitance("1 pF")===1e-12&&reject(()=>S.capacitance("5 V"))&&reject(()=>S.capacitance("0 F")));
 test("reference",()=>{const q=S.transient(S.transientExample(),{duration:1,steps:100});return near(q.samples.at(-1).p3_V,5*(1-1.01**-100))&&q.samples.length===100&&q.samples[0].t===.01&&!q.fabricationReady;});
 test("convergence",()=>{const a=S.transient(S.transientExample(),{duration:1,steps:10}),b=S.transient(S.transientExample(),{duration:1,steps:100}),exact=5*(1-Math.exp(-1));return Math.abs(b.samples.at(-1).p3_V-exact)<Math.abs(a.samples.at(-1).p3_V-exact);});
 test("no capacitor",()=>reject(()=>S.transient(S.dividerExample(),{duration:1,steps:10})));
 test("unsupported",()=>reject(()=>S.transient(S.ledExample(),{duration:1,steps:10})));
 test("bad duration",()=>reject(()=>S.transient(S.transientExample(),{duration:0,steps:10})));
 test("fraction steps",()=>reject(()=>S.transient(S.transientExample(),{duration:1,steps:2.5})));
 test("floating",()=>{const d=setup(5,1000,.001);C.add(d,"capacitor");return reject(()=>S.transient(d,{duration:1,steps:10}));});
 test("shorted source",()=>{const d=setup(5,1000,.001);C.wire(d,"p1:+","p1:-");return reject(()=>S.transient(d,{duration:1,steps:10}));});
 let seed=0x123dec26;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<4000;i++){const V=.2+r()*20,R=100+r()*9000,c1=.00001+r()*.002,c2=.00001+r()*.002,n=5+Math.floor(r()*15),dt=R*c1/(3+n),duration=n*dt;
 test("single RC",()=>{const q=S.transient(setup(V,R,c1),{duration,steps:n}),last=q.samples.at(-1),expected=V*(1-(1+dt/(R*c1))**-n);return near(last.p3_V,expected)&&near(last.p3_A,(V-expected)/R)&&near(last.p3_J,.5*c1*expected**2)&&q.maxKclResidualA<1e-8;});
 test("parallel capacitors",()=>{const q=S.transient(setup(V,R,c1,c2),{duration,steps:n}),last=q.samples.at(-1),expected=V*(1-(1+dt/(R*(c1+c2)))**-n);return near(last.p3_V,expected)&&near(last.p4_V,expected)&&near(last.p3_A/c1,last.p4_A/c2);});
 test("series capacitors",()=>{const q=S.transient(setup(V,R,c1,c2,true),{duration,steps:n}),last=q.samples.at(-1),eq=c1*c2/(c1+c2),expected=V*(1-(1+dt/(R*eq))**-n);return near(last.p3_V+last.p4_V,expected)&&near(c1*last.p3_V,c2*last.p4_V)&&near(last.p3_A,last.p4_A);});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x123dec26"};
}
const result=tests(C,P,S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
