const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const {workshopCore,S3D_WORKSHOPS}=require('../web/oficinas/oficinas.js');const W=workshopCore(C,P,S3D_WORKSHOPS);const S=require('../web/simulacao/simulacao.js')(C,P);const T=require('../web/ajuda/tutorial.js');const L=require('../web/oficina_circuitos/layout.js')();
function audit(C,P,W,S,T,L){
 let total=0,failed=0;const groups={},failures=[];const t=(g,n,fn)=>{total++;const stats=groups[g]??={pass:0,fail:0};try{if(!fn())throw Error("assert");stats.pass++;}catch(e){failed++;stats.fail++;if(failures.length<30)failures.push({g,n,error:String(e)});}};const reject=f=>{try{f();return false}catch{return true}};
 t("BOM","different custom pinouts",()=>{const d=C.fresh();for(const pins of [["A","B"],["A","C"],["A","B"]])C.add(d,"custom",0,0,{name:"Módulo",pins});const b=P.outputs(d).bom;return b.length===2&&b.some(r=>r.quantity===2&&r.pins.join()==="A,B");});
 t("BOM","standard grouping preserved",()=>{const d=C.fresh();C.add(d,"resistor");C.add(d,"resistor");return P.outputs(d).bom[0].quantity===2;});
 t("catalog","immutable definitions",()=>Object.isFrozen(C.catalog)&&Object.isFrozen(C.catalog.uno.pins));
 t("session","key order not significant",()=>{const s=W.newSession(C.fresh());W.append(s,"E04",{v:5,r1:1000,r2:2000});s.runs[0].result=Object.fromEntries(Object.entries(s.runs[0].result).reverse());return W.readSession(s).runs.length===1;});
 t("session","reject tampered or extra result",()=>{const s=W.newSession(C.fresh());W.append(s,"E04",{v:5,r1:1000,r2:2000});s.runs[0].result.extra=1;return reject(()=>W.readSession(s));});
 t("session","reject nonstring workshop",()=>reject(()=>W.run(["E04"],{v:5,r1:1000,r2:2000},C.fresh())));
 t("session","reject noninteger transfer index",()=>{const s=W.newSession(C.fresh());W.append(s,"E04",{v:5,r1:1000,r2:2000});return reject(()=>W.transfer(s,"0","F08","p",{ambient:25,r:10,p:1}));});
 t("meter","reject string volts",()=>{const r=S.dc(S.dividerExample());r.nets[0].voltageV=String(r.nets[0].voltageV);return reject(()=>S.measure(r,r.nets[0].pins[0],r.reference[0],"p3"));});
 t("layout","Uno pins within body",()=>{const p=C.add(C.fresh(),"uno");const [w,h]=L.bounds(p);return L.pinPositions(p).every(([,x,y])=>x>=p.x+7&&x<=p.x+w-7&&y>=p.y+7&&y<=p.y+h-7);});
 t("layout","imported Uno not clipped",()=>{const p=C.add(C.fresh(),"uno",1100,800),[w,h]=L.extent([p]);return w>=p.x+L.bounds(p)[0]&&h>=p.y+L.bounds(p)[1];});
 let seed=12132026;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};const types=Object.keys(C.catalog).filter(x=>x!=="custom");
 for(let i=0;i<2500;i++){
  t("layout-parametric","case "+i,()=>{const d=C.fresh(),type=i%2?"custom":types[i%types.length],p=C.add(d,type,Math.floor(rnd()*1101),Math.floor(rnd()*801),{name:"Peça",pins:Array.from({length:1+Math.floor(rnd()*100)},(_,j)=>"P"+j)}),[w,h]=L.bounds(p),view=L.extent(d.parts);const within=L.pinPositions(p).every(([,x,y])=>x>=p.x&&x<=p.x+w&&y>=p.y&&y<=p.y+h);const pos=L.move(p,(rnd()-.2)*2000,(rnd()-.2)*1500,view);Object.assign(p,pos);return within&&view[0]>=w&&view[1]>=h&&!!C.validate(d)&&pos.x+w<=view[0]&&pos.y+h<=view[1];});
  t("BOM-parametric","case "+i,()=>{const d=C.fresh(),n=1+Math.floor(rnd()*8),expected=new Map();for(let j=0;j<n;j++){const pins=["VCC","P"+Math.floor(rnd()*5)],k=pins.join();C.add(d,"custom",0,0,{name:"M",pins});expected.set(k,(expected.get(k)||0)+1);}const actual=P.outputs(d).bom;return actual.length===expected.size&&actual.every(r=>expected.get(r.pins.join())===r.quantity);});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:12132026};
}
const result=audit(C,P,W,S,T,L);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
