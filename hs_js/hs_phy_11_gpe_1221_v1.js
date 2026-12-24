(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,ground,ball,axes}=P11;
  const G=9.8,M=2;
  mount('gpe',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('舉高物體，外力作的功存成位能','Lifting stores the work as potential energy'),tr('零位面可以自己選，ΔU 不變','Choose any zero level; ΔU stays the same'),tr('重力作功只看高度差，不看路徑','Gravity’s work depends on height only'),tr('U–h 圖是一條斜率 m g 的直線','The U–h graph is a line with slope m g')][n-1],
      ['U = m g h','ΔU = m g Δh　　'+tr('U 隨零位面而定','U depends on the zero level'),'W重力 = − m g Δh = − ΔU','U = m g h　　ΔU = m g Δh'][n-1]);
    if(n===1){
      ground(c,400);
      const h=3*q,sc=60,z=382-h*sc;
      line(c,330,400,330,400-3*sc,d,2);
      for(let i=0;i<=3;i++){line(c,322,400-i*sc,338,400-i*sc,d,2);t(c,i+' m',372,400-i*sc,22,d,60,'left')}
      ball(c,170,z,18,o,'2');
      vec(c,170,z-24,170,z-24-98*.7,y,6);vec(c,170,z+24,170,z+24+98*.7,w,5);
      t(c,'F',200,z-60,24,y,40);t(c,'m g',212,z+60,22,w,60,'left');
      row(0,tr('勻速舉高：F = m g = 19.6 N','Constant-speed lift: F = m g = 19.6 N'),y,22);
      row(1,'m = 2 kg　h = '+num(h,2)+' m',w,26);
      row(2,tr('外力作功 = F h','Work by the lifter = F h'),d,24);
      row(3,'= '+num(M*G*h,1)+' J',y,30);
      row(4,'U = m g h = '+num(M*G*h,1)+' J',o,28);row(5,tr('位能 = 外力存進去的功','U = work stored by the lifter'),g,23);
      return;
    }
    if(n===2){
      ground(c,400);
      const sc=60;
      c.fillStyle=rgba(d,.35);c.fillRect(380,400-sc,150,sc);c.strokeStyle=d;c.lineWidth=3;c.strokeRect(380,400-sc,150,sc);
      line(c,380,400-sc,530,400-sc,w,3);t(c,tr('桌面（1 m）','table top (1 m)'),455,400-sc-18,22,d,200);
      const zb=400-2*sc;ball(c,150,zb,18,o,'2');
      const a=phase(p,0,.35),bq=phase(p,.4,.75);
      line(c,60,400,300,400,rgba(y,.9),2,true);
      if(a>0){vec(c,100,400,100,400+(zb-400)*a,y,5);t(c,'39.2 J',70,350,22,y,90)}
      line(c,60,400-sc,300,400-sc,rgba(b,.9),2,true);
      if(bq>0){vec(c,230,400-sc,230,400-sc+(zb-(400-sc))*bq,b,5);t(c,'19.6 J',262,330,22,b,90)}
      t(c,tr('球離地 2 m','ball 2 m above floor'),215,zb-34,22,w,200);
      row(0,tr('零位面 = 地板：U = 39.2 J','Zero = floor: U = 39.2 J'),y,23);
      row(1,tr('零位面 = 桌面：U = 19.6 J','Zero = table: U = 19.6 J'),b,23);
      row(2,tr('球落到桌面：ΔU = −19.6 J','Falls to the table: ΔU = −19.6 J'),w,22);
      row(3,tr('兩種選法 ΔU 相同','Both choices give the same ΔU'),g,25);
      row(4,tr('低於零位面：U 為負','Below the zero level: U < 0'),d,24);row(5,tr('同一題只用一個零位面','Use one zero level per problem'),d,22);
      return;
    }
    if(n===3){
      ground(c,400);
      const sc=60,A=[90,400],B=[430,400-2*sc];
      const stairs=[[90,400],[190,400],[190,370],[250,370],[250,340],[310,340],[310,310],[370,310],[370,280],[430,280]];
      const arc=s=>[90+340*s,400-120*(1-Math.pow(1-s,2.2))*1.0-0];
      line(c,A[0],A[1],B[0],B[1],o,4);
      c.save();c.beginPath();stairs.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
      c.save();c.beginPath();for(let i=0;i<=40;i++){const [x,z]=arc(i/40);i?c.lineTo(x,z):c.moveTo(x,z)}c.strokeStyle=g;c.lineWidth=4;c.stroke();c.restore();
      line(c,B[0],B[1],B[0]+110,B[1],d,2,true);line(c,500,400,500,B[1],d,2);t(c,'Δh = 2 m',520,340,22,d,100,'left');
      dot(c,A[0],A[1],w,6);
      const s=q;
      dot(c,A[0]+(B[0]-A[0])*s,A[1]+(B[1]-A[1])*s,o,9);
      let acc=0,tot=0;const seg=[];for(let i=1;i<stairs.length;i++){const l=Math.hypot(stairs[i][0]-stairs[i-1][0],stairs[i][1]-stairs[i-1][1]);seg.push(l);tot+=l}
      let tt=s*tot,idx=0;while(idx<seg.length-1&&tt>seg[idx]){tt-=seg[idx];idx++}
      const f=Math.min(1,tt/seg[idx]),S0=stairs[idx],S1=stairs[idx+1];
      dot(c,S0[0]+(S1[0]-S0[0])*f,S0[1]+(S1[1]-S0[1])*f,b,9);
      const [ax,az]=arc(s);dot(c,ax,az,g,9);
      t(c,tr('三條路徑','Three paths'),250,200,24,w,200);
      row(0,tr('2 kg 由地面到 2 m 高','2 kg from ground to 2 m'),w,23);
      row(1,tr('斜面　W = −m g Δh','Ramp　W = −m g Δh'),o,24);row(2,tr('樓梯　W = −m g Δh','Stairs　W = −m g Δh'),b,24);row(3,tr('曲線　W = −m g Δh','Curve　W = −m g Δh'),g,24);
      row(4,'= − 2×9.8×2 = −39.2 J',y,26);row(5,tr('重力是保守力','Gravity is conservative'),d,24);
      return;
    }
    const X0=90,Z0=392;
    axes(c,X0,Z0,480,260,'h（m）','U（J）');
    const fx=h=>X0+h*110,fz=U=>Z0-U*3.2;
    line(c,fx(0),fz(0),fx(4),fz(78.4),o,4);
    [1,2,3,4].forEach(h=>{line(c,fx(h),Z0,fx(h),Z0+8,d,2);t(c,String(h),fx(h),Z0+22,22,d,40)});
    [20,40,60].forEach(U=>{line(c,X0-8,fz(U),X0,fz(U),d,2);t(c,String(U),X0-26,fz(U),20,d,50)});
    const h=4*q,U=M*G*h;
    line(c,fx(h),Z0,fx(h),fz(U),rgba(y,.6),2,true);line(c,X0,fz(U),fx(h),fz(U),rgba(y,.6),2,true);dot(c,fx(h),fz(U),y,9);
    row(0,'h = '+num(h,2)+' m',w,28);row(1,'U = '+num(U,1)+' J',o,30);
    row(2,tr('斜率 = m g = 19.6 N','Slope = m g = 19.6 N'),y,25);row(3,tr('斜率就是重力的大小','The slope is the weight'),d,24);
    row(4,'W重力 = − ΔU',g,28);row(5,tr('上升 → U 增加','Rising → U increases'),d,24);
  });
})();
