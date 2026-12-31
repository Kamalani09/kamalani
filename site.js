const $ = selector => document.querySelector(selector);
const menu = $('#menu');
function toggle(open) {
  $('#nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.onclick = () => toggle(!$('#nav').classList.contains('open'));
document.addEventListener('click', e => { if (e.target !== menu) toggle(false); });
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && $('#nav').classList.contains('open')) {
    toggle(false);
    menu.focus();
  }
});
document.querySelectorAll('.tags').forEach(el => {
  const tags = el.textContent.split('|').map(label => {
    const tag = document.createElement('span');
    tag.textContent = label;
    return tag;
  });
  el.replaceChildren(...tags);
});
for(let i=0;i<12;i++){
  const petal=document.createElementNS('http://www.w3.org/2000/svg','g');
  petal.setAttribute('transform','rotate('+i*30+')');
  petal.innerHTML='<path d="M0 -15 Q-48 -70 0 -116 Q48 -70 0 -15Z" fill="#ffad8d"/><path d="M0 -29 Q-26 -74 0 -106 Q26 -74 0 -29ZM0 -40V-96" fill="#ffe5c8"/><circle cy="-86" r="5" fill="#9d4030"/>';
  $('#flower').append(petal);
}

// Project a tube along a closed space curve. Sort facets from back to front.
const names=['Trefoil','Orbit','Clover'];
const {sin,cos,PI}=Math;
const unit=v=>v.map(x=>x/Math.hypot(...v));
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
function draw(mode){
  const canvas=$('canvas'),ctx=canvas.getContext('2d'),size=canvas.width;
  const path=t=>{
    if(mode===1) return [2.4*cos(t),1.75*sin(t),1.5*sin(3*t)];
    if(mode===2) return [(2+.75*cos(4*t))*cos(t),(2+.75*cos(4*t))*sin(t),.86*sin(4*t)];
    const a=t+.26;
    const x=sin(a)+2*sin(2*a),y=cos(a)-2*cos(2*a);
    return [x*cos(.36)-y*sin(.36),x*sin(.36)+y*cos(.36),1.16*sin(3*a)];
  };
  const rings=[],faces=[],n=300,m=56;
  let xmin=8,xmax=-8,ymin=8,ymax=-8;
  for(let i=0;i<n;i++){
    const t=2*PI*i/n,p=path(t),q=path(t+.001);
    const tangent=unit(q.map((v,j)=>v-p[j]));
    const side=unit(cross(tangent,[0,0,1])),up=cross(tangent,side);
    const radius=[.71,.83,.62][mode]*(1+.09*sin(3*t));
    const ring=[];
    for(let j=0;j<m;j++){
      const a=2*PI*j/m;
      const normal=side.map((s,k)=>s*cos(a)+up[k]*sin(a));
      const [x,y,z]=p.map((v,k)=>v+radius*normal[k]);
      xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);
      ring.push({x,y,z,normal});
    }
    rings.push(ring);
  }
  for(let i=0;i<n;i++){
    const r=rings[i],s=rings[(i+1)%n];
    for(let j=0;j<m;j++){
      const k=(j+1)%m,points=[r[j],r[k],s[k],s[j]];
      const [x,y,z]=r[j].normal;
      if(z<-.12) continue;
      const depth=points.reduce((a,v)=>a+v.z,0)/4;
      const light=Math.max(0,Math.min(1,.23+.49*z-.23*x-.38*y+.09*depth));
      faces.push({points,depth,light,i});
    }
  }
  ctx.clearRect(0,0,size,size);
  ctx.save();
  const scale=size*.9/Math.max(xmax-xmin,ymax-ymin);
  ctx.translate(size/2,size/2);
  ctx.scale(scale,scale);
  ctx.translate(-(xmin+xmax)/2,-(ymin+ymax)/2);
  ctx.lineJoin='round';
  for(const {points,light,i} of faces.sort((a,b)=>a.depth-b.depth)){
    const L=17+67*light;
    ctx.beginPath();
    points.forEach(p=>ctx.lineTo(p.x,p.y));
    ctx.closePath();
    ctx.fillStyle=ctx.strokeStyle='hsl('+(250+10*light)+' 84% '+L+'%)';
    ctx.lineWidth=1.45/scale;
    ctx.fill();ctx.stroke();
    if(i%2===0){
      ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);ctx.lineTo(points[1].x,points[1].y);
      ctx.strokeStyle='rgba(29,12,83,.66)';ctx.lineWidth=1.85/scale;ctx.stroke();
    }
  }
  ctx.restore();
  $('#fig').textContent='Fig. 0'+(mode+1)+'  /  '+names[mode];
}
let mode=0;
draw(mode);
$('#shape').onclick=()=>draw(mode=(mode+1)%names.length);

if(typeof activity!=='undefined'){
  const date=new Date(activity.start+'T00:00:00Z');
  const format=()=>date.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const start=format();
  const total=activity.counts.reduce((a,b)=>a+b,0);
  $('#count').textContent=total+' contributions';
  const grid=$('#calendar');
  grid.style.gridTemplateColumns='repeat('+Math.ceil((date.getUTCDay()+activity.counts.length)/7)+',1fr)';
  activity.counts.forEach((value,i)=>{
    const cell=document.createElement('i');
    if(i===0)cell.style.gridRowStart=date.getUTCDay()+1;
    cell.title=format()+' · '+value+' contribution'+(value===1?'':'s');
    cell.className='l'+(value>=8?4:value>=4?3:value>=2?2:value);
    grid.append(cell);
    if(i<activity.counts.length-1)date.setUTCDate(date.getUTCDate()+1);
  });
  $('#range').textContent=start+' – '+format()+' · Snapshot';
  $('.scroll').scrollLeft=grid.scrollWidth;
}
