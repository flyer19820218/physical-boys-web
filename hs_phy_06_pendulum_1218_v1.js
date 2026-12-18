(()=>{
  'use strict';
  const {w,d,b,y,o,g,num,phase,t,line,vec,dot,board,mount,pi,tau,G,rad,swing,arc,rgba}=P06;
  function bob(c,x,z,r,a,extent,col){
    line(c,x,z,x,z+r+19,rgba(d,.7),2,true);
    arc(c,x,z,r,pi/2-extent,pi/2+extent,rgba(col,.4),2);
    const X=x+r*Math.sin(a),Z=z+r*Math.cos(a);
    line(c,x,z,X,Z,w,3);dot(c,x,z,d,6);dot(c,X,Z,col,11);
    arc(c,x,z,57,pi/2,pi/2-a,col);return [X,Z];
  }
  mount('pendulum',(c,{n,p})=>{
    if(n===4)return P06.matchPeriod(c,p,true);
    const scene=n===5?3:n-1;
    const f=phase(p);
    const row=board(c,[tr('張力沿繩，重力有切向分量','Only gravity has a tangential component'),tr('同一個角度，弧度與正弦值差多少？','Compare the angle in radians with its sine'),tr('小角度下，沿弧近似簡諧','Small oscillations along the arc'),tr('同擺長，從 5° 與 60° 釋放','Same length · release at 5° and 60°')][scene],
      ['F(tan) = −mg sin θ','sin θ ≈ θ    (rad)','a(tan) ≈ −gθ = −g(s/ℓ) = −(g/ℓ)s','ℓ = 1 m    g = 9.8 m/s²'][scene]);
    if(n===1){
      const a=rad(40),u=Math.sin(a),v=Math.cos(a);
      const [x,z]=bob(c,216,119,232,a,a,y);
      const k=118*f;
      line(c,x-k*u*v,z+k*u*u,x,z+k,d,2,true);
      line(c,x+k*u*v,z+k*v*v,x,z+k,d,2,true);
      vec(c,x,z,x,z+k,o);vec(c,x,z,x-k*u*v,z+k*u*u,b);
      vec(c,x,z,x+k*u*v,z+k*v*v,g);
      t(c,'mg',407,423,24,o);t(c,'θ',248,199,24,y);
      row(0,'θ = 40°',y);row(1,tr('重力分解','Weight components'),w,24);
      row(2,tr('切向回復力','Tangential'),b,23);row(3,'−mg sin θ',b);
      row(4,tr('徑向向外分量','Radially outward'),g,23);row(5,'mg cos θ',g);
    }else if(n===2){
      const a=rad(5+55*f),x=132,z=360,r=295,X=x+r*Math.cos(a),Z=z-r*Math.sin(a);
      line(c,x,z,x+r,z,w,3);line(c,x,z,X,Z,w,3);
      arc(c,x,z,r,0,-a,y,5);line(c,X,z,X,Z,b,5);dot(c,X,Z,w,6);
      arc(c,x,z,57,0,-a,d);t(c,'r = 1',300,400,24,w);
      row(0,'θ = '+num(a*180/pi,1)+'°');row(1,tr('弧長','Arc length'),y,24);
      row(2,'θ = '+num(a,5),y);row(3,tr('鉛直高度','Height'),b,24);
      row(4,'sin θ = '+num(Math.sin(a),5),b);
      row(5,'Δ = '+num(a-Math.sin(a),5),g);
    }else if(n===3){
      const a=rad(5)*Math.cos(tau*f);
      const [x,z]=bob(c,285,111,264,a,rad(5),b);
      vec(c,x,z,x-105*Math.cos(tau*f)*Math.cos(a),z+105*Math.cos(tau*f)*Math.sin(a),y);
      t(c,tr('切向加速度（放大）','Tangential acceleration (enlarged)'),285,423,23,y);
      row(0,'ℓ = 1 m');row(1,'g = 9.8 m/s²');row(2,'θ = '+num(a,4)+' rad',d);
      row(3,'s = '+num(a,4)+' m',b);row(4,'a(tan) ≈ '+num(-G*a,3)+' m/s²',y);
      row(5,'s = ℓθ    ⇒    θ = s/ℓ',g);
    }else{
      const time=1.75*tau*f;
      for(const [deg,x,col,i] of [[5,133,b,0],[60,378,o,1]]){
        const model=swing(deg),a=model.theta(time);
        bob(c,x,151,206,a,rad(deg),col);t(c,deg+'°',x,111,25,col);
        t(c,'θ = '+num(a*180/pi,1)+'°',x,414,23,col);
        row(2+i*2,deg+'°',col);row(3+i*2,'T = '+num(model.period/Math.sqrt(G),3)+' s',col);
      }
      row(0,'t = '+num(time/Math.sqrt(G),2)+' s');row(1,tr('由靜止釋放','From rest'),d,23);
    }
  },[5,5,6,14,5]);
})();
