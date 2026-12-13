const {tourState,S3D_GUIDES}=require('../web/ajuda/tutorial.js');const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function testNew(T,guides,C,P,S){
 let total=0,failed=0;const failures=[],groups={};function t(group,name,f){total++;const g=groups[group]??={pass:0,fail:0};try{if(!f())throw Error("assert");g.pass++;}catch(e){failed++;g.fail++;if(failures.length<20)failures.push({name,error:String(e)});}}
 const near=(a,b)=>Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b));const reject=f=>{try{f();return false}catch{return true}};
 for(const [k,steps] of Object.entries(guides)){
  t("tutorial",k+" conteúdo",()=>steps.every(s=>s.length===3&&s.every(v=>typeof v==="string"&&v.length>0)));
  t("tutorial",k+" avanço e conclusão",()=>{const q=T(steps.length);q.open();for(let i=0;i<steps.length;i++){if(q.state().index!==i||!q.state().active)return false;q.next();}return !q.state().active;});
  t("tutorial",k+" voltar e reabrir",()=>{const q=T(steps.length);q.open();q.back();if(q.state().index!==0)return false;q.next();q.back();q.next();q.close();q.next();return !q.state().active&&q.open().index===0;});
 }
 t("tutorial","length inválido",()=>reject(()=>T(0))&&reject(()=>T(1.2)));
 let seed=20261213;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<5000;i++)t("tutorial-navigation","random "+i,()=>{const n=1+Math.floor(rand()*40),q=T(n);let pos=0,active=false;for(let j=0;j<20;j++){const op=Math.floor(rand()*4);if(op===0){q.open();pos=0;active=true;}if(op===1){q.next();if(active){if(pos===n-1)active=false;else pos++;}}if(op===2){q.back();if(active)pos=Math.max(0,pos-1);}if(op===3){q.close();active=false;}const s=q.state();if(s.index!==pos||s.active!==active||s.last!==(pos===n-1))return false;}return true;});
 const ex=S.dc(S.dividerExample());
 t("meter","divisor",()=>near(S.measure(ex,"p2:2","p3:2","p3").voltageV,10/3));
 t("meter","polaridade invertida",()=>near(S.measure(ex,"p3:2","p2:2","p3").voltageV,-10/3));
 t("meter","mesmo nó",()=>S.measure(ex,"p2:2","p3:1","p3").voltageV===0);
 t("meter","terminal ausente",()=>reject(()=>S.measure(ex,"none","p3:2","p3")));
 t("meter","modelo incompatível",()=>reject(()=>S.measure({model:"rc-analytic-v1"},"a","b","p1")));
 for(let i=0;i<3000;i++)t("meter-parametric","random "+i,()=>{const p=S.dividerExample(),v=1+rand()*23,r1=10+rand()*9900,r2=10+rand()*9900;p.circuit.parts[0].value=v+" V";p.circuit.parts[1].value=r1+" Ω";p.circuit.parts[2].value=r2+" Ω";const result=S.dc(p),m=S.measure(result,"p3:1","p3:2","p3");return near(m.voltageV,v*r2/(r1+r2))&&near(m.currentA,v/(r1+r2))&&near(m.powerW,(v/(r1+r2))**2*r2);});
 return {total,passed:total-failed,failed,groups,failures,seed:20261213,steps:Object.values(guides).reduce((s,v)=>s+v.length,0)};
}
const result=testNew(tourState,S3D_GUIDES,C,P,S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
