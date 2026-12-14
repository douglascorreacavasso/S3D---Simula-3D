const C=require('../web/oficina_circuitos/core.js')();const P=require('../web/projeto/projeto.js')(C);const S=require('../web/simulacao/simulacao.js')(C,P);
function tests(S){
 let total=0,failed=0;const groups={},failures=[],near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(b)),reject=f=>{try{f();return false}catch{return true}};
 function test(g,f){total++;const a=groups[g]??={pass:0,fail:0};try{if(!f())throw Error("assert");a.pass++;}catch(e){failed++;a.fail++;if(failures.length<15)failures.push({g,cycle:total,error:String(e)});}}
 const robot={leftId:"p2",rightId:"p4",radiusM:.03,trackM:.15,leftFactor:1,rightFactor:1},navigation={leftSource:"p1",rightSource:"p3",waypoints:[{xM:0,zM:.4},{xM:.25,zM:.65}],maxSpeedMps:.2,toleranceM:.03},project=S.robotExample(),opts={duration:10,steps:1000,robot,navigation},run=o=>S.transient(project,{...opts,...o}),pose={xM:0,zM:0,yawRad:0};
 test("two destinations",()=>{const q=run({});return q.navigation.completed&&q.navigation.reached.length===2&&q.navigation.reached[0].observedAtS<q.navigation.reached[1].observedAtS&&Math.hypot(q.samples.at(-1).robot_xM-.25,q.samples.at(-1).robot_zM-.65)<.1;});
 test("origin reached",()=>{const q=run({navigation:{...navigation,waypoints:[{xM:0,zM:0}]},duration:1,steps:20});return q.navigation.completed&&q.navigation.reached[0].observedAtS===0&&q.samples.every(x=>x.p2_A===0&&x.p4_A===0);});
 test("brake priority",()=>{const q=run({duration:1,steps:50,environment:{rangeM:2,bodyRadiusM:.09,obstacles:[{minX:-1,maxX:1,minZ:-1,maxZ:1}]},proximityBrake:{marginM:.1}});return !q.navigation.completed&&q.samples.every(x=>x.wheel_left_command===0&&x.wheel_right_command===0&&x.brake_active===1);});
 test("bad destination",()=>reject(()=>run({navigation:{...navigation,waypoints:[]}})));
 test("bad speed",()=>reject(()=>run({navigation:{...navigation,maxSpeedMps:0}})));
 test("swapped sources",()=>reject(()=>run({navigation:{...navigation,leftSource:"p3",rightSource:"p1"}})));
 test("exclusive manual",()=>reject(()=>run({wheelDrive:{leftSource:"p1",rightSource:"p3",segments:[{until:1000,left:1,right:1}]}})));
 test("exclusive PID",()=>reject(()=>run({pid:{sourceId:"p1",motorId:"p2",targetRpm:100,kp:.005,ki:.02,kd:0,countsPerRev:4096}})));
 test("unreachable short run",()=>!run({duration:.01,steps:2}).navigation.completed);
 test("signed motor factor",()=>{const q=S.navigationStep(navigation,{...robot,leftFactor:-1},pose,0,{left:-.3,right:.2});return q.left<0&&q.right>0&&near(q.left*-.3,q.right*.2);});
 let seed=0x13dec038;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<2000;i++){const angle=(rand()-.5)*2*Math.PI,d=.05+rand()*2,p={xM:d*Math.sin(angle),zM:d*Math.cos(angle)},n={...navigation,waypoints:[p]},g={left:.1+rand(),right:.1+rand()},q=S.navigationStep(n,robot,pose,0,g);
 test("bounded command",()=>Math.abs(q.left)<=1&&Math.abs(q.right)<=1&&near(q.distanceM,d)&&near(q.headingErrorRad,angle));
 test("turn direction",()=>Math.abs(angle)<1e-10||Math.sign(q.left*g.left-q.right*g.right)===Math.sign(angle));
 test("heading wrap",()=>{const b=S.navigationStep(n,robot,{...pose,yawRad:2*Math.PI},0,g);return near(q.left,b.left)&&near(q.right,b.right);});
 }
 return {total,passed:total-failed,failed,groups,failures,seed:"0x13dec038"};
}
const result=tests(S);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
