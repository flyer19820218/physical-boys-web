/* Five readings, their average, the uncertainty of the mean and a common offset. */
(() => {
  'use strict';
  const {w,d,y,g,b,o,move,lerp,rgba,arrow,box,line,txt,circle,ball,stage,result,mount}=P01Art;
  const data=[12.25,12.30,12.35,12.40,12.45];
  const mean=data.reduce((a,v)=>a+v,0)/data.length;
  const sd=Math.sqrt(data.reduce((a,v)=>a+(v-mean)**2,0)/(data.length-1));
  const u=sd/Math.sqrt(data.length);
  const X=value=>106+(value-12.20)*1880;
  mount('scatter',(c,{n,p})=>{
    const k=move(p),bias=n===4?.10*k:0;
    stage(c,[tr('每次鬆開，再量一次','Release and measure again each time'),tr('每個讀數離平均值有多遠？','How far is each reading from the mean?'),tr('單次讀數的散布與平均值的標準不確定度','Spread of readings and standard uncertainty of the mean'),tr('零點偏了，整組數據一起移動','A zero offset shifts the whole sample')][n-1]);
    box(c,38,90,884,282,16,'#112825','#36544a');
    const mx=X(mean+bias);
    const band=n===3?lerp(sd,u,k):u;
    if(n>=3)box(c,mx-band*1880,105,band*3760,192,5,rgba(g,.14),rgba(g,.6));
    if(n===4){
      c.save();c.setLineDash([5,5]);line(c,X(mean),107,X(mean),301,d);c.restore();
      if(k>.25)arrow(c,X(mean),112,mx,112,o,3,10);
    }
    for(let i=0;i<=8;i++){
      const x=106+i*94;
      line(c,x,114,x,299,'rgba(178,223,212,.11)');
      line(c,x,297,x,309,d,2);
      txt(c,(12.2+i*.05).toFixed(2),x,336,22,w,88);
    }
    line(c,66,297,895,297,d,2);
    if(n===2)line(c,mx,297,mx,297-k*188,y,3);
    if(n>=3)line(c,mx,118,mx,297,y,3);
    data.forEach((v,i)=>{
      const q=n===1?move(p,i*.15,i*.15+.16):1;
      if(!q)return;
      const x=X(v+bias),cy=128+i*35;
      if(n===2)line(c,x,cy,lerp(x,mx,k),cy,b,3);
      if(n===4){
        circle(c,X(v),cy,10,'#193331','#678e81');
        line(c,X(v)+10,cy,x,cy,rgba(o,.55),2);
      }
      c.save();c.globalAlpha=q;
      ball(c,x,cy-45*(1-q),13);
      c.restore();
    });
    if(n===1){
      const count=Math.min(5,Math.floor(p/.15)+1);
      txt(c,tr('第 '+count+' 次讀數','Reading '+count),258,407,26,b);
      txt(c,data[count-1].toFixed(2)+' mm',662,407,31,y);
      result(c,tr('橫軸是直徑（mm），每個點代表一次測量','Diameter (mm) runs horizontally. Each point is one reading.'));
    }else if(n===2){
      txt(c,'(12.25 + 12.30 + 12.35 + 12.40 + 12.45) ÷ 5',480,407,26,w);
      result(c,tr('平均直徑  d̄ = 12.35 mm','Mean diameter  d̄ = 12.35 mm'));
    }else if(n===3){
      txt(c,tr('樣本標準差','Sample SD')+'  s ≈ '+sd.toFixed(3)+' mm',249,407,25,b,430);
      txt(c,tr('平均值','Mean')+'  uA ≈ '+u.toFixed(3)+' mm',705,407,25,g,430);
      result(c,'uA = s ÷ √5 ≈ 0.035 mm',g);
    }else{
      txt(c,tr('零點偏移','Offset')+'  +'+bias.toFixed(2)+' mm',249,407,26,o);
      txt(c,tr('平均值','Mean')+'  '+(mean+bias).toFixed(2)+' mm',705,407,26,y);
      result(c,tr('平均值跟著偏移，散布與 uA 卻不變','The mean shifts, but the spread and uA are unchanged'),o);
    }
  });
})();
