const circuitCore = require('../web/oficina_circuitos/core.js');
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
