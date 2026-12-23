/* kinematics_5 ｜ k5air 空氣幫了誰的倒忙（4 步）：1 空氣中放手　2 紙揉成團再放　3 把空氣抽掉　4 同時落地
   都從 2 m 高、由靜止放開。空氣中（阻力與速率平方成正比，vt＝終端速率）：
     v＝vt·tanh(gt／vt)，落下距離 d＝(vt²／g)·ln cosh(gt／vt)；真空中 v＝gt，d＝½gt²（g＝9.8 m/s²）。
   高度一律用物體的「最低點」對齊，所以同時放手、同時落地可以直接比。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K4) return;
  const { L, T, P, C, A, fin, seg, line } = K4, { ease, lerp, hash, clamp01, mix, rr } = W5, TAU = Math.PI * 2;
  const G = 9.8, HT = 2, AIR = '#8fd3e8';
  const drag = (vt, t) => ({ d: vt * vt / G * Math.log(Math.cosh(G * t / vt)), v: vt * Math.tanh(G * t / vt) });
  const tEnd = vt => vt / G * Math.acosh(Math.exp(HT * G / vt / vt));
  const at = (vt, t) => { const te = tEnd(vt), o = drag(vt, Math.min(Math.max(0, t), te)); o.te = te; o.done = t >= te; o.t = Math.min(Math.max(0, t), te); return o; };

  /* ── 物體：都以最低點 (x,y) 定位 ── */
  function iron(c, x, y, r) {
    const g = c.createRadialGradient(x - r * 0.38, y - r * 1.45, r * 0.06, x, y - r, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.18, '#cfd8de'); g.addColorStop(0.6, '#7d8b96'); g.addColorStop(1, '#333f49');
    c.fillStyle = g; c.beginPath(); c.arc(x, y - r, r, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(190,214,226,0.55)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - r, r - 2.5, 0.5, 2.0); c.stroke();
  }
  /* 羽毛：中心 (x,y)，ang 傾斜，k 大小（k＝1 時長約 112 px） */
  function feather(c, x, y, ang, k) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, k);
    const sp = q => [-56 + 112 * q, 6 * Math.sin(q * Math.PI) * -1 + 3];             /* 羽軸 */
    const wd = q => (q < 0.2 ? 0 : 15 * Math.pow(Math.sin(Math.PI * Math.pow((q - 0.2) / 0.8, 0.72)), 0.75));
    [1, -1].forEach(sd => {
      const g = c.createLinearGradient(-34, 0, 56, 0);
      g.addColorStop(0, sd > 0 ? '#cfdde2' : '#f4f8f8'); g.addColorStop(0.7, sd > 0 ? '#e2ecee' : '#ffffff'); g.addColorStop(1, '#b7cbd4');
      c.beginPath(); for (let i = 0; i <= 30; i++) { const q = 0.2 + 0.8 * i / 30, p = sp(q); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
      for (let i = 30; i >= 0; i--) { const q = 0.2 + 0.8 * i / 30, p = sp(q), n = (i % 9 === 4 && i > 5) ? 0.72 : 1; c.lineTo(p[0] + 5, p[1] + sd * wd(q) * n * (sd > 0 ? 0.85 : 1)); }
      c.closePath(); c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(92,122,136,0.55)'; c.lineWidth = 0.8;
      for (let i = 1; i < 26; i++) { const q = 0.2 + 0.77 * i / 26, p = sp(q), w = wd(Math.min(1, q + 0.05)) * (sd > 0 ? 0.85 : 1); c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + 4, p[1] + sd * w * 0.5, p[0] + 9, p[1] + sd * w * 0.94); c.stroke(); }
    });
    for (let i = 0; i < 7; i++) { const a = 1.2 + hash(i) * 3.4, p = sp(0.2); c.strokeStyle = 'rgba(240,246,246,0.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + 4, p[1] + Math.sin(a) * 7, p[0] - 2 + Math.cos(a) * 5, p[1] + Math.sin(a) * 11); c.stroke(); }
    c.strokeStyle = '#8b9ca4'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 20; i++) { const p = sp(i / 20); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
    c.restore();
  }
  /* 紙：m＝0 攤平、1 揉成團；center (x,y)；roll 左右傾；hang 被夾住時兩側微微下垂 */
  const PB = Array.from({ length: 24 }, (_, i) => { const a = -Math.PI + TAU * i / 24, r = 20 * (0.86 + 0.24 * hash(i + 3)); return [Math.cos(a) * r, Math.sin(a) * r]; });
  function sheet(roll, hang) {
    const W2 = 62, D = [17, -13], out = [], f = (q, s) => { const x = q * W2; return [x * Math.cos(roll) + s * D[0], x * Math.sin(roll) + s * D[1] + hang * q * q + 3 * Math.sin(q * 2.6) * (1 - Math.min(1, hang / 6))]; };
    const n = 9; for (let i = 0; i < n; i++) out.push(f(-1 + 2 * i / (n - 1), 1)); for (let i = 1; i < 4; i++) out.push(f(1, 1 - i * 0.5)); 
    for (let i = 0; i < n; i++) out.push(f(1 - 2 * i / (n - 1), -1)); for (let i = 1; i < 4; i++) out.push(f(-1, -1 + i * 0.5));
    return out;
  }
  function paper(c, x, y, m, roll, hang) {
    const S = sheet(roll || 0, hang || 0), w = ease(m), pt = S.map((p, i) => { const q = PB[i % 24], j = Math.sin(m * Math.PI) * 7 * (hash(i + 40) - 0.5); return [x + lerp(p[0], q[0], w) + j, y + lerp(p[1], q[1], w) + j]; });
    c.save(); c.beginPath(); pt.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
    const g = c.createLinearGradient(x - 40, y - 20, x + 40, y + 24); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#ece9dd'); g.addColorStop(1, mix('#d9d6c8', '#9aa39c', w));
    c.fillStyle = g; c.fill(); c.strokeStyle = '#9ba79f'; c.lineWidth = 1.4; c.lineJoin = 'round'; c.stroke(); c.clip();
    if (w > 0.02) {                                            /* 皺摺面 */
      c.globalAlpha *= w; const R = lerp(48, 20, w), Rv = lerp(12, 20, w), q = Array.from({ length: 9 }, (_, i) => [x + (hash(i + 11) - 0.5) * 1.5 * R, y + (hash(i + 71) - 0.5) * 1.5 * Rv]);
      for (let i = 0; i < 24; i++) { const a = pt[i], b = pt[(i + 1) % 24]; let k = 0, bd = 1e9; q.forEach((e, j) => { const d = Math.hypot(e[0] - (a[0] + b[0]) / 2, e[1] - (a[1] + b[1]) / 2); if (d < bd) { bd = d; k = j; } });
        c.fillStyle = 'rgba(' + (hash(i) > 0.5 ? '255,255,255,' : '88,100,96,') + (0.12 + 0.3 * hash(i + 9)) + ')'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(q[k][0], q[k][1]); c.closePath(); c.fill(); }
      c.strokeStyle = 'rgba(90,102,98,0.6)'; c.lineWidth = 1.1; for (let i = 0; i < 9; i++) { const a = q[i], b = q[(i * 4 + 1) % 9]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    } 
    c.restore();
  }

  /* ── 器材 ── */
  function clamp(c, x, y0, y1, open) {                         /* 電動夾：從 y0 吊下來，夾口在 y1 */
    const g = c.createLinearGradient(x - 8, 0, x + 8, 0); g.addColorStop(0, '#6d7f8b'); g.addColorStop(0.4, '#c3d0d8'); g.addColorStop(1, '#4b5a65');
    c.fillStyle = g; c.fillRect(x - 4, y0, 8, y1 - 16 - y0); rr(c, x - 14, y1 - 26, 28, 13, 4); c.fill();
    c.save(); c.strokeStyle = '#a9b8c1'; c.lineWidth = 4.5; c.lineCap = 'round'; c.lineJoin = 'round';
    [-1, 1].forEach(sd => { c.save(); c.translate(x + sd * 9, y1 - 14); c.rotate(-sd * open * 0.75); c.beginPath(); c.moveTo(0, 0); c.lineTo(sd * 2, 8); c.lineTo(-sd * 6, 16); c.stroke(); c.restore(); });
    c.restore(); c.fillStyle = open > 0.5 ? '#4cd964' : '#ffb347'; c.beginPath(); c.arc(x, y1 - 19.5, 3, 0, TAU); c.fill();
  }
  function beam(c, x0, x1, y) { const g = c.createLinearGradient(0, y, 0, y + 11); g.addColorStop(0, '#93a5b0'); g.addColorStop(1, '#41515c'); c.fillStyle = g; rr(c, x0, y, x1 - x0, 11, 4); c.fill(); }
  function ruler(c, x, Y) {                                    /* 高度尺：地面 0，向上 2 m */
    const g = c.createLinearGradient(x, 0, x + 18, 0); g.addColorStop(0, '#e9c884'); g.addColorStop(1, '#b98a45');
    c.fillStyle = g; c.fillRect(x, Y(0) - 6, 18, Y(HT) - Y(0) + 6);
    c.strokeStyle = '#4a3413'; for (let i = 0; i <= 20; i++) { const y = Y(i / 10), w = i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 6; c.lineWidth = i % 10 === 0 ? 2.4 : 1.2; c.beginPath(); c.moveTo(x + 18, y); c.lineTo(x + 18 - w, y); c.stroke(); }
    [0, 1, 2].forEach(h => T(c, 1, h + ' m', x - 8, Y(HT - h) - (h ? 0 : 8), C.x, 22, 'right'));
  }
  function shadow(c, x, y, w, h) { c.fillStyle = 'rgba(4,14,11,' + (0.5 - 0.35 * h) + ')'; c.beginPath(); c.ellipse(x, y + 4, w * (1 + 0.3 * h), 4.5, 0, 0, TAU); c.fill(); }
  function haze(c, x0, y0, x1, y1, n, u, a) {                  /* 室內的空氣：緩緩飄動的小粒子 */
    for (let i = 0; i < n; i++) {
      const px = x0 + (x1 - x0) * ((hash(i) + 0.012 * u * (hash(i + 9) - 0.5) * 4 + 4) % 1), py = y0 + (y1 - y0) * ((hash(i + 200) + 0.012 * u * (hash(i + 77) - 0.5) * 4 + 4) % 1);
      c.fillStyle = 'rgba(143,211,232,' + a * (0.5 + 0.5 * hash(i + 5)) + ')'; c.beginPath(); c.arc(px, py, 2.3, 0, TAU); c.fill();
    }
  }
  const vArrow = (c, x, y, v, yMax) => { const l = Math.min(v * 13, (yMax || 999) - y); if (l > 7) W5.arrow(c, x, y, x, y + l, C.v, 5, Math.min(15, l * 0.8)); };

  /* ── 1、2 房間裡（空氣中） ── */
  const FY = 444, PM = 160, Y = d => FY - (HT - d) * PM, SLOW = 3.2;
  function room(c, u) {
    const g = c.createLinearGradient(0, 40, 0, FY); g.addColorStop(0, 'rgba(120,190,205,0.05)'); g.addColorStop(1, 'rgba(120,190,205,0.13)'); c.fillStyle = g; c.fillRect(0, 52, 610, FY - 52);
    haze(c, 0, 60, 610, FY - 8, 110, u, 0.34);
    K4.table(c, FY, FY + 32, 0, 610); beam(c, 130, 596, 46); ruler(c, 78, Y);
    T(c, 1, L('慢動作（慢 3.2 倍）', 'Slow motion (3.2× slower)'), 20, 26, C.white, 22, 'left');
  }
  function flow(c, x, y0, y1, w, u, a, k) {                    /* 迎面而來的氣流 */
    A(c, a, () => { for (let i = 0; i < 7; i++) { const px = x - w + 2 * w * (i + 0.5) / 7, q = (u * k + hash(i)) % 1, y = y1 - (y1 - y0) * q; A(c, 0.75 * Math.sin(q * Math.PI), () => line(c, [[px, y], [px, y - 20]], AIR, 2.4)); } });
  }
  const sway = (t, te, f) => { const e = ease(t / 0.35) * (1 - ease((t - te + 0.12) / 0.12)); return { x: Math.sin(t * f) * e, r: Math.cos(t * f) * e }; };

  function step1(c, s) {
    const u = s.u, T0 = 1.1, t = (u - T0) / SLOW, op = ease((u - T0 + 0.06) / 0.25), b = at(48, t), f = at(1.15, t), w = sway(f.t, f.te, 5.2);
    room(c, u);
    const bx = 235, fx = 450 + 42 * w.x, by = Y(b.d), fy = Y(f.d);
    clamp(c, bx, 56, Y(0) - 40, op); clamp(c, 450, 56, Y(0) - 14, op);
    shadow(c, bx, FY, 20, 1 - b.d / HT); shadow(c, fx, FY, 40, 1 - f.d / HT);
    if (!f.done) flow(c, fx, fy - 30, fy + 48, 44, u, clamp01(f.v / 1.15) * 0.9, 1.1);
    iron(c, bx, by, 21); feather(c, fx, fy - 14, -0.1 + 0.42 * w.r, 1);
    if (!b.done) vArrow(c, bx + 40, by - 100, b.v); if (!f.done) vArrow(c, fx + 74, fy - 14, f.v * 1.6);
    T(c, 1, L('鐵球', 'Iron ball'), bx, FY + 19, C.white, 22); T(c, 1, L('羽毛', 'Feather'), 450, FY + 19, C.white, 22);
    /* 右側：羽毛受力放大鏡 */
    c.fillStyle = 'rgba(23,51,42,0.92)'; rr(c, 632, 22, 308, 284, 16); c.fill(); c.strokeStyle = 'rgba(143,211,232,0.5)'; c.lineWidth = 2; c.stroke();
    T(c, 1, f.done ? L('羽毛落地前受到的力', 'Forces just before landing') : L('羽毛受到的力', 'Forces on the feather'), 786, 48, C.white, 22);
    const k = f.done ? 1 : Math.pow(f.v / 1.15, 2), gx = 710, gy = 172;
    if (!f.done) flow(c, gx, 84, 262, 52, u + 0.3, k, 1.1);
    feather(c, gx, gy, -0.1 + (f.done ? 0 : 0.2 * w.r), 1);
    W5.arrow(c, gx, gy + 14, gx, gy + 14 + 74, C.white, 6, 16); T(c, 1, L('重力', 'gravity'), gx + 26, 246, C.white, 22, 'left');
    if (k > 0.06) { W5.arrow(c, gx, gy - 14, gx, gy - 14 - 74 * k, AIR, 6, Math.min(16, 60 * k)); T(c, clamp01(k * 2 - 0.4), L('空氣阻力', 'air drag'), gx + 26, 108, AIR, 22, 'left'); }
    /* 讀數 */
    P(c, 1, 't ＝ ' + f.t.toFixed(2) + ' s', 786, 336, C.white, 24);
    T(c, 1, L('鐵球', 'Iron ball'), 640, 382, C.white, 24, 'left'); T(c, 1, b.done ? b.te.toFixed(2) + L(' s 落地', ' s: landed') : b.v.toFixed(1) + ' m/s', 936, 382, b.done ? C.key : C.v, 24, 'right');
    T(c, 1, L('羽毛', 'Feather'), 640, 424, C.white, 24, 'left'); T(c, 1, f.done ? f.te.toFixed(2) + L(' s 落地', ' s: landed') : f.v.toFixed(1) + ' m/s', 936, 424, f.done ? C.key : C.v, 24, 'right');
    T(c, f.done ? 0 : fin(u, T0 + 0.62 * SLOW, 0.4), L('速度幾乎不再增加', 'speed stops rising'), 936, 460, C.v, 22, 'right');
    K4.cap(c, fin(u, T0 + f.te * SLOW + 0.2, 0.5), L('有空氣時：鐵球先落地，羽毛被空氣阻力拖慢', 'In air the iron ball lands first; drag slows the feather'), C.key, 510);
  }

  function step2(c, s) {
    const u = s.u, T0 = 3.6, t = (u - T0) / SLOW, op = ease((u - T0 + 0.06) / 0.25), m = seg(u, 0.9, 2.6), a = at(1.5, t), b = at(7, t), w = sway(a.t, a.te, 6.4);
    room(c, u);
    const ax = 235 + 34 * w.x, bx = 450, hang = 9 * (1 - ease(t / 0.15));
    clamp(c, 235, 56, Y(0) - 14, op); clamp(c, 450, 56, Y(0) - lerp(14, 40, ease(m)), op);
    shadow(c, ax, FY, 58, 1 - a.d / HT); shadow(c, bx, FY, lerp(58, 20, ease(m)), 1 - b.d / HT);
    if (!a.done) flow(c, ax, Y(a.d) - 34, Y(a.d) + 46, 58, u, clamp01(a.v / 1.5) * 0.9, 1.1);
    paper(c, ax, Y(a.d) - 18, 0, 0.26 * w.r, hang); paper(c, bx, Y(b.d) - lerp(18, 20, ease(m)), m, 0, 9);
    if (!a.done) vArrow(c, ax + 92, Y(a.d) - 14, a.v * 1.6); if (!b.done) vArrow(c, bx + 40, Y(b.d) - 95, b.v);
    T(c, 1, L('攤平的紙', 'Flat sheet'), 235, FY + 19, C.white, 22); T(c, 1, m > 0.5 ? L('紙團', 'Paper ball') : L('攤平的紙', 'Flat sheet'), 450, FY + 19, C.white, 22);
    /* 右側：天平＝質量相同；俯看受風面積 */
    T(c, 1, L('兩張一樣的紙，質量相同', 'Same paper, same mass'), 786, 44, C.white, 24);
    const cx = 786, cy = 118; c.save(); c.lineCap = 'round';
    line(c, [[cx, cy], [cx, cy + 92]], '#8fa3ad', 7); c.fillStyle = '#5d6f7a'; rr(c, cx - 46, cy + 88, 92, 12, 5); c.fill(); line(c, [[cx - 92, cy], [cx + 92, cy]], '#d7b46a', 6); W5.ball(c, cx, cy, 7, '#d7b46a');
    [-92, 92].forEach(d => { line(c, [[cx + d, cy], [cx + d - 44, cy + 58]], '#a9b8c1', 1.6); line(c, [[cx + d, cy], [cx + d + 44, cy + 58]], '#a9b8c1', 1.6); c.fillStyle = '#b98f45'; c.beginPath(); c.ellipse(cx + d, cy + 58, 50, 7, 0, 0, Math.PI); c.fill(); c.fillStyle = '#e4c27a'; c.beginPath(); c.ellipse(cx + d, cy + 58, 50, 5, 0, 0, TAU); c.fill(); }); c.restore();
    c.save(); c.translate(cx - 92, cy + 46); c.scale(0.62, 0.62); paper(c, 0, 0, 0, 0, 0); c.restore(); c.save(); c.translate(cx + 92, cy + 50 - 7 * ease(m)); c.scale(0.62, 0.62); paper(c, 0, 0, m, 0, 0); c.restore();
    T(c, 1, L('受風面積', 'Area facing the air'), 786, 250, AIR, 24);
    const q = ease(m); c.fillStyle = 'rgba(143,211,232,0.35)'; c.strokeStyle = AIR; c.lineWidth = 2.5; rr(c, 694 - 58, 274, 116, 82, 2); c.fill(); c.stroke();
    rr(c, 878 - lerp(58, 19, q), 315 - lerp(41, 19, q), lerp(116, 38, q), lerp(82, 38, q), lerp(2, 19, q)); c.fill(); c.stroke();
    P(c, 1, 't ＝ ' + a.t.toFixed(2) + ' s', 786, 392, C.white, 24);
    T(c, a.done ? 1 : 0, a.te.toFixed(2) + L(' s 落地', ' s'), 694, 438, C.key, 24); T(c, b.done ? 1 : 0, b.te.toFixed(2) + L(' s 落地', ' s'), 878, 438, C.key, 24);
    K4.cap(c, fin(u, T0 + a.te * SLOW + 0.2, 0.5), L('質量沒變，受風面積變小，紙團就先落地', 'Same mass, smaller area: the paper ball lands first'), C.key, 510);
  }

  /* ── 3、4 真空管 ── */
  const TX0 = 132, TX1 = 448, TT = 62, TB = 446, PM2 = 153, Y2 = d => TB - (HT - d) * PM2, NP = 96, S2 = 7;
  const PORT = [440, 428], HOSE = [[440, 428], [500, 428], [540, 428], [584, 410], [628, 410]];
  const refl = (a, lo, hi) => { const w = hi - lo, q = (((a - lo) % (2 * w)) + 2 * w) % (2 * w); return lo + (q < w ? q : 2 * w - q); };
  const leave = i => 1.3 + 5.4 * Math.pow((i + 0.5) / NP, 1.15);
  function tubeBack(c) {
    const g = c.createLinearGradient(TX0, 0, TX1, 0); g.addColorStop(0, 'rgba(170,220,235,0.20)'); g.addColorStop(0.12, 'rgba(170,220,235,0.05)'); g.addColorStop(0.85, 'rgba(170,220,235,0.04)'); g.addColorStop(1, 'rgba(170,220,235,0.18)');
    c.fillStyle = g; c.fillRect(TX0, TT, TX1 - TX0, TB - TT);
    c.fillStyle = '#3b4a55'; c.beginPath(); c.ellipse(290, TB, 158, 9, 0, 0, TAU); c.fill();
  }
  function tubeFront(c) {
    line(c, [[TX0, TT], [TX0, TB]], 'rgba(205,236,245,0.8)', 3); line(c, [[TX1, TT], [TX1, TB]], 'rgba(205,236,245,0.8)', 3);
    c.fillStyle = 'rgba(255,255,255,0.20)'; rr(c, TX0 + 12, TT + 22, 9, TB - TT - 60, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,0.10)'; rr(c, TX1 - 24, TT + 22, 5, TB - TT - 80, 2); c.fill();
    const cap = (y, h) => { const g = c.createLinearGradient(TX0, 0, TX1, 0); g.addColorStop(0, '#46555f'); g.addColorStop(0.25, '#a9bac4'); g.addColorStop(1, '#3a4852'); c.fillStyle = g; rr(c, TX0 - 12, y, TX1 - TX0 + 24, h, 6); c.fill(); };
    cap(TT - 18, 20); cap(TB + 6, 24);
  }
  function pump(c, press, run, u) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    [['#27323a', 20], ['rgba(150,190,205,0.55)', 13], ['rgba(20,34,38,0.75)', 9]].forEach(q => { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.beginPath(); c.moveTo(TX1 + 2, 428); c.lineTo(500, 428); c.bezierCurveTo(560, 428, 560, 410, 632, 410); c.stroke(); }); c.restore();
    const j = run ? Math.sin(u * 46) * 0.8 : 0; c.save(); c.translate(0, j);
    let g = c.createLinearGradient(0, 372, 0, 456); g.addColorStop(0, '#e79a52'); g.addColorStop(0.5, '#c06a26'); g.addColorStop(1, '#74390f'); c.fillStyle = g; rr(c, 628, 376, 96, 78, 10); c.fill();
    g = c.createLinearGradient(0, 382, 0, 452); g.addColorStop(0, '#7f93a1'); g.addColorStop(0.35, '#5a6d7b'); g.addColorStop(1, '#2c3943'); c.fillStyle = g; rr(c, 724, 384, 118, 66, 12); c.fill();
    c.strokeStyle = 'rgba(20,30,36,0.6)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(742 + i * 12, 392); c.lineTo(742 + i * 12, 442); c.stroke(); }
    c.fillStyle = '#8a4a1c'; rr(c, 690, 352, 18, 28, 4); c.fill(); c.restore();
    c.fillStyle = '#2a363f'; rr(c, 618, 452, 236, 14, 4); c.fill();
    c.fillStyle = run ? '#4cd964' : '#5b6b63'; c.beginPath(); c.arc(646, 392, 5, 0, TAU); c.fill();
    /* 氣壓表 */
    const x = 540, y = 336, r = 46; line(c, [[x, y + r], [x, 414]], '#8fa3ad', 8);
    c.fillStyle = '#c9d4da'; c.beginPath(); c.arc(x, y, r + 5, 0, TAU); c.fill(); c.fillStyle = '#f3f0e4'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    const an = v => Math.PI * 0.75 + Math.PI * 1.5 * v; for (let i = 0; i <= 10; i++) { const a = an(i / 10), q = i % 5 ? 7 : 12; line(c, [[x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4)], [x + Math.cos(a) * (r - 4 - q), y + Math.sin(a) * (r - 4 - q)]], '#33424c', i % 5 ? 1.6 : 2.6); }
    const a = an(press); line(c, [[x - Math.cos(a) * 8, y - Math.sin(a) * 8], [x + Math.cos(a) * (r - 13), y + Math.sin(a) * (r - 13)]], '#d2442f', 3.5); c.fillStyle = '#33424c'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill();
  }
  function gas(c, u) {
    let left = 0;
    for (let i = 0; i < NP; i++) {
      const te = leave(i), tt = Math.min(u, te), px = refl(150 + 280 * hash(i) + (hash(i + 31) - 0.5) * 190 * tt, TX0 + 10, TX1 - 10), py = refl(80 + 350 * hash(i + 60) + (hash(i + 91) - 0.5) * 190 * tt, TT + 10, TB - 12);
      let x = px, y = py, a = 0.95; const q = u - te;
      if (q <= 0) left++;
      else if (q < 0.7) { const e = Math.pow(q / 0.7, 1.7); x = lerp(px, PORT[0], e); y = lerp(py, PORT[1], Math.pow(q / 0.7, 1.2)); }
      else if (q < 1.3) { const e = (q - 0.7) / 0.6 * 4, k = Math.min(3, Math.floor(e)); x = lerp(HOSE[k][0], HOSE[k + 1][0], e - k); y = lerp(HOSE[k][1], HOSE[k + 1][1], e - k); }
      else if (q < 1.6) continue;
      else if (q < 2.7) { const e = (q - 1.6) / 1.1; x = 699 + (hash(i + 8) - 0.35) * 90 * e; y = 350 - 58 * e; a = 0.95 * (1 - e); }
      else continue;
      A(c, a, () => { c.fillStyle = AIR; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(x - 1.2, y - 1.3, 1.3, 0, TAU); c.fill(); });
    }
    return left / NP;
  }
  const BX = 212, FX = 352;
  function tubeScene(c, d, op) { clamp(c, BX, TT, Y2(0) - 40, op); clamp(c, FX, TT, Y2(0) - 14, op); iron(c, BX, Y2(d), 21); feather(c, FX, Y2(d) - 16, -0.1, 1); }
  function step3(c, s) {
    const u = s.u; ruler(c, 86, Y2); tubeBack(c); tubeScene(c, 0, 0);
    let n = 0; for (let i = 0; i < NP; i++) if (u < leave(i)) n++;
    pump(c, n / NP, u > 1 && u < 8, u); gas(c, u); tubeFront(c);
    T(c, 1, L('藍點＝空氣粒子', 'Blue dots = air particles'), 500, 60, AIR, 24, 'left');
    T(c, 1, L('抽氣機把管內的空氣抽走', 'The pump draws the air out'), 500, 100, C.white, 24, 'left');
    P(c, 1, L('管內空氣剩 ', 'Air left: ') + (n / NP < 0.02 ? L('幾乎 0', 'almost 0') : Math.round(n / NP * 100) + '%'), 500, 154, n ? C.white : C.key, 26, 'left');
    T(c, 1, L('氣壓表', 'Pressure'), 540, 260, C.white, 22); T(c, 1, L('抽氣機', 'Vacuum pump'), 790, 486, C.white, 22);
    K4.cap(c, fin(u, 7.9, 0.5), L('接近真空：不再有空氣阻力', 'Near vacuum: no more air drag'), C.key, 511);
  }
  function step4(c, s) {
    const u = s.u, T0 = 1.1, te = Math.sqrt(2 * HT / G), t = Math.max(0, Math.min(te, (u - T0) / S2)), d = 0.5 * G * t * t, op = ease((u - T0 + 0.06) / 0.25);
    ruler(c, 86, Y2); tubeBack(c);
    clamp(c, BX, TT, Y2(0) - 40, op); clamp(c, FX, TT, Y2(0) - 14, op);
    for (let i = 0; i <= 6; i++) if (t > i * 0.1 + 0.012) { const y = Y2(0.5 * G * i * i * 0.01); A(c, 0.34, () => { iron(c, BX, y, 21); feather(c, FX, y - 16, -0.1, 1); }); if (i > 1) line(c, [[BX + 26, y], [FX - 56, y]], 'rgba(255,224,102,0.55)', 2, [5, 6]); }
    shadow(c, BX, TB - 4, 20, 1 - d / HT); shadow(c, FX, TB - 4, 42, 1 - d / HT);
    iron(c, BX, Y2(d), 21); feather(c, FX, Y2(d) - 16, -0.1, 1); if (t > 0 && t < te) line(c, [[BX + 26, Y2(d)], [FX - 56, Y2(d)]], C.key, 3);
    if (t < te) { vArrow(c, BX - 38, Y2(d) - 22, G * t); vArrow(c, FX + 72, Y2(d) - 22, G * t); }
    pump(c, 0, false, u); tubeFront(c);
    T(c, 1, L('慢動作（慢 7 倍）　殘影每 0.1 s 一張', 'Slow motion (7×), image every 0.1 s'), 500, 44, C.white, 22, 'left');
    P(c, 1, 't ＝ ' + t.toFixed(2) + ' s', 500, 92, C.white, 24, 'left');
    [[L('鐵球', 'Iron ball'), 146], [L('羽毛', 'Feather'), 186]].forEach(r => { T(c, 1, r[0], 500, r[1], C.white, 24, 'left'); T(c, 1, 'v ＝ ' + (G * t).toFixed(1) + ' m/s', 640, r[1], C.v, 24, 'left'); });
    T(c, fin(u, T0 + 1.2, 0.5), L('加速度都是 9.8 m/s²', 'Both accelerate at 9.8 m/s²'), 500, 232, C.a, 24, 'left');
    P(c, fin(u, T0 + te * S2, 0.35), L('同時落地！', 'They land together!'), 772, 310, C.key, 28);
    K4.cap(c, fin(u, T0 + te * S2 + 0.7, 0.5), L('只受重力時，落下快慢和質量無關', 'With gravity alone, falling does not depend on mass'), C.key, 511);
  }
  W5.register('k5air', { canvas: 'cvs-k5air', steps: [9, 10, 9.5, 9], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
