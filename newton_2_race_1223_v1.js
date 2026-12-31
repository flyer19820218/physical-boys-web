/* newton_2 ｜ n2race 質量賽跑（4 步）：1 兩球都受 42 N　2 同時起跑　3 1 秒後速度 14、6 m/s　4 a 和 m 成反比
   無摩擦水平軌道；輕球 3 kg → 14 m/s²、重球 7 kg → 6 m/s²；1 m＝84 px，位置＝½at²（1 s：7 m、3 m）。1 秒放慢成 5 秒播。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N2) return;
  const { L, T, P, C, A, fin, seg } = N2;
  const M = 84, X0 = 210, MS = 0.46;
  const B = [{ y: 218, r: 27, m: 3, a: 14, col: '#59b7ff' }, { y: 392, r: 38, m: 7, a: 6, col: '#c08bff' }];

  // The screen shows one second in two successive steps. Strides, contacts and
  // hair motion therefore depend on physical time and distance, not the step.
  const STEP = [-49,16,89,187,302,442,610,803,1014,1235,1450];
  function runner(c,b,x,d,t,prep) {
    const april=b.m===7, scale=april?.507:.515, D=d/scale, R=b.r/scale;
    const fast=W5.clamp01(D/320),rest=prep==null?0:1-W5.ease((prep-4.9)/1.45);
    const pulse=rest*Math.sin((prep||0)*2.9);
    const g=N2M.steps(D,STEP,{front:34,back:60,lift:12});
    const phase=(()=>{
      let j=1;
      while(j<STEP.length-2&&D>STEP[j+1]-34)j++;
      return Math.PI*(j+(D-STEP[j]+34)/(STEP[j+1]-STEP[j]));
    })();
    const flex=Math.sin(phase),kick=Math.sin(2*phase-.32);
    const sway=2.2*flex,hop=(2.3+3.2*fast)*kick;
    const bx=x/scale,base=bx-R-(april?100:102);
    g.n.x+=base-D;g.f.x+=base-D;
    const at=(a,far)=>N2M.palm(bx-R*Math.cos(a),-R-R*Math.sin(a),a,true,far);
    const hn=at(april?.255:.379,false),hf=at(april?.61:.842,true);
    hn.contact.at[0]=3.25;hn.contact.angle-=.052;
    N2M.draw(c,{
      x:0,y:b.y,sc:scale,april,tail:-.23-.35*fast+.17*Math.sin(phase-1.2)+.08*pulse,
      hip:[base+sway-2*rest,(april?-88:-77)+hop+1.3*pulse],
      lean:(april?.92:1.09)+.04*fast+.025*flex-.05*rest,curve:.14,head:.11+.026*Math.sin(phase-.33),
      footN:g.n,footF:g.f,shN:[-.088+.015*flex,9+2.9*flex],shF:[-.015*flex,4-2.9*flex],
      handN:hn,handF:hf,gaze:[.58,.25],face:rest>.56?'calm':'effort',sweat:.33*fast,
      blink:prep==null?0:N2M.blink(prep+(april?.86:.21)) * rest
    });
  }

  function lane(c, b, t, o) {
    o = o || {}; const x = X0 + 0.5 * b.a * t * t * M, cy = b.y - b.r;
    const g = c.createLinearGradient(0, b.y, 0, b.y + 12); g.addColorStop(0, '#d7eef2'); g.addColorStop(1, '#6f97a0');
    c.fillStyle = g; c.fillRect(0, b.y, 960, 11);
    for (let k = 0; k <= 8; k++) { c.fillStyle = 'rgba(246,243,234,0.6)'; c.fillRect(X0 + k * M - 1, b.y + 13, 2, 9); if (o.nums !== false) T(c, 1, k + (k === 8 ? ' m' : ''), X0 + k * M, b.y + 36, C.dim, 20); }
    (o.ghost || []).forEach(tt => { if (t > tt + 0.01) A(c, 0.19, () => W5.ball(c, X0 + 0.5 * b.a * tt * tt * M, cy, b.r, b.col)); });
    W5.ball(c, x, cy, b.r, b.col); runner(c, b, x, x - X0, t, o.prep);
    W5.label(c, b.m + ' kg', x, cy, C.white, 22);
    return { x, cy };
  }
  const push = (c, q, b, a) => N2.force(c, q.x + b.r + 6, q.cy, 84, C.F, '42 N', { a, size: 24, ly: -28 });

  function step1(c, s) {
    const u = s.u;
    P(c, 1, L('兩顆球都用 42 N 水平往前推（忽略摩擦）', 'Push both balls forward with 42 N (no friction)'), 480, 46, C.white, 24);
    B.forEach((b, i) => { const q = lane(c, b, 0, { prep:u }); push(c, q, b, fin(u, 0.8 + i * 0.9)); });
    T(c, fin(u, 2.8), L('輕球 3 kg', 'Light: 3 kg'), 640, 170, C.m, 28); T(c, fin(u, 3.3), L('重球 7 kg', 'Heavy: 7 kg'), 640, 338, C.m, 28);
    N2.cap(c, fin(u, 4.4), L('推力一樣大，只有質量不同', 'Same push. Only the mass differs'));
  }

  function step2(c, s) {
    const u = s.u, t = Math.min(0.6, Math.max(0, (u - 1.2) * 0.2));
    P(c, 1, L('慢動作：', 'Slow motion: ') + t.toFixed(2) + ' s', 480, 46, C.key, 26);
    B.forEach(b => { const q = lane(c, b, t, { ghost: [0, 0.2, 0.4] }); push(c, q, b, 1); });
    N2.cap(c, fin(u, 4.8), L('推的時間一樣久，輕球跑得比較遠', 'Same pushing time: the light ball goes farther'));
  }

  function step3(c, s) {
    const u = s.u, t = Math.min(1, 0.6 + Math.max(0, (u - 0.6) * 0.2));
    P(c, 1, L('慢動作：', 'Slow motion: ') + t.toFixed(2) + ' s', 480, 46, C.key, 26);
    B.forEach((b, i) => {
      const q = lane(c, b, t, { ghost: [0, 0.2, 0.4, 0.6, 0.8] }), a = fin(u, 3);
      N2.vel(c, q.x + b.r + 8, q.cy, b.a * t * 7);
      P(c, a, L('速度 ', 'Speed ') + b.a + ' m/s', i ? 660 : 330, b.y - (i ? 48 : 96), C.v, 26);
      T(c, a, L('走了 ' + b.a / 2 + ' m', b.a / 2 + ' m travelled'), i ? 856 : 540, b.y - (i ? 48 : 96), C.white, 24);
    });
    N2.cap(c, fin(u, 4), L('1 秒後：輕球 14 m/s，重球 6 m/s', 'After 1 s: light 14 m/s, heavy 6 m/s'));
  }

  function step4(c, s) {
    const u = s.u, U = 34;
    P(c, 1, L('推力相同：42 N', 'Same force: 42 N'), 480, 46, C.F, 24);
    T(c, 1, L('質量', 'Mass'), 330, 104, C.m, 28); T(c, 1, L('加速度', 'Acceleration'), 690, 104, C.a, 28);
    B.forEach((b, i) => {
      const y = 180 + i * 120, a = fin(u, 0.6 + i * 0.6), g = W5.ease(seg(u, 1.9 + i * 0.6, 2.8 + i * 0.6));
      W5.ball(c, 82, y, b.r, b.col);
      A(c, a, () => { c.fillStyle = C.m; for (let k = 0; k < b.m; k++) { W5.rr(c, 180 + k * U, y - 20, U - 4, 40, 5); c.fill(); } });
      T(c, a, b.m + ' kg', 186 + 7 * U, y, C.m, 26, 'left');
      A(c, g, () => { c.fillStyle = C.a; W5.rr(c, 560, y - 20, b.a * 17 * g, 40, 5); c.fill(); });
      T(c, fin(u, 2.6 + i * 0.6), b.a + ' m/s²', 560 + b.a * 17 + 14, y, C.a, 26, 'left');
      T(c, fin(u, 2.6 + i * 0.6), '42 ÷ ' + b.m, 560, y + 40, C.white, 22, 'left');
    });
    P(c, fin(u, 4.2), L('質量比 3：7', 'Mass 3 : 7'), 300, 416, C.m, 28);
    P(c, fin(u, 4.8), L('加速度比 14：6 ＝ 7：3', 'Acceleration 14 : 6 = 7 : 3'), 690, 416, C.a, 28);
    N2.cap(c, fin(u, 5.8), L('合力相同時，加速度和質量成反比', 'Same net force: a is inverse to m'));
  }

  W5.register('n2race', { canvas: 'cvs-n2race', steps: [6.5, 7, 6.5, 8], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
