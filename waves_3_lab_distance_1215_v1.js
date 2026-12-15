// Student challenge: move the wall and compare two arrivals with the 0.1 s mark.
(() => {
  const {make,T}=M4Lab;
  const {label,ball,arrow,pill,COL:C}=W5;
  const {line,box}=EchoScene;
  const delay=d=>2*d/340;
  const change=(S,value)=>{ S.d=Math.max(5,Math.min(34,Math.round(value))); };
  make({
    key:'distance',tab:'tab2',touchNone:true,
    titleZh:'動手做：找出剛好能分辨回聲的位置',titleEn:'Try it: find the shortest distance for a distinct echo',
    subZh:'假設回聲夠響，聲速是 340 m/s。拖動牆壁或滑桿，觀察回聲抵達的時刻。',subEn:'Assume a loud enough echo and a speed of 340 m/s. Drag the wall or slider to change the arrival time.',
    tipZh:'先把牆移近，再逐漸拉遠。回聲記號剛好碰到綠線時，牆離你多遠？',tipEn:'Move the wall closer, then farther away. How far away is it when the echo reaches the green line?',
    init:()=>({d:12,drag:null}),
    controls:S=>[{kind:'buttons',items:[-1,1].map(dir=>({
      id:dir<0?'near':'far',zh:dir<0?'靠近 1 公尺':'拉遠 1 公尺',en:dir<0?'1 m closer':'1 m farther',
      on:()=>change(S,S.d+dir),disabled:()=>S.d===(dir<0?5:34)
    }))}],
    step:()=>false,
    pointer(S,type,x,y){
      if(type==='up'){S.drag=null;return false;}
      if(type==='down')S.drag=Math.abs(y-463)<45?'slider':(y>50&&y<210&&Math.abs(x-110-22*S.d)<55?'wall':null);
      if(!S.drag)return false;
      change(S,S.drag==='slider'?5+(x-260)*29/600:(x-110)/22);
    },
    draw(c,S){
      const wall=110+22*S.d, echo=100+3800*delay(S.d);
      box(c,22,18,916,197);
      WV.speaker(c,86,135,{s:.86});
      arrow(c,110,108,wall,108,C.yellow,4);
      arrow(c,wall,162,110,162,C.teal,4);
      pill(c,S.d+' m',(110+wall)/2,59,C.white,24);
      c.fillStyle='#bd9067';c.fillRect(wall,52,36,137);
      for(let i=0;i<6;i++)line(c,wall,66+i*22,wall+36,66+i*22,'#785232',3);
      line(c,100,326,860,326,C.dim,3);
      for(let i=0;i<=4;i++){
        const x=100+190*i;
        line(c,x,320,x,339,C.white);
        label(c,(i*.05).toFixed(2)+' s',x,366,i===2?C.green:C.white,23);
      }
      line(c,480,230,480,341,C.green,4,[6,5]);
      label(c,T('原聲','Original'),100,264,C.yellow,24);
      label(c,T('回聲','Echo'),echo,292,C.teal,24);
      ball(c,100,326,10,C.yellow);ball(c,echo,326,10,C.teal);
      label(c,T('牆距','Wall')+'  '+S.d+' m',128,463,C.white,25);
      line(c,260,463,860,463,C.dim,8);
      const k=260+600*(S.d-5)/29;
      line(c,260,463,k,463,C.yellow,8);ball(c,k,463,19,C.yellow);
      label(c,'5 m',260,507,C.dim,22);label(c,'34 m',860,507,C.dim,22);
    },
    result(S){
      return T('往返 ','Round trip ')+2*S.d+' m　'+delay(S.d).toFixed(3)+' s　'+
        (delay(S.d)>=.1?T('可分辨兩聲','Separate sounds'):T('兩聲太接近','Too close in time'));
    }
  });
})();
