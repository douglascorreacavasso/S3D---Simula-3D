function editorLayout(){
 function bounds(p){return p.type==="uno"?[365,205]:p.type==="breadboard"?[340,245]:[Math.max(150,Math.min(290,p.name.length*8+20)),Math.max(80,Math.ceil(p.pins.length/2)*26+42)];}
 function pinPositions(p){const [w,h]=bounds(p);
  if(p.type==="breadboard")return p.pins.map(k=>{const row=k.charCodeAt(0)-65,col=Number(k.slice(1))-1;return [k,p.x+35+30*col,p.y+45+19*row+(row>=5?13:0)];});
  if(p.type==="uno")return p.pins.map((k,i)=>i<14?[k,p.x+22+i*24,p.y+26]:[k,p.x+22+(i-14)*22,p.y+h-22]);
  return p.pins.map((k,i)=>[k,p.x+(i%2?w-12:12),p.y+39+Math.floor(i/2)*26]);
 }
 function extent(parts){return [Math.max(1200,...parts.map(p=>p.x+bounds(p)[0]+20)),Math.max(900,...parts.map(p=>p.y+bounds(p)[1]+20))];}
 function move(p,x,y,view){if(!Array.isArray(view)||view.length!==2||![x,y,...view].every(Number.isFinite)||view.some(v=>v<=0))throw Error("Coordenada ou área inválida.");const [w,h]=bounds(p);return {x:Math.max(0,Math.min(1100,Math.max(0,view[0]-w),Math.round(x))),y:Math.max(0,Math.min(800,Math.max(0,view[1]-h),Math.round(y)))};}
 function overlaps(parts){const boxes=parts.map(p=>{const [w,h]=bounds(p);return {id:p.id,x:p.x,y:p.y,r:p.x+w,b:p.y+h};});const out=[];for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j],w=Math.min(a.r,b.r)-Math.max(a.x,b.x),h=Math.min(a.b,b.b)-Math.max(a.y,b.y);if(w>0&&h>0)out.push({a:a.id,b:b.id,area:w*h});}return out;}
 return {bounds,pinPositions,extent,move,overlaps};
}
if(typeof module!=='undefined')module.exports=editorLayout;
