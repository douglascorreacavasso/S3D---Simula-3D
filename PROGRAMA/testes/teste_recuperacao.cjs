const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const R=require('../web/projeto/recuperacao.js');
function tests(C,P,R){
 let total=0,failed=0;const failures=[];const test=(name,f)=>{total++;try{if(!f())throw Error("assert");}catch(e){failed++;if(failures.length<20)failures.push({name,error:String(e)});}};const reject=f=>{try{f();return false}catch{return true}};
 function store(){let raw=null;return {getItem:()=>raw,setItem:(k,v)=>{raw=v;},corrupt:v=>{raw=v;},raw:()=>raw};}
 test("empty",()=>{const r=R(P,store());return r.read().current===null&&reject(()=>r.restore("current"));});
 test("quota failure preserves prior",()=>{const s=store(),r=R(P,s);r.save(P.create(C.example(),"A"));const old=s.raw();s.setItem=()=>{throw Error("quota");};return reject(()=>r.save(P.create(C.fresh(),"B")))&&s.raw()===old;});
 test("corrupt preserved",()=>{const s=store(),r=R(P,s);s.corrupt("{bad");return reject(()=>r.save(P.create(C.fresh())))&&s.raw()==="{bad";});
 test("unknown slot",()=>reject(()=>R(P,store()).restore("x")));
 for(let i=0;i<5000;i++)test("rotation "+i,()=>{const s=store(),r=R(P,s),a=P.create(C.example(),"A"+i),b=P.create(C.fresh(),"B"+i);b.circuit.sketch="// "+i;r.save(a);r.save(b);const restored=r.restore("current");restored.circuit.sketch="changed";return JSON.stringify(r.restore("current"))===JSON.stringify(b)&&JSON.stringify(r.restore("previous"))===JSON.stringify(a);});
 return {total,passed:total-failed,failed,failures};
}
const result=tests(C,P,R);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
