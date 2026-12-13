const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(C,P,S){
 let total=0,failed=0;const groups={},failures=[],near=(a,b)=>Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const x=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");x.pass++;}catch(e){failed++;x.fail++;if(failures.length<20)failures.push({g,cycle:total,error:String(e)});}}
 function circuit(v,r,type,value,reverse=false){const d=C.fresh(),a=C.add(d,"battery"),b=C.add(d,"resistor"),c=C.add(d,type);a.value=v+" V";b.value=r+" Ω";c.value=value;const [x,y]=reverse?c.pins.slice().reverse():c.pins;C.wire(d,a.id+":+",b.id+":1");C.wire(d,b.id+":2",c.id+":"+x);C.wire(d,c.id+":"+y,a.id+":-");return d;}
 test("reference",()=>{const q=S.dc(S.ledExample());return q.model==="dc-piecewise-mna-v1"&&q.parts[2].state==="conduction"&&near(q.parts[2].currentA,(5-2*(1-1e-8))/340)&&near(q.balanceW,0)&&near(S.measure(q,"p3:A","p3:K","p3").voltageV,q.parts[2].voltageV);});
 test("unknown led",()=>reject(()=>S.dc(circuit(5,330,"led","azul"))));
 test("unknown switch",()=>reject(()=>S.dc(circuit(5,330,"switch",""))));
 test("unsupported MCU",()=>reject(()=>S.dc(C.example())));
 let seed=0x5333d126;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<5000;i++){const v=.1+r()*20,R=10+r()*10000,vf=.2+r()*4;
 test("diode-forward",()=>{const q=S.dc(circuit(v,R,"diode",vf+" V")),off=v/(R+1e9),expected=off*1e9>vf?(v-vf*(1-1e-8))/(R+10):off;return near(q.parts[2].currentA,expected)&&near(q.balanceW,0);});
 test("diode-reverse",()=>{const q=S.dc(circuit(v,R,"led",vf+" V",true));return q.parts[2].state==="leakage"&&near(q.parts[2].currentA,-v/(R+1e9))&&near(q.balanceW,0);});
 test("switch-open-closed",()=>["Aberto","Fechado"].every((x,j)=>{const q=S.dc(circuit(v,R,"switch",x));return near(q.parts[2].currentA,v/(R+(j?.01:1e9)))&&near(q.balanceW,0);}));
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x5333d126"};
}
const result=tests(C,P,S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
