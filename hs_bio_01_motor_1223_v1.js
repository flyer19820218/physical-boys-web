(() => {
  const {scene,C,G,Y,D,P,W,O,T}=Bio01;
  // Rotate the coordinates of 18 outer and two central tubes, then project.
  // Depth-sort the projected cross sections from back to front.
  function axoneme(c,a,x,y,tilt,roll,r){
    const {oval}=a,cs=Math.cos(tilt),sn=Math.sin(tilt),points=[];
    function tube(u,v,color){
      const X=u*Math.cos(roll)-v*Math.sin(roll),Y=u*Math.sin(roll)+v*Math.cos(roll);
      for(let j=-42;j<=42;j++){
        const z=j*.04;
        points.push([x+r*(X*cs+z*sn),y+r*Y,z*cs-X*sn,color,j===42]);
      }
    }
    for(let j=0;j<9;j++)for(let s of [-1,1]){
      const f=j*T/9+.127*s;tube(Math.cos(f),Math.sin(f),C);
    }
    tube(-.18,0,Y);tube(.18,0,Y);
    points.sort((u,v)=>u[2]-v[2]);
    for(const [X,V,d,color,end] of points){
      const b=r*.12;
      oval(X,V,b,b,W5.mix('#0e3440',color,Math.min(1,.6+d*.17)));
      if(end&&cs>.12)oval(X,V,b*cs,b,'#113537',color,2);
    }
  }
  Bio01.axoneme=axoneme;
  scene('motor',[
    ['支撐細胞的三種纖維','Three kinds of cytoskeletal fiber','比較構造與功能。纖維粗細未按實際比例繪製。','Compare form and function. Fiber diameters are schematic.'],
    ['同一條微管有兩個方向','A microtubule has polarity','正端與負端由蛋白質排列決定，與電荷無關。','Protein orientation defines polarity, independent of charge.'],
    ['典型驅動蛋白沿微管前進','Conventional kinesin moves along a microtubule','ATP 水解驅動兩個頭部交替跨步，囊泡跟著移動。','ATP hydrolysis powers alternating steps that carry a vesicle.'],
    ['從側面轉到端面','Turn from a side view to an end view','典型運動纖毛的軸絲有九組雙聯管和兩根中央單管。','A typical motile axoneme has nine doublets and two singlets.'],
    ['相對滑動如何變成彎曲？','How does sliding produce bending?','軸絲動力蛋白帶動滑動。基部與連結限制滑動，產生彎曲。','Dynein drives sliding. Anchors and links constrain it into bending.']
  ],(c,a,n,p)=>{
    const {txt,bead,path,oval,arrow}=a;
    if(n===1){
      const labels=[['微管','Microtubules','運輸軌道','Transport tracks'],['微絲','Actin filaments','形變與收縮','Shape and contraction'],['中間絲','Intermediate filaments','抵抗拉力','Tensile strength']];
      labels.forEach(([z,e,f,g],j)=>{
        const y=155+j*111,col=[C,P,Y][j];
        txt(tr(z,e),172,y,282,col);txt(tr(f,g),772,y,307,W);
        for(let i=0;i<Math.ceil(24+28*p);i++){
          let x=319+i*5;
          if(j===0){if(i%3===0)for(let k=-1;k<=1;k++)bead(x,y+k*15,8,C)}
          else for(let k=0;k<(j===1?2:4);k++)bead(x,y+11*Math.sin(.31*i+k*T/(j===1?2:4)),j===1?7:4,col);
        }
      });
    }else if(n<=3){
      for(let i=0;i<26;i++)for(let j=0;j<3;j++)bead(105+30*i,319+j*20,15,i%2?C:'#3784b1');
      txt(tr('負端','Minus end'),131,395,205,C);
      txt(tr('正端','Plus end'),832,395,205,C);
      if(n===2){
        arrow(133,226,215+596*p,226,Y);
        txt(tr('往正端','To the plus end'),477,167,490,Y,30);
      }else{
        const u=p*10,k=Math.floor(u),f=u-k;
        const x=225+30*u;
        oval(x,163,46,46,'#255549',G,4);
        for(let j=-1;j<2;j++)bead(x+j*16,163+8*Math.cos(j*3),8,Y);
        path([[x,209],[x,254]],G,7);
        for(let i=0;i<2;i++){
          const moving=k%2===i;
          const foot=225+30*k+(moving?-30+60*W5.ease(f):0);
          const y=293-(moving?25*Math.sin(f*Math.PI):0);
          path([[x,254],[foot,y]],G,7);bead(foot,y,12,i?O:Y);
        }
        txt(tr('囊泡','Vesicle'),x+119,163,134,G,24);
        txt('ATP',x+106,260,114,Y);
      }
    }else if(n===4){
      axoneme(c,a,337,270,(1-p)*Math.PI/2,.35,130);
      txt(tr('外圍雙聯管','Outer doublets'),753,166,330,C);
      txt(tr('9 組 × 2 根','9 pairs'),753,218,315,W,29);
      txt(tr('中央單管','Central singlets'),753,315,322,Y);
      txt(tr('2 根','2 singles'),753,365,310,W,29);
    }else{
      txt(tr('自由滑動','Free sliding'),235,126,398,D);
      txt(tr('基部固定並有連結','Anchored and linked'),697,126,427,D);
      for(let i=0;i<2;i++)path([[79+80*p*i,235+i*40],[340+80*p*i,235+i*40]],i?G:C,13);
      arrow(155,331,216+80*p,331,Y);
      path([[524,214],[524,319]],D,13);
      // Concentric arcs subtend the same angle. Length difference = angle × separation.
      const theta=1.1*p+.0001,R=278/theta;
      const point=(t,j)=>[528+(R+j*20)*Math.sin(theta*t),270+R-(R+j*20)*Math.cos(theta*t)];
      for(let i=1;i<9;i++)path([point(i/10,-1),point(i/10,1)],Y,4);
      for(let j of [-1,1])path(Array.from({length:51},(_,i)=>point(i/50,j)),j>0?C:G,13);
    }
  });
})();
