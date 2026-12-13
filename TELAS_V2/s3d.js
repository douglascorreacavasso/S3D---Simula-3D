// S3D · Simula 3D — montador de peças 3D em CSS (Claude, 16/11/2026).
// <div class="cx" data-b="x y z largura profundidade altura" style="--c:#cor">conteúdo do topo</div>  → caixa com 5 faces
// <div class="cil" data-c="cx cy z raio altura" style="--c:#cor;--ct:topo">conteúdo do topo</div>   → cilindro de 18 lados
// data-t="rotateZ(30deg)" acrescenta uma transformação depois da posição (usado em rodas, braço do robô, chifre do servo).
function s3dMontar(){
  document.querySelectorAll('.cx').forEach(el=>{
    const [x,y,z,w,h,d]=el.dataset.b.trim().split(/\s+/).map(Number);
    Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',transform:`translateZ(${z}px) ${el.dataset.t||''}`});
    const t=document.createElement('div');t.className='f t';t.style.transform=`translateZ(${d}px)`;
    while(el.firstChild)t.appendChild(el.firstChild);
    el.insertAdjacentHTML('beforeend',
      `<div class="f l" style="left:0;top:${h}px;width:${w}px;height:${d}px;transform-origin:top;transform:rotateX(90deg);--sh:.28"></div>`+
      `<div class="f l" style="left:0;top:${-d}px;width:${w}px;height:${d}px;transform-origin:bottom;transform:rotateX(-90deg);--sh:.12"></div>`+
      `<div class="f l" style="left:${w}px;top:0;width:${d}px;height:${h}px;transform-origin:left;transform:rotateY(-90deg);--sh:.45"></div>`+
      `<div class="f l" style="left:${-d}px;top:0;width:${d}px;height:${h}px;transform-origin:right;transform:rotateY(90deg);--sh:.2"></div>`);
    el.appendChild(t);
  });
  document.querySelectorAll('.cil').forEach(el=>{
    const [cx,cy,z,r,d]=el.dataset.c.trim().split(/\s+/).map(Number);const N=18,s=2*Math.PI*r/N*1.06;
    Object.assign(el.style,{left:(cx-r)+'px',top:(cy-r)+'px',width:2*r+'px',height:2*r+'px',transform:`translateZ(${z}px) ${el.dataset.t||''}`});
    const t=document.createElement('div');t.className='f t';t.style.transform=`translateZ(${d}px)`;
    while(el.firstChild)t.appendChild(el.firstChild);
    let h='';for(let i=0;i<N;i++){const a=i*360/N,sh=(.12+.3*(1+Math.sin((a-60)*Math.PI/180))/2).toFixed(2);
      h+=`<div class="f l" style="left:${r-s/2}px;top:${r}px;width:${s}px;height:${d}px;transform-origin:top center;transform:rotateZ(${a}deg) translateY(${r-0.5}px) rotateX(90deg);--sh:${sh}"></div>`;}
    el.insertAdjacentHTML('beforeend',h);el.appendChild(t);
  });
}
document.addEventListener('DOMContentLoaded',s3dMontar);
