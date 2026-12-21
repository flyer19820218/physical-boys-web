(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,ground,ball,globe,circ}=P11;
  const G=9.8,M=2,C2=9.0e16;
  const H=[2,1.28,.8192,.5243,.3355];
  const tf=h=>Math.sqrt(2*h/G);
  const SEG=[];let TT=0;
  SEG.push({t0:0,t1:tf(H[0]),H:H[0],dir:'fall',n:0});TT=tf(H[0]);
  for(let i=1;i<H.length;i++){SEG.push({t0:TT,t1:TT+tf(H[i]),H:H[i],dir:'rise',n:i});TT+=tf(H[i]);SEG.push({t0:TT,t1:TT+tf(H[i]),H:H[i],dir:'fall',n:i});TT+=tf(H[i])}
  const state=q=>{const tt=q*TT;const s=SEG.find(s=>tt<=s.t1)||SEG[SEG.length-1];const u=(tt-s.t0);const T=s.t1-s.t0;
    const h=s.dir==='fall'?s.H-.5*G*u*u:.5*G*(T-u)*(T-u);return {h,s}};
  mount('mass',(c,{n,p})=>{
    const q=phase(p,0,.92);
    const row=board(c,[tr('機械能減少，熱增加，總能量不變','Mechanical energy falls, heat rises, total stays fixed'),tr('質量本身就是能量：E = m c²','Mass itself is energy: E = m c²'),tr('核反應的質量虧損比化學反應大得多','Nuclear mass defects dwarf chemical ones'),tr('★ 太陽每秒都在變輕','★ The Sun gets lighter every second')][n-1],
      [tr('E機 + Q = 定值','E(mech) + Q = constant'),'E = m c²','Δm = E / c²','Δm = L / c²'][n-1]);
    if(n===1){
      ground(c,400);
      const {h,s}=state(q),sc=70,zc=400-18-h*sc;
      H.forEach((hh,i)=>{line(c,360,400-hh*sc,560,400-hh*sc,rgba(g,.35+.1*(i<s.n?1:0)),2,true);if(i<3)t(c,num(hh,2)+' m',500,400-hh*sc-14,19,d,80)});
      ball(c,200,zc,18,o,'2');
      const Em=M*G*s.H,Q=M*G*H[0]-Em;
      row(0,tr('2 kg 由 2 m 落下，e = 0.8','2 kg dropped from 2 m, e = 0.8'),w,21);
      row(1,tr('已彈起 ','Bounces: ')+s.n+tr(' 次',''),w,26);
      row(2,tr('E機 = ','E(mech) = ')+num(Em,1)+' J',y,27);row(3,tr('熱 Q = ','Heat Q = ')+num(Q,1)+' J',k,27);
      row(4,'E機 + Q = 39.2 J',g,28);row(5,tr('每次彈起高度 × 0.64','Each rebound height × 0.64'),d,22);
      return;
    }
    if(n===2){
      const a=phase(p,0,.4),bq=phase(p,.35,.8);
      c.fillStyle=rgba(w,.25);c.fillRect(100,250,34,22);c.strokeStyle=w;c.lineWidth=3;c.strokeRect(100,250,34,22);t(c,'1 g',117,300,24,w,70);
      vec(c,170,261,270,261,y,6);t(c,'× c²',220,236,24,y,80);
      const R=90*(.35+.65*bq);
      const gr=c.createRadialGradient(400,261,4,400,261,R+40);gr.addColorStop(0,rgba(y,.9));gr.addColorStop(.5,rgba(o,.5));gr.addColorStop(1,rgba(o,0));
      c.fillStyle=gr;c.beginPath();c.arc(400,261,R+40,0,Math.PI*2);c.fill();
      for(let i=0;i<12;i++){const an=i*Math.PI/6,r0=R*.6,r1=R*(.9+.35*bq);line(c,400+Math.cos(an)*r0,261+Math.sin(an)*r0,400+Math.cos(an)*r1,261+Math.sin(an)*r1,y,3)}
      t(c,'9×10¹³ J',400,261,26,'#0d201a',120);
      row(0,'m = 1 g = 10⁻³ kg',w,26);row(1,'c = 3×10⁸ m/s',w,26);row(2,'E = m c² = 9×10¹³ J',y,26);
      row(3,tr('≈ 2.2 萬噸 TNT','≈ 21,500 t of TNT'),o,26);row(4,tr('100 W 燈泡亮 2.9 萬年','Powers a 100 W bulb for 28,500 years'),g,21);row(5,tr('質量與能量可互換','Mass and energy interconvert'),d,23);
      return;
    }
    if(n===3){
      const z0=410,s=30;
      line(c,50,z0,560,z0,d,2);
      const B=[[tr('汽油燃燒','Burning gasoline'),7.66,'4.6×10⁷',d],[tr('鈾核分裂','Uranium fission'),13.91,'8.2×10¹³',o],[tr('氫融合成氦','H → He fusion'),14.80,'6.3×10¹⁴',y]];
      B.forEach(([nm,lg,lab,col],i)=>{
        const x=95+i*160,h=(lg-7)*s*phase(p,i*.12,.5+i*.12);
        c.fillStyle=rgba(col,.45);c.fillRect(x,z0-h,100,h);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x,z0-h,100,h);
        t(c,lab,x+50,z0-h-14,20,w,110);t(c,nm,x+50,z0+22,19,col,150);
      });
      t(c,tr('每 kg 燃料放出的能量（J），對數刻度','Energy per kg of fuel (J), log scale'),310,128,20,d,500);
      row(0,tr('每 1 kg 燃料：Δm = E / c²','Per 1 kg: Δm = E / c²'),w,21);
      row(1,tr('汽油　Δm ≈ 5×10⁻¹⁰ kg','Gasoline　Δm ≈ 5×10⁻¹⁰ kg'),d,22);row(2,tr('分裂　Δm ≈ 0.9 g','Fission　Δm ≈ 0.9 g'),o,24);row(3,tr('融合　Δm ≈ 7 g','Fusion　Δm ≈ 7 g'),y,24);
      row(4,tr('融合 ÷ 汽油 ≈ 1.4×10⁷','Fusion ÷ gasoline ≈ 1.4×10⁷'),g,22);row(5,tr('化學反應的質量變化量不出來','Chemical mass change is unmeasurable'),d,19);
      return;
    }
    {
      const cx=240,cz=270,pulse=.5+.5*Math.sin(p*20);
      const gr=c.createRadialGradient(cx,cz,10,cx,cz,160);gr.addColorStop(0,rgba(y,.5));gr.addColorStop(1,rgba(y,0));c.fillStyle=gr;c.beginPath();c.arc(cx,cz,160,0,Math.PI*2);c.fill();
      for(let i=0;i<16;i++){const an=i*Math.PI/8+p,r0=84,r1=110+22*pulse*(i%2?1:.4);line(c,cx+Math.cos(an)*r0,cz+Math.sin(an)*r0,cx+Math.cos(an)*r1,cz+Math.sin(an)*r1,o,3)}
      globe(c,cx,cz,72,y,'☉');
      const sec=Math.floor(q*10);
      t(c,tr('每秒減少 4.26×10⁹ kg','Loses 4.26×10⁹ kg every second'),cx,400,22,w,380);
      row(0,'L = 3.83×10²⁶ W',y,27);row(1,'Δm / Δt = L / c²',w,26);row(2,'= 4.26×10⁹ kg/s',o,28);
      row(3,tr('約 430 萬噸每秒','About 4.3 million t per second'),o,22);row(4,tr('太陽質量 2.0×10³⁰ kg','Solar mass 2.0×10³⁰ kg'),d,22);row(5,tr('百億年只減輕約 0.07%','Only about 0.07% over 10¹⁰ years'),g,22);
    }
  });
})();
