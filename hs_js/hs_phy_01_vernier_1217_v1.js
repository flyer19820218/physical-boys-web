/* 20 vernier intervals occupy exactly 19 main-scale millimetres.
   Shared student view: drawVernier(ctx, mm, reveal), 960 × 240. */
(() => {
  'use strict';
  const {w,d,y,g,b,o,move,lerp,rgba,arrow,box,line,txt,circle,metal,stage,result,mount}=P01Art;
  const ink='#112f39';
  function scale(c,reading,highlight,markMain=false,scan=-1) {
    const whole=Math.floor(reading),fraction=reading-whole,start=100+40*fraction;
    const match=Math.round(fraction*20),X=start+38*match;
    c.save();
    box(c,16,8,928,109,8,metal(c,8,109),'#e1f0f6');
    box(c,start-31,119,822,109,9,metal(c,119,109),'#e1f0f6');
    for(let i=-1;i<=20;i++) {
      const x=100+40*i, major=(whole+i)%5===0;
      line(c,x,major?54:68,x,117,ink,major?3:2);
      if(major||i===0||i===1)txt(c,String(whole+i),x,33,22,ink,39);
    }
    for(let i=0;i<=20;i++){
      const x=start+38*i, major=i%5===0;
      line(c,x,120,x,major?180:166,ink,major?3:2);
      if(major||highlight&&i===match)txt(c,String(i),x,202,22,ink,37);
    }
    if(markMain){
      box(c,100,64,start-100,52,0,'rgba(251,161,11,.6)');
      line(c,100,58,100,117,'#9e410c',4);line(c,start,104,start,183,'#005779',4);
      arrow(c,100,5,100,17,'#923203',3,9);
    }
    if(scan>=0){
      const sx=start+scan*38;
      box(c,sx-9,53,18,125,5,'rgba(255,210,31,.3)','#865308',2);
    }
    if(highlight){
      box(c,X-12,54,24,127,6,'rgba(255,233,98,.65)','#92520d',2);
      line(c,X,61,X,173,'#ad360c',4);
    }
    c.restore();
  }
  window.drawVernier=(c,reading,highlight=false)=>scale(c,reading,highlight,highlight);
  mount('vernier',(c,{n,p})=>{
    const k=move(p);
    stage(c,[tr('主尺 19 格，恰好對上游標 20 格','19 main intervals span 20 vernier intervals'),tr('游標零線左邊的主尺讀數','Read the main scale just left of vernier zero'),tr('哪一條線和主尺對齊？','Which vernier mark aligns with a main mark?'),tr('讀到 0.05 mm，捨入的範圍有多寬？','What is the rounding interval for a 0.05 mm reading?')][n-1]);
    c.save();c.translate(0,80);
    scale(c,n===1?12:n===2?12+.35*k:12.35,n===3&&k===1,n===2&&k>.7||n===3,n===3&&k<1?7*k:-1);
    if(n===1){
      const x=100+760*k;
      line(c,100,51,x,51,'#006f89',5);line(c,100,181,x,181,'#9f4305',5);
      line(c,x,51,x,181,'#974505',2);
      line(c,100,51,100,181,'#974505',2);
    }
    c.restore();
    if(n===1){
      txt(c,tr('主尺一格  1 mm','Main interval  1 mm'),244,369,27,b,407);
      txt(c,tr('游標一格  19 ÷ 20 = 0.95 mm','Vernier  19 ÷ 20 = 0.95 mm'),700,369,27,y,455);
      result(c,tr('最小讀數  1 − 0.95 = 0.05 mm','Resolution  1 − 0.95 = 0.05 mm'));
    }else if(n===2){
      arrow(c,192,371,100+14*k,315,b,4,13);
      txt(c,tr('游標零線','Vernier zero'),210,398,24,b);
      txt(c,tr('12 mm  ≤  直徑  <  13 mm','12 mm  ≤  diameter  <  13 mm'),598,369,30,w);
      result(c,tr('先讀整數部分  12 mm','The whole millimetres give 12 mm'));
    }else if(n===3){
      const i=Math.round(7*k);
      txt(c,k===1?tr('第 7 格對齊','Mark 7 aligns'):tr('尋找對齊線','Scanning marks'),227,372,28,b);
      txt(c,i+' × 0.05 mm = '+(i*.05).toFixed(2)+' mm',650,372,30,y);
      result(c,k===1?'12 mm + 0.35 mm = 12.35 mm':tr('游標的格數要從零開始數','Count from zero on the vernier'));
    }else{
      const dx=276*k;
      box(c,480-dx,344,2*dx,23,3,rgba(g,.48));
      line(c,145,368,815,368,d);
      [204,480,756].forEach((x,i)=>{
        line(c,x,333,x,376,i===1?y:g,3);
        txt(c,['12.325','12.350','12.375'][i]+' mm',x,405,23,i===1?y:w);
      });
      result(c,tr('均勻分布  uB = 0.05 ÷ √12 ≈ 0.0144 mm','Uniform model  uB = 0.05 ÷ √12 ≈ 0.0144 mm'));
    }
  });
})();
