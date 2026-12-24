// The labs only redraw after input. They never start a second animation clock.
(() => {
  const {ink,pair,cube,route,axoneme,markers,C,Y,G,P,D,W,O}=Bio01;
  const setups={
    scope:{state:[0,2],select(s,i){s[i<2?0:1]=i},
      draw(c,{txt},[zoom,limit]){
        const d=limit===2?.20:.10;
        pair(c,208,150,210*(zoom+1),d);
        txt(tr('影像倍率','Image zoom')+'   '+(zoom+1)+'×',598,64,480,W,30);
        txt(tr('兩點間距','Spacing')+'   0.15 μm',598,145,480,Y,29);
        txt(tr('分辨限','Limit')+'   '+d.toFixed(2)+' μm',598,227,480,C,29);
        return d>.15?tr('只見一個峰。間距小於分辨限。','One peak. The spacing is below the resolution limit.'):
          tr('可見兩個峰。影像縮回原大，兩峰還在嗎？','Two peaks. Do they remain when you return to the original zoom?');
      }},
    area:{state:[0],draw(c,a,[i]){
        const m=i+1,d=6/m,size=[135,58,26][i];
        // Display each layer separately so every new face can be counted.
        for(let layer=0;layer<m;layer++){
          const center=225+(layer-(m-1)/2)*405/m;
          for(let row=0;row<m;row++)for(let col=0;col<m;col++){
            const x=center+(col-(m-1)/2)*size*1.65-.715*size;
            const y=153+(row-(m-1)/2)*size*1.65-.34*size;
            cube(a,x,y,size);
          }
        }
        a.txt(m**3+tr(' 個立方體',' cube'+(m>1?'s':'')),647,60,432,W,31);
        a.txt('a = '+d+' μm',647,120,430,C);
        a.txt('A = '+m**3+' × 6 × '+d+'²',647,185,437,D,28);
        a.txt('A = '+216*m+' μm²',647,242,436,Y,31);
        return tr('總面積為原來的 '+m+' 倍。','Total area is '+m+'× the original. ')+ 'A / V = '+m+' μm⁻¹';
      }},
    route:{state:[0],draw(c,a,[i]){
        c.save();c.translate(117,-9);c.scale(.68,.68);
        route(c,a,[5,1,4][i],1,false);
        c.restore();
        const x=[720,237,625][i];
        a.arrow(x,72,x,132,Y);
        a.box(x-124,14,248,49,'#17332a');
        a.txt([tr('釋出細胞外','Released'),tr('內質網腔','ER lumen'),tr('分泌囊泡','Secretory vesicle')][i],x,39,240,Y,25);
        if(i)a.path([[i===1?332:653,123],[i===1?332:653,215]],O,7);
        return [tr('對照組的標記可在細胞外測得。','In the control, label reaches the extracellular space.'),
          tr('標記留在內質網，高基氏體收到的分泌蛋白減少。','Label remains in the ER. Less cargo reaches the Golgi.'),
          tr('蛋白質已加工，但分泌囊泡無法釋放內容物。','Processed cargo stays in vesicles that cannot release it.')][i];
      }},
    motor:{state:[0],roll:0,select(s,i){if(i===3)this.roll+=Math.PI/9;else s[0]=i},
      draw(c,a,[i]){
        axoneme(c,a,278,150,[Math.PI/2,Math.PI/4,0][i],this.roll,115);
        a.txt(tr('外圍雙聯微管','Outer doublets'),684,87,382,C,30);
        a.txt(tr('中央單管','Central singlets'),684,151,380,Y,30);
        a.txt(tr('觀察角度 ','Viewing angle ')+[90,45,0][i]+'°',684,224,380,W);
        return i===2?tr('9 組雙聯管 ＋ 2 根單管，共 20 根。','9 doublets + 2 singlets give 20 tubules.'):
          tr('側面會有遮蔽。轉到端面，沿著微管的長軸看。','Some tubules overlap. Look along their axes in the end view.');
      }},
    spin:{state:[0],draw(c,a,[i]){
        const labels=[tr('細胞核標誌','Nuclear marker'),tr('粒線體標誌','Mitochondrial marker'),tr('內質網標誌','ER marker')];
        markers[i].forEach((v,j)=>{
          const y=57+j*87;
          a.txt(labels[j],164,y,309,W);
          a.box(334,y-16,455,32,'#244941');
          a.box(334,y-16,65*v,32,[P,O,G][j],null,4);
          a.txt(v.toFixed(1),840,y,99,Y);
        });
        a.path([[399,14],[399,270]],D,2);a.txt('1',399,284,30,D,22);
        return [tr('細胞核標誌最強，粒線體標誌低於均質液。','The nuclear marker dominates. The mitochondrial marker is below baseline.'),
          tr('粒線體標誌為 5 倍，仍測得到其他標誌。','The mitochondrial marker is 5× baseline. Other markers remain.'),
          tr('內質網標誌為 7 倍，支持這裡富含內質網膜碎片。','The ER marker is 7× baseline, suggesting enrichment in ER membranes.'),
          tr('三項均低於均質液，無法推論上清液沒有蛋白質。','All three are below baseline. This does not rule out other proteins.')][i];
      }}
  };
  for(const [name,lab] of Object.entries(setups)){
    const panel=document.getElementById('lab-'+name);
    const buttons=[...panel.querySelectorAll('button')];
    const ctx=panel.querySelector('canvas').getContext('2d');
    function refresh(){
      buttons.forEach((b,i)=>{
        if(name!=='motor'||i!==3)b.setAttribute('aria-pressed',String(lab.state.includes(i)));
      });
      ctx.clearRect(0,0,900,300);
      panel.querySelector('output').textContent=lab.draw(ctx,ink(ctx),lab.state);
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>{
      if(lab.select)lab.select(lab.state,i);else lab.state[0]=i;
      refresh();
    }));
    document.addEventListener('langchange',refresh);
    refresh();
  }
})();
