/* ==================================================================
   optics_basic_1_reflect_1215_v1.js ｜ 光學一 分頁 3「光碰到鏡子，會往哪裡跑？」
   5 步：1 鏡子把光彈開　2 法線與角度　3 入射角＝反射角　4 光路可逆　5 鏡面反射與漫反射
   依賴：W5（work_5_kit）→ M3（mechanics_3_common：L、T、P、fin、withA）→ AnimBar（anim_progress_bar）→ 本檔
   註冊：W5.register('ob1_reflect', { canvas:'cvs-ob1_reflect', ... })；步驟鈕 btn-ob1_reflect-1～5
   ------------------------------------------------------------------
   側視圖：平面鏡水平放在下方（反光面朝上，背面畫斜線＝不反光的一側），法線 n 垂直鏡面朝上。
   物理（精確，不目測）：
     入射方向 d（單位向量，從雷射射向入射點）；反射方向 r＝d − 2(d·n)n（每一條反射光都用這個公式算）。
     入射角＝(−d) 與 n 的夾角、反射角＝r 與 n 的夾角，都用 acos(內積) 從向量算出來（不是寫死的數字）。
     第 3 步只設定雷射的瞄準方向（一個變數 TH），畫面上的兩個角度值、右側紀錄表都由上面的向量算出。
     第 5 步粗糙表面＝一排傾角不同的小斜面（傾角 PHI），每個小斜面的法線 n＝(sinφ, −cosφ)，
       平行光的反射方向同樣用 r＝d − 2(d·n)n 算；光滑鏡面的法線全部相同 → 反射光仍平行。
   顏色語意（全程固定）：入射光＝黃 #ffe066、反射光＝珊瑚 #ff8040、法線＝白色虛線、
     入射角（弧與數值）＝青 #4dd2ff、反射角（弧與數值）＝綠 #33cc99、說明＝淡灰。
     （影子動畫的青／珊瑚＝本影／半影，只在那支動畫有效；本檔的青／珊瑚是上面的意思。）
   不畫人、不畫手：雷射用一支筆形圖示（沒有手）。
   檢查用：window.OB1Reflect 匯出 reflect、angDeg 與第 5 步的幾何。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));
  const win = (u, a, b, f) => { f = f || 0.4; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };

  /* ── 時間 ── */
  const STEPS = [9, 10, 15, 11, 12];
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));
  const STARTS = OFF.slice(0, -1), TOTAL = OFF[OFF.length - 1];

  /* ── 顏色語意 ── */
  const C_IN = COL.yellow, C_OUT = COL.coral, C_NRM = COL.white, C_AI = COL.teal, C_AR = COL.green, C_DIM = COL.dim;

  /* ── 版面 ── */
  const TOP_Y = 56, BOT_Y = 508;
  const MY = 390;                                 /* 鏡面（反光面）的 y */
  const SPD = 320;                                /* 光線前緣速度 px/s（只是動畫速度） */

  /* ═══════════ 向量 ═══════════ */
  const V = (x, y) => ({ x, y });
  const add = (a, b) => V(a.x + b.x, a.y + b.y), sub = (a, b) => V(a.x - b.x, a.y - b.y), mul = (a, k) => V(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y, cross = (a, b) => a.x * b.y - a.y * b.x;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const reflect = (d, n) => sub(d, mul(n, 2 * dot(d, n)));                      /* r＝d − 2(d·n)n */
  const angDeg = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b))))) / DEG;
  const N_UP = V(0, -1);                                                         /* 平面鏡的法線（朝上） */
  const aim = th => V(Math.sin(th * DEG), Math.cos(th * DEG));                   /* 雷射瞄準方向：偏離法線 th 度、往右下射 */
  /* 一次反射的完整幾何：入射點 O、入射方向 d、法線 n；雷射在 O 往回 Rin、反射光畫 Rout 長 */
  function geo(O, d, n, Rin, Rout) {
    const r = reflect(d, n);
    return { O, d, n, r, S: sub(O, mul(d, Rin)), E: add(O, mul(r, Rout)), ai: angDeg(mul(d, -1), n), ar: angDeg(r, n) };
  }

  /* ═══════════ 物件 ═══════════ */
  /* 平面鏡：上緣亮線＝反光面，下方薄玻璃＋鍍層，背面斜線＝不反光 */
  function mirror(c, x0, x1, y, a) {
    M3.withA(c, a, () => {
      c.save();
      c.fillStyle = 'rgba(160,205,215,0.30)'; c.fillRect(x0, y, x1 - x0, 9);
      c.fillStyle = '#5d7068'; c.fillRect(x0, y + 9, x1 - x0, 4);
      c.beginPath(); c.rect(x0, y + 13, x1 - x0, 16); c.clip();
      c.strokeStyle = C_DIM; c.lineWidth = 2; c.beginPath();
      for (let x = x0 + 4; x <= x1 + 16; x += 13) { c.moveTo(x, y + 13); c.lineTo(x - 14, y + 29); }
      c.stroke(); c.restore();
      c.save(); c.strokeStyle = '#eaf6f8'; c.lineWidth = 4; c.lineCap = 'round';
      c.shadowColor = 'rgba(234,246,248,0.6)'; c.shadowBlur = 8;
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore();
    });
  }
  /* 雷射筆（尖端在 tip、朝 dir 射出；不畫手） */
  function laser(c, tip, dir, on, a) {
    if (a <= 0.02) return;
    const ang = Math.atan2(dir.y, dir.x);
    c.save(); c.globalAlpha *= a; c.translate(tip.x, tip.y); c.rotate(ang);
    const g = c.createLinearGradient(0, -10, 0, 10);
    g.addColorStop(0, '#c9d6d0'); g.addColorStop(0.45, '#8ea39a'); g.addColorStop(1, '#4b5f57');
    W5.rr(c, -62, -10, 52, 20, 7); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = COL.white; c.stroke();
    W5.rr(c, -12, -7, 12, 14, 3); c.fillStyle = '#2c3b35'; c.fill(); c.stroke();
    W5.rr(c, -44, -13, 14, 5, 2); c.fillStyle = on > 0.5 ? C_IN : '#6f8178'; c.fill();
    c.restore();
    if (on > 0.02) W5.glow(c, tip.x, tip.y, 22, C_IN, 0.85 * on * a);
  }
  /* 箭頭三角（在 p、朝 u） */
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  /* 光束：segs＝[{p0,p1,col,arrow(0..1),fade,lw}]，D＝光線前緣走了多遠（Infinity＝整條） */
  function beam(c, segs, D, a, flashEnd) {
    if (a <= 0.02) return;
    let acc = 0;
    segs.forEach((sg, i) => {
      const v = sub(sg.p1, sg.p0), L0 = len(v), u = mul(v, 1 / L0);
      const show = Math.max(0, Math.min(L0, D - acc));
      if (show > 0.5) {
        const q = add(sg.p0, mul(u, show));
        c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineWidth = sg.lw || 3.5;
        let st = sg.col;
        if (sg.fade) {
          const g = c.createLinearGradient(sg.p0.x, sg.p0.y, sg.p1.x, sg.p1.y);
          g.addColorStop(0, sg.col); g.addColorStop(0.62, sg.col); g.addColorStop(1, W5.rgba(sg.col, 0.06)); st = g;
        }
        c.strokeStyle = st; c.beginPath(); c.moveTo(sg.p0.x, sg.p0.y); c.lineTo(q.x, q.y); c.stroke();
        const at = (sg.arrow == null ? 0.5 : sg.arrow) * L0;
        if (show > at + 12) head(c, add(sg.p0, mul(u, at)), u, sg.col, 10);
        c.restore();
        if (show < L0 - 0.5) {                                      /* 行進中的亮點 */
          W5.glow(c, q.x, q.y, 20, sg.col, 0.9 * a);
          M3.withA(c, a, () => { c.beginPath(); c.arc(q.x, q.y, 3.6, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
        }
      }
      if (i < segs.length - 1 || flashEnd) {                       /* 打到鏡面（或回到光源）閃一下 */
        const e = D - acc - L0;
        if (e > 0 && e < 110) W5.glow(c, sg.p1.x, sg.p1.y, 28, COL.white, 0.75 * (1 - e / 110) * a);
      }
      acc += L0;
    });
  }
  /* 光束建立後，沿路徑持續前進的亮點（純函式：只看 u） */
  function pulses(c, segs, u, a, gap) {
    if (a <= 0.02) return;
    gap = gap || 150;
    const Ls = segs.map(sg => len(sub(sg.p1, sg.p0))), tot = Ls.reduce((p, q) => p + q, 0);
    for (let pos = ((u * 170) % gap + gap) % gap; pos < tot; pos += gap) {
      let acc = 0;
      for (let i = 0; i < segs.length; i++) {
        if (pos < acc + Ls[i]) {
          const sg = segs[i], f = (pos - acc) / Ls[i], p = add(sg.p0, mul(sub(sg.p1, sg.p0), f));
          const fa = sg.fade ? 1 - clamp01((f - 0.6) / 0.4) : 1;
          W5.glow(c, p.x, p.y, 13, sg.col, 0.75 * a * fa);
          M3.withA(c, a * fa, () => { c.beginPath(); c.arc(p.x, p.y, 3, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
          break;
        }
        acc += Ls[i];
      }
    }
  }
  /* 法線（白色虛線，從 O 沿 n 長 h；grow 0..1） */
  function normal(c, O, n, h, a, grow, lw) {
    if (a <= 0.02 || grow <= 0) return;
    const q = add(O, mul(n, h * (grow == null ? 1 : grow)));
    c.save(); c.globalAlpha *= a; c.setLineDash([9, 7]); c.strokeStyle = C_NRM; c.lineWidth = lw || 2.5;
    c.beginPath(); c.moveTo(O.x, O.y); c.lineTo(q.x, q.y); c.stroke(); c.restore();
  }
  /* 角度弧：從 ua 轉到 ub（兩個單位向量），半徑 rad；grow 0..1 */
  function angArc(c, O, ua, ub, rad, col, a, grow, lw) {
    if (a <= 0.02 || grow <= 0) return;
    const a1 = Math.atan2(ua.y, ua.x);
    let dl = Math.atan2(ub.y, ub.x) - a1;
    while (dl > Math.PI) dl -= TAU; while (dl <= -Math.PI) dl += TAU;
    const a2 = a1 + dl * grow;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = W5.rgba(col, 0.16); c.beginPath(); c.moveTo(O.x, O.y); c.arc(O.x, O.y, rad, a1, a2, dl < 0); c.closePath(); c.fill();
    c.strokeStyle = col; c.lineWidth = lw || 3; c.beginPath(); c.arc(O.x, O.y, rad, a1, a2, dl < 0); c.stroke();
    c.restore();
  }
  /* 在 ua、ub 夾出的扇形裡，沿角平分線找最近、四角都離兩條邊 ≥ mg 的位置放一塊 w×h 的字；找不到回傳 null */
  function wedgeSpot(O, ua, ub, w, h, mg, r0, r1) {
    const sab = Math.sign(cross(ua, ub)); if (!sab) return null;
    const m = unit(add(ua, ub));
    for (let r = r0; r <= r1; r += 2) {
      const C = add(O, mul(m, r)); let ok = true;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        const v = sub(V(C.x + sx * w / 2, C.y + sy * h / 2), O);
        if (cross(ua, v) * sab < mg || cross(v, ub) * sab < mg) ok = false;
      }
      if (ok) return C;
    }
    return null;
  }
  /* 扇形裡的角度數值（只放數字；名稱放在別處，用同色對應） */
  function wedgeNum(c, a, O, ua, ub, str, col, r0, r1) {
    if (a <= 0.02) return;
    const w = W5.tw(c, str, 26, true) + 6, C = wedgeSpot(O, ua, ub, w, 30, 9, r0, r1);
    if (C) T(c, a, str, C.x, C.y, col, 26, 'center', true);
  }
  /* 光線旁的名稱：放在光線（p0→p1）的左側或右側，不壓到線 */
  function sideLabel(c, a, str, col, p0, p1, t, side, size) {
    if (a <= 0.02) return;
    size = size || 24;
    const y = lerp(p0.y, p1.y, t), h = size * 0.62, gap = 16;
    const xAt = yy => p0.x + (p1.x - p0.x) * (yy - p0.y) / (p1.y - p0.y);
    if (side === 'left') T(c, a, str, Math.min(xAt(y - h), xAt(y + h)) - gap, y, col, size, 'right');
    else T(c, a, str, Math.max(xAt(y - h), xAt(y + h)) + gap, y, col, size, 'left');
  }
  /* 多色字卡（關鍵名詞上色）：segs＝[[字, 顏色], ...]（與影子動畫同款） */
  function rich(c, a, segs, x, y, border, size, glow) {
    if (a <= 0.02) return null;
    size = size || 24;
    c.save(); c.globalAlpha *= a; c.font = W5.font(size);
    const ws = segs.map(s => c.measureText(s[0]).width), tw = ws.reduce((p, q) => p + q, 0);
    const w = tw + 28, h = size + 16, x0 = x - w / 2;
    if (glow !== false) W5.glow(c, x, y, 200, border, 0.10);
    c.fillStyle = 'rgba(11,26,21,0.90)'; W5.rr(c, x0, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = border; c.stroke();
    c.textAlign = 'left'; c.textBaseline = 'middle';
    let xx = x - tw / 2;
    segs.forEach((s, i) => { c.fillStyle = s[1]; c.fillText(s[0], xx, y); xx += ws[i]; });
    c.restore();
    if (W5.debug) W5.boxes.push({ str: segs.map(s => s[0]).join(''), x0, y0: y - h / 2, x1: x0 + w, y1: y + h / 2, size });
    return { x: x0, y: y - h / 2, w, h };
  }
  const isEn = () => L('zh', 'en') === 'en';
  const top = (c, a, zh, en) => P(c, a, L(zh, en), 480, TOP_Y, COL.white, 24);
  /* 入射＋反射兩段（入射黃、反射珊瑚） */
  const pathOf = (g, fadeOut) => [
    { p0: g.S, p1: g.O, col: C_IN, arrow: 0.5 },
    { p0: g.O, p1: g.E, col: C_OUT, arrow: 0.5, fade: !!fadeOut }
  ];
  const deg = v => Math.round(v) + '°';

  /* ═══════════ 第 1～2、4 步共用版面 ═══════════ */
  const O1 = V(480, MY), R1 = 270, TH1 = 40;
  const G1 = geo(O1, aim(TH1), N_UP, R1, R1);           /* S≈(306,183)、E≈(654,183) */
  const MX0 = 190, MX1 = 770;

  /* ═══════════ 第 1 步：鏡子把光彈開 ═══════════ */
  function step1(c, s) {
    const u = s.u, g = G1, path = pathOf(g, true);
    const D = (u - 1.0) * SPD;
    mirror(c, MX0, MX1, MY, fin(s, 1, 0.1, 0.5));
    beam(c, path, D, 1);
    if (u > 2.9) pulses(c, path, u - 2.9, fin(s, 1, 2.9, 0.5));
    laser(c, g.S, g.d, D > 0 ? 1 : 0, fin(s, 1, 0.3, 0.5));
    T(c, fin(s, 1, 0.4, 0.5), L('雷射', 'Laser'), g.S.x - 24, g.S.y + 26, C_DIM, 22, 'right');
    T(c, fin(s, 1, 0.6, 0.5), L('平面鏡', 'Plane mirror'), MX1 + 14, MY + 8, COL.white, 24, 'left');
    T(c, fin(s, 1, 0.9, 0.5), L('↑ 背面塗了不透光的漆，不反光', '↑ The coated back side does not reflect'), O1.x, MY + 48, C_DIM, 22);
    sideLabel(c, fin(s, 1, 3.0, 0.5), L('入射光', 'Incident ray'), C_IN, g.S, g.O, 0.5, 'left');
    sideLabel(c, fin(s, 1, 3.6, 0.5), L('反射光', 'Reflected ray'), C_OUT, g.O, g.E, 0.5, 'right');
    top(c, fin(s, 1, 0.2, 0.5), '光碰到鏡子，會往哪裡跑？', 'Where does light go when it hits a mirror?');
    rich(c, fin(s, 1, 4.6, 0.6), isEn()
      ? [['The mirror bounces light back: this is ', COL.white], ['reflection', C_OUT]]
      : [['光碰到鏡面會被彈回來，這就是', COL.white], ['光的反射', C_OUT]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 2 步：法線與角度 ═══════════ */
  function step2(c, s) {
    const u = s.u, g = G1, path = pathOf(g, true), O = g.O, back = mul(g.d, -1);
    mirror(c, MX0, MX1, MY, 1);
    normal(c, O, N_UP, 280, 1, ease(seg(u, 0.6, 1.4)));
    beam(c, path, Infinity, 1);
    pulses(c, path, u, 1);
    laser(c, g.S, g.d, 1, 1);
    T(c, 1, L('平面鏡', 'Plane mirror'), MX1 + 14, MY + 8, COL.white, 24, 'left');
    sideLabel(c, 1, L('入射光', 'Incident ray'), C_IN, g.S, g.O, 0.5, 'left');
    sideLabel(c, 1, L('反射光', 'Reflected ray'), C_OUT, g.O, g.E, 0.5, 'right');
    T(c, fin(s, 2, 1.3, 0.5), L('法線（垂直於鏡面）', 'Normal (perpendicular to the mirror)'), O.x, MY - 296, COL.white, 24);
    /* 入射角、反射角：弧＋扇形裡的數值（由向量算） */
    const aI = fin(s, 2, 2.2, 0.3), aR = fin(s, 2, 3.4, 0.3);
    angArc(c, O, N_UP, back, 62, C_AI, aI, ease(seg(u, 2.2, 2.8)));
    angArc(c, O, N_UP, g.r, 62, C_AR, aR, ease(seg(u, 3.4, 4.0)));
    wedgeNum(c, fin(s, 2, 2.7, 0.4), O, N_UP, back, deg(g.ai), C_AI, 86, 230);
    wedgeNum(c, fin(s, 2, 3.9, 0.4), O, N_UP, g.r, deg(g.ar), C_AR, 86, 230);
    /* 名稱放在鏡子下方，用同色對應 */
    P(c, fin(s, 2, 2.6, 0.4), L('入射角：入射光與法線的夾角', 'Angle of incidence: ray to normal'), 24, MY + 52, C_AI, 22, 'left');
    P(c, fin(s, 2, 3.8, 0.4), L('反射角：反射光與法線的夾角', 'Angle of reflection: ray to normal'), 936, MY + 52, C_AR, 22, 'right');
    /* 常見錯誤：量到鏡面 */
    const aW = fin(s, 2, 4.8, 0.4), mL = V(-1, 0);
    if (aW > 0.02) {
      M3.withA(c, aW, () => {
        c.save(); c.setLineDash([4, 5]); c.strokeStyle = C_DIM; c.lineWidth = 2.5;
        const a1 = Math.atan2(back.y, back.x);
        c.beginPath(); c.arc(O.x, O.y, 44, a1, Math.PI, true); c.stroke(); c.restore();
      });
      const wrong = angDeg(back, mL), str = deg(wrong);
      const w = W5.tw(c, str, 24, true) + 6, C = wedgeSpot(O, back, mL, w, 28, 14, 70, 200);
      if (C) {
        T(c, aW, str, C.x, C.y, C_DIM, 24, 'center', true);
        M3.withA(c, aW, () => {
          c.save(); c.strokeStyle = COL.white; c.lineWidth = 3; c.lineCap = 'round';
          c.beginPath(); c.moveTo(C.x - w / 2 - 2, C.y + 12); c.lineTo(C.x + w / 2 + 2, C.y - 12); c.stroke(); c.restore();
        });
        T(c, aW, L('不是和鏡面的夾角', 'Not the angle to the mirror'), C.x - w / 2 - 16, C.y, COL.white, 22, 'right');
      }
    }
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 2, 6.6, 0.4)), '在入射點畫一條法線，量角度', 'Draw the normal at the point where light hits');
    top(c, fin(s, 2, 7.0, 0.5), '入射光、反射光、法線在同一個平面上', 'Incident ray, reflected ray and normal lie in one plane');
    rich(c, fin(s, 2, 5.6, 0.6), isEn()
      ? [['Angles are measured from the ', COL.white], ['normal', COL.white], [', not from the mirror', COL.white]]
      : [['角度是對', COL.white], ['法線', COL.yellow], ['量的，不是對鏡面量', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 3 步：入射角＝反射角 ═══════════ */
  const O3 = V(360, MY), R3 = 230, M3X0 = 110, M3X1 = 610;
  const HOLDS3 = [20, 40, 60, 0];                                   /* 雷射瞄準（偏離法線的角度） */
  const ROW_T = [2.8, 5.6, 8.6, 11.8];                              /* 紀錄表每一列出現的時間 */
  function aim3(u) {
    if (u < 3.6) return 20;
    if (u < 4.8) return lerp(20, 40, ease(seg(u, 3.6, 4.8)));
    if (u < 6.6) return 40;
    if (u < 7.8) return lerp(40, 60, ease(seg(u, 6.6, 7.8)));
    if (u < 9.6) return 60;
    if (u < 11.0) return lerp(60, 0, ease(seg(u, 9.6, 11.0)));
    return 0;
  }
  const PAN = { x0: 650, x1: 940, y0: 92, y1: 384 };
  function step3(c, s) {
    const u = s.u, th = aim3(u), g = geo(O3, aim(th), N_UP, R3, R3), O = g.O, back = mul(g.d, -1);
    const path = pathOf(g, true), D = (u - 0.6) * SPD, k0 = 1 - clamp01(th / 4);
    path[0].arrow = 0.36; path[1].arrow = 0.36; path[1].lw = 3.5 - 1.8 * k0;   /* 0° 時反射光（細珊瑚）疊在入射光（黃）中間，看得出兩條同路 */
    mirror(c, M3X0, M3X1, MY, 1);
    normal(c, O, N_UP, 210, 1, ease(seg(u, 0.2, 0.8)));
    beam(c, path, D, 1);
    if (u > 2.4) pulses(c, path, u - 2.4, fin(s, 3, 2.4, 0.5));
    laser(c, g.S, g.d, D > 0 ? 1 : 0, 1);
    /* 角度弧＋數值（入射角、反射角都由向量算；角度很小時扇形放不下數字就不放） */
    const aA = fin(s, 3, 1.9, 0.4) * clamp01((g.ai - 2) / 4);
    angArc(c, O, N_UP, back, 56, C_AI, aA, 1);
    angArc(c, O, N_UP, g.r, 56, C_AR, aA, 1);
    wedgeNum(c, aA, O, N_UP, back, deg(g.ai), C_AI, 82, R3 - 30);
    wedgeNum(c, aA, O, N_UP, g.r, deg(g.ar), C_AR, 82, R3 - 30);
    /* 垂直入射 */
    const a0 = fin(s, 3, 11.1, 0.5);
    T(c, a0, L('垂直入射（入射角 0°）', 'Straight in (0°)'), O.x - 22, MY - 150, COL.white, 24, 'right');
    T(c, a0, L('沿原路彈回', 'Bounces straight back'), O.x - 22, MY - 118, C_OUT, 24, 'right');
    /* 右側：即時讀數＋紀錄表 */
    const aP = fin(s, 3, 1.9, 0.5);
    M3.withA(c, aP, () => {
      W5.rr(c, PAN.x0, PAN.y0, PAN.x1 - PAN.x0, PAN.y1 - PAN.y0, 14); c.fillStyle = 'rgba(11,26,21,0.88)'; c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.35)'; c.stroke();
      c.strokeStyle = 'rgba(246,243,234,0.25)'; c.beginPath(); c.moveTo(PAN.x0 + 14, 190); c.lineTo(PAN.x1 - 14, 190);
      c.moveTo(PAN.x0 + 14, 236); c.lineTo(PAN.x1 - 14, 236); c.moveTo(795, 202); c.lineTo(795, 372); c.stroke();
    });
    T(c, aP, L('入射角', 'Incidence'), PAN.x0 + 20, 126, C_AI, 24, 'left');
    T(c, aP, L('反射角', 'Reflection'), PAN.x0 + 20, 164, C_AR, 24, 'left');
    T(c, aP, deg(g.ai), PAN.x1 - 22, 126, C_AI, 28, 'right', true);
    T(c, aP, deg(g.ar), PAN.x1 - 22, 164, C_AR, 28, 'right', true);
    T(c, aP, L('入射角', 'Incidence'), 722, 216, C_DIM, 22);
    T(c, aP, L('反射角', 'Reflection'), 868, 216, C_DIM, 22);
    HOLDS3.forEach((h, i) => {
      const gg = geo(O3, aim(h), N_UP, R3, R3), aR = fin(s, 3, ROW_T[i], 0.5), y = 256 + i * 36;
      T(c, aR, deg(gg.ai), 722, y, C_AI, 24, 'center', true);
      T(c, aR, deg(gg.ar), 868, y, C_AR, 24, 'center', true);
    });
    top(c, 0.3 + 0.7 * s.k, '改變入射角，反射角會怎樣？', 'Change the angle of incidence. What happens?');
    rich(c, fin(s, 3, 12.4, 0.6), isEn()
      ? [['Law of reflection: ', COL.white], ['angle of incidence', C_AI], [' = ', COL.white], ['angle of reflection', C_AR]]
      : [['反射定律：', COL.white], ['入射角', C_AI], [' ＝ ', COL.white], ['反射角', C_AR]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 4 步：光路可逆 ═══════════ */
  function step4(c, s) {
    const u = s.u, g = G1;
    const go = [{ p0: g.S, p1: g.O, col: C_IN, arrow: 0.55 }, { p0: g.O, p1: g.E, col: C_OUT, arrow: 0.55 }];
    const gb = geo(g.O, mul(g.r, -1), N_UP, R1, R1);                /* 從 B 沿反射光的反方向射回去，同樣用公式算 */
    const ret = [{ p0: gb.S, p1: gb.O, col: C_IN, arrow: 0.35 }, { p0: gb.O, p1: gb.E, col: C_OUT, arrow: 0.35 }];
    const D1 = (u - 0.8) * SPD, D2 = (u - 3.8) * SPD;
    mirror(c, MX0, MX1, MY, 1);
    normal(c, g.O, N_UP, 200, 0.45, 1);
    const dim1 = 1 - 0.68 * fin(s, 4, 3.0, 0.6);
    beam(c, go, D1, dim1);
    if (u > 2.6 && u < 3.6) pulses(c, go, u - 2.6, 1 - fin(s, 4, 3.0, 0.4));
    beam(c, ret, D2, 1, true);
    if (u > 5.8) pulses(c, ret, u - 5.8, fin(s, 4, 5.8, 0.5));
    laser(c, g.S, g.d, D1 > 0 && u < 3.2 ? 1 : 0, 1);
    const aB = fin(s, 4, 3.2, 0.5);
    if (aB < 0.98) M3.withA(c, fin(s, 4, 0.3, 0.5) * (1 - aB), () => {      /* B 點（光要到的地方） */
      c.save(); c.beginPath(); c.arc(g.E.x, g.E.y, 9, 0, TAU); c.lineWidth = 3; c.strokeStyle = COL.white; c.stroke(); c.restore();
    });
    laser(c, gb.S, gb.d, D2 > 0 ? 1 : 0, aB);
    T(c, fin(s, 4, 0.3, 0.5), 'A', g.S.x + 26, g.S.y - 24, COL.white, 26);
    T(c, fin(s, 4, 0.3, 0.5), 'B', g.E.x - 26, g.E.y - 24, COL.white, 26);
    T(c, win(u, 0.8, 3.4), L('去程：A → 鏡子 → B', 'Going: A → mirror → B'), 480, MY + 48, COL.white, 24);
    T(c, fin(s, 4, 3.8, 0.4), L('回程：B → 鏡子 → A', 'Return: B → mirror → A'), 480, MY + 48, COL.white, 24);
    P(c, fin(s, 4, 5.7, 0.5), L('來回走同一條路', 'Same path both ways'), 480, 136, COL.yellow, 24);
    top(c, 0.3 + 0.7 * s.k, '把光反過來射，會走哪條路？', 'Send the light back the other way: which path?');
    rich(c, fin(s, 4, 6.6, 0.6), isEn()
      ? [['Light paths are ', COL.white], ['reversible', COL.yellow], [': reversed light retraces its path', COL.white]]
      : [['光路可逆', COL.yellow], ['：光反過來走，會沿原路回到出發點', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 5 步：鏡面反射與漫反射 ═══════════ */
  const MY5 = 384, D5 = aim(40), LIN5 = 230, LOUT5 = 190;
  const LHITS = [160, 196, 232, 268, 304];                         /* 光滑鏡面：5 條平行光的入射點 */
  const RC = [610, 682, 754, 826, 898];                            /* 粗糙表面：5 個被照到的小斜面中心 */
  const PHI = [-34, 12, -19, 0, -10];                              /* 小斜面傾角（度；正＝往右下斜） */
  const BUMP = [-9, 6, -10, 7, -8, 5];                             /* 小斜面之間凸起／凹下的連接點 */
  const FW = 14;                                                   /* 小斜面半寬 */
  /* 反射光畫到碰到畫布邊（右 950、上 100）為止，最長 LOUT5 */
  function clipLen(p, r, Lmax) {
    let t = Lmax;
    if (r.x > 0) t = Math.min(t, (950 - p.x) / r.x);
    if (r.x < 0) t = Math.min(t, (p.x - 10) / -r.x);
    if (r.y < 0) t = Math.min(t, (p.y - 100) / -r.y);
    return t;
  }
  const LEFT5 = LHITS.map(x => geo(V(x, MY5), D5, N_UP, LIN5, LOUT5));
  const FACETS = RC.map((x, i) => {
    const ph = PHI[i] * DEG, t = V(Math.cos(ph), Math.sin(ph)), n = V(Math.sin(ph), -Math.cos(ph));
    const O = V(x, MY5), r = reflect(D5, n);
    return { O, t, n, A: sub(O, mul(t, FW)), B: add(O, mul(t, FW)), g: geo(O, D5, n, LIN5, clipLen(O, r, LOUT5)) };
  });
  const ROUGH = (() => {                                           /* 粗糙表面的折線 */
    const pts = [V(548, MY5 + 3)];
    FACETS.forEach((f, i) => {
      const p = pts[pts.length - 1];
      pts.push(V((p.x + f.A.x) / 2, MY5 + BUMP[i])); pts.push(f.A); pts.push(f.B);
    });
    const p = pts[pts.length - 1];
    pts.push(V((p.x + 930) / 2, MY5 + BUMP[5])); pts.push(V(930, MY5 + 2));
    return pts;
  })();
  function rough(c, a) {
    M3.withA(c, a, () => {
      c.save(); c.beginPath(); c.moveTo(ROUGH[0].x, MY5 + 30);
      ROUGH.forEach(p => c.lineTo(p.x, p.y)); c.lineTo(930, MY5 + 30); c.closePath();
      c.fillStyle = '#3d5249'; c.fill(); c.clip();
      c.strokeStyle = 'rgba(163,184,176,0.55)'; c.lineWidth = 2; c.beginPath();
      for (let x = 552; x <= 950; x += 13) { c.moveTo(x, MY5 - 12); c.lineTo(x - 40, MY5 + 34); }
      c.stroke(); c.restore();
      c.save(); c.strokeStyle = '#d7e3de'; c.lineWidth = 3.5; c.lineJoin = 'round'; c.beginPath();
      ROUGH.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke(); c.restore();
    });
  }
  function step5(c, s) {
    const u = s.u, D = (u - 0.8) * SPD;
    mirror(c, 60, 420, MY5, fin(s, 5, 0.2, 0.5));
    rough(c, fin(s, 5, 0.2, 0.5));
    T(c, fin(s, 5, 0.3, 0.5), L('光滑鏡面', 'Smooth mirror'), 240, 120, COL.white, 26);
    T(c, fin(s, 5, 0.3, 0.5), L('粗糙表面', 'Rough surface'), 730, 120, COL.white, 26);
    const aN = fin(s, 5, 4.4, 0.5);
    FACETS.forEach(f => normal(c, f.O, f.n, 58, aN, 1, 2.5));
    const paths = LEFT5.map(g => pathOf(g, true)).concat(FACETS.map(f => pathOf(f.g, true)));
    paths.forEach(p => beam(c, p, D, 1));
    if (u > 2.5) paths.forEach(p => pulses(c, p, u - 2.5, fin(s, 5, 2.5, 0.5), 170));
    /* 每個小斜面：入射角（青）＝反射角（綠），都由該面的法線算 */
    const aA = fin(s, 5, 5.0, 0.5);
    FACETS.forEach(f => {
      angArc(c, f.O, f.n, mul(f.g.d, -1), 22, C_AI, aA, 1, 2.5);
      angArc(c, f.O, f.n, f.g.r, 22, C_AR, aA, 1, 2.5);
    });
    T(c, fin(s, 5, 3.2, 0.5), L('鏡面反射', 'Specular reflection'), 240, 434, C_OUT, 26);
    T(c, fin(s, 5, 3.6, 0.5), L('反射光仍然平行', 'Reflected rays stay parallel'), 240, 464, C_DIM, 22);
    T(c, fin(s, 5, 5.6, 0.5), L('漫反射', 'Diffuse reflection'), 730, 434, C_OUT, 26);
    T(c, fin(s, 5, 6.0, 0.5), L('每一面法線不同，光射向四面八方', 'Each normal differs: light scatters'), 730, 464, C_DIM, 22);
    top(c, 0.3 + 0.7 * s.k, '同樣的平行光，打在兩種表面上', 'The same parallel light hits two kinds of surface');
    rich(c, fin(s, 5, 7.2, 0.6), isEn()
      ? [['Rough surfaces obey the law too, so we see a book from ', COL.white], ['every direction', COL.yellow]]
      : [['粗糙面也遵守反射定律，所以我們從', COL.white], ['各個方向', COL.yellow], ['都看得到書本', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* 檢查用（不影響畫面） */
  window.OB1Reflect = {
    reflect, angDeg, aim, geo: (th) => geo(O3, aim(th), N_UP, R3, R3),
    step5: () => ({
      left: LEFT5.map(g => ({ ai: g.ai, ar: g.ar, r: g.r })),
      rough: FACETS.map((f, i) => ({ phi: PHI[i], ai: f.g.ai, ar: f.g.ar, r: f.g.r, outDeg: Math.atan2(f.g.r.x, -f.g.r.y) / DEG, dn: dot(D5, f.n) }))
    })
  };

  W5.register('ob1_reflect', {
    canvas: 'cvs-ob1_reflect',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else if (s.n === 4) step4(c, s);
      else step5(c, s);
      if (window.AnimBar) window.AnimBar.draw(c, W5.W, STARTS, TOTAL, s.t);
    }
  });
})();
