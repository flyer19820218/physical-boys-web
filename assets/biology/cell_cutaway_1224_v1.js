/* Shared 3D animal-cell cutaway, 2026-12-24.
 * The drawing code is copied unchanged from respiration_1019_v1.js, which registers its own lesson and
 * so cannot be loaded by another page. Only the wrapper is new.
 * window.CellCutaway = {drawCell(c,t,conv,active), drawMito(c,x,y,rot,scale,t,conv,active), CELL_C, MITO_LIST}
 */
(()=>{'use strict';
const D=window.LivingBook.D,TAU=Math.PI*2,mix=(a,b,u)=>a+(b-a)*u;
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
function line(c,pts,color,w=3){D.line(c,pts,color,w);}
function circle(c,x,y,r,fill,stroke,w=3){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function glow(c,x,y,r,color='#55e9ff',a=.55){c.save();const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(color,1));g.addColorStop(1,rgba(color,0));c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore();}
const CELL_C=[432,338],CELL_RX=196,CELL_RY=144;
const MITO_LIST=[
  [486,336,-0.11,0.108], // #0 target mitochondrion (boxed & zoomed)
  [540,310, 0.48,0.098],
  [572,354,-0.62,0.094],
  [524,378, 0.24,0.100],
  [576,296, 1.05,0.090],
  [430,294,-0.45,0.096],
  [440,382, 0.65,0.098],
  [398,228, 0.18,0.094],
  [520,236,-0.35,0.095],
  [276,296,-0.85,0.095],
  [292,382, 0.52,0.094],
  [354,434,-0.15,0.097],
  [494,436,-0.42,0.095],
  [556,410, 0.78,0.092],
  [264,338, 1.15,0.090],
  [424,208,-0.08,0.090]
];

// Organic closed contour of an animal cell (soft natural lobes, no rigid cell wall)
function animalCellPath(cx,cy,rx,ry,k=1){
  const p=new Path2D(),N=64;
  for(let i=0;i<=N;i++){
    const a=i/N*TAU;
    const wob=1+0.038*Math.sin(a*3+0.4)+0.024*Math.cos(a*5-0.7)+0.015*Math.sin(a*2+1.1);
    const x=cx+Math.cos(a)*rx*k*wob,y=cy+Math.sin(a)*ry*k*wob;
    i?p.lineTo(x,y):p.moveTo(x,y);
  }
  p.closePath();
  return p;
}

// Unified 3D cutaway mitochondrion used identically at ALL scales (whole-cell 0.1×, mini-map 0.03×, and zoomed 1.0×)
// so zooming in/out is 100% true synchronous geometric scaling with zero shape morphing!
function drawMito3D(c,mx,my,rot,scale,t,conv=0,active=true){
  c.save();
  c.translate(mx,my);
  c.rotate(rot);
  c.scale(scale,scale);
  const pulse=active?0.5+0.5*Math.sin(t*4.2):0;
  const energyBoost=active&&conv>0?conv:0;

  // Soft 3D drop shadow onto cytoplasm
  c.beginPath();
  c.ellipse(6,16,144,70,0,0,TAU);
  c.fillStyle='rgba(4,14,11,0.44)';
  c.fill();

  const beanPath=(sx,sy)=>{
    const p=new Path2D();
    p.moveTo(-142*sx, 4*sy);
    p.bezierCurveTo(-142*sx,-58*sy, -68*sx,-74*sy, 0,-66*sy);
    p.bezierCurveTo( 72*sx,-76*sy, 144*sx,-54*sy, 144*sx, 2*sy);
    p.bezierCurveTo( 144*sx, 62*sy,  70*sx, 78*sy, 0, 68*sy);
    p.bezierCurveTo(-70*sx, 78*sy,-142*sx, 64*sy,-142*sx, 4*sy);
    p.closePath();
    return p;
  };

  // 1) Outer membrane 3D body
  const outerP=beanPath(1,1);
  const outerGrad=c.createRadialGradient(-44,-34,12, 8,10,165);
  outerGrad.addColorStop(0,'#fb923c');
  outerGrad.addColorStop(0.32,'#c2410c');
  outerGrad.addColorStop(0.72,'#7c2d12');
  outerGrad.addColorStop(1,'#431407');
  c.fillStyle=outerGrad;
  c.fill(outerP);
  c.strokeStyle='#fdba74';
  c.lineWidth=3.6;
  c.stroke(outerP);

  // Double-membrane rim bevel
  const rimP=beanPath(0.93,0.88);
  const rimGrad=c.createLinearGradient(-130,-60,130,60);
  rimGrad.addColorStop(0,'#fed7aa');
  rimGrad.addColorStop(0.5,'#ea580c');
  rimGrad.addColorStop(1,'#7c2d12');
  c.fillStyle=rimGrad;
  c.fill(rimP);

  // 2) Inner cavity & luminous golden-amber Matrix
  const cavP=beanPath(0.87,0.79);
  c.save();
  c.clip(cavP);
  const matGrad=c.createRadialGradient(-10,-8,8, 0,6,130);
  matGrad.addColorStop(0, energyBoost>0?'#fef08a':'#fde047');
  matGrad.addColorStop(0.45,'#d97706');
  matGrad.addColorStop(0.85,'#78350f');
  matGrad.addColorStop(1,'#451a03');
  c.fillStyle=matGrad;
  c.fillRect(-150,-80,300,160);

  // 3) Sculpted 3D meandering cristae (folded inner membrane baffles)
  const cristaePath=new Path2D();
  cristaePath.moveTo(-116, 0);
  cristaePath.bezierCurveTo(-114,-36, -96,-44, -84,-42);
  cristaePath.bezierCurveTo(-76,-40, -78,-8, -68,-8);
  cristaePath.bezierCurveTo(-58,-8, -60,-46, -46,-46);
  cristaePath.bezierCurveTo(-34,-46, -38,-4, -26,-4);
  cristaePath.bezierCurveTo(-14,-4, -18,-48, -2,-48);
  cristaePath.bezierCurveTo( 12,-48,   8,-6,  20,-6);
  cristaePath.bezierCurveTo( 32,-6,  28,-46,  44,-46);
  cristaePath.bezierCurveTo( 58,-46,  54,-10, 66,-10);
  cristaePath.bezierCurveTo( 78,-10,  76,-40, 92,-38);
  cristaePath.bezierCurveTo(110,-36, 118,-18, 118, 0);
  cristaePath.bezierCurveTo(118, 22, 106, 40,  86, 40);
  cristaePath.bezierCurveTo( 72, 40,  76, 12,  64, 12);
  cristaePath.bezierCurveTo( 52, 12,  56, 46,  40, 46);
  cristaePath.bezierCurveTo( 26, 46,  30,  8,  18,  8);
  cristaePath.bezierCurveTo(  6,  8,  10, 48,  -6, 48);
  cristaePath.bezierCurveTo(-20, 48, -16, 10, -28, 10);
  cristaePath.bezierCurveTo(-40, 10, -36, 46, -52, 44);
  cristaePath.bezierCurveTo(-66, 42, -62, 12, -74, 12);
  cristaePath.bezierCurveTo(-86, 12, -84, 38,-100, 34);
  cristaePath.bezierCurveTo(-114,30,-118, 16,-116, 0);
  cristaePath.closePath();

  const innerMatGrad=c.createRadialGradient(0,-4,6, 0,6,115);
  innerMatGrad.addColorStop(0, `rgba(254,240,138,${0.58+0.25*energyBoost+0.08*pulse})`);
  innerMatGrad.addColorStop(0.55,'rgba(245,158,11,0.52)');
  innerMatGrad.addColorStop(1,'rgba(120,53,15,0.65)');
  c.fillStyle=innerMatGrad;
  c.fill(cristaePath);

  c.save();
  c.translate(2,4);
  c.strokeStyle='rgba(67,20,7,0.72)';
  c.lineWidth=8;
  c.lineJoin='round';
  c.stroke(cristaePath);
  c.restore();

  c.strokeStyle='#fb923c';
  c.lineWidth=6.5;
  c.lineJoin='round';
  c.stroke(cristaePath);

  c.save();
  c.translate(-0.8,-1.2);
  c.strokeStyle=`rgba(254,243,199,${0.82+0.18*energyBoost})`;
  c.lineWidth=2.3;
  c.stroke(cristaePath);
  c.restore();

  // 4) Circular mtDNA rings & pulsing ATP synthase granules
  const drawMtDNA=(dx,dy,r)=>{
    c.save();
    c.translate(dx,dy);
    c.strokeStyle='rgba(77,210,255,0.88)';
    c.lineWidth=1.8;
    c.beginPath();c.ellipse(0,0,r,r*0.72,0.3,0,TAU);c.stroke();
    c.strokeStyle='rgba(186,230,253,0.65)';
    c.lineWidth=1;
    c.beginPath();c.ellipse(1,-0.5,r*0.76,r*0.54,-0.2,0,TAU);c.stroke();
    c.restore();
  };
  drawMtDNA(-52, 2, 9);
  drawMtDNA( 46,-2, 8);

  const dots=[[-88,-16],[-48,-24],[-4,-26],[42,-24],[84,-16],[-72,22],[-26,24],[20,24],[66,22],[0,2]];
  dots.forEach(([px,py],i)=>{
    const a=0.55+0.4*Math.sin(t*4.5+i*0.9);
    c.fillStyle=`rgba(255,244,148,${active?a:0.35})`;
    c.beginPath();c.arc(px,py,active?2.4+0.8*energyBoost:2,0,TAU);c.fill();
  });

  c.strokeStyle='rgba(67,20,7,0.55)';
  c.lineWidth=5;
  c.stroke(cavP);
  c.restore(); // end cavP clip

  // Outer specular gloss highlight
  c.beginPath();
  c.moveTo(-112,-34);
  c.bezierCurveTo(-76,-60, -24,-64, 34,-58);
  c.strokeStyle='rgba(255,237,213,0.42)';
  c.lineWidth=4;
  c.lineCap='round';
  c.stroke();

  c.restore();
}

// Complete 3D Animal Cell cutaway — drawn with 100% identical geometry at 1× (whole cell), 9.26× (zoomed), and 0.30× (mini-map)!
function drawCompleteAnimalCell(c,t,conv,active){
  const [cx,cy]=CELL_C;

  // 1) Plasma membrane & translucent 3D gel cytoplasm
  const outerShell=animalCellPath(cx,cy,CELL_RX,CELL_RY,1);
  c.save();
  const cellGrad=c.createRadialGradient(cx-48,cy-46,24, cx,cy,225);
  cellGrad.addColorStop(0,'#2c705c');
  cellGrad.addColorStop(0.52,'#1b493c');
  cellGrad.addColorStop(0.86,'#113128');
  cellGrad.addColorStop(1,'#0b211b');
  c.fillStyle=cellGrad;
  c.fill(outerShell);
  c.strokeStyle='rgba(126,231,196,0.24)';c.lineWidth=9;c.stroke(outerShell);
  c.strokeStyle='#8ce8c8';c.lineWidth=3.2;c.stroke(outerShell);
  c.restore();

  c.save();
  c.clip(outerShell);

  // 2) Subtle cytoskeleton protein filaments in background cytosol
  c.strokeStyle='rgba(167,243,208,0.09)';c.lineWidth=1.4;c.lineCap='round';
  const fibers=[
    [[260,310],[350,270],[470,276],[590,320]],
    [[285,395],[395,415],[515,395],[605,355]],
    [[330,215],[415,295],[465,405],[520,460]],
    [[390,205],[455,280],[545,335],[612,380]]
  ];
  fibers.forEach(pts=>{
    c.beginPath();c.moveTo(...pts[0]);
    c.bezierCurveTo(...pts[1],...pts[2],...pts[3]);c.stroke();
  });

  // 3) Rough & Smooth Endoplasmic Reticulum (ER) wrapping around the nucleus [368,326]
  const nx=368,ny=326,nr=46;
  c.save();
  for(let k=0;k<4;k++){
    const rad=nr+9+k*8.5;
    const a0=0.22*Math.PI+k*0.06,a1=1.28*Math.PI-k*0.05;
    c.beginPath();
    for(let s=0;s<=28;s++){
      const u=s/28,a=mix(a0,a1,u),wob=Math.sin(u*Math.PI*5+k)*2.2;
      const px=nx+Math.cos(a)*(rad+wob),py=ny+Math.sin(a)*(rad+wob);
      s?c.lineTo(px,py):c.moveTo(px,py);
    }
    c.strokeStyle='rgba(12,74,110,0.85)';c.lineWidth=5.8;c.lineCap='round';c.stroke();
    c.strokeStyle=k%2?'#38bdf8':'#7dd3fc';c.lineWidth=2.8;c.stroke();
    c.fillStyle='#fef08a';
    for(let s=1;s<28;s+=3){
      const u=s/28,a=mix(a0,a1,u);
      const px=nx+Math.cos(a)*(rad+3.3),py=ny+Math.sin(a)*(rad+3.3);
      c.beginPath();c.arc(px,py,1.2,0,TAU);c.fill();
    }
  }
  const ser=[
    [[312,366],[296,374],[292,388],[304,396]],
    [[302,380],[284,382],[278,370]],
    [[322,382],[314,402],[326,412]]
  ];
  ser.forEach(pts=>{
    line(c,pts,'rgba(14,116,144,0.85)',5.2);
    line(c,pts,'#67e8f9',2.4);
  });
  c.restore();

  // 4) 3D Cutaway Cell Nucleus, Nuclear Pores, Chromatin & Nucleolus
  c.save();
  circle(c,nx+4,ny+6,nr+2,'rgba(5,15,12,0.45)');
  const nucGrad=c.createRadialGradient(nx-14,ny-16,6, nx,ny,nr+2);
  nucGrad.addColorStop(0,'#a78bfa');
  nucGrad.addColorStop(0.52,'#5b4396');
  nucGrad.addColorStop(1,'#2a1c52');
  circle(c,nx,ny,nr,nucGrad);
  c.strokeStyle='rgba(233,213,255,0.22)';c.lineWidth=1.5;
  for(let i=0;i<6;i++){
    c.beginPath();
    c.arc(nx+Math.cos(i*1.1)*10,ny+Math.sin(i*1.3)*10,14+(i%3)*5,i,i+2.3);
    c.stroke();
  }
  const pores=10;
  for(let i=0;i<pores;i++){
    const a0=i/pores*TAU+0.07,a1=(i+1)/pores*TAU-0.07;
    c.beginPath();c.arc(nx,ny,nr,a0,a1);
    c.strokeStyle='#ddd6fe';c.lineWidth=3.2;c.stroke();
    const ap=(i/pores)*TAU;
    circle(c,nx+Math.cos(ap)*nr,ny+Math.sin(ap)*nr,2.1,'#1e1b4b','#c4b5fd',1);
  }
  const nlGrad=c.createRadialGradient(nx-12,ny-10,2, nx-9,ny-7,14);
  nlGrad.addColorStop(0,'#f3e8ff');
  nlGrad.addColorStop(0.55,'#7e22ce');
  nlGrad.addColorStop(1,'#3b0764');
  circle(c,nx-9,ny-7,13.5,nlGrad);
  c.restore();

  // 5) Golgi Apparatus + budding vesicles at [466, 248]
  c.save();
  c.translate(466,248);
  c.rotate(-0.36);
  for(let k=0;k<5;k++){
    const yy=-15+k*7.5,w=20+k*2.8,bend=-8-k*1.5;
    c.beginPath();
    c.moveTo(-w,yy);
    c.quadraticCurveTo(0,yy+bend,w,yy);
    c.strokeStyle='rgba(15,118,110,0.85)';c.lineWidth=5.4;c.lineCap='round';c.stroke();
    c.strokeStyle=k%2?'#5eead4':'#99f6e4';c.lineWidth=2.6;c.stroke();
    circle(c,-w,yy,3.2,'#5eead4','#0f766e',1);
    circle(c, w,yy,3.2,'#5eead4','#0f766e',1);
  }
  [[-26,10,3.2],[28,8,3.6],[18,22,4.2],[-14,24,3.5],[34,-6,3.0]].forEach(([vx,vy,vr])=>{
    circle(c,vx,vy,vr,'#99f6e4','#0f766e',1.2);
  });
  c.restore();

  // 6) Centrosome (perpendicular pair of 3D centriole barrels + aster) at [312, 256]
  c.save();
  c.translate(312,256);
  glow(c,0,0,22,'#fde047',0.26);
  for(let i=0;i<12;i++){
    const a=i/12*TAU;
    line(c,[[Math.cos(a)*5,Math.sin(a)*5],[Math.cos(a)*17,Math.sin(a)*17]],'rgba(254,240,138,0.32)',1.2);
  }
  c.save();c.rotate(0.28);
  D.round(c,-9,-3.5,14,7,2.5,'#eab308','#fef08a');
  line(c,[[-7,-1],[3,-1]],'#713f12',1);line(c,[[-7,1.5],[3,1.5]],'#713f12',1);
  c.restore();
  c.save();c.rotate(0.28+Math.PI/2);
  D.round(c,-2,-8,13,6.8,2.5,'#facc15','#fef9c3');
  circle(c,10,-4.6,2.8,'#713f12','#fef08a',1.2);
  c.restore();
  c.restore();

  // 7) Small Vacuoles / Vesicles & Lysosomes
  const drawSmallVacuole=(vx,vy,vr)=>{
    const g=c.createRadialGradient(vx-vr*.35,vy-vr*.35,1,vx,vy,vr);
    g.addColorStop(0,'rgba(224,242,254,0.85)');
    g.addColorStop(0.55,'rgba(56,189,248,0.45)');
    g.addColorStop(1,'rgba(3,105,161,0.65)');
    circle(c,vx,vy,vr,g,'#bae6fd',1.5);
  };
  drawSmallVacuole(412,436,9.5);
  drawSmallVacuole(542,272,7.2);
  drawSmallVacuole(282,344,6.8);

  const drawLysosome=(lx,ly,lr)=>{
    const g=c.createRadialGradient(lx-lr*.32,ly-lr*.32,1,lx,ly,lr);
    g.addColorStop(0,'#fbcfe8');
    g.addColorStop(0.55,'#db2777');
    g.addColorStop(1,'#831843');
    circle(c,lx,ly,lr,g,'#f9a8d4',1.4);
    circle(c,lx-2,ly+1,1.3,'#fdf2f8');circle(c,lx+2.2,ly-1.5,1.2,'#fdf2f8');
  };
  drawLysosome(454,420,8.8);
  drawLysosome(514,402,7.4);
  drawLysosome(348,226,7.0);

  // 8) Scattered free ribosomes in cytosol (true micro-scale r=0.8px so at 9.26× zoom they stay tiny ~7px ribosomes!)
  c.fillStyle='rgba(254,243,199,0.52)';
  const [tx0,ty0]=MITO_LIST[0];
  for(let i=0;i<28;i++){
    const a=i*2.399,rr=48+(i*19)%126;
    const rx=cx+Math.cos(a)*rr*0.95,ry=cy+Math.sin(a)*rr*0.72;
    if(Math.hypot(rx-nx,ry-ny)>nr+10 && Math.hypot(rx-tx0,ry-ty0)>22){
      c.beginPath();c.arc(rx,ry,0.85,0,TAU);c.fill();
    }
  }

  // 9) ALL 16 mitochondria drawn with the EXACT SAME 3D cutaway drawMito3D function!
  for(let i=MITO_LIST.length-1;i>=0;i--){
    const [mx,my,rot,sc]=MITO_LIST[i];
    drawMito3D(c,mx,my,rot,sc,t,i===0?conv:0,active);
  }
  c.restore();
}
window.CellCutaway={drawCell:drawCompleteAnimalCell,drawMito:drawMito3D,CELL_C,MITO_LIST};
})();
