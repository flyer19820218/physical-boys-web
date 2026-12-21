(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,ground,ball,spring,simPath,circ}=P11;
  const G=9.8,M=2;
  /* 由點列建立弧長參數化軌道 */
  function arc(pts,tags){
    const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    const L=cum[cum.length-1];
    const idx=s=>{let lo=0,hi=cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m}return lo};
    const at=s=>{s=Math.min(Math.max(s,0),L-1e-9);const i=idx(s),f=(s-cum[i])/(cum[i+1]-cum[i]||1);return [pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f]};
    const tag=s=>tags?tags[Math.min(idx(Math.min(Math.max(s,0),L-1e-9)),tags.length-1)]:null;
    return {L,at,tag,pts};
  }
  /* 軌道一：山谷與山丘（公尺） */
  const hT=x=>x<3.8?2.5*(1+Math.cos(Math.PI*x/3.8)):x<7.2?1.5*(1-Math.cos(Math.PI*(x-3.8)/3.4)):2+Math.cos(Math.PI*(x-7.2)/2.8);
  const T1=arc(Array.from({length:1001},(_,i)=>{const x=i*.01;return [x,hT(x)]}));
  const S1=simPath(T1.at,.1,T1.L-.01,{dt:.002});
  /* 軌道二：斜面接圓環（R = 1 m，起點高 2.5 m） */
  const pts2=[],tg2=[];
  for(let i=0;i<=200;i++){const f=i/200;pts2.push([4*f,2.5*(1-f)]);tg2.push(null)}
  for(let i=1;i<=400;i++){const ph=2*Math.PI*i/400;pts2.push([4+Math.sin(ph),1-Math.cos(ph)]);tg2.push(ph)}
  for(let i=1;i<=100;i++){pts2.push([4+3*i/100,0]);tg2.push(null)}
  const T2=arc(pts2,tg2);
  const S2=simPath(T2.at,.01,T2.L-.01,{dt:.001});
  /* 軌道三：30° 斜面接粗糙水平面 */
  const pts3=[];for(let i=0;i<=200;i++){const f=i/200;pts3.push([8.66*f,5*(1-f)])}for(let i=1;i<=100;i++)pts3.push([8.66+11.34*i/100,0]);
  const T3=arc(pts3);
  const S3=simPath(T3.at,.01,T3.L-.01,{dt:.002,mu:(x,h)=>h<1e-9?.5:0,stopOnRest:true});
  /* 彈簧加落體 */
  const S4=(()=>{const m=2,kk=1000,out=[];let yb=.5,v=0,t0=0;const dt=.0003;
    for(let i=0;i<4000;i++){out.push({y:yb,v,t:t0});const a=yb>0?-G:-G+kk/m*(-yb);v+=a*dt;yb+=v*dt;t0+=dt;if(t0>.92)break}
    return out})();
  const pick=(S,q)=>S[Math.min(S.length-1,Math.floor(q*(S.length-1)))];
  mount('cons',(c,{n,p})=>{
    const q=phase(p,0,.9);
    const row=board(c,[tr('沒有摩擦：K + U 不變','No friction: K + U stays fixed'),tr('圓環頂端：重力剛好供應向心力','Loop top: gravity alone gives the centripetal force'),tr('有摩擦：損失的力學能等於 f d','With friction: lost energy = f d'),tr('落在彈簧上：三種能量互換','Dropped onto a spring: three forms trade off')][n-1],
      [tr('K + U = 定值','K + U = constant'),'m g h₀ = 2 m g R + ½ m v²','ΔE = − f d','m g (h + x) = ½ k x²'][n-1]);
    if(n===1){
      const px=x=>60+x*50,pz=h=>400-h*48;
      c.save();c.beginPath();c.moveTo(px(0),pz(0));T1.pts.forEach(([x,h])=>c.lineTo(px(x),pz(h)));c.lineTo(px(10),410);c.lineTo(px(0),410);c.closePath();c.fillStyle=rgba(d,.12);c.fill();c.restore();
      c.save();c.beginPath();T1.pts.forEach(([x,h],i)=>i?c.lineTo(px(x),pz(h)):c.moveTo(px(x),pz(h)));c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
      line(c,60,pz(5),560,pz(5),rgba(g,.8),2,true);t(c,'E = 98 J',500,pz(5)-16,22,g,120);
      const f=pick(S1,q),[x,h]=[f.x,f.h],v=f.v;
      ball(c,px(x),pz(h)-14,13,y);
      const K=.5*M*v*v,U=M*G*h;
      row(0,'h = '+num(h,2)+' m',w,26);row(1,'v = '+num(v,2)+' m/s',w,26);
      row(2,'K = '+num(K,1)+' J',y,28);row(3,'U = '+num(U,1)+' J',o,28);row(4,'K + U = '+num(K+U,1)+' J',g,28);
      row(5,tr('底部 v = √(2gh) = 9.9','Bottom: v = √(2gh) = 9.9'),d,22);
      return;
    }
    if(n===2){
      const sc=70,px=x=>60+x*sc,pz=h=>400-h*sc;
      c.save();c.beginPath();T2.pts.forEach(([x,h],i)=>i?c.lineTo(px(x),pz(h)):c.moveTo(px(x),pz(h)));c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
      line(c,60,pz(2.5),330,pz(2.5),rgba(g,.7),2,true);t(c,'h₀ = 2.5 m = 2.5 R',190,pz(2.5)-16,22,g,200);
      const f=pick(S2,q),ph=T2.tag(f.s);
      ball(c,px(f.x),pz(f.h)-(ph==null?13:0)*0,12,y);
      const v2=f.v*f.v;
      const N=ph==null?null:M*(v2/1+G*Math.cos(ph));
      row(0,'h = '+num(f.h,2)+' m',w,26);row(1,'v = '+num(f.v,2)+' m/s',w,26);
      row(2,'K = '+num(.5*M*v2,1)+' J',y,26);row(3,'U = '+num(M*G*f.h,1)+' J',o,26);
      row(4,N==null?tr('正向力 N：在圓環上才計算','N is shown on the loop'):'N = '+num(Math.max(N,0),1)+' N',N!=null&&N<1?g:b,N==null?20:28);
      row(5,tr('頂端 v² = gR → N = 0','At the top v² = gR → N = 0'),d,22);
      return;
    }
    if(n===3){
      const sc=26,px=x=>45+x*sc,pz=h=>400-h*sc;
      c.fillStyle=rgba(d,.12);c.beginPath();c.moveTo(px(0),pz(5));c.lineTo(px(8.66),pz(0));c.lineTo(px(20),pz(0));c.lineTo(px(20),410);c.lineTo(px(0),410);c.fill();
      line(c,px(0),pz(5),px(8.66),pz(0),b,4);line(c,px(8.66),pz(0),px(20),pz(0),o,4);
      for(let x=9;x<20;x+=.6)line(c,px(x),pz(0)+2,px(x)+5,pz(0)+8,rgba(o,.5),2);
      line(c,px(8.66),pz(0)-40,px(18.66),pz(0)-40,rgba(g,.8),2);t(c,'d = 10 m',(px(8.66)+px(18.66))/2,pz(0)-62,22,g,200);
      const f=pick(S3,q);
      ball(c,px(f.x),pz(f.h)-14,13,y);
      const K=.5*M*f.v*f.v,U=M*G*f.h,Q=98-K-U;
      row(0,tr('f = μ m g = 9.8 N','f = μ m g = 9.8 N'),o,26);row(1,'K = '+num(K,1)+' J',y,26);row(2,'U = '+num(U,1)+' J',o,26);
      row(3,tr('熱 Q = ','Heat Q = ')+num(Q,1)+' J',k,28);row(4,'K + U + Q = 98.0 J',g,26);row(5,tr('停止：f d = 98 J → d = 10 m','Stops: f d = 98 J → d = 10 m'),d,20);
      return;
    }
    {
      const sc=220,zb=400,topN=zb-.5*sc;
      ground(c,zb);
      const f=pick(S4,q),y0=f.y;
      const zbk=topN-y0*sc;
      spring(c,300,zb,300,Math.min(zbk,zb-8),10,22,k);
      line(c,200,topN,400,topN,rgba(d,.8),2,true);t(c,tr('自然長度','natural length'),520,topN,20,d,150);
      c.fillStyle=rgba(y,.3);c.fillRect(250,zbk-50,100,50);c.strokeStyle=y;c.lineWidth=3;c.strokeRect(250,zbk-50,100,50);t(c,'2 kg',300,zbk-25,22,y,90);
      const K=.5*M*f.v*f.v,Ug=M*G*y0,Us=y0<0?.5*1000*y0*y0:0;
      row(0,'K = '+num(K,2)+' J',y,26);row(1,tr('重力位能 ','Gravity U ')+num(Ug,2)+' J',o,23);row(2,tr('彈力位能 ','Spring U ')+num(Us,2)+' J',k,23);
      row(3,'E = '+num(K+Ug+Us,2)+' J',g,28);row(4,tr('最大壓縮 x = 0.161 m','Max compression x = 0.161 m'),w,22);row(5,'k = 1000 N/m　h = 0.5 m',d,22);
    }
  });
  window.P11.simData={T1,S1,T2,S2,S3,S4,hT};
})();
