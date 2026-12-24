(()=>{
  'use strict';
  const {w,d,b,y,o,g,num,phase,t,line,vec,dot,arc,pi,tau,ring,curve,rgba,mount}=P06;
  mount('shadow',(c,{n,p})=>{
    const f=phase(p)*(n===2?.5:n===3?.25:1),a=tau*f,omega=pi/2,x=177,z=249,R=111;
    const U=Math.cos(a),V=Math.sin(a),X=x+R*U,Z=z-R*V;
    t(c,[tr('高度隨時間變化','Height against time'),tr('速度的鉛直分量','Vertical velocity'),tr('加速度指向平衡位置','Acceleration points toward equilibrium'),tr('同一時刻，三個物理量','Three quantities at the same instant')][n-1],480,51,29);
    ring(c,x,z,R);line(c,x-R-12,z,x+R+12,z,d,2,true);line(c,x,z,X,Z,w,3);
    line(c,337,z-R-20,337,z+R+20,d,2);line(c,X,Z,337,Z,d,2,true);
    if(n===2){vec(c,X,Z,X-78*V,Z-78*U,g);vec(c,337,Z,337,Z-78*U,g,5)}
    if(n===3){vec(c,X,Z,X-79*U,Z+79*V,o);vec(c,337,Z,337,Z+79*V,o,5)}
    dot(c,x,z,w,5);dot(c,X,Z,y,10);dot(c,337,Z,b,8);
    t(c,'t = '+num(4*f)+' s',187,423,26,y);
    const left=520,width=390,ptr=left+f*width;
    for(let j=0;j<=4;j++){
      const px=left+j*width/4;
      line(c,px,90,px,441,rgba(d,.28),2,true);t(c,String(j),px,460,22,d);
    }
    const labels=['y (m)','v (m/s)','a (m/s²)'],funcs=[Math.sin,Math.cos,h=>-Math.sin(h)];
    for(let i=0;i<3;i++){
      const cy=143+i*121,color=[b,g,o][i],fn=funcs[i];
      line(c,left,cy,left+width,cy,d,2);
      t(c,labels[i],444,cy-16,22,i<n?color:d,124);
      if(i>=n)continue;
      const at=h=>[left+h*width,cy-46*fn(h*tau)];
      curve(c,1,at,rgba(color,.3),2,true);curve(c,f,at,color,4);
      dot(c,...at(f),color,7);
      t(c,num(2*omega**i*fn(a)),444,cy+17,25,color);
    }
    line(c,ptr,85,ptr,440,rgba(y,.7),2);
    t(c,'t (s)',446,458,22,d);
    t(c,['y = A sin(ωt)','v = Aω cos(ωt)','a = −ω² [A sin(ωt)] = −ω²y','a = −ω²y      ω = 2π/T = π/2 rad/s'][n-1],480,506,26,y);
  });
})();
