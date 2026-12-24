/* Physical-Boys · Biosphere cinema, hand-coded edition, 2026-12-24.
 * One continuous pull-back in four shots: a drawn Paramecium caudatum → a photographed mallard →
 * a true-to-scale section (+10 km … −10.9 km) with its inhabitants → the whole Earth beside an apple.
 *   sceneAt()    pure function of time: camera, alphas, probe sweep
 *   paramecium   adapted from asexual_art_1224_v1.js (same teacher-approved style), turned, enlarged and labelled
 *   section      relief computed once per pixel into an off-screen canvas; animals are drawn live on top
 *   globe        WebGL sphere (software fallback) with NASA Blue Marble, sea brightened, halo = lighting only
 * Heights are always to scale (28.6 px per km); animal size and horizontal distance are not.
 * Does not auto-mount: call BiosphereCinema.mount(). The 1011 edition is kept untouched as a backup. No dependencies.
 */
(function (root) {
  'use strict';
  const WIDTH=1280,HEIGHT=720,DURATION=20,EARTH_KM=6371,TAU=Math.PI*2;
  const APPLE_DIAMETER_MM=100,LIVING_LAYER_KM=20,APPLE_LAYER_MM=LIVING_LAYER_KM/(2*EARTH_KM)*APPLE_DIAMETER_MM;
  const scriptURL=root.document?.currentScript?.src||'',sessions=new WeakMap();
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,mod=(n,d=1)=>((n%d)+d)%d;
  const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);},sm=u=>smooth(0,1,u);
  const radians=d=>d*Math.PI/180;
  const rng=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let r=Math.imul(seed^seed>>>15,1|seed);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296;};
  // ── The section's ruler: y of an altitude in km ──
  const SEA=362,PX_KM=28.6,yOf=km=>SEA-km*PX_KM,PROBE_MIN=-10.9,PROBE_MAX=10;
  const TAIWAN={lon:121,lat:23.5},R0=EARTH_KM*PX_KM,R1=262,EARTH_X=300,EARTH_Y=374,APPLE_X=980;
  const SHOTS=[
    {at:0,zh:'水中的小生命',en:'Microscopic life',title:['草履蟲：小到肉眼難以分辨','Paramecium: life beyond the unaided eye'],
      text:['這是依尾草履蟲（Paramecium caudatum）構造手繪的示意圖。牠只有一個細胞，長約 0.2～0.3 毫米，肉眼難以分辨，要用顯微鏡觀察。全身的纖毛像波浪般擺動，推著牠前進。','A hand-drawn model based on the structure of Paramecium caudatum. It is a single cell about 0.2–0.3 mm long: hard to make out by eye, so we use a microscope. Its cilia beat in waves and push it forward.'],
      tag:['手繪示意 · 草履蟲','Hand-drawn · Paramecium'],scale:['顯微尺度','Microscopic scale']},
    {at:4.2,zh:'眼前的生物',en:'Life around us',title:['一隻鴨，和牠生活的水域','A duck and the water it lives in'],
      text:['這是綠頭鴨的雌鳥（Anas platyrhynchos），拍攝於 Cedar Mill 濕地。同樣是生命，草履蟲與鴨卻有截然不同的大小；牠們都離不開周遭的環境。','A female mallard (Anas platyrhynchos), photographed at Cedar Mill Wetlands. A paramecium and a duck are very different in size, yet both depend on their surroundings.'],
      tag:['實拍 · 綠頭鴨與濕地','Photograph · Mallard and wetland'],scale:['肉眼觀察尺度','Everyday scale']},
    {at:8,zh:'薄薄的生物圈',en:'The living layer',title:['向上約 10 公里，向下約 10 公里','About 10 km above, about 10 km below'],
      text:['以海平面為 0，這裡用上、下各約 10 公里比較生物圈的尺度。高度位置按真實比例；生物圖示放大，水平距離不按比例。這不是生命分布的硬邊界，也不表示每個深度都有同樣多的生物。','Sea level is zero. We use about 10 km above and below it to compare the scale of the biosphere. Heights are to scale; animals are enlarged and horizontal distances are not to scale. These are not hard limits of life, nor is life equally abundant at every depth.'],
      tag:['剖面示意 · 生物圖示放大','Section · Animals enlarged'],scale:['上下合計約 20 km','About 20 km from top to bottom']},
    {at:18.4,zh:'我們的地球',en:'Our whole Earth',title:['生命住在「蘋果皮」般的薄層','Life lives in an apple-peel-thin layer'],
      text:['如果地球縮成直徑 10 公分、蘋果般大小，上下合計約 20 公里的範圍就只有約 0.16 毫米厚。相對整顆地球，生物圈就像薄薄的蘋果皮！蘋果是比例比喻，不代表真正果皮固定有這個厚度。地球綠色薄層按真實比例，細到幾乎看不見；藍色光暈只是光影。','If Earth were apple-sized, 10 cm across, the roughly 20 km layer would be only about 0.16 mm thick. Compared with the whole planet, the biosphere is like a thin apple peel! This is a scale analogy, not a measurement of actual apple skin. Earth\'s green layer is drawn to scale, so thin it almost vanishes; the blue glow is only lighting.'],
      tag:['衛星合成紋理 · 立體地球','Satellite mosaic · 3D Earth'],scale:['地球直徑約 12,742 km','Earth diameter ≈ 12,742 km']}
  ];
  function sceneAt(time,yaw=0,pitch=0){
    const t=clamp(Number(time)||0,0,DURATION);
    const microOut=smooth(2.7,4.1,t),habitatOut=smooth(5.9,7.7,t),retreat=smooth(14,17.6,t);
    const radius=Math.exp(mix(Math.log(R0),Math.log(R1),retreat)),scale=radius/R0,ease=smooth(.35,1,retreat);
    const surfaceY=mix(SEA,EARTH_Y-R1,ease),center={x:mix(WIDTH/2,EARTH_X,ease),y:surfaceY+radius};
    const half=10/EARTH_KM*radius;
    return {time:t,microOut,habitatOut,retreat,radius,scale,center,surfaceY,outer:radius+half,inner:radius-half,bandPx:half*2,
      sectionAlpha:t<5.9?0:1-smooth(.12,.5,retreat),labels:smooth(7.3,7.95,t)*(1-smooth(13.9,14.3,t)),
      sweep:mix(PROBE_MAX,PROBE_MIN,clamp((t-8.5)/5)),appleAlpha:smooth(17,18.2,t),marker:smooth(16.9,17.6,t),
      longitude:radians(TAIWAN.lon-62*(1-retreat))+yaw,latitude:radians(TAIWAN.lat+14*(1-retreat))+pitch,
      shot:t<3.5?0:t<6.9?1:t<15.2?2:3};
  }
  const VERTEX=`attribute vec2 position;varying vec2 pixelUV;void main(){pixelUV=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
  const FRAGMENT=`precision highp float;
    varying vec2 pixelUV;uniform sampler2D earthMap;uniform vec2 size;uniform vec2 center;uniform float radius;uniform vec2 orientation;uniform float px;
    vec3 look(vec2 q){float rr=min(dot(q,q),1.);vec3 n=vec3(q.x,-q.y,sqrt(1.-rr));
      float ca=cos(orientation.y),sa=sin(orientation.y);vec3 v=vec3(n.x,n.y*ca+n.z*sa,n.z*ca-n.y*sa);
      vec2 uv=vec2(fract(.5+(atan(v.x,v.z)+orientation.x)/6.28318530718),.5-asin(clamp(v.y,-1.,1.))/3.14159265359);
      return texture2D(earthMap,uv).rgb;}
    void main(){
      vec2 p=vec2(pixelUV.x*size.x,(1.-pixelUV.y)*size.y),r=p-center;float d=length(r)-radius;
      // The halo is scattered light, never the thickness of the living layer.
      float reach=clamp(radius*.0066,26.,700.);
      float halo=.62*exp(-max(d,0.)/(reach*.34))+.30*exp(-max(d,0.)/reach);
      vec4 sky=vec4(mix(vec3(.55,.86,1.),vec3(.16,.46,.86),clamp(d/reach,0.,1.)),halo);
      vec2 q=r/radius;float e=.27*px/radius;
      vec3 c=.25*(look(q+vec2(e,e*.4))+look(q+vec2(-e*.4,e))+look(q+vec2(-e,-e*.4))+look(q+vec2(e*.4,-e)));
      float nz=sqrt(max(0.,-d*(2.*radius+d)))/radius;vec3 n=vec3(q.x,-q.y,nz);
      // Blue Marble stores the open sea almost black: brighten sea and land so the class can read them.
      float sea=1.-smoothstep(.035,.13,max(c.r,c.g));
      vec3 land=pow(c,vec3(.74))*1.24;
      vec3 water=mix(vec3(.022,.135,.30),vec3(.05,.30,.52),pow(nz,1.5))+c*1.4;
      vec3 light=normalize(vec3(-.42,.40,.82));float day=max(0.,dot(n,light));
      vec3 h=normalize(light+vec3(0.,0.,1.));float spec=pow(max(0.,dot(n,h)),42.)*sea;
      c=mix(land,water,sea)*(.46+.70*pow(day,.8))+vec3(.75,.88,1.)*spec*.20;
      float rim=pow(1.-nz,2.6);c=mix(c,vec3(.36,.70,.96),rim*(.35+.45*day));
      c=mix(c,vec3(.33,.64,.86),smoothstep(9000.,60000.,radius)*.72*(1.-nz));   // low over the horizon the air hides the ground
      float inside=clamp(.5-d/px,0.,1.);
      vec4 o=vec4(mix(sky.rgb,c,inside),mix(sky.a,1.,inside));
      // +/-10 km, exact: under one pixel wide at the end of the film.
      float w=radius*20./6371.,band=clamp((w*.5+px*.5-abs(d))/px,0.,1.)*min(1.,w/px);
      float show=(1.-smoothstep(4000.,20000.,radius))*.85;
      o=mix(o,vec4(.36,1.,.62,1.),band*show);
      gl_FragColor=o;}`;

  function createWebGL(canvas,image){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true});
    if(!gl)throw new Error('WebGL unavailable');
    const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;};
    const program=gl.createProgram(),vs=compile(gl.VERTEX_SHADER,VERTEX),fs=compile(gl.FRAGMENT_SHADER,FRAGMENT);
    gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
    if(gl.getError()!==gl.NO_ERROR)throw new Error('Earth texture could not be uploaded');
    const u={};for(const k of ['size','center','radius','orientation','px','earthMap'])u[k]=gl.getUniformLocation(program,k);
    gl.uniform1i(u.earthMap,0);
    return {canvas,render(s){
      gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(u.size,WIDTH,HEIGHT);gl.uniform2f(u.center,s.center.x,s.center.y);
      gl.uniform1f(u.radius,s.radius);gl.uniform2f(u.orientation,s.longitude,s.latitude);gl.uniform1f(u.px,WIDTH/canvas.width);
      gl.drawArrays(gl.TRIANGLES,0,6);if(gl.isContextLost())throw new Error('WebGL context lost');
    },destroy(){gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);}};
  }
  // The shader's sphere, colour and halo again on the CPU, for machines without WebGL.
  function softwareGlobe(canvas,image,factory){
    const map=factory(2048,1024),mc=map.getContext('2d');mc.drawImage(image,0,0,2048,1024);
    const pix=mc.getImageData(0,0,2048,1024).data,ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,out=ctx.createImageData(w,h),px=WIDTH/w;
    const L=Math.hypot(.42,.40,.82),lx=-.42/L,ly=.40/L,lz=.82/L,H=Math.hypot(lx,ly,lz+1);
    return {canvas,render(s){
      const D=out.data,R=s.radius,ca=Math.cos(s.latitude),sa=Math.sin(s.latitude),reach=clamp(R*.0066,26,700);
      const bw=R*20/6371,show=(1-smooth(4000,20000,R))*.85;
      for(let py=0,at=0;py<h;py++)for(let x=0;x<w;x++,at+=4){
        const rx=(x+.5)*px-s.center.x,ry=(py+.5)*px-s.center.y,d=Math.hypot(rx,ry)-R,inside=clamp(.5-d/px),f=clamp(d/reach),dd=Math.max(d,0);
        const halo=.62*Math.exp(-dd/(reach*.34))+.30*Math.exp(-dd/reach);let r=mix(.55,.16,f),g=mix(.86,.46,f),b=mix(1,.86,f),a=halo;
        if(inside>0){
          const nx=rx/R,ny=-ry/R,nz=Math.sqrt(Math.max(0,-d*(2*R+d)))/R,vy=ny*ca+nz*sa,vz=nz*ca-ny*sa;
          const U=mod(.5+(Math.atan2(nx,vz)+s.longitude)/TAU)*2048,V=(.5-Math.asin(clamp(vy,-1,1))/Math.PI)*1024,i=((clamp(V|0,0,1023)*2048)+((U|0)&2047))*4;
          const c=[pix[i]/255,pix[i+1]/255,pix[i+2]/255],sea=1-smooth(.035,.13,Math.max(c[0],c[1])),day=Math.max(0,nx*lx+ny*ly+nz*lz);
          const spec=Math.pow(Math.max(0,(nx*lx+ny*ly+nz*(lz+1))/H),42)*sea*.2,rim=Math.pow(1-nz,2.6)*(.35+.45*day),lit=.46+.70*Math.pow(day,.8),k=Math.pow(nz,1.5);
          const q=j=>{const wa=mix([.022,.135,.30][j],[.05,.30,.52][j],k)+c[j]*1.4,v=mix(Math.pow(c[j],.74)*1.24,wa,sea)*lit+[.75,.88,1][j]*spec;return mix(v,[.36,.70,.96][j],rim);};
          r=mix(r,q(0),inside);g=mix(g,q(1),inside);b=mix(b,q(2),inside);a=mix(a,1,inside);
        }
        const band=clamp((bw*.5+px*.5-Math.abs(d))/px)*Math.min(1,bw/px)*show;
        D[at]=mix(r,.36,band)*255;D[at+1]=mix(g,1,band)*255;D[at+2]=mix(b,.62,band)*255;D[at+3]=mix(a,1,band)*255;
      }
      ctx.putImageData(out,0,0);
    },destroy(){}};
  }
  // Where a place on Earth appears on the drawn globe (z > 0: on the near side).
  function project(s,lon,lat){
    const a=radians(lon)-s.longitude,b=radians(lat),x=Math.cos(b)*Math.sin(a),y=Math.sin(b),z=Math.cos(b)*Math.cos(a),ca=Math.cos(s.latitude),sa=Math.sin(s.latitude);
    return {x:s.center.x+x*s.radius,y:s.center.y-(y*ca-z*sa)*s.radius,z:z*ca+y*sa};
  }

  // ── Small drawing helpers ─────────────────────────────────────────────────
  const FONT='"Noto Sans TC","PingFang TC",sans-serif',C={ink:'#0d2230',white:'#f6f3ea',yellow:'#ffe066',cyan:'#7fe3ff',soft:'#c8dcd8',green:'#7dffb0'};
  const disc=(c,x,y,rx,ry=rx,rot=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,TAU);};
  const fill=(c,col)=>{c.fillStyle=col;c.fill();},line=(c,pts,col,w)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=col;c.lineWidth=w;c.stroke();};
  function lin(c,x0,y0,x1,y1,...stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/(stops.length-1),s));return g;}
  function rad(c,x,y,r,...stops){const g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/(stops.length-1),s));return g;}
  function glow(c,x,y,r,rgb,a){c.fillStyle=rad(c,x,y,r,`rgba(${rgb},${a})`,`rgba(${rgb},${a*.35})`,`rgba(${rgb},0)`);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
  function ball(c,x,y,rx,ry,light,midc,dark){if(rx<=.2)return;c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(-rx*.36,-rx*.42,rx*.04,0,0,rx*1.04);g.addColorStop(0,light);g.addColorStop(.42,midc);g.addColorStop(1,dark);c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,TAU);c.fill();c.restore();}
  // a smooth closed or open curve through points
  function curve(c,pts,close=true){const n=pts.length,P=i=>close?pts[mod(i,n)]:pts[clamp(i,0,n-1)];c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=0;i<(close?n:n-1);i++){const a=P(i-1),b=P(i),d=P(i+1),e=P(i+2);c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}if(close)c.closePath();}
  const font=(c,size,w=700)=>{c.font=`${w} ${size}px ${FONT}`;};
  function text(c,s,x,y,size,col,align='left',w=700,halo=true){font(c,size,w);c.textAlign=align;c.textBaseline='middle';if(halo){c.lineJoin='round';c.strokeStyle='rgba(9,26,38,.82)';c.lineWidth=size*.2;c.strokeText(s,x,y);}c.fillStyle=col;c.fillText(s,x,y);}
  function wrap(c,s,w){const out=[];let row='';for(const tk of s.match(/[A-Za-z0-9.,'’\-–−+%()]+\s?|./gu)||[]){if(row&&c.measureText((row+tk).trimEnd()).width>w&&!/^[，。、；：）？！]/.test(tk)){out.push(row.trimEnd());row=tk.trimStart();}else row+=tk;}if(row)out.push(row.trimEnd());return out;}

  // ── Shot 1 · Paramecium caudatum ──────────────────────────────────────────
  // s runs -1 (front, blunt) … 1 (rear, pointed); v -1 (back) … 1 (mouth side). Adapted from AsexualArt.paramecium.
  const slipT=s=>(s<0?Math.pow(1-Math.pow(-s,3),.48):Math.pow(1-Math.pow(s,1.7),.74))*(1+(s<0?.06:.22)*s*(1-s*s)),slipB=s=>slipT(s)*(1-.17*Math.exp(-(((s+.36)/.26)**2)));
  const GRAN=(()=>{const r=rng(41);return Array.from({length:560},()=>[r()*2-1,r()*2-1,.4+r()*r()*1.4,r()]);})();
  const FOOD=[['#ffe1a0','#c98a35','#6b3d10'],['#d8ef9c','#7ea33a','#36520f'],['#ffd2a0','#b5702e','#5a2c0c']];
  function cell(cx,cy,a,b,rot,flex){return{cx,cy,a,b,at:(s,v)=>{const x=a*s,y=(v<0?v*b*slipT(s):v*b*slipB(s))+flex*b*s*s,q=Math.cos(rot),w=Math.sin(rot);return[cx+x*q-y*w,cy+x*w+y*q];}};}
  function ringOf(B,step){const S=[];for(let i=0;i<=60;i++)S.push(-Math.cos(i/60*Math.PI));const pts=S.map(s=>B.at(s,-1)).concat(S.slice(1,-1).reverse().map(s=>B.at(s,1))),out=[];let left=0;
    for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);while(left<L){const u=left/L;out.push([mix(p[0],q[0],u),mix(p[1],q[1],u),(q[1]-p[1])/L,-(q[0]-p[0])/L]);left+=step;}left-=L;}return out;}
  function edgeCilia(c,ring,B,t,len,col,w,ph){c.beginPath();ring.forEach(([x,y,nx,ny],i)=>{const beat=Math.sin(t*9-i*.23+ph),k=.40+beat*.42,back=clamp((x-B.cx)/B.a),tail=smooth(.86,1,back),L=len*(1+.10*Math.sin(i*2.7))*(1+1.15*tail),tx=-ny,ty=nx,sg=tx>0?1:-1,q=k*(1-.75*tail);
      const dx=nx*Math.cos(q)+tx*sg*Math.sin(q),dy=ny*Math.cos(q)+ty*sg*Math.sin(q),e=q*1.6,ex=nx*Math.cos(e)+tx*sg*Math.sin(e),ey=ny*Math.cos(e)+ty*sg*Math.sin(e);
      c.moveTo(x,y);c.quadraticCurveTo(x+dx*L*.55,y+dy*L*.55,x+dx*L*.5+ex*L*.55,y+dy*L*.5+ey*L*.55);});c.strokeStyle=col;c.lineWidth=w;c.stroke();}
  function contractile(c,[x,y],size,ph){const p=mod(ph),full=p<.74?sm(p/.74):1-sm((p-.74)/.10),r=(1.6+9.4*full)*size,canal=p<.74?mix(1,.42,p/.74):p<.84?.35:mix(.4,1,(p-.84)/.16);
    c.save();c.translate(x,y);for(let i=0;i<8;i++){c.save();c.rotate(i/8*TAU+.35+.12*Math.sin(i*5));const r0=r+.5,L=(15+3*Math.sin(i*3.1))*size,w=3.5*canal*size;c.beginPath();c.moveTo(r0,0);c.bezierCurveTo(r0+L*.18,-w*1.15,r0+L*.42,-w,r0+L,0);c.bezierCurveTo(r0+L*.42,w,r0+L*.18,w*1.15,r0,0);fill(c,'rgba(232,252,255,.88)');c.strokeStyle='rgba(16,60,66,.55)';c.lineWidth=.6;c.stroke();c.restore();}
    const g=c.createRadialGradient(-r*.3,-r*.35,r*.05,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(.35,'rgba(200,240,250,.92)');g.addColorStop(.82,'rgba(98,178,196,.88)');g.addColorStop(1,'rgba(240,255,255,.98)');disc(c,0,0,r);fill(c,g);c.strokeStyle='rgba(14,62,70,.6)';c.lineWidth=.8;c.stroke();c.restore();}
  function foodVacuole(c,[x,y],r,i,t){const q=FOOD[i%3];disc(c,x,y,r+1.5);fill(c,'rgba(224,250,242,.55)');ball(c,x,y,r,r,...q);const rd=rng(90+i);for(let j=0;j<10;j++){const a=rd()*TAU+t*.4,d=Math.sqrt(rd())*r*.72,z=r*(.10+rd()*.13);c.save();c.globalAlpha*=.75;disc(c,x+Math.cos(a)*d,y+Math.sin(a)*d,z);fill(c,j%2?q[2]:q[0]);c.restore();}}
  function nucleus(c,[x,y],rx,ry,rot,bean,seed){const pts=[];for(let i=0;i<28;i++){const a=i/28*TAU,k=1-bean*Math.exp(-(((a-Math.PI/2)/.55)**2));pts.push([Math.cos(a)*rx,Math.sin(a)*ry*k]);}
    c.save();c.translate(x,y);c.rotate(rot);curve(c,pts);fill(c,lin(c,0,-ry,0,ry,'#dcc6f6',[.38,'#9a78cb'],[1,'#4b3277']));c.save();c.clip();c.strokeStyle='rgba(43,24,78,.4)';c.lineWidth=ry*.35;c.stroke();const r=rng(seed);for(let i=0;i<rx*3;i++){disc(c,mix(-rx,rx,r()),mix(-ry,ry,r()),.4+r()*1.4);fill(c,i%3?'rgba(48,26,88,.42)':'rgba(240,228,255,.42)');}c.restore();curve(c,pts);c.strokeStyle='#ecdffd';c.lineWidth=1.1;c.stroke();c.restore();}
  function paramecium(c,t){
    const B=cell(0,1.2*Math.sin(t*TAU/5),215,61,.014*Math.sin(t*TAU/10),.05*Math.sin(t*TAU/7)),b=B.b,ring=ringOf(B,1.9),path=new Path2D();ring.forEach((q,i)=>i?path.lineTo(q[0],q[1]):path.moveTo(q[0],q[1]));path.closePath();
    c.save();c.lineCap=c.lineJoin='round';
    for(const [w,a] of [[42,.03],[24,.045],[11,.07]]){c.strokeStyle=`rgba(150,236,224,${a})`;c.lineWidth=w;c.stroke(path);}
    edgeCilia(c,ring,B,t,14,'rgba(140,205,200,.36)',.7,1.3);
    c.fillStyle=lin(c,0,B.cy-b,0,B.cy+b,'#d2f6e8',[.26,'#8ccdbd'],[.64,'#43908a'],[1,'#1a4c52']);c.fill(path);
    c.save();c.clip(path);
    for(const [w,a] of [[b*.62,.10],[b*.36,.13],[b*.17,.2]]){c.strokeStyle=`rgba(8,48,54,${a})`;c.lineWidth=w;c.stroke(path);}
    const run=(v,p=-.985,q=.985,n=44)=>Array.from({length:n+1},(_,i)=>B.at(mix(p,q,i/n),v));
    // The cell turns slowly about its long axis: rows of cilia travel from one edge to the other and start again.
    const spin=mod(t/10),rows=[];for(let r=0;r<18;r++){const th=mod(r/18+spin/18*6)*Math.PI-Math.PI/2;rows.push([Math.sin(th),Math.cos(th)]);}
    for(const [v,z] of rows)line(c,run(v),`rgba(226,252,242,${.05+.12*z})`,.8);
    line(c,run(-.62),'rgba(240,255,250,.11)',b*.30);line(c,run(-.70,-.93,.90),'rgba(250,255,253,.22)',b*.12);
    const cols=['rgba(236,255,248,.60)','rgba(18,66,68,.50)','rgba(222,170,86,.62)'];for(let q=0;q<3;q++){c.beginPath();GRAN.forEach(([s,v,r,h],i)=>{if((i%7===0?2:i%2)!==q)return;const [x,y]=B.at(clamp(s+.035*Math.sin(t*TAU/10+h*TAU),-.97,.97),v*.93+.05*Math.cos(t*TAU/10+h*TAU));c.moveTo(x+r,y);c.arc(x,y,r,0,TAU);});fill(c,cols[q]);}
    // food vacuoles circulate with the streaming cytoplasm, behind the groove
    const F=[];for(let i=0;i<6;i++){const a=i/6*TAU+t*TAU/40,p=[.09+Math.cos(a)*.49,-.02+Math.sin(a)*.60];F.push(p);foodVacuole(c,B.at(...p),[8.4,6.4,7.4][i%3],i,t);}
    // oral groove: runs in obliquely from the front of the mouth side to the cytostome, then the gullet
    const A=[],E=[];for(let i=0;i<=20;i++){const u=i/20,s=mix(-.80,.06,u),m=mix(.92,.30,Math.pow(u,1.25)),w=mix(.10,.21,Math.sin(u*Math.PI))*(u>.85?1-(u-.85)*3:1);A.push(B.at(s,m-w));E.push(B.at(s+.03,Math.min(1.02,m+w*1.15)));}
    c.beginPath();A.concat(E.slice().reverse()).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();fill(c,lin(c,...B.at(-.5,.3),...B.at(-.35,.95),'rgba(5,34,42,.86)',[.6,'rgba(12,62,68,.68)'],[1,'rgba(40,104,104,.55)']));line(c,E,'rgba(236,255,248,.85)',1.5);line(c,A,'rgba(4,34,40,.6)',1.4);
    const gu=[];for(let i=0;i<=10;i++){const u=i/10;gu.push(B.at(mix(.03,.19,u),mix(.30,.04,u)+.08*Math.sin(u*Math.PI)));}line(c,gu,'rgba(222,250,242,.6)',b*.17);line(c,gu,'rgba(8,44,52,.94)',b*.115);
    c.beginPath();for(let i=1;i<20;i++){const [x,y]=A[i],[u,v]=E[i],w=.5+.28*Math.sin(t*11-i*.7);c.moveTo(x,y);c.quadraticCurveTo(mix(x,u,.3)+3,mix(y,v,.3),mix(x,u,w)+5*w,mix(y,v,w*.85));}c.strokeStyle='rgba(222,252,244,.75)';c.lineWidth=.9;c.stroke();
    const cv=[B.at(-.58,-.40),B.at(.68,-.26)];contractile(c,cv[0],.95,t/5);contractile(c,cv[1],.95,t/5+.5);
    const mac=B.at(.02,-.10),mic=B.at(-.07,.21);nucleus(c,mac,37,18,-.05,.34,7);nucleus(c,mic,5.6,4.6,0,0,9);
    // cilia rows on the near surface
    rows.forEach(([v,z],r)=>{if(z<.12)return;c.beginPath();const n=48;for(let i=1;i<n;i++){const s=-1+2*(i+(r&1?.5:0))/n;if(Math.abs(s)>.96)continue;const [x,y]=B.at(s,v),w=Math.sin(t*9-i*.55-r*.8);c.moveTo(x,y);c.quadraticCurveTo(x+3,y+v*2.2,x+5.2+w*2,y+v*4.4-w*1.5);}c.strokeStyle=`rgba(234,255,247,${.36*z})`;c.lineWidth=.7;c.stroke();});
    c.restore();
    c.strokeStyle='rgba(8,40,44,.8)';c.lineWidth=3.4;c.stroke(path);c.strokeStyle='#e6fbea';c.lineWidth=1.7;c.stroke(path);
    edgeCilia(c,ring,B,t,13,'rgba(232,252,245,.80)',.72,0);c.restore();
    return{cv,mac:[mac[0]+6,mac[1]-10],mic,groove:B.at(-.42,.72),mouth:B.at(.05,.27),food:F.map(p=>B.at(...p)),cilia:B.at(-.12,-1),tail:B.at(1,0)};
  }
  const PCELL={x:640,y:372,k:1.92};
  function pondBackdrop(c){ // still parts of the microscope field
    c.fillStyle=rad(c,640,350,760,'#1d6a6c',[.35,'#12484f'],[.72,'#0b2a35'],[1,'#071a24']);c.fillRect(0,0,WIDTH,HEIGHT);
    const r=rng(5);for(let i=0;i<26;i++){const x=r()*WIDTH,y=r()*HEIGHT,R=30+r()*95;glow(c,x,y,R,i%4?'120,226,206':'226,216,130',.05+r()*.05);if(i%3===0){disc(c,x,y,R*.62);c.strokeStyle='rgba(190,246,232,.07)';c.lineWidth=3;c.stroke();}}
  }
  function microFrame(c,back,t,labels,lang){
    c.drawImage(back,0,0,WIDTH,HEIGHT);
    // bacteria, algae and grit stream past, front to rear, so the cell is seen to swim forward (left)
    const r=rng(77);for(let i=0;i<70;i++){const z=.35+r()*.9,sp=34+z*46,x=mod(r()*1400+t*sp,1400)-60,y=r()*HEIGHT+5*Math.sin(t*1.1+i),k=r();c.save();c.translate(x,y);c.rotate(r()*3+Math.sin(t*.8+i)*.3);c.globalAlpha=.16+.36*z*r();
      if(k<.55){c.lineCap='round';line(c,[[-5*z,0],[5*z,0]],'#bfeee0',3.4*z);}else if(k<.85){ball(c,0,0,6*z,6*z,'#dcf7a4','#7fae3e','#36561a');}else{curve(c,[[-16*z,0],[0,-4*z],[16*z,0],[0,4*z]]);fill(c,'#caa84e');line(c,[[-10*z,0],[10*z,0]],'rgba(80,50,10,.7)',1);}c.restore();}
    c.save();c.translate(PCELL.x,PCELL.y);c.scale(PCELL.k,PCELL.k);const p=paramecium(c,t);c.restore();
    if(labels>0){const tr=(a,b)=>lang==='en'?b:a,M=q=>[PCELL.x+q[0]*PCELL.k,PCELL.y+q[1]*PCELL.k];c.save();c.globalAlpha=labels;
      const by=(list,x)=>list.reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a);
      const L=[[tr('纖毛','Cilia'),500,150,[[p.cilia[0]-36,p.cilia[1]-8]],-1],[tr('伸縮泡','Contractile vacuole'),lang==='en'?250:330,150,[p.cv[0]],-1],[tr('大核','Macronucleus'),lang==='en'?690:660,150,[p.mac],-1],[tr('伸縮泡','Contractile vacuole'),lang==='en'?985:930,150,[p.cv[1]],-1],
        [tr('口溝','Oral groove'),lang==='en'?285:360,592,[p.groove],1],[tr('小核','Micronucleus'),lang==='en'?520:545,592,[[p.mic[0]-1,p.mic[1]+2]],1],[tr('胞口','Cytostome'),lang==='en'?760:705,592,[p.mouth],1],[tr('食泡','Food vacuole'),lang==='en'?1030:860,592,[by(p.food.filter(q=>q[1]>4),(lang==='en'?1030:860)/PCELL.k-PCELL.x/PCELL.k)],1]];
      for(const [s,x,y,to,sd] of L){for(const q of to){const [a,b]=M(q);for(const [col,w] of [['rgba(6,28,34,.6)',6],[C.yellow,2.6]])line(c,[[x,y-sd*20],[a,b]],col,w);disc(c,a,b,5.5);fill(c,C.yellow);c.strokeStyle=C.ink;c.lineWidth=1.5;c.stroke();}text(c,s,x,y,30,C.white,'center');}
      // length bracket: the drawn body is 0.2–0.3 mm long in life
      const x0=PCELL.x-215*PCELL.k,x1=PCELL.x+215*PCELL.k,y=662;line(c,[[x0,y],[x1,y]],C.cyan,2.5);for(const x of [x0,x1])line(c,[[x,y-10],[x,y+10]],C.cyan,2.5);
      const s=tr('實際長約 0.2～0.3 毫米','Real length about 0.2–0.3 mm');font(c,30);const w=c.measureText(s).width+36;c.fillStyle='#0b2d37';c.beginPath();c.roundRect(640-w/2,y-22,w,44,10);c.fill();text(c,s,640,y,30,C.cyan,'center',700,false);c.restore();}
  }

  // ── Shot 3 · relief, computed once per pixel ──────────────────────────────
  const NOISE=(()=>{const r=rng(2024),v=new Float32Array(65536);for(let i=0;i<65536;i++)v[i]=r();return v;})();
  function noise(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),w=g*g*(3-2*g),a=(j&255)<<8,b=((j+1)&255)<<8,p=i&255,q=(i+1)&255;const m=NOISE[a+p]+(NOISE[a+q]-NOISE[a+p])*u,n=NOISE[b+p]+(NOISE[b+q]-NOISE[b+p])*u;return m+(n-m)*w;}
  const fbm=(x,y,o)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*noise(x,y);n+=a;x=x*2.03+17.3;y=y*2.03+9.1;a*=.5;}return s/n;};
  const ridged=(x,y,o)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*(1-Math.abs(2*noise(x,y)-1));n+=a;x=x*2.1+7.7;y=y*2.1+3.3;a*=.5;}return s/n;};
  // [x in px, altitude in km]. Everest 8.849 and Yushan 3.952 sit exactly on the ruler.
  const HIMALAYA=[[0,1.6],[120,2.6],[165,4.4],[196,5.2],[226,6.9],[258,7.4],[290,8.849],[316,7.55],[342,7.86],[376,5.7],[414,4.3],[452,2.5],[505,1.1],[548,0],[1280,-1]];
  const TAIWAN_LAND=[[0,.2],[130,.5],[205,.95],[262,.75],[330,1.35],[386,2.0],[425,2.75],[452,2.95],[478,3.45],[504,3.952],[524,3.3],[546,2.35],[570,1.05],[590,.24],[606,0],[1280,-1]];
  const SEABED=[[0,0],[604,0],[614,-.32],[644,-.5],[668,-.7],[692,-1.7],[728,-3.3],[778,-4.6],[836,-5.3],[872,-6.1],[896,-7.6],[918,-9.0],[948,-10.35],[985,-10.9],[1085,-10.9],[1118,-10.3],[1150,-8.8],[1184,-7.1],[1226,-6.0],[1280,-5.6]];
  function heightAt(P,x){let i=0;while(i<P.length-2&&x>P[i+1][0])i++;const u=clamp((x-P[i][0])/(P[i+1][0]-P[i][0])),k=mix(u,u*u*(3-2*u),.35);return mix(P[i][1],P[i+1][1],k);}
  function rough(P,x,seed,amp){const h=heightAt(P,x);if(h<=.02&&amp>0)return h;let near=1;for(const p of P)near=Math.min(near,Math.abs(x-p[0])/16);return h+near*amp*(fbm(x/13,seed,4)-.5);}
  function relief(factory){
    const K=1.25,W=WIDTH*K,H=HEIGHT*K,cv=factory(W,H),ctx=cv.getContext('2d'),im=ctx.createImageData(W,H),D=im.data;
    const far=new Float32Array(W+1),near=new Float32Array(W+1),bed=new Float32Array(W+1),sF=new Float32Array(W+1),sN=new Float32Array(W+1);
    for(let i=0;i<=W;i++){const x=i/K;far[i]=yOf(rough(HIMALAYA,x,3.3,1.5));near[i]=yOf(rough(TAIWAN_LAND,x,8.1,.55));bed[i]=yOf(heightAt(SEABED,x)+(x>640?.42*(fbm(x/15,5.5,4)-.5)*clamp((x-640)/40):0));}
    for(let i=0;i<=W;i++){const a=Math.max(0,i-9),b=Math.min(W,i+9);sF[i]=clamp((far[a]-far[b])/(b-a)*K*.8,-1,1);sN[i]=clamp((near[a]-near[b])/(b-a)*K*.8,-1,1);}
    const put=(at,r,g,b,a)=>{const k=a;D[at]=mix(D[at],r,k);D[at+1]=mix(D[at+1],g,k);D[at+2]=mix(D[at+2],b,k);D[at+3]=Math.max(D[at+3],255*a);};
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const x=i/K,y=j/K,at=(j*W+i)*4,km=(SEA-y)/PX_KM;
      if(y<SEA&&x<620){
        const cf=clamp((y-far[i])*K+.5);
        if(cf>0){const e=ridged(x/34+y/160,y/46,5),ex=ridged((x+1.6)/34+y/160,(y-1)/46,5),dep=y-far[i];
          let L=.62+4.6*(ex-e)*1.1+.34*sF[i]*Math.exp(-dep/70);L=clamp(L,.12,1.25);
          const snow=smooth(-.45,.35,km-5.0+(fbm(x/20,y/11,4)-.5)*3.6+(L-.6)*.9);
          let r=mix(104,238,snow),g=mix(96,245,snow),b=mix(98,252,snow);r=r*mix(L,mix(.62,1.06,L),snow);g=g*mix(L,mix(.72,1.05,L),snow);b=b*mix(L*1.06,mix(.88,1.04,L),snow);
          const haze=clamp(.20+.62*(1-km/5.4),.16,.8);put(at,mix(r,166,haze),mix(g,208,haze),mix(b,228,haze),cf);}
        const cn=clamp((y-near[i])*K+.5);
        if(cn>0){const e=ridged(x/27+y/90+5,y/30,5),ex=ridged((x+1.4)/27+y/90+5,(y-1)/30,5),dep=y-near[i],tree=fbm(x/2.6,y/2.2,2);
          let L=clamp(.66+4.2*(ex-e)+.30*sN[i]*Math.exp(-dep/50),.16,1.25);
          const wood=1-smooth(-.25,.35,km-3.35+(fbm(x/14,y/9,3)-.5)*1.3),low=1-smooth(0,.7,km+(fbm(x/30,y/9,3)-.5)*.5);
          let r=mix(132,mix(38,118,low),wood),g=mix(126,mix(96,164,low),wood),b=mix(112,mix(62,78,low),wood);const q=mix(1,.62+.72*tree,wood*(1-low*.5));
          const haze=.10*clamp(1-km/3);put(at,mix(r*L*q,170,haze),mix(g*L*q,212,haze),mix(b*L*q,220,haze),cn);
          const beach=smooth(588,600,x)*clamp(1-(y-near[i])/4);if(beach>0)put(at,236,214,160,beach*cn);}
      }
      if(y>=SEA-.8){
        const cs=clamp((y-SEA)*K+.8),rock=x<604?1:clamp((y-bed[i])*K+.5);
        if(rock<1){ // sea: bright only in the thin sunlit skin, then blue, then almost lightless
          const d=-km,a=[[0,126,232,226],[.16,52,184,206],[.45,22,122,172],[1.1,13,78,132],[2.4,10,48,94],[4.5,8,30,66],[7,8,21,49],[11,8,16,38]];let q=0;while(q<a.length-2&&d>a[q+1][0])q++;const u=clamp((d-a[q][0])/(a[q+1][0]-a[q][0])),n=.93+.14*fbm(x/70,y/16,3);
          put(at,mix(a[q][1],a[q+1][1],u)*n,mix(a[q][2],a[q+1][2],u)*n,mix(a[q][3],a[q+1][3],u)*n,cs);}
        if(rock>0){const top=x<604?SEA:bed[i],dep=y-top,warp=22*fbm(x/110,y/70,3)+x*.035,s=.5+.5*Math.sin((y+warp)*.42),n=fbm(x/9,y/5,4),m=fbm(x/60+9,y/34,3),deep=clamp(dep/330);
          let L=(.66+.20*s+.62*(n-.5))*mix(1.05,.52,deep);let r=mix(118,82,m)*L,g=mix(90,70,m)*L,b=mix(74,72,m)*L;
          const skin=x<604?1-clamp(dep/5):0;r=mix(r,74,skin*.8);g=mix(g,96,skin*.8);b=mix(b,48,skin*.8);
          if(x>=604){const sed=Math.exp(-dep/3.2)*.75;r=mix(r,150,sed*mix(1,.55,clamp(-km/9)));g=mix(g,146,sed*mix(1,.62,clamp(-km/9)));b=mix(b,142,sed*mix(1,.85,clamp(-km/9)));}
          put(at,r,g,b,rock*cs);}
      }
    }
    ctx.putImageData(im,0,0);return cv;
  }
  function skyLayer(factory){const c0=factory(WIDTH,HEIGHT),c=c0.getContext('2d');c.fillStyle=lin(c,0,0,0,SEA,'#0f2350',[.21,'#1f4b8e'],[.5,'#4a92cb'],[.8,'#94cbe6'],[1,'#d6eef0']);c.fillRect(0,0,WIDTH,SEA+4);
    glow(c,700,40,420,'255,244,204',.16);
    const im=c.getImageData(0,0,WIDTH,SEA),D=im.data;for(let y=60;y<230;y++)for(let x=0;x<WIDTH;x++){const k=smooth(.56,.86,fbm(x/210+y/60,y/15+x/260,5))*.42*smooth(60,100,y)*(1-smooth(150,230,y));if(k>0){const a=(y*WIDTH+x)*4;D[a]=mix(D[a],244,k);D[a+1]=mix(D[a+1],250,k);D[a+2]=mix(D[a+2],255,k);}}c.putImageData(im,0,0);return c0;}
  function cloudSprite(factory,seed){const W=300,H=120,q=factory(W,H),c=q.getContext('2d'),im=c.createImageData(W,H),D=im.data,den=(x,y)=>{const u=(x-W/2)/(W*.46),v=y>H*.66?(y-H*.66)/(H*.2):(H*.66-y)/(H*.6);return fbm(x/42+seed,y/30+seed,5)*1.35+.42-(u*u*.95+v*v*.95);};
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=den(x,y),a=smooth(.42,.72,d);if(a<=0)continue;const s=clamp(.80+1.5*(d-den(x-5,y-7))*-1+.10-(y/H)*.16,.58,1),k=(y*W+x)*4;D[k]=mix(150,255,s);D[k+1]=mix(178,255,s);D[k+2]=mix(206,255,s);D[k+3]=a*238;}
    c.putImageData(im,0,0);return q;}

  // ── The inhabitants. Each is drawn round (0,0); motion is cyclic and never runs backwards ──
  function goose(c,t){
    const ph=t*TAU/1.15,A=.75*Math.sin(ph)+.18,Bq=.95*Math.sin(ph-.85)+.12;
    const wing=(sd,dark)=>{const R=[3,-6],e=[R[0]-6,R[1]-30*Math.sin(A)+sd*13*Math.cos(A)],p=[e[0]-20,e[1]-36*Math.sin(Bq)+sd*15*Math.cos(Bq)];
      curve(c,[[R[0]+13,R[1]+1],[e[0]+12,e[1]-1],[mix(e[0],p[0],.6)+9,mix(e[1],p[1],.6)-1],p,[mix(e[0],p[0],.5)-11,mix(e[1],p[1],.5)+4],[e[0]-15,e[1]+4],[R[0]-15,R[1]+3]]);
      const g=c.createLinearGradient(R[0],R[1],p[0],p[1]);g.addColorStop(0,dark?'#7d8990':'#d9dfe0');g.addColorStop(.52,dark?'#69747c':'#aab4b9');g.addColorStop(.72,'#3c454c');g.addColorStop(1,'#262d34');fill(c,g);c.strokeStyle='rgba(30,40,48,.55)';c.lineWidth=.8;c.stroke();
      for(let i=1;i<7;i++){const u=i/7,a=[mix(e[0]+7,p[0]+1,u),mix(e[1],p[1],u)],b=[mix(e[0]-13,p[0]-5,u),mix(e[1]+4,p[1]+2,u)];line(c,[a,b],'rgba(20,28,36,.45)',.8);}
      for(let i=1;i<5;i++){const u=i/5;line(c,[[mix(R[0]+9,e[0]+9,u),mix(R[1],e[1],u)],[mix(R[0]-13,e[0]-13,u),mix(R[1]+3,e[1]+4,u)]],'rgba(60,74,82,.4)',.8);}};
    c.save();c.translate(0,-2.5*Math.sin(ph-.5));c.lineCap=c.lineJoin='round';
    wing(-1,true);
    curve(c,[[-30,-3],[-46,-5],[-44,2],[-28,4]]);fill(c,'#eef0ee');line(c,[[-32,0],[-43,-1]],'#4a5259',2);
    curve(c,[[30,-9],[14,-11],[-10,-10],[-30,-4],[-30,3],[-8,10],[14,8],[28,0]]);fill(c,lin(c,0,-11,0,11,'#dfe4e4',[.5,'#aeb8bc'],[1,'#7c878d']));for(let i=0;i<4;i++)line(c,[[-22+i*9,-4],[-25+i*9,5]],'rgba(80,92,100,.35)',1.4);
    curve(c,[[20,-8],[34,-9],[48,-13],[53,-11],[51,-6],[37,-2],[22,3]]);fill(c,lin(c,20,-10,50,-4,'#aeb8bc',[.35,'#5a5f62'],[1,'#3b4044']));line(c,[[30,-3.5],[41,-5.5],[50,-8]],'#f4f4ee',2);
    disc(c,55,-12,7.6,5.7,-.12);fill(c,'#fbfaf4');c.strokeStyle='#2b2f33';c.lineWidth=2.1;c.beginPath();c.moveTo(50,-17.2);c.quadraticCurveTo(48,-12,52.5,-9.5);c.stroke();c.lineWidth=1.6;c.beginPath();c.moveTo(47.6,-14.5);c.quadraticCurveTo(46,-11,48.6,-7.6);c.stroke();
    curve(c,[[61,-14.5],[69,-11],[61,-9]]);fill(c,'#f2a02f');disc(c,57.6,-13.2,1.15);fill(c,'#1c2328');
    wing(1,false);c.restore();
  }
  function spores(c,t){c.save();disc(c,0,0,38);fill(c,rad(c,-10,-12,52,'#dff3f6',[1,'#6fb0cb']));c.clip();
    const M=(i,a,b)=>[a+3.5*Math.sin(t*.9+i*2),b+3*Math.cos(t*.75+i*1.7)];
    [[-20,-12,.6],[-4,20,-.4],[19,13,1.1],[4,-23,.2]].forEach(([x,y,r],i)=>{const p=M(i,x,y);c.save();c.translate(...p);c.rotate(r+.25*Math.sin(t*.7+i));c.lineCap='round';line(c,[[-7,0],[7,0]],'#2c6b58',10);line(c,[[-7,0],[7,0]],'#58b893',7);line(c,[[-6,-1.6],[5,-1.6]],'rgba(230,255,244,.75)',1.8);c.restore();});
    [[-17,10,9],[12,-6,10.5],[25,-17,6]].forEach(([x,y,r],i)=>{const p=M(i+5,x,y);c.save();c.translate(...p);c.rotate(t*.25+i);for(let k=0;k<12;k++){const a=k/12*TAU;line(c,[[Math.cos(a)*r*.8,Math.sin(a)*r*.8],[Math.cos(a)*r*1.28,Math.sin(a)*r*1.28]],'#8a5a22',2);}ball(c,0,0,r,r,'#ffe6b0','#d29b4e','#875620');c.restore();});
    c.restore();disc(c,0,0,38);c.strokeStyle='#f6f3ea';c.lineWidth=3.5;c.stroke();disc(c,0,0,40.5);c.strokeStyle='rgba(13,34,48,.7)';c.lineWidth=1.5;c.stroke();}
  function spider(c,t){c.save();c.lineCap=c.lineJoin='round';const hop=1.2*Math.abs(Math.sin(t*2.1));disc(c,0,17,27,4.5);fill(c,'rgba(16,28,40,.35)');c.translate(0,-hop);
    for(const sd of [-1,1])for(let i=0;i<4;i++){const y=-3+i*3,k=[-13,-5,6,15][i],tw=i===0?2.4*Math.sin(t*3+sd):0,p=[[sd*9,y],[sd*(19+i%2*2),y-10+tw],[sd*(26-Math.abs(i-1.5)),k+4+tw*.6]];line(c,p,'#2b1c14',5);line(c,p,'#7d5a3c',2.8);}
    ball(c,0,-9,13,10,'#b3865c','#6d4a30','#2e1d14');line(c,[[-7,-12],[0,-15],[7,-12]],'rgba(244,226,196,.8)',2);
    c.beginPath();c.roundRect(-14,-6,28,20,8);fill(c,lin(c,0,-6,0,14,'#a77a50',[.5,'#684529'],[1,'#33210f']));
    for(let i=0;i<16;i++)line(c,[[-13+i*1.75,-5],[-13.6+i*1.85,-8.4]],'rgba(208,170,124,.75)',1);
    for(const sd of [-1,1]){disc(c,sd*4.7,3,4.6);fill(c,'#1d2622');disc(c,sd*4.7,3,3.6);fill(c,rad(c,sd*4.7-1,1.8,4.6,'#7fd0c0','#17403a','#101a18'));disc(c,sd*4.7-1.4,1.5,1.2);fill(c,'#fff');disc(c,sd*11.2,1,2.2);fill(c,'#1d2622');disc(c,sd*11.2-.5,.4,.7);fill(c,'#fff');line(c,[[sd*3,11],[sd*4,16.5]],'#caa27a',4);}
    c.restore();}
  function bear(c,t){c.save();const br=1+.012*Math.sin(t*1.6),K1='#4b5257',K2='#24292d',K3='#15191d';disc(c,0,37,31,5);fill(c,'rgba(10,26,18,.4)');
    for(const s of [-1,1]){disc(c,s*17,31,11.5,7.5,s*.15);fill(c,lin(c,0,24,0,39,K1,K3));disc(c,s*18,32,6,3.8);fill(c,'#6b6057');}
    c.save();c.scale(br,br);curve(c,[[-13,-15],[13,-15],[25,6],[24,28],[10,36],[-10,36],[-24,28],[-25,6]]);fill(c,rad(c,-7,-2,46,'#5a6268',[.45,K2],[1,K3]));
    for(const s of [-1,1]){curve(c,[[s*16,-9],[s*27,6],[s*24,21],[s*15,24],[s*14,8]]);fill(c,lin(c,s*14,0,s*27,8,K2,K1));}
    c.lineCap=c.lineJoin='round';line(c,[[-13,-7],[-6,3],[0,8.5],[6,3],[13,-7]],'#e9dfc4',6);line(c,[[-13,-8],[-6,1.6],[0,6.5],[6,1.6],[13,-8]],'#fffaf0',3);c.restore();
    c.translate(0,-26);c.rotate(.045*Math.sin(t*.8));for(const s of [-1,1]){disc(c,s*14,-11,7.2);fill(c,K2);disc(c,s*13.6,-10,4);fill(c,'#5c544e');}
    curve(c,[[0,-17],[13,-12],[18,1],[11,13],[0,16],[-11,13],[-18,1],[-13,-12]]);fill(c,rad(c,-6,-8,30,'#5d656b',[.5,K2],[1,K3]));disc(c,0,7,8.6,7);fill(c,rad(c,-2,4,11,'#d9b98d','#9c7750'));curve(c,[[-4,2],[4,2],[2.4,5.6],[-2.4,5.6]]);fill(c,'#1a1d20');line(c,[[0,5.6],[0,9]],'#2b211a',1.3);c.beginPath();c.arc(-2.4,8.6,2.4,.1,Math.PI-.3);c.arc(2.4,8.6,2.4,.3,Math.PI-.1);c.strokeStyle='#2b211a';c.lineWidth=1.2;c.stroke();
    for(const s of [-1,1]){disc(c,s*7,-2.5,2.1);fill(c,'#0f1214');disc(c,s*7-.7,-3.2,.75);fill(c,'#fff');}c.restore();}
  function whale(c,t){const w=t*TAU/4.2,Y=x=>x<30?Math.sin(w)*7*Math.pow((30-x)/125,2)*1.6:0,P=pts=>pts.map(([x,y])=>[x,y+Y(x)]);c.save();c.lineCap=c.lineJoin='round';
    const tail=[-92,-2+Y(-92)],f=.5+.22*Math.sin(w-1.1);c.save();c.translate(...tail);c.rotate(-.35*Math.cos(w)*.5);curve(c,[[6,0],[-6,-7*f],[-24,-19*f],[-18,-4*f],[-14,0],[-18,5*f],[-24,15*f],[-6,7*f]]);fill(c,lin(c,0,-12,0,12,'#8fa3b1','#33485a'));c.restore();
    curve(c,P([[93,-15],[97,-3],[92,9],[70,14],[30,20],[-10,18],[-50,8],[-94,1],[-94,-5],[-58,-9],[-40,-14],[-30,-14],[0,-20],[45,-23],[80,-21]]));const g=lin(c,0,-24,0,22,'#a9bac4',[.35,'#6d8291'],[1,'#26394a']);fill(c,g);c.save();c.clip();
    for(let i=0;i<4;i++){const y=-7+i*5,pts=[];for(let k=0;k<=8;k++){const x=24-i*3-k*9;pts.push([x,y*(1-k*.075)+(k%2?.7:-.7)]);}line(c,P(pts),'rgba(28,44,58,.16)',1.1);}for(let i=0;i<6;i++)line(c,P([[60+i*5,-18],[62+i*5,-6+i]]),'rgba(220,236,240,.13)',1);line(c,P([[-90,-3],[-30,-10],[30,-17],[88,-17]]),'rgba(235,248,252,.22)',5);c.restore();
    curve(c,[[90,12],[60,17],[36,19],[40,23.5],[66,21.5],[88,15.5]]);fill(c,'#5b6f7d');line(c,[[90,11.6],[64,15.4],[38,18]],'#eef4f2',1.5);disc(c,33,8,2.1);fill(c,'#101a22');disc(c,32.4,7.4,.8);fill(c,'#fff');
    c.save();c.translate(16,16);c.rotate(.5+.14*Math.sin(w-.7));curve(c,[[5,-2],[-4,-4],[-17,7],[-11,9],[3,5]]);fill(c,'#40566a');c.restore();c.restore();}
  function angler(c,t){ // faces left
    const w=t*TAU/2.6,lx=-43+2.2*Math.sin(t*1.3),ly=-22+3*Math.sin(t*1.7);c.save();c.lineCap=c.lineJoin='round';glow(c,lx,ly,52,'140,255,232',.42+.10*Math.sin(t*2.2));
    c.save();c.translate(30,2);c.rotate(.24*Math.sin(w));curve(c,[[-4,-6],[10,-9],[25,-17],[21,-5],[25,3],[19,8],[22,17],[9,8],[-4,7]]);fill(c,lin(c,0,0,26,0,'#6e4a48','#a3736a'));for(let i=-2;i<3;i++)line(c,[[3,i*2],[21,i*6]],'rgba(40,22,24,.6)',1.1);c.restore();
    curve(c,[[3,-24],[14,-37],[24,-32],[24,-16]]);fill(c,'#7e544e');curve(c,[[8,22],[16,34],[26,28],[22,15]]);fill(c,'#7e544e');
    curve(c,[[-30,-10],[-18,-23],[2,-28],[22,-20],[34,-4],[32,8],[18,22],[-4,27],[-22,22],[-30,14],[-20,4]]);fill(c,rad(c,-24,-14,66,'#c69482',[.32,'#84574f'],[.75,'#49302f'],[1,'#2a1c22']));c.strokeStyle='rgba(236,190,166,.5)';c.lineWidth=1.1;c.stroke();
    const r=rng(12);for(let i=0;i<24;i++){disc(c,-6+r()*34,-18+r()*36,.8+r()*1.2);fill(c,i%2?'rgba(230,190,170,.28)':'rgba(28,14,18,.4)');}
    curve(c,[[-31,-9],[-14,-3],[-5,5],[-13,14],[-30,14],[-24,4]]);fill(c,'#23121a');const tooth=(x,y,h,s)=>{c.beginPath();c.moveTo(x-1.7,y);c.lineTo(x+s,y+h);c.lineTo(x+1.8,y);c.closePath();fill(c,'#f5f7ea');};for(let i=0;i<6;i++)tooth(-28+i*4,-8+i*1.75,7.5-(i%2)*2,-.6);for(let i=0;i<5;i++)tooth(-28+i*4.2,13.6-i*.5,-7+(i%2)*2,-.4);
    disc(c,-10,-13,3.8);fill(c,'#dff6ea');disc(c,-10.8,-13,2.1);fill(c,'#14202a');disc(c,-11.6,-14,.8);fill(c,'#fff');
    c.save();c.translate(10,7);c.rotate(.3*Math.sin(w*1.5));curve(c,[[0,-4],[13,-7],[16,1],[11,8],[0,4]]);fill(c,'#a3736a');for(let i=0;i<3;i++)line(c,[[2,0],[13,-4+i*4]],'rgba(50,26,26,.6)',1);c.restore();
    c.beginPath();c.moveTo(-11,-24);c.bezierCurveTo(-16,-48,-38,-48,lx,ly);c.strokeStyle='#2a1c22';c.lineWidth=4;c.stroke();c.strokeStyle='#c69482';c.lineWidth=2;c.stroke();ball(c,lx,ly,5.6,5.6,'#ffffff','#aefff0','#36c9b6');c.restore();}
  function octopus(c,t){const w=t*TAU/3,s=Math.sin(w);c.save();c.lineCap=c.lineJoin='round';glow(c,0,0,60,'255,170,150',.12);c.translate(0,-2*s);
    const arms=[];for(let i=0;i<8;i++){const u=i/7*2-1,x=u*(27+5*s),y=26-8*u*u-3*s+3*Math.sin(w*1+i);arms.push([x,y]);}
    c.beginPath();c.moveTo(-17,-2);c.quadraticCurveTo(-30,8,arms[0][0],arms[0][1]);for(let i=1;i<8;i++){const a=arms[i-1],b=arms[i];c.quadraticCurveTo((a[0]+b[0])/2,Math.min(a[1],b[1])-8,b[0],b[1]);}c.quadraticCurveTo(30,8,17,-2);c.closePath();fill(c,lin(c,0,-4,0,28,'#f0a08c',[.6,'#c8665e'],[1,'#8c3f4a']));
    arms.forEach((p,i)=>{const u=i/7*2-1;c.beginPath();c.moveTo(u*13,2);c.quadraticCurveTo(u*24,12,p[0],p[1]);c.strokeStyle='rgba(255,214,196,.55)';c.lineWidth=2.2;c.stroke();});
    for(const d of [-1,1]){c.save();c.translate(d*15,-20);c.rotate(d*(-.42+.55*Math.sin(w*2)));curve(c,[[0,-6],[d*12,-12],[d*25,-7],[d*26,2],[d*13,7],[0,6]]);fill(c,lin(c,0,0,d*26,0,'#e58b7c','#ffc6b4'));c.strokeStyle='rgba(120,50,56,.6)';c.lineWidth=1;c.stroke();for(let i=0;i<3;i++)line(c,[[d*4,0],[d*21,-6+i*4]],'rgba(150,66,66,.35)',1);c.restore();}
    curve(c,[[0,-41],[15,-34],[21,-17],[19,0],[9,8],[-9,8],[-19,0],[-21,-17],[-15,-34]]);fill(c,rad(c,-7,-28,48,'#ffd9c8',[.4,'#ec9684'],[1,'#a34f55']));for(const d of [-1,1]){disc(c,d*10,-4,5.2);fill(c,'#fff2ea');disc(c,d*10.4,-3.6,3.9);fill(c,'#20242e');disc(c,d*10.4-1.4,-5,1.3);fill(c,'#fff');}c.restore();}
  function snailfish(c,t){ // faces left
    const w=t*TAU/1.9,Y=x=>x>-15?Math.sin(w-x*.045)*7*Math.pow((x+15)/80,1.4):0;c.save();c.lineCap=c.lineJoin='round';glow(c,-10,0,74,'255,206,206',.18);const top=[],bot=[];for(let i=0;i<=18;i++){const u=i/18,x=mix(-46,66,u),h=u<.18?Math.sqrt(u/.18)*19:19*Math.pow(1-(u-.18)/.82,.82)+1;top.push([x,Y(x)-h*.86]);bot.push([x,Y(x)+h*(u<.45?1.08:.8)]);}
    const fin=(a,k)=>{const q=a.slice(5),e=q.map(([x,y],i)=>[x+2,y+k*(4+6*Math.sin((i+1)/14*Math.PI))]).reverse();c.beginPath();q.concat(e).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();fill(c,'rgba(255,214,214,.42)');for(let i=0;i<q.length;i+=1)line(c,[q[i],e[q.length-1-i]],'rgba(255,238,236,.4)',.7);};fin(top,-1);fin(bot,1);
    curve(c,top.concat(bot.slice().reverse()));fill(c,lin(c,0,-18,0,20,'#fff4f0',[.45,'#f4c3c2'],[1,'#b87a8c']));c.save();c.clip();disc(c,-19,7,15,9);fill(c,'rgba(236,132,126,.42)');line(c,Array.from({length:14},(_,i)=>{const x=-26+i*6.6;return[x,Y(x)-2];}),'rgba(190,110,124,.5)',1.6);line(c,top.slice(1,14).map(([x,y])=>[x,y+4]),'rgba(255,255,255,.6)',3);c.restore();
    c.save();c.translate(-22,9);c.rotate(.22*Math.sin(w*.8));curve(c,[[0,-4],[14,2],[20,14],[10,15],[2,18],[-5,9]]);fill(c,'rgba(255,226,222,.82)');for(let i=0;i<4;i++)line(c,[[1,0],[17-i*5,13+(i%2)]],'rgba(184,116,130,.6)',.9);c.restore();
    disc(c,-33,-4,2.9);fill(c,'#1d2530');disc(c,-33.8,-4.9,.95);fill(c,'#fff');line(c,[[-45,5],[-39,7.4],[-33,6.6]],'#9c5f70',1.4);c.restore();}
  function amphipod(c,t,k=0){ // faces left
    const w=t*TAU/.8+k;c.save();c.lineCap=c.lineJoin='round';const S=[];for(let i=0;i<9;i++){const a=mix(-2.75,-.25,i/8);S.push([Math.cos(a)*21,Math.sin(a)*13+8,a]);}
    S.forEach(([x,y],i)=>{if(i<1)return;const q=Math.sin(w-i*.8)*2.6;line(c,[[x,y+3],[x-3+q,y+11],[x+1+q*1.6,y+17-(i>5?4:0)]],'#c98a5e',1.7);});
    line(c,[[-20,2],[-31,-5+Math.sin(w*.5)],[-39,-3+2*Math.sin(w*.5)]],'#ffd9b0',1.5);line(c,[[-20,4],[-30,3],[-36,6+Math.sin(w*.5+1)]],'#ffd9b0',1.3);line(c,[[20,7],[28,11],[31,9]],'#e8b184',2);
    for(let i=8;i>=0;i--){const [x,y,a]=S[i],r=i===0?6.4:8.6-Math.abs(i-3.4)*.72;c.save();c.translate(x,y);c.rotate(a+Math.PI/2);disc(c,0,0,4.6,r);fill(c,lin(c,0,-r,0,r,'#fff3dc',[.45,'#f3bf8a'],[1,'#b06c48']));c.strokeStyle='rgba(110,58,36,.65)';c.lineWidth=.9;c.stroke();c.restore();}
    disc(c,S[0][0]-1,S[0][1]-1,1.7);fill(c,'#2a1a1c');c.restore();}
  function turtle(c,t){const w=t*TAU/2.8;c.save();c.lineCap=c.lineJoin='round';const flip=(x,y,a,l,k)=>{c.save();c.translate(x,y);c.rotate(a);curve(c,[[0,-4],[l*.5,-6*k],[l,0],[l*.55,5*k],[0,4]]);fill(c,lin(c,0,0,l,0,'#7ea65c','#4d7a48'));c.restore();};flip(10,-5,-2.2+.35*Math.sin(w),22,.8);flip(-19,4,2.7+.2*Math.sin(w),13,.7);
    disc(c,28,-3,7.5,5.4,-.1);fill(c,lin(c,0,-8,0,3,'#b9d48a','#6c9556'));disc(c,30.5,-4.6,1.2);fill(c,'#18241c');curve(c,[[-24,2],[-14,-10],[4,-13],[20,-6],[23,1],[6,7],[-14,6]]);fill(c,lin(c,0,-13,0,8,'#c79a58',[.55,'#8a6234'],[1,'#d9cf9a']));for(const p of [[[-9,-10],[-6,1],[-12,4]],[[5,-12],[7,1],[3,4]],[[-20,-2],[-6,0],[8,0],[21,-1]]])line(c,p,'rgba(70,42,18,.6)',1.2);
    flip(12,3,1.9+.45*Math.sin(w+.3),25,1);c.restore();}
  function reefFish(c,t,col,k){const w=t*TAU/.7+k;c.save();c.save();c.translate(-9,0);c.scale(.72+.28*Math.sin(w),1);curve(c,[[2,0],[-9,-7],[-6,0],[-9,7]]);fill(c,col[1]);c.restore();curve(c,[[12,0],[4,-7],[-6,-5],[-10,0],[-6,5],[4,7]]);fill(c,lin(c,0,-7,0,7,col[0],col[1]));line(c,[[2,-6],[3,0],[2,6]],col[2],2.4);disc(c,7.5,-1.5,1.3);fill(c,'#14202a');c.restore();}

  const INSET={x:900,y:200,w:362,h:144};
  function insetLayer(factory){const q=factory(INSET.w*2,INSET.h*2),c=q.getContext('2d');c.scale(2,2);const {w,h}=INSET;c.fillStyle=lin(c,0,0,0,h,'#9df0ea',[.14,'#3fc4d4'],[.55,'#1b87b4'],[1,'#0f4f86']);c.fillRect(0,0,w,h);
    for(let i=0;i<7;i++){const x=20+i*54;c.beginPath();c.moveTo(x,0);c.lineTo(x+16,0);c.lineTo(x-22,h);c.lineTo(x-58,h);c.closePath();fill(c,lin(c,0,0,0,h,'rgba(255,255,230,.30)','rgba(255,255,230,0)'));}
    c.beginPath();c.moveTo(0,h);c.lineTo(0,h-34);for(let x=0;x<=w;x+=6)c.lineTo(x,h-30+x*.045+7*fbm(x/22,3,3));c.lineTo(w,h);c.closePath();fill(c,lin(c,0,h-36,0,h,'#d9c58d','#7d6b4c'));
    c.lineCap='round';const coral=(x,y,col,k)=>{const b=(x0,y0,a,l,n)=>{const x1=x0+Math.cos(a)*l,y1=y0+Math.sin(a)*l;line(c,[[x0,y0],[x1,y1]],col[1],n*2.1+2.6);line(c,[[x0-.6,y0],[x1-.6,y1]],col[0],n*2.1);if(n>1){b(x1,y1,a-.45,l*.74,n-1);b(x1,y1,a+.42,l*.72,n-1);}};b(x,y,-1.57,15*k,3);};
    coral(36,h-20,['#ff9f80','#b4503f'],1);coral(92,h-18,['#ffc6da','#b85f86'],.85);coral(322,h-6,['#ffb25e','#a85d22'],.95);for(let i=0;i<3;i++){ball(c,62+i*70,h-17+i*3,15,10,['#e8d86a','#c79bea','#9be0a0'][i],['#b59b2e','#8e5fc0','#4fa868'][i],['#6b5a14','#563585','#1f6a3f'][i]);}
    for(let i=0;i<5;i++)for(let k=0;k<3;k++){const x=262+i*7+k,y=h-10;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-6+k*6,y-20,x+(k-1)*5,y-34-i%2*9);c.strokeStyle=['#2f8f52','#58c06e','#1f6e44'][k];c.lineWidth=3;c.stroke();}
    return q;}
  function inset(c,back,t){const {x,y,w,h}=INSET;c.save();c.beginPath();c.moveTo(1010,SEA+.5);c.lineTo(x+14,y+h);c.lineTo(x+w-14,y+h);c.lineTo(1130,SEA+.5);c.closePath();fill(c,'rgba(255,224,102,.20)');
    line(c,[[1010,SEA],[x+10,y+h]],C.yellow,2);line(c,[[1130,SEA],[x+w-10,y+h]],C.yellow,2);c.strokeStyle=C.yellow;c.lineWidth=2;c.strokeRect(1010,SEA-1,120,.2*PX_KM+2);
    c.beginPath();c.roundRect(x,y,w,h,16);c.save();c.clip();c.drawImage(back,x,y,w,h);
    const r=rng(31);for(let i=0;i<44;i++){const a=x+mod(r()*w-t*(3+r()*5),w),b=y+6+r()*66+2*Math.sin(t+i),k=i%4;c.save();c.translate(a,b);c.globalAlpha=.75;if(k===0){disc(c,0,0,2.3);c.strokeStyle='#e4ffb0';c.lineWidth=1.1;c.stroke();}else if(k===1){c.rotate(i);disc(c,0,0,3.4,1.2);fill(c,'#b8f06a');}else{disc(c,0,0,1.2);fill(c,'#d8ffc0');}c.restore();}
    c.save();c.translate(x+252,y+54+3*Math.sin(t*.9));c.scale(1.35,1.35);turtle(c,t);c.restore();
    const F=[[58,56],[82,44],[88,70],[112,58],[120,80],[40,76]];F.forEach(([a,b],i)=>{c.save();c.translate(x+a+3*Math.sin(t*.8+i),y+b+2.5*Math.sin(t*1.2+i*1.7));c.scale(.98,.98);reefFish(c,t,['#fff2a0','#f0a92c','#2d5f9a'],i);c.restore();});
    c.save();c.translate(x+188,y+98+2*Math.sin(t));c.scale(1.35,1.35);reefFish(c,t,['#ffb36b','#e2562c','#fff6e6'],2);c.restore();c.restore();
    c.beginPath();c.roundRect(x,y,w,h,16);c.strokeStyle='rgba(13,34,48,.75)';c.lineWidth=7;c.stroke();c.strokeStyle=C.yellow;c.lineWidth=3;c.stroke();c.restore();}

  // km = the altitude at which the animal (its centre) really is drawn; label: x, y, align
  const LIFE=[
    {km:9,x:796,k:1,draw:spores,r:48,name:['細菌、真菌孢子','Bacteria, spores'],alt:['約 9,000 m','~9,000 m'],L:[846,104,'left',1]},
    {km:7,x:652,k:1.12,draw:goose,r:66,name:['斑頭雁','Bar-headed goose'],alt:['約 7,000 m','~7,000 m'],L:[744,168,'left',1]},
    {km:5.5,x:222,k:1.3,draw:spider,r:42,name:['跳蛛','Jumping spider'],alt:['約 5,500 m','~5,500 m'],L:[158,258,'left',1],LE:[158,272,'left',2]},
    {km:2,x:452,k:.86,draw:bear,r:48,name:['臺灣黑熊','Bear'],alt:['約 2,000 m','~2,000 m'],L:[404,320,'right',2],LE:[404,336,'right',1]},
    {km:-1,x:814,k:.98,draw:whale,r:84,name:['抹香鯨','Sperm whale'],alt:['約 1,000 m','~1,000 m'],L:[920,396,'left',1],LE:[920,408,'left',2]},
    {km:-1.5,x:1214,k:.92,draw:angler,r:52,name:['鮟鱇魚','Anglerfish'],alt:['約 1,500 m','~1,500 m'],L:[1262,460,'right',1],LE:[1262,469,'right',1]},
    {km:-4,x:866,k:.92,draw:octopus,r:50,name:['小飛象章魚','Dumbo octopus'],alt:['約 4,000 m','~4,000 m'],L:[922,502,'left',1],LE:[922,532,'left',2]},
    {km:-8.3,x:1030,k:1.08,draw:snailfish,r:62,name:['獅子魚','Snailfish'],alt:['約 8,300 m','~8,300 m'],L:[892,yOf(-8.3),'right',1]},
    {km:-10.9,x:1004,k:.80,draw:amphipod,r:40,name:['端足類、細菌','Amphipods, bacteria'],alt:['約 10,900 m','~10,900 m'],L:[926,660,'right',2]}
  ];
  const ZONES=[
    [8,['細菌、真菌的孢子','Bacteria and fungal spores'],['隨風飄到高空。飛機在這附近採到的空氣裡，找得到它們。','Carried up by the wind. Aircraft sampling the air near here have found them.']],
    [6,['斑頭雁','Bar-headed goose'],['遷徙時飛越喜馬拉雅山區，曾測到約 7,000 公尺的高度。','Migrates across the Himalayas; recorded at about 7,000 m.']],
    [4,['跳蛛、高山植物','Jumping spiders, alpine plants'],['又冷、空氣又稀薄，只有少數生物住得下來。','Cold, with thin air. Only a few kinds of life can stay.']],
    [.3,['黑熊、鳥類、森林','Bears, birds, forests'],['臺灣黑熊多在約 1,000～3,000 公尺的山林活動。','Taiwan black bears mostly live in mountain forests at about 1,000–3,000 m.']],
    [-.25,['人、鴨、海龜、珊瑚、藻類','People, ducks, turtles, corals, algae'],['陽光、空氣和水都充足，生物種類很多。','Plenty of sunlight, air and water: many kinds of life.']],
    [-1.25,['抹香鯨','Sperm whale'],['陽光幾乎照不到這裡。抹香鯨會潛到這麼深的海裡覓食。','Almost no sunlight. Sperm whales dive this deep to feed.']],
    [-3,['鮟鱇魚','Anglerfish'],['一片漆黑。雌魚頭上有會發光的「釣竿」，用來引誘獵物。','Pitch dark. Females attract prey with a glowing lure.']],
    [-6,['小飛象章魚','Dumbo octopus'],['拍動像耳朵的鰭，在寒冷的深海裡慢慢游。','Flaps ear-like fins and swims slowly through the cold deep sea.']],
    [-9.4,['獅子魚','Snailfish'],['目前拍到最深的魚，大約在 8,300 公尺。','The deepest fish filmed so far, at about 8,300 m.']],
    [-99,['端足類、細菌','Amphipods and bacteria'],['水壓極大、沒有陽光的海溝底，仍然有生命。','Huge pressure and no sunlight, yet life is still here.']]
  ];
  const zoneAt=km=>ZONES.find(z=>km>=z[0])||ZONES[ZONES.length-1];
  const metres=km=>{const m=Math.round(km*10)*100;return m===0?'0':(m>0?'+':'−')+Math.abs(m).toLocaleString('en-US');};
  function plaque(c,x,y,align,rows,hot){ // rows: [text, colour, size]; y = centre
    const lh=36;let w=0;for(const [s,,z] of rows){font(c,z);w=Math.max(w,c.measureText(s).width);}w+=20;const h=rows.length*lh+4,x0=align==='left'?x:x-w;
    c.beginPath();c.roundRect(x0,y-h/2,w,h,9);fill(c,hot?'rgba(66,54,8,.96)':'rgba(9,28,42,.80)');c.strokeStyle=hot?C.yellow:'rgba(200,232,240,.28)';c.lineWidth=hot?2.5:1;c.stroke();rows.forEach(([s,col,z],i)=>text(c,s,x0+10,y-h/2+2+lh*(i+.5)+1,z,col,'left',700,false));return[x0,w,h];}
  function lifeLabel(c,o,en,hot){const [x,y,al,n]=en&&o.LE||o.L,i=en?1:0,a=o.name[i],b=o.alt[i];if(n===1)plaque(c,x,y,al,[[a+' '+b,hot?C.yellow:C.white,28]],hot);else plaque(c,x,y,al,[[a,C.white,28],[b,C.yellow,28]],hot);}
  function sectionText(c,en){
    const tr=(a,b)=>en?b:a;c.lineCap='round';
    c.fillStyle=lin(c,0,0,146,0,'rgba(8,24,36,.92)',[.88,'rgba(8,24,36,.80)'],[1,'rgba(8,24,36,0)']);c.fillRect(0,0,146,HEIGHT);
    c.save();c.setLineDash([12,9]);for(const k of [10,-10])line(c,[[132,yOf(k)],[WIDTH,yOf(k)]],'rgba(125,255,176,.85)',2.5);c.restore();line(c,[[132,SEA],[604,SEA]],'rgba(246,243,234,.5)',1.5);
    line(c,[[132,yOf(10)],[132,yOf(-10.9)]],C.white,3);for(let k=-10;k<=10;k++)line(c,[[k%5?124:114,yOf(k)],[132,yOf(k)]],C.white,k%5?1.5:3);
    for(const [k,s] of [[10,'+10 km'],[5,'+5'],[0,tr('海平面','Sea lvl')],[-5,'−5'],[-10,'−10 km']])text(c,s,108,yOf(k),28,k===0?C.cyan:Math.abs(k)===10?C.green:C.white,'right');
    // reference peaks
    text(c,tr('聖母峰','Mt. Everest'),330,92,28,C.white);text(c,'8,849 m',330,126,28,C.yellow);text(c,tr('玉山 3,952 m','Yushan 3,952 m'),516,222,28,C.white,'center');
    plaque(c,884,268,'right',[[tr('透光帶（放大看）','Sunlit zone'),C.white,28],[tr('約 0～200 m','~0–200 m'),C.yellow,28]]);
    for(const o of LIFE)lifeLabel(c,o,en,false);
  }
  function probePanel(c,km,en,a){
    const z=zoneAt(km),i=en?1:0,x=160,y=392,w=432;c.save();c.globalAlpha*=a;font(c,31);const who=wrap(c,z[1][i],w-40);font(c,28,500);const why=wrap(c,z[2][i],w-40),h=112+who.length*39+why.length*35;
    c.beginPath();c.roundRect(x,y,w,h,16);fill(c,'rgba(8,26,38,.88)');c.strokeStyle=C.yellow;c.lineWidth=2.5;c.stroke();
    text(c,en?`Height: about ${metres(km)} m`:`高度 約 ${metres(km)} 公尺`,x+20,y+33,32,C.yellow,'left',700,false);line(c,[[x+20,y+58],[x+w-20,y+58]],'rgba(255,224,102,.4)',1.5);
    text(c,en?'Who might live here?':'這個高度大約有誰？',x+20,y+82,28,C.cyan,'left',700,false);
    let q=y+120;for(const s of who){text(c,s,x+20,q,31,C.white,'left',700,false);q+=39;}for(const s of why){text(c,s,x+20,q,28,C.soft,'left',500,false);q+=35;}
    c.restore();}

  // ── Shot 4 · apple, lenses, stars ─────────────────────────────────────────
  const APPLE=[[0,-206],[62,-236],[150,-238],[226,-180],[260,-84],[256,24],[214,134],[142,216],[62,244],[0,226],[-62,244],[-142,216],[-214,134],[-256,24],[-260,-84],[-226,-180],[-150,-238],[-62,-236]];
  function appleLayer(factory){const q=factory(600,640),c=q.getContext('2d');c.translate(300,330);c.lineCap=c.lineJoin='round';
    // the red back half peeps out behind the cut face
    c.save();c.translate(9,7);curve(c,APPLE);fill(c,lin(c,-240,-200,250,220,'#ff8a5e',[.4,'#d8322f'],[1,'#6d1424']));c.restore();
    curve(c,APPLE);fill(c,rad(c,-40,-60,360,'#fffbe6',[.45,'#fbeec2'],[.82,'#f0d99a'],[1,'#dcbf78']));c.save();c.clip();
    const r=rng(8);for(let i=0;i<900;i++){const a=r()*TAU,d=60+Math.sqrt(r())*190;disc(c,Math.cos(a)*d,Math.sin(a)*d*.95,.7+r()*1.5);fill(c,i%2?'rgba(255,255,244,.55)':'rgba(190,150,80,.20)');}
    c.strokeStyle='rgba(150,190,90,.30)';c.lineWidth=30;curve(c,APPLE);c.stroke();
    for(const s of [-1,1]){curve(c,[[0,-120],[s*50,-88],[s*88,-14],[s*62,68],[0,104]],false);c.strokeStyle='rgba(168,150,72,.55)';c.lineWidth=3;c.stroke();for(let i=0;i<9;i++){const a=-1.2+i*.3;line(c,[[s*Math.cos(a)*92,Math.sin(a)*112],[s*Math.cos(a)*118,Math.sin(a)*138]],'rgba(176,150,76,.22)',2.5);}}
    c.beginPath();c.moveTo(0,-214);c.bezierCurveTo(-12,-150,-7,-90,0,-66);c.bezierCurveTo(7,-90,12,-150,0,-214);fill(c,'rgba(150,132,60,.55)');line(c,[[0,60],[2,140],[0,222]],'rgba(150,132,60,.45)',4);
    for(const s of [-1,1]){curve(c,[[s*4,-56],[s*34,-40],[s*50,2],[s*32,42],[s*5,52],[s*13,0]]);fill(c,lin(c,0,-56,0,52,'#d9c07a','#a98b48'));c.strokeStyle='rgba(120,94,40,.7)';c.lineWidth=2;c.stroke();c.save();c.translate(s*27,3);c.rotate(s*.16);curve(c,[[0,-29],[10,-6],[9,14],[0,24],[-9,14],[-10,-6]]);fill(c,lin(c,-10,-20,10,20,'#a8683a',[.5,'#5e3216'],[1,'#371a0c']));line(c,[[-4,-14],[-5,6]],'rgba(255,214,170,.6)',2.6);c.restore();}
    c.restore();curve(c,APPLE);c.strokeStyle='#8f1d28';c.lineWidth=8;c.stroke();c.strokeStyle='#e5413a';c.lineWidth=5;c.stroke();
    c.beginPath();c.moveTo(-2,-206);c.bezierCurveTo(-6,-240,2,-262,18,-284);c.strokeStyle='#4e2f1a';c.lineWidth=15;c.stroke();c.strokeStyle='#9a6a42';c.lineWidth=8;c.stroke();
    curve(c,[[10,-250],[50,-302],[112,-316],[162,-292],[112,-254],[58,-244]]);fill(c,lin(c,20,-310,140,-250,'#b5e07a',[.5,'#58a94c'],[1,'#256b3a']));line(c,[[14,-250],[70,-276],[154,-292]],'rgba(232,255,200,.7)',2.5);for(let i=0;i<4;i++){line(c,[[52+i*24,-268-i*6],[66+i*24,-296+i*4]],'rgba(232,255,200,.35)',1.6);line(c,[[52+i*24,-268-i*6],[74+i*22,-256-i*8]],'rgba(232,255,200,.35)',1.6);}
    return q;}
  const LENS={r:82,y:196,ex:556,ax:724};
  function lensLayer(factory,kind){const R=LENS.r,q=factory(R*4,R*4),c=q.getContext('2d');c.scale(2,2);c.translate(R,R);disc(c,0,0,R-2);c.clip();c.rotate(kind?-.5:.6);const r=rng(kind?4:6),arc=(rr,col)=>{c.beginPath();c.arc(0,300+rr*-1,300,0,TAU);fill(c,col);};
    c.fillStyle=kind?'#12303a':'#0b2140';c.fillRect(-150,-150,300,300);
    if(!kind){c.fillStyle=lin(c,0,-90,0,-16,'rgba(90,190,255,0)','rgba(120,210,255,.75)');c.fillRect(-150,-100,300,130);arc(22,lin(c,0,-22,0,22,'#c9ffd8',[.45,'#5df09b'],[1,'#17a07a']));for(let i=0;i<26;i++){const x=-80+r()*160;disc(c,x,x*x/600-14+r()*26,1.4+r()*2.2);fill(c,i%2?'rgba(255,255,226,.85)':'rgba(8,92,70,.7)');}arc(-22,lin(c,0,22,0,90,'#8b6a4e','#43323a'));for(let i=0;i<40;i++){disc(c,-80+r()*160,34+r()*60,1+r()*3,.8+r());fill(c,'rgba(240,214,176,.22)');}}
    else{arc(22,lin(c,0,-22,0,22,'#ffb08a',[.25,'#ee4a3c'],[1,'#a91c2a']));for(let i=0;i<22;i++){const x=-80+r()*160;disc(c,x,x*x/600-12+r()*24,1.5+r()*1.4);fill(c,'rgba(255,232,170,.75)');}arc(-22,lin(c,0,22,0,90,'#fff3c8','#ead08c'));for(let y=0;y<5;y++)for(let x=-6;x<7;x++){disc(c,x*15+(y&1?7:0),38+y*13+x*x*.4,7.4,6.2);c.strokeStyle='rgba(176,140,66,.42)';c.lineWidth=1.3;c.stroke();}}
    return q;}
  function spaceLayer(factory){const q=factory(WIDTH,HEIGHT),c=q.getContext('2d');c.fillStyle=lin(c,0,0,WIDTH,HEIGHT,'#081626',[.5,'#0c2234'],[1,'#0b2a30']);c.fillRect(0,0,WIDTH,HEIGHT);glow(c,300,374,620,'60,140,210',.20);glow(c,980,374,560,'214,120,80',.12);const r=rng(21);for(let i=0;i<240;i++){const s=r();disc(c,r()*WIDTH,r()*HEIGHT,.5+s*s*1.5);fill(c,`rgba(${i%5?'226,240,255':'255,232,190'},${.18+.6*r()})`);}return q;}

  class Renderer {
    constructor(canvas,assets,options={}){
      this.canvas=canvas;this.ctx=canvas.getContext('2d');this.assets=assets;
      this.factory=options.createCanvas||((w,h)=>{const c=canvas.ownerDocument.createElement('canvas');c.width=w;c.height=h;return c;});
      this.mode='software';this.globe=null;this.error=null;this.key='';this.store={};
      if(options.renderer!=='software')try{this.globe=createWebGL(this.factory(1920,1080),assets.earth);this.mode='webgl';}catch(error){this.error=error;}
      if(!this.globe)this.useSoftware();
      const c=this.ctx;c.lineCap=c.lineJoin='round';this.clouds=[1.7,6.2,12.4].map(s=>cloudSprite(this.factory,s));
      this.once('sky',skyLayer);this.once('relief',relief);this.once('inset',insetLayer);
    }
    once(key,make){return this.store[key]||(this.store[key]=make(this.factory));}
    textLayer(en){const k=en?'en':'zh';return this.once('text-'+k,f=>{const q=f(1920,1080),c=q.getContext('2d');c.scale(1.5,1.5);sectionText(c,en);return q;});}
    refreshText(){delete this.store['text-en'];delete this.store['text-zh'];}
    useSoftware(){try{this.globe=softwareGlobe(this.factory(960,540),this.assets.earth,this.factory);this.mode='software';}catch(error){this.error=error;this.globe=null;this.mode='still';}this.key='';}
    drawGlobe(s){
      const c=this.ctx;
      if(this.globe){const key=[s.center.x,s.center.y,s.radius,s.longitude,s.latitude].join();
        try{if(key!==this.key){this.globe.render(s);this.key=key;}}catch(error){this.error=error;this.globe.destroy();this.useSoftware();if(this.globe)this.globe.render(s);}
        if(this.globe){c.drawImage(this.globe.canvas,0,0,WIDTH,HEIGHT);return;}}
      if(this.assets.fallback)c.drawImage(this.assets.fallback,s.center.x-s.radius,s.center.y-s.radius,2*s.radius,2*s.radius);
    }
    drawSection(s,o,probe){
      const c=this.ctx,t=o.clock,en=o.lang==='en',zoom=Math.exp(Math.log(5)*(1-s.habitatOut)),QX=636;c.save();c.globalAlpha*=s.sectionAlpha;
      if(s.retreat>0){c.translate(s.center.x,s.surfaceY);c.scale(s.scale,s.scale);c.translate(-WIDTH/2,-SEA);}
      else{c.translate(QX,SEA);c.scale(zoom,zoom);c.translate(-QX,-SEA);}
      const e=smooth(0,.09,s.retreat),win=()=>{c.beginPath();c.roundRect(mix(0,290,e),mix(0,10,e),mix(WIDTH,700,e),mix(HEIGHT,700,e),350*e);};
      c.save();win();c.clip();
      c.drawImage(this.store.sky,0,0);
      [[0,250,1.0,9,0],[1,205,.72,6,420],[2,292,1.15,12,820],[1,300,.8,14,1230]].forEach(([k,y,z,sp,x])=>{const w=300*z,q=mod(x-t*sp,WIDTH+w)-w;c.globalAlpha=s.sectionAlpha*.92;c.drawImage(this.clouds[k],q,y-60*z,w,120*z);});c.globalAlpha=s.sectionAlpha;
      c.drawImage(this.store.relief,0,0,WIDTH,HEIGHT);
      // sinking "marine snow" and sparks of living light in the dark water
      const r=rng(3);for(let i=0;i<60;i++){const x=700+r()*570,y=SEA+22+mod(r()*320+t*(2+r()*3),320),bed=yOf(heightAt(SEABED,x))-5;if(y>bed)continue;const lit=i%6===0&&y>SEA+70;c.globalAlpha=s.sectionAlpha*(lit?.35+.35*Math.sin(t*1.7+i*2):.26);disc(c,x+3*Math.sin(t*.5+i),y,lit?2:1.1);fill(c,lit?'#7dfff0':'#dcecf2');}c.globalAlpha=s.sectionAlpha;
      // bacteria on the floor of the trench
      for(let i=0;i<26;i++){disc(c,962+i*5.6+3*Math.sin(i*4),yOf(-10.9)+1+1.6*Math.sin(i*2.3),2.3,1.3,i);fill(c,i%3?'rgba(255,214,120,.8)':'rgba(140,255,214,.8)');}
      const near=o0=>s.labels>0&&Math.abs(probe-o0.km)<(o0.km<0&&o0.km>-2?.27:.75),hot=LIFE.filter(near);
      // the probe's line lies behind animals and labels, so it never strikes through a word
      if(s.labels>0){const y=yOf(probe);c.save();c.globalAlpha=s.labels*s.sectionAlpha;c.setLineDash([16,8]);line(c,[[132,y],[WIDTH,y]],'rgba(255,224,102,.30)',9);line(c,[[132,y],[WIDTH,y]],C.yellow,2.5);c.restore();}
      for(const a of LIFE){
        const y=yOf(a.km)-(a.draw===amphipod?13:0);if(hot.includes(a))glow(c,a.x,y,a.r*1.35,'255,232,120',.62*s.labels);
        if(a.draw===goose){for(const [dx,dy,k] of [[-128,20,.5],[-92,-21,.44]]){c.save();c.translate(a.x+dx,y+dy);c.scale(k,k);goose(c,t+dx);c.restore();}}
        c.save();c.translate(a.x,y+(a.km<0&&a.km>-9?2.2*Math.sin(t*.9+a.x):0));c.scale(a.k,a.k);a.draw(c,t);c.restore();
        if(a.draw===amphipod)for(const [dx,k,p] of [[58,.62,1.4],[98,-.52,3]]){c.save();c.translate(a.x+dx,y+4);c.scale(k,Math.abs(k));amphipod(c,t,p);c.restore();}
      }
      inset(c,this.store.inset,t);
      if(s.labels>0){
        c.save();c.globalAlpha=s.labels*s.sectionAlpha;c.drawImage(this.textLayer(en),0,0,WIDTH,HEIGHT);for(const a of hot)lifeLabel(c,a,en,true);
        const y=yOf(probe);
        glow(c,132,y,34,'255,224,102',.55);disc(c,132,y,17);fill(c,C.yellow);c.strokeStyle=C.ink;c.lineWidth=2.5;c.stroke();for(const d of [-1,1]){c.beginPath();c.moveTo(132,y+d*12);c.lineTo(126,y+d*4);c.lineTo(138,y+d*4);c.closePath();fill(c,C.ink);}
        probePanel(c,probe,en,1);c.restore();}
      c.restore();if(s.retreat>0){win();this.rim(e);}
      c.restore();
    }
    drawFinale(s,o){
      const c=this.ctx,en=o.lang==='en',tr=(a,b)=>en?b:a,t=o.clock;
      if(s.marker>0&&this.mode!=='still'){const p=project(s,TAIWAN.lon,TAIWAN.lat);if(p.z>.12){c.save();c.globalAlpha=s.marker*smooth(.12,.35,p.z);for(let i=0;i<2;i++){const u=mod(t/2.4+i/2);disc(c,p.x,p.y,14+u*26);c.strokeStyle=`rgba(255,224,102,${.85*(1-u)})`;c.lineWidth=3;c.stroke();}disc(c,p.x,p.y,14);c.strokeStyle=C.yellow;c.lineWidth=3;c.stroke();line(c,[[p.x+11,p.y+10],[p.x+34,p.y+34]],C.yellow,3);text(c,tr('臺灣','Taiwan'),p.x+38,p.y+48,34,C.yellow);c.restore();}}
      const a=s.appleAlpha;if(a<=0)return;
      c.save();c.globalAlpha=a;const cx=APPLE_X+70*(1-a),q=this.once('apple',appleLayer);
      c.save();c.translate(cx,EARTH_Y);c.scale(.94+.06*a,.94+.06*a);glow(c,0,10,340,'255,170,120',.20);c.drawImage(q,-300,-330);c.restore();
      const b=smooth(.35,1,a);c.globalAlpha=b;
      for(const k of [0,1]){const x=k?LENS.ax:LENS.ex,y=LENS.y,rim=k?[APPLE_X-140,EARTH_Y-237]:[EARTH_X+R1*.5,EARTH_Y-R1*.866],q=this.once('lens'+k,f=>lensLayer(f,k));
        // sight lines from a small ring on the rim to the big lens
        const d=Math.hypot(rim[0]-x,rim[1]-y),n=[-(rim[1]-y)/d,(rim[0]-x)/d];for(const e of [-1,1])line(c,[[rim[0]+n[0]*9*e,rim[1]+n[1]*9*e],[x+n[0]*LENS.r*.8*e,y+n[1]*LENS.r*.8*e]],'rgba(255,224,102,.75)',2);disc(c,rim[0],rim[1],10);c.strokeStyle=C.yellow;c.lineWidth=2.5;c.stroke();
        c.drawImage(q,x-LENS.r,y-LENS.r,LENS.r*2,LENS.r*2);disc(c,x,y,LENS.r);c.strokeStyle='rgba(8,22,34,.8)';c.lineWidth=9;c.stroke();c.strokeStyle=C.white;c.lineWidth=4.5;c.stroke();
        text(c,k?tr('果皮','Peel'):tr('生物圈','Biosphere'),k?x+4:x-4,y-LENS.r-24,30,k?'#ffb199':C.green,'center');}
      plaque(c,634,306,'right',[[tr('約 20 km','≈ 20 km'),C.green,30]]);plaque(c,646,306,'left',[[tr('約 0.16 毫米','≈ 0.16 mm'),'#ffb199',30]]);
      text(c,tr('比例相同','Same ratio'),640,356,30,C.yellow,'center');
      text(c,tr('縮成蘋果大小：直徑 10 公分','Shrunk to an apple: 10 cm across'),APPLE_X-4,657,30,C.white,'center');text(c,tr('果皮示意・厚度放大','Peel illustration · thickness enlarged'),APPLE_X-4,696,28,C.soft,'center',500);
      c.restore();
    }
    // Streaks along the line of sight while the camera rushes back.
    rush(u,x,y){if(u<=0||u>=1)return;const c=this.ctx,k=Math.sin(u*Math.PI),r=rng(17);c.save();c.globalAlpha=.30*k;c.lineCap='round';for(let i=0;i<54;i++){const a=r()*TAU,v=mod(1.6-u*2.1+r()),d=90+v*v*820,l=26+150*v*k;c.beginPath();c.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d*.8);c.lineTo(x+Math.cos(a)*(d+l),y+Math.sin(a)*(d+l)*.8);c.strokeStyle=i%3?'#eafcff':'#ffe9a8';c.lineWidth=1+v*3;c.stroke();}c.restore();}
    rim(e){const c=this.ctx;c.strokeStyle=`rgba(8,26,34,${.55*e})`;c.lineWidth=22;c.stroke();c.strokeStyle=`rgba(236,252,246,${.95*e})`;c.lineWidth=9;c.stroke();}
    // A round window that starts larger than the screen and shrinks to a dot at (x,y).
    porthole(p,small,x,y,paint){const c=this.ctx,z=Math.exp(-Math.log(small)*p),px=mix(WIDTH/2,x,smooth(0,.55,p)),py=mix(HEIGHT/2,y,smooth(0,.55,p)),e=smooth(0,.16,p),hw=mix(WIDTH/2,350,e),hh=mix(HEIGHT/2,350,e),shape=()=>{c.beginPath();c.roundRect(-hw,-hh,hw*2,hh*2,350*e);};c.save();c.globalAlpha*=1-smooth(.88,1,p);c.translate(px,py);c.scale(z,z);
      if(p>0){shape();c.save();c.clip();}c.translate(-WIDTH/2,-HEIGHT/2);paint(c);if(p>0){c.restore();shape();this.rim(e);}c.restore();}
    draw(time,yaw=0,pitch=0,o={}){
      const s=sceneAt(time,yaw,pitch),c=this.ctx;o={clock:s.time,lang:'zh',probe:null,...o};const probe=o.probe===null?s.sweep:o.probe;s.probe=probe;
      c.save();c.setTransform(this.canvas.width/WIDTH,0,0,this.canvas.height/HEIGHT,0,0);c.globalAlpha=1;c.fillStyle='#0b1a20';c.fillRect(0,0,WIDTH,HEIGHT);
      if(s.retreat>0){c.drawImage(this.once('space',spaceLayer),0,0);this.drawGlobe(s);}
      if(s.sectionAlpha>0)this.drawSection(s,o,probe);
      if(s.microOut>0&&s.habitatOut<1){ // the photograph: first rushed out of its own water, later into the coast
        const im=this.assets.habitat,z=Math.exp(Math.log(7)*(1-s.microOut))*mix(1.05,1,clamp((s.time-3.9)/2)),PX=WIDTH*.27,PY=HEIGHT*.66,paint=q=>{q.save();q.translate(PX,PY);q.scale(z,z);q.translate(-PX,-PY);const k=Math.max(WIDTH/im.width,HEIGHT/im.height),w=im.width*k,h=im.height*k;q.drawImage(im,(WIDTH-w)/2,(HEIGHT-h)/2,w,h);q.restore();};
        if(s.habitatOut>0)this.porthole(s.habitatOut,60,636,SEA,paint);else{paint(c);c.fillStyle=(()=>{const g=c.createRadialGradient(640,340,260,640,340,800);g.addColorStop(0,'rgba(11,26,21,0)');g.addColorStop(1,'rgba(11,26,21,.42)');return g;})();c.fillRect(0,0,WIDTH,HEIGHT);}
        if(s.microOut<1||s.habitatOut>0)this.rush(s.habitatOut>0?s.habitatOut:s.microOut,s.habitatOut>0?636:PX,s.habitatOut>0?SEA:PY);}
      if(s.microOut<1){const back=this.once('pond',f=>{const q=f(WIDTH,HEIGHT);pondBackdrop(q.getContext('2d'));return q;}),show=1-smooth(2.45,2.8,s.time);this.porthole(s.microOut,150,WIDTH*.27,HEIGHT*.66,q=>microFrame(q,back,o.clock,show,o.lang));}
      if(s.retreat>.02)this.drawFinale(s,o);
      if(s.retreat>.02&&s.retreat<.98)this.rush(smooth(.02,.98,s.retreat),s.center.x,Math.min(s.center.y,s.surfaceY+240));
      c.restore();return s;
    }
    destroy(){this.globe?.destroy();this.store={};}
  }

  function mount(options={}) {
    const doc=options.document||root.document;
    const section=typeof options.target==='string'?doc.querySelector(options.target):(options.target||doc.getElementById('biosphere'));
    if(!section)throw new Error('BiosphereCinema: #biosphere was not found');
    if(sessions.has(section))return sessions.get(section);
    const oldBoard=section.querySelector('.board'),oldLead=section.querySelector(':scope > .lead');
    const base=options.assetBase||new URL('biosphere_cinema_1011_v1/',scriptURL||doc.baseURI).href;
    const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
    const tr=(zh,en)=>doc.documentElement.lang.startsWith('en')?en:zh;
    const label=(node,zh,en)=>{node.dataset.zh=zh;node.dataset.en=en;node.textContent=tr(zh,en);return node;};
    const button=(cls,zh,en)=>{const n=label(make('button',cls),zh,en);n.type='button';return n;};
    const shell=make('section','bc-shell');shell.setAttribute('aria-label',tr('從小生命拉遠到地球','From microscopic life to Earth'));
    shell.style.setProperty('--ar','1.77777778');
    const header=make('div','bc-heading'),heading=label(make('h3'),'把鏡頭慢慢拉遠','Pull the camera back');
    const headTools=make('div','bc-head-tools'),full=button('bc-button bc-full-button','⛶ 全螢幕','⛶ Full screen');
    const language=make('div','bc-language'),zh=button('bc-button','中文','中文'),en=button('bc-button','EN','EN');
    language.append(zh,en);headTools.append(language,full);header.append(heading,headTools);
    const selectors=make('div','bc-shots');selectors.setAttribute('role','group');
    const shotButtons=SHOTS.map((shot,i)=>{const b=button('bc-shot',shot.zh,shot.en);b.addEventListener('click',()=>{pause();seek(shot.at);live=true;wake();});selectors.append(b);return b;});
    const view=make('div','bc-view'),stage=make('div','bc-stage'),canvas=make('canvas','bc-canvas');canvas.width=1920;canvas.height=1080;
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',tr('四鏡頭尺度旅行，解說在圖下方','Four-shot scale journey. Explanation follows the image.'));
    const badges=make('div','bc-badges'),tag=make('span','bc-image-tag'),scaleLabel=make('span','bc-scale-tag');badges.append(tag,scaleLabel);
    // The section's ruler: a slim strip on the axis plus the dashed line itself can be dragged; elsewhere the page still scrolls.
    const strip=make('div','bc-probe-strip'),grab=make('div','bc-probe-grab');strip.tabIndex=0;strip.setAttribute('role','slider');strip.setAttribute('aria-orientation','vertical');strip.setAttribute('aria-valuemin',String(PROBE_MIN*1000));strip.setAttribute('aria-valuemax',String(PROBE_MAX*1000));
    const loading=label(make('div','bc-loading'),'正在準備真實影像…','Preparing the real imagery…');loading.setAttribute('role','status');
    const errorBox=make('div','bc-error');errorBox.hidden=true;
    const errorText=make('p'),retry=button('bc-button','重新載入影像','Retry images');errorBox.append(errorText,retry);
    const hint=label(make('span','bc-drag-hint'),'拖曳地球，換個角度看看','Drag Earth to look around');hint.hidden=true;
    stage.append(canvas,badges,strip,grab,loading,errorBox,hint);
    const caption=make('div','bc-caption'),title=make('h4'),body=make('p');caption.append(title,body);
    const probeTools=make('div','bc-probe-tools'),probeLabel=label(make('span'),'拖曳黃線，或直接點：','Drag the yellow line, or tap:');probeTools.append(probeLabel);
    const probeButtons=[10,0,-10].map(alt=>{const b=button('bc-button',alt===0?'海平面':`${alt>0?'+':'−'}10 km`,alt===0?'Sea level':`${alt>0?'+':'−'}10 km`);b.addEventListener('click',()=>setProbe(alt));probeTools.append(b);return b;});
    caption.append(probeTools);view.append(stage,caption);
    const transport=make('div','bc-transport'),play=button('bc-button bc-play','▶ 播放拉遠','▶ Play journey'),replay=button('bc-button','↺ 重播','↺ Replay');
    const sliderLabel=make('label','bc-slider-label'),sliderText=label(make('span'),'鏡頭進度','Camera timeline'),slider=make('input','bc-timeline');slider.type='range';slider.min='0';slider.max=String(DURATION);slider.step='.05';slider.value='0';
    sliderLabel.append(sliderText,slider);const clockText=make('output','bc-clock');transport.append(play,sliderLabel,clockText,replay);
    const sources=make('details','bc-sources');sources.append(label(make('summary'),'影像來源與尺度說明','Image sources and scale notes'));
    const disclosure=label(make('p'),'這是手繪圖、實拍照片與衛星資料串成的尺度旅行模型，並非從同一隻生物連續拍攝到太空。草履蟲與剖面裡的生物是依構造手繪的示意圖，大小經過放大，不可用畫面直接量測。剖面的高度按真實比例；地球紋理是衛星合成資料，為了看清楚已把海洋與陸地調亮；運鏡、剖面與光影由本教材製作。','This scale-transition model joins drawings, a photograph and satellite data; it is not one continuous recording from an organism to space. The paramecium and the animals in the section are hand-drawn from their known structure and enlarged, so do not measure them on screen. Heights in the section are to scale. Earth uses a satellite mosaic, brightened for visibility; the camera, section and lighting are educational rendering.');sources.append(disclosure);
    const credits=[
      {name:['綠頭鴨與濕地水面','Mallard and wetland'],author:'CEKeech',url:'https://commons.wikimedia.org/wiki/File:On_a_Golden_Pond,_230821_DSCN1974.jpg',license:'CC0 1.0',legal:'https://creativecommons.org/publicdomain/zero/1.0/'},
      {name:['地球：Blue Marble Next Generation，2004 年 7 月','Earth: Blue Marble Next Generation, July 2004'],author:'NASA Earth Observatory / Reto Stöckli',url:'https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/',license:['NASA 影像使用規範','NASA image-use guidelines'],legal:'https://www.nasa.gov/nasa-brand-center/images-and-media/'}
    ];
    for(const c of credits){const p=make('p'),a=label(make('a'),...c.name);a.href=c.url;a.target='_blank';a.rel='noopener';const l=make('a');l.href=c.legal;l.target='_blank';l.rel='noopener';if(Array.isArray(c.license))label(l,...c.license);else l.textContent=c.license;p.append(a,doc.createTextNode(' · '+c.author+' · '),l);sources.append(p);}
    sources.append(label(make('p'),'鴨與濕地的照片等比例縮圖，顯示時有裁切、平移與縮放，未重畫。地球紋理投影至球面，並加上照明與大氣光暈。','The mallard photograph is proportionally resized, then cropped, panned and zoomed; it is not redrawn. The Earth texture is projected onto a lit sphere with an added atmospheric glow.'));
    sources.append(label(make('p'),'蘋果剖面為本教材繪製的比例比喻，非實拍；果皮邊緣放大示意，不是厚度量測。換算：20 ÷ 12,742 × 100 mm ≈ 0.16 mm。','The apple cutaway is an original educational illustration, not a photograph. Its rim is enlarged, not measured. Scale conversion: 20 ÷ 12,742 × 100 mm ≈ 0.16 mm.'));
    const meanSource=make('p'),meanLink=label(make('a'),'地球平均半徑資料：NASA Earth Fact Sheet','Mean-radius data: NASA Earth Fact Sheet');meanLink.href='https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html';meanLink.target='_blank';meanLink.rel='noopener';meanSource.append(meanLink);sources.append(meanSource);
    shell.append(header,selectors,view,transport,sources);
    // Preserve every old ID for paintBio()/language switching and preserve event handlers.
    const oldState=oldBoard?{hidden:oldBoard.hidden,inert:oldBoard.inert,aria:oldBoard.getAttribute('aria-hidden')}:null;
    const leadHidden=oldLead?.hidden;
    if(oldBoard){oldBoard.before(shell);oldBoard.hidden=true;oldBoard.inert=true;oldBoard.setAttribute('aria-hidden','true');oldBoard.classList.add('bc-legacy-board');}else section.append(shell);
    if(oldLead)oldLead.hidden=true;
    let renderer=null,time=0,playing=false,raf=0,lastStamp=0,lastDraw=0,probe=null,live=false,clock=0,autoPlayed=false,yaw=0,pitch=0,disposed=false,loadVersion=0;
    let isFull=false,origin=null,focusBefore=null,overflowBefore='',nativeEntered=false,fullRevision=0;
    const removers=[];
    function listen(n,type,fn,options){n.addEventListener(type,fn,options);removers.push(()=>n.removeEventListener(type,fn,options));}
    const reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)');
    function active(){const cover=doc.getElementById('introScreen');return !doc.hidden&&!section.hidden&&(!cover||cover.hidden||cover.style.display==='none')&&shell.isConnected;}
    const en_=()=>doc.documentElement.lang.startsWith('en');
    let shown='',probeKm=PROBE_MAX;
    // draw() touches the canvas only; paint() also refreshes captions, buttons and the timeline.
    function draw(){const s=renderer?renderer.draw(time,yaw,pitch,{probe,clock,lang:en_()?'en':'zh'}):sceneAt(time,yaw,pitch);probeKm=s.probe??s.sweep;grab.style.top=(yOf(probeKm)/HEIGHT*100)+'%';return s;}
    function paint(){
      const s=draw(),shot=SHOTS[s.shot],pulling=s.retreat>0&&time<17.6,key=[s.shot,pulling,en_(),playing,isFull].join();
      if(key!==shown){shown=key;
        label(title,...shot.title);label(body,...shot.text);label(tag,...shot.tag);label(scaleLabel,...shot.scale);
        if(pulling){
          label(tag,'持續拉遠 · 厚度一路按比例','Pulling back · Always to scale');
          if(s.shot===3){
            label(title,'越退越遠，薄層越難看見','Pull back: the living layer becomes harder to see');
            label(body,'鏡頭正從局部退到整顆地球，生物圈的厚度一路按真實比例縮小。最後停住，比較這個範圍與地球的大小。','The camera pulls from a local view to the whole Earth, and the biosphere shrinks at its true scale all the way. The final shot holds so you can compare the layer with the planet.');
          }
        }
        for(let i=0;i<4;i++){shotButtons[i].classList.toggle('active',i===s.shot);shotButtons[i].setAttribute('aria-pressed',String(i===s.shot));}
        label(play,playing?'Ⅱ 暫停':'▶ 播放拉遠',playing?'Ⅱ Pause':'▶ Play journey');play.setAttribute('aria-pressed',String(playing));fit();
      }
      const probing=s.shot===2&&s.labels>.5&&!!renderer;strip.hidden=grab.hidden=!probing;probeTools.hidden=s.shot!==2;
      strip.setAttribute('aria-valuenow',String(Math.round(probeKm*1000)));strip.setAttribute('aria-valuetext',tr(`${metres(probeKm)} 公尺，${zoneAt(probeKm)[1][0]}`,`${metres(probeKm)} m, ${zoneAt(probeKm)[1][1]}`));
      probeButtons.forEach((b,i)=>{const on=Math.abs([10,0,-10][i]-probeKm)<.05;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
      hint.hidden=time<18.2||playing||renderer?.mode==='still'||!renderer;
      slider.value=String(time);slider.setAttribute('aria-valuetext',`${tr(shot.zh,shot.en)} · ${Math.floor(time)} / ${DURATION} ${tr('秒','seconds')}`);
      clockText.textContent=`${String(Math.floor(time)).padStart(2,'0')} / ${DURATION} s`;
      if(renderer)shell.dataset.renderer=renderer.mode;
    }
    function setProbe(km){const s=sceneAt(time);if(playing||s.shot!==2||s.labels<1){pause();time=clamp(time,8,13.8);}probe=clamp(Math.round(km*20)/20,PROBE_MIN,PROBE_MAX);live=true;paint();wake();}
    function pause(){playing=false;live=false;if(raf)root.cancelAnimationFrame(raf);raf=0;lastStamp=0;paint();}
    function seek(value){time=clamp(Number(value)||0,0,DURATION);probe=null;if(!playing)clock=time;paint();}
    // One requestAnimationFrame for everything: the film while playing, and the gentle swimming/flapping
    // ("live") after a shot button, a probe move or the end of the film. Pausing freezes both.
    function animate(stamp){
      raf=0;if(disposed||!(playing||live))return;if(!active()){pause();return;}
      const dt=lastStamp?Math.max(0,(stamp-lastStamp)/1000):0;lastStamp=stamp;clock+=Math.min(dt,.25);
      if(playing)time=Math.min(DURATION,time+dt);
      const interval=renderer?.mode==='software'?80:30,ended=playing&&time>=DURATION;
      if(ended){playing=false;live=!still();}
      if(ended||stamp-lastDraw>=interval){if(playing||ended)paint();else draw();lastDraw=stamp;}
      wake();
    }
    function still(){return !!reduced?.matches;}
    function wake(){if(still())live=false;if(!raf&&!disposed&&renderer&&(playing||live)&&active())raf=root.requestAnimationFrame(animate);}
    function start(){if(!renderer||!active())return;if(playing)return;if(time>=DURATION){time=0;clock=0;yaw=0;pitch=0;}probe=null;playing=true;live=false;lastStamp=0;paint();wake();}
    // Student mode: entering this tab plays the journey once from the beginning.
    function autoplay(){if(!active()){if(section.hidden)autoPlayed=false;return;}if(autoPlayed||!renderer)return;autoPlayed=true;if(still()||doc.body.classList.contains('mode-teacher')||playing)return;yaw=0;pitch=0;seek(0);start();}
    function fit(){
      if(!isFull)return;const h=view.clientHeight-caption.offsetHeight-12;if(h>0)stage.style.setProperty('--bc-available-h',h+'px');
    }
    function exitNative(){const native=doc.fullscreenElement||doc.webkitFullscreenElement;if(native!==shell)return;const exit=doc.exitFullscreen||doc.webkitExitFullscreen;try{Promise.resolve(exit?.call(doc)).catch(()=>{});}catch{}}
    function closeFull(){
      if(!isFull)return;isFull=false;nativeEntered=false;fullRevision++;shell.classList.remove('bc-full');shell.removeAttribute('aria-modal');shell.setAttribute('role','region');
      stage.style.removeProperty('--bc-available-h');doc.body.style.overflow=overflowBefore;exitNative();
      if(origin?.parentNode){origin.replaceWith(shell);origin=null;}label(full,'⛶ 全螢幕','⛶ Full screen');full.setAttribute('aria-pressed','false');focusBefore?.focus?.({preventScroll:true});
    }
    function openFull(){
      if(isFull)return;isFull=true;const revision=++fullRevision;focusBefore=doc.activeElement;overflowBefore=doc.body.style.overflow;
      origin=doc.createComment('Biosphere cinema fullscreen return');shell.before(origin);doc.body.append(shell);doc.body.style.overflow='hidden';
      shell.classList.add('bc-full');shell.setAttribute('role','dialog');shell.setAttribute('aria-modal','true');label(full,'✕ 離開全螢幕','✕ Exit full screen');full.setAttribute('aria-pressed','true');full.focus({preventScroll:true});fit();
      const request=shell.requestFullscreen||shell.webkitRequestFullscreen;
      try{Promise.resolve(request?.call(shell)).then(()=>{
        if(!isFull){exitNative();return;}
        // A delayed response from an older opening must not close a newer session.
        if(revision!==fullRevision)return;
        nativeEntered=(doc.fullscreenElement||doc.webkitFullscreenElement)===shell;fit();
      }).catch(()=>{});}catch{}
    }
    function syncLanguage(){
      for(const n of shell.querySelectorAll('[data-zh][data-en]'))n.textContent=tr(n.dataset.zh,n.dataset.en);
      // A translated label must not remove its nested input.
      if(!slider.isConnected)sliderLabel.append(slider);
      label(full,isFull?'✕ 離開全螢幕':'⛶ 全螢幕',isFull?'✕ Exit full screen':'⛶ Full screen');
      shell.setAttribute('aria-label',tr('從小生命拉遠到地球','From microscopic life to Earth'));
      canvas.setAttribute('aria-label',tr('四鏡頭尺度旅行，解說在圖下方','Four-shot scale journey. Explanation follows the image.'));
      zh.setAttribute('aria-pressed',String(!doc.documentElement.lang.startsWith('en')));en.setAttribute('aria-pressed',String(doc.documentElement.lang.startsWith('en')));strip.setAttribute('aria-label',tr('探測點高度','Probe height'));shown='';paint();
    }
    function setLanguage(next){const host=doc.getElementById(next==='en'?'langEn':'langZh');if(host)host.click();else doc.documentElement.lang=next==='en'?'en':'zh-Hant';syncLanguage();}
    const imageFiles={habitat:'mallard_1920.jpg',earth:'earth_july_4096.jpg',fallback:'earth_globe_fallback.png'};
    function loadImage(file){return new Promise((resolve,reject)=>{const image=new root.Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error(file));image.src=new URL(file,base).href;});}
    async function load(){
      const version=++loadVersion;pause();loading.hidden=false;errorBox.hidden=true;play.disabled=true;replay.disabled=true;
      try{
        const pairs=await Promise.all(Object.entries(imageFiles).map(async([key,file])=>[key,await loadImage(file)]));
        if(disposed||version!==loadVersion)return;
        renderer?.destroy();renderer=new Renderer(canvas,Object.fromEntries(pairs));loading.hidden=true;play.disabled=false;replay.disabled=false;shell.dataset.ready='true';paint();autoplay();
        doc.fonts?.ready?.then(()=>{if(!disposed&&renderer){renderer.refreshText();paint();}});
        return controller;
      }catch(error){
        if(disposed||version!==loadVersion)return;loading.hidden=true;errorBox.hidden=false;shell.dataset.ready='error';
        label(errorText,'影像尚未載入，無法播放這段尺度旅行。請確認素材檔案已放入網站，再重新載入。','An image did not load, so this journey cannot play. Check that the assets are present on the website, then retry.');
        shell.dataset.loadError=error.message;return null;
      }
    }
    listen(play,'click',()=>playing?pause():start());listen(replay,'click',()=>{pause();yaw=0;pitch=0;seek(0);start();});
    listen(slider,'input',()=>{const requested=Number(slider.value);pause();seek(requested);});listen(full,'click',()=>isFull?closeFull():openFull());listen(retry,'click',load);
    listen(zh,'click',()=>setLanguage('zh'));listen(en,'click',()=>setLanguage('en'));
    let drag=null,probing=null;
    const kmAt=e=>{const r=stage.getBoundingClientRect();return (SEA-(e.clientY-r.top)/Math.max(1,r.height)*HEIGHT)/PX_KM;}; // ratio only, so TV zoom cancels out
    for(const n of [strip,grab]){
      listen(n,'pointerdown',e=>{if(e.button)return;e.preventDefault();probing=e.pointerId;n.setPointerCapture?.(e.pointerId);strip.focus({preventScroll:true});setProbe(kmAt(e));});
      listen(n,'pointermove',e=>{if(probing===e.pointerId)setProbe(kmAt(e));});
      for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(n,event,()=>{probing=null;});
    }
    listen(strip,'keydown',e=>{const step={ArrowUp:.5,ArrowDown:-.5,PageUp:2,PageDown:-2}[e.key];if(step){e.preventDefault();setProbe(probeKm+step);}else if(e.key==='Home'||e.key==='End'){e.preventDefault();setProbe(e.key==='Home'?PROBE_MAX:PROBE_MIN);}});
    listen(canvas,'click',e=>{const s=sceneAt(time);if(s.shot===2&&s.labels>.5)setProbe(kmAt(e));});
    listen(canvas,'pointerdown',e=>{if(time<17.6)return;pause();drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId};canvas.setPointerCapture?.(e.pointerId);});
    listen(canvas,'pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const r=canvas.getBoundingClientRect();yaw=drag.yaw-(e.clientX-drag.x)/Math.max(1,r.width)*4.4;pitch=clamp(drag.pitch+(e.clientY-drag.y)/Math.max(1,r.height)*2.2,-1.9,1.1);draw();});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,event,()=>{if(drag){drag=null;live=true;wake();}});
    listen(doc,'keydown',e=>{
      if(!isFull)return;if(e.key==='Escape'){e.preventDefault();closeFull();return;}
      if(e.key==='Tab'){
        const all=[...shell.querySelectorAll('button,input,a[href],summary')].filter(n=>!n.disabled&&n.getClientRects().length),first=all[0],last=all.at(-1);
        if(e.shiftKey&&doc.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&doc.activeElement===last){e.preventDefault();first?.focus();}
      }
    });
    for(const event of ['fullscreenchange','webkitfullscreenchange'])listen(doc,event,()=>{const native=doc.fullscreenElement||doc.webkitFullscreenElement;if(native===shell){nativeEntered=true;fit();}else if(isFull&&nativeEntered)closeFull();});
    listen(doc,'visibilitychange',()=>{if(!active())pause();});listen(root,'resize',fit,{passive:true});listen(root,'pagehide',()=>{pause();closeFull();});
    const observers=[];
    if(root.MutationObserver){
      const langObserver=new root.MutationObserver(syncLanguage);langObserver.observe(doc.documentElement,{attributes:true,attributeFilter:['lang']});observers.push(langObserver);
      const visibilityObserver=new root.MutationObserver(()=>{if(!active()){pause();closeFull();}autoplay();});visibilityObserver.observe(section,{attributes:true,attributeFilter:['hidden','class','style']});const cover=doc.getElementById('introScreen');if(cover)visibilityObserver.observe(cover,{attributes:true,attributeFilter:['hidden','style','class']});observers.push(visibilityObserver);
    }
    if(root.ResizeObserver){const observer=new root.ResizeObserver(fit);observer.observe(view);observer.observe(caption);observers.push(observer);}
    if(reduced)listen(reduced,'change',()=>{if(still())pause();});
    const controller={element:shell,canvas,seek,play:start,pause,setLanguage,openFullscreen:openFull,closeFullscreen:closeFull,
      get state(){return {time,playing,renderer:renderer?.mode||'loading',fullscreen:isFull,shot:sceneAt(time).shot,probe:probeKm,live};},
      destroy(){pause();closeFull();disposed=true;loadVersion++;renderer?.destroy();removers.forEach(remove=>remove());observers.forEach(o=>o.disconnect());shell.remove();if(oldBoard){oldBoard.hidden=oldState.hidden;oldBoard.inert=oldState.inert;oldBoard.classList.remove('bc-legacy-board');if(oldState.aria===null)oldBoard.removeAttribute('aria-hidden');else oldBoard.setAttribute('aria-hidden',oldState.aria);}if(oldLead)oldLead.hidden=leadHidden;sessions.delete(section);}
    };
    sessions.set(section,controller);syncLanguage();controller.ready=load();return controller;
  }
  const api={mount,Renderer,sceneAt,project,SHOTS,LIFE,ZONES,WIDTH,HEIGHT,DURATION,EARTH_KM,APPLE_DIAMETER_MM,APPLE_LAYER_MM,VERTEX,FRAGMENT,softwareGlobe};
  root.BiosphereCinema=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis==='object'?globalThis:this);
