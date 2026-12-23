(() => {
  const {scene,C,G,Y,P,D,W,O,T}=Bio01;
  // The ER and Golgi bands depict lumen, not a free cytosolic path.
  function route(c,a,n,p,showLabels=true){
    const {txt,path,bead,oval}=a;
    const mid=260,mem=790;
    const cargo=(x,y,r=6)=>{for(let j=0;j<3;j++)bead(x+12*(j-1),y+(j===1?-4:4),r,Y)};
    const sac=(x1,y1,x2,y2,bend,w,color)=>{
      const line=Array.from({length:41},(_,i)=>{
        const t=i/40;return [x1+(x2-x1)*t+bend*Math.sin(Math.PI*t),y1+(y2-y1)*t];
      });
      path(line,color,w);path(line,'#173942',w-6);
    };
    c.save();c.lineCap=c.lineJoin='round';
    c.fillStyle='#173e38';c.fillRect(mem,88,130,360);
    // Rough ER with ribosomes on its cytosolic side.
    for(let j=-1;j<=1;j++){
      const y=mid+76*j;
      sac(75,y+10,258,y-4,0,48,C);
      for(let i=0;i<7;i++)bead(78+28*i,y-22-2*i,8,i===3&&j===0?Y:C);
    }
    for(let j=0;j<5;j++){
      const x=403+42*j;
      sac(x,173+Math.abs(2-j)*6,x,347-Math.abs(2-j)*6,-29,37,G);
    }
    if(n===1){
      for(let j=0;j<Math.floor(10*p)+1&&p<.9;j++)bead(162+5*Math.sin(j*1.5),232+j*3.4,4.5,Y);
      if(p>.8)cargo(176,260);
    }
    if(n===2){
      const x=176+198*p;
      if(x>277&&x<352)oval(x,mid,29,29,'#173942',C,4);
      else if(x>256&&x<363)oval(x,mid,25,25,'#173942',C,3);
      if(x>352){
        for(let j=-1;j<=1;j++)bead(x,mid+j*10,5,Y);
      }else cargo(x,mid);
    }
    if(n===3){
      const j=Math.round(4*p);
      const x=374+42*j,y=mid+28*Math.sin(4*Math.PI*p);
      for(let i=-1;i<2;i++)bead(x+2,y+i*11,5,Y);
      if(j>=2)bead(x+10,y,4,P);
    }
    if(n===4){
      const x=542+205*p;
      if(p>.06)oval(x,mid,19+20*Math.min(p*5,1),19+20*Math.min(p*5,1),'#173942',G,4);
      cargo(x,mid);bead(x,mid+9,4,P);
    }
    if(n!==5)path([[mem,90],[mem,446]],O,6);
    else{
      // Open the fusion pore first. Keep the cargo behind it until it opens.
      const f=W5.ease(p*1.65),r=39*(1-W5.ease((p-.7)*3.34));
      if(f<.01)oval(747,mid,39,39,'#173942',G,4);
      c.beginPath();c.moveTo(mem,90);c.lineTo(mem,mid-r*f);
      if(f>=.01&&r>0){
        c.bezierCurveTo(mem-r*.3,mid-r*1.4,mem-r*2,mid-r*1.4,mem-r*2,mid);
        c.bezierCurveTo(mem-r*2,mid+r*1.4,mem-r*.3,mid+r*1.4,mem,mid+r*f);
      }
      c.lineTo(mem,446);c.lineWidth=6;c.strokeStyle=O;c.stroke();
      const x=747+139*W5.ease((p-.32)/.68);
      cargo(x,mid);bead(x,mid+9,4,P);
    }
    if(showLabels){
      txt(tr('粗糙內質網','Rough ER'),170,122,265,C);
      txt(tr('高基氏體','Golgi'),459,122,230,G);
      txt(tr('細胞膜','Membrane'),691,122,177,O);
      txt(tr('細胞外','Outside'),861,402,132,W,23);
      txt(tr('接收面','Entry'),375,401,135,D,23);
      txt(tr('送出面','Exit'),555,401,135,D,23);
      bead(72,403,7,Y);txt(tr('分泌蛋白','Cargo'),156,403,145,Y,23);
    }
    c.restore();
  }
  Bio01.route=route;
  scene('route',[
    ['核糖體接上粗糙內質網','A ribosome docks on the rough ER','黃點代表新生蛋白質，合成時進入內質網腔。','The new chain enters the ER lumen as it grows.'],
    ['運輸囊泡把蛋白質送往高基氏體','A vesicle delivers cargo to the Golgi','囊泡從內質網出芽，抵達接收面後融合。','A vesicle buds from the ER and fuses at the entry face.'],
    ['高基氏體修飾與分類','The Golgi modifies and sorts cargo','粉紅點表示修飾。各囊腔間的運輸過程已簡化。','Pink marks a modification. Transfer between sacs is simplified.'],
    ['分泌囊泡移向細胞膜','A secretory vesicle moves to the cell surface','蛋白質在囊泡內，並未散入細胞質。','The cargo stays inside the vesicle, away from the cytosol.'],
    ['兩層膜融合，開口通向細胞外','Membrane fusion opens a pore to the outside','囊泡膜成為細胞膜的一部分，蛋白質經胞吐釋出。','Vesicle membrane joins the cell surface as cargo is released.']
  ],route);
})();
