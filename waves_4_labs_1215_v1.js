// Keep the original 1050 × 320 instrument models inside the shared wave lab kit.
(() => {
  const {make}=M4Lab;
  const {L,Y,B,G,O,M,clamp,box,line,text,dot,grid}=Sound4;
  const V_WIDTH=1050, V_HEIGHT=320;
  const labs=[
    ['loud','振幅挑戰','Amplitude challenge','拖動滑桿，讓振幅變成起始值的兩倍。','Drag to double the initial amplitude.'],
    ['pitch','數數看','Count cycles','拖動滑桿，在同樣長的時間內畫出 3.5 個週期。','Fit 3.5 cycles into the same time interval.'],
    ['timbre','樂器辨識','Name the instrument','按「出題」隱藏樂器名稱，依波形選出樂器。','Hide the name with Quiz, then identify the instrument by its waveform.'],
  ];
  const names=()=>[L('音叉','Fork'),L('鋼琴','Piano'),L('小提琴','Violin')];
  labs.forEach(([key,z,e,subZh,subEn],i)=>{
    const init=()=>({time:0,value:i===0?50:2,drag:false,type:0,hidden:false,guess:null});
    const slider=i<2;
    make({key,tab:'tab'+(i+1),titleZh:'動手做｜'+z,titleEn:'Try it • '+e,subZh,subEn,
      tipZh:['振幅用相對刻度表示。觀察波形重複的次數有沒有變。','每個週期從中線向上通過，到下一次向上通過為止。','先比較三種波形，再試著辨認。'][i],
      tipEn:['Amplitude is relative. Does the cycle count change?','Count from one upward crossing to the next.','Compare all three shapes before trying the quiz.'][i],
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
        if(!slider)btn('reset','重設','Reset',()=>Object.assign(S,init()));
        return items.length?[{kind:'buttons',items}]:[];
      },
      step(S,dt){
        S.time+=dt*4.8;return true;
      },
      result(S){
        if(slider)return (i?L('週期數','Cycles'):L('相對振幅','Relative amplitude'))+'　'+S.value+(S.value===(i?3.5:100)?L('　✔ 達成目標','　✔ Target reached'):'');
        if(i===2)return !S.hidden?names()[S.type]:S.guess===null?L('這是哪一種樂器？','Which instrument?'):S.guess===S.type?'✔ '+names()[S.type]:L('再看看每個週期裡的小起伏。','Check the details inside one cycle.');
      },
      draw(ctx,S){
        const time=S.time;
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

        if(i<3){
          grid(ctx,0,0,V_WIDTH,V_HEIGHT,10);
          const amp=i===0?S.value:i===1?40:50;
          drawWaveform(time,amp,i===1?S.value:i===2?2.5:2,['sine','piano','violin'][S.type],[Y,B,O][i]);
          if(i===0){
            line(ctx,525,160,525,160-amp,O,4);
            for(const y of [160,160-amp])line(ctx,516,y,534,y,O,4);
          }
        }
        ctx.restore();
        if(slider){
          text(ctx,i?L('週期數','Cycles'):L('相對振幅','Amplitude'),105,442,M,25);
          const x=210+680*(i?(S.value-1)/5:(S.value-10)/90);
          line(ctx,210,442,890,442,'#476556',12);line(ctx,210,442,x,442,G,12);dot(ctx,x,442,20,Y);
          text(ctx,String(S.value),x,387,Y,28);
          text(ctx,i?'1':'10',210,497);text(ctx,i?'6':'100',890,497);
        }else text(ctx,S.hidden?'?':names()[S.type],480,55,B,30);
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

// Seven glasses, one per beat. Levels are calibrated scale steps, not measured volumes.
(() => {
  const {L,Y,B,G,O,M,W,box,line,text}=Sound4;
  const goal=[0,0,4,4,5,5,4], names=['Do','Re','Mi','Fa','Sol','La','Si'];
  const hz=[0,2,4,5,7,9,11].map(n=>261.625565*2**(n/12));
  const fresh=()=>({levels:Array(7).fill(4),checked:false});
  const notes=s=>s.rounds[s.mode].levels.map(v=>s.mode?v-1:7-v);
  const score=s=>notes(s).filter((v,i)=>v===goal[i]).length;
  const beat=.48;
  let audio, bus, timer;
  function stop(s){
    clearTimeout(timer);
    if(bus){bus.disconnect();bus=null;}
    s.play=null;
    s.drag=null;
  }
  function play(s,kind,index=0){
    stop(s);
    const single=kind==='single', seq=kind==='target'?goal:notes(s);
    const duration=single?beat:8*beat;
    try{
      audio=audio||new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state!=='running')audio.resume().catch(()=>{s.silent=true;lab.request();});
      bus=audio.createGain();bus.connect(audio.destination);
      const start=audio.currentTime+.025;
      s.silent=false;
      s.play={kind,index,start};
      seq.forEach((note,i)=>{
        if(single&&i!==index)return;
        const at=start+(single?0:i*beat), length=beat*(!single&&i===6?1.9:.91);
        // A short glass attack and a sustained, softer air tone.
        for(const [ratio,vol] of (s.mode?[[1,.19],[3,.018]]:[[1,.24],[2.72,.048]])){
          const osc=audio.createOscillator(), env=audio.createGain();
          osc.frequency.value=hz[note]*ratio;
          osc.connect(env);env.connect(bus);
          const gain=env.gain;
          gain.setValueAtTime(0,at);
          gain.linearRampToValueAtTime(vol,at+(s.mode ? .045 : .004));
          if(s.mode)gain.setValueAtTime(vol*.85,at+length-.09);
          gain.exponentialRampToValueAtTime(.0001,at+length);
          osc.start(at);osc.stop(at+length+.01);
        }
      });
      timer=setTimeout(()=>{stop(s);lab.request();},duration*1000+60);
    }catch(_){stop(s);s.silent=true;}
  }
  function change(s,i,value){
    const round=s.rounds[s.mode];
    round.levels[i]=Math.max(1,Math.min(7,value));
    round.checked=false;

  }
  const lab=M4Lab.make({
    key:'cup',tab:'tab4',titleZh:'動手做｜七杯水奏小星星',titleEn:'Try it • Twinkle, Twinkle with seven glasses',
    subZh:'請調整七杯水的水量，從左到右奏出「一閃一閃亮晶晶」。先敲杯身，再吹杯口。',
    subEn:'Tune one glass per note. Play the opening of Twinkle, Twinkle from left to right by tapping, then by blowing.',
    tipZh:'拖曳水面或按 ＋／－ 調水量，點杯子試音。七格代表七個音，實際水量依杯型而異。',
    tipEn:'Drag the water or use + / -. Tap a glass to listen. The seven levels model a scale. Real volumes depend on the glass.',
    init:()=>({mode:0,rounds:[fresh(),fresh()],play:null,drag:null}),
    touchNone:true,
    pointer(s,type,x,y,e){
      if(type==='down'){
        const i=Math.floor((x-18)/132);
        if(i<0||i>6||y<135||y>466||s.drag)return false;
        stop(s);
        if(y>=399){
          change(s,i,s.rounds[s.mode].levels[i]+(x<84+132*i?-1:1));
          play(s,'single',i);
        }else s.drag={i,y,id:e.pointerId};
      }else{
        const d=s.drag;
        if(!d||d.id!==e.pointerId)return false;
        if(Math.abs(y-d.y)>4||d.moved){
          d.moved=true;
          change(s,d.i,Math.round((339-y)/23.5));
        }
        if(type==='up'){
          s.drag=null;
          if(e.type!=='pointercancel')play(s,'single',d.i);
        }
      }
    },
    controls(s){
      const select=mode=>{stop(s);s.mode=mode;};
      return [{kind:'buttons',items:[
        {id:'tap',zh:'第 1 題・敲杯身',en:'1 · Tap',on:()=>select(0),active:()=>!s.mode},
        {id:'blow',zh:'第 2 題・吹杯口',en:'2 · Blow',on:()=>select(1),active:()=>!!s.mode},
        {id:'target',zh:'聽原曲',en:'Listen',on:()=>play(s,'target'),active:()=>s.play&&s.play.kind==='target'},
        {id:'mine',zh:'播放我的旋律',en:'Play mine',on:()=>play(s,'mine'),active:()=>s.play&&s.play.kind==='mine'},
        {id:'stop',zh:'停止',en:'Stop',on:()=>stop(s),disabled:()=>!s.play},
        {id:'check',zh:'檢查',en:'Check',on:()=>{stop(s);s.rounds[s.mode].checked=true;}},
        {id:'reset',zh:'重設本題',en:'Reset round',on:()=>{select(s.mode);s.rounds[s.mode]=fresh();}}
      ]}];
    },
    step:s=>!!s.play,
    result(s){
      const a=s.rounds[s.mode], n=score(s);
      if(s.silent)return L('無法播放聲音，請依音名配水。','Audio unavailable. Use the note names.');
      if(s.play&&s.play.kind!=='single')return s.play.kind==='target'?L('正在播放原曲','Playing the target melody'):L('正在播放你的旋律','Playing your melody');
      if(!a.checked)return L('上排是目標音，下排是你的音。相同的音，水量要一樣。','Match the lower notes to the top row. Equal notes need equal water levels.');
      const rule=s.mode?L('水越多，空氣柱越短，吹出的音越高。','More water shortens the air column and raises the blown pitch.'):L('水越多，杯壁帶動的水越多，敲出的音越低。','More water moves with the glass and lowers the tapped pitch.');
      return (n===7?(s.rounds.every((r,mode)=>r.checked&&score({...s,mode})===7)?L('兩題都成功了！','Both solved! '):L('七個音都對了！','All seven correct! ')):L('答對 '+n+'／7 杯。',n+'/7 correct. '))+rule;
    },
    draw(c,s){
      const a=s.rounds[s.mode], tune=notes(s), p=s.play;
      const now=p?(p.kind==='single'?p.index:Math.max(0,Math.min(6,Math.floor((audio.currentTime-p.start)/beat)))):-1;
      const labels=L('一 閃 一 閃 亮 晶 晶','Twin kle twin kle lit tle star').split(' ');
      text(c,s.mode?L('第 2 題　吹杯口','2   Blow across the rims'):L('第 1 題　敲杯身','1   Tap the glasses'),480,32,B,29);
      for(let i=0;i<7;i++){
        const x=84+i*132, lit=now===i, ok=tune[i]===goal[i];
        const col=a.checked?(ok?G:O):B;
        box(c,x-61,61,122,396,lit?'#315043':'#15342e',14,lit?Y:'#295049');
        text(c,labels[i],x,87,W,24);
        text(c,names[goal[i]],x,122,Y,29);
        c.save();c.translate(x,24);c.scale(.78,1);
        Sound4.drawMusicGlass(c,a.levels[i]);c.restore();
        text(c,names[tune[i]],x,377,col,28);
        for(const dir of [-1,1]){
          const cx=x+dir*29;
          box(c,cx-26,402,52,47,'#254d45',10,'#53857a');
          line(c,cx-10,425,cx+10,425,W,3);
          if(dir===1)line(c,cx,415,cx,435,W,3);
        }
        const more=(tune[i]<goal[i])===!!s.mode;
        text(c,a.checked?(ok?'✓':more?L('加水','Add'):L('減水','Less')):String(i+1),x,495,a.checked?col:M,25);
      }
    }
  });
  const deactivate=lab.deactivate;
  lab.deactivate=()=>{stop(lab.S);deactivate();};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(lab.S);});
  document.addEventListener('DOMContentLoaded',()=>{
    const panel=document.getElementById('tab4');
    const canvas=document.getElementById('cupLabCanvas');
    canvas.style.touchAction='pan-x';
    panel.insertBefore(document.getElementById('lab-cup'),panel.querySelector('.exam, [id^="mcq-"]'));
  });
})();
