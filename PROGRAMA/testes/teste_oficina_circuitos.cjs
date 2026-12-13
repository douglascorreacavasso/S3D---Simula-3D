function circuitCore(){
  const catalog={
    uno:{name:"Arduino Uno R3",kind:"board",pins:[...Array.from({length:14},(_,i)=>"D"+i),...Array.from({length:6},(_,i)=>"A"+i),"5V","3V3","GND","GND2","VIN","RESET","AREF","IOREF","SDA","SCL"]},
    breadboard:{name:"Protoboard 10 colunas",kind:"breadboard",pins:Array.from({length:10},(_,i)=>"ABCDE".split("").concat("FGHIJ".split("")).map(r=>r+(i+1))).flat()},
    resistor:{name:"Resistor",kind:"part",pins:["1","2"],value:"330 Ω"},
    led:{name:"LED",kind:"part",pins:["A","K"],value:"Vermelho"},
    capacitor:{name:"Capacitor",kind:"part",pins:["1","2"],value:"100 nF"},
    diode:{name:"Diodo",kind:"part",pins:["A","K"],value:"1N4148"},
    switch:{name:"Botão",kind:"part",pins:["1","2"]},
    transistor:{name:"Transistor NPN",kind:"part",pins:["B","C","E"]},
    mosfet:{name:"MOSFET",kind:"part",pins:["G","D","S"]},
    pot:{name:"Potenciômetro",kind:"part",pins:["1","W","2"],value:"10 kΩ"},
    battery:{name:"Fonte DC",kind:"part",pins:["+","-"],value:"5 V"},
    motor:{name:"Motor DC",kind:"part",pins:["1","2"]},
    servo:{name:"Servo",kind:"part",pins:["VCC","GND","SIG"]},
    sensor:{name:"Sensor genérico",kind:"part",pins:["VCC","GND","OUT"]},
    ic:{name:"CI DIP-8 genérico",kind:"part",pins:Array.from({length:8},(_,i)=>String(i+1))},
    buzzer:{name:"Buzzer",kind:"part",pins:["+","-"]},
    regulator:{name:"Regulador genérico",kind:"part",pins:["IN","GND","OUT"]},
    custom:{name:"Componente ou placa personalizada",kind:"custom",pins:[]}
  };
  const clone=x=>JSON.parse(JSON.stringify(x));
  const fresh=()=>({version:1,parts:[],wires:[],sketch:""});
  const key=(id,pin)=>id+":"+pin;
  function validate(d){
    if(!d||d.version!==1||!Array.isArray(d.parts)||!Array.isArray(d.wires)||typeof d.sketch!=="string"||d.sketch.length>200000||d.parts.length>200||d.wires.length>500)throw Error("Formato ou tamanho inválido.");
    const ids=new Set(),pins=new Set();
    for(const p of d.parts){
      if(!p||typeof p.id!=="string"||!/^p[1-9]\d{0,5}$/.test(p.id)||ids.has(p.id)||!Object.hasOwn(catalog,p.type)||typeof p.name!=="string"||!p.name.trim()||p.name.length>100||typeof p.value!=="string"||p.value.length>100||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.y<0||p.x>1100||p.y>800||!Array.isArray(p.pins)||!p.pins.length||p.pins.length>100||new Set(p.pins).size!==p.pins.length||p.pins.some(x=>typeof x!=="string"||!x.trim()||x.length>24||x.includes(":")))throw Error("Componente inválido.");
      if(p.type!=="custom"&&JSON.stringify(p.pins)!==JSON.stringify(catalog[p.type].pins))throw Error("Pinagem padrão alterada.");
      ids.add(p.id);p.pins.forEach(x=>pins.add(key(p.id,x)));
    }
    const seen=new Set();
    for(const w of d.wires){if(!Array.isArray(w)||w.length!==2||!pins.has(w[0])||!pins.has(w[1])||w[0]===w[1])throw Error("Ligação inválida.");const s=w.slice().sort().join("|");if(seen.has(s))throw Error("Ligação duplicada.");seen.add(s);}
    return d;
  }
  function add(d,type,x=30,y=30,custom=null){
    if(!Object.hasOwn(catalog,type))throw Error("Tipo inexistente.");
    const def=catalog[type],id="p"+(Math.max(0,...d.parts.map(p=>Number(p.id.slice(1))))+1);
    const p={id,type,name:type==="custom"?custom?.name:def.name,pins:clone(type==="custom"?custom?.pins??[]:def.pins),value:def.value??"",x,y};
    validate({...d,parts:[...d.parts,p]});d.parts.push(p);return p;
  }
  function wire(d,a,b){const w=[a,b];validate({...d,wires:[...d.wires,w]});d.wires.push(w);}
  function remove(d,id){d.parts=d.parts.filter(p=>p.id!==id);d.wires=d.wires.filter(w=>w.every(k=>!k.startsWith(id+":")));}
  function networks(d){
    validate(d);const parents=new Map();
    for(const p of d.parts)for(const pin of p.pins){const k=key(p.id,pin);parents.set(k,k);}
    function find(x){while(parents.get(x)!==x){parents.set(x,parents.get(parents.get(x)));x=parents.get(x);}return x;}
    function join(a,b){parents.set(find(a),find(b));}
    for(const p of d.parts){
      const connect=pins=>{for(const pin of pins.slice(1))join(key(p.id,pins[0]),key(p.id,pin));};
      if(p.type==="uno"){connect(["GND","GND2"]);connect(["A4","SDA"]);connect(["A5","SCL"]);}
      if(p.type==="breadboard")for(let i=1;i<=10;i++)for(const side of ["ABCDE","FGHIJ"])connect([...side].map(r=>r+i));
    }
    d.wires.forEach(w=>join(...w));const groups=new Map();for(const k of parents.keys()){const r=find(k);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(k);}
    const nets=[...groups.values()],warnings=[];
    for(const p of d.parts)if(p.type==="uno"){
      for(const a of ["5V","3V3"])if(find(key(p.id,a))===find(key(p.id,"GND")))warnings.push(p.id+": "+a+" ligado diretamente ao GND.");
      if(find(key(p.id,"5V"))===find(key(p.id,"3V3")))warnings.push(p.id+": 5V e 3V3 unidos.");
    }
    for(const p of d.parts)if(p.type==="battery"&&find(key(p.id,"+"))===find(key(p.id,"-")))warnings.push(p.id+": terminais da fonte unidos.");
    return {nets,warnings};
  }
  function example(){
    const d=fresh(),u=add(d,"uno",30,55),b=add(d,"breadboard",450,55),r=add(d,"resistor",470,430),l=add(d,"led",750,430);
    [[u.id+":D13",r.id+":1"],[r.id+":2",l.id+":A"],[l.id+":K",u.id+":GND"]].forEach(w=>wire(d,...w));
    d.sketch="void setup() { pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, HIGH); delay(500); digitalWrite(13, LOW); delay(500); }";
    return d;
  }
  return {catalog,fresh,validate,add,wire,remove,networks,example,key};
}
function runTests(core){
 const {fresh,add,wire,remove,networks,validate,example}=core;
 const results=[];
 function test(name,fn){try{if(!fn())throw Error("assert");results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:String(e)});}}
 const same=(n,a,b)=>n.nets.some(g=>g.includes(a)&&g.includes(b));
 const throws=f=>{try{f();return false}catch{return true}};
 test("blank without Arduino",()=>validate(fresh()).parts.length===0);
 test("breadboard column groups and separation",()=>{const d=fresh(),p=add(d,"breadboard"),n=networks(d);return same(n,p.id+":A1",p.id+":E1")&&!same(n,p.id+":A1",p.id+":F1")&&!same(n,p.id+":A1",p.id+":A2")});
 test("wire joins nets",()=>{const d=fresh(),a=add(d,"resistor"),b=add(d,"led");wire(d,a.id+":1",b.id+":A");return same(networks(d),a.id+":1",b.id+":A")});
 test("short through breadboard detected",()=>{const d=fresh(),a=add(d,"uno"),b=add(d,"breadboard");wire(d,a.id+":5V",b.id+":A1");wire(d,a.id+":GND",b.id+":E1");return networks(d).warnings.length===1});
 test("UNO aliases connected",()=>{const d=fresh(),a=add(d,"uno"),n=networks(d);return same(n,a.id+":A4",a.id+":SDA")&&same(n,a.id+":GND",a.id+":GND2")});
 test("duplicate and dangling wires rejected",()=>{const d=fresh(),a=add(d,"led");wire(d,a.id+":A",a.id+":K");return throws(()=>wire(d,a.id+":K",a.id+":A"))&&throws(()=>wire(d,a.id+":A","p999:1"))});
 test("delete removes attached wires",()=>{const d=fresh(),a=add(d,"led"),b=add(d,"resistor");wire(d,a.id+":A",b.id+":1");remove(d,a.id);return d.parts.length===1&&d.wires.length===0});
 test("custom board with arbitrary pins",()=>{const d=fresh();add(d,"custom",0,0,{name:"Minha placa",pins:["VCC","OUT","GND"]});return validate(d).parts[0].pins.length===3});
 test("malformed custom pins rejected",()=>throws(()=>add(fresh(),"custom",0,0,{name:"X",pins:["A","A"]})));
 test("example and JSON roundtrip",()=>{const d=example();return validate(JSON.parse(JSON.stringify(d))).wires.length===3&&networks(d).warnings.length===0});
 test("wrong standard pinout rejected",()=>{const d=example();d.parts[0].pins=["wrong"];return throws(()=>validate(d))});
 test("source terminals short detected",()=>{const d=fresh(),p=add(d,"battery");wire(d,p.id+":+",p.id+":-");return networks(d).warnings.length===1});
 return results;
}
const results=runTests(circuitCore());console.log(JSON.stringify(results,null,2));if(results.some(r=>!r.ok))process.exitCode=1;
