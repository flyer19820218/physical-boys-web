(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,axes,parts}=P12;
  const box=(c,x0,z0,x1,z1,col=d)=>{c.save();c.strokeStyle=col;c.lineWidth=4;c.strokeRect(x0,z0,x1-x0,z1-z0);c.restore()};
  mount('mix',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('各氣體各自充滿容器，壓力相加','Each gas fills the container; pressures add'),tr('分壓 = 莫耳分率 × 總壓','Partial pressure = mole fraction × total'),tr('不反應的氣體混合，各自適用波以耳','Mixing: each gas follows Boyle on its own'),tr('排水集氣：總壓含水蒸氣','Collection over water includes vapor')][n-1],
      ['P總 = P₁ + P₂ + …（道耳吞）','Pᵢ = xᵢ P總','Pᵢ′ = Pᵢ Vᵢ / V總','P氣體 = P總 − P水蒸氣'][n-1]);
    if(n===1){
      box(c,50,150,330,400);
      parts(c,52,152,328,398,4,p*6,b,1,7,1);parts(c,52,152,328,398,8,p*6,o,2,7,1);
      t(c,'12.3 L · 300 K',190,432,22,w,260);
      const B=[[385,2,b,'N₂'],[450,4,o,'O₂'],[515,6,y,tr('總','Tot')]];
      B.forEach(([x,P,col,nm],i)=>{const s=phase(p,i*.2,.55+i*.2),h=P*34*s;c.fillStyle=rgba(col,.45);c.fillRect(x-22,400-h,44,h);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x-22,400-h,44,h);t(c,num(P*s,0),x,400-h-14,22,w,40);t(c,nm,x,424,22,col,50)});
      line(c,355,400,545,400,d,2);
      row(0,tr('P = nRT / V = 2n（atm）','P = nRT/V = 2n (atm)'),y,24);row(1,tr('N₂ 1 mol：P = 2 atm','N₂ 1 mol: P = 2 atm'),b,24);row(2,tr('O₂ 2 mol：P = 4 atm','O₂ 2 mol: P = 4 atm'),o,24);row(3,'P總 = 2 + 4 = 6 atm',y,26);row(4,tr('總壓 ∝ 總莫耳數 3 mol','Total P ∝ 3 mol total'),g,23);
      return;
    }
    if(n===2){
      const X=[[.78,b,'N₂'],[.21,o,'O₂'],[.01,y,'Ar']];let x=60;
      X.forEach(([f,col,nm],i)=>{const s=phase(p,i*.2,.55+i*.2),wd=Math.max(4,f*480)*s;c.fillStyle=rgba(col,.5);c.fillRect(x,190,wd,70);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x,190,wd,70);
        if(f>.1&&s>.5){t(c,nm+'  '+f,x+wd/2,225,24,w,wd-8)}
        x+=wd});
      t(c,tr('空氣（1 atm）','Air (1 atm)'),300,160,24,w,300);
      t(c,'N₂ 0.78 atm',130,300,22,b,170);t(c,'O₂ 0.21 atm',360,300,22,o,170);t(c,tr('Ar 約 0.01 atm','Ar about 0.01 atm'),310,340,22,y,260);
      t(c,tr('上例 6 atm：x(N₂) = 1/3 → 2 atm','Earlier 6 atm: x(N₂)=1/3 → 2 atm'),300,395,22,d,500);
      row(0,'xᵢ = nᵢ / n總',y,27);row(1,'Pᵢ = xᵢ P總',g,27);row(2,'N₂：0.78 × 1 = 0.78',b,25);row(3,'O₂：0.21 × 1 = 0.21',o,25);row(4,tr('分壓相加 = 總壓','Partials add to the total'),w,25);
      return;
    }
    if(n===3){
      box(c,60,125,160,225,b);box(c,190,125,340,225,o);line(c,160,175,190,175,d,4);
      parts(c,62,127,158,223,6,p*6,b,1,6,1);parts(c,192,127,338,223,6,p*6,o,2,6,1);
      t(c,'A 2 L　3 atm',110,250,22,b,120);t(c,'B 3 L　2 atm',265,250,22,o,150);
      const s=phase(p,.25,.8);
      t(c,tr('打開閥門，T 不變，V總 = 5 L','Open the valve, same T, V total = 5 L'),300,285,22,w,520);
      box(c,60,310,310,400,w);
      if(s>0){c.save();c.globalAlpha=s;parts(c,62,312,308,398,6,p*6,b,1,6,1);parts(c,62,312,308,398,6,p*6,o,2,6,1);c.restore()}
      t(c,'5 L',185,426,22,w,80);
      row(0,'A：3 × 2 = P′ × 5',b,26);row(1,'P′ᴀ = 1.2 atm',b,28);row(2,'B：2 × 3 = P′ × 5',o,26);row(3,'P′ʙ = 1.2 atm',o,28);row(4,'P總 = 2.4 atm',g,28);
      return;
    }
    // n===4 排水集氣
    c.save();c.strokeStyle=b;c.lineWidth=4;c.strokeRect(50,330,300,70);c.fillStyle=rgba(b,.25);c.fillRect(52,350,296,48);c.restore();
    c.save();c.strokeStyle=d;c.lineWidth=4;c.beginPath();c.moveTo(150,170);c.lineTo(150,370);c.moveTo(230,170);c.lineTo(230,370);c.moveTo(150,170);c.lineTo(230,170);c.stroke();c.fillStyle=rgba(b,.25);c.fillRect(152,350,76,20);c.restore();
    parts(c,152,175,228,346,Math.round(8*Math.min(1,q*1.5)),p*6,g,1,6,1);
    t(c,'H₂',190,235,24,g,60);t(c,tr('水槽','Water'),300,380,22,b,80);
    t(c,'760 mmHg',370,112,22,w,140);
    const hv=27*.34,hg=733*.34;c.fillStyle=rgba(g,.45);c.fillRect(400,400-hg,60,hg);c.strokeStyle=g;c.lineWidth=3;c.strokeRect(400,400-hg,60,hg);
    c.fillStyle=rgba(o,.6);c.fillRect(400,400-hg-hv,60,hv);c.strokeStyle=o;c.lineWidth=3;c.strokeRect(400,400-hg-hv,60,hv);
    t(c,'H₂ 733',520,400-hg/2,22,g,100);t(c,tr('蒸氣 27','Vapor 27'),520,400-hg-hv-14,22,o,100);
    row(0,tr('P總 = P(H₂) + P(蒸氣)','P tot = P(H₂) + P(vapor)'),y,22);row(1,'760 = P(H₂) + 27',w,25);row(2,'P(H₂) = 733 mmHg',g,26);row(3,'1 atm = 760 mmHg',d,25);row(4,tr('27°C 水蒸氣壓約 27 mmHg','Vapor pressure ≈ 27 mmHg at 27°C'),o,22);
  });
})();
