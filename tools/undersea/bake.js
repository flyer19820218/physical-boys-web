/* ---------------------------------------------------------------------------
   BakeLib：小型軟體 3D 繪圖器。載入時把城堡、岩石、珊瑚真的「蓋成 3D 模型」
   再打燈、算陰影，烤成一張張貼圖；之後每一幀只搬貼圖，所以 iPad 不會卡。
   整個函式會被轉成字串丟進 Web Worker，因此不可引用外面的變數。
--------------------------------------------------------------------------- */
function BakeLib(){
  const {sin,cos,abs,floor,sqrt,min,max,exp,pow,PI,atan2}=Math, TAU=PI*2;
  const asn=Math.asin,clamp=(x,a,b)=>x<a?a:x>b?b:x, sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  const PM=new Uint8Array(1024),PV=new Float32Array(1024);{let s=12345;const nx=()=>(s=(s*16807)%2147483647)/2147483647;const a=[];for(let i=0;i<256;i++)a[i]=i;for(let i=255;i>0;i--){const j=(nx()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}for(let i=0;i<1024;i++)PM[i]=a[i&255];for(let i=0;i<256;i++)PV[i]=PV[i+256]=PV[i+512]=PV[i+768]=nx()}
  const h3=(x,y,z)=>PV[PM[PM[x&255]+(y&255)]+(z&255)];
  function noise(x,y,z){const X=floor(x),Y=floor(y),Z=floor(z);x-=X;y-=Y;z-=Z;
    const u=x*x*(3-2*x),v=y*y*(3-2*y),w=z*z*(3-2*z);
    const a=h3(X,Y,Z),b=h3(X+1,Y,Z),c=h3(X,Y+1,Z),d=h3(X+1,Y+1,Z),
          e=h3(X,Y,Z+1),f=h3(X+1,Y,Z+1),g=h3(X,Y+1,Z+1),h=h3(X+1,Y+1,Z+1);
    const p=a+(b-a)*u,q=c+(d-c)*u,r=e+(f-e)*u,s=g+(h-g)*u,m=p+(q-p)*v,n=r+(s-r)*v;return m+(n-m)*w}
  const fbm=(x,y,z)=>noise(x,y,z)*.55+noise(x*2.1+7,y*2.1,z*2.1)*.29+noise(x*4.3,y*4.3+3,z*4.3)*.16;
  function rng(s){return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}

  /* ---------- 網格 ---------- */
  function Mesh(){
    const V=[],mats=[],M=[];let T=[1,0,0,0, 0,1,0,0, 0,0,1,0];
    const marks={},glows=[];
    const pt=(x,y,z)=>[T[0]*x+T[1]*y+T[2]*z+T[3],T[4]*x+T[5]*y+T[6]*z+T[7],T[8]*x+T[9]*y+T[10]*z+T[11]];
    const dir=(x,y,z)=>{const a=T[0]*x+T[1]*y+T[2]*z,b=T[4]*x+T[5]*y+T[6]*z,c=T[8]*x+T[9]*y+T[10]*z,l=sqrt(a*a+b*b+c*c)||1;return[a/l,b/l,c/l]};
    const vec=(x,y,z)=>[T[0]*x+T[1]*y+T[2]*z,T[4]*x+T[5]*y+T[6]*z,T[8]*x+T[9]*y+T[10]*z];
    function mid(m){let i=mats.indexOf(m);if(i<0){i=mats.length;mats.push(m)}return i}
    const m={V,mats,M,marks,glows,
      at(x,y,z,o,fn){const S=T;o=o||{};const s=o.s||1,a=o.ry||0,b=o.rx||0,c=o.rz||0,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cc=cos(c),sc=sin(c);
        // R = Rz * Ry * Rx
        const R=[cc*ca,cc*sa*sb-sc*cb,cc*sa*cb+sc*sb, sc*ca,sc*sa*sb+cc*cb,sc*sa*cb-cc*sb, -sa,ca*sb,ca*cb].map(q=>q*s);
        const N=[];for(let i=0;i<3;i++){for(let j=0;j<3;j++)N[i*4+j]=S[i*4]*R[j]+S[i*4+1]*R[3+j]+S[i*4+2]*R[6+j];
          N[i*4+3]=S[i*4]*x+S[i*4+1]*y+S[i*4+2]*z+S[i*4+3]}
        T=N;fn();T=S},
      // 每個頂點 8 個數：位置、法線、貼圖座標
      tri(a,b,c,na,nb,nc,ua,ub,uc,mat){const k=mid(mat);for(const[q,n,u]of[[a,na,ua],[b,nb,ub],[c,nc,uc]]){const p=pt(q[0],q[1],q[2]),d=dir(n[0],n[1],n[2]);V.push(p[0],p[1],p[2],d[0],d[1],d[2],u[0],u[1])}M.push(k)},
      quad(a,b,c,d,mat,ua,ub,uc,ud,n){if(!n){const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]]}
        ua=ua||[0,0];ub=ub||[1,0];uc=uc||[1,1];ud=ud||[0,1];
        m.tri(a,b,c,n,n,n,ua,ub,uc,mat);m.tri(a,c,d,n,n,n,ua,uc,ud,mat)},
      box(cx,cy,cz,w,h,d,mat){const x0=cx-w/2,x1=cx+w/2,y0=cy,y1=cy+h,z0=cz-d/2,z1=cz+d/2;
        m.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],mat,[x0,y0],[x1,y0],[x1,y1],[x0,y1]);
        m.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],mat,[x0,y0],[x1,y0],[x1,y1],[x0,y1]);
        m.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],mat,[z0,y0],[z1,y0],[z1,y1],[z0,y1]);
        m.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],mat,[z0,y0],[z1,y0],[z1,y1],[z0,y1]);
        m.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],mat,[x0,z0],[x1,z0],[x1,z1],[x0,z1])},
      // 旋轉體：prof = [[r,y],...]
      lathe(prof,seg,mat,o){o=o||{};const a0=o.a0||0,a1=o.a1||TAU,rf=o.rf;let R=0;for(const p of prof)R=max(R,p[0]);
        const nr=prof.map((p,i)=>{const q=prof[max(0,i-1)],r=prof[min(prof.length-1,i+1)];return[r[1]-q[1],q[0]-r[0]]});
        let v=0;for(let i=0;i<prof.length-1;i++){const p=prof[i],q=prof[i+1],dl=Math.hypot(q[0]-p[0],q[1]-p[1]);if(dl<1e-6)continue;
          const fn=[q[1]-p[1],p[0]-q[0]],n0=o.smooth?nr[i]:fn,n1=o.smooth?nr[i+1]:fn;
          for(let s=0;s<seg;s++){const A=a0+(a1-a0)*s/seg,B=a0+(a1-a0)*(s+1)/seg,ca=cos(A),sa=sin(A),cb=cos(B),sb=sin(B);
            const f0=rf?rf(A):1,f1=rf?rf(B):1;let da=0,db=0;if(rf){da=(rf(A+.01)-rf(A-.01))/.02;db=(rf(B+.01)-rf(B-.01))/.02}
            const N=(c,s,n,d)=>{const l=Math.hypot(n[0],n[1])||1,k=n[0]/l;return[(c*k+s*d*k),n[1]/l,(s*k-c*d*k)]};
            const P=(c,s,r,f)=>[c*r[0]*f,r[1],s*r[0]*f];
            const a=P(ca,sa,p,f0),b=P(cb,sb,p,f1),c=P(cb,sb,q,f1),d=P(ca,sa,q,f0),u0=A*R,u1=B*R;
            m.tri(a,b,c,N(ca,sa,n0,da),N(cb,sb,n0,db),N(cb,sb,n1,db),[u0,v],[u1,v],[u1,v+dl],mat);
            m.tri(a,c,d,N(ca,sa,n0,da),N(cb,sb,n1,db),N(ca,sa,n1,da),[u0,v],[u1,v+dl],[u0,v+dl],mat)}
          v+=dl}},
      // 兩條輪廓之間的帶狀面＋厚度（齒輪、拱框）；inner 省略＝實心
      extrude(out,inn,z0,z1,mat,closed,side){const n=out.length;side=side||mat;const L=closed?n:n-1;
        let cx=0,cy=0;if(!inn){for(const p of out){cx+=p[0]/n;cy+=p[1]/n}}
        for(let i=0;i<L;i++){const a=out[i],b=out[(i+1)%n];
          if(inn){const c=inn[(i+1)%n],d=inn[i];m.quad([a[0],a[1],z1],[b[0],b[1],z1],[c[0],c[1],z1],[d[0],d[1],z1],mat,a,b,c,d,[0,0,1]);
            m.quad([d[0],d[1],z1],[c[0],c[1],z1],[c[0],c[1],z0],[d[0],d[1],z0],side,[0,0],[1,0],[1,1],[0,1])}
          else m.tri([a[0],a[1],z1],[b[0],b[1],z1],[cx,cy,z1],[0,0,1],[0,0,1],[0,0,1],a,b,[cx,cy],mat);
          m.quad([a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1],side,[0,0],[1,0],[1,1],[0,1],[b[1]-a[1],a[0]-b[0],0])}},
      tube(path,rad,seg,mat){for(let i=0;i<path.length-1;i++){const p=path[i],q=path[i+1],d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1;d[0]/=l;d[1]/=l;d[2]/=l;
          let s=abs(d[1])<.9?[0,1,0]:[1,0,0];let a=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]],al=Math.hypot(...a);a=a.map(x=>x/al);
          const b=[d[1]*a[2]-d[2]*a[1],d[2]*a[0]-d[0]*a[2],d[0]*a[1]-d[1]*a[0]],r0=typeof rad=='number'?rad:rad[i],r1=typeof rad=='number'?rad:rad[i+1];
          for(let k=0;k<seg;k++){const A=k/seg*TAU,B=(k+1)/seg*TAU,na=[0,1,2].map(j=>a[j]*cos(A)+b[j]*sin(A)),nb=[0,1,2].map(j=>a[j]*cos(B)+b[j]*sin(B));
            const f=(o,n,r)=>[o[0]+n[0]*r,o[1]+n[1]*r,o[2]+n[2]*r];
            m.tri(f(p,na,r0),f(p,nb,r0),f(q,nb,r1),na,nb,nb,[A,0],[B,0],[B,1],mat);m.tri(f(p,na,r0),f(q,nb,r1),f(q,na,r1),na,nb,na,[A,0],[B,1],[A,1],mat)}}},
      ball(r,mat,seg){const p=[],n=seg||14;for(let i=0;i<=n;i++){const a=-PI/2+PI*i/n;p.push([cos(a)*r,sin(a)*r])}m.lathe(p,n*2,mat,{smooth:1})},
      // 凹凸岩塊
      rock(rx,ry,rz,seed,mat,amp,freq){amp=amp==null?.35:amp;freq=freq||1.3;const A=26,B=40,P=[];
        for(let i=0;i<=A;i++){P[i]=[];for(let j=0;j<=B;j++){const a=-PI/2+PI*i/A,b=TAU*(j%B)/B,x=cos(a)*cos(b),y=sin(a),z=cos(a)*sin(b);
          const n=fbm(x*freq+seed,y*freq+seed*1.7,z*freq),q=abs(noise(x*2.6+seed,y*2.6,z*2.6+seed)-.5)*2,k=1-amp+amp*1.5*n+amp*.5*q;P[i][j]=[x*rx*k,y*ry*k,z*rz*k]}}
        const nn=(i,j)=>{const a=P[min(A,i+1)][j],b=P[max(0,i-1)][j],c=P[i][(j+1)%B],d=P[i][(j+B-1)%B],e=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],f=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];
          return[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]].map(q=>q+1e-7)};
        for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=P[i][j],b=P[i][j+1],c=P[i+1][j+1],d=P[i+1][j],na=nn(i,j),nb=nn(i,(j+1)%B),nc=nn(i+1,(j+1)%B),nd=nn(i+1,j);
          m.tri(a,b,c,na,nb,nc,[0,0],[1,0],[1,1],mat);m.tri(a,c,d,na,nc,nd,[0,0],[1,1],[0,1],mat)}},
      mark(name,w,h){marks[name]={p:pt(0,0,0),u:vec(1,0,0),v:vec(0,1,0),n:vec(0,0,1),w,h}},
      glow(r,c,k){glows.push({p:pt(0,0,.12),n:dir(0,0,1),r,c,k:k==null?1:k})}
    };return m}

  /* ---------- 常用零件 ---------- */
  function archPts(w,h,n){n=n||14;const r=w/2,p=[[-r,0],[-r,(h-r)*.5]];for(let i=0;i<=n;i++){const a=PI-PI*i/n;p.push([cos(a)*r,h-r+sin(a)*r])}p.push([r,(h-r)*.5],[r,0]);return p}
  function gearPts(R,T,dep,n){const p=[];for(let i=0;i<T;i++)for(let k=0;k<n;k++){const f=k/n,a=(i+f)/T*TAU;
      const h=f<.10?f/.10:f<.40?1:f<.50?1-(f-.40)/.10:0;p.push([cos(a)*(R-dep+dep*2*h*.5*2*.5+dep*h*.0),sin(a)*(R-dep+dep*h)])}
    return p.map((q,i)=>{const f=(i%n)/n,a=(floor(i/n)+f)/T*TAU,h=f<.10?f/.10:f<.40?1:f<.50?1-(f-.40)/.10:0,r=R-dep+dep*h*2;return[cos(a)*r,sin(a)*r]})}
  const circ=(r,n)=>Array.from({length:n},(_,i)=>[cos(i/n*TAU)*r,sin(i/n*TAU)*r]);
  function win(m,w,h,frame,glass,t){t=t||w*.2;m.extrude(archPts(w+t*2,h+t),archPts(w,h),0,t*.8,frame,false);
    const a=archPts(w,h);let i;for(i=0;i<a.length-1;i++){const p=a[i],q=a[i+1];m.tri([p[0],p[1],.02],[q[0],q[1],.02],[0,h*.4,.02],[0,0,1],[0,0,1],[0,0,1],[p[0]/w*2,p[1]/h],[q[0]/w*2,q[1]/h],[0,.4],glass)}
    m.tri([-w/2,0,.02],[w/2,0,.02],[0,h*.4,.02],[0,0,1],[0,0,1],[0,0,1],[-1,0],[1,0],[0,.4],glass);
    m.box(0,-t*.9,t*.45,w+t*2.6,t*.8,t*1.5,frame);
    if(!glass.off)m.at(0,h*.5,0,0,()=>m.glow(max(w,h)*1.5,glass.c,.55))}
  // 圓塔上第 a 角度的窗（a=0 朝正前方）
  const onRound=(m,r,a,y,fn)=>m.at(sin(a)*r,y,cos(a)*r,{ry:a},fn);
  function gate(m,w,h,frame,glass,t){t=t||w*.14;
    m.extrude(archPts(w+t*2,h+t),archPts(w,h),-.1,t*1.1,frame,false);
    for(let k=0;k<9;k++){const a=PI*(k+.5)/9;m.at(cos(a)*(w/2+t*.55),h-w/2+sin(a)*(w/2+t*.55),t*1.05,{rz:a-PI/2},()=>m.box(0,-t*.5,0,(w/2+t*.5)*PI/9*.86,t*1.05,t*.5,frame))}
    const a=archPts(w,h);for(let i=0;i<a.length-1;i++){const p=a[i],q=a[i+1];m.tri([p[0],p[1],.03],[q[0],q[1],.03],[0,h*.4,.03],[0,0,1],[0,0,1],[0,0,1],[p[0]/w*2,p[1]/h],[q[0]/w*2,q[1]/h],[0,.4],glass)}
    m.tri([-w/2,0,.03],[w/2,0,.03],[0,h*.4,.03],[0,0,1],[0,0,1],[0,0,1],[-1,0],[1,0],[0,.4],glass);
    m.at(0,0,.06,0,()=>m.mark('gate',w,h));if(!glass.off)m.at(0,h*.4,0,0,()=>m.glow(h*1.5,glass.c,.8))}

  /* ---------- 材質：t 0石 1金屬 2亮窗 3水晶 4岩 5珊瑚 6玻璃罩 7門內光 ---------- */
  const stone=(c,bw,bh,o)=>Object.assign({t:0,c,bw:bw||.62,bh:bh||.3,moss:.7},o||{});
  const metal=c=>({t:1,c}), lamp=(c,k,o)=>Object.assign({t:2,c,k:k||1.6},o||{}), rockM=(c,moss)=>({t:4,c,moss:moss==null?.6:moss}), coralM=(c,c2)=>({t:5,c,c2:c2||c});

  /* ---------- 模型 ---------- */
  const MODELS={};
  const GOLD=[.72,.44,.13], BRASS=[.80,.50,.16], SANDST=[.50,.38,.21], WARM=[1,.56,.15];

  // 物理館：列柱神殿＋沉沒鐘塔
  MODELS.phys=m=>{
    const st=stone(SANDST,.8,.36),st2=stone([.60,.46,.25],1.1,.5),g=metal(GOLD),w=lamp(WARM,2.1),dk=stone([.22,.17,.11],.6,.3),R=rng(7);
    const col=(x,z,h,r,broken)=>m.at(x,0,z,0,()=>{m.box(0,0,0,r*2.7,.18,r*2.7,st2);
      m.lathe([[r*1.22,.18],[r*1.22,.28],[r*1.02,.36]],20,st2,{smooth:1});
      m.lathe([[r,.36],[r*.98,h*.4],[r*.86,h-.42]],80,stone([.62,.48,.27],9,.86,{moss:.5}),{smooth:1,rf:a=>1-.07*abs(sin(a*8))});
      if(!broken){m.lathe([[r*.86,h-.42],[r*1.0,h-.34],[r*1.0,h-.3],[r*1.35,h-.14],[r*1.35,h-.12]],22,g,{smooth:1});m.box(0,h-.12,0,r*2.9,.14,r*2.9,st2)}
      else m.at(0,h-.42,0,{rz:.25},()=>m.rock(r*.9,.2,r*.9,3,st2,.5,3))});
    // 台階
    m.box(0,0,0,10.2,.36,6.8,st2);m.box(0,.36,-.1,9.4,.34,6.1,st2);m.box(0,.70,-.2,8.6,.34,5.4,st2);
    m.at(0,1.04,0,0,()=>{
      m.box(0,0,-.75,7.0,3.5,3.0,st);                                   // 內殿
      for(const x of[-3.7,-2.35,-1.28,1.28,2.35,3.7])col(x,1.9,3.5,.30);
      for(const z of[.55,-.9,-2.3]){col(-3.75,z,3.5,.30);col(3.75,z,3.5,.30)}
      for(const x of[-2.35,2.35])m.at(x,.95,.76,0,()=>win(m,.62,1.45,st2,w));
      m.at(0,0,.78,0,()=>gate(m,1.72,2.75,g,{t:7,c:WARM}));
      m.box(0,3.5,-.3,8.7,.34,5.2,st2);m.box(0,3.84,-.3,8.4,.36,4.95,st);
      for(let i=0;i<14;i++)m.box(-3.9+i*.6,3.86,2.2,.26,.3,.1,g);        // 簷飾
      m.box(0,4.20,-.3,8.9,.16,5.3,st2);
      // 山牆
      m.at(0,4.36,0,0,()=>{m.extrude([[-4.3,0],[4.3,0],[0,1.42]],null,-2.6,2.0,st,true);
        m.at(-2.15,.71,2.12,{rz:.319},()=>m.box(0,-.02,0,4.72,.2,.5,g));m.at(2.15,.71,2.12,{rz:-.319},()=>m.box(0,-.02,0,4.72,.2,.5,g));
        m.at(0,.52,2.02,0,()=>{m.extrude(circ(.40,30),circ(.29,30),0,.12,g,true);m.at(0,0,.03,0,()=>{for(let i=0;i<30;i++){const a=i/30*TAU,b=(i+1)/30*TAU;m.tri([cos(a)*.3,sin(a)*.3,0],[cos(b)*.3,sin(b)*.3,0],[0,0,0],[0,0,1],[0,0,1],[0,0,1],[2,.5],[2,.5],[0,.3],w)}m.glow(.9,WARM,.7)})})});
    });
    // 鐘塔（微微傾斜，像沉沒時歪了一點）
    m.at(.15,4.6,-1.4,{rz:-.045,s:.84},()=>{
      m.box(0,0,0,3.1,7.4,3.0,st);
      for(const x of[-1.5,1.5])for(const z of[-1.42,1.42])m.box(x,0,z,.42,7.4,.42,st2);
      m.box(0,1.0,0,3.5,.2,3.4,g);
      // 擺錘室
      m.at(0,1.95,1.52,0,()=>{m.extrude(archPts(1.72,2.5),archPts(1.36,2.3),0,.24,g,false);const a=archPts(1.36,2.3);
        const gl=lamp([.95,.55,.18],.75,{plain:1});for(let i=0;i<a.length-1;i++)m.tri([...a[i],.02],[...a[i+1],.02],[0,1,.02],[0,0,1],[0,0,1],[0,0,1],[a[i][0]*1.4,a[i][1]/2.3],[a[i+1][0]*1.4,a[i+1][1]/2.3],[0,.4],gl);
        m.tri([-.68,0,.02],[.68,0,.02],[0,1,.02],[0,0,1],[0,0,1],[0,0,1],[-1,0],[1,0],[0,.4],gl);
        m.at(0,2.12,.2,0,()=>m.mark('pend',1,1.7));m.at(0,1,0,0,()=>m.glow(2.0,WARM,.5))});
      // 鐘面
      m.at(0,5.95,1.52,0,()=>{m.extrude(circ(1.36,60),circ(1.12,60),0,.3,g,true);m.extrude(circ(1.12,60),circ(1.05,60),0,.2,metal([.4,.2,.05]),true);
        const f=lamp([1,.74,.36],1.5,{plain:1});for(let i=0;i<48;i++){const a=i/48*TAU,b=(i+1)/48*TAU;m.tri([cos(a)*1.08,sin(a)*1.08,.03],[cos(b)*1.08,sin(b)*1.08,.03],[0,0,.03],[0,0,1],[0,0,1],[0,0,1],[1.25,.6],[1.25,.6],[0,.2],f)}
        const ink=stone([.05,.03,.02],9,9,{moss:0});for(let i=0;i<12;i++)m.at(0,0,.06,{rz:i/12*TAU},()=>m.box(0,.80,0,i%3?.06:.12,i%3?.14:.22,.04,ink));
        m.at(0,0,.1,{rz:1.0},()=>m.box(0,-.12,0,.11,.72,.05,ink));m.at(0,0,.14,{rz:-1.03},()=>m.box(0,-.15,0,.08,1.0,.05,ink));m.at(0,0,.16,0,()=>m.ball(.1,g,8));
        m.glow(2.9,[1,.74,.38],.75)});
      for(const s of[-1,1])m.at(s*1.56,2.2,0,{ry:s*PI/2},()=>win(m,.6,1.5,st2,w));
      for(const s of[-1,1])m.at(s*1.56,5.0,0,{ry:s*PI/2},()=>win(m,.6,1.1,st2,w));
      m.box(0,7.4,0,3.7,.22,3.6,g);m.box(0,7.62,0,3.4,.24,3.3,st2);
      // 鐘樓與尖頂
      m.at(0,7.86,0,0,()=>{m.box(0,0,0,1.5,1.35,1.5,lamp([1,.6,.2],.9,{plain:1}));for(const x of[-1.15,0,1.15])for(const z of[-1.1,1.1])if(x||z>0)m.at(x,0,z,0,()=>m.lathe([[.17,0],[.13,.12],[.12,1.2],[.19,1.35]],14,st2,{smooth:1}));
        m.at(0,.7,1.0,0,()=>m.glow(1.9,WARM,.8));
        m.box(0,1.35,0,3.2,.2,3.1,g);
        const rf=stone([.20,.34,.30],.5,.24,{moss:.4});const q=[[1.5,1.55],[.78,2.3],[.34,3.3],[.05,4.5]];
        for(let i=0;i<3;i++)for(let k=0;k<4;k++){const a=k*PI/2+PI/4,b=a+PI/2,p=(r,y,t)=>[cos(t)*r*1.35,y,sin(t)*r*1.35];m.quad(p(q[i][0],q[i][1],b),p(q[i][0],q[i][1],a),p(q[i+1][0],q[i+1][1],a),p(q[i+1][0],q[i+1][1],b),rf,[-q[i][0],q[i][1]],[q[i][0],q[i][1]],[q[i+1][0],q[i+1][1]],[-q[i+1][0],q[i+1][1]])}
        m.at(0,4.6,0,0,()=>{m.ball(.2,g,10);m.mark('beacon',1,1);m.glow(1.2,[1,.8,.5],.8)})});
      // 外掛齒輪的軸座
      m.at(-1.55,3.9,1.0,0,()=>m.at(-1.02,.55,.5,0,()=>{m.at(0,0,-.4,0,()=>m.extrude(circ(.3,16),null,-.5,.35,st2,true));m.mark('g1',1,1)}));
      m.box(-2.0,4.25,.9,1.3,.4,.6,st2);
      m.box(-2.0,6.42,.9,1.3,.34,.5,st2);m.at(-2.57,6.5875,1.5,0,()=>{m.at(0,0,-.4,0,()=>m.extrude(circ(.2,16),null,-.5,.35,st2,true));m.mark('g2',1,1)});
    });
    // 斷柱與落石
    m.at(-4.5,.36,2.75,0,()=>col(0,0,2.0,.34,1));
    m.at(4.35,.55,2.95,{rz:1.42,ry:.3},()=>m.lathe([[0,-.9],[.33,-.9],[.31,.9],[0,.9]],48,st2,{rf:a=>1-.07*abs(sin(a*8))}));
    for(let i=0;i<12;i++){const x=(R()-.5)*11;m.at(x,.05,3.1+R()*.9,{ry:R()*6},()=>m.rock(.25+R()*.35,.18+R()*.22,.3+R()*.2,i,rockM([.30,.25,.17]),.5,1.6))}
    m.lights=[[-3.4,.9,4.6,WARM,9],[3.4,.9,4.6,WARM,9],[0,1.2,5.2,WARM,8],[-3.2,5.6,2.6,WARM,7],[2.9,5.6,2.4,WARM,7],[-.2,7.2,4.0,[1,.7,.32],5],[0,14,2.6,WARM,4]];
  };

  // 化學館：燒瓶圓頂、圓塔、管線
  MODELS.chem=m=>{
    const C=[.74,.25,.12],C2=[.90,.42,.22],st=stone(C,.62,.3),st2=stone(C2,.9,.4),g=metal([.85,.42,.16]),cu=metal([.55,.24,.12]),W=[1,.42,.13],w=lamp(W,2.0),R=rng(21);
    const dm=stone([.30,.36,.33],.5,.34,{moss:.5});
    const merlon=(r,y,n,s)=>{for(let i=0;i<n;i++)m.at(sin(i/n*TAU)*r,y,cos(i/n*TAU)*r,{ry:i/n*TAU},()=>m.box(0,0,0,s,s*1.05,s*.7,st2))};
    // 玻璃燒瓶：prof 是外輪廓，lv 以下是發亮的藥液
    const flask=(prof,lv,c,name,lip)=>{const G={t:6,c:[.55,.80,.82],k:.62},Lq={t:6,c,k:1.9},lo=[],hi=[];let cutR=0;for(let i=0;i<prof.length;i++){const p=prof[i],q=prof[i-1];if(i&&q[1]<lv&&p[1]>=lv){cutR=q[0]+(p[0]-q[0])*(lv-q[1])/(p[1]-q[1]);lo.push([cutR,lv]);hi.push([cutR,lv])}(p[1]<lv?lo:hi).push(p)}
      m.lathe(lo,48,Lq,{smooth:1});m.lathe(hi,48,G,{smooth:1});m.lathe([[cutR*1.0,lv-.05],[cutR*1.012,lv],[cutR*.99,lv+.05]],48,lamp(c.map(v=>.25+v*.75),1.3,{plain:1}));
      const e=prof[prof.length-1];m.lathe([[e[0],e[1]-.12],[e[0]+lip,e[1]-.08],[e[0]+lip,e[1]+.08],[e[0]*.8,e[1]+.1]],32,g);m.lathe([[e[0]*.9,e[1]+.06],[0,e[1]+.07]],24,lamp(c,1.2,{plain:1}));
      m.at(0,e[1]+.1,0,0,()=>{m.mark(name,1,1);m.glow(e[0]*3,c,.7)});m.at(0,lv*.6,prof[3][0]*.9,0,()=>m.glow(lv*1.5,c,.5))};
    const round=(R,nk,nh)=>{const p=[],a0=-1.15,a1=PI/2-asn(nk/R);for(let i=0;i<=20;i++){const a=a0+(a1-a0)*i/20;p.push([cos(a)*R,sin(a)*R-sin(a0)*R])}const y=p[20][1];p.push([nk,y+.18],[nk*.94,y+nh]);return p};
    const tower=(x,z,r,h,cap,nw)=>m.at(x,0,z,0,()=>{
      m.lathe([[r*1.14,0],[r*1.1,.35],[r,.55],[r*.97,h]],44,st);
      m.lathe([[r*.97,h-.5],[r*1.05,h-.42],[r*1.2,h-.08],[r*1.2,h+.14],[r*.9,h+.14],[0,h+.15]],44,st2);merlon(r*1.13,h+.14,Math.round(r*11),.15*sqrt(r));
      m.lathe([[r*1.0,h*.46],[r*1.06,h*.46+.05],[r*1.06,h*.46+.17],[r*1.0,h*.46+.22]],44,g);
      for(const row of[.18,.60])for(let k=0;k<nw;k++){const a=(k-(nw-1)/2)*.72;onRound(m,r*.985,a,h*row+.15,()=>win(m,.30*sqrt(r)+.05,min(h*.2,.62+.1*r),st2,w))}
      m.at(0,h+.14,0,0,()=>cap(r))});
    const coneTop=r=>{m.lathe([[r*1.0,0],[r*.7,.75],[r*.36,1.8],[r*.02,3.1]],36,dm);m.at(0,3.1,0,0,()=>m.ball(.11,g,8))};
    const stand=r=>{m.lathe([[r*.62,0],[r*.70,.12],[r*.60,.34],[r*.44,.36]],36,g,{smooth:1});for(let i=0;i<8;i++){const a=i/8*TAU+.2;m.tube([[cos(a)*r*.66,.1,sin(a)*r*.66],[cos(a)*r*.86,.62,sin(a)*r*.86],[cos(a)*r*.84,1.0,sin(a)*r*.84]],.055,6,g)}};
    const TEAL=[.10,1,.62],PINK=[1,.16,.50],YEL=[1,.74,.08];
    // 岩座
    m.at(0,-.2,-.2,0,()=>m.rock(6.0,.9,4.2,9,rockM([.26,.17,.12]),.3,1.1));
    m.at(0,.35,0,0,()=>{
      tower(-.2,-1.9,1.95,4.5,r=>{stand(r);m.at(0,.18,0,0,()=>flask(round(1.98,.44,1.35),2.05,TEAL,'f1',.16))},5);
      tower(-3.15,-1.1,1.02,3.9,r=>{m.lathe([[r*.9,0],[r*.92,.14],[r*.8,.2]],32,g);const p=[[r*.86,.12],[r*.98,.2],[r*1.0,.34],[r*.93,.62],[r*.70,1.3],[r*.46,1.95],[r*.27,2.45],[r*.24,2.65],[r*.24,3.15]];flask(p,1.12,PINK,'f2',.1)},2);
      tower(3.0,-1.3,1.06,3.5,r=>{stand(r);m.at(0,.12,0,0,()=>flask(round(1.05,.25,.95),1.0,YEL,'f3',.1))},3);
      tower(1.75,-3.4,.66,7.4,coneTop,2);
      // 冷凝蛇管繞著高塔，曲頸管把蒸氣從大燒瓶導到小燒瓶
      {const q=[];for(let i=0;i<=120;i++){const f=i/120,a=f*TAU*5+1;q.push([1.75+cos(a)*.86,4.7+f*2.3,-3.4+sin(a)*.86])}m.tube(q,.085,7,cu)}
      m.tube([[-.2,9.55,-1.9],[-.1,10.0,-1.85],[.35,10.2,-1.75],[.95,9.95,-1.65],[1.9,8.8,-1.5],[2.6,7.75,-1.35],[2.95,7.2,-1.3],[3.0,6.75,-1.3]],[.2,.21,.2,.18,.15,.13,.12,.12],12,cu);
      // 外城牆
      m.lathe([[4.5,0],[4.4,.4],[4.25,.5],[4.2,2.0]],90,st);m.lathe([[4.2,1.9],[4.42,2.0],[4.42,2.22],[3.9,2.22],[3.9,2.0]],90,st2);merlon(4.28,2.22,44,.27);
      m.lathe([[4.29,1.25],[4.34,1.28],[4.34,1.4],[4.29,1.43]],90,g);
      for(const a of[-1.15,-.80,1.15,1.45,-1.45])onRound(m,4.24,a,.55,()=>win(m,.36,.66,st2,w,.08));
      // 門樓
      m.at(0,0,4.35,0,()=>{for(const s of[-1,1])m.at(s*1.5,0,0,0,()=>{m.lathe([[.62,0],[.58,.3],[.52,.4],[.5,2.9]],30,st);m.lathe([[.5,2.7],[.66,2.9],[.66,3.08],[.4,3.08]],30,st2);m.lathe([[.6,3.08],[.4,3.45],[.02,4.3]],28,dm);m.at(0,4.32,0,0,()=>m.ball(.08,g,8));onRound(m,.51,0,1.7,()=>win(m,.22,.55,st2,w,.06))});
        m.box(0,0,-.1,2.6,3.0,.9,st);m.box(0,3.0,-.1,2.7,.16,1.1,st2);for(let i=0;i<5;i++)m.box(-1+i*.5,3.16,.3,.26,.26,.2,st2);
        m.at(0,0,.36,0,()=>gate(m,1.5,2.25,g,{t:7,c:W}))});
      // 管線
      m.tube([[-4.4,.2,2.0],[-4.75,.9,1.8],[-4.75,2.8,1.4],[-4.4,3.4,.8],[-3.7,3.5,-.3]],.17,12,cu);m.tube([[4.6,.1,1.2],[5.0,.8,.8],[5.0,2.5,.4],[4.6,3.0,-.4],[4.0,3.1,-1.1]],.2,12,cu);
      for(const p of[[-4.75,1.6,1.65],[5.0,1.5,.6]])m.at(...p,0,()=>m.lathe([[.17,0],[.28,0],[.28,.16],[.17,.16]],16,g));
    });
    // 牆腳珊瑚
    for(let i=0;i<16;i++){const a=(R()-.5)*2.7,r=4.9+R()*.6;if(abs(a)<.42)continue;m.at(sin(a)*r,.25,cos(a)*r*.86,0,()=>branch(m,R,[0,0,0],[(R()-.5)*.5,1,(R()-.3)*.4],.45+R()*.35,.1,3,coralM(R()<.5?[.85,.25,.14]:[.9,.42,.30],[1,.7,.5])))}
    for(let i=0;i<9;i++){const a=(R()-.5)*2.8,r=5.2+R()*.7;if(abs(a)<.35)continue;m.at(sin(a)*r,-.05,cos(a)*r*.86,{ry:R()*6},()=>m.rock(.35+R()*.4,.25+R()*.25,.4,i+30,rockM([.28,.19,.14]),.5,1.6))}
    m.lights=[[-4.4,.9,5.6,W,9],[4.4,.9,5.4,W,9],[0,.9,8.2,[1,.6,.3],8],[-3.4,4.6,3.2,[1,.42,.42],7.5],[3.4,4.6,3.0,[1,.66,.26],7.5],[.2,5.6,3.4,[.5,1,.66],6]];
  };
  function branch(m,R,p,d,l,r,n,mat){const L=Math.hypot(...d),q=[p[0]+d[0]/L*l,p[1]+d[1]/L*l,p[2]+d[2]/L*l];m.tube([p,q],[r,r*.72],7,mat);
    if(n<=0){m.at(...q,0,()=>m.ball(r*.85,mat,5));return}
    const k=2+(R()<.45?1:0);for(let i=0;i<k;i++){const a=R()*TAU,s=.45+R()*.5;branch(m,R,q,[d[0]/L+cos(a)*s,d[1]/L+.15,d[2]/L+sin(a)*s*.7],l*(.66+R()*.22),r*.74,n-1,mat)}}

  // 地科館：岩層與水晶
  MODELS.earth=m=>{
    const roc={t:14,c:[.30,.27,.44],c2:[.50,.47,.68]},rocL={t:14,c:[.24,.22,.38],c2:[.44,.38,.58],lava:1},LV=[1,.30,.06];
    const R=rng(5),CY=[.16,.72,.95],BL=[.22,.40,1.0],VI=[.55,.28,1.0],W=[.45,.92,1];
    const cr=(c,c2,k,h)=>({t:3,c,c2:c2||c,k:k||1,h:h||6}),st=stone([.20,.27,.42],.7,.34,{moss:.35}),st2=stone([.32,.42,.60],.9,.4,{moss:.25}),sv=metal([.52,.66,.86]),w=lamp([.36,.86,1],1.8),wv=lamp([.72,.40,1],1.7);
    // 六角柱晶體：r 半徑、h 柱高、tip 尖長
    const shard=(x,y,z,r,h,tip,o,mat,n)=>m.at(x,y,z,o,()=>{n=n||6;const P=(k,R,yy)=>[cos(k/n*TAU+.26)*R,yy,sin(k/n*TAU+.26)*R];
      for(let k=0;k<n;k++){const a=P(k,r*.86,0),b=P(k+1,r*.86,0),c=P(k+1,r,h),d=P(k,r,h),e=[r*.12,h+tip,0];const s=mat;
        m.quad(b,a,d,c,s,[1,0],[-1,0],[-1,h],[1,h]);
        const nn=(()=>{const u=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],v=[e[0]-c[0],e[1]-c[1],e[2]-c[2]];return[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]})();
        m.tri(c,d,e,nn,nn,nn,[1,h],[-1,h],[0,h+tip],s)}});
    // 六角塔（石＋晶窗）戴水晶尖頂
    const tower=(x,z,r,h,tip,c,c2,gl)=>m.at(x,0,z,{ry:PI/6},()=>{const n=6,k0=PI/6,P=(k,q,y)=>[sin(k/n*TAU+k0)*q,y,cos(k/n*TAU+k0)*q];
      const rk=x!=0;const wall=(q0,y0,q1,y1,mat)=>{for(let k=0;k<n;k++){const a=P(k-1,q0,y0),b=P(k,q0,y0),e=P(k,q1,y1),d=P(k-1,q1,y1);m.quad(a,b,e,d,mat,[-q0/2,y0],[q0/2,y0],[q1/2,y1],[-q1/2,y1])}};
      wall(r*1.12,0,r*1.05,.4,st2);wall(r,.4,r*.94,h,rk?roc:cr(c,c2,.55,h));
      for(const f of[.38,.72]){wall(r*1.0,h*f-.1,r*1.12,h*f,sv);wall(r*1.12,h*f,r*1.12,h*f+.13,sv);wall(r*1.12,h*f+.13,r*.96,h*f+.2,sv)}
      wall(r*.94,h-.12,r*1.22,h+.05,sv);wall(r*1.22,h+.05,r*1.22,h+.2,sv);wall(r*1.22,h+.2,r*.8,h+.22,sv);
      for(let k=0;k<n;k++)for(const f of[.10,.46,.79]){const a=k/n*TAU;m.at(sin(a)*r*.86,h*f+.12,cos(a)*r*.86,{ry:a},()=>win(m,r*.34,min(h*.19,1.25),sv,gl||w,r*.07))}
      for(let k=0;k<n;k++){const p=P(k,r*1.1,h+.2);shard(p[0],p[1],p[2],r*.13,.25,.55,0,cr(c,c2,1.2,3))}
      shard(0,h+.2,0,r*.78,tip*.22,tip*.78,{ry:.2},cr(c,c2,1.25,tip))});
    // 一層一層的岩層臺地，裂縫裡透出熔岩微光
    {const rf=a=>1+.05*sin(a*3+1)+.035*sin(a*7+2)+.03*sin(a*13);m.at(0,0,-.2,0,()=>m.lathe([[6.1,-.5],[6.0,.25],[5.62,.34],[5.60,.80],[5.32,.90],[5.34,1.32],[5.02,1.42],[4.98,1.78],[4.6,1.86],[0,1.88]],110,rocL,{rf:a=>rf(a)*(1-.12*abs(sin(a)))}))}
    for(let i=0;i<6;i++)m.box(0,-.1,5.55-i*.28,2.5-i*.06,.42+i*.30,.62,st2); // 石階
    for(const[x,y,z,n]of[[-3.3,.6,4.75,'l1'],[3.5,.8,4.6,'l2'],[-5.2,.7,2.2,'l3'],[5.3,.6,2.3,'l4']])m.at(x,y,z,0,()=>{m.mark(n,1,1);m.glow(1.6,LV,.55)});
    m.at(0,1.7,0,{s:.90},()=>{
      m.lathe([[4.3,.1],[4.3,.5],[0,.5]],6,st2,{a0:PI/6,a1:PI/6+TAU});
      m.at(0,.6,0,0,()=>{
        tower(0,-1.5,1.42,6.0,4.6,CY,BL);tower(-2.35,-.9,.86,4.1,3.0,BL,VI,wv);tower(2.3,-1.0,.92,4.7,3.2,BL,CY);// 六角柱狀節理（玄武岩柱）
        for(const s of[-1,1])for(let i=0;i<7;i++){const x=s*(3.05+(i%3)*.56+(i>2?.28:0)),z=.9-(i/3|0)*.55,h=[1.5,2.3,1.2,2.9,2.0,3.3,2.5][i]*(s<0?1:.86);m.at(x,-.1,z,{ry:.3},()=>{m.lathe([[.31,0],[.31,h],[.27,h+.05],[0,h+.05]],6,roc)});if(i==1||i==5)shard(x,h-.1,z,.2,.35,.95,{rz:-s*.08},cr(i==1?VI:CY,BL,1.2,2))}
        // 前殿：水晶拱門
        m.at(0,0,1.35,0,()=>{m.box(0,0,-.5,3.6,2.5,1.4,st);m.box(0,2.5,-.5,3.9,.2,1.7,sv);
          for(const s of[-1,1]){shard(s*1.72,0,.35,.34,2.9,1.2,0,cr(BL,CY,1.1,4));m.at(s*1.28,1.0,.22,0,()=>win(m,.26,.9,sv,w,.06))}
          for(let i=0;i<7;i++){const f=(i-3)/3;shard(f*1.35,2.65,.1,.2-.03*abs(f),.5+(1-abs(f))*.7,.6+(1-abs(f))*.7,{rz:-f*.3},cr(i%2?VI:CY,BL,1.25,2))}
          m.at(0,0,.24,0,()=>gate(m,1.45,2.05,sv,{t:7,c:W}))});
        m.at(0,0,0,0,()=>{});
      });
      m.at(0,11.3,-1.5,0,()=>{m.mark('spire',1,1);m.glow(1.9,[.6,.95,1],.8)});
    });
    // 外圈晶簇
    const ring=[[-4.9,1.9,.42,1.5,1.1,.35],[-4.3,2.7,.3,.9,.8,.2],[-5.1,.4,.34,2.4,1.3,.3],[4.9,1.7,.44,1.7,1.2,-.34],[4.2,2.8,.3,.8,.9,-.2],[5.2,.3,.36,2.6,1.4,-.28],[-3.2,3.3,.26,.6,.7,.25],[3.1,3.4,.26,.55,.7,-.2],[-4.6,2.2,.2,.7,.6,.6],[4.65,2.2,.22,.8,.6,-.6]];
    ring.forEach((q,i)=>shard(q[0]*1.06,.1,q[1],q[2],q[3],q[4],{rz:q[5],rx:.12},cr([CY,VI,BL][i%3],[BL,CY,VI][i%3],1.15,3)));
    for(let i=0;i<10;i++){const a=(R()-.5)*2.9,r=5.1+R()*.8;if(abs(a)<.35)continue;m.at(sin(a)*r,-.05,cos(a)*r*.8,{ry:R()*6},()=>m.rock(.3+R()*.4,.2+R()*.25,.4,i+50,rockM([.17,.21,.30]),.5,1.6))}
    m.lights=[[-4.2,1.2,5.0,[.35,.6,1],8],[4.2,1.2,5.0,[.5,.5,1],8],[0,2.2,6.4,W,8],[-2.6,7,2.8,[.6,.45,1],7],[2.6,7,2.8,[.4,.6,1],7],[0,10,2.4,W,5],[-4.4,.1,4.6,LV,4.5],[4.6,.1,4.5,LV,4.5]];
  };

  // 生物館：扇貝、螺塔、珊瑚柱與海草；還沒開館，窗是暗的
  MODELS.biolit=m=>MODELS.bio(m,1);   // 有課之後用的亮燈版
  MODELS.bio=(m,lit)=>{
    const R=rng(17),st=stone([.17,.42,.36],.8,.4,{moss:.55}),st2=stone([.30,.58,.49],1.0,.5,{moss:.35}),pearl=coralM([.34,.66,.56],[.80,1,.90]),shell=coralM([.16,.50,.44],[.62,.98,.84]),cor=coralM([.12,.56,.44],[.6,1,.8]),pk=coralM([.66,.34,.44],[1,.72,.74]),leaf=coralM([.08,.34,.16],[.45,.85,.40]),off=lit?lamp([.62,1,.50],1.9):stone([.012,.040,.045],9,9,{moss:0,off:1}),dg=lit?{t:7,c:[.62,1,.50]}:off;
    m.at(0,-.25,-.3,0,()=>m.rock(6.1,.8,4.4,27,rockM([.13,.21,.17],.9),.3,1.2));
    for(const[q,y]of[[5.2,.05],[4.7,.40],[4.2,.75]])m.lathe([[q,y-.2],[q+.06,y+.12],[q-.04,y+.32],[q-.2,y+.36],[0,y+.36]],80,st2,{smooth:0,rf:a=>1+.018*cos(a*18)});
    // 背後的大扇貝
    m.at(0,3.6,-2.5,0,()=>{const P=[],UV=[],N=9;for(let i=0;i<=26;i++){const f=i/26;P[i]=[];UV[i]=[];for(let j=0;j<=150;j++){const u=j/150,a=-.42+u*(PI+.84),rb=abs(cos(u*N*PI)),q=5.3*f*(1+.055*(rb-.5)*f)*(1-.10*pow(abs(u-.5)*2,3));P[i][j]=[cos(a)*q*1.04,sin(a)*q*.98,-.9*f*f+.34*f*rb+.5*sin(f*PI)];UV[i][j]=[u,f]}}grid(m,P,UV,shell,false);
      for(let k=0;k<=N;k++){const a=-.42+k/N*(PI+.84),p=[];for(let i=2;i<=12;i++){const f=i/12,q=5.3*f*.99*(1-.10*pow(abs(k/N-.5)*2,3));p.push([cos(a)*q*1.04,sin(a)*q*.98,-.9*f*f+.36*f+.5*sin(f*PI)])}m.tube(p,.085,7,pearl)}});
    m.at(0,1.11,0,0,()=>{
      // 圓形內殿與海膽殼圓頂
      m.lathe([[2.55,0],[2.5,3.1]],64,st);for(const a of[-1.05,1.05])onRound(m,2.5,a,.9,()=>win(m,.58,1.35,pearl,off));
      m.lathe([[2.5,3.0],[3.75,3.12],[3.85,3.3],[3.85,3.55],[3.5,3.7],[2.9,3.72]],80,st2,{rf:a=>1+.014*cos(a*22)});
      const p=[];for(let i=0;i<=18;i++){const a=PI/2*i/18;p.push([pow(cos(a),.86)*3.05+.02,sin(a)*2.35+3.7])}m.lathe(p,120,cor,{smooth:1,rf:a=>1+.045*cos(a*20)});
      for(let k=0;k<20;k++)for(let i=2;i<16;i+=2){const a=(k+.5)/20*TAU,q=p[i];if(sin(a)<-.2)continue;m.at(cos(a)*q[0]*.965,q[1],sin(a)*q[0]*.965,0,()=>m.ball(.085*(1-i/24),pearl,5))}
      m.at(0,6.0,0,0,()=>{m.lathe([[.72,0],[.5,.2],[.42,.75],[.66,1.05],[.52,1.2],[0,1.22]],36,st2,{smooth:1});for(let k=0;k<11;k++){const a=k/11*TAU;m.tube([[cos(a)*.42,1.05,sin(a)*.42],[cos(a)*.62,1.45,sin(a)*.62],[cos(a+.3)*.95,1.75,sin(a+.3)*.95],[cos(a+.6)*1.02,2.05,sin(a+.6)*1.02]],[.10,.085,.06,.03],7,pk)}});
      // 珊瑚柱：柱頭長成樹枝撐住屋簷
      for(let k=0;k<8;k++){const a=(k-3.5)*.44+(k<4?-.12:.12),x=sin(a)*3.4,z=cos(a)*3.4;m.at(x,0,z,0,()=>{m.lathe([[.46,0],[.34,.16],[.23,.5],[.21,1.5],[.27,2.1]],24,pearl,{smooth:1,rf:q=>1+.08*cos(q*7)});for(let i=0;i<6;i++){const b=i/6*TAU+k;m.tube([[0,1.85,0],[cos(b)*.24,2.35,sin(b)*.24],[cos(b)*.42,2.75,sin(b)*.42],[cos(b)*.46,3.2,sin(b)*.46]],[.15,.115,.09,.08],7,pearl)}})}
      m.at(0,0,2.55,0,()=>{m.box(0,0,-.2,2.3,2.75,.7,st);m.at(0,0,.18,0,()=>gate(m,1.5,2.2,pearl,dg))});
    });
    // 兩座螺塔
    const conch=(x,z,r,h,n)=>m.at(x,.6,z,0,()=>{const p=[[r*1.15,0],[r*1.05,.3]];for(let i=0;i<=n*10;i++){const f=i/(n*10),q=r*pow(1-f,.80);p.push([q*(.80+.24*abs(sin(f*n*PI)))+.03,.3+h*(1-pow(1-f,1.25))])}m.lathe(p,48,cor,{smooth:1,rf:a=>1+.03*cos(a*9)});
      const s=[];for(let i=0;i<=150;i++){const f=i/150*.95,a=f*n*TAU,q=r*pow(1-f,.80)*.99+.03;s.push([cos(a)*q,.3+h*(1-pow(1-f,1.25)),sin(a)*q])}m.tube(s,.075,6,pearl);onRound(m,r*.98,x<0?.25:-.2,.75,()=>win(m,.36,.85,pearl,off))});
    conch(-4.25,-.2,1.18,6.4,8);conch(4.2,-.5,1.05,5.2,7);
    // 攀在牆上的海草與腳下的珊瑚
    const blade=(x,z,h,t,w)=>m.at(x,.1,z,{ry:t},()=>{const A=[],U=[];for(let i=0;i<=18;i++){const f=i/18,c=sin(f*5+x)*.28*f,ww=w*pow(sin(PI*(.12+.86*f)),.8);A[i]=[-1,-.5,0,.5,1].map(s=>[c+s*ww,f*h,.12*(1-s*s)+.2*sin(f*4+x)]);U[i]=[0,.25,.5,.75,1].map(s=>[s,f])}grid(m,A,U,leaf,false)});
    for(let i=0;i<26;i++){const a=(i/25-.5)*2.9,r=4.9+R()*.5;if(abs(a)<.40)continue;blade(sin(a)*r,cos(a)*r*.84,1.0+R()*2.3*min(1,abs(a)),(R()-.5)*.8,.13+R()*.08)}
    for(let i=0;i<12;i++){const a=(i/11-.5)*2.7,r=5.3+R()*.4;if(abs(a)<.42)continue;m.at(sin(a)*r,.0,cos(a)*r*.86,0,()=>branch(m,R,[0,0,0],[(R()-.5)*.5,1,(R()-.3)*.4],.42+R()*.3,.10,3,i%3?cor:pk))}
    const M=[.42,.86,.80],e=lit?1.35:.86;m.lights=[[-4.5,5.5,6.5,M,9*e],[4.8,4.5,6.0,M,8*e],[0,1.0,8.0,[.55,.85,.60],7*e],[0,9.5,4.5,[.40,.80,.85],7*e]]};

  // 化學館旁的熱泉小景：小研究站＋熱泉煙囪
  MODELS.vent=m=>{
    const R=rng(3),hull=stone([.42,.48,.46],1.6,.8,{moss:.25,panel:1}),fr=metal([.62,.66,.62]),or=metal([.9,.42,.12]),W=[1,.72,.34],w=lamp([.75,1,.86],1.7),ho=lamp([1,.36,.08],1.8,{plain:1}),ro=rockM([.25,.20,.16],.45);
    m.at(-.2,-.25,-.4,0,()=>m.rock(5.6,.75,3.6,12,ro,.3,1.2));
    // 煙囪：由下往上愈來愈細的礦物柱
    const chim=(x,z,r,h,s,name)=>m.at(x,.1,z,0,()=>{const p=[];for(let i=0;i<=22;i++){const f=i/22;p.push([r*(1.25-.8*pow(f,.55))*(1+.16*sin(f*23+s)+.10*sin(f*47+s*2)),f*h])}p.push([r*.22,h-.02]);p.push([r*.2,h-.25]);
      m.lathe(p,40,ro,{smooth:1,rf:a=>1+.13*sin(a*3+s)+.09*sin(a*7+s*3)});m.at(0,h-.14,0,0,()=>{m.lathe([[r*.3,0],[0,.02]],16,ho);m.mark(name,1,1);m.glow(1.5,[1,.42,.12],1)});
      for(let k=0;k<4;k++)m.at(cos(k*1.7+s)*r*.75,h*(.15+.13*k),sin(k*1.7+s)*r*.75,{rz:cos(k*1.7+s)*-.5},()=>m.lathe([[r*.3,0],[r*.22,h*.12],[r*.12,h*.2]],12,ro,{smooth:1}))});
    chim(-3.5,-.7,.95,5.4,1,'v1');chim(-2.2,-1.5,.75,3.9,2.4,'v2');chim(-4.5,.6,.6,2.7,4,'v3');
    // 主穹頂
    m.at(1.3,.55,0,0,()=>{
      for(let k=0;k<6;k++){const a=k/6*TAU+.4;m.tube([[cos(a)*1.7,.6,sin(a)*1.7],[cos(a)*2.4,-.5,sin(a)*2.4]],.12,8,fr)}
      m.lathe([[1.9,.2],[2.15,.35],[2.15,.95],[2.0,1.1]],48,hull);m.lathe([[2.16,.55],[2.22,.58],[2.22,.72],[2.16,.75]],48,or);
      const p=[];for(let i=0;i<=14;i++){const a=PI/2*i/14;p.push([cos(a)*1.95,sin(a)*1.85+1.1])}
      m.lathe(p,48,{t:6,c:[.35,.75,.68],k:1},{smooth:1});
      for(let k=0;k<8;k++){const a=k/8*TAU+.2;m.tube(p.map(q=>[cos(a)*q[0]*1.012,q[1]*1.005,sin(a)*q[0]*1.012]),.05,6,fr)}
      for(const j of[4,9]){const q=p[j];m.lathe([[q[0]*1.0,q[1]-.05],[q[0]*1.03,q[1]],[q[0]*.99,q[1]+.05]],48,fr)}
      m.at(0,2.95,0,0,()=>{m.lathe([[.4,0],[.36,.2],[.14,.28],[.05,.4]],20,or);m.tube([[0,.3,0],[0,1.7,0]],.04,6,fr);m.tube([[-.35,1.1,0],[.35,1.1,0]],.025,5,fr);m.at(0,1.75,0,0,()=>{m.ball(.1,ho,7);m.mark('mast',1,1);m.glow(.8,[1,.5,.2],.9)})});
      for(const a of[-1.0,1.0])onRound(m,2.16,a,.42,()=>{m.extrude(circ(.2,18),circ(.14,18),0,.1,fr,true);m.at(0,0,.04,0,()=>{for(let i=0;i<14;i++){const A=i/14*TAU,B=(i+1)/14*TAU;m.tri([cos(A)*.15,sin(A)*.15,0],[cos(B)*.15,sin(B)*.15,0],[0,0,0],[0,0,1],[0,0,1],[0,0,1],[0,.3],[0,.3],[0,.3],w)}m.glow(.5,[.7,1,.86],.7)})});
      // 氣閘門
      m.at(0,-.35,2.1,0,()=>{m.box(0,0,-.2,1.75,1.85,.7,hull);m.box(0,1.85,-.2,1.9,.14,.85,or);m.at(0,.02,.16,0,()=>gate(m,1.05,1.5,fr,{t:7,c:W},.13))});
      m.glow(3.6,[.45,1,.86],.35);
    });
    // 副艙
    m.tube([[2.9,1.1,-.2],[4.3,1.0,.3]],.38,16,hull);
    m.at(4.5,.35,.5,0,()=>{const p=[];for(let i=0;i<=12;i++){const a=-PI*.30+PI*.8*i/12;p.push([cos(a)*.95,sin(a)*.95+.75])}m.lathe(p,32,hull,{smooth:1});m.lathe([[.94,.65],[1.0,.7],[1.0,.84],[.94,.89]],32,or);onRound(m,.9,.1,.95,()=>{m.extrude(circ(.34,22),circ(.25,22),0,.14,fr,true);m.at(0,0,.07,0,()=>{for(let i=0;i<16;i++){const A=i/16*TAU,B=(i+1)/16*TAU;m.tri([cos(A)*.26,sin(A)*.26,0],[cos(B)*.26,sin(B)*.26,0],[0,0,0],[0,0,1],[0,0,1],[0,0,1],[0,.3],[0,.3],[0,.3],w)}m.glow(.9,[.7,1,.86],.8)})});for(const s of[-.6,.6])m.tube([[s,.2,.3],[s*1.5,-.4,.6]],.08,6,fr)});
    for(let i=0;i<14;i++){const x=(R()-.5)*11.5;m.at(x,-.05,2.6+R()*1.0,{ry:R()*6},()=>m.rock(.25+R()*.4,.18+R()*.25,.35,i+80,ro,.5,1.6))}
    m.lights=[[-3.4,.8,3.6,[1,.42,.16],7],[1.4,.9,5.2,W,8],[4.8,2.2,3.4,[.6,1,.85],6],[-3.4,6.4,.8,[1,.4,.12],5],[1.4,4.6,3.4,[.55,1,.86],5]];
  };

  // 大城門（下潛第三個鏡頭用）
  MODELS.wall=m=>{
    const st=stone([.27,.36,.35],1.5,.75,{moss:.9}),s2=stone([.36,.45,.42],2.2,1.1,{moss:.8}),g=metal([.62,.46,.2]),W=[1,.74,.36],n=24,R=rng(8);
    const a=archPts(7,10,n);const outer=a.map(p=>{const x=p[0]/3.5,y=(p[1]-5)/5,k=13/max(abs(x),abs(y),.01);return[clamp(x*k,-13,13),5+clamp(y*k,-13,13)]});outer[0]=[-13,0];outer[outer.length-1]=[13,0];
    m.extrude(outer,a,-1.2,0,st,false);m.box(0,-13,.0,26,13,2,s2);m.box(0,-.35,.8,9.4,.5,2.2,s2);
    m.extrude(archPts(8.5,10.75,n),archPts(7,10,n),-.4,.5,s2,false);
    for(let k=0;k<17;k++){const t=PI*(k+.5)/17;m.at(cos(t)*4.15,6.5+sin(t)*4.15,.5,{rz:t-PI/2},()=>m.box(0,-.75,.1,.86,k==8?2.0:1.45,k==8?1.0:.55,s2))}
    for(const s of[-1,1]){for(let i=0;i<6;i++)m.box(s*4.15,.1+i*1.05,.6,1.35,.96,.6,s2);
      m.at(s*6.6,-.4,1.1,0,()=>{m.box(0,0,0,2.3,.7,2.0,s2);m.lathe([[.95,.7],[.95,.9],[.78,1.1]],36,g,{smooth:1});m.lathe([[.74,1.1],[.72,5],[.64,10.2]],120,s2,{smooth:1,rf:q=>1-.07*abs(sin(q*8))});m.lathe([[.64,10.2],[.8,10.35],[.8,10.45],[1.15,10.95]],36,g,{smooth:1});m.box(0,10.95,0,2.6,.5,2.2,s2);
        m.at(s*-1.45,5.6,.5,0,()=>{m.tube([[s*.9,0,-.5],[0,0,0],[0,.35,.05]],.1,8,g);m.at(0,.85,.05,0,()=>{m.ball(.42,lamp(W,2.2,{plain:1}),12);m.lathe([[.5,-.5],[.3,-.42]],16,g);m.lathe([[.3,.42],[.5,.5],[.1,.8]],16,g);m.glow(4.4,W,1)})})})}
    m.box(0,11.3,.6,19,.55,2.4,s2);m.box(0,11.85,.5,18,.9,2,st);m.box(0,12.75,.7,19.4,.35,2.7,g);
    m.at(0,11.2,1.5,0,()=>{m.extrude(gearPts(1.35,16,.18,8),circ(.85,128),0,.5,g,true);m.at(0,0,.2,0,()=>m.ball(.55,lamp([.6,1,.9],1.3,{plain:1}),12));m.glow(3,[.6,1,.9],.6)});
    for(let i=0;i<9;i++)m.at((i%2?1:-1)*(5.6+i*.62+R()*.5),-1.2+R()*.4,2.4,0,()=>branch(m,R,[0,0,0],[(R()-.5)*.6,1,.2],.9+R()*.5,.17,3,coralM(R()<.5?[1,.26,.16]:[.62,.24,.78],[1,.7,.6])));
    m.at(0,0,0,0,()=>m.mark('gate',7,10));
    m.lights=[[-5.1,6.4,3.4,W,11],[5.1,6.4,3.4,W,11],[0,2,7,[.9,.8,.5],10],[-10,5,5,[.4,.8,.8],9],[10,5,5,[.4,.8,.8],9]];
  };
  // 門板（一對；c=底色 g=金屬色）
  const doorModel=(c,gc,l,cry)=>m=>{const w=7,h=10,p=cry?{t:3,c:c,c2:gc,k:.55,h:9}:stone(c,1.16,20,{moss:.25,panel:1}),g=metal(gc),a=archPts(w,h,24),L=lamp(l,1.7,{plain:1});
    for(let i=0;i<a.length-1;i++)m.tri([a[i][0],a[i][1],0],[a[i+1][0],a[i+1][1],0],[0,4,0],[0,0,1],[0,0,1],[0,0,1],a[i],a[i+1],[0,4],p);m.tri([-3.5,0,0],[3.5,0,0],[0,4,0],[0,0,1],[0,0,1],[0,0,1],[-3.5,0],[3.5,0],[0,4],p);
    m.extrude(archPts(w,h,24),archPts(w-.6,h-.3,24),0,.24,g,false);
    for(const s of[-1,1]){m.box(s*.18,0,.1,.3,9.9,.26,g);for(const y of[.1,2.35,6.7])m.box(s*1.75,y,.08,3.3,.42,.24,g);
      for(const y of[.31,2.56,6.91])for(const x of[.6,1.35,2.1,2.85])m.at(s*x,y,.2,0,()=>m.ball(.12,g,6));
      m.at(s*1.75,8.0,.05,0,()=>{m.extrude(circ(.62,28),circ(.44,28),0,.24,g,true);m.at(0,0,.02,0,()=>{for(let i=0;i<24;i++){const A=i/24*TAU,B=(i+1)/24*TAU;m.tri([cos(A)*.46,sin(A)*.46,0],[cos(B)*.46,sin(B)*.46,0],[0,0,0],[0,0,1],[0,0,1],[0,0,1],[1,.5],[1,.5],[0,.2],L)}})})}
    m.at(0,4.65,.12,0,()=>{m.extrude(gearPts(1.85,18,.2,8),circ(1.25,144),0,.3,g,true);m.extrude(circ(.55,30),circ(.3,30),0,.36,g,true);for(let k=0;k<6;k++)m.at(0,0,.02,{rz:k/6*TAU+.26},()=>m.box(0,.45,.08,.24,.9,.2,g))});
    m.lights=[[-4,9,7,[1,.8,.5],14],[4,3,8,[.8,.9,.8],14]]};
  MODELS.door=doorModel([.16,.22,.20],[.62,.44,.18],[1,.7,.3]);
  MODELS.door_phys=doorModel([.30,.17,.07],[.85,.55,.18],[1,.75,.35]);
  MODELS.door_chem=doorModel([.36,.11,.06],[.85,.42,.18],[1,.6,.3]);
  MODELS.door_earth=doorModel([.18,.42,.95],[.6,.78,1],[.7,.95,1],1);
  MODELS.door_biolit=doorModel([.07,.24,.20],[.40,.72,.50],[.7,1,.6]);
  MODELS.door_bio=doorModel([.07,.20,.18],[.26,.48,.38],[.02,.06,.06]);
  MODELS.door_vent=doorModel([.30,.36,.34],[.8,.42,.14],[.7,1,.86]);

  // 齒輪（正面平放，之後在畫布上旋轉）
  const gearModel=(T,mc,rim,sp)=>m=>{const mod=2/T,g=metal(mc),dep=mod*1.0,N=8,cnt=T*N;
    m.extrude(gearPts(1,T,dep,N),circ(rim,cnt),-.06,.06,g,true);m.extrude(circ(rim+.05,60),circ(rim-.03,60),-.05,.10,g,true);
    const tor=(R,r)=>{for(let i=0;i<72;i++)m.tube([[cos(i/72*TAU)*R,sin(i/72*TAU)*R,.07],[cos((i+1)/72*TAU)*R,sin((i+1)/72*TAU)*R,.07]],r,10,g)};tor(rim+.01,.045);tor(1-dep*1.55,.03);tor(.24,.04);
    m.extrude(circ(.24,40),circ(.09,40),-.06,.13,g,true);m.extrude(circ(.09,20),null,-.06,.09,metal(mc.map(x=>x*.6)),true);
    for(let k=0;k<sp;k++)m.at(0,0,0,{rz:k/sp*TAU},()=>{m.box(0,.2,0,.13,rim-.16,.08,g);m.tube([[0,.2,.03],[0,rim,.03]],.045,8,g)});
    for(let k=0;k<sp*2;k++)m.at(cos((k+.5)/sp*PI)*(rim+.02+(1-dep-rim)*.5),sin((k+.5)/sp*PI)*(rim+.02+(1-dep-rim)*.5),.07,0,()=>m.ball(.028,g,6));
    m.lights=[[-1.6,2.2,3,[1,.85,.6],5],[1.8,-1.4,2.6,[.9,.8,.7],4]];m.flat=1};
  MODELS.gear24=gearModel(24,[.85,.52,.17],.72,6);MODELS.gear14=gearModel(14,[.72,.42,.14],.62,4);
  MODELS.bob=m=>{const g=metal([.95,.62,.2]);m.box(0,-1.42,0,.05,1.45,.04,g);m.at(0,0,0,0,()=>m.extrude(circ(.09,16),null,-.03,.08,g,true));m.at(0,-1.5,0,{rx:PI/2},()=>m.lathe([[0,-.09],[.2,-.08],[.27,0],[.2,.08],[0,.09]],36,g,{smooth:1}));m.lights=[[-1,.5,2,[1,.8,.5],4],[1,-2,2,[1,.7,.4],3]]};

  // 岩石、珊瑚、遺蹟
  const K=[.85,.9,.8];
  const side=[[-4,1.5,4,[1,.74,.42],9],[4,2.5,3.5,[.4,.85,.9],7.5]];
  MODELS.rock1=m=>{m.rock(3.2,1.9,2,2,rockM([.17,.19,.17],.9),.55,1.5);m.at(2.1,-.5,.8,0,()=>m.rock(1.5,1.0,1.2,5,rockM([.17,.18,.16],.9),.55,1.6));m.lights=side};
  MODELS.rock2=m=>{m.at(-.6,.6,0,0,()=>m.rock(1.7,2.7,1.5,14,rockM([.16,.18,.17],.9),.55,1.7));m.at(1.4,-.5,.5,0,()=>m.rock(1.8,1.5,1.4,17,rockM([.18,.19,.16],.9),.55,1.6));m.lights=side};
  MODELS.coralA=m=>{const R=rng(4);for(let i=0;i<5;i++)branch(m,R,[(R()-.5)*.9,0,(R()-.5)*.5],[(i-2)*.32,1,(R()-.5)*.4],.95,.17,4,coralM([1.0,.20,.13],[1,.66,.45]));m.lights=side};
  MODELS.coralB=m=>{const R=rng(9);const c=coralM([.62,.20,.80],[1,.62,1]);const f=(p,a,l,r,n)=>{const q=[p[0]+sin(a)*l,p[1]+cos(a)*l,p[2]+(R()-.5)*.12];m.tube([p,q],[r,r*.8],6,c);if(n<=0)return;const k=n>4?3:2;for(let i=0;i<k;i++)f(q,a+(i-(k-1)/2)*(.52+R()*.25)+(R()-.5)*.2,l*(.76+R()*.14),r*.74,n-1)};f([0,0,0],0,.85,.15,6);m.lights=side};
  MODELS.sponge=m=>{const R=rng(6);[[-.9,1.9,.36,-.2],[0,2.7,.42,.03],[.85,2.1,.36,.22],[-.4,1.2,.32,-.35],[.45,1.3,.3,.38]].forEach(([x,h,r,t],i)=>m.at(x*.6,0,(i>2?.6:0),{rz:-t},()=>m.lathe([[r*.7,0],[r*.85,h*.4],[r*1.05,h*.8],[r*1.08,h],[r*.92,h+.06],[r*.7,h],[r*.6,h*.7]],30,coralM([1,.58,.10],[1,.86,.42]),{smooth:1,rf:a=>1+.05*sin(a*9)})));m.lights=side};
  MODELS.brain=m=>{m.at(0,.2,0,0,()=>m.rock(1.8,1.35,1.5,33,coralM([.20,.46,.36],[.5,.85,.62]),.14,1.4));m.at(1.7,-.1,.6,0,()=>m.rock(.9,.75,.8,35,coralM([.5,.3,.22],[.9,.6,.42]),.14,1.4));m.lights=side};
  MODELS.ruin=m=>{const st=stone([.30,.38,.38],.8,.4,{moss:.8}),R=rng(2);const col=(x,h,cap)=>m.at(x,0,0,0,()=>{m.box(0,0,0,1.1,.25,1.1,st);m.lathe([[.42,.25],[.40,h*.5],[.35,h]],64,st,{smooth:1,rf:a=>1-.08*abs(sin(a*7))});if(cap){m.lathe([[.35,h],[.55,h+.3]],24,st);m.box(0,h+.3,0,1.2,.2,1.2,st)}else m.at(0,h,0,{rz:.3},()=>m.rock(.36,.2,.36,3,st,.6,3))});
    col(-5,4.6,1);col(-2.9,4.6,1);col(-.8,4.6,1);col(1.3,2.7);col(3.4,3.9);col(5.3,1.4);m.box(-2.9,5.1,0,5.6,.6,1.2,st);m.at(-2.9,5.7,0,0,()=>m.extrude([[-2.9,0],[2.7,0],[1.1,.8],[.3,.62],[-.6,1.25]],null,-.6,.6,st,true));m.at(2.4,.35,1.2,{rz:1.5},()=>m.lathe([[0,-1.2],[.4,-1.2],[.38,1.2],[0,1.2]],48,st,{rf:a=>1-.08*abs(sin(a*7))}));m.box(0,-.4,0,12.4,.42,2.2,st);m.lights=[[-3,2,5,[.35,.75,.8],8],[4,2,5,[.35,.7,.8],7]]};
  MODELS.arch=m=>{const st=stone([.30,.38,.38],.8,.4,{moss:.8});m.extrude(archPts(5.6,6.4),archPts(3.4,5.0),-.7,.7,st,false);m.box(-2.25,5.9,0,1.6,.9,1.3,st);for(const s of[-1,1])m.box(s*2.25,-.2,0,1.6,.6,1.9,st);m.at(3.6,.1,1,{rz:.5},()=>m.box(0,0,0,1.5,.8,1,st));m.lights=[[-3,2,5,[.35,.75,.8],8],[4,2,5,[.35,.7,.8],7]]};
  MODELS.dome=m=>{const st=stone([.30,.38,.38],.7,.36,{moss:.8}),p=[];for(let i=0;i<=12;i++){const a=PI/2*i/12;p.push([cos(a)*2.4,sin(a)*2.3+4])}m.lathe([[2.8,0],[2.7,.5],[2.5,.6],[2.45,3.6],[2.8,3.8],[2.8,4]],44,st);m.lathe(p,48,st,{smooth:1,rf:a=>1+.03*pow(abs(cos(a*6)),10)});m.lathe([[.5,6.3],[.45,7.1],[.02,8.4]],20,st);for(const x of[-3.6,3.7])m.at(x,0,.4,0,()=>{m.lathe([[.8,0],[.7,x<0?6:3.2]],28,st);if(x<0)m.lathe([[.9,6],[.02,8.4]],24,st)});m.lights=[[-3,2,5,[.35,.75,.8],9],[4,2,5,[.35,.7,.8],8]]};

  /* ---------- 小大白鯊：吻朝 +x、背朝 +y；依轉向角度各烤一張（正面附近只在快速迴轉時閃過） ---------- */
  const SHARK={ang:[0,6,12,18,24,30,36,42,48,54,60,70,80,90],eye:[1.20,.095,.235,.062],nose:1.74,S:190,pitch:-.15};
  const KEY=[[1.752,.032,.001,.001],[1.735,.032,.030,.036],[1.70,.031,.056,.066],[1.58,.028,.108,.130],[1.40,.018,.178,.200],[1.15,.006,.262,.270],[.85,0,.342,.330],[.50,0,.400,.370],[.10,.004,.405,.365],[-.30,.012,.345,.300],[-.70,.022,.245,.200],[-1.0,.03,.160,.125],[-1.25,.036,.098,.082],[-1.42,.04,.075,.055],[-1.50,.04,.02,.02]];
  const body=x=>{let i=0;while(i<KEY.length-2&&KEY[i+1][0]>x)i++;const a=KEY[max(0,i-1)],p=KEY[i],q=KEY[i+1],d=KEY[min(KEY.length-1,i+2)],h=q[0]-p[0],t=clamp((x-p[0])/h,0,1),t2=t*t,t3=t2*t;return[1,2,3].map(k=>{const m0=(q[k]-a[k])/((q[0]-a[0])||h)*h,m1=(d[k]-p[k])/((d[0]-p[0])||h)*h;return max(k>1?.001:-1,(2*t3-3*t2+1)*p[k]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*q[k]+(t3-t2)*m1)})};
  function grid(m,P,UV,mat,cx){const A=P.length-1,B=P[0].length-1,N=[];for(let i=0;i<=A;i++){N[i]=[];for(let j=0;j<=B;j++){const a=P[min(A,i+1)][j],b=P[max(0,i-1)][j],c=P[i][cx?(j+1)%B:min(B,j+1)],d=P[i][cx?(j+B-1)%B:max(0,j-1)],e=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],f=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];N[i][j]=[e[1]*f[2]-e[2]*f[1]+1e-7,e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]]}}
    for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=P[i][j],b=P[i][j+1],c=P[i+1][j+1],d=P[i+1][j];m.tri(a,b,c,N[i][j],N[i][j+1],N[i+1][j+1],UV[i][j],UV[i][j+1],UV[i+1][j+1],mat);m.tri(a,c,d,N[i][j],N[i+1][j+1],N[i+1][j],UV[i][j],UV[i+1][j+1],UV[i+1][j],mat)}}
  // 鰭：有厚度的翼形剖面，從任何角度看都是由寬到尖，不會變成一根棍子
  function foil(m,le,te,th,mat,n){n=n||22;const C=9,P=[],UV=[];for(let i=0;i<=n;i++){const s=i/n,a=le(s),b=te(s),e=.01,a1=le(min(1,s+e)),a0=le(max(0,s-e)),sp=[0,1,2].map(k=>a1[k]-a0[k]),ch=[0,1,2].map(k=>b[k]-a[k]);let q=[sp[1]*ch[2]-sp[2]*ch[1],sp[2]*ch[0]-sp[0]*ch[2],sp[0]*ch[1]-sp[1]*ch[0]];const l=Math.hypot(...q)||1;q=q.map(v=>v/l);P[i]=[];UV[i]=[];
      for(let j=0;j<=C*2;j++){const u=j<=C?j/C:2-j/C,sg=j<=C?1:-1,t=th(s)*2.6*sqrt(max(0,u))*(1-u)*sg;P[i][j]=[0,1,2].map(k=>a[k]+ch[k]*u+q[k]*t);UV[i][j]=[u,s]}}
    grid(m,P,UV,mat,false)}
  const mixv=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const sharkModel=ang=>m=>{
    const P=[],UV=[],A=84,B=52;for(let i=0;i<=A;i++){const f=i/A,x=1.752-3.252*pow(f,1.28),q=body(x);P[i]=[];UV[i]=[];for(let j=0;j<=B;j++){const a=j%B/B*TAU,c=cos(a),s=sin(a);P[i][j]=[x,q[0]+s*q[1]*(s<0?.94:1),c*q[2]];UV[i][j]=[x,s]}}
    grid(m,P,UV,{t:11,c:[1,1,1]},true);
    const F=k=>({t:12,c:[1,1,1],k}),bz=(a,b,c)=>s=>[0,1,2].map(k=>(1-s)*(1-s)*a[k]+2*s*(1-s)*b[k]+s*s*c[k]);
    // 高三角背鰭
    foil(m,bz([.40,.33,0],[.10,.78,0],[-.26,1.00,0]),bz([-.24,.33,0],[-.14,.58,0],[-.30,.985,0]),s=>.075*(1-s*.82),F(0));
    foil(m,bz([-.80,.20,0],[-.90,.30,0],[-1.0,.34,0]),bz([-.94,.16,0],[-.95,.24,0],[-1.04,.335,0]),s=>.022*(1-s*.7),F(0),8);
    foil(m,bz([-.84,-.15,0],[-.93,-.25,0],[-1.03,-.29,0]),bz([-.98,-.11,0],[-.98,-.19,0],[-1.07,-.285,0]),s=>.022*(1-s*.7),F(0),8);
    for(const z of[-1,1]){ // 長鐮刀胸鰭、腹鰭
      foil(m,bz([.52,-.15,z*.27],[.38,-.50,z*.72],[-.26,-.76,z*.98]),bz([.00,-.17,z*.27],[.02,-.40,z*.52],[-.32,-.765,z*.965]),s=>.062*(1-s*.80),F(1),26);
      foil(m,bz([-.42,-.22,z*.15],[-.52,-.32,z*.24],[-.68,-.37,z*.30]),bz([-.64,-.18,z*.13],[-.64,-.26,z*.20],[-.72,-.365,z*.30]),s=>.026*(1-s*.7),F(1),10);
      m.at(SHARK.eye[0],SHARK.eye[1],SHARK.eye[2]*z*.97,0,()=>m.ball(SHARK.eye[3],{t:13,c:[.012,.014,.020]},12))}
    // 新月形尾鰭：上葉略長
    foil(m,bz([-1.30,.02,0],[-1.50,.34,0],[-1.90,.70,0]),bz([-1.60,-.02,0],[-1.66,.24,0],[-1.95,.69,0]),s=>.05*(1-s*.8),F(0),24);
    foil(m,bz([-1.30,.05,0],[-1.50,-.26,0],[-1.80,-.56,0]),bz([-1.60,.08,0],[-1.65,-.16,0],[-1.855,-.55,0]),s=>.05*(1-s*.8),F(0),24);
    // 迴轉時身體本來就會彎：正面附近的幾張把尾巴甩向一側
    const k=sm(58,74,ang)*.62;if(k)for(let i=0;i<m.V.length;i+=8){const q=max(0,(.35-m.V[i])/2.2);m.V[i+2]+=k*pow(q,1.7);m.V[i]+=k*.55*q*q}
    m.vl=1;m.lights=[[-1.6,3.6,3.4,[.90,.97,1],12],[2.8,.4,4.4,[1,.90,.80],11],[-.4,-3.0,3.2,[1,.90,.80],8.5]]};
  SHARK.ang.forEach((a,i)=>MODELS['shark_'+i]=sharkModel(a));

  /* ---------- 光柵化＋打燈 ---------- */
  // 規格：[寬,高,每單位像素,底線y,偏轉,俯角]
  const SPEC={phys:[800,1060,62,960,.30,.17],chem:[860,960,64,820,-.06,.19],bio:[880,860,64,720,.10,.19],biolit:[880,860,64,720,.10,.19],earth:[900,1060,64,920,-.22,.18],vent:[640,440,48,360,-.16,.2],
    wall:[1040,1040,46,700,0,.03],door:[330,460,46,460,0,0],door_bio:[140,200,20,200,0,0],door_biolit:[140,200,20,200,0,0],door_phys:[140,200,20,200,0,0],door_chem:[140,200,20,200,0,0],door_earth:[140,200,20,200,0,0],door_vent:[140,200,20,200,0,0],
    gear24:[260,260,118,130,0,0],gear14:[180,180,78,90,0,0],bob:[100,280,145,20,0,0],
    rock1:[420,260,52,170,.2,.2],rock2:[320,300,50,190,.1,.2],coralA:[340,330,74,310,0,.12],coralB:[440,320,64,305,0,.08],sponge:[260,300,82,270,0,.2],brain:[300,200,60,130,0,.25],
    ruin:[620,360,44,320,.32,.1],arch:[340,340,44,310,-.35,.1],dome:[440,420,44,385,.1,.1]};
  SHARK.ang.forEach((a,i)=>SPEC['shark_'+i]=[a>64?560:760,440,SHARK.S,236,-a*PI/180,SHARK.pitch]);
  function bake(name){
    const[W,H,S,by,yaw,pitch]=SPEC[name],m=Mesh();MODELS[name](m);
    const SS=2,w=W*SS,h=H*SS,ca=cos(yaw),sa=sin(yaw),cp=cos(pitch),sp=sin(pitch),V=m.V,nT=m.M.length;
    const prj=(x,y,z)=>{const xr=x*ca+z*sa,zr=-x*sa+z*ca;return[W/2+xr*S,by-(y*cp-zr*sp)*S,y*sp+zr*cp]};
    const lin=(v)=>{const xr=v[0]*ca+v[2]*sa,zr=-v[0]*sa+v[2]*ca;return[xr*S,-(v[1]*cp-zr*sp)*S]};
    const view=[-sa*cp,sp,ca*cp];                    // 指向相機
    const X=new Float32Array(nT*3),Y=new Float32Array(nT*3),Z=new Float32Array(nT*3);
    for(let i=0;i<nT*3;i++){const p=prj(V[i*8],V[i*8+1],V[i*8+2]);X[i]=p[0]*SS;Y[i]=p[1]*SS;Z[i]=p[2]*S}
    const zb=new Float32Array(w*h).fill(-1e9),ib=new Int32Array(w*h).fill(-1);
    for(let t=0;t<nT;t++){const a=t*3,b=a+1,c=a+2,x0=X[a],y0=Y[a],x1=X[b],y1=Y[b],x2=X[c],y2=Y[c],A=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(abs(A)<1e-6)continue;
      const mx=max(0,Math.ceil(min(x0,x1,x2)-.5)),Mx=min(w-1,floor(max(x0,x1,x2)-.5)),my=max(0,Math.ceil(min(y0,y1,y2)-.5)),My=min(h-1,floor(max(y0,y1,y2)-.5)),iA=1/A;
      const e1x=(y2-y0)*iA,e1y=-(x2-x0)*iA,e2x=-(y1-y0)*iA,e2y=(x1-x0)*iA,z0=Z[a],dz1=Z[b]-z0,dz2=Z[c]-z0;
      for(let y=my;y<=My;y++){let px=mx+.5-x0,py=y+.5-y0,u=px*e1x+py*e1y,v=px*e2x+py*e2y,o=y*w+mx;for(let x=mx;x<=Mx;x++,o++,u+=e1x,v+=e2x){if(u<-1e-5||v<-1e-5||u+v>1.00001)continue;const z=z0+u*dz1+v*dz2;if(z>zb[o]){zb[o]=z;ib[o]=t}}}}
    // 打燈
    if(m.vl)m.lights=m.lights.map(l=>[l[0]*ca-l[2]*sa,l[1],l[0]*sa+l[2]*ca,l[3],l[4]]);
    const L=(m.lights||[]).map(l=>({x:l[0],y:l[1],z:l[2],c:l[3],k:l[4]*l[4]*(m.flat?.42:.215)})),out=new Uint8ClampedArray(W*H*4),flat=m.flat;
    const dirs=[];for(let i=0;i<14;i++){const a=i*2.39996,r=(2.5+i*2.3)*SS*(S/60);dirs.push([cos(a)*r,sin(a)*r,r])}
    const R3=[0,0,0];
    function shade(t,px,py,ao){const a=t*3,b=a+1,c=a+2,x0=X[a],y0=Y[a],A=1/((X[b]-x0)*(Y[c]-y0)-(X[c]-x0)*(Y[b]-y0));
      const u=((px-x0)*(Y[c]-y0)-(X[c]-x0)*(py-y0))*A,v=((X[b]-x0)*(py-y0)-(px-x0)*(Y[b]-y0))*A,q=1-u-v,A8=a*8,B8=b*8,C8=c*8;
      const I=k=>V[A8+k]*q+V[B8+k]*u+V[C8+k]*v,x=I(0),y=I(1),z=I(2);let nx=I(3),ny=I(4),nz=I(5),nl=1/sqrt(nx*nx+ny*ny+nz*nz);nx*=nl;ny*=nl;nz*=nl;
      let nv=nx*view[0]+ny*view[1]+nz*view[2];if(nv<0){nx=-nx;ny=-ny;nz=-nz;nv=-nv}
      const U=I(6),Q=I(7),M=m.mats[m.M[t]],T=M.t;let r=M.c[0],g=M.c[1],bl=M.c[2],er=0,eg=0,eb=0,spec=0,gl=20,wrap=.12;
      if(T==2||T==7){let k;
        if(T==7){const d=sqrt(U*U*.8+(Q-.32)*(Q-.32)*2.2);k=2.6*exp(-d*1.2)+.35}
        else if(M.plain)k=M.k*(1.05-.35*min(1,U*U*.5+(Q-.3)*(Q-.3)*.5));
        else{k=M.k*(1.15-.45*Q)*(.8+.3*noise(x*2,y*2,z*2));if(abs(U)<.10||abs(Q-.42)<.045)k*=.22}
        R3[0]=r*k*1.25;R3[1]=g*k*1.1;R3[2]=bl*k*1.05;return}
      if(T==0){const row=floor(Q/M.bh),cu=U/M.bw+(M.panel?0:(row&1)*.5),co=floor(cu),fu=(cu-co)*M.bw,fv=Q-row*M.bh,ed=min(fu,M.bw-fu,fv,M.bh-fv),mo=sm(.0,.035,ed),hh=h3(co,row,7);
        const n=fbm(x*1.6,y*1.6,z*1.6),n2=noise(x*9,y*9,z*9);let k=(.68+.42*hh)*(.62+.38*mo)*(.72+.38*n+.22*n2);r*=k*(1+.12*(hh-.5));g*=k;bl*=k*(1-.12*(hh-.5));
        const ms=M.moss*sm(.52,.74,fbm(x*.8+3,y*.8,z*.8))*(.45+.55*max(0,ny)+.3*sm(3,0,y));r+=(.045-r)*ms;g+=(.115-g)*ms;bl+=(.085-bl)*ms;
        if(fv<.045&&!M.panel)ny-=.25*(1-fv/.045);else if(M.bh-fv<.045)ny+=.3}
      else if(T==1){const n=fbm(x*2.2,y*2.2,z*2.2);const k=.75+.4*n,pa=flat?0:.6*sm(.5,.72,fbm(x*1.7+9,y*1.7,z*1.7));r*=k;g*=k;bl*=k;r+=(.10-r)*pa;g+=(.24-g)*pa;bl+=(.20-bl)*pa;spec=.9*(1-pa*.7);gl=26;wrap=.05}
      else if(T==4){const n=fbm(x*2.3,y*2.3,z*2.3),n2=noise(x*8,y*8,z*8),k=.42+.75*n+.35*n2;r*=k;g*=k;bl*=k;const ms=M.moss*sm(.45,.75,fbm(x*1.1+3,y*1.1,z*1.1))*(.3+.7*max(0,ny));r+=(.05-r)*ms;g+=(.15-g)*ms;bl+=(.105-bl)*ms}
      else if(T==14){const wv=y+fbm(x*.45+3,1,z*.45)*.8,ly=wv*2.7,li=floor(ly),lf=ly-li,hh=h3(li,5,9),n=fbm(x*2.6,y*4.5,z*2.6),q=hh>.62?.9:hh*.7;r+=(M.c2[0]-r)*q;g+=(M.c2[1]-g)*q;bl+=(M.c2[2]-bl)*q;
        const k=(.50+.65*n)*(.55+.45*sm(0,.16,lf))*(.85+.3*noise(x*9,y*14,z*9));r*=k;g*=k;bl*=k;ny+=lf<.16?-.35:lf>.86?.25:0;
        if(M.lava){const c=abs(fbm(x*.95+20,y*.8+4,z*.95)-.5),mk=sm(.40,.58,noise(x*.55+9,y*.4,z*.55)),a=sm(.030,.006,c)*mk,h=sm(.10,.0,c)*mk;er+=1.5*a+.22*h;eg+=.40*a+.035*h;eb+=.05*a}}
      else if(T==5){const n=noise(x*13,y*13,z*13),f=pow(1-nv,1.6)*.8+.25*n;r+=(M.c2[0]-r)*f;g+=(M.c2[1]-g)*f;bl+=(M.c2[2]-bl)*f;er=r*.16;eg=g*.13;eb=bl*.15;wrap=.4}
      else if(T==11){const t=Q,n=fbm(x*3.1+5,y*3.1,z*3.1),n2=noise(x*22,y*22,z*22);
        // 背灰腹白，交界是不規則的波浪
        const bd=-.08+.62*(fbm(U*2.3+3,y*1.2+(z>0?2:9),1)-.47)+.05*sin(U*9+(z>0?0:2))-.22*sm(-.6,-1.3,U)+.05*sm(.9,1.5,U),up=sm(bd-.045,bd+.045,t);
        const sh=(.80+.40*n)*(1-.26*sm(.35,1,t))*(.95+.10*n2);let R=.165*sh,Gc=.225*sh,Bc=.275*sh;const wh=.90-.10*n;r=wh*.95+(R-wh*.95)*up;g=wh+(Gc-wh)*up;bl=wh*1.0+(Bc-wh)*up;
        // 五道鰓裂
        let gi=0;if(U>.2&&U<.8){const f=sm(.50,.34,abs(t+.06));for(let i=0;i<5;i++){const gx=.70-.082*i-.05*t*t+.035*t,d=(U-gx)/.0105;gi=max(gi,exp(-d*d)*f);const e=(U-gx-.022)/.012;r+=.10*exp(-e*e)*f*up;g+=.12*exp(-e*e)*f*up;bl+=.13*exp(-e*e)*f*up}}
        const gk=1-.86*gi;r*=gk;g*=gk;bl*=gk;
        // 鼻孔
        {const dx=U-1.545,dt=y+.030,dz=abs(z)-.105,q=exp(-(dx*dx*1.4+dt*dt*5+dz*dz)/.0006);r*=1-.8*q;g*=1-.8*q;bl*=1-.8*q}
        // 吻部下方的新月形嘴與一排小牙
        const az=abs(z);if(t<-.05&&U>.85&&U<1.5&&az<.30){const mx=1.375-5.2*z*z,d=U-mx,hw=.050*(1-.75*sm(.12,.285,az))*sm(.30,.27,az);
          if(abs(d)<hw+.012){const ed=sm(hw+.012,hw,abs(d)),s=(az*24+az*az*52),tr=1-abs(s-floor(s)-.5)*2,tooth=d>hw-.046*tr*sm(.27,.22,az)||d<-hw+.022*tr*sm(.25,.18,az);const c=tooth?[.93,.95,.92]:[.115,.022,.03];r+=(c[0]-r)*ed;g+=(c[1]-g)*ed;bl+=(c[2]-bl)*ed}
          else if(d<0&&d>-hw-.05){const q=1-.20*sm(-hw-.05,-hw,d);r*=q;g*=q;bl*=q}}
        er=r*.07;eg=g*.08;eb=bl*.09;spec=.42;gl=26;wrap=.22}
      else if(T==12){const n=fbm(x*4,y*4,z*4),s=Q,sh=(.82+.34*n)*(1-.22*sm(.55,1,U));r=.160*sh;g=.218*sh;bl=.268*sh;
        if(M.k==1&&ny<-.05){const w=.88*(1-.92*sm(.80,.93,s+.05*(n-.5)))*(1-.35*sm(.80,1,U)),k=sm(-.05,-.22,ny);r+=(w*.95-r)*k;g+=(w-g)*k;bl+=(w-bl)*k}
        er=r*.09;eg=g*.10;eb=bl*.11;spec=.34;gl=24;wrap=.30}
      else if(T==13){spec=2.4;gl=60;wrap=.1;eb=.006}
      else if(T==6){const f=pow(1-nv,2.2);r=.03;g=.06;bl=.06;const n=.6+.5*noise(x*1.6,y*2.4,z*1.6);er=M.k*M.c[0]*(.42*n*(1.15-f)+f*.75);eg=M.k*M.c[1]*(.55*n*(1.15-f)+f*.8);eb=M.k*M.c[2]*(.52*n*(1.15-f)+f*.85);spec=1.2;gl=60}
      else if(T==3){const hh=clamp(Q/M.h,0,1.3),f=pow(1-nv,2),mx=clamp(hh*.8+(noise(x*.7,y*.5,z*.7)-.5)*.7,0,1);const cr=r+(M.c2[0]-r)*mx,cg=g+(M.c2[1]-g)*mx,cb=bl+(M.c2[2]-bl)*mx;
        // 晶體內部的折射條紋與亮稜
        const s1=sin((x*2.1+y*.9-z*1.4)*2.2+nx*9),s2=sin((x*-1.3+y*1.7+z*2.0)*3.1+nz*7),in1=sm(.35,.95,s1)*.55+sm(.6,.98,s2)*.5,ed=sm(.86,.99,abs(U));
        const k=M.k*(.10+.20*(nx*-.4+.6)*(nz*.5+.5)+.30*in1+.22*f+.24*sm(.2,1.2,hh));er=cr*k+ed*.42*(.4+cr*.6)*M.k;eg=cg*k+ed*.42*(.5+cg*.5)*M.k;eb=cb*k+ed*.46*M.k;r=cr*.22;g=cg*.24;bl=cb*.28;spec=1.3;gl=40}
      // 環境光：上方很弱的藍綠（紅光早被海水吸收）
      const up=ny*.5+.5;let lr=.010+.014*up,lg=.040+.085*up,lb=.055+.115*up,sr=0,sg=0,sb=0;
      const rim=pow(1-nv,3)*.34;lr+=rim*.10;lg+=rim*.75;lb+=rim*.9;
      const rx=2*nv*nx-view[0],ry=2*nv*ny-view[1],rz=2*nv*nz-view[2];
      if(T==1){const e=.10+.5*sm(-.1,.9,ry)+.55*pow(max(0,1-abs(ry+.25)*2.2),2);lr*=.6;lg*=.6;lb*=.6;er+=r*e*.42;eg+=g*e*.42;eb+=bl*e*.46}
      for(let i=0;i<L.length;i++){const l=L[i];let dx=l.x-x,dy=l.y-y,dz=l.z-z;const d2=dx*dx+dy*dy+dz*dz,d=sqrt(d2);dx/=d;dy/=d;dz/=d;const nd=max(0,(nx*dx+ny*dy+nz*dz)*(1-wrap)+wrap),at=l.k/(d2+1.6);
        // 水吸收：紅＞綠＞藍，離燈愈遠愈偏藍綠
        const ar=exp(-d*.12)*at,ag=exp(-d*.045)*at,ab=exp(-d*.035)*at;lr+=l.c[0]*nd*ar;lg+=l.c[1]*nd*ag;lb+=l.c[2]*nd*ab;
        if(spec){const s=pow(max(0,rx*dx+ry*dy+rz*dz),gl)*spec;sr+=l.c[0]*s*ar;sg+=l.c[1]*s*ag;sb+=l.c[2]*s*ab}}
      const ae=T==1?ao*.8+.2:.55+.45*ao;
      R3[0]=r*lr*ao+er*ae+sr*ao*(T==1?r*2:.7);R3[1]=g*lg*ao+eg*ae+sg*ao*(T==1?g*2:.7);R3[2]=bl*lb*ao+eb*ae+sb*ao*(T==1?bl*2:.7)}
    const TN=new Uint8ClampedArray(4097);for(let i=0;i<4097;i++){const v=i/512,c=1-exp(-v*1.12);TN[i]=pow(c,1/2.05)*255*(.80+.20*sm(0,.55,c))}const tone=c=>TN[c>=8?4096:c<=0?0:(c*512)|0];
    // 環境遮蔽：用深度圖估計縫隙有多暗，再做保邊平滑
    const A0=new Float32Array(W*H),AO=new Float32Array(W*H),ZH=new Float32Array(W*H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*2)*w+x*2;ZH[y*W+x]=max(zb[o],zb[o+1],zb[o+w],zb[o+w+1])}
    const JC=[],JS=[];for(let i=0;i<16;i++){JC[i]=cos(i/16*TAU);JS[i]=sin(i/16*TAU)}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const z=ZH[y*W+x];if(z<-1e8)continue;const j=((x&3)*4+(y&3)*7)&15,cj=JC[j],sj=JS[j];let s=0;
      for(let i=0;i<14;i++){const d=dirs[i],qx=x+((d[0]*cj-d[1]*sj)*.5|0),qy=y+((d[0]*sj+d[1]*cj)*.5|0);if(qx<0||qy<0||qx>=W||qy>=H)continue;const dz=(ZH[qy*W+qx]-z)*2;if(dz>1.5){const q=dz/d[2];s+=min(1,q*1.1)*(q<5?1:max(0,1-(q-5)*.2))}}
      A0[y*W+x]=max(.10,1-s/14*1.6)}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const z=ZH[y*W+x];if(z<-1e8)continue;let s=0,c=0;for(let j=-1;j<3;j++){const yy=y+j;if(yy<0||yy>=H)continue;for(let i=-1;i<3;i++){const xx=x+i;if(xx<0||xx>=W)continue;const o=yy*W+xx;if(abs(ZH[o]-z)<S*.12){s+=A0[o];c++}}}AO[y*W+x]=c?s/c:1}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*2)*w+x*2,id=[ib[o],ib[o+1],ib[o+w],ib[o+w+1]];let n=0,r=0,g=0,b=0;const ao=AO[y*W+x];
      for(let k=0;k<4;k++){const t=id[k];if(t<0)continue;let cnt=1;if(k&&(id[0]==t||(k>1&&id[1]==t)||(k>2&&id[2]==t)))continue;for(let j=k+1;j<4;j++)if(id[j]==t)cnt++;
        const xx=x*2+(k&1),yy=y*2+(k>>1);
        shade(t,xx+.5,yy+.5,ao);r+=tone(R3[0])*cnt;g+=tone(R3[1])*cnt;b+=tone(R3[2])*cnt;n+=cnt}
      if(n){const i=(y*W+x)*4;out[i]=r/n;out[i+1]=g/n;out[i+2]=b/n;out[i+3]=n*63.75}}
    const marks={};for(const k in m.marks){const q=m.marks[k],p=prj(...q.p);marks[k]={x:p[0],y:p[1],u:lin(q.u),v:lin(q.v),n:lin(q.n),w:q.w,h:q.h}}
    const glows=[];for(const q of m.glows){const p=prj(...q.p),f=q.n[0]*view[0]+q.n[1]*view[1]+q.n[2]*view[2];if(f<.12)continue;const xi=clamp(p[0]*SS|0,0,w-1),yi=clamp(p[1]*SS|0,0,h-1);if(zb[yi*w+xi]>p[2]*S+S*.35)continue;glows.push({x:p[0],y:p[1],r:q.r*S,c:q.c,k:q.k*min(1,f*1.3)})}
    return{name,w:W,h:H,s:S,by,data:out.buffer,marks,glows,tris:nT}}
  return{bake,names:Object.keys(SPEC),SPEC,noise,fbm,SHARK}
}
