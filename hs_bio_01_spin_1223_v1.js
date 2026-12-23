(() => {
  const {scene,C,G,Y,D,P,W,O,T}=Bio01;
  const markers=[[6,.4,.2],[.3,5,1.2],[.1,.6,7],[.1,.2,.3]];
  Bio01.markers=markers;
  function particle(a,x,y,type){
    if(type===0){a.oval(x,y,18,17,'#684673',P,2);a.bead(x-4,y-1,5,P)}
    if(type===1){a.oval(x,y,15,9,'#733e29',O,2);
      a.path([[-9,1],[-6,-4],[-3,4],[0,-4],[3,4],[6,-4],[9,1]].map(([u,v])=>[u+x,v+y]),Y,2)}
    if(type===2)a.oval(x,y,7,7,'#183d34',G,3);
    if(type===3)a.bead(x,y,3.5,C);
  }
  scene('spin',[
    ['溫和破壞細胞膜','Gently disrupt the plasma membrane','保留完整胞器，讓不同成分懸浮於緩衝液中。','Keep organelles intact and suspended in buffer.'],
    ['第一次離心，收集沉澱一','First spin · Collect pellet 1','大部分細胞核先沉下。保留上清液，轉入新管。','Most nuclei sediment. Transfer the supernatant to a fresh tube.'],
    ['第二次離心，提高相對離心力','Second spin · Increase relative force','沉澱二富含粒線體，仍混有其他成分。','Pellet 2 is enriched in mitochondria but contains other material.'],
    ['第三次離心，收集小囊泡','Third spin · Collect small vesicles','膜碎片形成的小囊泡沉下，可溶性蛋白多留在上清液。','Small vesicles sediment. Most soluble proteins stay above.'],
    ['哪一管富含粒線體？','Which pellet is rich in mitochondria?','沉澱二也有內質網標誌，不能說只有粒線體。','Pellet 2 also has an ER marker. It is not pure mitochondria.']
  ],(c,a,n,p)=>{
    const {txt,path,oval,arrow,box}=a;
    if(n===1){
      c.save();c.globalAlpha=1-p;
      oval(285,258,176,132,'#1d4a3d',G,6);c.restore();
      const labels=[['細胞核','Nucleus'],['粒線體','Mitochondrion'],['小囊泡','Small vesicle'],['可溶性蛋白','Soluble protein']];
      labels.forEach((v,k)=>{
        particle(a,596,161+k*68,k);
        txt(tr(...v),764,161+68*k,277,W,25);
        for(let j=0;j<[1,5,9,17][k];j++){
          const t=j*2.4+k,r=k?46+18*k+36*p:0;
          particle(a,285+r*Math.cos(t),258+r*Math.sin(t),k);
        }
      });
    }else if(n<5){
      const step=n-2;
      for(let j=0;j<=step;j++){
        const x=174+304*j;
        txt([tr('低速','Low'),tr('中速','Medium'),tr('高速','High')][j],x,123,240,C);
        box(x-75,160,150,230,'#1f524e','#8edcdc',38);
        box(x-71,157,142,31,'#102b27',null,0);
        path([[x-74,188],[x+74,188]],C,2);
        const f=j<step?1:p;
        for(let t=j;t<4;t++)for(let i=0;i<(t===0?4:6);i++){
          if(t!==j&&j<step)continue;
          const y=210+Math.floor(i/2)*34+(t-j)*4;
          const X=x+(i%2?1:-1)*(t===j?25:52-(t-j-1)*24);
          const end=366-Math.floor(i/2)*[34,20,14][j];
          particle(a,X,t===j?y+(end-y)*f:y,t);
        }
        if(j<step){
          const top=[307,308,323][j];
          c.fillStyle='#102b27';c.fillRect(x-71,174,142,top-174);
          path([[x-73,top],[x+73,top]],C,2);
        }
        txt([tr('細胞核','Nuclei'),tr('粒線體','Mitochondria'),tr('小囊泡','Vesicles')][j],x,420,246,[P,O,G][j],24);
        if(j<step){arrow(x+89,251,x+210,251);txt(tr('上清液','Liquid'),x+151,212,138,D,22)}
      }
      if(step<2){
        const x=633+step*140;
        txt(tr('上清液','Supernatant'),x,209,289,C);
        txt(tr('留到下一輪','Keep for next spin'),x,256,298,W);
        txt(tr('沉澱另存','Keep pellet apart'),x,349,296,Y);
      }
    }else{
      txt(tr('標誌酵素比活性（均質液 = 1，模擬值）','Marker specific activity (homogenate = 1, model data)'),480,134,870,D);
      markers.slice(0,3).forEach((v,j)=>{
        const y=213+j*82;
        txt(tr('沉澱 ','Pellet ')+(j+1),131,y,185,W);
        for(let k=1;k<3;k++){
          const x=241+(k-1)*346;
          box(x,y-18,226,36,'#203f39');
          if(p)box(x,y-18,226*v[k]*p/7,36,k===1?O:G,null,6);
          txt(p>.99?v[k].toFixed(1):'…',x+267,y,78,W);
        }
      });
      txt(tr('粒線體標誌','Mitochondrial marker'),358,419,324,O,23);
      txt(tr('內質網標誌','ER marker'),703,419,306,G,23);
    }
  });
})();
