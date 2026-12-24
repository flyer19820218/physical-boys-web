/* Closing jaws, two reported precisions, and the same readings in metres. */
(() => {
  'use strict';
  const {w,d,y,g,b,o,move,lerp,rgba,arrow,box,line,txt,circle,gradient,metal,ball,stage,result,mount}=P01Art;
  function jaw(c,x,side) {
    c.save(); c.translate(x,0);c.scale(side,1);
    c.beginPath();c.moveTo(0,163);c.lineTo(0,364);c.lineTo(-16,360);c.lineTo(-48,269);c.lineTo(-48,163);
    c.closePath();c.fillStyle=gradient(c,-48,0,0,0,['#7b949c','#e6f1f4','#afc0c6','#f0fafa']);c.fill();
    line(c,-4,232,-4,359,'#728b90',2);
    box(c,-58,111,61,80,5,metal(c,111,80),'#8ba4af');
    circle(c,-28,151,11,'#536572','#ffffff');line(c,-33,156,-23,146,'#e3eff2',3);c.restore();
  }
  mount('digits',(c,{n,p})=>{
    const k=move(p);
    stage(c,[tr('兩組同學，量同一顆鋼珠','Two groups measure the same sphere'),tr('最後一位記到哪裡？','Which place is the last reported digit?'),tr('改變單位，測量資訊會變嗎？','Does a change of units change the information?'),tr('乘積該記幾位有效數字？','How many significant figures in the product?')][n-1]);
    const gap=n===1?86*(1-k):0;
    box(c,38,123,370,54,4,metal(c,123,54));
    for(let i=0;i<53;i++)line(c,43+7*i,124,43+7*i,i%5?138:151,'#314552',1.5);
    jaw(c,130,1);jaw(c,286+gap,-1);
    ball(c,208,275,78);
    const mid=208+gap/2;
    arrow(c,mid,389,130,389,b,3,10);arrow(c,mid,389,286+gap,389,b,3,10);
    [130,286+gap].forEach(x=>line(c,x,367,x,401,b,2));
    txt(c,(12+gap*12/156).toFixed(2)+' mm',mid,417,23,b);
    if(n<4){
      const metres=n===3&&k>.47;
      [b,g].forEach((color,i)=>{
        const cy=165+i*170;
        box(c,451,cy-68,470,139,16,'#102521',rgba(color,.45));
        const val=metres?['0.0120','0.01200'][i]:['12.0','12.00'][i];
        const show=n!==1||p>.69;
        txt(c,[tr('甲組','Group A'),tr('乙組','Group B')][i],479,cy-33,22,color,145,'left');
        if(show)txt(c,(3+i)+tr(' 位有效數字',' significant figures'),897,cy-33,22,w,252,'right');
        if(!show){txt(c,'···',686,cy+20,39,d);return}
        const x0=650-(val.length-1)*21+(n===3?Math.sin(k*Math.PI)*18:0);
        for(let j=0;j<val.length;j++){
          const x=x0+j*42, last=j===val.length-1;
          const alpha=n===2?k:n>2?1:0;
          if(last)box(c,x-20,cy-4,40,56,7,rgba(y,.23*alpha));
          txt(c,val[j],x,cy+21,40,last&&alpha>.4?y:metres&&j<3?d:w);
        }
        txt(c,metres?'m':'mm',852,cy+25,27,color);
      });
    }else{
      txt(c,'12.00 mm  ×  2.5',675,145,41,w);
      txt(c,tr('4 位','4 s.f.'),580,198,25,b);txt(c,tr('2 位','2 s.f.'),791,198,25,y);
      line(c,770,224,819,224,y,4);
      const val='30.000';
      for(let j=0;j<val.length;j++)txt(c,val[j],553+42*j,290,40,j<2?y:rgba(w,1-.8*k));
      txt(c,'mm',833,290,30,w);
      if(k>.25)line(c,618,290,618+176*k,290,o,3);
      txt(c,'3.0 × 10¹ mm',682,392-14*k,39,rgba(y,k));
    }
    result(c,[
      tr('12.0 mm 和 12.00 mm 的數值相同','12.0 mm and 12.00 mm have the same numerical value'),
      tr('甲記到 0.1 mm，乙記到 0.01 mm','A reports to 0.1 mm, B to 0.01 mm'),
      tr('前面的零只定位，末尾的零仍有效','Leading zeros locate the decimal. Trailing zeros still count.'),
      tr('乘除看最少有效位數，2.5 限制為兩位','For products, the factor 2.5 limits this result to two figures')
    ][n-1]);
  });
})();
