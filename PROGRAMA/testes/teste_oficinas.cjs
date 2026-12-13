const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const {workshopCore,S3D_WORKSHOPS}=require('../web/oficinas/oficinas.js');const W=workshopCore(C,P,S3D_WORKSHOPS);
function tests(C,P,W){
 let n=0,failed=0;const fail=[];function test(name,f){n++;try{if(!f())throw Error("assert");}catch(e){failed++;if(fail.length<30)fail.push({name,error:String(e)});}}
 const eq=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(b));const reject=f=>{try{f();return false}catch{return true}};
 const p=P.create(C.example());const defaults=t=>Object.fromEntries(t.fields.map(f=>[f.key,f.value]));const active=W.registry.filter(r=>r.tool);
 test("41 unique workshops",()=>W.registry.length===41&&new Set(W.registry.map(r=>r.id)).size===41);
 for(const r of active){const x=defaults(r.tool);test(r.id+" default",()=>Object.values(W.run(r.id,x,p).result).every(Number.isFinite));for(const f of r.tool.fields){test(r.id+" rejects NaN "+f.key,()=>reject(()=>W.run(r.id,{...x,[f.key]:NaN},p)));test(r.id+" rejects range "+f.key,()=>reject(()=>W.run(r.id,{...x,[f.key]:f.min-1},p)));}}
 for(const r of W.registry.filter(x=>!x.tool))test(r.id+" rejects unsupported engine",()=>reject(()=>W.run(r.id,{},p)));
 const r=(id,x)=>W.run(id,x,p).result;
 test("divider 5V 1k/2k",()=>eq(r("E04",{v:5,r1:1000,r2:2000}).outputV,10/3));
 for(const a of [0,1])for(const b of [0,1])test("logic "+a+b,()=>{const q=r("E05",{a,b});return q.AND===Number(a&&b)&&q.OR===Number(a||b)&&q.XOR===Number(a!==b)});
 test("freefall",()=>eq(r("F01",{h:19.62,g:9.81}).timeS,2));
 test("gear",()=>eq(r("F02",{rpm:1200,torque:1,z1:12,z2:36,eff:.9}).outputTorqueNm,2.7));
 test("ADC saturates",()=>r("F04",{v:5,ref:5,bits:10}).code===1023);
 test("UART",()=>eq(r("D03",{bytes:96,baud:9600}).durationMs,100));
 test("RC cutoff",()=>eq(r("D06",{r:1000,c:1,freq:0}).cutoffHz,1000/(2*Math.PI)));
 test("battery",()=>eq(r("P02",{ah:2,v:5,w:1,eff:.8}).runtimeHours,8));
 test("solar",()=>eq(r("P03",{wp:100,sun:4,eff:.75,load:200}).balanceWh,100));
 test("cost uses circuit",()=>r("T04",{unit:2,extra:10}).estimatedBRL===18);
 test("session round trip",()=>{const s=W.newSession(p);for(const t of active)W.append(s,t.id,defaults(t.tool));const q=W.readSession(JSON.parse(JSON.stringify(s)));return JSON.stringify(s)===JSON.stringify(q)&&W.report(q).fabricationReady===false});
 test("tampered result",()=>{const s=W.newSession(p);W.append(s,"E04",{v:5,r1:1000,r2:2000});s.runs[0].result.outputV=100;return reject(()=>W.readSession(s))});
 test("ohm",()=>eq(r("E09",{v:10,r:5}).powerW,20));
 test("center distance",()=>eq(r("F03",{m:2,z1:12,z2:24}).centerDistanceMm,36));
 test("case",()=>eq(r("F06",{w:10,l:20,h:5,c:2,t:1}).outerWmm,16));
 test("hydraulic",()=>eq(r("F07",{p:1,d:20,q:0}).forceN,Math.PI*10));
 test("thermal",()=>eq(r("F08",{ambient:20,p:2,r:10}).temperatureC,40));
 test("mass",()=>eq(r("F09",{l:100,a:20,rho:2700,force:100}).massKg,.0054));
 test("hysteresis",()=>r("A01",{temp:25,set:25,band:1,prev:1}).heater===1);
 test("irrigation",()=>eq(r("A04",{q:2,volume:10,n:2}).durationMin,5));
 test("network",()=>eq(r("A05",{bytes:100,rate:8000,lat:10}).totalMs,110));
 test("RF doubles distance",()=>eq(r("D05",{freq:2400,dist:20}).lossDb-r("D05",{freq:2400,dist:10}).lossDb,20*Math.log10(2)));
 test("light",()=>eq(r("D07",{cd:100,d:2}).illuminanceLux,25));
 test("power balance",()=>eq(r("P01",{v:5,i:2,eff:.5}).lossW,10));
 test("typed transfer power to battery",()=>{const s=W.newSession(p);W.append(s,"P01",{v:5,i:1,eff:.5});const x=W.transfer(s,0,"P02","w",{ah:2,v:5,w:1,eff:1});return x.inputs.w===10&&W.append(s,"P02",x.inputs).result.runtimeHours===1;});
 test("typed transfer rejects incompatible",()=>{const s=W.newSession(p);W.append(s,"P01",{v:5,i:1,eff:.5});return reject(()=>W.transfer(s,0,"F01","h",{h:1,g:9.81}));});
 test("transfer range rejected",()=>{const s=W.newSession(p);W.append(s,"E04",{v:0,r1:1000,r2:1000});return reject(()=>W.transfer(s,0,"P02","w",{ah:1,v:5,w:1,eff:1}));});
 let seed=123456789;const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<5000;i++){const v=rnd()*100,r1=1+rnd()*10000,r2=1+rnd()*10000;test("random divider "+i,()=>{const q=r("E04",{v,r1,r2});return eq(q.currentA*r1+q.outputV,v)&&eq(q.powerW,q.currentA*v)&&q.outputV<=v+1e-9});const ah=rnd()*50,w=.1+rnd()*100,eff=.1+rnd()*.9,volts=1+rnd()*50;test("random energy "+i,()=>{const q=r("P02",{ah,v:volts,w,eff});return eq(q.runtimeHours*w,q.usableWh)&&q.usableWh<=ah*volts+1e-9});}
 return {total:n,failed,passed:n-failed,fail,randomized:10000,seed:123456789,activeModels:active.length};
}
const result=tests(C,P,W);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
