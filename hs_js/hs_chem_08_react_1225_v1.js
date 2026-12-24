/* 化3 第五分頁：氣體體積的反應計量（四步） */
(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,phase,fitText:t,line,vec,dot,board,mount,parts}=C08;
  /* 一格 = 一份體積 */
  function unit(c,x,z,col,label,s=1,liquid=false){
    if(s<=0)return;
    c.save();c.globalAlpha=Math.min(1,s);
    c.strokeStyle=col;c.lineWidth=3;
    if(liquid){c.setLineDash([7,6]);c.strokeRect(x,z,90,90);c.setLineDash([]);c.fillStyle=rgba(col,.65);c.fillRect(x+4,z+72,82,14);}
    else{c.fillStyle=rgba(col,.16);c.fillRect(x,z,90,90);c.strokeRect(x,z,90,90);parts(c,x+6,z+40,x+84,z+84,3,0,col,Math.round(x+z),6,1);}
    c.restore();
    t(c,label,x+45,z+24,24,col,84);
  }
  function bar(c,x,segs,s,total,name){
    const H=1.25;let z=400;
    segs.forEach(([v,col,lab])=>{const h=v*H*s;c.fillStyle=rgba(col,.45);c.fillRect(x,z-h,90,h);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x,z-h,90,h);
      if(lab&&s>.9)t(c,lab,x+104,z-h/2,22,col,130,'left');z-=h;});
    if(s>.9)t(c,total,x+45,z-20,24,w,160);
    t(c,name,x+45,428,22,d,170);
  }
  mount('react',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('同溫同壓：體積比就是係數比','Same T and P: volume ratio = coefficient ratio'),
      tr('回到室溫，水變成液體','Back at room temperature, water is liquid'),
      tr('甲烷混空氣：210 mL 燒完剩多少？','Methane in air: what is left of 210 mL?'),
      tr('固體生出氣體：先算莫耳','Gas from a solid: go through moles')][n-1],
      ['CH₄ + 2O₂ → CO₂ + 2H₂O',tr('每燒 1 份 CH₄，氣體少 2 份','Each 1 volume of CH₄ removes 2 volumes'),'210 − 2 × 10 = 190 mL',tr('質量 → 莫耳 → 係數 → 體積','mass → mol → coefficient → volume')][n-1]);
    if(n===1||n===2){
      const liquid=n===2&&q>.35;
      t(c,tr('反應前','Before'),185,118,24,d,200);
      unit(c,40,145,o,'CH₄',phase(p,0,.2));unit(c,140,145,b,'O₂',phase(p,.1,.3));unit(c,240,145,b,'O₂',phase(p,.15,.35));
      vec(c,185,250,185,292,y,5);
      t(c,tr('反應後','After'),90,285,24,d,100);
      unit(c,40,310,g,'CO₂',n===1?phase(p,.4,.6):1);
      unit(c,140,310,liquid?k:d,'H₂O',n===1?phase(p,.5,.7):1,liquid);
      unit(c,240,310,liquid?k:d,'H₂O',n===1?phase(p,.55,.75):1,liquid);
      if(n===1){
        t(c,tr('水仍是氣體（高溫）','water still a gas (hot)'),450,355,22,d,230);
        row(0,tr('同溫同壓','Same T and P'),w,26);row(1,'V ∝ n',y,28);row(2,tr('亞佛加厥定律','Avogadro’s law'),d,23);row(3,'CH₄ : O₂ = 1 : 2',b,26);row(4,'CO₂ : H₂O = 1 : 2',g,26);row(5,tr('氣體 3 份 → 3 份','3 volumes → 3 volumes'),w,24);
      }else{
        t(c,tr('液體體積可忽略','liquid volume ≈ 0'),450,355,22,k,230);
        row(0,tr('室溫下水是液體','Water is liquid at room T'),w,24);row(1,tr('反應前氣體：3 份','Gas before: 3 volumes'),b,25);row(2,tr('反應後氣體：1 份','Gas after: 1 volume'),g,25);row(3,'ΔV = 1 − 3 = −2',y,28);row(4,tr('題目給體積減少量','Given the volume drop,'),w,23);row(5,tr('÷ 2 就是 CH₄','divide by 2 to get CH₄'),w,23);
      }
      return;
    }
    if(n===3){
      const s=phase(p,0,.4),s2=phase(p,.4,.85);
      bar(c,70,[[160,d,'N₂ 160'],[40,b,'O₂ 40'],[10,o,'CH₄ 10']],s,'210 mL',tr('反應前','Before'));
      if(s2>0){vec(c,265,330,300,330,y,5);bar(c,330,[[160,d,'N₂ 160'],[20,b,'O₂ 20'],[10,g,'CO₂ 10']],s2,'190 mL',tr('反應後（室溫）','After (room T)'));}
      row(0,tr('空氣 200 mL，O₂ 約 1/5','Air 200 mL, about 1/5 O₂'),w,23);row(1,'CH₄ 10 mL',o,26);row(2,tr('用掉 O₂ 20 mL','O₂ used: 20 mL'),b,25);row(3,tr('生成 CO₂ 10 mL','CO₂ made: 10 mL'),g,25);row(4,tr('N₂ 不反應','N₂ does not react'),d,25);row(5,tr('體積少 20 mL','Volume drops 20 mL'),y,26);
      return;
    }
    /* n===4 */
    const B=[['CaCO₃','20 g × 80%','= 16 g',o],[tr('莫耳數','moles'),'16 ÷ 100','= 0.16 mol',y],['CO₂',tr('係數 1 : 1','ratio 1 : 1'),'0.16 mol',g],[tr('體積','volume'),'0.16 × 24.5','= 3.92 L',b]];
    B.forEach(([h,a,r,col],i)=>{const s=phase(p,i*.18,.25+i*.18);if(s<=0)return;const x=40+(i%2)*285,z=125+Math.floor(i/2)*165;
      c.save();c.globalAlpha=s;c.fillStyle=rgba(col,.14);c.fillRect(x,z,230,125);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x,z,230,125);c.restore();
      t(c,h,x+115,z+28,26,col,210);t(c,a,x+115,z+66,24,w,210);t(c,r,x+115,z+101,26,y,210);
    });
    if(q>.3)vec(c,275,187,320,187,y,4);
    if(q>.5)vec(c,330,255,265,288,y,4);
    if(q>.7)vec(c,275,352,320,352,y,4);
    row(0,'CaCO₃ + 2HCl',w,25);row(1,'→ CaCl₂ + H₂O + CO₂',w,23);row(2,tr('純度 80%','Purity 80%'),o,25);row(3,'M(CaCO₃) = 100',y,25);row(4,'25°C、1 atm',d,24);row(5,'1 mol = 24.5 L',b,26);
  });
})();
/* 動手做：甲烷與氧氣，誰先用完？ */
(()=>{
  'use strict';
  const {b,o,y,g,d,w,rgba,fitText:t,line}=C08;
  const $=id=>document.getElementById(id),c=$('lab6').getContext('2d');
  const M=[10,20,30,40],O=[20,40,60,80],S={m:0,o:0};let seen=new Set(),touched=false;
  function paint(){
    const m=M[S.m],ox=O[S.o],x=Math.min(m,ox/2),lm=m-x,lo=ox-2*x,after=lm+lo+x,drop=m+ox-after;
    if(touched){if(lm===0&&lo===0)seen.add('e');if(lm>0)seen.add('m');if(lo>0)seen.add('o');}
    c.fillStyle=W5.COL.bg;c.fillRect(0,0,960,330);
    const col=(X,segs,name,total)=>{let z=280;segs.forEach(([v,cl])=>{const h=v*1.9;c.fillStyle=rgba(cl,.5);c.fillRect(X,z-h,90,h);if(h){c.strokeStyle=cl;c.lineWidth=3;c.strokeRect(X,z-h,90,h);}z-=h;});t(c,total,X+45,z-18,22,w,150);t(c,name,X+45,308,22,d,170);};
    col(70,[[m,o],[ox,b]],tr('點火前','Before'),(m+ox)+' mL');
    col(260,[[lm,o],[lo,b],[x,g]],tr('回到室溫','Room T'),after+' mL');
    line(c,470,30,470,300,rgba(d,.3),2);
    t(c,'CH₄ '+m+' mL　O₂ '+ox+' mL',500,48,25,w,440,'left');
    t(c,tr('剩 CH₄ '+lm+' mL（橘）','CH₄ left '+lm+' mL (orange)'),500,94,24,o,440,'left');
    t(c,tr('剩 O₂ '+lo+' mL（藍）','O₂ left '+lo+' mL (blue)'),500,132,24,b,440,'left');
    t(c,tr('生成 CO₂ '+x+' mL（綠）','CO₂ made '+x+' mL (green)'),500,170,24,g,440,'left');
    t(c,tr('氣體減少 '+drop+' mL','Gas volume drops '+drop+' mL'),500,212,28,y,440,'left');
    [['e',tr('恰好用完','Exact ratio')],['m',tr('甲烷過量','Excess CH₄')],['o',tr('氧氣過量','Excess O₂')]].forEach(([kk,lab],i)=>t(c,(seen.has(kk)?'✓ ':'□ ')+lab,500+(i%2)*210,258+Math.floor(i/2)*38,22,seen.has(kk)?g:d,200,'left'));
    $('out6').textContent=tr('反應後剩 '+after+' mL，比反應前少 '+drop+' mL。','After reaction '+after+' mL remains, '+drop+' mL less than before.');
    $('m6-value').textContent='CH₄ '+m+' mL';$('o6-value').textContent='O₂ '+ox+' mL';
    $('m6-down').disabled=S.m===0;$('m6-up').disabled=S.m===M.length-1;$('o6-down').disabled=S.o===0;$('o6-up').disabled=S.o===O.length-1;
  }
  [['m6','m'],['o6','o']].forEach(([id,kk])=>{$(id+'-down').onclick=()=>{S[kk]--;touched=true;paint()};$(id+'-up').onclick=()=>{S[kk]++;touched=true;paint()};});
  const reset=()=>{S.m=0;S.o=0;seen=new Set();touched=false;paint()};
  document.getElementById('mode-student').addEventListener('click',reset);
  document.addEventListener('motiontab',reset);
  document.addEventListener('langchange',paint);paint();
})();
