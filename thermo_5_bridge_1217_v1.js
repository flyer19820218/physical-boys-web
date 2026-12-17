// Expansion is exaggerated. Both halves are anchored at the outer end.
(()=>{
  'use strict';
  const {bead,gold,ice,paper,warm,gradient:G,oval,line,path,box,glow,ease,fitText:txt}=Heat5;
  function panorama(c,t,k){
    c.save();c.beginPath();c.rect(0,28,960,263);c.clip();
    c.fillStyle=G(c,0,28,0,235,'#375d83','#8dc7d1','#ffda9e');c.fillRect(0,28,960,263);
    const x=195+t*31,y=165-99*Math.sin(Math.PI*t/20);
    glow(c,x,y,96,'#ffe376e0');oval(c,x,y,26,26,'#fff5bb');
    for(let i=0;i<4;i++){
      const cx=(i*266+t*4)%1120-70,cy=82+29*(i%3);
      for(let j=0;j<5;j++)oval(c,cx+j*20,cy+5*Math.cos(j*1.5),24,10+4*Math.sin(j),'#ffffff60');
    }
    path(c,'M0 133L93 88L138 114L200 108L345 177L513 118L598 164L749 85L852 102L960 65V257H0Z','#537e8c');
    path(c,'M0 168L121 139L265 200L409 162L564 209L715 158L843 174L960 119V257H0Z','#285b62');
    c.fillStyle=G(c,0,225,0,295,'#689596','#286375');c.fillRect(0,225,960,70);
    for(let j=0;j<85;j++){
      const sx=(j*351+t*7)%1010-55,sy=231+j*37%64;
      line(c,sx,sy,sx+14+(j%6)*6,sy,'#e6ffff39',2);
    }
    for(const X of [168,792]){
      box(c,X-25,200,50,80,3,G(c,X-25,0,X+25,0,'#c6b9aa','#736f70','#55575b'));
      for(const dir of [-1,1])for(let i=1;i<=6;i++)line(c,X,67+4*i,X+dir*47*i,196,'#edf1e2',2);
      box(c,X-10,54,20,154,4,G(c,X-10,0,X+10,0,'#e67a56','#ac4537','#75362b'));
    }
    for(let d of [-1,1]){
      c.save();c.translate(480,0);c.scale(d,1);
      const a=22-14*k;
      box(c,a,193,500,24,2,G(c,0,193,0,217,'#f0d6ac','#718081','#293642'));
      line(c,a,182,480,182,'#d1e0db',3);
      for(let i=a;i<480;i+=22)line(c,i,182,i,193,'#d1e0db',2);
      line(c,a+4,195,a+4,211,paper,4);c.restore();
    }
    c.fillStyle='rgba(9,25,54,'+(.42*(1-k))+')';c.fillRect(0,28,960,263);
    oval(c,480,201,44,44,'#ffe06609',gold,3);
    line(c,451,234,350,298,gold,2);line(c,509,234,610,298,gold,2);
    c.restore();
  }
  Heat5.register('bridge',[4,6,4,6],(c,{n,t})=>{
    const k=ease((t-4)/6)-ease((t-14)/6),gap=63-43*k;
    panorama(c,t,k);
    box(c,25,45,177,49,14,'#0c242de6');
    txt(c,[tr('清晨','Dawn'),tr('受熱中','Warming'),tr('午後','Afternoon'),tr('夜間冷卻','Cooling')][n-1],113,70,gold,25);
    box(c,20,290,920,230,20,'#0a2021', '#689997',2);
    txt(c,tr('橋面接縫放大圖','Joint close-up'),180,324,paper,25);
    txt(c,n===1?tr('預留空間','Gap'):n===4?tr('縫變寬','Wider gap'):tr('縫變窄','Narrower gap'),480,323,gold,25);
    txt(c,tr('粒子大小不變','Same particle size'),784,324,ice,24);
    for(const d of [-1,1]){
      c.save();c.translate(480,0);c.scale(d,1);
      box(c,gap,359,435-gap,133,7,G(c,0,359,0,492,'#b9cacc','#435e69','#253f4a','#142d38'),'#93adb6');
      line(c,gap+8,362,gap+8,489,paper,4);
      for(let i=0;i<10;i++)for(let j=0;j<3;j++){
        const theta=15*t+1.43*i+3.7*j,amp=1.2+3*k;
        const x=415-i*(415-gap-29)/9+amp*Math.sin(theta),y=390+j*38+amp*Math.cos(theta*1.24);
        if(k>.1)glow(c,x,y,24,'#ff8a3240');
        bead(c,x,y,12,k>.5?'#ffb463':'#99d7f0',k>.5?'#a7451c':'#32576d');
      }
      arrow(c,1,350,gap,350,gold,3);
      c.restore();
    }
  });
})();
