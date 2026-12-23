// Shared painting helpers: shaded cells, tubes, leaves. All art is original, drawn in code.
const TAU=Math.PI*2;
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let r=Math.imul(s^s>>>15,1|s);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296;};
let R=rng(7);
const mix=(a,b,u)=>a+(b-a)*u;
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];};
const tint=(a,b,u)=>{const p=hex(a),q=hex(b);u=Math.max(0,Math.min(1,u));return '#'+p.map((v,i)=>Math.round(mix(v,q[i],u)).toString(16).padStart(2,'0')).join('');};
const rgba=(h,a)=>`rgba(${hex(h)},${a})`;
function sheet(w,h,bg){const e=document.createElement('canvas');e.width=w;e.height=h;const c=e.getContext('2d');c.lineCap=c.lineJoin='round';if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h);}return c;}
function smooth(pts){const p=new Path2D(),n=pts.length;p.moveTo(...pts[0]);for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],d=pts[(i+1)%n],e=pts[(i+2)%n];p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}p.closePath();return p;}
function path(d){return new Path2D(d);}
function blob(x,y,rx,ry,j=.1,n=9,rot=0){const out=[],c=Math.cos(rot),s=Math.sin(rot);for(let i=0;i<n;i++){const a=i/n*TAU,k=1+(R()-.5)*2*j,u=Math.cos(a)*rx*k,v=Math.sin(a)*ry*k;out.push([x+u*c-v*s,y+u*s+v*c]);}return out;}
function lin(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>g.addColorStop(Array.isArray(s)?s[0]:i/(stops.length-1),Array.isArray(s)?s[1]:s));return g;}
function rad(c,x,y,r0,x1,y1,r1,stops){const g=c.createRadialGradient(x,y,r0,x1,y1,r1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;}
function fill(c,p,f){c.fillStyle=f;c.fill(p);}
function line(c,p,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke(p);}
function shadow(c,p,col,blur,dy,f){c.save();c.shadowColor=col;c.shadowBlur=blur;c.shadowOffsetY=dy;c.fillStyle=f;c.fill(p);c.restore();}
function clip(c,p,fn){c.save();c.clip(p);fn();c.restore();}
// A plump cell: lit from upper-left, inner shade, wall with thickness.
function cell(c,x,y,rx,ry,{light,mid,dark,wall,rim,w=2,j=.09,n=9,rot=0,gloss=.35}){
  const p=smooth(blob(x,y,rx,ry,j,n,rot)),r=Math.max(rx,ry);
  fill(c,p,rad(c,x-rx*.3,y-ry*.35,r*.08,x,y,r*1.15,[light,mid,dark]));
  line(c,p,wall,w);
  if(rim){c.save();c.translate(x,y);c.scale(Math.max(0,1-w/rx),Math.max(0,1-w/ry));c.translate(-x,-y);line(c,p,rim,w*.45);c.restore();}
  if(gloss){c.fillStyle=`rgba(255,255,245,${gloss})`;c.beginPath();c.ellipse(x-rx*.28,y-ry*.42,rx*.26,ry*.13,-.4,0,TAU);c.fill();}
  return p;
}
// Hollow pipe seen end-on: thick wall around a deep lumen.
function lumen(c,x,y,rx,ry,{wall,rim,deep,floor,w}){
  const o=smooth(blob(x,y,rx,ry,.06,10));fill(c,o,rad(c,x-rx*.4,y-ry*.5,1,x,y,rx*1.2,[rim,wall,tint(wall,'#000000',.25)]));
  const i=smooth(blob(x,y,Math.max(1,rx-w),Math.max(1,ry-w),.05,10));fill(c,i,rad(c,x+rx*.2,y+ry*.3,0,x,y,Math.max(rx,ry),[floor,deep,tint(deep,'#000000',.3)]));
  line(c,i,rgba(rim,.8),Math.max(.8,w*.22));line(c,o,tint(wall,'#000000',.4),Math.max(.7,w*.18));
}
// Scatter non-overlapping cells over a region (test), largest first.
function pack(test,box,rMin,rMax,gap,tries,have=[]){const out=have.slice();for(let i=0;i<tries;i++){const k=i/tries,r=mix(rMax,rMin,Math.min(1,k*1.5)),x=mix(box[0],box[2],R()),y=mix(box[1],box[3],R());if(!test(x,y,r))continue;if(out.every(q=>Math.hypot(q[0]-x,q[1]-y)>q[2]+r+gap))out.push([x,y,r]);}return out.slice(have.length);}
// Watertight tissue: relaxed Voronoi polygons inside a region.
function tissue(points,box){return points.map(([x,y,r])=>{let poly=[[x-r*3,y-r*3],[x+r*3,y-r*3],[x+r*3,y+r*3],[x-r*3,y+r*3]];for(const [a,b,s] of points){const dx=a-x,dy=b-y,d=Math.hypot(dx,dy);if(!d||d>(r+s)*3)continue;const t=r/(r+s),mx=x+dx*t,my=y+dy*t,out=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],fp=(p[0]-mx)*dx+(p[1]-my)*dy,fq=(q[0]-mx)*dx+(q[1]-my)*dy;if(fp<=0)out.push(p);if(fp*fq<0){const u=fp/(fp-fq);out.push([p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u]);}}poly=out;if(!poly.length)break;}return{x,y,r,poly};});}
// Even jittered hex grid = tidy parenchyma honeycomb.
function honey(box,s,test,j=.22){const out=[];let row=0;for(let y=box[1];y<box[3];y+=s*.866,row++)for(let x=box[0]+(row%2)*s/2;x<box[2];x+=s){const px=x+(R()-.5)*s*j*2,py=y+(R()-.5)*s*j*2;if(test(px,py))out.push([px,py,s*.55]);}return out;}
function rounded(poly,k=.3){const p=new Path2D(),n=poly.length;if(n<3)return p;for(let i=0;i<n;i++){const a=poly[(i+n-1)%n],b=poly[i],d=poly[(i+1)%n],p0=[mix(b[0],a[0],k),mix(b[1],a[1],k)],p1=[mix(b[0],d[0],k),mix(b[1],d[1],k)];i?p.lineTo(...p0):p.moveTo(...p0);p.quadraticCurveTo(b[0],b[1],p1[0],p1[1]);}p.closePath();return p;}
function mosaic(c,pts,box,style,wallW=2){for(const q of tissue(pts,box)){const s=style(q);if(!s)continue;const p=rounded(q.poly,.32);fill(c,p,rad(c,q.x-q.r*.3,q.y-q.r*.35,q.r*.05,q.x,q.y,q.r*1.3,[s.light,s.mid,s.dark]));line(c,p,s.wall,s.w||wallW);}}
function grain(c,x,y,w,h,n,cols,r){for(let i=0;i<n;i++){c.fillStyle=cols[i%cols.length];c.beginPath();c.arc(x+R()*w,y+R()*h,r*(.4+R()),0,TAU);c.fill();}}
// Catmull-Rom open curve sampled to points.
function spline(pts,n=24){const out=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],d=pts[i+1],e=pts[Math.min(pts.length-1,i+2)];for(let k=0;k<n;k++){const u=k/n,u2=u*u,u3=u2*u;out.push([0,1].map(m=>.5*(2*b[m]+(d[m]-a[m])*u+(2*a[m]-5*b[m]+4*d[m]-e[m])*u2+(3*b[m]-a[m]-3*d[m]+e[m])*u3)));}}out.push(pts[pts.length-1]);return out;}
function ribbon(s,w0,w1,off=0,k=1){const A=[],B=[],n=s.length;s.forEach((q,i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(n-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,w=mix(w0,w1,i/(n-1))/2,ox=q[0]+nx*off*w,oy=q[1]+ny*off*w;A.push([ox+nx*w*k,oy+ny*w*k]);B.push([ox-nx*w*k,oy-ny*w*k]);});const p=new Path2D();p.moveTo(...A[0]);A.forEach(q=>p.lineTo(...q));B.reverse().forEach(q=>p.lineTo(...q));p.closePath();return p;}
// Round stalk/root: several passes from dark edge to a highlight.
function tube(c,pts,w0,w1,dark,mid,light,caps=true){const s=spline(pts);const put=(col,off,k)=>{fill(c,ribbon(s,w0,w1,off,k),col);if(caps){const e=s[s.length-1];c.beginPath();c.arc(e[0],e[1],w1*k/2,0,TAU);c.fill();}};
  put(dark,0,1.08);for(let i=0;i<=8;i++){const u=i/8;put(u<.6?tint(dark,mid,u/.6):tint(mid,light,(u-.6)/.4),-.38*u,1-.86*u);}}
