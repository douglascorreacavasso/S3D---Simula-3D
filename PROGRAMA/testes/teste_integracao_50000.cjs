const C=require('../web/oficina_circuitos/core.js')();
const P=require('../web/projeto/projeto.js')(C);
function stress(C,P,cycles=50000){
 if(!Number.isInteger(cycles)||cycles<0||cycles>1000000)throw Error("cycles");
 let seed=0x53334426;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
 const stats={},failures=[];const check=(x,msg)=>{if(!x)throw Error(msg);};
 const rejected=f=>{try{f();return false;}catch{return true;}};
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const sorted=x=>x.map(g=>g.slice().sort()).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 const types=["resistor","led","capacitor","motor","battery","sensor","ic","switch","servo","transistor"];
 function sample(){const d=C.fresh();for(let j=0,n=2+rnd(6);j<n;j++)C.add(d,types[rnd(types.length)],rnd(1000),rnd(700));const k=d.parts.flatMap(p=>p.pins.map(x=>C.key(p.id,x)));const set=new Set();for(let j=0,n=1+rnd(14);j<n;j++){const a=k[rnd(k.length)],b=k[rnd(k.length)],id=JSON.stringify([a,b].sort());if(a!==b&&!set.has(id)){C.wire(d,a,b);set.add(id);}}return d;}
 function oracle(d){
  const adj=new Map(d.parts.flatMap(p=>p.pins.map(x=>[C.key(p.id,x),[]])));
  const join=(a,b)=>{adj.get(a).push(b);adj.get(b).push(a)};
  for(const w of d.wires)join(...w);
  for(const p of d.parts){
   if(p.type==="uno")for(const [a,b] of [["GND","GND2"],["A4","SDA"],["A5","SCL"]])join(C.key(p.id,a),C.key(p.id,b));
   if(p.type==="breadboard")for(let i=1;i<=10;i++)for(const side of ["ABCDE","FGHIJ"])for(let j=1;j<5;j++)join(C.key(p.id,side[0]+i),C.key(p.id,side[j]+i));
  }
  const seen=new Set(),out=[];
  for(const k of adj.keys()){if(seen.has(k))continue;const group=[],queue=[k];seen.add(k);while(queue.length){const x=queue.pop();group.push(x);for(const y of adj.get(x))if(!seen.has(y)){seen.add(y);queue.push(y);}}out.push(group);}
  return sorted(out);
 }
 const suites=[
 ["redes_aleatorias_BFS",()=>{const d=sample();check(eq(sorted(C.networks(d).nets),oracle(d)),"BFS divergente");d.wires.reverse();check(eq(sorted(C.networks(d).nets),oracle(d)),"ordem de fios");}],
 ["protoboard_e_aliases",()=>{const d=C.fresh(),b=C.add(d,"breadboard"),u=C.add(d,"uno"),r=C.add(d,"resistor");const col=1+rnd(10),other=col%10+1;C.wire(d,u.id+":D"+rnd(14),b.id+":A"+col);C.wire(d,b.id+":E"+col,r.id+":1");C.wire(d,b.id+":F"+other,r.id+":2");check(eq(sorted(C.networks(d).nets),oracle(d)),"grupos internos");}],
 ["projeto_roundtrip_e_BOM",()=>{const d=sample();d.sketch="// teste "+rnd(100000);const p=P.create(d,"Projeto "+rnd(99999)),r=P.read(JSON.parse(JSON.stringify(p))),o=P.outputs(r);check(eq(p,r)&&eq(r.circuit,d),"roundtrip");check(o.bom.reduce((s,v)=>s+v.quantity,0)===d.parts.length,"quantidade");check(eq(o.bom.flatMap(v=>v.refs).sort(),d.parts.map(v=>v.id).sort()),"referências");check(o.fabrication.ready===false&&o.firmware.status==="source-only","gate");check(eq(o.netlist.nets,oracle(d)),"relatório");}],
 ["entradas_invalidas",()=>{const d=C.fresh(),p=C.add(d,"custom",0,0,{name:"X",pins:["A","B"]});const choice=rnd(9);switch(choice){case 0:p.type=["custom"];break;case 1:p.pins=new Array(1);break;case 2:p.pins=["A","A"];break;case 3:p.x=Infinity;break;case 4:p.id="__proto__";break;case 5:d.wires=[[p.id+":A","p999:Z"]];break;case 6:d.version=2;break;case 7:d.sketch=null;break;case 8:p.pins=[":"];break;}check(rejected(()=>P.create(d)),"aceitou entrada inválida "+choice);}],
 ["remocao_e_integridade",()=>{const d=sample(),id=d.parts[rnd(d.parts.length)].id;const expected=d.wires.filter(w=>w.every(k=>!k.startsWith(id+":")));C.remove(d,id);check(eq(d.wires,expected)&&!d.parts.some(p=>p.id===id),"remoção");check(eq(sorted(C.networks(d).nets),oracle(d)),"redes depois de remover");}],
 ["curtos_e_alertas",()=>{const d=C.fresh(),u=C.add(d,"uno"),b=C.add(d,"breadboard");const col=1+rnd(10),pin=rnd(2)?"5V":"3V3";C.wire(d,u.id+":"+pin,b.id+":A"+col);const short=rnd(2)===0;C.wire(d,u.id+":GND",b.id+":"+(short?"E":"F")+col);check(C.networks(d).warnings.length===(short?1:0),"alerta");}],
 ["exportacao_CSV",()=>{const d=C.fresh();const values=["=1+1","+cmd","-1","@SUM(A1)"," \t=1","normal,com\"aspas","\ntexto","Ω"];const value=values[rnd(values.length)];const p=C.add(d,"resistor");p.value=value;const csv=P.csv(P.outputs(d).bom);const expected=/^[\s\uFEFF]*[=+\-@]/u.test(value)||/^[\t\r\n]/.test(value)?"'"+value:value;check(csv.includes('"'+expected.replace(/"/g,'""')+'"'),"escape CSV");}],
 ["versao_e_isolamento",()=>{const d=sample(),p=P.create(d);const original=d.parts[0].value;p.circuit.parts[0].value="alterado";check(d.parts[0].value===original,"isolamento");const bad={...p,version:2+rnd(500)};check(rejected(()=>P.read(bad))&&rejected(()=>P.read({...p,extra:{}})),"versão/campos");}],
 ["fios_duplicados_e_inexistentes",()=>{const d=C.fresh(),a=C.add(d,"led"),b=C.add(d,"resistor"),x=a.id+":A",y=b.id+":1";C.wire(d,x,y);const len=d.wires.length;check(rejected(()=>C.wire(d,y,x))&&rejected(()=>C.wire(d,x,x))&&rejected(()=>C.wire(d,x,"p"+(100+rnd(999))+":A")),"validação");check(d.wires.length===len,"mutação em falha");}],
 ["componente_livre_e_sem_MCU",()=>{const d=C.fresh(),pins=Array.from({length:1+rnd(15)},(_,i)=>"P"+i),p=C.add(d,"custom",rnd(800),rnd(500),{name:"Peça "+rnd(9999),pins});check(eq(P.read(P.create(d)).circuit.parts[0].pins,pins)&&C.networks(d).nets.length===pins.length,"componente livre");check(P.outputs(d).fabrication.ready===false&&P.outputs(C.fresh()).counts.parts===0,"gate/vazio");}]
 ];
 for(let i=0;i<cycles;i++){const [name,fn]=suites[i%suites.length];const s=stats[name]??={run:0,pass:0,fail:0};s.run++;try{fn();s.pass++;}catch(e){s.fail++;if(failures.length<20)failures.push({i,name,error:String(e)});}}
 return {seed:"0x53334426",cycles,stats,failures,pass:Object.values(stats).reduce((n,s)=>n+s.pass,0),fail:Object.values(stats).reduce((n,s)=>n+s.fail,0)};
}
const result=stress(C,P,50000);console.log(JSON.stringify(result,null,2));if(result.fail)process.exitCode=1;
