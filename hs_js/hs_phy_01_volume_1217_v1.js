/* The axes of the right triangle are independent standard uncertainty components.
   One measured diameter occurs three times, so its relative sensitivity is three. */
(() => {
  'use strict';
  const {w,d,y,g,b,o,move,lerp,rgba,arrow,box,line,txt,circle,ball,stage,result,mount}=P01Art;
  const D=12.35, ua=Math.sqrt(.025/20),ub=.020,uc=Math.hypot(ua,ub);
  const V=d=>Math.PI*d**3/6;
  mount('volume',(c,{n,p})=>{
    const k=move(p);
    stage(c,[tr('把重複測量和獨立的校正項合起來','Combine repeatability with an independent calibration term'),tr('從一條直徑，算出整顆鋼珠的體積','From a single diameter to the volume of the sphere'),tr('直徑改變一點，體積會改變多少？','How sensitive is volume to diameter?'),tr('把體積和它的標準不確定度一起報告','Report the volume with its standard uncertainty')][n-1]);
    if(n===1){
      const x=87,y0=364,dx=ua*10000,dy=ub*10000;
      const a=move(p,0,.28),h=move(p,.28,.50),q=move(p,.50,.83);
      c.beginPath();c.moveTo(x,y0);c.lineTo(x+dx,y0);c.lineTo(x+dx,y0-dy);c.closePath();
      c.fillStyle=rgba(g,.10*q);c.fill();
      line(c,x,y0,x+dx*a,y0,b,6);
      line(c,x+dx,y0,x+dx,y0-dy*h,o,6);
      if(h>.91){
        line(c,x+dx-23,y0-23,x+dx-23,y0,w,2);
        line(c,x+dx-23,y0-23,x+dx,y0-23,w,2);
      }
      line(c,x,y0,x+dx*q,y0-dy*q,g,6);
      txt(c,'uA',x+dx/2,401,30,b);txt(c,'uB',x+dx+40,262,30,o);
      c.save();c.translate(x+dx/2-15,y0-dy/2-27);c.rotate(-Math.atan2(dy,dx));txt(c,'u(d)',0,0,31,g);c.restore();
      txt(c,tr('重複測量','Repeatability'),717,152,24,b);
      txt(c,'uA ≈ 0.03536 mm',717,203,32,w);
      txt(c,tr('獨立校正項','Independent calibration'),717,278,24,o);
      txt(c,'uB = 0.020 mm',717,329,32,w);
      result(c,'u(d) = √(uA² + uB²) ≈ 0.0406 mm',g);
      return;
    }
    const x=221,cy=250,r=132,delta=n===3?uc*k:0,rad=r*(1+delta/D);
    ball(c,x,cy,rad);
    c.save();c.strokeStyle=rgba(b,.9);c.lineWidth=2.5;
    c.beginPath();c.ellipse(x,cy,rad,rad*.31,0,0,Math.PI);c.stroke();
    c.setLineDash([6,6]);c.beginPath();c.ellipse(x,cy,rad,rad*.31,0,Math.PI,2*Math.PI);c.stroke();c.restore();
    const q=n===2?move(p,0,.44):1;
    if(q>.03){
      arrow(c,x,cy,x-rad*q,cy,y,4,13);arrow(c,x,cy,x+rad*q,cy,y,4,13);
    }
    txt(c,'d = '+(D+delta).toFixed(n===3?4:2)+' mm',x,412,25,y);
    if(n===2){
      txt(c,'V = (4 ÷ 3) πr³',673,142,38,b);
      txt(c,'r = d ÷ 2',673,228,32,y);
      txt(c,'V = πd³ ÷ 6',673,320,42,rgba(g,move(p,.2,.58)));
      result(c,'V = π × 12.35³ ÷ 6 ≈ '+V(D).toFixed(2)+' mm³');
    }else if(n===3){
      const changes=[delta/D,V(D+delta)/V(D)-1];
      changes.forEach((v,i)=>{
        const top=141+i*129,col=i?g:y;
        txt(c,i?tr('體積變化','Volume change'):tr('直徑變化','Diameter change'),431,top,25,col,290,'left');
        txt(c,'+'+(100*v).toFixed(3)+'%',890,top,27,w,160,'right');
        box(c,430,top+31,460,34,8,'#23433c');
        box(c,430,top+31,460*v/.01,34,8,col);
      });
      txt(c,tr('同一刻度，每一整條代表 1%','Same scale. Each full bar represents 1%.'),663,395,23,d,514);
      result(c,tr('小變化時  ΔV / V ≈ 3 Δd / d','For small changes  ΔV / V ≈ 3 Δd / d'));
    }else{
      txt(c,'u(V) ≈ 3V × u(d) ÷ d',666,135,33,b,505);
      txt(c,'≈ '+(3*V(D)*uc/D).toFixed(2)+' mm³',666,194,32,g);
      const xc=671,span=169*k;
      box(c,xc-span,285,2*span,22,5,rgba(g,.24));
      line(c,xc-span,296,xc+span,296,g,4);
      [xc-span,xc+span].forEach(a=>line(c,a,278,a,314,g,4));
      circle(c,xc,296,9,y);
      txt(c,'986',xc,352,27,y);
      if(k>.57){txt(c,'976',xc-169,352,25,g);txt(c,'996',xc+169,352,25,g)}
      txt(c,'mm³',xc,403,22,w);
      result(c,'V = (986 ± 10) mm³',g);
    }
  });
})();
