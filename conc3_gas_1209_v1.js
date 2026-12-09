/* ==================================================================
   conc3_gas_1209_v1.js ｜ concerntration_3 tab5「氣體與壓力」步驟動畫（cvs-gas，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3：原子、CO₂、放大鏡、溫度計、面板）、
         assets/chem_glass25d_1207_v1.js（ChemGlass：第 3 步的玻璃杯）。本檔不改任何共用庫。
   汽水瓶、壓力表、潛水員剪影、微血管＋紅血球寫在檔內；微血管與紅血球的形狀與配色參考
   assets/biology/human_transport_exchanges_1013_v1.js（lungRbc 的紅血球漸層、血漿淡黃、管壁粉紅層），只抄畫法、不引用。
   分子配色沿用站內（C3.EL）：C 灰 #7d8f9c、O 紅 #ff5d4d、N 藍紫 #5b8cff；水分子沿用 tab1 的青色 V 形。
   版面：
     第 1～2 步：桌面 y 452；左＝汽水瓶（中心 x 190、瓶底 y 450、高 300，瓶口 y 150，液面在瓶頸 y 206，上方一小段氣體）；
       中＝壓力表（410,190，半徑 50，左下「一大氣壓」、右下「高壓」）；右＝放大鏡（745,268，半徑 150）；放大鏡下方圖例 y 450；底部結論 y 508。
     第 3 步：桌面 y 420；兩個玻璃杯（x 235 冰涼、x 625 溫熱），杯內溫度計；杯右側直立量條「溶著的 CO₂」；杯下溫度標籤 y 446、結果 y 476；結論 y 514。
     第 4～5 步：左＝海水面板（20～530 × 84～480，水面 y 122），左緣深度尺（水面→深水），潛水員剪影（不畫手），
       壓力表「水壓」（450,190）；右＝放大鏡看微血管（745,285，半徑 160）；圖例 y 470；底部 y 512。
   五步（steps [11,12,11,12,12]）：
     1 開瓶前：高壓溶解——瓶蓋封好，壓力表指「高壓」；放大鏡：二氧化碳（O＝C＝O）均勻夾在水分子之間，液體裡沒有氣泡。
     2 開瓶：壓力驟降——1.0 秒瓶蓋彈開（衝擊波＋「啵！」，不畫手），壓力表掉到「一大氣壓」；瓶內一串串氣泡、瓶口湧出泡沫；
       放大鏡：8 個二氧化碳聚成 2 顆氣泡往上跑，之後一串串小氣泡從下方湧上，只剩少數還溶著。
     3 變熱：氣體跑出——冰涼（約 5°C）與溫熱（約 30°C）兩杯汽水；溫熱那杯冒泡又多又快，量條「溶著的 CO₂」掉得快。
     4 深潛：氮氣溶進血液——潛水員下潛到深水，水壓表升到「高壓」；放大鏡：微血管血漿中的氮氣（雙原子）越來越多，紅血球順流。
     5 急速上浮：氣泡堵血管——潛水員很快浮到水面，水壓表掉到「一大氣壓」；氮氣聚成氣泡卡住血管、紅血球停住；「潛水夫病」；
       底部小提示「慢慢上浮：氮氣有時間慢慢排出，比較安全」。
   【示意／簡化（黃區）】
     ① 壓力表、深度尺、溫度都是示意：壓力只寫「高壓／一大氣壓」，深度只寫「水面／深水」，溫度標「約 5°C／約 30°C」並註明示意；不標精確數值。
     ② 放大鏡裡的分子數、大小、間距都是示意；分子與氣泡的大小比例不是真的（真實氣泡裡有非常多分子）。
     ③ 第 3 步的量條只表示「多／少」的趨勢，不是測量值。
     ④ 第 4～5 步的微血管只是示意圖；氮氣是「溶在血漿裡」，不是由紅血球攜帶。真實潛水夫病的氣泡可出現在血管與組織中，這裡只畫血管被堵住。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；無 Math.random（W5.hash）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || typeof ChemGlass === 'undefined') return;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L;
  const E = (u, a, b) => ease(seg(u, a, b));
  const TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea', RED = '#ff4d4d';
  const STEPS = [11, 12, 11, 12, 12];
  const MINF = 22;
  const GLASS_EDGE = 'rgba(214,240,250,0.92)';
  const mod = (v, m) => ((v % m) + m) % m;

  /* ══════════════ 文字（寬度超過 maxW 時縮字，但不低於 22px） ══════════════ */
  function fit(c, str, maxW, size, mono) { return maxW ? Math.max(MINF, C3.fitSize(c, str, maxW, size, MINF, mono)) : size; }
  function T(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return 0;
    const sz = fit(c, str, maxW, size || 22, mono);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const w = W5.label(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return w;
  }
  function P(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return null;
    const sz = maxW ? Math.max(MINF, C3.fitSize(c, str, maxW - 28, size || 22, MINF, mono)) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const r = W5.pill(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return r;
  }
  /* 底部結論條（同 C3.caption，但字不小於 22px） */
  function caption(c, a, str, col, y) {
    if (a <= 0.02 || !str) return;
    const yy = y || 508, sz = Math.max(MINF, C3.fitSize(c, str, 884, 22, MINF, false));
    const w = Math.min(930, W5.tw(c, str, sz, false) + 42), h = 42;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(11,26,21,0.93)'; W5.rr(c, 480 - w / 2, yy - h / 2, w, h, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = col || YEL; c.stroke();
    W5.label(c, str, 480, yy, col || YEL, sz, 'center', false);
    c.restore();
  }

  /* ══════════════ 分子（水沿用 tab1 青色 V 形；CO₂ 用 C3.co2；N₂ 兩顆藍紫 N） ══════════════ */
  function water(c, x, y, ang, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const d = 7.8;
    [-0.91, 0.91].forEach(da => C3.atom(c, x + Math.cos(ang + da) * d, y + Math.sin(ang + da) * d, 'H', 4.4, { col: '#c9f1ff', rim: '#2a6c80' }));
    C3.atom(c, x, y, 'O', 7.4, { col: TEAL, rim: '#145066' });
    c.restore();
  }
  const co2 = (c, x, y, r, ang, a, glow) => C3.co2(c, x, y, r, ang, { a, glow: glow ? YEL : null, glowR: 2.6, glowA: 0.45 * (glow || 0) });
  function n2(c, x, y, r, ang, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const d = r * 0.82, ux = Math.cos(ang) * d, uy = Math.sin(ang) * d;
    C3.atom(c, x - ux, y - uy, 'N', r, { label: false });
    C3.atom(c, x + ux, y + uy, 'N', r, { label: false });
    c.restore();
  }
  /* 氣泡（透明、白邊、高光） */
  function bubble(c, x, y, r, a, rx) {
    if (a <= 0.02 || r <= 0.5) return;
    const RX = rx || r;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(220,245,255,0.20)'; c.strokeStyle = 'rgba(240,252,255,0.92)'; c.lineWidth = r > 14 ? 2.4 : 1.5;
    c.beginPath(); c.ellipse(x, y, RX, r, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(x - RX * 0.4, y - r * 0.42, Math.max(1, RX * 0.2), Math.max(1, r * 0.14), -0.5, 0, TAU); c.fill();
    c.restore();
  }

  /* ══════════════ 壓力表（示意）：左下＝一大氣壓、右下＝高壓，指針掃過上方 240° ══════════════ */
  const A0 = Math.PI * 5 / 6, SWEEP = Math.PI * 4 / 3;
  function gauge(c, g, frac, a, title) {
    if (a <= 0.02) return;
    const { x, y, r } = g, f = clamp01(frac);
    c.save(); c.globalAlpha *= Math.min(1, a);
    /* 錶殼 */
    const bg = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r + 8);
    bg.addColorStop(0, '#2c4a40'); bg.addColorStop(1, '#0f231d');
    c.fillStyle = bg; c.beginPath(); c.arc(x, y, r + 6, 0, TAU); c.fill();
    c.lineWidth = 4; c.strokeStyle = '#c9d3d8'; c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(11,26,21,0.9)'; c.beginPath(); c.arc(x, y, r + 1, 0, TAU); c.stroke();
    /* 色帶：低（青）→ 高（珊瑚） */
    const N = 24;
    for (let i = 0; i < N; i++) {
      const a0 = A0 + SWEEP * i / N, a1 = A0 + SWEEP * (i + 1) / N;
      c.strokeStyle = W5.mix(TEAL, CORAL, i / (N - 1)); c.lineWidth = 7;
      c.beginPath(); c.arc(x, y, r - 9, a0, a1 + 0.01); c.stroke();
    }
    c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2;
    for (let i = 0; i <= 8; i++) {
      const an = A0 + SWEEP * i / 8, r0 = r - (i % 4 === 0 ? 22 : 17);
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * (r - 13), y + Math.sin(an) * (r - 13)); c.stroke();
    }
    /* 指針 */
    const an = A0 + SWEEP * f, nl = r - 12;
    c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - Math.cos(an) * 8, y - Math.sin(an) * 8); c.lineTo(x + Math.cos(an) * nl, y + Math.sin(an) * nl); c.stroke();
    c.strokeStyle = RED; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x - Math.cos(an) * 8, y - Math.sin(an) * 8); c.lineTo(x + Math.cos(an) * nl, y + Math.sin(an) * nl); c.stroke();
    W5.ball(c, x, y, 7, '#c9d3d8');
    c.restore();
    /* 錶面「示意」、標題、兩端刻度名 */
    T(c, a, L('示意', 'sketch'), x, y + 28, DIM, 22, 'center', false, r * 1.5);
    if (title) T(c, a, title, x, y - r - 24, WHITE, 22, 'center', false, 220);
    const lo = f < 0.5, hiA = clamp01((f - 0.5) * 4), loA = clamp01((0.5 - f) * 4);
    T(c, a, L('一大氣壓', '1 atm'), x - r * 0.78, y + r + 26, loA > 0 ? W5.mix(DIM, TEAL, loA) : DIM, 22, 'center');
    T(c, a, L('高壓', 'High'), x + r * 0.86, y + r + 26, hiA > 0 ? W5.mix(DIM, CORAL, hiA) : DIM, 22, 'center');
    if (lo && loA > 0.3) W5.glow(c, x - r * 0.78, y + r + 26, 40, TEAL, 0.12 * a);
  }

  /* ══════════════ 汽水瓶（2.5D 玻璃瓶＋皇冠瓶蓋） ══════════════ */
  const BT = { cx: 190, bot: 450, w: 124, h: 300 };
  BT.mouth = BT.bot - BT.h;                /* 150 */
  BT.lipH = 10;
  BT.nw = 44;
  BT.nx0 = BT.cx - BT.nw / 2; BT.nx1 = BT.cx + BT.nw / 2;
  BT.neckBot = BT.bot - BT.h * 0.60;       /* 270 */
  BT.shoulder = BT.bot - BT.h * 0.44;      /* 318 */
  BT.x0 = BT.cx - BT.w / 2; BT.x1 = BT.cx + BT.w / 2;
  BT.surf = 206;                           /* 液面在瓶頸，上方一小段氣體空間 */
  function bottlePath(c) {
    const B = BT, r = 16, top = B.mouth + B.lipH;
    c.beginPath();
    c.moveTo(B.nx0, top); c.lineTo(B.nx0, B.neckBot);
    c.bezierCurveTo(B.nx0, B.neckBot + 30, B.x0, B.shoulder - 32, B.x0, B.shoulder);
    c.lineTo(B.x0, B.bot - r); c.quadraticCurveTo(B.x0, B.bot, B.x0 + r, B.bot);
    c.lineTo(B.x1 - r, B.bot); c.quadraticCurveTo(B.x1, B.bot, B.x1, B.bot - r);
    c.lineTo(B.x1, B.shoulder);
    c.bezierCurveTo(B.x1, B.shoulder - 32, B.nx1, B.neckBot + 30, B.nx1, B.neckBot);
    c.lineTo(B.nx1, top); c.closePath();
  }
  function cylGrad(c, x0, x1, rgb, al) {
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, 'rgba(' + rgb + ',' + al * 1.3 + ')'); g.addColorStop(0.22, 'rgba(' + rgb + ',' + al * 0.55 + ')');
    g.addColorStop(0.5, 'rgba(' + rgb + ',' + al * 0.7 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',' + al * 1.35 + ')');
    return g;
  }
  const SODA = '250,214,140';
  /* o.inner(c)：液體裡的氣泡（已裁在瓶內、液面以下）；o.foam(c)：瓶頸泡沫（裁在瓶內） */
  function bottle(c, o) {
    const B = BT, a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineJoin = 'round'; c.lineCap = 'round';
    ChemGlass.shadow(c, B.cx, B.bot + 2, B.w * 1.35, 0.9);
    /* 玻璃（後壁） */
    c.fillStyle = cylGrad(c, B.x0, B.x1, '170,215,235', 0.16); bottlePath(c); c.fill();
    /* 汽水 */
    c.save(); bottlePath(c); c.clip();
    c.fillStyle = cylGrad(c, B.x0, B.x1, SODA, 0.36); c.fillRect(B.x0 - 4, B.surf, B.w + 8, B.bot - B.surf + 4);
    const lg = c.createLinearGradient(0, B.surf, 0, B.bot);
    lg.addColorStop(0, 'rgba(255,240,200,0.08)'); lg.addColorStop(1, 'rgba(190,140,60,0.12)');
    c.fillStyle = lg; c.fillRect(B.x0 - 4, B.surf, B.w + 8, B.bot - B.surf + 4);
    c.restore();
    /* 液面（瓶頸內的小橢圓） */
    c.fillStyle = 'rgba(' + SODA + ',0.55)'; c.beginPath(); c.ellipse(B.cx, B.surf, B.nw / 2 - 2, 4, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,245,220,0.8)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(B.cx, B.surf, B.nw / 2 - 2, 4, 0, 0, Math.PI); c.stroke();
    if (o.inner) { c.save(); bottlePath(c); c.clip(); c.beginPath(); c.rect(B.x0 - 10, B.surf + 3, B.w + 20, B.bot - B.surf); c.clip(); o.inner(c); c.restore(); }
    if (o.foam) { c.save(); bottlePath(c); c.clip(); o.foam(c); c.restore(); }
    /* 標籤帶 */
    const ly0 = 360, lh = 46;
    c.save(); bottlePath(c); c.clip();
    const lab = c.createLinearGradient(B.x0, 0, B.x1, 0);
    lab.addColorStop(0, '#a8502a'); lab.addColorStop(0.3, '#ff8040'); lab.addColorStop(0.7, '#f07a3c'); lab.addColorStop(1, '#93441f');
    c.globalAlpha *= 0.92; c.fillStyle = lab; c.fillRect(B.x0, ly0, B.w, lh);
    c.restore();
    /* 前壁：輪廓、底部弧、亮光 */
    c.strokeStyle = GLASS_EDGE; c.lineWidth = 2.6; bottlePath(c); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.55)'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(B.cx, B.bot - 9, B.w / 2 - 8, 7, 0, 0.1, Math.PI - 0.1); c.stroke();
    const hl = c.createLinearGradient(0, B.shoulder, 0, B.bot);
    hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.2, 'rgba(255,255,255,0.40)'); hl.addColorStop(1, 'rgba(255,255,255,0.08)');
    c.fillStyle = hl; c.fillRect(B.x0 + 12, B.shoulder + 4, 6, B.bot - B.shoulder - 22);
    c.fillStyle = 'rgba(255,255,255,0.30)'; c.fillRect(B.nx0 + 6, B.mouth + 16, 4, B.neckBot - B.mouth - 10);
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(B.x1 - 18, B.shoulder + 12, 3, B.bot - B.shoulder - 40);
    /* 瓶唇（厚玻璃環） */
    c.fillStyle = 'rgba(200,232,245,0.35)'; W5.rr(c, B.nx0 - 5, B.mouth, B.nw + 10, B.lipH, 4); c.fill();
    c.strokeStyle = GLASS_EDGE; c.lineWidth = 2.2; c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.8)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(B.cx, B.mouth, B.nw / 2 + 5, 4, 0, 0, TAU); c.stroke();
    c.restore();
    /* 標籤字 */
    T(c, a, L('汽水', 'SODA'), B.cx, ly0 + lh / 2, WHITE, 22, 'center', false, B.w - 16);
  }
  /* 皇冠瓶蓋（ox, oy＝蓋子中心；rot 旋轉） */
  function crownCap(c, ox, oy, rot, a) {
    if (a <= 0.02) return;
    const w = BT.nw + 14, h = 14;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(ox, oy); c.rotate(rot);
    const g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
    g.addColorStop(0, '#b84a1e'); g.addColorStop(0.4, '#ffb070'); g.addColorStop(0.6, '#ff8040'); g.addColorStop(1, '#a8401a');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(-w / 2 + 4, -h / 2); c.lineTo(w / 2 - 4, -h / 2); c.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + 4);
    const teeth = 7;
    for (let i = 0; i <= teeth; i++) { const xx = w / 2 - i * w / teeth; c.lineTo(xx, h / 2 + (i % 2 ? 0 : 3)); }
    c.lineTo(-w / 2, -h / 2 + 4); c.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + 4, -h / 2); c.closePath(); c.fill();
    c.strokeStyle = '#5a2410'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-w / 2 + 6, -h / 2 + 2, w - 12, 3);
    c.restore();
  }

  /* ── 第 2 步：瓶內氣泡（出生時間表，預先算好） ── */
  const BUB2 = (function () { const out = []; for (let i = 0; i < 260; i++) out.push(1.15 + i * 0.042 + hash(i * 3.1 + 7) * 0.03); return out; })();
  function bottleBubbles(c, u) {
    for (let i = 0; i < BUB2.length; i++) {
      const t0 = BUB2[i]; if (t0 > u) break;
      const age = u - t0, h1 = hash(i * 1.37 + 5), h2 = hash(i * 2.11 + 9), h3 = hash(i * 0.73 + 1);
      /* 從瓶底或瓶壁冒出；在瓶身 x 範圍內，往上升（瓶頸外的部分會被瓶形裁掉） */
      const nearNeck = h1 < 0.35;
      const x0 = nearNeck ? BT.cx + (h2 - 0.5) * (BT.nw - 14) : BT.x0 + 12 + h2 * (BT.w - 24);
      const y0 = BT.bot - 8 - h3 * 70;
      const v = 95 + 80 * h3, y = y0 - (v * age + 45 * age * age);
      if (y < BT.surf - 6) continue;
      const r = 1.8 + 2.6 * clamp01(age / 0.9) + h1 * 1.2;
      bubble(c, x0 + Math.sin(age * 8 + i) * 2, y, r, 0.95);
    }
  }
  /* 泡沫：從液面往上長到瓶口外，堆成圓頂，再沿瓶頸外側流下一點 */
  const FOAM = (function () { const out = []; for (let i = 0; i < 90; i++) out.push({ h1: hash(i * 4.7 + 1), h2: hash(i * 2.3 + 8), h3: hash(i * 1.9 + 3) }); return out; })();
  const foamTop = u => {
    const up = lerp(BT.surf + 4, BT.mouth - 34, E(u, 1.4, 3.6));
    return lerp(up, BT.mouth + 18, E(u, 8.5, 11.5));
  };
  function foamBlob(c, x, y, r, a) {
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(255,250,236,0.80)'; c.strokeStyle = 'rgba(214,190,140,0.7)'; c.lineWidth = 1;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.restore();
  }
  /* 瓶頸內的泡沫（裁在瓶內） */
  function foamInside(c, u) {
    if (u < 1.4) return;
    const top = foamTop(u);
    FOAM.forEach((f, i) => {
      const y = lerp(BT.mouth + BT.lipH, BT.surf + 6, f.h1);
      if (y < top) return;
      const x = BT.cx + (f.h2 - 0.5) * (BT.nw - 6) + Math.sin(u * 3 + i) * 1.2;
      foamBlob(c, x, y, 4 + f.h3 * 4, 0.9);
    });
  }
  /* 瓶口外的泡沫（不裁，圓頂＋流下） */
  function foamOutside(c, u) {
    if (u < 1.4) return;
    const top = foamTop(u);
    if (top < BT.mouth + 4) {
      const domeH = BT.mouth - top;
      FOAM.forEach((f, i) => {
        if (i > 55) return;
        const yy = BT.mouth + 4 - f.h1 * domeH;
        const half = (BT.nw / 2 + 9) * Math.sqrt(Math.max(0, 1 - Math.pow((BT.mouth - yy) / Math.max(8, domeH + 6), 2)));
        const x = BT.cx + (f.h2 - 0.5) * 2 * half + Math.sin(u * 2.5 + i) * 1.2;
        foamBlob(c, x, yy, 4 + f.h3 * 4.5, 0.92);
      });
    }
    /* 沿瓶頸外側流下的泡沫（右側 3 道） */
    for (let k = 0; k < 3; k++) {
      const t0 = 3.0 + k * 0.8, age = u - t0; if (age < 0) continue;
      const len = Math.min(70 + k * 18, age * 26), fade = 1 - E(u, 9.5, 11.5);
      for (let j = 0; j < 6; j++) {
        const yy = BT.mouth + 8 + len * (j / 5);
        const xx = BT.nx1 + 4 + (k === 1 ? 2 : 0) + (yy > BT.neckBot ? (yy - BT.neckBot) * 0.9 : 0);
        foamBlob(c, xx + (k - 1) * 2, yy, 3.6 - j * 0.3 + k * 0.4, 0.85 * fade);
      }
    }
  }

  /* ══════════════ 放大鏡 1～2：汽水裡的分子 ══════════════ */
  const LA = { x: 745, y: 268, r: 150 };
  const MOL = (function () {
    const W = [], C = [];
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        const x = i * 46 + (j % 2 ? 23 : 0) + (hash(i * 7 + j * 13) - 0.5) * 10, y = j * 38 + (hash(i * 3 + j * 17 + 1) - 0.5) * 8;
        if (Math.hypot(x, y) > 128) continue;
        const m = { x, y, h: hash(i * 11.3 + j * 5.7 + 2) };
        if (mod(i + 2 * j, 3) === 0) C.push(m); else W.push(m);
      }
    }
    /* 二氧化碳分組：最靠近 A 的 4 個、再最靠近 B 的 4 個聚成氣泡；其餘還溶著 */
    const CA = { x: -50, y: 40 }, CB = { x: 52, y: -10 };
    const SLOT = [[-20, -18, 0.5], [20, -18, -0.5], [-20, 18, -0.5], [20, 18, 0.5]];
    const left = C.slice();
    const take = (ctr, grp) => {
      left.sort((a, b) => Math.hypot(a.x - ctr.x, a.y - ctr.y) - Math.hypot(b.x - ctr.x, b.y - ctr.y));
      left.splice(0, 4).forEach((m, k) => { m.grp = grp; m.slot = SLOT[k]; m.k = k; });
    };
    take(CA, 0); take(CB, 1);
    left.forEach(m => { m.grp = -1; });
    return { W, C, CTR: [CA, CB] };
  })();
  const jig = (m, t, amp) => ({ x: m.x + Math.sin(t * 1.3 + m.h * 10) * amp, y: m.y + Math.cos(t * 1.1 + m.h * 7) * amp });
  const BRISE = [5.2, 5.8];
  /* 第 2 步兩顆大氣泡的位置與半徑（放大鏡座標） */
  function bigBubble(k, u) {
    const ctr = MOL.CTR[k], R = 50 * E(u, 3.0, 4.6), tr = u - BRISE[k];
    const dy = tr > 0 ? -(50 * tr + 75 * tr * tr) : 0;
    return { x: ctr.x + (tr > 0 ? Math.sin(tr * 3) * 4 : 0), y: ctr.y + dy, R };
  }
  /* 第 2 步之後：一串串小氣泡（3 條，從放大鏡下方湧上） */
  const STREAM = [[-92, 0], [8, 0.25], [96, 0.12]];
  function streamBubbles(u) {
    const out = [];
    if (u < 5.6) return out;
    STREAM.forEach(([sx, off], k) => {
      for (let m = 0; m < 60; m++) {
        const b0 = 5.6 + off + m * 0.42; if (b0 > u) break;
        const age = u - b0, y = 175 - (110 * age + 20 * age * age);
        if (y < -175) continue;
        out.push({ x: sx + Math.sin(age * 4 + m + k) * 5, y, r: 13 + hash(m * 3 + k) * 3, ang: hash(m * 5 + k * 2) * TAU + age });
      }
    });
    return out;
  }
  function soda(c, n, u, t) {
    const cx = LA.x, cy = LA.y;
    const bg = c.createRadialGradient(cx - 40, cy - 50, 10, cx, cy, LA.r);
    bg.addColorStop(0, '#3a3424'); bg.addColorStop(1, '#1f2a22');
    c.fillStyle = bg; c.fillRect(cx - LA.r, cy - LA.r, LA.r * 2, LA.r * 2);
    /* 會推開水分子的氣泡 */
    const pushers = [];
    if (n === 2) {
      [0, 1].forEach(k => { const b = bigBubble(k, u); if (b.R > 1) pushers.push({ x: b.x, y: b.y, R: b.R }); });
      streamBubbles(u).forEach(b => pushers.push({ x: b.x, y: b.y, R: b.r }));
    }
    MOL.W.forEach(m => {
      let p = jig(m, t, 3);
      pushers.forEach(b => {
        const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1, need = b.R + 13;
        if (d < need) { p = { x: b.x + dx / d * need, y: b.y + dy / d * need }; }
      });
      water(c, cx + p.x, cy + p.y, m.h * TAU + t * 0.5 * (m.h < 0.5 ? -1 : 1), 1);
    });
    /* 二氧化碳 */
    const glow1 = n === 1 ? Math.sin(Math.PI * seg(u, 3.4, 6.4)) : 0;
    MOL.C.forEach(m => {
      const p0 = jig(m, t, 3), ang0 = m.h * TAU + Math.sin(t * 0.6 + m.h * 5) * 0.5;
      if (n === 2 && m.grp >= 0) {
        const b = bigBubble(m.grp, u), g0 = 2.4 + m.k * 0.15, w = E(u, g0, g0 + 1.6);
        const sx = b.x + m.slot[0] + Math.sin(t * 2 + m.h * 9) * 2, sy = b.y + m.slot[1] + Math.cos(t * 2.3 + m.h * 4) * 2;
        co2(c, cx + lerp(p0.x, sx, w), cy + lerp(p0.y, sy, w), 6.3, lerp(ang0, m.slot[2], w), 1, 0);
      } else co2(c, cx + p0.x, cy + p0.y, 6.3, ang0, 1, glow1);
    });
    if (n === 2) {
      [0, 1].forEach(k => { const b = bigBubble(k, u); bubble(c, cx + b.x, cy + b.y, b.R, 1); });
      streamBubbles(u).forEach(b => { bubble(c, cx + b.x, cy + b.y, b.r, 1); co2(c, cx + b.x, cy + b.y, 3.5, b.ang, 1, 0); });
    }
  }
  function legendSoda(c, a) {
    if (a <= 0.02) return;
    co2(c, 620, 450, 7, 0, a, 0);
    T(c, a, L('二氧化碳', 'CO₂'), 646, 450, WHITE, 22, 'left', false, 120);
    water(c, 790, 450, -Math.PI / 2, a);
    T(c, a, L('水分子', 'Water'), 808, 450, TEAL, 22, 'left', false, 100);
  }

  /* ══════════════ 第 3 步：冰涼 vs 溫熱 ══════════════ */
  const CUP3 = [
    { x: 235, hot: 0, rate: 4, drop: 0.18, col: TEAL, tag: ['冰涼：約 5°C', 'Cold: ~5°C'], res: ['冒泡少，氣留得住', 'Few bubbles, stays fizzy'], frac: 0.1 },
    { x: 625, hot: 1, rate: 45, drop: 0.72, col: CORAL, tag: ['溫熱：約 30°C', 'Warm: ~30°C'], res: ['冒泡又多又快，很快沒氣', 'Lots of bubbles, goes flat fast'], frac: 0.6 }
  ];
  const CW = 180, CH = 200, CY = 400, CRY = CW * 0.13, CBOT = CY - CRY, CTOP = CBOT - CH, CLEV = 0.62;
  const CSURF = CBOT - 4 - (CH - 14) * CLEV;
  const left3 = (cp, u) => 1 - cp.drop * E(u, 1.2, 9.6);      /* 量條：溶著的二氧化碳（示意） */
  CUP3.forEach(cp => {
    const out = []; let acc = 0, u = 0.8;
    while (u < 11 && out.length < 600) {
      const rate = cp.rate * (cp.hot ? lerp(1, 0.45, E(u, 2, 10)) : 1);
      acc += rate * 0.01; u += 0.01;
      while (acc >= 1) { acc -= 1; out.push(u); }
    }
    cp.B = out;
  });
  function cupBubbles(c, cp, u, a) {
    const v0 = cp.hot ? 80 : 55;
    for (let i = 0; i < cp.B.length; i++) {
      const t0 = cp.B[i]; if (t0 > u) break;
      const age = u - t0, h1 = hash(i * 1.37 + cp.x), h2 = hash(i * 2.11 + 9 + cp.x), h3 = hash(i * 0.73 + 1);
      const x0 = cp.x + (h1 - 0.5) * (CW - 40), y0 = CBOT - 6 - h2 * 30;
      const v = v0 + 50 * h3, y = y0 - (v * age + 30 * age * age);
      const r = (cp.hot ? 2.4 : 1.8) + (cp.hot ? 3.4 : 2.6) * clamp01(age / 1.0) + h3 * 1.2, x = x0 + Math.sin(age * 7 + i) * 2.2;
      if (y > CSURF + r) bubble(c, x, y, r, a * 0.95);
      else {
        const tHit = (-v + Math.sqrt(v * v + 120 * Math.max(0, y0 - CSURF))) / 60, after = age - tHit;
        if (after < 0 || after > 0.7) continue;
        c.save(); c.globalAlpha *= a * (1 - after / 0.7) * 0.8; c.strokeStyle = 'rgba(245,252,255,0.9)'; c.lineWidth = 1.3;
        c.beginPath(); c.ellipse(x, CSURF, 3 + 12 * after, 1.5 + 3 * after, 0, 0, TAU); c.stroke(); c.restore();
      }
    }
  }
  function ice(c, x, y, s, rot, a) {
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(rot);
    c.fillStyle = 'rgba(225,248,255,0.55)'; W5.rr(c, -s / 2, -s / 2, s, s, 5); c.fill();
    c.strokeStyle = 'rgba(245,252,255,0.95)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; W5.rr(c, -s / 2 + 3, -s / 2 + 3, s * 0.35, s * 0.22, 3); c.fill();
    c.restore();
  }
  function meter3(c, cp, u, a) {
    if (a <= 0.02) return;
    const x = cp.x + 165, y0 = 200, y1 = 376, w = 26, f = left3(cp, u);
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(11,26,21,0.88)'; W5.rr(c, x - w / 2, y0, w, y1 - y0, 10); c.fill();
    const fh = (y1 - y0 - 6) * f;
    const g = c.createLinearGradient(0, y1, 0, y1 - fh); g.addColorStop(0, '#2a8fb5'); g.addColorStop(1, TEAL);
    c.fillStyle = g; W5.rr(c, x - w / 2 + 3, y1 - 3 - fh, w - 6, fh, 7); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.4)'; W5.rr(c, x - w / 2, y0, w, y1 - y0, 10); c.stroke();
    c.restore();
    T(c, a, L('溶著的 CO₂', 'CO₂ left'), x, 172, TEAL, 22, 'center', false, 150);
    T(c, a, L('多', 'more'), x + 22, y0 + 12, DIM, 22, 'left', false, 70);
    T(c, a, L('少', 'less'), x + 22, y1 - 12, DIM, 22, 'left', false, 70);
  }
  function scene3(c, u) {
    const a = E(u, 0, 0.8);
    CUP3.forEach(cp => {
      if (cp.hot) {
        /* 溫熱：杯底淡淡暖光（示意） */
        C3.withA(c, a, () => {
          const g = c.createRadialGradient(cp.x, CY - 4, 4, cp.x, CY - 4, CW * 0.8);
          g.addColorStop(0, 'rgba(255,128,64,0.35)'); g.addColorStop(1, 'rgba(255,128,64,0)');
          c.fillStyle = g; c.beginPath(); c.ellipse(cp.x, CY - 4, CW * 0.8, CW * 0.22, 0, 0, TAU); c.fill();
        });
      }
      C3.thermo(c, cp.x - 52, CTOP - 44, 208, { a, frac: cp.frac, col: RED });
      ChemGlass.beaker(c, {
        x: cp.x, y: CY, w: CW, h: CH, level: CLEV, col: SODA, colA: 0.5, a, ticks: false, spout: false,
        inner: cc => {
          cupBubbles(cc, cp, u, a);
          if (!cp.hot) [[-38, 0.2], [8, -0.3], [48, 0.5]].forEach(([dx, rot], k) => ice(cc, cp.x + dx, CSURF - 2 + Math.sin(u * 1.6 + k * 2) * 2, 26, rot + Math.sin(u + k) * 0.05, a));
        }
      });
      P(c, a, L(cp.tag[0], cp.tag[1]), cp.x, 430, cp.col, 24, 'center', false, 300);
      meter3(c, cp, u, E(u, 1.0, 1.6));
      T(c, E(u, 6.4, 7.0), L(cp.res[0], cp.res[1]), cp.x + 40, 467, cp.hot ? CORAL : TEAL, 22, 'center', false, 360);
    });
    T(c, E(u, 0.4, 1.0), L('同一種汽水，放在不同溫度（溫度為示意）', 'Same soda at two temperatures (temps are a sketch)'), 480, 104, WHITE, 22, 'center', false, 860);
  }

  /* ══════════════ 第 4～5 步：海水、潛水員、微血管 ══════════════ */
  const SEA = { x0: 20, x1: 530, y0: 84, y1: 480, surf: 122 };
  const DEEP = 400, TOPY = 148;
  const GS = { x: 450, y: 190, r: 48 };
  const LV = { x: 745, y: 285, r: 160 };
  /* 潛水員位置：第 4 步從 300 下潛到 400；第 5 步 0.6～2.8 秒急速上浮到水面 */
  function diverAt(n, u) {
    if (n === 4) {
      const k = E(u, 0.3, 2.6);
      return { x: 250, y: lerp(300, DEEP, k) + Math.sin(u * 0.9) * 3 * k, ang: 0.38 * (1 - E(u, 2.2, 3.2)) * (u < 3.2 ? 1 : 0) };
    }
    const k = E(u, 0.6, 2.8);
    return { x: 250, y: lerp(DEEP, TOPY, k) + (k >= 1 ? Math.sin(u * 1.4) * 2 : 0), ang: -0.78 * Math.sin(Math.PI * seg(u, 0.4, 3.1)) };
  }
  const depthFrac = y => clamp01((y - TOPY) / (DEEP - TOPY));
  function seaPanel(c) {
    const S = SEA;
    c.save();
    W5.rr(c, S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0, 16); c.clip();
    const sky = c.createLinearGradient(0, S.y0, 0, S.surf);
    sky.addColorStop(0, '#1e4a4a'); sky.addColorStop(1, '#2f6a6a');
    c.fillStyle = sky; c.fillRect(S.x0, S.y0, S.x1 - S.x0, S.surf - S.y0);
    const sea = c.createLinearGradient(0, S.surf, 0, S.y1);
    sea.addColorStop(0, '#2b7f98'); sea.addColorStop(0.45, '#17546c'); sea.addColorStop(1, '#0b2a3a');
    c.fillStyle = sea; c.fillRect(S.x0, S.surf, S.x1 - S.x0, S.y1 - S.surf);
    /* 光線 */
    c.globalAlpha = 0.07; c.fillStyle = '#e6fbff';
    for (let i = 0; i < 4; i++) { const x = 120 + i * 110; c.beginPath(); c.moveTo(x, S.surf); c.lineTo(x + 34, S.surf); c.lineTo(x + 90, S.y1); c.lineTo(x + 20, S.y1); c.closePath(); c.fill(); }
    c.globalAlpha = 1;
    c.restore();
    /* 水面波紋 */
    c.save(); c.strokeStyle = 'rgba(214,246,255,0.85)'; c.lineWidth = 2.4; c.beginPath();
    for (let x = S.x0; x <= S.x1; x += 6) { const y = S.surf + Math.sin(x * 0.06) * 2; x === S.x0 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.stroke(); c.restore();
    C3.panel(c, S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0, { bg: 'rgba(0,0,0,0)', col: 'rgba(246,243,234,0.3)' });
  }
  function depthRuler(c, dy, a) {
    const x = 50, y0 = SEA.surf, y1 = 466;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.strokeStyle = 'rgba(246,243,234,0.75)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
    c.lineWidth = 1.6;
    for (let i = 0; i <= 10; i++) { const y = lerp(y0, y1, i / 10); c.beginPath(); c.moveTo(x - (i % 5 ? 5 : 9), y); c.lineTo(x + (i % 5 ? 5 : 9), y); c.stroke(); }
    /* 潛水員所在深度：黃色三角 */
    c.fillStyle = YEL; c.beginPath(); c.moveTo(x + 6, dy); c.lineTo(x + 20, dy - 8); c.lineTo(x + 20, dy + 8); c.closePath(); c.fill();
    c.strokeStyle = '#0b1a15'; c.lineWidth = 1.5; c.stroke();
    c.restore();
    T(c, a, L('水面', 'Surface'), x + 14, y0 - 19, WHITE, 22, 'left', false, 110);
    T(c, a, L('深水', 'Deep'), x + 14, y1 - 6, WHITE, 22, 'left', false, 110);
  }
  /* 潛水員側面剪影（面向右；不畫手：手臂貼在身體側面，只是一條較深的帶子） */
  function diver(c, D, t, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(D.x, D.y); c.rotate(D.ang);
    c.lineCap = 'round'; c.lineJoin = 'round';
    const SUIT = '#2f4f5f', SUIT2 = '#46707f', kick = Math.sin(t * 5) * 0.14;
    /* 雙腿＋蛙鞋 */
    [[-4, kick], [7, -kick]].forEach(([oy, k], i) => {
      c.save(); c.translate(-38, oy); c.rotate(k);
      c.strokeStyle = '#0b1a15'; c.lineWidth = 19; c.beginPath(); c.moveTo(0, 0); c.lineTo(-54, 0); c.stroke();
      c.strokeStyle = i ? SUIT2 : SUIT; c.lineWidth = 15; c.beginPath(); c.moveTo(0, 0); c.lineTo(-54, 0); c.stroke();
      c.fillStyle = i ? '#ff8040' : '#d9692e';
      c.beginPath(); c.moveTo(-50, -7); c.lineTo(-96, -16); c.quadraticCurveTo(-102, 0, -96, 15); c.lineTo(-50, 7); c.closePath(); c.fill();
      c.strokeStyle = '#5a2410'; c.lineWidth = 1.5; c.stroke();
      c.restore();
    });
    /* 氣瓶（背上） */
    const tg = c.createLinearGradient(0, -36, 0, -14); tg.addColorStop(0, '#fff0a8'); tg.addColorStop(0.5, '#ffe066'); tg.addColorStop(1, '#b8962e');
    c.fillStyle = tg; W5.rr(c, -36, -36, 72, 21, 10); c.fill(); c.strokeStyle = '#5c4d10'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#9aa7ad'; W5.rr(c, 34, -31, 10, 11, 3); c.fill();
    /* 軀幹（膠囊） */
    const bg = c.createLinearGradient(0, -18, 0, 18); bg.addColorStop(0, SUIT2); bg.addColorStop(1, '#1d3640');
    c.fillStyle = bg; W5.rr(c, -46, -17, 96, 34, 17); c.fill(); c.strokeStyle = '#0f1e19'; c.lineWidth = 1.8; c.stroke();
    c.strokeStyle = TEAL; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-36, -9); c.lineTo(36, -9); c.stroke();
    /* 手臂貼身（不畫手） */
    c.strokeStyle = '#1a2f38'; c.lineWidth = 11; c.beginPath(); c.moveTo(34, 4); c.lineTo(-12, 7); c.stroke();
    /* 頭（頭套）＋面罩 */
    c.fillStyle = SUIT; c.beginPath(); c.arc(60, -3, 17, 0, TAU); c.fill(); c.strokeStyle = '#0f1e19'; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = '#1c2d28'; W5.rr(c, 64, -15, 18, 15, 5); c.fill();
    const mg = c.createLinearGradient(66, -13, 80, -2); mg.addColorStop(0, '#d8f6ff'); mg.addColorStop(1, '#4dd2ff');
    c.fillStyle = mg; W5.rr(c, 67, -12, 12, 9, 3); c.fill();
    /* 調節器＋管子 */
    c.strokeStyle = '#3d4a50'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(40, -26); c.quadraticCurveTo(70, -34, 74, 6); c.stroke();
    c.fillStyle = '#56656c'; W5.rr(c, 70, 3, 11, 9, 3); c.fill();
    c.restore();
  }
  const regAt = D => ({ x: D.x + Math.cos(D.ang) * 78 - Math.sin(D.ang) * 8, y: D.y + Math.sin(D.ang) * 78 + Math.cos(D.ang) * 8 });
  /* 潛水員吐出的氣泡（出生時位置跟著潛水員走；到水面消失） */
  function exhale(c, n, u, a) {
    if (a <= 0.02) return;
    const base = n === 4 ? 0 : 12;
    c.save(); c.beginPath(); c.rect(SEA.x0, SEA.surf + 2, SEA.x1 - SEA.x0, SEA.y1 - SEA.surf - 2); c.clip();
    for (let m = 0; m < 30; m++) {
      const tb = m * 0.75; if (tb > u) break;
      for (let q = 0; q < 3; q++) {
        const b0 = tb + q * 0.09, age = u - b0; if (age < 0) continue;
        const src = regAt(diverAt(n, b0));
        const y = src.y - (55 * age + 22 * age * age);
        if (y < SEA.surf) continue;
        const r = 2.5 + q * 1.2 + Math.min(3, age * 1.2);
        bubble(c, src.x + 6 + Math.sin(age * 5 + m + q + base) * 4, y, r, a * 0.95);
      }
    }
    c.restore();
  }

  /* ── 微血管（放大鏡座標；橫向，血從左流到右） ── */
  const LUM = 60, WALL = 16, RR = 22, VFL = 46;
  const SPAN = 450;
  const U5 = u => { const a = 4.6, b = 6.4; if (u < a) return u; const s = seg(u, a, b); return a + (b - a) * (s - s * s / 2); };
  const flowU = (n, u) => n === 4 ? u : 12 + U5(u);
  const UG = 12 + 3.4;                     /* 氣泡開始長大的時刻（流動時間） */
  const BX = 40;                           /* 堵住的大氣泡中心（放大鏡座標） */
  const bigR = u => 62 * E(u, 3.4, 5.0);
  const smallB = u => ({ x: -110, y: -40, r: 16 * E(u, 3.6, 5.0) });
  /* 紅血球：3 顆、間距 150；相位選成「氣泡開始長時，有一顆在上游 x=-130」，它剛好在氣泡長滿後抵達、停在氣泡前面 */
  const RBCS = (function () {
    const base = mod(-130 + SPAN / 2 - VFL * UG, SPAN);
    return [0, 1, 2].map(i => ({ ph: base + i * 150, oy: [-4, 7, 2][i], tl: [0.08, -0.1, 0.05][i] }));
  })();
  /* N₂：16 個；0～9 進大氣泡、10 進小氣泡、其餘 5 個還溶著 */
  const N2S = (function () {
    const out = [];
    const SL = [[-46, -22], [-16, -27], [14, -27], [44, -22], [-52, 6], [-20, 2], [12, 2], [46, 6], [-26, 30], [22, 30]];
    for (let j = 0; j < 16; j++) {
      const side = j % 2 ? 1 : -1;
      out.push({ ph: mod(j * 97 + hash(j * 3.3) * 60, SPAN), oy: side * (34 + hash(j * 5.1 + 2) * 16), h: hash(j * 7.7 + 1),
        tgt: j < 10 ? { k: 'big', x: SL[j][0], y: SL[j][1] } : j === 10 ? { k: 'small', x: 0, y: 0 } : null, g0: 3.2 + (j % 11) * 0.12 });
    }
    return out;
  })();
  /* 沿血流的位置；第 5 步氣泡長出來後，被擋在氣泡前（上游）或被推到氣泡後（下游） */
  function flowX(ph, rr, n, u) {
    const Pn = ph + VFL * flowU(n, u), free = -SPAN / 2 + mod(Pn, SPAN);
    if (n !== 5 || u < 3.4) return free;
    const R = bigR(u) * 1.25;
    const Pg = ph + VFL * UG, xg = -SPAN / 2 + mod(Pg, SPAN);
    let d = BX - xg;                       /* > 0：在氣泡上游 */
    if (d < 45) d -= SPAN;                  /* 原本就壓在氣泡位置的，當成下游、往前推 */
    const Bnext = Pg + (d > 0 ? d : d + SPAN), Bprev = Bnext - SPAN;
    const Pd = Math.max(Bprev + R + rr, Math.min(Pn, Bnext - R - rr));
    return -SPAN / 2 + mod(Pd, SPAN);
  }
  function rbc(c, x, y, r, ang) {
    c.save(); c.translate(x, y); c.rotate(ang);
    const g = c.createRadialGradient(-r * 0.12, -r * 0.16, 0, 0, 0, r);
    g.addColorStop(0, '#f3a794'); g.addColorStop(0.32, '#e38273'); g.addColorStop(0.64, '#dd3f43'); g.addColorStop(0.83, '#ff7770'); g.addColorStop(1, '#68232d');
    c.fillStyle = g; c.strokeStyle = '#f39180'; c.lineWidth = 1;
    c.beginPath(); c.ellipse(0, 0, r, r * 0.69, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-r * 0.05, -r * 0.05, r * 0.4, r * 0.25, 0, 0.2, 2.7); c.strokeStyle = 'rgba(255,213,186,0.6)'; c.lineWidth = 1.2; c.stroke();
    c.restore();
  }
  function capillary(c, n, u, t) {
    const cx = LV.x, cy = LV.y, R = LV.r;
    /* 組織 */
    const tg = c.createRadialGradient(cx - 40, cy - 60, 10, cx, cy, R);
    tg.addColorStop(0, '#5e3d42'); tg.addColorStop(1, '#3a262b');
    c.fillStyle = tg; c.fillRect(cx - R, cy - R, R * 2, R * 2);
    c.strokeStyle = 'rgba(233,170,159,0.18)'; c.lineWidth = 2;
    for (let i = 0; i < 6; i++) { const x = cx - 140 + i * 58 + (i % 2) * 16; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(x, cy + s * 122, 26, 16, 0.2 * s, 0, TAU); c.stroke(); }); }
    /* 管壁（上、下） */
    [-1, 1].forEach(s => {
      const y0 = s < 0 ? cy - LUM - WALL : cy + LUM, wg = c.createLinearGradient(0, y0, 0, y0 + WALL);
      if (s < 0) { wg.addColorStop(0, '#965954'); wg.addColorStop(0.5, '#e7b39a'); wg.addColorStop(1, '#d88c86'); }
      else { wg.addColorStop(0, '#d88c86'); wg.addColorStop(0.5, '#e7b39a'); wg.addColorStop(1, '#965954'); }
      c.fillStyle = wg; c.fillRect(cx - R, y0, R * 2, WALL);
      c.fillStyle = '#8b454e';
      for (let i = 0; i < 5; i++) { const x = cx - 150 + i * 72 + (s > 0 ? 34 : 0); c.beginPath(); c.ellipse(x, y0 + WALL / 2, 13, 4.5, 0, 0, TAU); c.fill(); }
    });
    /* 血漿（淡黃） */
    const pg = c.createLinearGradient(0, cy - LUM, 0, cy + LUM);
    pg.addColorStop(0, '#b9ac79'); pg.addColorStop(0.28, '#efe5b9'); pg.addColorStop(0.48, '#fff5cf'); pg.addColorStop(0.7, '#f0e4b1'); pg.addColorStop(1, '#c4b783');
    c.fillStyle = pg; c.fillRect(cx - R, cy - LUM, R * 2, LUM * 2);
    c.strokeStyle = 'rgba(120,70,60,0.5)'; c.lineWidth = 1.5;
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(cx - R, cy + s * LUM); c.lineTo(cx + R, cy + s * LUM); c.stroke(); });
    /* 紅血球 */
    c.save(); c.beginPath(); c.rect(cx - R, cy - LUM, R * 2, LUM * 2); c.clip();
    RBCS.forEach((b, i) => {
      const x = flowX(b.ph, RR, n, u);
      rbc(c, cx + x, cy + b.oy, RR, b.tl + Math.sin(t * 1.4 + i) * 0.04);
    });
    /* 氣泡（第 5 步） */
    if (n === 5) {
      const sb = smallB(u); bubble(c, cx + sb.x, cy + sb.y, sb.r, 1);
      const r = bigR(u); if (r > 0.5) bubble(c, cx + BX, cy, Math.min(r, LUM - 1), 1, r * 1.25);
    }
    /* N₂ */
    N2S.forEach((m, j) => {
      const vis = n === 4 ? E(u, 1.4 + j * 0.3, 1.9 + j * 0.3) : 1;
      if (vis <= 0.02) return;
      const ang = m.h * TAU + t * (m.h < 0.5 ? 0.7 : -0.6), jy = Math.sin(t * 1.7 + m.h * 9) * 3;
      let x = flowX(m.ph, 12, n, u), y = m.oy + jy;
      if (n === 5 && m.tgt) {
        const w = E(u, m.g0, m.g0 + 1.4);
        if (w > 0) {
          const sx = flowX(m.ph, 12, 5, m.g0), sy = m.oy;
          let tx, ty;
          if (m.tgt.k === 'big') { const sc = clamp01(bigR(u) / 62); tx = BX + m.tgt.x * Math.max(0.35, sc); ty = m.tgt.y * Math.max(0.35, sc); }
          else { const sb = smallB(u); tx = sb.x; ty = sb.y; }
          x = lerp(sx, tx + Math.sin(t * 2 + j) * 2, w); y = lerp(sy, ty + Math.cos(t * 2.2 + j) * 2, w);
        }
      }
      n2(c, cx + x, cy + y, 6.6, ang, vis);
    });
    c.restore();
    /* 第 4 步：新溶進來的氮氣淡淡發光 */
  }
  function legendVessel(c, a) {
    if (a <= 0.02) return;
    n2(c, 640, 470, 7, 0, a);
    T(c, a, L('氮氣', 'N₂'), 660, 470, WHITE, 22, 'left', false, 100);
    C3.withA(c, a, () => rbc(c, 790, 470, 17, 0));
    T(c, a, L('紅血球', 'Red cell'), 814, 470, '#ff9a8f', 22, 'left', false, 110);
  }

  /* ══════════════ 主畫面 ══════════════ */
  const TITLES = [
    ['開瓶前：高壓溶解', 'Sealed: high pressure'],
    ['開瓶：壓力驟降', 'Opened: pressure drops'],
    ['變熱：氣體跑出', 'Warmer: gas escapes'],
    ['深潛：氮氣溶進血液', 'Deep dive: N₂ dissolves'],
    ['急速上浮：氣泡堵血管', 'Rapid ascent: bubbles block']
  ];

  function drawSoda(c, s) {
    const n = s.n, u = s.u, t = s.t;
    C3.backdrop(c, { bench: 452 });
    const fin = n === 1 ? E(u, 0, 0.8) : 1;
    /* 瓶子 */
    bottle(c, {
      a: fin,
      inner: n === 2 ? cc => bottleBubbles(cc, u) : null,
      foam: n === 2 ? cc => foamInside(cc, u) : null
    });
    if (n === 2) foamOutside(c, u);
    /* 瓶蓋（第 2 步 1.0 秒彈開） */
    const capY = BT.mouth - 4;
    if (n === 1) crownCap(c, BT.cx, capY, 0, fin);
    else {
      const k = seg(u, 1.0, 2.0);
      if (k <= 0) crownCap(c, BT.cx, capY, 0, 1);
      else crownCap(c, BT.cx + 100 * k, capY - 150 * k + 55 * k * k, 3.2 * k, 1 - seg(u, 1.75, 2.0));
      /* 衝擊波＋「啵！」 */
      for (let q = 0; q < 3; q++) {
        const rp = seg(u, 1.0 + q * 0.12, 1.75 + q * 0.12); if (rp <= 0 || rp >= 1) continue;
        c.save(); c.globalAlpha *= (1 - rp) * 0.95; c.strokeStyle = YEL; c.lineWidth = 3.2 - q * 0.6;
        c.beginPath(); c.arc(BT.cx, BT.mouth - 2, 18 + 78 * rp, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.restore();
      }
      const burst = seg(u, 1.0, 1.5);
      if (burst > 0 && burst < 1) {
        c.save(); c.globalAlpha *= 1 - burst; c.strokeStyle = WHITE; c.lineWidth = 2.6; c.lineCap = 'round';
        for (let q = 0; q < 7; q++) { const an = Math.PI * (1.1 + q * 0.13), r0 = 22 + 30 * burst, r1 = r0 + 16; c.beginPath(); c.moveTo(BT.cx + Math.cos(an) * r0, BT.mouth - 2 + Math.sin(an) * r0); c.lineTo(BT.cx + Math.cos(an) * r1, BT.mouth - 2 + Math.sin(an) * r1); c.stroke(); }
        c.restore();
      }
      const pa = E(u, 1.0, 1.15) * (1 - E(u, 3.6, 4.2));
      if (pa > 0.02) {
        const sc = 1 + 0.35 * (1 - E(u, 1.0, 1.4));
        T(c, pa, L('啵！', 'Pop!'), BT.cx + 74, BT.mouth - 44, YEL, Math.round(34 * sc), 'center');
      }
    }
    /* 壓力表 */
    const gf = n === 1 ? 0.97 + Math.sin(t * 9) * 0.008 : lerp(0.97, 0.03, E(u, 1.1, 2.1)) + (u > 2.1 ? Math.sin(t * 7) * 0.006 : 0);
    gauge(c, { x: 410, y: 190, r: 50 }, gf, fin, L('瓶內壓力', 'Pressure inside'));
    /* 放大鏡 */
    const la = n === 1 ? E(u, 1.2, 2.0) : 1;
    C3.loupe(c, LA.x, LA.y, LA.r, la, cc => soda(cc, n, u, t), { from: [BT.cx, 428], handleAng: 0.62 });
    legendSoda(c, n === 1 ? E(u, 2.2, 2.8) : 1);
    /* 放大鏡上方說明 */
    const HY = 96, HW = 400;
    if (n === 1) {
      T(c, E(u, 1.8, 2.3) * (1 - E(u, 3.2, 3.5)), L('放大看：瓶中的汽水', 'Zoom in: the soda'), LA.x, HY, WHITE, 22, 'center', false, HW);
      T(c, E(u, 3.5, 3.9), L('二氧化碳被壓進水分子之間', 'CO₂ is squeezed in between water'), LA.x, HY, YEL, 22, 'center', false, HW);
      T(c, E(u, 5.4, 6.0), L('幾乎看不到氣泡', 'Almost no bubbles'), BT.x1 + 14, 300, WHITE, 22, 'left', false, 150);
      caption(c, E(u, 7.0, 7.6), L('瓶內壓力大，二氧化碳溶解度高', 'High pressure inside: CO₂ is very soluble'), YEL);
    } else {
      T(c, E(u, 2.3, 2.8) * (1 - E(u, 4.9, 5.2)), L('二氧化碳分子聚在一起', 'CO₂ molecules gather'), LA.x, HY, WHITE, 22, 'center', false, HW);
      T(c, E(u, 5.2, 5.6), L('聚成氣泡，一串串往上跑', 'They form bubbles that stream up'), LA.x, HY, YEL, 22, 'center', false, HW);
      T(c, E(u, 4.0, 4.6), L('泡沫', 'Foam'), BT.nx0 - 26, BT.mouth + 22, WHITE, 22, 'right', false, 110);
      T(c, E(u, 4.0, 4.6), L('湧出', 'gushes out'), BT.nx0 - 26, BT.mouth + 50, WHITE, 22, 'right', false, 120);
      caption(c, E(u, 7.6, 8.2), L('壓力變小，溶解度驟降，溶不住的二氧化碳變成氣泡', 'Lower pressure, lower solubility: the extra CO₂ forms bubbles'), YEL);
    }
  }

  function drawDive(c, s) {
    const n = s.n, u = s.u, t = s.t;
    C3.backdrop(c, {});
    const fin = n === 4 ? E(u, 0, 0.8) : 1;
    C3.withA(c, fin, () => seaPanel(c));
    const D = diverAt(n, u);
    depthRuler(c, D.y, fin);
    exhale(c, n, u, fin);
    diver(c, D, t, fin);
    /* 急速上浮的箭頭 */
    if (n === 5) {
      const ka = E(u, 0.6, 1.0) * (1 - E(u, 4.4, 5.0));
      if (ka > 0.02) C3.oneArrow(c, 470, 446, 470, 336, CORAL, { k: E(u, 0.6, 1.6), lw: 7, a: ka });
      T(c, ka, L('急速上浮', 'Fast ascent'), 455, 318, CORAL, 24, 'right', false, 170);
    }
    /* 放大鏡：微血管 */
    const la = n === 4 ? E(u, 0.8, 1.6) : 1;
    const lead = { x: D.x + Math.cos(D.ang) * 10, y: D.y + Math.sin(D.ang) * 10 };
    C3.loupe(c, LV.x, LV.y, LV.r, la, cc => capillary(cc, n, u, t), { from: [lead.x, lead.y], handleAng: 0.62 });
    gauge(c, GS, depthFrac(D.y), fin, L('水壓', 'Pressure'));
    legendVessel(c, n === 4 ? E(u, 1.6, 2.2) : 1);
    /* 放大鏡內的血流標示（下方組織區） */
    const flowA = la * (n === 4 ? 1 : 1 - E(u, 5.6, 6.0));
    T(c, flowA, L('血流 →', 'Blood flow →'), LV.x, LV.y + 112, WHITE, 22, 'center', false, 220);
    if (n === 5) T(c, E(u, 6.0, 6.4), L('血流停住', 'Flow stopped'), LV.x, LV.y + 112, CORAL, 22, 'center', false, 220);
    const HY = 98, HW = 420;
    if (n === 4) {
      T(c, E(u, 1.4, 1.9) * (1 - E(u, 3.8, 4.1)), L('放大看：微血管', 'Zoom in: a capillary'), LV.x, HY, WHITE, 22, 'center', false, HW);
      T(c, E(u, 4.1, 4.5), L('血漿裡溶進越來越多氮氣', 'More and more N₂ dissolves in plasma'), LV.x, HY, YEL, 22, 'center', false, HW);
      caption(c, E(u, 7.2, 7.8), L('深處水壓大，呼吸空氣中的氮氣大量溶進血液', 'Deep water, high pressure: lots of N₂ from the air dissolves in blood'), YEL, 512);
    } else {
      T(c, E(u, 3.2, 3.6), L('水壓驟降：氮氣變成氣泡', 'Pressure drops: N₂ forms bubbles'), LV.x, HY, YEL, 22, 'center', false, HW);
      C3.stamp(c, L('潛水夫病', 'The bends'), LV.x, LV.y - 110, CORAL, seg(u, 6.4, 6.9), 1, 30, 220);
      P(c, E(u, 8.0, 8.6), L('慢慢上浮：氮氣有時間慢慢排出，比較安全', 'Rise slowly: N₂ has time to leave safely'), 480, 512, GREEN, 22, 'center', false, 900);
    }
  }

  function draw(c, s) {
    const n = s.n;
    if (n <= 2) drawSoda(c, s);
    else if (n === 3) { C3.backdrop(c, { bench: 402 }); scene3(c, s.u); caption(c, E(s.u, 7.8, 8.4), L('溫度越高，氣體溶解度越低', 'Higher temperature, lower gas solubility'), YEL, 514); }
    else drawDive(c, s);
    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('gas', { canvas: 'cvs-gas', steps: STEPS, draw });
})();
