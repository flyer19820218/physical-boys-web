// Keep the original 1050 × 320 instrument models inside the shared wave lab kit.
(() => {
  const {make}=M4Lab;
  const {L,Y,B,G,O,M,clamp,box,line,text,dot,grid}=Sound4;
  const V_WIDTH=1050, V_HEIGHT=320;
  const labs=[
    ['loud','振幅挑戰','Amplitude challenge','拖動滑桿，讓振幅變成起始值的兩倍。','Drag to double the initial amplitude.'],
    ['pitch','數數看','Count cycles','拖動滑桿，在同樣長的時間內畫出 3.5 個週期。','Fit 3.5 cycles into the same time interval.'],
    ['timbre','樂器辨識','Name the instrument','按「出題」隱藏樂器名稱，依波形選出樂器。','Hide the name with Quiz, then identify the instrument by its waveform.'],
    ['cup','先猜再驗證','Predict and test','選出音調較高的杯子，再按敲或吹來驗證。','Predict which glass sounds higher, then tap or blow to test.'],
    ['resonance','攔截聲波','Catch the wave','敲擊 A，在聲波到達 B 之前按暫停，再逐格觀察。','Strike A, pause before the wave reaches B, then advance by frames.']
  ];
  const names=()=>[L('音叉','Fork'),L('鋼琴','Piano'),L('小提琴','Violin')];
  labs.forEach(([key,z,e,subZh,subEn],i)=>{
    const init=()=>({time:0,value:i===0?50:2,drag:false,type:0,hidden:false,guess:null,action:'none',running:false});
    const slider=i<2;
    make({key,tab:'tab'+(i+1),titleZh:'動手做｜'+z,titleEn:'Try it • '+e,subZh,subEn,
      tipZh:['振幅用相對刻度表示。觀察波形重複的次數有沒有變。','每個週期從中線向上通過，到下一次向上通過為止。','先比較三種波形，再試著辨認。','換一個動作，看看預測還成不成立。','這是慢動作示意，畫面時間不代表實際傳播時間。'][i],
      tipEn:['Amplitude is relative. Does the cycle count change?','Count from one upward crossing to the next.','Compare all three shapes before trying the quiz.','Switch actions and test your prediction again.','This slow-motion model does not show actual travel time.'][i],
      init,touchNone:slider,
      pointer:slider?function(S,type,x,y){
        if(type==='down')S.drag=Math.abs(y-442)<48;
        if(type==='up')S.drag=false;
        if(!S.drag)return false;
        const k=clamp((x-210)/680);
        S.value=i?1+Math.round(10*k)/2:10+Math.round(90*k);
      }:undefined,
      controls(S){
        const items=[];
        function btn(id,zh,en,on,active,disabled){items.push({id,zh,en,on,active,disabled});}
        if(i===2){
          ['音叉','鋼琴','小提琴'].forEach((z,j)=>btn('tone'+j,z,['Fork','Piano','Violin'][j],()=>{
            if(S.hidden)S.guess=j;else S.type=j;
          },()=>S.hidden?S.guess===j:S.type===j));
          btn('quiz','出題','Quiz',()=>{S.hidden=true;S.guess=null;S.type=Math.floor(Math.random()*3);});
        }
        if(i===3){
          for(const a of ['A','B'])btn(a,'猜 '+a,'Predict '+a,()=>{S.guess=a;S.action='none';},()=>S.guess===a);
          btn('tap','敲杯身','Tap',()=>S.action='knock',()=>S.action==='knock');
          btn('blow','吹杯口','Blow',()=>S.action='blow',()=>S.action==='blow');
        }
        if(i===4){
          btn('hit','敲擊 A','Strike A',()=>{S.time=0;S.running=true;});
          btn('pause','暫停','Pause',()=>S.running=false,null,()=>!S.running);
          btn('next','下一格','Next frame',()=>{S.running=false;S.time=Math.min(2.95,S.time+.05);},null,()=>S.time>=2.95);
        }
        if(!slider)btn('reset','重設','Reset',()=>Object.assign(S,init()));
        return items.length?[{kind:'buttons',items}]:[];
      },
      step(S,dt){
        if(i===4){
          if(S.running)S.time=Math.min(2.95,S.time+dt);
          if(S.time>=2.95)S.running=false;
          return S.running;
        }
        if(i===3&&S.action==='none')return false;
        S.time+=dt*(i===3?6:4.8);return true;
      },
      result(S){
        if(slider)return (i?L('週期數','Cycles'):L('相對振幅','Relative amplitude'))+'　'+S.value+(S.value===(i?3.5:100)?L('　✔ 達成目標','　✔ Target reached'):'');
        if(i===2)return !S.hidden?names()[S.type]:S.guess===null?L('這是哪一種樂器？','Which instrument?'):S.guess===S.type?'✔ '+names()[S.type]:L('再看看每個週期裡的小起伏。','Check the details inside one cycle.');
        if(i===3){
          const ans=S.action==='knock'?'A':'B';
          return S.action==='none'?(S.guess?L('你的預測是 ','You predict ')+S.guess:L('哪一杯音調高？','Which sounds higher?')):(S.guess?(ans===S.guess?'✔ ':'↻ '):'')+ans+L(' 杯音調較高',' has the higher pitch');
        }
        return S.time===0?L('兩支音叉都靜止。','Both forks are at rest.'):S.time<2.5?L('聲波還沒到達 B。','The wave has not reached B yet.'):L('聲波抵達，B 開始振動。','The wave reaches B. B starts vibrating.');
      },
      draw(ctx,S){
        const time=S.time,waterAction=S.action,forkTime=S.time;
        ctx.save();ctx.translate(28,slider?48:105);ctx.scale(.86,.86);
  function drawWaveform(timeOffset, amp, freq, type, color) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    
    for (let x = 0; x < V_WIDTH; x++) {
      let angle = (x / V_WIDTH) * Math.PI * 2 * freq - timeOffset;
      let y = 0;
      if (type === 'sine') {
        y = Math.sin(angle);
      } else if (type === 'piano') {
        y = 0.7 * Math.sin(angle) + 0.3 * Math.sin(2 * angle - 0.5) + 0.1 * Math.cos(3 * angle);
      } else if (type === 'violin') {
        y = 0.6 * Math.sin(angle) - 0.3 * Math.sin(3 * angle) + 0.2 * Math.sin(5 * angle) - 0.1 * Math.cos(7 * angle);
      }
      let plotY = (V_HEIGHT / 2) - (y * amp);
      if (x === 0) ctx.moveTo(x, plotY); else ctx.lineTo(x, plotY);
    }
    ctx.stroke();
  }
  function drawGlass(x, y, waterHeight, label) {
    const w = 80; const h = 150;
    // 畫水
    ctx.fillStyle = "rgba(77, 210, 255, 0.6)";
    ctx.fillRect(x, y + h - waterHeight, w, waterHeight);
    // 畫杯子外框
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y); ctx.stroke();
    // 標籤
    ctx.fillStyle = "#fff"; ctx.font = "bold 26px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(label, x + w/2, y + h + 35);
    ctx.textAlign = "left"; // reset
  }

  function drawTuningFork(x, y, isVibrating) {
    ctx.strokeStyle = "#c0d0c8"; ctx.lineWidth = 8; ctx.lineJoin = 'round';
    
    let spread = 20;
    if (isVibrating) {
      spread = 20 + Math.sin(forkTime * 20) * 3;
    }

    // 🌟 物理引擎鎖定不變
    ctx.beginPath();
    ctx.moveTo(x - spread, y - 60); ctx.lineTo(x - spread, y);
    ctx.arc(x, y, spread, Math.PI, 0, true);
    ctx.lineTo(x + spread, y - 60); ctx.stroke();
    
    ctx.beginPath(); ctx.moveTo(x, y + spread); ctx.lineTo(x, y + spread + 40); ctx.stroke();
    
    ctx.fillStyle = "#8b5a2b";
    ctx.fillRect(x - 40, y + spread + 40, 80, 50);
    ctx.strokeStyle = "#5c3a21"; ctx.lineWidth=2; ctx.strokeRect(x - 40, y + spread + 40, 80, 50);
    ctx.beginPath(); ctx.arc(x+20, y + spread + 65, 10, 0, Math.PI*2); ctx.fillStyle="#19201d"; ctx.fill();
  }

        if(i<3){
          grid(ctx,0,0,V_WIDTH,V_HEIGHT,10);
          const amp=i===0?S.value:i===1?40:50;
          drawWaveform(time,amp,i===1?S.value:i===2?2.5:2,['sine','piano','violin'][S.type],[Y,B,O][i]);
          if(i===0){
            line(ctx,525,160,525,160-amp,O,4);
            for(const y of [160,160-amp])line(ctx,516,y,534,y,O,4);
          }
        }else if(i===3){
    let g1_x = 250, g1_y = 80, g1_wLevel = 30; // 少水
    let g2_x = 700, g2_y = 80, g2_wLevel = 110; // 多水
    let g_h = 150, g_w = 80;

    drawGlass(g1_x, g1_y, g1_wLevel, tr("杯子 A (水少)", "Glass A (Less Water)"));
    drawGlass(g2_x, g2_y, g2_wLevel, tr("杯子 B (水多)", "Glass B (More Water)"));

    if (waterAction === 'knock') {
      // 敲擊動畫
      let hammerOffset = Math.sin(time*2)*10;
      ctx.font = "30px sans-serif";
      ctx.fillText("🔨", g1_x + g_w + 10 + hammerOffset, g1_y + g_h - 20);
      ctx.fillText("🔨", g2_x + g_w + 10 + hammerOffset, g2_y + g_h - 20);
      
      // 標示發音體
      ctx.fillStyle = "rgba(255, 224, 102, 0.3)";
      ctx.fillRect(g1_x-5, g1_y + g_h - g1_wLevel, g_w+10, g1_wLevel+5);
      ctx.fillRect(g2_x-5, g2_y + g_h - g2_wLevel, g_w+10, g2_wLevel+5);

      ctx.fillStyle = "#ffe066"; ctx.font = "bold 26px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      ctx.fillText(tr("發音體：水+杯 (質量小)", "Water+Glass (Low Mass)"), g1_x - 60, g1_y - 25);
      ctx.fillText(tr("發音體：水+杯 (質量大)", "Water+Glass (High Mass)"), g2_x - 60, g2_y - 25);
      
      ctx.fillStyle = "#ff8040"; ctx.font = "bold 26px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      ctx.fillText(tr("音調 高", "Pitch HIGH"), g1_x - 40, g1_y + 280);
      ctx.fillText(tr("音調 低", "Pitch LOW"), g2_x - 40, g2_y + 280);
      
      if(Math.floor(time)%2===0) { ctx.font = "24px sans-serif"; ctx.fillText("🎵", g1_x-20, g1_y+50); ctx.fillText("🎵", g2_x-20, g2_y+50); }

    } else if (waterAction === 'blow') {
      // 吹氣動畫
      let windOffset = (time*30)%40;
      ctx.strokeStyle = "#4dd2ff"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(g1_x - 30 + windOffset, g1_y - 15); ctx.lineTo(g1_x + g_w + 10, g1_y - 15); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(g2_x - 30 + windOffset, g2_y - 15); ctx.lineTo(g2_x + g_w + 10, g2_y - 15); ctx.stroke();
      ctx.font = "30px sans-serif"; ctx.fillText("💨", g1_x - 60, g1_y - 5); ctx.fillText("💨", g2_x - 60, g2_y - 5);

      // 標示發音體
      let a1_h = g_h - g1_wLevel;
      let a2_h = g_h - g2_wLevel;
      ctx.fillStyle = "rgba(255, 128, 64, 0.4)";
      ctx.fillRect(g1_x+2, g1_y, g_w-4, a1_h);
      ctx.fillRect(g2_x+2, g2_y, g_w-4, a2_h);

      ctx.fillStyle = "#ff8040"; ctx.font = "bold 26px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      ctx.fillText(tr("發音體：空氣柱 (長/重)", "Air Column (Long/Heavy)"), g1_x - 60, g1_y - 50);
      ctx.fillText(tr("發音體：空氣柱 (短/輕)", "Air Column (Short/Light)"), g2_x - 60, g2_y - 50);
      
      ctx.fillStyle = "#4dd2ff"; ctx.font = "bold 26px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      ctx.fillText(tr("音調 低", "Pitch LOW"), g1_x - 40, g1_y + 280);
      ctx.fillText(tr("音調 高", "Pitch HIGH"), g2_x - 40, g2_y + 280);
      
      if(Math.floor(time)%2===0) { ctx.font = "24px sans-serif"; ctx.fillText("🎵", g1_x+30, g1_y+20); ctx.fillText("🎵", g2_x+30, g2_y+20); }
    }
        }else{
          const d=forkTime*200;
          drawTuningFork(250,150,d>0);drawTuningFork(750,150,d>=500);
          if(d>0&&d<500){
            ctx.strokeStyle=B;ctx.lineWidth=3;
            for(const r of [d,d-40])if(r>0){
              ctx.beginPath();ctx.arc(250,120,r,-Math.PI/4,Math.PI/4);ctx.stroke();
            }
          }
          for(const [x,label] of [[250,'A'],[750,'B']])text(ctx,label+'   256 Hz',x,290,Y,30);
        }
        ctx.restore();
        if(slider){
          text(ctx,i?L('週期數','Cycles'):L('相對振幅','Amplitude'),105,442,M,25);
          const x=210+680*(i?(S.value-1)/5:(S.value-10)/90);
          line(ctx,210,442,890,442,'#476556',12);line(ctx,210,442,x,442,G,12);dot(ctx,x,442,20,Y);
          text(ctx,String(S.value),x,387,Y,28);
          text(ctx,i?'1':'10',210,497);text(ctx,i?'6':'100',890,497);
        }else text(ctx,i===2?(S.hidden?'?':names()[S.type]):i===3?L('敲或吹','Tap or blow'):L('聲波由左向右傳播','Sound travels left to right'),480,55,B,30);
      }
    });
    document.addEventListener('DOMContentLoaded',()=>{
      const desk=document.getElementById('lab-'+key);
      const panel=document.getElementById('tab'+(i+1));
      panel.insertBefore(desk,panel.querySelector('.exam, [id^="mcq-"]'));
    });
    document.getElementById('mode-student').addEventListener('click',()=>{
      const lab=W5Lab[key];
      Object.assign(lab.S,init());
      lab.relang();
      lab.request();
    });
  });
})();
