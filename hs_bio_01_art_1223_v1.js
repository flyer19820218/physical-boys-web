// All lengths here are diagram coordinates unless a scale is drawn.
const Bio01 = (() => {
  const {white:W,teal:C,green:G,yellow:Y,coral:O,dim:D,pink:P}=W5.COL;
  const T=Math.PI*2;
  function ink(c){
    function fitText(t,x,y,max=890,col=W,size=26){
      do {c.font='700 '+size+'px "Noto Sans TC",sans-serif';
        if(c.measureText(t).width<=max||size===22)break;
        --size;
      }while(size>=22);
      c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y);
    }
    function path(points,col,w=3,fill){
      c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}
      if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
    }
    function oval(x,y,r,b,color,stroke,width=2){
      c.beginPath();c.ellipse(x,y,r,b,0,0,T);
      if(color){c.fillStyle=color;c.fill()}
      if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
    }
    function bead(x,y,r,col){
      const g=c.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r);
      g.addColorStop(0,'#fafff4');g.addColorStop(.38,col);g.addColorStop(1,W5.mix(col,'#102820',.46));
      oval(x,y,r,r,g);
    }
    function box(x,y,w,h,color,stroke,r=16){
      W5.rr(c,x,y,w,h,r);c.fillStyle=color;c.fill();
      if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}
    }
    function arrow(x,y,X,Z,col=C){
      const a=Math.atan2(Z-y,X-x);
      path([[x,y],[X,Z]],col,4);
      path([-.5,.5].map(i=>[X-17*Math.cos(a+i),Z-17*Math.sin(a+i)]).concat([[X,Z]]),col,1,col);
    }
    return {txt:fitText,path,oval,bead,box,arrow};
  }
  function scene(name,lines,draw){
    W5.register(name,{canvas:'cvs-'+name,steps:lines.map(()=>6),draw(c,s){
      const a=ink(c), [z,e,zh,en]=lines[s.n-1];
      c.lineJoin=c.lineCap='round';
      a.txt(tr(z,e),480,48,912,Y,31);
      a.box(18,86,924,364,'#102b27','#285449');
      draw(c,a,s.n,W5.ease(s.p*1.25),s);
      a.txt(tr(zh,en),480,494,914,W,26);
    }});
  }
  return {ink,scene,W,C,G,Y,O,D,P,T};
})();
