(()=>{
  'use strict';
  const {w,d,b,y,o,g,num,phase,fitText:t,line,vec,dot,board,mount,model,ramp}=P04;
  mount('coupled',(c,{n,p})=>{
    const q=phase(p),s=model(3,30);
    const row=board(c,[tr('沿繩選正向','Choose signs along the cord'),tr('只看 A，沿坡向上為正','A alone · positive uphill'),tr('只看 B，鉛直向下為正','B alone · positive down'),tr('兩式相加，消去張力','Add the equations to eliminate tension')][n-1],
      ['θ = 30°     g = 9.8 m/s²','T − 19.6 = 4a','29.4 − T = 3a','a = (29.4 − 19.6) / 7 = 1.4 m/s²'][n-1]);
    if(n===1||n===4){
      const {ax,az,bx,bz,u,v}=ramp(c,30,n===4?70*q*q:0);
      const l=94*(n===1?q:1);
      vec(c,ax-46*v,az-46*u,ax-46*v+l*u,az-46*u-l*v,b);
      vec(c,bx+53,bz-28,bx+53,bz-28+l,o);
      t(c,n===1?'+':'a',ax-42,az-64,26,b);t(c,n===1?'+':'a',bx+76,bz+16,26,o);
      row(0,'A   4 kg',b);row(1,'B   3 kg',o);
      if(n===1){row(3,tr('繩長不變','Fixed length'),y);row(4,'Δs(A) = Δs(B)',w);row(5,tr('由靜止釋放','Release from rest'),d)}
      else{row(2,'7a = 9.8',w);row(3,'T = 29.4 − 3a',y);row(4,'T = '+num(s.T,1)+' N',y);row(5,'Δs = '+num(.7*q*q)+' m',g)}
      return;
    }
    const x=275,z=251;
    if(n===2){
      const u=Math.sqrt(3)/2,v=.5,k=4.5;
      line(c,66,372,478,134,d,2,true);
      vec(c,x,z,x,z+k*39.2,o);t(c,'mg',235,414,24,o);
      const h=19.6*k*q,j=h*Math.sqrt(3);
      vec(c,x,z,x-h*u,z+h*v,b);vec(c,x,z,x+j*v,z+j*u,b);
      line(c,x-h*u,z+h*v,x,z+h*2,d,2,true);line(c,x+j*v,z+j*u,x,z+h*2,d,2,true);
      vec(c,x,z,x-19.6*k*Math.sqrt(3)*v,z-19.6*k*1.5,g);
      vec(c,x,z,x+s.T*k*u,z-s.T*k*v,y);
      t(c,'N',166,118,25,g);t(c,'T',400,160,25,y);
      t(c,'mg sin θ',127,290,22,b);t(c,'mg cos θ',422,393,22,b);
      row(0,'A   4 kg',b);row(1,'mg = 39.2 N',o);row(2,'N = mg cos θ',g);
      row(3,'≈ 33.95 N',g);row(4,'mg sin θ',b);row(5,'= 19.6 N',b);
    }else{
      vec(c,x,z,x,z-5*s.T*q,y,6);vec(c,x,z,x,z+5*29.4*q,o,6);
      t(c,'T',320,128,26,y);t(c,'29.4 N',355,394,26,o);
      vec(c,96,175,96,350,d,2);t(c,'+',96,383,26,d);
      row(0,'B   3 kg',o);row(1,'mg = 29.4 N',o);row(2,tr('向下為正','Down is positive'),w);
      row(4,'ΣF = mg − T');row(5,'T = 29.4 − 3a',y);
    }
    dot(c,x,z,w,7);
  });
})();
