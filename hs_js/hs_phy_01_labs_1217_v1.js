/* Both labs are event driven. Switching languages preserves the sample and the answer. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {txt,line,circle,w,d,b,y,g,o}=P01Art;
  const cases=[253,237,289,272,225,306,258,243,214,279]; // units of 0.05 mm
  let index=0, choice=null, solved=false;
  function renderReading(){
    const n=cases[index], m=Math.floor(n/20), digit=n%20;
    const c=$('challenge').getContext('2d');
    c.clearRect(0,0,960,240);
    drawVernier(c,n/20,solved);
    const choices=[n-2,n+2,n-1,n+1];
    choices[(index*3+1)%4]=n;
    $('options').replaceChildren(...choices.map(v=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=(v/20).toFixed(2)+' mm';
      if(choice===v)button.className=solved?'right':'wrong';
      button.onclick=()=>{if(!solved){choice=v;solved=v===n;renderReading()}};
      return button;
    }));
    $('readout').textContent=solved ? '✓ '+m+' mm + '+digit+' × 0.05 mm = '+(n/20).toFixed(2)+' mm'
      : choice!==null ? tr('再找一次。從游標 0 起算，哪一條線和上方的線連成一直線？','Try again. Count from vernier zero to the mark that lines up with a mark above.')
      :tr('先找游標零線左側的整毫米，再找對齊線。','Find the whole millimetres left of vernier zero, then the matching mark.');
  }
  $('next').onclick=()=>{index=(index+1)%cases.length;choice=null;solved=false;renderReading()};
  const ref=247;
  let readings,checked,corrected;
  function reset(){readings=[-1,0,1,0,1];checked=false;corrected=false;renderSample()}
  function add(count){
    // Independent, symmetric random errors on a 0.05 mm scale.
    while(count-- && readings.length<40)readings.push(Math.floor(Math.random()*3)+Math.floor(Math.random()*3)-2);
    renderSample();
  }
  function renderSample(){
    const c=$('repeat').getContext('2d'), shift=corrected?0:2;
    const n=readings.length, avg=readings.reduce((a,v)=>a+v,0)/n;
    const e=(shift+avg)/20, mean=ref/20+e;
    const u=Math.sqrt(readings.reduce((a,v)=>a+(v-avg)**2,0)/(n*(n-1)))/20;
    const X=t=>320+t*110, hist=Array(7).fill(0);
    readings.forEach(v=>hist[v+shift+2]++);
    c.clearRect(0,0,960,298);
    txt(c,tr('標準值','Reference')+' 12.35 mm',210,29,25,g);
    txt(c,tr('平均值','Mean')+' '+mean.toFixed(3)+' mm',710,29,25,y);
    line(c,68,239,906,239,d,2);
    line(c,X(0),55,X(0),240,g,5);
    const pitch=Math.min(22,174/Math.max(...hist));
    hist.forEach((value,j)=>{
      const x=X(j-2);
      txt(c,((ref+j-2)/20).toFixed(2),x,269,23,w);
      for(let r=0;r<value;r++)circle(c,x,233-(r+.5)*pitch,pitch*.43,b);
    });
    const x=X(shift+avg);
    c.setLineDash([7,6]);line(c,x,54,x,238,y,3);c.setLineDash([]);
    circle(c,x,56,6,y);
    $('stats').textContent='n = '+n+'　uA = '+u.toFixed(4)+' mm　'+tr('平均值 − 標準值','Mean − reference')+' '+(e>0?'+':'')+e.toFixed(4)+' mm　'+
      (checked?tr('閉合讀值 +0.10 mm','Closed reading +0.10 mm'):'')+
      (corrected?tr('（已扣除）',' (corrected)'):'')+
      (Math.abs(e)<=.02000001?tr(' ✓ 達標',' ✓ On target'):'');
    $('add').disabled=n===40;
    $('add5').disabled=n>35;
    $('correct').disabled=!checked||corrected;
    $('inspect').disabled=checked;
  }
  $('inspect').onclick=()=>{checked=true;renderSample()};
  $('correct').onclick=()=>{corrected=true;renderSample()};
  $('reset').onclick=reset;
  $('add').onclick=()=>add(1);
  $('add5').onclick=()=>add(5);
  document.addEventListener('langchange',()=>{renderReading();renderSample()});
  renderReading();reset();
})();
