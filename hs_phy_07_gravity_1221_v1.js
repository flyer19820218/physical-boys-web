(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,circ,globe,ball,person}=P07;
  const TAU=2*Math.PI;
  mount('gravity',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('引力隨距離平方遞減','Gravity falls off as 1/r²'),tr('牛頓的月球檢驗','Newton’s Moon test'),tr('引力成對：大小相等、加速度不同','A force pair: equal forces, unequal accelerations'),tr('用 g 和 R 秤出地球質量','Weighing the Earth with g and R')][n-1],
      ['F = G M m / r²','a月 = g / (60.3)²','F₁ = F₂ = G M m / r²','M = g R² / G'][n-1]);
    if(n===1){
      const sx=90,sz=268;
      globe(c,sx,sz,18,y);
      const reveal=[phase(p,0,.3),phase(p,.25,.55),phase(p,.5,.8)];
      line(c,sx,sz,sx+330,sz-66,rgba(d,.7),2,true);line(c,sx,sz,sx+330,sz+66,rgba(d,.7),2,true);
      [[190,1],[290,2],[390,3]].forEach(([x,m],i)=>{
        const s=40*m,r=reveal[i];if(r<=0)return;
        c.save();c.globalAlpha=r;
        c.fillStyle=rgba(b,.18);c.fillRect(x,sz-s/2,2,s);
        for(let a=0;a<m;a++)for(let e=0;e<m;e++){
          c.fillStyle=rgba(b,.22);c.fillRect(x-6+0,sz-s/2+a*40+2,12,36);
        }
        c.strokeStyle=b;c.lineWidth=2.5;c.strokeRect(x-6,sz-s/2,12,s);
        for(let a=1;a<m;a++)line(c,x-6,sz-s/2+a*40,x+6,sz-s/2+a*40,b,2);
        c.restore();
        t(c,(m===1?'r':m+'r'),x,sz+s/2+22,24,w,60);
      });
      t(c,tr('同樣的引力線穿過愈來愈大的面','The same field lines cross a growing area'),310,148,22,d,520);
      row(0,'F ∝ 1 / r²',y,30);
      row(1,'r　：　F = F₀',w,27);row(2,'2r　：　面積 4 倍 → F₀/4',b,24);row(3,'3r　：　面積 9 倍 → F₀/9',g,24);
      row(4,'G = 6.674×10⁻¹¹',w,26);row(5,'N·m²/kg²',d,24);
      return;
    }
    if(n===2){
      const cx=190,cz=268,R=150;
      globe(c,cx,cz,22,b,'地');circ(c,cx,cz,R,rgba(d,.7),2,true);
      const th=-.5+TAU*q*.45,x=cx+R*Math.cos(th),z=cz+R*Math.sin(th);
      ball(c,x,z,10,w);
      vec(c,x,z,x-Math.cos(th)*46,z-Math.sin(th)*46,o,5);
      line(c,cx,cz,x,z,rgba(y,.5),2,true);
      t(c,tr('不依比例','Not to scale'),cx+R*.25,cz+R+30,22,d,200);
      row(0,tr('月球距地心 ≈ 60.3 R','Moon at ≈ 60.3 R'),w,25);
      row(1,tr('若引力 ∝ 1/r²：','If gravity ∝ 1/r²:'),d,25);
      row(2,'g / 60.3² ≈ 2.70×10⁻³',o,25);
      row(3,tr('實測：4π²r / T²','Measured: 4π²r / T²'),d,25);
      row(4,'≈ 2.72×10⁻³ m/s²',g,26);
      row(5,tr('兩者差約 1%','Within about 1%'),y,26);
      return;
    }
    {
      const s=phase(p,0,.9);
      if(n===3){
        const ex=185+8*s,mx=440-70*s;
        globe(c,ex,268,64,b,'M');globe(c,mx,268,22,o,'m');
        const L=90;
        vec(c,ex+64,268,ex+64+L,268,y,7);vec(c,mx-22,268,mx-22-L,268,y,7);
        t(c,'F',ex+64+L/2,238,28,y,40);t(c,'F',mx-22-L/2,238,28,y,40);
        vec(c,ex,380,ex+4,380,g,6);vec(c,mx,380,mx-72,380,g,6);
        t(c,'a₁',ex+6,408,24,g,60);t(c,'a₂',mx-36,408,24,g,60);
        row(0,tr('M : m = 81 : 1','M : m = 81 : 1'),w,28);
        row(1,tr('兩力大小相等、方向相反','Equal and opposite forces'),y,24);
        row(2,'a₁ = F / M',b,28);row(3,'a₂ = F / m',o,28);
        row(4,'a₂ : a₁ = 81 : 1',g,28);row(5,tr('輕的那個動得多','The lighter one moves more'),d,24);
        return;
      }
      const cx=215,cz=290,R=120;
      globe(c,cx,cz,R,b);
      t(c,'M',cx,cz-6,40,'#0d201a',80);
      line(c,cx,cz,cx,cz-R,y,3);t(c,'R',cx+16,cz-R/2,26,y,40,'left');
      const px=cx+Math.sin(q*.4+.1)*R*.0,pz=cz-R;
      person(c,px,pz,w,.9);
      vec(c,px+34,pz-40,px+34,pz+36,o,6);t(c,'g',px+58,pz-4,26,o,40);
      row(0,tr('地表：m g = G M m / R²','Surface: m g = G M m / R²'),w,24);
      row(1,'g = 9.81 m/s²',o,26);row(2,'R = 6.371×10⁶ m',y,26);
      row(3,'G = 6.674×10⁻¹¹',w,26);row(4,'M ≈ 5.97×10²⁴ kg',g,28);
      row(5,tr('卡文迪西先量出 G','Cavendish measured G first'),d,23);
    }
  });
})();
