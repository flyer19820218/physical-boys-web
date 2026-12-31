/* newton_2 ｜ n2seat 太空站的慣性秤（示意，4 步）：1 失重時磅秤沒讀數　2 用 30 N 推座椅　3 量到 0.5 m/s²　4 m＝F÷a＝60 kg
   座椅質量已扣除（畫面標示）、滑軌無摩擦。1 m＝110 px。第 4 步先算 60 kg，再示範推 60 N → 1.0 m/s²，仍是 60 kg。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N2) return;
  const { L, T, P, C, A, fin } = N2;
  const RY = 388, M = 110;

  function room(c, wx) { N2.cabin(c, 14, 14, 932, 450, wx || 858, 190, 62); }
  function rail(c) {
    const g = c.createLinearGradient(0, RY, 0, RY + 16); g.addColorStop(0, '#dbe6ec'); g.addColorStop(1, '#6d8390');
    c.fillStyle = g; W5.rr(c, 40, RY, 880, 14, 6); c.fill();
  }
  /* 座椅（側面）＋綁好安全帶、雙手放扶手的 March（N2M 程式手繪）；x＝座椅中心，回傳左右緣 */
  const LINE = '#2b3943';
  function part(c, x, y, w, h, r, col, lw) { c.fillStyle = col; W5.rr(c, x, y, w, h, r); c.fill(); c.strokeStyle = LINE; c.lineWidth = lw || 2.5; c.stroke(); }
  function armrest(c, x, dy, far) { part(c, x - 6, 284 + dy, 8, 36, 3, far ? '#3f525e' : '#5d7381', 2); part(c, x - 44, 276 + dy, 64, 11, 5.5, far ? '#40525e' : '#33424d', 2); }
  function seat(c, x, time) {
    const L0 = x - 86, R0 = x + 86, bot = RY - 4;
    c.fillStyle = '#33424d'; [-52, 52].forEach(d => { W5.rr(c, x + d - 20, bot - 12, 40, 26, 6); c.fill(); });
    part(c, x - 46, 328, 34, 40, 5, '#4b5f6c');
    /* 椅背：下端接到底座，April 雙掌貼著左側 */
    c.beginPath(); c.moveTo(L0, 366); c.lineTo(L0, 190); c.quadraticCurveTo(L0, 160, L0 + 16, 160); c.quadraticCurveTo(L0 + 28, 160, L0 + 28, 188); c.lineTo(L0 + 32, 366); c.closePath();
    c.fillStyle = '#6d8493'; c.fill(); c.strokeStyle = LINE; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#8fa6b4'; W5.rr(c, L0 + 5, 200, 7, 150, 3); c.fill();
    armrest(c, x + 12, -7, true);
    part(c, L0 + 18, 318, 100, 15, 7, '#7f97a6');
    part(c, L0, 364, R0 - L0, 18, 7, '#5a6f7d');
    const hx = x - 36, hy = 303;
    N2M.draw(c, {
      x: 0, y: 0, shadow: false, hem: 1, hip: [hx, hy], lean: -0.05, curve: .06, head:.018*Math.sin(1.8*time)-.047*Math.sin(Math.PI*W5.clamp01((time-1.2)/1.35)), footN: { at: [x + 28, 352], a: 0 }, footF: { at: [x + 40, 352], a: 0 },
      handN: {x:x+13,y:276,type:'relax',a:.04,contact:{cel:18,angle:.034,size:1.68,at:[7,3.1]}},
      handF: {x:x+25,y:269,type:'relax',a:.04,contact:{cel:18,angle:.034,size:1.65,at:[7,3.1]}},
      face:'calm',blink:N2M.blink(time),gaze:[.42,.15]
    }, cc => {
      const strap = (pts, w) => { N2.line(cc, pts, '#7a4210', w + 2.6); N2.line(cc, pts, '#ff9d3d', w); };
      strap([[hx - 1, hy - 76], [hx + 3, hy - 50], [hx + 11, hy - 6]], 6); strap([[hx - 18, hy - 1], [hx - 2, hy - 3], [hx + 15, hy - 11]], 7);
      cc.fillStyle = '#e9eef1'; W5.rr(cc, hx + 2, hy - 11, 14, 12, 3); cc.fill(); cc.strokeStyle = LINE; cc.lineWidth = 1.6; cc.stroke();
      armrest(cc, x, 0, false);
    });
    return { l: L0, r: R0 };
  }
  // With no weight, use the station's foot restraint. The boot carriage travels
  // along a second guide, behind the mass scale. Only the hands touch the chair.
  function carriage(c,x) {
    part(c,42,373,876,9,4,'#486776',1.6);
    for(let i=52;i<904;i+=26){c.fillStyle='#9ab2bc';c.fillRect(i,375,7,2)}
    part(c,x-57,364,130,15,6,'#4e697a',2);
    part(c,x-53,362,122,8,3,'#92adbc',2);
    for(const dx of [-34,40]){
      part(c,x+dx-16,361,38,8,3,'#293b4c',1.4);
      c.fillStyle='#8ee5d4';c.fillRect(x+dx-7,372,14,2)
    }
  }
  function bootStraps(c,x){
    for(const dx of [-34,40]){
      const strap=[[x+dx-6,349],[x+dx+7,354],[x+dx+10,363]];
      N2.line(c,strap,LINE,8);N2.line(c,strap,'#80d9ca',4);
      part(c,x+dx-15,354,5,11,2,'#3c5367',1.4);
    }
  }
  function april(c,edge,force,load,time,muscle){
    const sc=.924;
    const effort=load*(.68+.32*muscle), lean=.12+.29*effort;
    const platform=edge-99;
    const brace=5.2*effort;
    const anchor=(h,far)=>{
      const pull=1-load;
      const hand=N2M.palm((edge-platform)/sc-17*pull,(h-362)/sc+pull*(far?4:8),.081+.14*pull,false,far);
      return hand;
    };
    carriage(c,platform);
    N2M.draw(c,{
      x:platform,y:362,sc,april:true,tail:.05-.18*effort+.078*Math.sin(2.2*time),
      hip:[13+brace,-103+6*effort],lean,curve:.13,head:.025+.043*effort,
      footN:{x:-34/sc,a:0,lift:0},footF:{x:40/sc,a:0,lift:0},
      shN:[-.025,7+3*effort],shF:[.016,2+2*effort],
      handN:anchor(223,false),handF:anchor(194,true),
      gaze:[.74,.12],face:effort>.48?'effort':'calm',blink:N2M.blink(time+.61)
    });
    bootStraps(c,platform)
  }
  function pushSeat(c,x,F,on,load,time,muscle=0){
    const edge=x-86;
    april(c,edge,F,load,time,muscle);
    const e=seat(c,x,time);
    if(on)N2.force(c,e.r+8,350,F*2,C.F,F+' N',{size:28});
    return e
  }

  function step1(c, s) {
    const u = s.u, y = 338 + Math.sin(u * 1.5) * 7;
    room(c); c.fillStyle = '#8ea6b4'; W5.rr(c, 90, 430, 380, 10, 4); c.fill();
    N2.scale(c, 280, 430, 190, '0', C.key);
    const hy = y - 338 + 214, w = q => Math.sin(u * 0.8 + q);   /* 失重：四肢放鬆微彎、慢慢飄 */
    N2M.draw(c, {
      x: 0, y: 0, shadow: false, rot: -0.1 + Math.sin(u * 0.9) * 0.06, pivot: [280, hy - 20], hip: [272, hy], lean: 0.12, curve: 0.3, head: 0.12 + 0.03 * w(1),
      footN: { at: [272 + 4 * w(0), hy + 90], a: 0.45 + 0.08 * w(2) }, footF: { at: [298 - 4 * w(0.6), hy + 80], a: 0.4 + 0.08 * w(3) },
      handN:N2M.loose(324+3*w(1.5),hy-40+5*w(.4),-.32+.22*w(1.6)),
      handF:N2M.loose(342+3*w(2.4),hy-58+5*w(1.7),-.85+.24*w(2.3),true), face: 'smile', blink: N2M.blink(u)
    });
    P(c, 1, L('太空站裡', 'Inside the space station'), 640, 60, C.white, 24);
    T(c, fin(u, 1), L('人和磅秤一起失重', 'Both are weightless'), 510, 300, C.white, 26, 'left');
    T(c, fin(u, 2), L('腳壓不到磅秤', 'Feet do not press the scale'), 510, 344, C.white, 26, 'left');
    T(c, fin(u, 3), L('讀數是 0', 'It reads 0'), 510, 392, C.key, 30, 'left');
    N2.cap(c, fin(u, 4.4), L('量不到重量，但是質量沒有消失', 'No weight reading, but the mass is still there'));
  }

  function step2(c, s) {
    const u = s.u, t = Math.min(2, Math.max(0, (u - 2) * 0.6)), x = 290 + 0.25 * t * t * M;
    room(c,1200); rail(c); pushSeat(c, x, 30, u > 1, W5.ease((u-.17)/.83),u);
    P(c, 1, L('慣性秤（示意）：推座椅，看它怎麼加速', 'Inertia scale (sketch): push, then watch it speed up'), 480, 60, C.white, 24);
    T(c, 1, L('座椅的質量已經扣除', 'Seat mass already subtracted'), 480, 430, C.dim, 22);
    T(c,fin(u,.42),L('April 雙腳固定在滑台上','April’s boots are secured'),556,152,'#98e3d7',22,'left');
    T(c,fin(u,.86),L('March 繫好安全帶','March is strapped in'),556,208,'#ffb95e',22,'left');
    T(c, fin(u, 0.9), L('人和座椅一起動', 'Person and seat move together'), 556, 270, C.white, 22, 'left');
    N2.cap(c, fin(u, 4.6), L('推力 30 N 固定不變', 'Keep the push at a steady 30 N'));
  }

  function step3(c, s) {
    const u = s.u, t = Math.min(3, Math.max(0, (u - 0.8) * 0.75)), X0 = 290, x = X0 + 0.25 * t * t * M;
    room(c); rail(c); pushSeat(c,x,30,true,1,u);
    P(c, 1, L('速度 ', 'Speed ') + (0.5 * t).toFixed(1) + ' m/s', 330, 60, C.v, 28);
    P(c, 1, L('時間 ', 'Time ') + t.toFixed(1) + ' s', 620, 60, C.key, 26);
    for (let k = 0; k <= 3; k++) {
      const xx = X0 + 0.25 * k * k * M, a = t >= k ? fin(u, 0.8 + k / 0.75, 0.3) : 0;
      A(c, a, () => { c.fillStyle = C.v; c.beginPath(); c.arc(xx, RY + 24, 6, 0, 7); c.fill(); });
      T(c, a, (0.5 * k).toFixed(1), xx + (k ? 0 : -20), RY + 50, C.v, 22);
    }
    T(c, fin(u, 1), L('每秒的速度（m/s）', 'Speed each second (m/s)'), 609, RY + 50, C.v, 22, 'left');
    T(c, fin(u, 5), L('每 1 秒多 0.5 m/s', '+0.5 m/s each second'), 655, 270, C.a, 24, 'left');
    N2.cap(c, fin(u, 5.6), L('加速度 a ＝ 0.5 m/s²', 'Acceleration a = 0.5 m/s²'), C.a);
  }

  function step4(c, s) {
    const u = s.u, two = u > 4.4, t = two ? Math.min(1.5, Math.max(0, (u - 5) * 0.7)) : 0, x = 277 + 0.5 * t * t * M;
    room(c, 1200); rail(c); pushSeat(c,x,two?60:30,true,1,u,W5.ease((u-4.4)/.57));
    P(c, 1, L('質量 ＝ 合力 ÷ 加速度', 'Mass = net force ÷ acceleration'), 480, 60, C.m, 26);
    const y0 = 142;
    const row = (y, F, a, al, bl) => {
      N2.frac(c, al, F + ' N', a + ' m/s²', 680, y, C.F, C.a, 26);
      T(c, bl, '＝ 60 kg', 768, y, C.m, 32, 'left');
    };
    T(c, fin(u, 0.4), L('第 1 次', 'Trial 1'), 590, y0 + 22, C.white, 24, 'right');
    row(y0 + 22, '30', '0.5', fin(u, 0.6), fin(u, 1.6));
    T(c, fin(u, 4.4), L('第 2 次', 'Trial 2'), 590, y0 + 128, C.white, 24, 'right');
    row(y0 + 128, '60', '1.0', fin(u, 4.6), fin(u, 7.4));
    T(c, fin(u, 4.4), L('推力加倍，加速度也加倍', 'Double the push: a doubles too'), 530, 440, C.white, 24, 'left');
    N2.cap(c, fin(u, 8.4), L('兩次都是 60 kg：質量不變', '60 kg both times: mass does not change'));
  }

  W5.register('n2seat', { canvas: 'cvs-n2seat', steps: [7, 7, 7.5, 10.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
