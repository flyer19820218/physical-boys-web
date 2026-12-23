(() => {
  const {scene,C,G,Y,D,W}=Bio01;
  function cube(a,x,y,d) {
    const u=d*.43,v=d*.32;
    a.path([[x,y],[x+u,y-v],[x+d+u,y-v],[x+d,y]],C,2,'#459f99');
    a.path([[x+d,y],[x+d+u,y-v],[x+d+u,y+d-v],[x+d,y+d]],C,2,'#175059');
    a.path([[x,y],[x+d,y],[x+d,y+d],[x,y+d]],C,2,'#24776c');
  }
  Bio01.cube=cube;
  scene('area',[
    ['把細胞近似成立方體','Model the cell as a cube','每個面都是邊長 a 的正方形。','Each face is a square with edge a.'],
    ['數一數，哪些面能交換物質？','Which faces exchange materials?','六個面接觸環境，總面積 A = 6a²。','Six exposed faces give A = 6a².'],
    ['每層四小塊，共兩層','Four blocks per layer, two layers','邊長從 1 增為 2，體積從 1 增為 8。','When the edge grows from 1 to 2, volume rises from 1 to 8.'],
    ['同樣的形狀，不同的交換條件','Same shape, different exchange area','邊長加倍，每單位體積分到的表面積只剩一半。','Twice the edge length gives half the area per unit volume.']
  ],(c,a,n,p)=>{
    const {txt,path,box}=a;
    if(n===1){
      const d=105+94*p;
      cube(a,110,206,d);
      path([[110,222+d],[110+d,222+d]],Y,4);
      txt('a',110+d/2,176+d,120,Y,34);
      txt(tr('一個面的面積','One face'),676,209,400,D);
      txt('a × a = a²',676,283,400,Y,42);
    }else if(n===2){
      const count=Math.min(6,1+Math.floor(6*Math.sqrt(p)));
      [[1,1],[0,1],[2,1],[3,1],[1,0],[1,2]].forEach(([x,y],j)=>{
        box(59+x*104,112+y*104,101,101,j<count?'#266b60':'#17332a',G,5);
        if(j<count)txt('a²',109+x*104,162+y*104,92,W,30);
      });
      txt(tr('已計入的面積','Area counted'),705,210,400,D);
      txt('A = '+count+'a²',705,290,380,Y,40);
    }else if(n===3){
      const count=Math.min(8,1+Math.floor(8*Math.sqrt(p)));
      for(let i=0;i<count;i++)cube(a,115+i%2*105+(1-(i>>1)%2)*48,300-Math.floor(i/4)*108-(1-(i>>1)%2)*34,100);
      txt(tr('單位立方體','Unit cubes'),690,202,400,D);
      txt(count+' / 8',690,268,400,Y,40);txt('V = a² × a = a³',690,351,422,C,30);
    }else{
      for(let j=0;j<2;j++){
        const x=250+j*455,d=72*(1+j*p);
        cube(a,x-d*.715,345-d,d);
        txt('a = '+(1+j*p).toFixed(1)+' μm',x,115,380,W);
        txt('A / V = '+(6/(1+j*p)).toFixed(2)+' μm⁻¹',x,400,400,Y,29);
      }
    }
  });
})();
