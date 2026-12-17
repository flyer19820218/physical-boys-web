/* Time is slowed for display. The measured fall and both candidate laws use one clock. */
(() => {
  'use strict';
  const {w,d,y,g,b,o,move,lerp,rgba,arrow,box,line,txt,circle,ball,stage,result,mount}=P01Art;
  mount('dimension',(c,{n,p})=>{
    const t=Math.min(1,p/.79),accel=9.8,dist=.5*accel*t*t,top=151;
    const Y=m=>top+24*m;
    stage(c,[tr('鋼珠從靜止落下，忽略空氣阻力','A sphere falls from rest without air resistance'),tr('用 gt 計算落下的距離？','Could gt give the distance fallen?'),tr('再乘一次時間，因次對了嗎？','Does multiplying by time again give length?'),tr('兩個式子都得到公尺，哪一個符合觀測？','Both give metres. Which matches the observation?')][n-1]);
    const compare=n===4;
    box(c,33,85,420,343,16,'#0e2321','#385851');
    txt(c,tr('落下距離（m）','Drop (m)'),125,113,22,d,160);
    txt(c,tr('觀測','Observed'),252,113,22,b,100);
    if(compare)txt(c,'gt²',368,113,24,o);
    for(let i=0;i<=10;i++){
      const yy=Y(i);
      line(c,110,yy,423,yy,'rgba(191,217,211,.13)',1);
      line(c,i%2?102:94,yy,110,yy,d);
      if(i%2===0)txt(c,String(i),74,yy,22,w);
    }
    line(c,110,top,110,Y(10),d,2);
    for(let j=0;j<=4;j++){
      const tau=j/4;
      if(tau>t)break;
      circle(c,252,Y(.5*accel*tau*tau),6,rgba(b,.7));
      if(compare)circle(c,368,Y(accel*tau*tau),6,rgba(o,.65));
    }
    line(c,252,top,252,Y(dist),b,3);
    if(dist>1.1)arrow(c,179,top,179,Y(dist),b,3,11);
    ball(c,252,Y(dist),17);
    if(compare){
      line(c,368,top,368,Y(2*dist),o,3);
      circle(c,368,Y(2*dist),13,'#5b371f',o,4);
    }
    txt(c,'t = '+t.toFixed(2)+' s',699,114,29,y);
    if(n===1){
      txt(c,'g = 9.8 m/s²',699,187,35,w);
      txt(c,'h = '+dist.toFixed(2)+' m',699,267,42,b);
      txt(c,tr('等時間間隔，每 0.25 s 留一點','A mark every 0.25 s'),699,365,25,d,436);
      result(c,tr('落下 1 秒，鋼珠中心下降 4.9 m','In 1 second the centre of the sphere drops 4.9 m'));
    }else if(n===2||n===3){
      const squared=n===3,color=squared?g:o;
      txt(c,squared?'gt² = '+(accel*t*t).toFixed(2)+' m':'gt = '+(accel*t).toFixed(2)+' m/s',699,197,35,color);
      txt(c,squared?'(m/s²) × s² = m':'(m/s²) × s = m/s',699,274,30,w);
      txt(c,squared?'[gt²] = L':'[gt] = L / T',699,363,34,color);
      result(c,squared?tr('因次符合長度，還要檢查數值','The dimension is length. Check the numerical prediction next.'):tr('gt 的因次是速度，不能當作距離','The dimensions of gt are those of velocity, not distance'),color);
    }else{
      txt(c,tr('觀測值','Observation')+'  '+dist.toFixed(2)+' m',699,180,28,b);
      txt(c,'gt² = '+(2*dist).toFixed(2)+' m',699,262,32,o);
      txt(c,'½gt² = '+dist.toFixed(2)+' m',699,341,32,g);
      txt(c,tr('符合觀測','Matches the data'),699,396,23,g);
      result(c,tr('因次可以排除錯式，卻無法決定係數 ½','Dimensions can rule out a formula but cannot determine ½'));
    }
  });
})();
