const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(C,P,S){
 let total=0,failed=0,failures=[];const groups={};
 function t(group,name,fn){total++;const g=groups[group]??={pass:0,fail:0};try{if(!fn())throw Error("assert");g.pass++;}catch(e){failed++;g.fail++;if(failures.length<20)failures.push({group,name,error:String(e)});}}
 const near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 const sample=(v,a,b,parallel=false)=>{const d=C.fresh(),s=C.add(d,"battery"),r=C.add(d,"resistor"),q=C.add(d,"resistor");s.value=v+" V";r.value=a+" Ω";q.value=b+" Ω";C.wire(d,s.id+":+",r.id+":1");C.wire(d,r.id+":2",parallel?s.id+":-":q.id+":1");if(parallel)C.wire(d,s.id+":+",q.id+":1");C.wire(d,q.id+":2",s.id+":-");return d};
 t("dc","example",()=>{const q=S.dc(S.dividerExample());return near(q.parts[2].voltageV,10/3)&&near(q.parts[0].currentA,-5/3000)&&near(q.balanceW,0)});
 t("dc","unsupported Arduino refused",()=>reject(()=>S.dc(C.example())));
 t("dc","no source",()=>reject(()=>S.dc(C.fresh())));
 t("dc","short refused",()=>{const d=C.fresh(),s=C.add(d,"battery");C.wire(d,s.id+":+",s.id+":-");return reject(()=>S.dc(d))});
 t("dc","floating refused",()=>{const d=sample(5,100,200);C.add(d,"resistor");return reject(()=>S.dc(d))});
 t("dc","parallel ideal sources singular",()=>{const d=sample(5,100,200),s=C.add(d,"battery");C.wire(d,s.id+":+","p1:+");C.wire(d,s.id+":-","p1:-");return reject(()=>S.dc(d))});
 t("dc","breadboard nets",()=>{const d=sample(5,100,200),b=C.add(d,"breadboard");d.wires.splice(1,1);C.wire(d,"p2:2",b.id+":A1");C.wire(d,b.id+":E1","p3:1");return near(S.dc(d).parts[2].voltageV,10/3)});
 t("dc","unit validation",()=>near(S.value("2,2 kΩ","resistor"),2200)&&near(S.value("2 MΩ","resistor"),2e6)&&reject(()=>S.value("2 V","resistor"))&&reject(()=>S.value("NaN","battery")));
 t("rc","one tau",()=>near(S.rc({v:5,r:1000,c:.001,initial:0,duration:1,steps:2}).samples[2].voltageV,5*(1-Math.exp(-1))));
 t("rc","discharge",()=>near(S.rc({v:0,r:1000,c:.001,initial:5,duration:1,steps:2}).samples[2].voltageV,5/Math.E));
 t("thermal","no heat equilibrium",()=>{const x=S.thermal({ambient:20,initial:20,target:25,band:1,watts:0,r:2,capacity:10,dt:1,steps:100});return x.samples.every(y=>y.tempC===20&&y.energyJ===0)});
 t("thermal","switches both ways",()=>{const x=S.thermal({ambient:20,initial:20,target:25,band:1,watts:10,r:2,capacity:10,dt:.1,steps:2000});return x.samples.some(y=>y.heater===1)&&x.samples.slice(100).some(y=>y.heater===0)&&x.samples.every(y=>y.tempC>=20&&y.tempC<=40)});
 t("validation","bounds",()=>reject(()=>S.rc({v:5,r:0,c:1,initial:0,duration:1,steps:10}))&&reject(()=>S.thermal({ambient:20,initial:20,target:25,band:1,watts:10,r:2,capacity:10,dt:1,steps:10001})));
 t("connectivity","colon in pin rejected",()=>reject(()=>C.add(C.fresh(),"custom",0,0,{name:"X",pins:["A:B"]})));
 let seed=894231;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<5000;i++){const v=1+rnd()*23,a=10+rnd()*9900,b=10+rnd()*9900;
 t("series","random "+i,()=>{const q=S.dc(sample(v,a,b));return near(q.parts[1].currentA,v/(a+b))&&near(q.parts[2].voltageV,v*b/(a+b))&&near(q.balanceW,0)});
 t("parallel","random "+i,()=>{const q=S.dc(sample(v,a,b,true));return near(q.parts[0].currentA,-v*(1/a+1/b))&&near(q.parts[1].voltageV,v)&&near(q.balanceW,0)});
 const tau=.01+rnd()*3,initial=rnd()*v;
 t("rc-parametric","random "+i,()=>{const q=S.rc({v,r:1000,c:tau/1000,initial,duration:tau*3,steps:20});return near(q.samples[20].voltageV,v+(initial-v)*Math.exp(-3))&&q.samples.every((x,j)=>!j||x.voltageV>=q.samples[j-1].voltageV-1e-10)});
 }return {total,passed:total-failed,failed,groups,failures,seed:894231};
}
const result=tests(C,P,S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
