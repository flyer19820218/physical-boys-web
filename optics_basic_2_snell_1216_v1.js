/* ==================================================================
   optics_basic_2_snell_1216_v1.js ｜ 光學二 分頁 3「折射角怎麼比，才不會記錯？」（口訣：大角快、小角慢）
   5 步：1 比兩個角　2 大角快小角慢　3 空氣進水　4 水進空氣　5 預測偏折
   依賴：W5（work_5_kit）→ M3（mechanics_3_common：L、T、P、fin、withA）→（有載入才用）AnimBar → 本檔
   註冊：W5.register('ob2_snell', { canvas:'cvs-ob2_snell', ... })；步驟鈕 btn-ob2_snell-1～5
   ------------------------------------------------------------------
   側視圖：界面是水平線，法線＝垂直界面的白色虛線；光往下走＝上方介質射入下方，往上走＝下方射入上方。
   物理模型（不手寫角度）：
     介質只用「相對光速」v（空氣 1、水 0.75、玻璃 0.67、鑽石 0.41；畫面只寫「相對光速」，不寫單位與折射率）。
     折射方向一律用向量式算：η＝v出／v入，d＝入射方向單位向量，N＝指向入射那一側的單位法線，
       cosi＝−N·d，k＝1 − η²(1 − cosi²)，t＝η d ＋ (η cosi − √k) N（k < 0 不會發生：第 4 步只掃到折射角 70°）。
       這等同 sin(折射角)／sin(入射角)＝v出／v入；畫面上不出現 sin，也不出現公式。
     畫面上的入射角、折射角＝光線方向與法線的夾角（acos 內積），取整數度。
     第 3 步把水換成玻璃、第 4 步把入射角慢慢加大：每一格都用同一個 refractDir() 重算，光線跟著轉。
   顏色語意（沿用 optics_basic_2_why）：入射光＝黃 #ffe066、折射光＝珊瑚 #ff8040、法線＝白色虛線、
     入射角＝青 #4dd2ff、折射角＝綠 #33cc99；快＝綠標籤、慢＝珊瑚標籤；錯誤示範（從界面量的角）＝灰色＋打叉；
     「原來的方向」＝淡灰虛線。第 5 步答案框的顏色＝光「進入的那一側」的快慢（進入較慢＝珊瑚、進入較快＝綠）。
   不畫人、不畫手；第 4 步不演到全反射（入射角掃到折射角 70° 就停）；第 5 步沒有輸入框或按鈕，只是倒數後揭曉。
   檢查用：window.OB2Snell 匯出 refractDir、各步的光線、角度與 check()（和 sin 比值逐一比對）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));

  /* ── 時間 ── */
  const STEPS = [12, 14, 15, 15, 15];
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));
  const STARTS = OFF.slice(0, -1), TOTAL = OFF[OFF.length - 1];

  /* ── 顏色語意 ── */
  const C_IN = COL.yellow, C_OUT = COL.coral, C_NRM = COL.white, C_AI = COL.teal, C_AR = COL.green, C_DIM = COL.dim;
  const C_FAST = COL.green, C_SLOW = COL.coral, C_WRONG = '#8fa39b', C_WATER = '#9fe3f5';

  /* ── 介質（相對光速） ── */
  const MED = {
    air:     { zh: '空氣', en: 'Air', v: 1 },
    water:   { zh: '水', en: 'Water', v: 0.75 },
    glass:   { zh: '玻璃', en: 'Glass', v: 0.67 },
    diamond: { zh: '鑽石', en: 'Diamond', v: 0.41 }
  };
  const mName = k => L(MED[k].zh, MED[k].en);

  /* ── 版面 ── */
  const TOP_Y = 56, BOT_Y = 508;
  const DIA = { x0: 20, x1: 600, y0: 86, y1: 462 };                /* 第 1、3、4 步：左邊光路圖 */
  const IY = 290, OX = 300;                                         /* 界面高度、入射點 x */
  const SIDE = { x0: 616, x1: 940, y0: 86, y1: 462, cx: 778 };     /* 第 3、4 步：右邊面板 */

  /* ═══════════ 向量 ═══════════ */
  const V2 = (x, y) => ({ x, y });
  const add = (a, b) => V2(a.x + b.x, a.y + b.y), sub = (a, b) => V2(a.x - b.x, a.y - b.y), mul = (a, k) => V2(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  /* 與法線（垂直）的夾角，度 */
  const angN = d => Math.acos(Math.min(1, Math.abs(d.y) / len(d))) / DEG;

  /* ═══════════ 折射（向量式） ═══════════ */
  function refractDir(d, N, v1, v2) {
    const eta = v2 / v1, ci = -dot(N, d), k = 1 - eta * eta * (1 - ci * ci);
    if (k < 0) return null;
    return unit(add(mul(d, eta), mul(N, eta * ci - Math.sqrt(k))));
  }
  /* 一條光線：O 入射點、th 入射角(度)、up 往上走、v1 入射側光速、v2 折射側光速；一律由左往右 */
  function ray(O, th, up, v1, v2) {
    const d = V2(Math.sin(th * DEG), (up ? -1 : 1) * Math.cos(th * DEG));
    const N = V2(0, up ? 1 : -1);                                   /* 指向入射那一側 */
    const t = refractDir(d, N, v1, v2);
    return { O, d, N, t, up, v1, v2, th1: angN(d), th2: angN(t), nBack: N, nFwd: mul(N, -1) };
  }
  const pathSegs = (R, rin, rout) => [
    { p0: sub(R.O, mul(R.d, rin)), p1: R.O, col: C_IN, arrow: 0.55 },
    { p0: R.O, p1: add(R.O, mul(R.t, rout)), col: C_OUT, arrow: 0.5, fade: true }
  ];

  /* ═══════════ 畫法（同 why／mirror 範本） ═══════════ */
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  function dash(c, p0, p1, col, a, grow, lw, pat) {
    if (a <= 0.02 || grow <= 0) return;
    const q = add(p0, mul(sub(p1, p0), grow == null ? 1 : grow));
    c.save(); c.globalAlpha *= a; c.setLineDash(pat || [9, 7]); c.strokeStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(q.x, q.y); c.stroke(); c.restore();
  }
  function angArc(c, O, ua, ub, rad, col, a, grow, lw) {
    if (a <= 0.02 || grow <= 0) return;
    const a1 = Math.atan2(ua.y, ua.x);
    let dl = Math.atan2(ub.y, ub.x) - a1;
    while (dl > Math.PI) dl -= TAU; while (dl <= -Math.PI) dl += TAU;
    const a2 = a1 + dl * grow;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = W5.rgba(col, 0.22); c.beginPath(); c.moveTo(O.x, O.y); c.arc(O.x, O.y, rad, a1, a2, dl < 0); c.closePath(); c.fill();
    c.strokeStyle = col; c.lineWidth = lw || 3; c.beginPath(); c.arc(O.x, O.y, rad, a1, a2, dl < 0); c.stroke();
    c.restore();
  }
  function beam(c, segs, D, a) {
    if (a <= 0.02) return;
    let acc = 0;
    segs.forEach((sg, i) => {
      const v = sub(sg.p1, sg.p0), L0 = len(v); if (L0 < 0.5) return;
      const u = mul(v, 1 / L0), show = Math.max(0, Math.min(L0, D - acc));
      if (show > 0.5) {
        const q = add(sg.p0, mul(u, show));
        c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineWidth = sg.lw || 4;
        let st = sg.col;
        if (sg.fade) {
          const g = c.createLinearGradient(sg.p0.x, sg.p0.y, sg.p1.x, sg.p1.y);
          g.addColorStop(0, sg.col); g.addColorStop(0.7, sg.col); g.addColorStop(1, W5.rgba(sg.col, 0.08)); st = g;
        }
        c.strokeStyle = st; c.beginPath(); c.moveTo(sg.p0.x, sg.p0.y); c.lineTo(q.x, q.y); c.stroke();
        const at = (sg.arrow == null ? 0.5 : sg.arrow) * L0;
        if (sg.arrow !== false && show > at + 12) head(c, add(sg.p0, mul(u, at)), u, sg.col, 11);
        c.restore();
        if (show < L0 - 0.5) {
          W5.glow(c, q.x, q.y, 18, sg.col, 0.85 * a);
          M3.withA(c, a, () => { c.beginPath(); c.arc(q.x, q.y, 3.4, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
        }
      }
      if (i < segs.length - 1) {
        const e = D - acc - L0;
        if (e > 0 && e < 110) W5.glow(c, sg.p1.x, sg.p1.y, 24, COL.white, 0.7 * (1 - e / 110) * a);
      }
      acc += L0;
    });
  }
  function pulses(c, segs, u, a, gap) {
    if (a <= 0.02 || u <= 0) return;
    gap = gap || 120;
    const Ls = segs.map(sg => len(sub(sg.p1, sg.p0))), tot = Ls.reduce((p, q) => p + q, 0);
    for (let pos = ((u * 120) % gap + gap) % gap; pos < tot; pos += gap) {
      let acc = 0;
      for (let i = 0; i < segs.length; i++) {
        if (pos < acc + Ls[i]) {
          const sg = segs[i], f = (pos - acc) / Ls[i], p = add(sg.p0, mul(sub(sg.p1, sg.p0), f));
          const fa = sg.fade ? 1 - clamp01((f - 0.7) / 0.3) : 1;
          W5.glow(c, p.x, p.y, 12, sg.col, 0.7 * a * fa);
          M3.withA(c, a * fa, () => { c.beginPath(); c.arc(p.x, p.y, 2.8, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
          break;
        }
        acc += Ls[i];
      }
    }
  }
  /* 多色字卡；segs＝[[字, 顏色, 下標], ...]（下標 22px，往下移） */
  const SUB = 22;
  function segW(c, s, size) {
    c.font = W5.font(size); let w = c.measureText(s[0]).width;
    if (s[2]) { c.font = W5.font(SUB); w += c.measureText(s[2]).width + 1; }
    return w;
  }
  function rich(c, a, segs, x, y, border, size, glow) {
    if (a <= 0.02) return null;
    size = size || 24;
    c.save(); c.globalAlpha *= a;
    const ws = segs.map(s => segW(c, s, size)), tw = ws.reduce((p, q) => p + q, 0);
    const w = tw + 28, h = size + 16;
    x = Math.max(w / 2 + 6, Math.min(954 - w / 2, x));
    const x0 = x - w / 2;
    if (glow !== false) W5.glow(c, x, y, 200, border, 0.10);
    c.fillStyle = 'rgba(11,26,21,0.90)'; W5.rr(c, x0, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = border; c.stroke();
    c.textAlign = 'left'; c.textBaseline = 'middle';
    let xx = x - tw / 2;
    segs.forEach((s, i) => {
      c.fillStyle = s[1]; c.font = W5.font(size); c.fillText(s[0], xx, y);
      if (s[2]) { const w0 = c.measureText(s[0]).width; c.font = W5.font(SUB); c.fillText(s[2], xx + w0 + 1, y + size * 0.3); }
      xx += ws[i];
    });
    c.restore();
    if (W5.debug) W5.boxes.push({ str: segs.map(s => s[0] + (s[2] || '')).join(''), x0, y0: y - h / 2, x1: x0 + w, y1: y + h / 2, size });
    return { x: x0, y: y - h / 2, w, h };
  }
  /* 固定寬度裡的字：從 size 往下縮到放得進 maxW（最小 22px），最後字級記在 FIT */
  const FIT = {};
  function fitT(c, a, str, x, y, col, size, maxW, align) {
    let s = size;
    while (s > 22 && W5.tw(c, str, s) > maxW) s -= 1;
    FIT[str] = { size: s, w: Math.round(W5.tw(c, str, s)), maxW };
    return T(c, a, str, x, y, col, s, align);
  }
  const isEn = () => L('zh', 'en') === 'en';
  const top = (c, a, zh, en) => P(c, a, L(zh, en), 480, TOP_Y, COL.white, 24);
  const deg = v => Math.round(v) + '°';

  /* θ 加下標（θ 28px、下標 22px）：回傳寬度；align 'left'|'right'|'center' */
  const thW = (c, idx) => W5.tw(c, 'θ', 28) + W5.tw(c, String(idx), SUB) + 1;
  function theta(c, a, x, y, idx, col, align) {
    if (a <= 0.02) return;
    const w = thW(c, idx), x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    const w1 = T(c, a, 'θ', x0, y, col, 28, 'left');
    T(c, a, String(idx), x0 + w1 + 1, y + 8, col, SUB, 'left');
  }
  /* 角度旁的字（數值或 θ 符號）：放在法線旁、光線那一側；離 O 遠到不壓光線為止，放不下就放法線另一側
     nDir＝指向該光線所在介質的法線、r＝從 O 指向光線的方向、w＝字寬、rad＝弧半徑、Dmax＝最遠距離 */
  function angSpot(nDir, r, th, w, rad, Dmax) {
    const sx = Math.sign(r.x) || 1, tn = Math.tan(Math.max(0.5, th) * DEG);
    let D = Math.max(rad + 22, 14 + (w + 18) / tn), side = sx;
    if (D > Dmax) { D = rad + 22; side = -sx; }
    return { D, side };
  }
  /* thClr：放字時要避開的最小角度（例如角內還有一條「原來的方向」虛線），預設＝th */
  function angVal(c, a, O, nDir, r, th, col, rad, Dmax, thClr) {
    if (a <= 0.02) return;
    const str = deg(th), w = W5.tw(c, str, 24, true), sp = angSpot(nDir, r, thClr == null ? th : Math.min(th, thClr), w, rad, Dmax), p = add(O, mul(nDir, sp.D));
    T(c, a, str, p.x + sp.side * 8, p.y, col, 24, sp.side > 0 ? 'left' : 'right', true);
  }
  function angSym(c, a, O, nDir, r, th, idx, col, rad, Dmax) {
    if (a <= 0.02) return;
    const w = thW(c, idx), sp = angSpot(nDir, r, th, w, rad, Dmax), p = add(O, mul(nDir, sp.D));
    theta(c, a, p.x + sp.side * 8, p.y, idx, col, sp.side > 0 ? 'left' : 'right');
  }

  /* 介質底色（kind：air／water／glass），R＝{x0,x1}、y0..y1 */
  function fillMed(c, kind, x0, x1, y0, y1, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      if (kind === 'air') { c.fillStyle = 'rgba(159,227,245,0.06)'; c.fillRect(x0, y0, x1 - x0, y1 - y0); return; }
      if (kind === 'water') {
        c.fillStyle = 'rgba(52,120,170,0.42)'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
        c.strokeStyle = 'rgba(159,227,245,0.10)'; c.lineWidth = 2;
        for (let i = 0; i < 6; i++) {                                 /* 幾道淡淡的水紋 */
          const yy = y0 + 18 + (y1 - y0 - 30) * (i + 0.5) / 6, xx = x0 + 30 + W5.hash(i * 3.1 + 2) * (x1 - x0 - 120);
          c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 22, yy - 5, xx + 44, yy); c.quadraticCurveTo(xx + 66, yy + 5, xx + 88, yy); c.stroke();
        }
        return;
      }
      /* 玻璃：淡青綠＋斜向反光條 */
      c.fillStyle = 'rgba(150,215,200,0.30)'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
      c.strokeStyle = 'rgba(230,255,250,0.13)'; c.lineWidth = 10;
      for (let xx = x0 - 60; xx < x1; xx += 140) { c.beginPath(); c.moveTo(xx, y1); c.lineTo(xx + (y1 - y0) * 0.5, y0); c.stroke(); }
      c.restore();
    });
  }
  /* 介質框：上下兩種介質＋界面線＋外框；top／bot＝[[kind, 透明度], ...]（可疊兩層做漸變） */
  function media(c, R, iy, topK, botK, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); W5.rr(c, R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0, 14); c.clip();
      topK.forEach(k => fillMed(c, k[0], R.x0, R.x1, R.y0, iy, k[1]));
      botK.forEach(k => fillMed(c, k[0], R.x0, R.x1, iy, R.y1, k[1]));
      c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(R.x0, iy); c.lineTo(R.x1, iy); c.stroke();
      c.restore();
      c.save(); c.strokeStyle = 'rgba(163,184,176,0.4)'; c.lineWidth = 2; W5.rr(c, R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0, 14); c.stroke(); c.restore();
    });
  }
  function normalLine(c, x, y0, y1, a, grow) { dash(c, V2(x, y0), V2(x, y1), C_NRM, a, grow == null ? 1 : grow, 2.5); }
  /* 「空氣 快」：名稱＋快／慢標籤（中心 x） */
  function medTag(c, a, x, y, name, tag, col) {
    if (a <= 0.02) return;
    const nw = W5.tw(c, name, 24), tw2 = W5.tw(c, tag, 24) + 28, gap = 12, tot = nw + gap + tw2, x0 = x - tot / 2;
    T(c, a, name, x0, y, COL.white, 24, 'left');
    P(c, a, tag, x0 + nw + gap, y, col, 24, 'left');
  }
  /* 把一個方向轉到另一個方向的白色弧形箭頭（表示偏折方向） */
  function bendArc(c, O, ua, ub, rad, a) {
    if (a <= 0.02) return;
    const a1 = Math.atan2(ua.y, ua.x); let dl = Math.atan2(ub.y, ub.x) - a1;
    while (dl > Math.PI) dl -= TAU; while (dl <= -Math.PI) dl += TAU;
    const a2 = a1 + dl - Math.sign(dl) * 0.07;                       /* 停在光線前一點，箭頭不蓋住光線 */
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = COL.white; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.arc(O.x, O.y, rad, a1 + Math.sign(dl) * 0.03, a2 - Math.sign(dl) * 0.06, dl < 0); c.stroke();
      const e = V2(O.x + rad * Math.cos(a2), O.y + rad * Math.sin(a2)), s = Math.sign(dl);
      head(c, e, V2(-Math.sin(a2) * s, Math.cos(a2) * s), COL.white, 11); c.restore();
    });
  }
  /* 「偏向法線／偏離法線」：英文較長就分兩行（左邊界 x，夾在光路圖內） */
  function bendTxt(c, a, zh, en, x, y) {
    const bc = zh === '偏離法線' ? C_FAST : C_SLOW;   /* 偏向＝珊瑚、偏離＝綠（全課統一） */
    if (!isEn()) { T(c, a, zh, x, y, bc, 24, 'left'); return; }
    T(c, a, en[0], x, y - 15, bc, 22, 'left'); T(c, a, en[1], x, y + 15, bc, 22, 'left');
  }
  /* 打叉 */
  function cross(c, p, r, col, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); c.lineCap = 'round';
      [[6.5, 'rgba(13,32,26,0.9)'], [3.5, col]].forEach(([lw, sc]) => {
        c.strokeStyle = sc; c.lineWidth = lw; c.beginPath();
        c.moveTo(p.x - r, p.y - r); c.lineTo(p.x + r, p.y + r); c.moveTo(p.x + r, p.y - r); c.lineTo(p.x - r, p.y + r); c.stroke();
      });
      c.restore();
    });
  }

  /* ═══════════ 第 1 步：比兩個角 ═══════════ */
  const O1 = V2(OX, IY), R1 = ray(O1, 50, false, MED.air.v, MED.water.v);
  const S1 = pathSegs(R1, 190, 180);
  const WRONG1 = 90 - R1.th1;                                       /* 光線和界面的夾角（錯誤示範） */
  function step1(c, s) {
    const u = s.u, R = R1;
    media(c, DIA, IY, [['air', 1]], [['water', 1]], fin(s, 1, 0, 0.8));
    T(c, fin(s, 1, 0.6, 0.5), L('空氣', 'Air'), DIA.x1 - 16, DIA.y0 + 34, C_DIM, 24, 'right');
    T(c, fin(s, 1, 0.6, 0.5), L('水', 'Water'), DIA.x0 + 16, DIA.y1 - 28, C_WATER, 24, 'left');
    T(c, fin(s, 1, 0.9, 0.5), L('界面', 'Boundary'), DIA.x1 - 16, IY - 22, COL.white, 22, 'right');
    beam(c, S1, (u - 1.0) * 260, 1);
    pulses(c, S1, u - 2.6, 1);
    /* 法線 */
    normalLine(c, OX, DIA.y0 + 34, DIA.y1 - 10, fin(s, 1, 3.0, 0.3) * 0.95, ease(seg(u, 3.0, 3.8)));
    T(c, fin(s, 1, 3.6, 0.5), L('法線（垂直界面）', 'Normal (⊥ boundary)'), OX + 12, DIA.y0 + 20, COL.white, 22, 'left');
    /* θ1、θ2 */
    const gA = ease(seg(u, 4.2, 4.8)), gB = ease(seg(u, 5.4, 6.0)), rad = 64, dTop = IY - DIA.y0 - 40, dBot = DIA.y1 - IY - 30;
    angArc(c, O1, R.nBack, mul(R.d, -1), rad, C_AI, fin(s, 1, 4.2, 0.3), gA);
    angArc(c, O1, R.nFwd, R.t, rad, C_AR, fin(s, 1, 5.4, 0.3), gB);
    angSym(c, fin(s, 1, 4.6, 0.4), O1, R.nBack, mul(R.d, -1), R.th1, 1, C_AI, rad, dTop);
    angSym(c, fin(s, 1, 5.8, 0.4), O1, R.nFwd, R.t, R.th2, 2, C_AR, rad, dBot);
    /* 錯誤示範：光線和界面的夾角（灰色＋打叉） */
    const aW = fin(s, 1, 7.6, 0.4), gW = ease(seg(u, 7.6, 8.2));
    angArc(c, O1, V2(-1, 0), mul(R.d, -1), 112, C_WRONG, aW * 0.9, gW, 2.5);
    const bis = unit(add(V2(-1, 0), mul(R.d, -1)));
    T(c, fin(s, 1, 8.0, 0.4), deg(WRONG1), O1.x + bis.x * 176, O1.y + bis.y * 176, C_WRONG, 24, 'center', true);
    cross(c, add(O1, mul(bis, 112)), 14, '#c9d6d0', fin(s, 1, 8.3, 0.3));
    /* 右邊數值卡 */
    const cx = 780;
    rich(c, fin(s, 1, 4.8, 0.4), isEn() ? [['incidence ', C_AI], ['θ', C_AI, '1'], [' = ' + deg(R.th1), C_AI]]
      : [['入射角 ', C_AI], ['θ', C_AI, '1'], [' ＝ ' + deg(R.th1), C_AI]], cx, 170, C_AI, 24, false);
    rich(c, fin(s, 1, 6.0, 0.4), isEn() ? [['refraction ', C_AR], ['θ', C_AR, '2'], [' = ' + deg(R.th2), C_AR]]
      : [['折射角 ', C_AR], ['θ', C_AR, '2'], [' ＝ ' + deg(R.th2), C_AR]], cx, 236, C_AR, 24, false);
    rich(c, fin(s, 1, 8.4, 0.4), isEn() ? [[deg(WRONG1) + ' is NOT the incidence', C_WRONG]]
      : [[deg(WRONG1) + ' 不是入射角', C_WRONG]], cx, 350, C_WRONG, 24, false);
    fitT(c, fin(s, 1, 8.8, 0.4), L('（它是從界面量的）', '(measured from the boundary)'), cx, 398, C_WRONG, 22, 300);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 1, 6.4, 0.4)), '光從空氣斜射進水：先畫法線', 'Light enters water at a slant: draw the normal first');
    top(c, fin(s, 1, 6.6, 0.4), '入射角、折射角都從法線量起', 'Both angles are measured from the normal');
    const aB1 = fin(s, 1, 8.4, 0.5) * (1 - fin(s, 1, 10.6, 0.4));
    rich(c, aB1, isEn() ? [['Common mistake: ', C_SLOW], ['not the angle with the boundary', COL.white]]
      : [['易錯：', C_SLOW], ['不是和界面的夾角', COL.white]], 480, BOT_Y, C_SLOW);
    rich(c, fin(s, 1, 10.8, 0.5), isEn() ? [['Incidence ', C_AI], ['θ', C_AI, '1'], [' and refraction ', C_AR], ['θ', C_AR, '2'], [': angles with the ', COL.white], ['normal', COL.white]]
      : [['入射角 ', C_AI], ['θ', C_AI, '1'], ['、折射角 ', C_AR], ['θ', C_AR, '2'], [' 都是光線和', COL.white], ['法線', COL.white], ['的夾角', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 2 步：大角快、小角慢 ═══════════ */
  const R2B = { x0: 20, x1: 940, y0: 140, y1: 470 }, IY2 = 305, O2 = V2(280, IY2);
  const EX2 = [ray(O2, 50, false, MED.air.v, MED.water.v),          /* A：空氣 → 水 */
               ray(O2, 30, true, MED.water.v, MED.air.v)];          /* B：水 → 空氣 */
  const S2 = EX2.map(R => pathSegs(R, 150, 150));
  const T2 = [0.8, 7.0], MET = { x0: 604, k: 260, yA: 206, yB: 386 };
  /* 光速表：名稱、相對光速、長度∝光速的箭頭＋快／慢 */
  function meter(c, a, y, key, fast, hi) {
    if (a <= 0.02) return;
    const v = MED[key].v, x1 = MET.x0 + MET.k * v, col = fast ? C_FAST : C_SLOW;
    T(c, a, mName(key), MET.x0, y, COL.white, 24, 'left');
    T(c, a, L('相對光速 ', 'relative speed ') + v, 926, y, C_DIM, 22, 'right');
    M3.withA(c, a, () => {
      if (hi > 0.02) W5.glow(c, (MET.x0 + x1) / 2, y + 40, 150, col, 0.18 * hi);
      W5.arrow(c, MET.x0, y + 40, x1, y + 40, 'rgba(11,26,21,0.9)', 12, 24);
      W5.arrow(c, MET.x0, y + 40, x1, y + 40, col, 8, 22);
    });
    P(c, a, fast ? L('快', 'fast') : L('慢', 'slow'), x1 + 10, y + 40, col, 24, 'left');
  }
  /* 大字口訣 */
  function slogan(c, a, y) {
    if (a <= 0.02) return;
    const segs = isEn() ? [['Big angle → ', COL.white], ['fast', C_FAST], ['   small angle → ', COL.white], ['slow', C_SLOW]]
      : [['大角', COL.white], ['快', C_FAST], ['、小角', COL.white], ['慢', C_SLOW]];
    const size = isEn() ? 36 : 44;
    c.save(); c.globalAlpha *= a; c.font = W5.font(size);
    const ws = segs.map(s => c.measureText(s[0]).width), tw = ws.reduce((p, q) => p + q, 0);
    W5.glow(c, 480, y, 260, COL.yellow, 0.10);
    let x = 480 - tw / 2;
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    segs.forEach((sg, i) => {
      c.lineWidth = 6; c.strokeStyle = 'rgba(13,32,26,0.92)'; c.strokeText(sg[0], x, y);
      c.fillStyle = sg[1]; c.fillText(sg[0], x, y); x += ws[i];
    });
    c.restore();
    if (W5.debug) W5.boxes.push({ str: segs.map(s => s[0]).join(''), x0: 480 - tw / 2, y0: y - size * 0.6, x1: 480 + tw / 2, y1: y + size * 0.6, size });
  }
  function step2(c, s) {
    const u = s.u;
    media(c, R2B, IY2, [['air', 1]], [['water', 1]], fin(s, 2, 0, 0.6));
    slogan(c, fin(s, 2, 0.2, 0.6), 104);
    normalLine(c, O2.x, R2B.y0 + 30, R2B.y1 - 10, fin(s, 2, 0.6, 0.4) * 0.95, 1);
    T(c, fin(s, 2, 0.6, 0.4), L('法線', 'Normal'), O2.x + 12, R2B.y0 + 18, COL.white, 22, 'left');
    /* 光速表（上＝空氣、下＝水）：空氣永遠比較快 */
    const aM = fin(s, 2, 3.6, 0.5);
    let hiTop = 0;
    EX2.forEach((R, i) => {
      const t0 = T2[i], aE = fin(s, 2, t0, 0.4) * (i === 0 ? 1 - fin(s, 2, T2[1] - 0.6, 0.4) : 1);
      if (aE <= 0.02) return;
      const lu = u - t0;
      beam(c, S2[i], (lu - 0.1) * 260, aE);
      pulses(c, S2[i], lu - 1.4, aE);
      const rad = 60, gA = ease(seg(lu, 1.4, 1.9)), gB = ease(seg(lu, 1.9, 2.4));
      const inR = mul(R.d, -1), dMax = 140;
      angArc(c, O2, R.nBack, inR, rad, C_AI, aE, gA);
      angArc(c, O2, R.nFwd, R.t, rad, C_AR, aE, gB);
      const aV = aE * clamp01((lu - 2.2) / 0.4);
      angVal(c, aV, O2, R.nBack, inR, R.th1, C_AI, rad, dMax);
      angVal(c, aV, O2, R.nFwd, R.t, R.th2, C_AR, rad, dMax);
      /* 「大角／小角」：放在法線另一側（那一側沒有光線） */
      const aT = aE * clamp01((lu - 2.8) / 0.4);
      const big = R.th1 > R.th2 ? [R.nBack, inR] : [R.nFwd, R.t], small = R.th1 > R.th2 ? [R.nFwd, R.t] : [R.nBack, inR];
      [[big, L('大角', 'big'), C_FAST], [small, L('小角', 'small'), C_SLOW]].forEach(([b, str, col]) => {
        const sx = -(Math.sign(b[1].x) || 1), p = add(O2, mul(b[0], 82));
        P(c, aT, str, p.x + sx * 12, p.y, col, 24, sx > 0 ? 'left' : 'right');
      });
      hiTop = Math.max(hiTop, aE * Math.sin(Math.PI * clamp01((lu - 3.2) / 2.6)));
      const capA = aE * clamp01((lu - 3.6) / 0.5) * (i === 1 ? 1 - fin(s, 2, 12.6, 0.4) : 1);
      rich(c, capA, isEn()
        ? (i === 0 ? [['Air → water: the big angle is in ', COL.white], ['air', COL.white], [' → air is ', COL.white], ['faster', C_FAST]]
                   : [['Water → air: the big angle is still in air → air is ', COL.white], ['faster', C_FAST]])
        : (i === 0 ? [['空氣 → 水：大角在', COL.white], ['空氣', COL.white], ['那側 → 空氣光速', COL.white], ['快', C_FAST]]
                   : [['水 → 空氣：大角仍在空氣那側 → 空氣光速', COL.white], ['快', C_FAST]]), 480, BOT_Y, COL.yellow);
    });
    meter(c, aM, MET.yA, 'air', true, hiTop);
    meter(c, aM, MET.yB, 'water', false, 0);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 2, T2[1], 0.4)), '例一：光從空氣射進水', 'Example 1: from air into water');
    top(c, fin(s, 2, T2[1] + 0.2, 0.4), '例二：反過來，光從水射進空氣', 'Example 2: the other way, from water into air');
    rich(c, fin(s, 2, 12.8, 0.5), isEn() ? [['Compare the angles: the ', COL.white], ['bigger', C_FAST], [' angle is on the ', COL.white], ['faster', C_FAST], [' side', COL.white]]
      : [['比角度就知道：', COL.white], ['大角', C_FAST], ['那側光速', COL.white], ['快', C_FAST], ['，', COL.white], ['小角', C_SLOW], ['那側光速', COL.white], ['慢', C_SLOW]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 3、4 步共用：右邊面板 ═══════════ */
  function sidePanel(c, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); c.fillStyle = 'rgba(11,26,21,0.55)'; W5.rr(c, SIDE.x0, SIDE.y0, SIDE.x1 - SIDE.x0, SIDE.y1 - SIDE.y0, 14); c.fill();
      c.strokeStyle = 'rgba(163,184,176,0.4)'; c.lineWidth = 2; c.stroke(); c.restore();
    });
  }

  /* ═══════════ 第 3 步：空氣進水（再換玻璃） ═══════════ */
  const O3 = V2(OX, IY), R3W = ray(O3, 50, false, MED.air.v, MED.water.v), R3G = ray(O3, 50, false, MED.air.v, MED.glass.v);
  const RANK = ['air', 'water', 'glass', 'diamond'], RANK_Y = [168, 238, 308, 378];
  const T3G = 8.0;                                                  /* 換成玻璃 */
  function rankPanel(c, s, lit, cur) {
    const a = fin(s, 3, 0.3, 0.5); if (a <= 0.02) return;
    sidePanel(c, a);
    T(c, a, L('相對光速', 'Relative speed of light'), SIDE.cx, SIDE.y0 + 30, COL.white, 24);
    RANK.forEach((k, i) => {
      const y = RANK_Y[i], on = lit[i], aa = a * (0.35 + 0.65 * on), v = MED[k].v;
      const nm = k === 'air' ? L('真空（空氣）', 'Vacuum (air)') : mName(k);
      if (cur[i] > 0.02) M3.withA(c, a * cur[i], () => {
        c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 2.5; W5.rr(c, SIDE.x0 + 8, y - 34, SIDE.x1 - SIDE.x0 - 16, 64, 10); c.stroke(); c.restore();
      });
      T(c, aa, nm, SIDE.x0 + 22, y - 12, COL.white, 24, 'left');
      T(c, aa, String(v), SIDE.x1 - 22, y - 12, on > 0.5 ? COL.white : C_DIM, 22, 'right', true);
      M3.withA(c, aa, () => {
        const col = i === 0 ? C_FAST : C_SLOW;
        c.fillStyle = 'rgba(246,243,234,0.10)'; W5.rr(c, SIDE.x0 + 22, y + 10, 250, 12, 6); c.fill();
        c.fillStyle = W5.rgba(col, 0.35 + 0.65 * on); W5.rr(c, SIDE.x0 + 22, y + 10, 250 * v, 12, 6); c.fill();
      });
    });
    fitT(c, a, L('真空（空氣）＞水＞玻璃＞鑽石', 'air > water > glass > diamond'), SIDE.cx, SIDE.y1 - 32, COL.yellow, 24, SIDE.x1 - SIDE.x0 - 14);
  }
  function step3(c, s) {
    const u = s.u, g = ease(seg(u, T3G, T3G + 1.4));
    const vB = lerp(MED.water.v, MED.glass.v, g), R = ray(O3, 50, false, MED.air.v, vB);
    const segs = pathSegs(R, 190, 172);
    media(c, DIA, IY, [['air', 1]], [['water', 1 - g], ['glass', g]], 1);
    /* 光速排序：依序點亮到水，換玻璃時點亮玻璃 */
    const lit = [fin(s, 3, 0.8, 0.4), fin(s, 3, 1.3, 0.4), fin(s, 3, T3G + 0.3, 0.4), 0];
    rankPanel(c, s, lit, [0, fin(s, 3, 1.3, 0.4) * (1 - g), g, 0]);
    normalLine(c, OX, DIA.y0 + 34, DIA.y1 - 10, fin(s, 3, 0.4, 0.4) * 0.95, 1);
    T(c, fin(s, 3, 0.4, 0.4), L('法線', 'Normal'), OX + 12, DIA.y0 + 20, COL.white, 22, 'left');
    medTag(c, fin(s, 3, 0.6, 0.4), 500, 128, L('空氣', 'Air'), L('快', 'fast'), C_FAST);
    medTag(c, fin(s, 3, 0.6, 0.4) * (1 - g), 104, DIA.y1 - 30, L('水', 'Water'), L('慢', 'slow'), C_SLOW);
    medTag(c, g, 116, DIA.y1 - 30, L('玻璃', 'Glass'), L('更慢', 'slower'), C_SLOW);
    /* 換玻璃後留一條淡淡的「水」的折射光做比較 */
    dash(c, O3, add(O3, mul(R3W.t, 172)), C_OUT, 0.55 * g, 1, 2.5, [6, 6]);
    /* 原來的方向（淡灰虛線）＋偏折箭頭 */
    const aX = fin(s, 3, 4.4, 0.4) * (1 - fin(s, 3, T3G - 0.6, 0.4));
    dash(c, O3, add(O3, mul(R.d, 172)), C_DIM, aX, ease(seg(u, 4.4, 5.0)), 2.5, [10, 8]);
    const ext = add(O3, mul(R.d, 172));
    T(c, aX, L('原來的方向', 'Original direction'), ext.x + 10, ext.y - 6, C_DIM, 22, 'left');
    bendArc(c, O3, R.d, R.t, 136, fin(s, 3, 5.0, 0.4) * (1 - fin(s, 3, T3G - 0.6, 0.4)));
    beam(c, segs, (u - 1.6) * 260, 1);
    pulses(c, segs, u - 3.2, 1);
    const rad = 62, gA = ease(seg(u, 3.4, 3.9)), gB = ease(seg(u, 3.9, 4.4)), dTop = IY - DIA.y0 - 40, dBot = DIA.y1 - IY - 26;
    angArc(c, O3, R.nBack, mul(R.d, -1), rad, C_AI, 1, gA);
    angArc(c, O3, R.nFwd, R.t, rad, C_AR, 1, gB);
    angVal(c, fin(s, 3, 3.8, 0.4), O3, R.nBack, mul(R.d, -1), R.th1, C_AI, rad, dTop);
    angVal(c, fin(s, 3, 4.3, 0.4), O3, R.nFwd, R.t, R.th2, C_AR, rad, dBot);
    bendTxt(c, fin(s, 3, 5.4, 0.4) * (1 - fin(s, 3, T3G - 0.6, 0.4)), '偏向法線', ['Toward', 'the normal'], 470, 352);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 3, T3G - 0.2, 0.4)), '光從空氣（快）射進水（慢）', 'Light goes from air (fast) into water (slow)');
    top(c, fin(s, 3, T3G, 0.4), '同一條光，把水換成玻璃：光速更慢', 'Same light, water swapped for glass: even slower');
    rich(c, fin(s, 3, 6.0, 0.5) * (1 - fin(s, 3, T3G, 0.4)), isEn()
      ? [['Into a ', COL.white], ['slower', C_SLOW], [' medium: ', COL.white], ['refraction', C_AR], [' < ', COL.white], ['incidence', C_AI], [', toward the normal', C_SLOW]]
      : [['進入', COL.white], ['較慢', C_SLOW], ['的水：', COL.white], ['折射角', C_AR], ['＜', COL.white], ['入射角', C_AI], ['，偏向法線', C_SLOW]], 480, BOT_Y, COL.yellow);
    rich(c, fin(s, 3, T3G + 1.8, 0.5), isEn()
      ? [['Glass is ', COL.white], ['slower', C_SLOW], [' → refraction angle ', COL.white], [deg(R3G.th2), C_AR], [', smaller than water\'s ', COL.white], [deg(R3W.th2), C_AR]]
      : [['玻璃光速', COL.white], ['更慢', C_SLOW], [' → 折射角 ', COL.white], [deg(R3G.th2), C_AR], ['，比水的 ', COL.white], [deg(R3W.th2), C_AR], [' 更小', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 4 步：水進空氣（入射角愈大，折射角愈大） ═══════════ */
  const O4 = V2(OX, IY);
  const TH4_END = Math.asin(Math.sin(70 * DEG) * MED.water.v / MED.air.v) / DEG;  /* 折射角剛好 70° 的入射角（不演全反射） */
  const TH4 = [30, 40, TH4_END], T4S = 8.0, T4E = 12.2;
  const th4At = u => lerp(30, TH4_END, ease(seg(u, T4S, T4E)));
  const ROWS4 = TH4.map(th => ray(O4, th, true, MED.water.v, MED.air.v));
  function step4(c, s) {
    const u = s.u, th = th4At(u), R = ray(O4, th, true, MED.water.v, MED.air.v);
    const segs = pathSegs(R, 180, 170);
    media(c, DIA, IY, [['air', 1]], [['water', 1]], 1);
    normalLine(c, OX, DIA.y0 + 10, DIA.y1 - 34, fin(s, 4, 0.4, 0.4) * 0.95, 1);
    T(c, fin(s, 4, 0.4, 0.4), L('法線', 'Normal'), OX + 12, DIA.y1 - 20, COL.white, 22, 'left');
    medTag(c, fin(s, 4, 0.6, 0.4), 104, 128, L('空氣', 'Air'), L('快', 'fast'), C_FAST);
    medTag(c, fin(s, 4, 0.6, 0.4), 500, DIA.y1 - 30, L('水', 'Water'), L('慢', 'slow'), C_SLOW);
    /* 原來的方向（只在第一個入射角時出現） */
    const aX = fin(s, 4, 4.4, 0.4) * (1 - fin(s, 4, T4S - 0.6, 0.4)), ext = add(O4, mul(R.d, 200));
    dash(c, O4, ext, C_DIM, aX, ease(seg(u, 4.4, 5.0)), 2.5, [10, 8]);
    T(c, aX, L('原來的方向', 'Original direction'), ext.x, ext.y - 18, C_DIM, 22, 'center');
    bendArc(c, O4, R.d, R.t, 136, fin(s, 4, 5.0, 0.4) * (1 - fin(s, 4, T4S - 0.6, 0.4)));
    bendTxt(c, fin(s, 4, 5.4, 0.4) * (1 - fin(s, 4, T4S - 0.6, 0.4)), '偏離法線', ['Away from', 'the normal'], 470, 236);
    beam(c, segs, (u - 1.0) * 260, 1);
    pulses(c, segs, u - 2.6, 1);
    const rad = 62, gA = ease(seg(u, 3.0, 3.5)), gB = ease(seg(u, 3.5, 4.0)), dTop = IY - DIA.y0 - 26, dBot = DIA.y1 - IY - 26;
    angArc(c, O4, R.nBack, mul(R.d, -1), rad, C_AI, 1, gA);
    angArc(c, O4, R.nFwd, R.t, rad, C_AR, 1, gB);
    angVal(c, fin(s, 4, 3.4, 0.4), O4, R.nBack, mul(R.d, -1), R.th1, C_AI, rad, dBot);
    angVal(c, fin(s, 4, 3.9, 0.4), O4, R.nFwd, R.t, R.th2, C_AR, rad, dTop, lerp(R.th2, R.th1, 1 - fin(s, 4, T4S - 0.6, 0.4)));
    /* 右邊：入射角 → 折射角 紀錄（掃過那個角度才出現） */
    const aP = fin(s, 4, 0.3, 0.5);
    sidePanel(c, aP);
    const hx = SIDE.cx, hy = SIDE.y0 + 30;
    rich(c, aP, isEn() ? [['incidence', C_AI], [' → ', COL.white], ['refraction', C_AR]] : [['入射角', C_AI], [' → ', COL.white], ['折射角', C_AR]], hx, hy, 'rgba(163,184,176,0.6)', 24, false);
    const tRow = [4.4, null, T4E];
    ROWS4.forEach((Rr, i) => {
      let t0 = tRow[i];
      if (t0 == null) t0 = T4S + (T4E - T4S) * invEase((TH4[i] - 30) / (TH4_END - 30));
      rich(c, fin(s, 4, t0, 0.3), [[deg(Rr.th1), C_AI], [' → ', COL.white], [deg(Rr.th2), C_AR]], hx, 186 + i * 70, C_AR, 28, false);
    });
    fitT(c, fin(s, 4, T4E + 0.3, 0.4), L('入射角愈大，', 'Bigger incidence,'), hx, 394, COL.white, 24, 290);
    fitT(c, fin(s, 4, T4E + 0.5, 0.4), L('折射角也愈大', 'bigger refraction'), hx, 430, COL.white, 24, 290);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 4, T4S - 0.2, 0.4)), '反過來：光從水（慢）射進空氣（快）', 'Reverse it: from water (slow) into air (fast)');
    top(c, fin(s, 4, T4S, 0.4), '把入射角慢慢加大，看折射角怎麼變', 'Slowly increase the incidence angle');
    rich(c, fin(s, 4, 5.8, 0.5) * (1 - fin(s, 4, T4E + 0.2, 0.4)), isEn()
      ? [['Into a ', COL.white], ['faster', C_FAST], [' medium: ', COL.white], ['refraction', C_AR], [' > ', COL.white], ['incidence', C_AI], [', away from the normal', C_FAST]]
      : [['進入', COL.white], ['較快', C_FAST], ['的空氣：', COL.white], ['折射角', C_AR], ['＞', COL.white], ['入射角', C_AI], ['，偏離法線', C_FAST]], 480, BOT_Y, COL.yellow);
    rich(c, fin(s, 4, T4E + 0.4, 0.5), isEn()
      ? [['Each time the ', COL.white], ['bigger', C_FAST], [' angle is in air: air is ', COL.white], ['faster', C_FAST]]
      : [['這幾次的', COL.white], ['大角', C_FAST], ['都在空氣那側：空氣光速', COL.white], ['快', C_FAST]], 480, BOT_Y, COL.yellow);
  }
  /* W5.ease 的反函數（找出掃到某個角度的時間） */
  function invEase(y) {
    let lo = 0, hi = 1;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (ease(m) < y) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  /* ═══════════ 第 5 步：預測偏折（三題依序揭曉） ═══════════ */
  const PAN = [{ x0: 16, x1: 312 }, { x0: 332, x1: 628 }, { x0: 648, x1: 944 }].map(p => Object.assign(p, { cx: (p.x0 + p.x1) / 2 }));
  const PY0 = 82, PY1 = 424, IY5 = 278, RL5 = 118;
  const Q5 = [
    { a: 'air', b: 'glass', up: false, th: 50 },
    { a: 'water', b: 'air', up: true, th: 35 },
    { a: 'glass', b: 'water', up: true, th: 45 }
  ].map((q, i) => {
    const O = V2(PAN[i].cx, IY5), R = ray(O, q.th, q.up, MED[q.a].v, MED[q.b].v);
    return Object.assign(q, { O, R, segs: pathSegs(R, RL5, RL5), toward: R.th2 < R.th1 });
  });
  const T5 = [0.2, 4.8, 9.4], Q_CD = 1.4, Q_REV = 3.4;              /* 每題：倒數起點、揭曉時間（題內秒數） */
  function qPanel(c, s, i) {
    const q = Q5[i], p = PAN[i], u = s.u, lu = u - T5[i];
    const aF = fin(s, 5, 0, 0.5), on = fin(s, 5, T5[i], 0.4);
    const top_ = q.up ? q.b : q.a, bot = q.up ? q.a : q.b;
    /* 框、介質 */
    media(c, { x0: p.x0, x1: p.x1, y0: PY0, y1: PY1 }, IY5, [[top_, 1]], [[bot, 1]], aF * (0.3 + 0.7 * on));
    if (on > 0.02) {
      M3.withA(c, on * (1 - fin(s, 5, T5[i] + 4.4, 0.4)), () => {
        c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 3; W5.rr(c, p.x0, PY0, p.x1 - p.x0, PY1 - PY0, 14); c.stroke(); c.restore();
      });
    }
    fitT(c, aF * (0.45 + 0.55 * on), L('第 ' + (i + 1) + ' 題　', 'Q' + (i + 1) + '  ') + mName(q.a) + ' → ' + mName(q.b), p.cx, PY0 + 22, COL.white, 24, p.x1 - p.x0 - 24);
    if (on <= 0.02) return;
    const O = q.O, R = q.R;
    normalLine(c, O.x, PY0 + 46, PY1 - 10, on * 0.95, 1);
    /* 介質名稱＋相對光速：放在沒有光線的那兩個角落（揭曉後才標快／慢顏色） */
    const rev = clamp01((lu - Q_REV - 0.6) / 0.4);
    const faster = MED[q.b].v > MED[q.a].v;
    [[top_, IY5 - 104, q.up ? 'L' : 'R'], [bot, IY5 + 112, q.up ? 'R' : 'L']].forEach(([k, y, sd]) => {
      const nm = mName(k), v = String(MED[k].v), nw = W5.tw(c, nm, 24), vw = W5.tw(c, v, 22, true), tot = nw + 8 + vw;
      const x0 = sd === 'L' ? p.x0 + 14 : p.x1 - 14 - tot;
      const isFast = k === (faster ? q.b : q.a);
      T(c, on, nm, x0, y, COL.white, 24, 'left');
      T(c, on * (1 - rev), v, x0 + nw + 8, y, C_DIM, 22, 'left', true);
      T(c, on * rev, v, x0 + nw + 8, y, isFast ? C_FAST : C_SLOW, 22, 'left', true);
    });
    /* 入射光 → 入射角 */
    beam(c, [q.segs[0]], (lu - 0.3) * 260, on);
    const rad = 46, inR = mul(R.d, -1), dMax = 132;
    angArc(c, O, R.nBack, inR, rad, C_AI, on, ease(seg(lu, 0.8, 1.2)));
    angVal(c, on * clamp01((lu - 1.0) / 0.3), O, R.nBack, inR, R.th1, C_AI, rad, dMax);
    /* 倒數：問號＋漸空的圓環（2 秒） */
    const aQ = clamp01((lu - Q_CD) / 0.3) * (1 - clamp01((lu - Q_REV) / 0.25));
    if (aQ > 0.02) {
      const Q = add(add(O, mul(R.nFwd, 76)), V2(46, 0)), f = clamp01((lu - Q_CD) / (Q_REV - Q_CD));
      M3.withA(c, aQ, () => {
        c.save(); c.lineWidth = 5; c.lineCap = 'round';
        c.strokeStyle = 'rgba(246,243,234,0.18)'; c.beginPath(); c.arc(Q.x, Q.y, 26, 0, TAU); c.stroke();
        c.strokeStyle = COL.yellow; c.beginPath(); c.arc(Q.x, Q.y, 26, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - f)); c.stroke(); c.restore();
      });
      T(c, aQ, '?', Q.x, Q.y, COL.yellow, 30);
      fitT(c, aQ, L('先想想：偏向還是偏離？', 'Think: toward or away?'), p.cx, PY1 + 28, COL.white, 22, p.x1 - p.x0 - 8);
    }
    /* 揭曉：原來的方向（淡灰虛線）＋折射光＋折射角＋答案 */
    const aR = clamp01((lu - Q_REV) / 0.3);
    if (aR <= 0.02) return;
    dash(c, O, add(O, mul(R.d, RL5 - 6)), C_DIM, aR * 0.85, 1, 2.5, [8, 7]);
    beam(c, q.segs, RL5 + (lu - Q_REV) * 300, 1);
    pulses(c, q.segs, lu - Q_REV - 0.8, 1, 100);
    angArc(c, O, R.nFwd, R.t, rad, C_AR, 1, ease(seg(lu, Q_REV + 0.4, Q_REV + 0.8)));
    angVal(c, clamp01((lu - Q_REV - 0.6) / 0.3), O, R.nFwd, R.t, R.th2, C_AR, rad, dMax, R.th1);
    const aA = clamp01((lu - Q_REV - 0.8) / 0.4), col = faster ? C_FAST : C_SLOW;
    rich(c, aA, isEn() ? [['Into ', COL.white], [faster ? 'faster' : 'slower', col], [faster ? ' → away' : ' → toward', col]]
      : [['進入', COL.white], [faster ? '較快' : '較慢', col], [' → ', COL.white], [q.toward ? '偏向法線' : '偏離法線', col]], p.cx, PY1 + 28, col, 24, false);
  }
  function step5(c, s) {
    for (let i = 0; i < 3; i++) qPanel(c, s, i);
    top(c, 0.3 + 0.7 * s.k, '換你預測：偏向法線，還是偏離法線？（數字＝相對光速）', 'Your turn: toward or away from the normal? (numbers = relative speed)');
    rich(c, fin(s, 5, 14.0, 0.5), isEn()
      ? [['Big angle → ', COL.white], ['fast', C_FAST], [', small angle → ', COL.white], ['slow', C_SLOW], [': the faster side has the bigger angle', COL.white]]
      : [['大角', COL.white], ['快', C_FAST], ['、小角', COL.white], ['慢', C_SLOW], ['：光速快的那一側，角度比較大', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 檢查用（不影響畫面） ═══════════ */
  const sinCheck = R => {
    const pred = Math.asin(Math.min(1, Math.sin(R.th1 * DEG) * R.v2 / R.v1)) / DEG;
    return { th1: +R.th1.toFixed(3), th2: +R.th2.toFixed(3), th2bySin: +pred.toFixed(3), errDeg: +(R.th2 - pred).toFixed(6),
      v: [R.v1, R.v2], shown: [deg(R.th1), deg(R.th2)], bend: R.th2 < R.th1 ? 'toward' : 'away' };
  };
  window.OB2Snell = {
    refractDir, ray, med: MED, fit: FIT,
    rays: { s1: R1, s2: EX2, s3water: R3W, s3glass: R3G, s4rows: ROWS4, s5: Q5.map(q => q.R) },
    check: () => ({
      s1: sinCheck(R1), s1wrongDeg: +WRONG1.toFixed(3),
      s2: EX2.map(sinCheck), s3water: sinCheck(R3W), s3glass: sinCheck(R3G),
      s4: ROWS4.map(sinCheck), s4maxRefraction: +ROWS4[2].th2.toFixed(3), s4endIncidence: +TH4_END.toFixed(3),
      s5: Q5.map(q => Object.assign({ q: q.a + '→' + q.b, answer: q.toward ? 'toward' : 'away' }, sinCheck(q.R))),
      glassSmallerThanWater: R3G.th2 < R3W.th2
    })
  };

  W5.register('ob2_snell', {
    canvas: 'cvs-ob2_snell',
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
