/* newton_2 ｜ n2push 推購物車（4 步）：1 沒推力不動　2 往右推加速　3 放手等速　4 反向拉減速
   比例：1 m ＝ 110 px；加速度大小 0.5 m/s²，v 0→1.5 m/s（3 s；第 4 步停在 0.5 m/s）。忽略摩擦。腳下每 1 秒留一個速度箭頭。    March 用 newton_2_march_1231_v1.js（N2M）程式手繪。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N2) return;
  const { L, T, P, C, A, fin } = N2;
  const GY = 368, M = 110, HH = 152, VP = 52, MY = 420;   /* VP：1 m/s 畫幾 px */

  /* 右上角：速度與加速度（或合力）儀表 */
  function hud(c, v, F, aTxt) {
    P(c, 1, L('速度 ', 'Speed ') + v.toFixed(1) + ' m/s', 480, 96, C.v, 28);
    T(c, 1, aTxt, 790, 96, C.a, 24);
  }
  function title(c, s) { P(c, 1, s, 480, 44, C.white, 24); }
  /* 每秒一個速度箭頭 */
  function mark(c, x, v, sec, a) {
    A(c, a, () => {
      N2.line(c, [[x, GY + 6], [x, MY]], 'rgba(246,243,234,0.45)', 2, [4, 5]);
      c.fillStyle = C.v; c.beginPath(); c.arc(x, MY, 6, 0, 7); c.fill();
      N2.vel(c, x, MY, v * VP);
    });
    T(c, a, String(sec), x, MY + 27, C.white, 22);
  }
  const sec = c => T(c, 1, L('第幾秒', 'Time (s)'), 24, MY + 27, C.white, 22, 'left');
  const mid = x => x + 100;   /* 車身中心 */

  /* ── March（N2M 程式手繪）：局部 x＝畫布 x、y 以地面為 0 ── */
  const ss = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, HY = -HH;
  const march = (c, p, mid) => { p.y = GY; N2M.draw(c, p, mid); };
  /* 推車：hx 把手中心 x、d 走過 px、k 用力前傾 0..1（起步大、之後小）；兩步一循環 123.75 px，走完 247.5 px 剛好兩腳都著地 */
  // Grip positions are projections of two different points on the same handle.
  function grasp(hx,far,open=0,dx=0,dy=0,turn=0){
    return {
      x:hx+(far?11:-3)+dx, y:HY+(far?-6:4)+dy, type:'wrap', a:turn,
      contact:{cel:Math.round(9*open),angle:turn,size:1.81,at:[7,4.9]}
    };
  }
  const bar=hx=>c=>N2.shopGrip(c,hx,HY);
  function pushPose(hx,d,k) {
    const g=N2M.gait(d,{S:123.75,beta:.64,reach:32,phase:.103,lift:10,push:.58}),b=hx-d-81;
    g.n.x+=b;g.f.x+=b;
    const phase=d*Math.PI*2/123.75,roll=Math.sin(phase);
    return {
      hip:[hx-83-4*k+1.1*roll,-109+3*k+2*Math.cos(2*phase-2.4)],lean:.22+.18*k+.012*roll,
      curve:.12,head:.08+.05*k+.014*Math.sin(phase-.34),gaze:[.45,.14],
      footN:g.n,footF:g.f,shN:[-.013*roll,4+2*roll],shF:[.013*roll,2-2*roll],
      handN:grasp(hx,false),handF:grasp(hx,true),face:'effort',blink:0,sweat:0
    };
  }

  function step1(c, s) {
    const u = s.u, x = 400;
    title(c, L('沒有推力，合力是 0', 'No push: net force is 0'));
    N2.ground(c, GY, { tick: M });
    N2.shop(c, x, GY, HH, 0);
    const standing=N2M.stand(x-165,u);
    for (const side of ['handN','handF']) {
      const h=standing[side],far=side==='handF';
      standing[side]=N2M.loose(h.x,h.y,1.38+.04*Math.sin(u*1.9+(far?1:0)),far);
    }
    standing.gaze=[.45,.13];march(c,standing);
    hud(c, 0, 0, L('加速度 0', 'Acceleration 0'));
    T(c, fin(u, 0.8), L('沒有人推', 'Nobody pushes'), mid(x), GY - 186, C.F, 24);
    T(c, fin(u, 2.2), L('過了 ' + Math.min(3, Math.max(0, Math.floor(u - 2))) + ' 秒，位置沒變', Math.min(3, Math.max(0, Math.floor(u - 2))) + ' s later: same place'), mid(x), MY, C.white, 24);
    N2.cap(c, fin(u, 5.2), L('車子原本靜止，沒有力就繼續靜止', 'At rest with no force: it stays at rest'));
  }

  const X0 = 210;
  function step2(c, s) {
    const u = s.u, t = Math.min(3, Math.max(0, (u - 1) * 0.6)), d = 0.25 * t * t, x = X0 + d * M, v = 0.5 * t;
    title(c, L('持續往右推', 'Keep pushing to the right'));
    N2.ground(c, GY, { tick: M });
    sec(c);
    for (let k = 0; k <= 3; k++) mark(c, mid(X0 + 0.25 * k * k * M), 0.5 * k, k, t >= k ? fin(u, 1 + k / 0.6, 0.35) : 0);
    N2.shop(c, x, GY, HH, d * M);
    const load=ss((u-.57)/.45)*(1-.64*ss((u-2.2)/2.6));
    const pose=pushPose(x+6,d*M,load);
    // Approach from behind and above the handle, thumb last.
    const reach=ss((u-.05)/.56);
    pose.hip[0]-=6*(1-reach);pose.lean-=.10*(1-reach);pose.head+=.09*(1-reach);
    pose.face=u<.82?'calm':'effort';pose.blink=N2M.blink(u+.22);
    for(const far of [false,true]){
      const q=ss((u-(far?.02:.11))/.5),fingers=ss((u-(far?.43:.52))/.36);
      pose[far?'handF':'handN']=grasp(x+6,far,1-fingers,-27*(1-q),7*(1-q)-9*Math.sin(q*Math.PI),.23*(1-q));
    }
    march(c,pose,bar(x+6));
    hud(c, v, 1, L('加速度向右', 'Acceleration: right'));
    A(c,fin(u,.88,.18),()=>N2.force(c, x + 4, GY - 200, 120, C.F, L('推力', 'Push')));
    N2.vel(c, x + 214, GY - 90, v * VP);
    N2.cap(c, fin(u, 6.3), L('力和運動同方向：速度越來越大', 'Force along the motion: speed goes up'));
  }

  function step3(c, s) {
    const u = s.u, t = Math.min(3, Math.max(0, (u - 1) * 0.6)), x = X0 + 1.5 * t * M;
    title(c, L('放手，沒有推力（忽略摩擦）', 'Let go: no push (no friction)'));
    N2.ground(c, GY, { tick: M });
    sec(c);
    for (let k = 0; k <= 3; k++) mark(c, mid(X0 + 1.5 * k * M) - 60, 1.5, k, t >= k ? fin(u, 1 + k / 0.6, 0.35) : 0);
    N2.shop(c, x, GY, HH, 1.5 * t * M);
    // First uncurl over the moving bar, then the wrist trails the elbow as the arm falls.
    const start=pushPose(X0+6,0,.36), endX=start.footN.x+5;
    const stand=N2M.stand(endX,u), rise=ss((u-1.07)/1.07);
    const p=N2M.mix(start,stand,rise), step=Math.max(0,Math.min(1,(u-1.11)/.84));
    p.footN={x:start.footN.x,a:0,lift:0};
    p.footF={x:start.footF.x+(endX+6-start.footF.x)*ss(step),a:start.footF.a*(1-ss(step*1.6)),lift:10*Math.sin(Math.PI*step)};
    p.hip[1]-=1.3*Math.sin(Math.PI*step);
    for(const far of [false,true]){
      const rel=u-(far?.96:1.01),open=ss((rel+.17)/.32),drop=ss((rel-.08)/.88);
      const relax=ss((rel-.38)/.68),pivot=ss((rel-.07)/.93),kick=Math.sin(Math.PI*drop);
      const sway=Math.sin((rel-1)*7)*Math.exp(-4*Math.max(0,rel-1))*ss((rel-.84)/.16);
      const target=stand[far?'handF':'handN'],pull=grasp(X0+6,far,open);
      const mix=(a,b,q)=>a+(b-a)*q;
      const dx=Math.min(4,Math.max(0,(u-1)*58));
      pull.x=mix(pull.x+dx,target.x,drop)-4*sway;
      pull.y=mix(pull.y,target.y,drop)-15*open*(1-drop)+5*kick;
      pull.type='relax';pull.a=1.39*pivot;
      pull.contact={cel:Math.round(9*open+6*relax),angle:1.4*pivot-.12*open*(1-pivot)+.08*sway,
        size:mix(1.81,1.64,drop),at:[mix(7,5,drop),4.9*(1-.48*open-.52*drop)]};
      p[far?'handF':'handN']=pull;
    }
    p.face=u<.97?'effort':u<2.28?'calm':'smile';p.blink=N2M.blink(u+.37);p.gaze=[.3+.46*rise,.12];
    march(c,p,u<1.03?bar(x+6):null);

    hud(c, 1.5, 0, L('加速度 0', 'Acceleration 0'));
    N2.vel(c, x + 74, GY - 172, 1.5 * VP);
    T(c, fin(u, 3), L('手已離開', 'Hands off'), X0 + 12, GY - 152, C.F, 24, 'left');
    N2.cap(c, fin(u, 6.3), L('合力 0：每秒走的距離一樣，速度不變', 'Net force 0: equal distance each second'));
  }

  function step4(c, s) {
    const u = s.u, t = Math.min(2, Math.max(0, (u - 1) * 0.42)), v = 1.5 - 0.5 * t, d = 1.5 * t - 0.25 * t * t, X4 = 330, x = X4 + d * M;
    title(c, L('車子還在往右走，March 往左拉', 'The cart still moves right; March pulls left'));
    N2.ground(c, GY, { tick: M });
    sec(c);
    for (let k = 0; k <= 2; k++) mark(c, mid(X4 + (1.5 * k - 0.25 * k * k) * M) - 60, 1.5 - 0.5 * k, k, t >= k ? fin(u, 1 + k / 0.42, 0.35) : 0);
    N2.shop(c, x, GY, HH, d * M);
    /* March 往左拉：身體後仰、腳跟蹬地，被車帶著小碎步往右；繩子由車架接到兩手，手後面留一段繩尾 */
    const D = d * M, e = ss((u - 0.1) / 0.8), hp = x - 142 - 4*e + 1.3*Math.sin(D/88*2*Math.PI), g = N2M.gait(D, { S: 88, beta: 0.7, reach: 73, phase: 0.113, lift: 6, strike: 0.34, push: 0.12 });
    g.n.x += X4 - 142; g.f.x += X4 - 142;   /* 腳的位置只跟 D 有關，著地就不動 */
    const hf = [x - 77, GY - 121 + 1.2*Math.sin(2*Math.PI*D/88)], hn = [x - 113, GY - 123 + 1.65*Math.sin(2*Math.PI*D/88)], sw = Math.sin(u * 2.6) * 2;
    N2.rope(c, hn[0], hn[1], hf[0], hf[1]); N2.rope(c, hf[0], hf[1], x + 33, GY - 111);
    march(c, {
      hip: [hp, -93 + Math.cos(D / 88 * 4 * Math.PI) * 1.2], lean: -0.27 - 0.09 * e, curve: 0.2, head: -0.12, footN: g.n, footF: g.f, shN: [0, 2], shF: [0, 5],
      handF: { x: hf[0], y: hf[1] - GY, type: 'grip', bar: 0.08, contact: {cel:20,angle:-.01,size:1.82,at:[6,1]} }, handN: { x: hn[0], y: hn[1] - GY, type: 'grip', bar: 0.1, contact: {cel:19,angle:.13,size:1.82,at:[6,1]} }, gaze:[.56,.2], blink:N2M.blink(u),face: 'effort', sweat: .72 * e
    }, cc => {
      cc.translate(0, -GY);
      const tl = [hn, [hn[0] - 13, hn[1] + 3], [hn[0] - 21, hn[1] + 13], [hn[0] - 24 + sw * 0.5, hn[1] + 27], [hn[0] - 23 + sw, hn[1] + 42]];
      N2.line(cc, tl, '#4a3017', 7); N2.line(cc, tl, '#c9a06a', 4.5); N2.line(cc, tl, 'rgba(90,58,26,0.7)', 4.5, [2, 9]);
    });
    hud(c, v, -1, L('加速度向左', 'Acceleration: left'));
    N2.force(c, x + 26, GY - 196, -120, C.F, L('拉力', 'Pull'));
    N2.vel(c, x + 60, GY - 172, v * VP);
    N2.cap(c, fin(u, 6.3), L('力和運動反方向：速度越來越小', 'Force against the motion: speed goes down'));
  }

  W5.register('n2push', { canvas: 'cvs-n2push', steps: [7, 8.5, 8.5, 8.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
