(()=>{
  'use strict';
  const {w,d,b,y,o,g,phase,num,fitText:t,line,vec,dot,board,mount,arc}=P04;
  mount('frame',(c,{n,p})=>{
    const q=phase(p),A=n===4?9.8*q:7.35,a=Math.atan(A/9.8),T=2*Math.hypot(A,9.8);
    const row=board(c,[tr('車廂向右加速，球相對車廂靜止','The train accelerates right · steady tilt'),tr('地面系：張力與重力','Ground frame · tension and weight'),tr('車廂系：加入向左的慣性力','Train frame · add the leftward inertial force'),tr('比較不同加速度下的穩定角度','Compare steady angles at different accelerations')][n-1],
      ['m = 2 kg     g = 9.8 m/s²','T sin θ = mA       T cos θ = mg','T sin θ − mA = 0       T cos θ − mg = 0','A = g tan θ       T = mg / cos θ'][n-1]);
    const x=350+(n===1?92*q*q-68:0),z=133,X=x-209*Math.sin(a),Z=z+209*Math.cos(a);
    if(n===1){
      const left=x-250;
      W5.rr(c,left,117,396,253,18);c.strokeStyle=d;c.lineWidth=4;c.stroke();
      line(c,20,420,563,420,d,4);
      for(const off of [65,335]){
        const h=left+off;dot(c,h,394,d,24);dot(c,h,394,'#17332a',19);
        line(c,h,394,h+16*Math.cos(92*q*q/24),394+16*Math.sin(92*q*q/24),y,4);
      }
      vec(c,x-211,160,x-90,160,g);t(c,'A',x-153,190,24,g);
    }
    line(c,x-33,z,x+33,z,d,5);line(c,x,z,x,Z,d,2,true);line(c,x,Z,X,Z,d,2,true);
    line(c,x,z,X,Z,w,3);dot(c,x,z,d,6);
    arc(c,x,z,58,Math.PI/2,Math.PI/2+a,y);
    if(a>.2)t(c,'θ',x-25,z+83,23,y);
    if(n===2||n===3){
      const k=6.1,scale=n===2?q:1;
      vec(c,X,Z,X+k*2*A*scale,Z-19.6*k*scale,b,5);
      vec(c,X,Z,X,Z+19.6*k*scale,o,5);
      t(c,'T',x+20,174,25,b);t(c,'mg',X+44,411,24,o);
      if(n===2){
        line(c,X+2*k*A*scale,Z-19.6*k*scale,X+2*k*A*scale,Z,b,2,true);
        vec(c,X,Z,X+2*k*A*scale,Z,g);t(c,'mA',X+66,Z+30,23,g);
      }else{
        vec(c,X,Z,X-2*k*A*q,Z,y,5);t(c,'−mA',X-85,Z-31,23,y);
      }
    }
    dot(c,X,Z,b,12);
    row(0,'θ = '+num(a*180/Math.PI)+'°',y);
    row(1,'A = '+num(A)+' m/s²',g);
    if(n===1){row(3,'tan θ = 3 / 4',w);row(4,tr('偏角保持不變','Constant tilt'),d,24)}
    else{row(2,'T = '+num(T)+' N',b);row(3,'mg = 19.60 N',o);
      row(4,n===3?'−mA = −14.70 N':'T sin θ = '+num(2*A)+' N',n===3?y:g);
      row(5,n===3?'a′ₓ = 0':'aₓ = A',w)}
  });
})();
