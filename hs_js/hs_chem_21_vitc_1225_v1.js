/* hs_chem_21 分頁 5：從一錠藥丸到重量百分率（五步；純函式，u 為該步秒數）。顏色由 C21.tint、pH 由 C21.pHAcid 計算 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, clamp, num, lerp, rgba, css, tint, CLEAR,
    fitText, line, vec, circ, box, burette, flask, drop, ripple, stand} = C21;
  const {ease, rr, glow, hash} = W5, D = window.ChemDropper;
  const at = (u, a, len = 0.6) => ease((u - a) / len);          /* 從第 a 秒起淡入 */
  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };

  /* 例題數值：1.25 mmol 維生素 C 溶在 50 mL 水裡，0.10 M NaOH。
     12.50 mL 剛到當量點；最後一滴略過一點點（12.504 mL，讀數仍是 12.50），粉紅色才留得住 */
  const CA = 1.25 / 50, VA = 50, CB = 0.10, VEND = 12.504;
  const pH = V => C21.pHAcid('vitC', CA, VA, CB, V);
  const VITC = o, OTHER = '#b9c4be', TAB = '#f3e3c2', POWDER = '#f0dfba', STEEL = '#8ea59c';
  const lv = mL => 0.42 * mL / 50;                              /* 瓶中液高：50 mL → 0.42 */

  function frame(c, title, foot, a) {
    fitText(c, title, 480, 48, 28, w, 880);
    line(c, 35, 470, 925, 470, rgba(d, 0.34), 2);
    fade(c, a, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  function tick(c, x, z, s = 1) {
    c.save(); c.strokeStyle = g; c.lineWidth = 5 * s; c.lineCap = c.lineJoin = 'round'; c.beginPath();
    c.moveTo(x - 9 * s, z); c.lineTo(x - 2 * s, z + 7 * s); c.lineTo(x + 10 * s, z - 8 * s); c.stroke(); c.restore();
  }
  /* 藥錠側面：z＝底面 */
  function tablet(c, x, z, wd = 84, ht = 30) {
    c.save();
    const gr = c.createLinearGradient(0, z - ht, 0, z); gr.addColorStop(0, '#fff6df'); gr.addColorStop(1, '#cdb88e');
    rr(c, x - wd / 2, z - ht, wd, ht, ht * 0.42); c.fillStyle = gr; c.fill(); c.strokeStyle = '#fffaf0'; c.lineWidth = 2; c.stroke();
    line(c, x, z - ht + 3, x, z - ht + 10, '#a8946c', 2.5); c.restore();
  }

  /* ───────── 1 秤一錠 ───────── */
  const LAND = 3.1;
  function reading(u) {
    const q = u - LAND;
    if (q < 0) return 0;
    return [0.21, 0.43, 0.54, 0.48, 0.51][Math.floor(q / 0.16)] ?? 0.50;
  }
  function s1(c, u) {
    const X = 250, PAN = 262, press = 3 * at(u, LAND, 0.15), z = PAN + press;
    c.save(); c.fillStyle = '#3c564d'; rr(c, 40, 440, 420, 12, 5); c.fill(); c.restore();
    /* 天平：秤盤、支柱、機身、顯示幕 */
    c.save();
    let gr = c.createLinearGradient(X - 110, 0, X + 110, 0);
    [[0, '#d9e2dd'], [0.3, '#8d9d97'], [0.6, '#e6eeea'], [1, '#71827b']].forEach(q => gr.addColorStop(...q));
    box(c, X - 16, z + 10, 32, 34, '#dce8eb', '#71827b', 3, 2);
    c.fillStyle = gr; rr(c, X - 110, z, 220, 12, 6); c.fill(); c.strokeStyle = '#f3ffff'; c.lineWidth = 2; c.stroke();
    gr = c.createLinearGradient(0, 296, 0, 440); gr.addColorStop(0, '#5f7179'); gr.addColorStop(1, '#26353b');
    c.beginPath(); c.moveTo(X - 145, 296); c.lineTo(X + 145, 296); c.lineTo(X + 172, 440); c.lineTo(X - 172, 440); c.closePath();
    c.fillStyle = gr; c.fill(); c.strokeStyle = '#9eb0b6'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); c.restore();
    const v = reading(u), ok = u > LAND + 0.8;
    box(c, X - 105, 322, 210, 76, ok ? y : b, '#0b1a15', 8, ok ? 4 : 3);
    fitText(c, num(v, 2) + ' g', X, 362, 46, ok ? y : b, 200);
    [-1, 1].forEach(i => box(c, X + i * 60 - 22, 409, 44, 16, '#e5f2f5', '#8da0a7', 5, 1.5));
    /* 鑷子把藥錠放上秤盤，張開後離開 */
    const down = ease((u - 0.6) / (LAND - 0.6)), open = ease((u - LAND - 0.15) / 0.3), up = ease((u - LAND - 0.5) / 1), ty = lerp(128, PAN, down) + press;
    tablet(c, X, ty);
    fade(c, 1 - up, () => {
      const jz = ty - 16 - 90 * up;
      c.save(); c.strokeStyle = '#cfdad5'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round';
      [-1, 1].forEach(i => { c.beginPath(); c.moveTo(X + i * (45 + 12 * open), jz + 6); c.quadraticCurveTo(X + i * (62 + 14 * open), jz - 24, X + i * 1.5, Math.max(74, jz - 118)); c.stroke(); });
      c.restore();
    });
    fade(c, 1 - at(u, 2.6, 0.5), () => fitText(c, tr('一錠藥', 'One tablet'), X + 85, 116, 24, w, 160, 'left'));

    /* 放大：藥錠裡混著兩種東西，比例還不知道 */
    const a = at(u, 4.3), R = 118 * a, ox = 690, oz = 212;
    fade(c, a, () => {
      c.beginPath(); c.moveTo(X + 40, PAN - 14); c.lineTo(ox - R * 0.72, oz - R * 0.68); c.lineTo(ox - R * 0.72, oz + R * 0.68); c.closePath(); c.fillStyle = rgba(b, 0.14); c.fill();
      circ(c, ox, oz, R, rgba(b, 0.75), 3, false, '#12342f');
      c.save(); c.beginPath(); c.arc(ox, oz, Math.max(1, R - 3), 0, C21.TAU); c.clip();
      const hot = 0.5 + 0.5 * Math.sin((u - 5) * 3);
      for (let i = 0; i < 132; i++) {
        const row = Math.floor(i / 12), px = ox - 121 + (i % 12) * 22 + (row % 2) * 11 + 4 * (hash(i) - 0.5), pz = oz - 110 + row * 22 + 4 * (hash(i + 400) - 0.5);
        const isC = hash(i + 90) < 0.44, q = at(u, 4.5 + 2 * hash(i + 700), 0.4);
        if (q > 0.02) { c.beginPath(); c.arc(px, pz, 9.6 * q, 0, C21.TAU); c.fillStyle = isC ? rgba(VITC, 0.78 + 0.22 * hot) : rgba(OTHER, 0.62); c.fill(); }
      }
      c.restore();
    });
    fade(c, at(u, 6.1), () => { circ(c, 505, 372, 10, VITC, 1, false, VITC); fitText(c, tr('維生素 C：有幾克？', 'Vitamin C: how many grams?'), 526, 373, 26, VITC, 395, 'left'); });
    fade(c, at(u, 6.7), () => { circ(c, 505, 418, 10, OTHER, 1, false, OTHER); fitText(c, tr('其他：讓藥粉能壓成錠的材料', 'Others: material that holds it together'), 526, 419, 24, OTHER, 400, 'left'); });
    frame(c, tr('先秤整錠藥的質量', 'First weigh the whole tablet'),
      tr('整錠 0.50 g，裡面不全是維生素 C', 'The tablet is 0.50 g, but not all of it is vitamin C'), at(u, 7.3));
  }

  /* ───────── 2 磨粉溶解 ───────── */
  const FX = 480, FL = {x: FX, base: 447, wd: 200, ht: 184}, MOUTH = 263, LIP = [FX - 3, 240];
  const MR = 66, MD = 62, HOME = [165, 352];                    /* 研缽：內半徑、內深、平放時缽口中心 */
  const BOWL = Array.from({length: 25}, (_, i) => { const a = Math.PI * i / 24; return [MR * Math.cos(a), MD * Math.sin(a)]; });
  const area = P => { let s = 0; P.forEach(([x, z], i) => { const [X, Z] = P[(i + 1) % P.length]; s += x * Z - X * z; }); return Math.abs(s) / 2; };
  /* 半平面裁切：留下 nx·x + nz·z ≥ q 的部分 */
  function cut(P, nx, nz, q) {
    const out = [], f = ([x, z]) => nx * x + nz * z - q;
    P.forEach((A, i) => {
      const B = P[(i + 1) % P.length], fa = f(A), fb = f(B);
      if (fa >= 0) out.push(A);
      if (fa * fb < 0) { const t = fa / (fa - fb); out.push([lerp(A[0], B[0], t), lerp(A[1], B[1], t)]); }
    });
    return out;
  }
  const A0 = 0.17 * area(BOWL), SLOPE = 0.38;                   /* 藥粉量；粉堆斜面約 22° */
  /* 缽傾斜 ang 時（在缽的座標裡）斜面的法線 */
  const normal = (ang, s) => { const q = Math.PI / 2 + s - ang; return [Math.cos(q), Math.sin(q)]; };
  /* 剩 A 的粉：斜面剛好通過缽口右緣時的傾角 */
  function tiltFor(A) {
    let lo = 0.4, hi = 2;
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, n = normal(m, SLOPE); if (area(cut(BOWL, ...n, n[0] * MR)) > A) lo = m; else hi = m; }
    return lo;
  }
  const TILT0 = tiltFor(A0);
  function pile(A, ang, s) {
    const n = normal(ang, s); let lo = -100, hi = 100;
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (area(cut(BOWL, ...n, m)) > A) lo = m; else hi = m; }
    return cut(BOWL, ...n, lo);
  }
  function mortar(c, x, z, ang, A, s, inside) {
    c.save(); c.translate(x, z); c.rotate(ang);
    const gr = c.createLinearGradient(-MR, 0, MR, 0); gr.addColorStop(0, '#f4f7f5'); gr.addColorStop(0.55, '#cfd8d4'); gr.addColorStop(1, '#93a39d');
    box(c, -36, MD + 10, 72, 15, '#f3ffff', '#aebbb5', 4, 2);
    c.fillStyle = gr;
    c.beginPath(); c.moveTo(MR + 13, 0); c.ellipse(0, 0, MR + 13, MD + 15, 0, 0, Math.PI); c.lineTo(-MR, 0); c.ellipse(0, 0, MR, MD, 0, Math.PI, 0, true); c.closePath(); c.fill();
    c.strokeStyle = '#f8fffc'; c.lineWidth = 2; c.stroke();
    if (A > 1) {
      const P = pile(A, ang, s); c.beginPath(); P.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.closePath(); c.fillStyle = POWDER; c.fill();
      c.save(); c.clip(); c.fillStyle = '#c9b283';
      for (let i = 0; i < 90; i++) c.fillRect(lerp(-MR, MR, hash(i)), MD * hash(i + 50), 2.5, 2.5);
      c.restore();
    }
    if (inside) inside();
    c.restore();
  }
  function pestle(c, x, z, lean) {
    c.save(); c.translate(x, z); c.rotate(lean);
    const gr = c.createLinearGradient(-14, 0, 14, 0); gr.addColorStop(0, '#fbfffd'); gr.addColorStop(1, '#94a49e');
    c.fillStyle = gr; c.strokeStyle = '#f8fffc'; c.lineWidth = 2; c.beginPath();
    c.moveTo(-15, -14); c.quadraticCurveTo(-15, 0, 0, 0); c.quadraticCurveTo(15, 0, 15, -14); c.quadraticCurveTo(14, -30, 7, -42);
    c.lineTo(9, -138); c.quadraticCurveTo(0, -150, -9, -138); c.lineTo(-7, -42); c.quadraticCurveTo(-14, -30, -15, -14); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  /* 洗瓶：尖口垂直朝下，停在瓶口正上方 */
  function washBottle(c, dx, left, sq) {
    const x = 335 + dx, T = FX + dx;
    c.save(); c.lineJoin = c.lineCap = 'round';
    const pipe = (col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x, 236); c.lineTo(x, 108); c.quadraticCurveTo(x, 90, x + 18, 90); c.lineTo(T - 18, 90); c.quadraticCurveTo(T, 90, T, 108); c.lineTo(T, 246); c.stroke(); };
    const body = () => { const i = 9 * sq; c.beginPath(); c.moveTo(x - 24, 138); c.quadraticCurveTo(x - 44, 142, x - 44, 160); c.quadraticCurveTo(x - 44 + 2 * i, 205, x - 44, 252); c.lineTo(x + 44, 252); c.quadraticCurveTo(x + 44 - 2 * i, 205, x + 44, 160); c.quadraticCurveTo(x + 44, 142, x + 24, 138); c.closePath(); };
    body(); c.fillStyle = 'rgba(200,235,250,0.14)'; c.fill();
    c.save(); body(); c.clip(); c.fillStyle = 'rgba(120,205,245,0.45)'; c.fillRect(x - 46, lerp(236, 162, left), 92, 100); c.restore();
    pipe('#e8f6fb', 8); pipe('#3e6f80', 4);
    body(); c.strokeStyle = rgba(w, 0.85); c.lineWidth = 2.5; c.stroke();
    box(c, x - 26, 122, 52, 18, '#bfe6ff', '#2c6f8f', 5, 2); c.restore();
    fitText(c, tr('水', 'Water'), x - 56, 200, 24, w, 80, 'right');
  }
  const T2 = {grind: 0.8, ground: 3, lift: 3.2, tip: 4.2, pour: 4.5, poured: 5.8, back: 6, water: 7, full: 8.4, stir: 8.5, still: 9.7, D1: 10.35, D2: 11.05};
  function s2(c, u) {
    const {grind, ground, lift, tip, pour, poured, back, water, full, stir, still, D1, D2} = T2, FALLP = 0.42;
    c.save(); c.fillStyle = '#3c564d'; rr(c, 60, 448, 540, 10, 4); c.fill(); c.restore();
    /* 搖勻：整瓶在桌上小幅左右晃 */
    const sh = Math.sin(clamp((u - stir) / (still - stir)) * Math.PI), wob = sh * Math.sin((u - stir) * 13), fx = FX + 9 * wob;
    const ml = 50 * clamp((u - water - 0.25) / (full - water)), inp = clamp((u - pour - FALLP) / (poured - pour)), dis = ease((u - water - 0.5) / (still - water - 0.7));
    const F = flask(c, {...FL, x: fx, level: lv(ml), color: CLEAR, swirl: 0.1 * wob});
    /* 瓶底的藥粉；加水後散開、溶解 */
    if (inp > 0 && dis < 1) {
      c.save(); c.globalAlpha *= 1 - dis; c.fillStyle = POWDER; c.beginPath();
      c.moveTo(fx - 62 * Math.sqrt(inp) - 22 * dis, 443); c.quadraticCurveTo(fx, 443 - 46 * inp * (1 - 0.6 * dis), fx + 62 * Math.sqrt(inp) + 22 * dis, 443); c.closePath(); c.fill(); c.restore();
    }
    if (ml > 0) for (let i = 0; i < 46; i++) {
      const q = clamp((u - water - 0.4 - 1.2 * hash(i)) / 1.4); if (q <= 0 || q >= 1) continue;
      const z = lerp(438, F.surfaceY + 9, hash(i + 30) * Math.sin(q * Math.PI * 0.75)), r = (F.halfAt(z) - 14) * Math.sin(i * 2.4 + u * 2.6);
      c.fillStyle = rgba(POWDER, 0.9 * (1 - q)); c.beginPath(); c.arc(fx + r, z, 3 * (1 - 0.6 * q), 0, C21.TAU); c.fill();
    }
    /* 藥粉從缽口直直落進瓶裡 */
    if (u > pour && u < poured + FALLP) for (let i = 0; i < 130; i++) {
      const q = (u - pour - (poured - pour) * i / 130) / FALLP; if (q <= 0 || q >= 1) continue;
      c.fillStyle = i % 3 ? POWDER : '#d3bd90'; c.beginPath(); c.arc(LIP[0] + 4 + 13 * (hash(i) - 0.5) * (0.5 + q), lerp(LIP[1] + 2, 438, q * (0.3 + 0.7 * q)), 2 + 1.2 * hash(i + 9), 0, C21.TAU); c.fill();
    }
    /* 研缽 */
    const g1 = clamp((u - grind) / (ground - grind)), A = A0 * (u < pour ? ease(g1) : 1 - clamp((u - pour) / (poured - pour)));
    const mv = ease((u - lift) / 1.0) * (1 - ease((u - back) / 0.9)), pourA = tiltFor(Math.max(1, A));
    const ang = u < pour ? TILT0 * at(u, tip - 0.55, 0.85) : u < back ? pourA : pourA * (1 - ease((u - back) / 0.7));
    const lx = lerp(HOME[0] + MR, LIP[0], mv), lz = lerp(HOME[1], LIP[1], mv) - 40 * Math.sin(Math.PI * mv) * (u < poured ? 1 : 0.4);
    const osc = Math.sin((u - grind) * 9.5) * clamp(g1 * 8) * (1 - at(u, ground - 0.1, 0.25));
    const s = u < lift ? 0 : u < pour ? SLOPE * at(u, tip - 0.55, 0.85) : u < poured ? SLOPE : 0;
    mortar(c, lx - MR * Math.cos(ang), lz - MR * Math.sin(ang), ang, A, s, () => {
      if (u < grind + 0.02) tablet(c, 0, MD - 4, 68, 24);
      else if (g1 < 0.92) for (let i = 0; i < 9; i++) {         /* 碎塊越磨越小 */
        const r = 12 * (1 - g1) * (0.7 + 0.6 * hash(i)), x = (i - 4) * 8.5 * (0.6 + g1 * 0.5) + 9 * osc * (hash(i + 5) - 0.2), z = MD * Math.sqrt(1 - (x / MR) ** 2) - r - 11 * g1 * hash(i + 3);
        c.save(); c.translate(x, z); c.rotate(i * 1.3 + osc); c.fillStyle = TAB; c.strokeStyle = '#a8946c'; c.lineWidth = 1.2; c.beginPath();
        for (let j = 0; j < 5; j++) c.lineTo(r * Math.cos(j * 1.257) * (0.8 + 0.4 * hash(i * 5 + j)), r * Math.sin(j * 1.257)); c.closePath(); c.fill(); c.stroke(); c.restore();
      }
    });
    const ph = ease(u / (grind)), pu = ease((u - ground - 0.05) / 0.5);
    fade(c, 1 - pu, () => pestle(c, HOME[0] + 25 * osc, HOME[1] + lerp(-40, 35, ph) + 17 * ease((u - grind) / 0.2) - 5 * Math.abs(osc) - 90 * pu, 0.24 + 0.1 * osc));
    fade(c, 1 - at(u, lift - 0.2, 0.3), () => fitText(c, tr('研缽和杵', 'Mortar and pestle'), 240, 236, 24, w, 200, 'left'));
    /* 加水 */
    const wa = at(u, water - 0.6, 0.5) * (1 - at(u, full + 0.05, 0.4)), run = clamp((u - water) / 0.25), endq = clamp((u - full) / 0.25);
    fade(c, wa, () => washBottle(c, -40 * (1 - wa), 1 - 0.55 * ml / 50, clamp((u - water + 0.2) / 0.2) * (1 - endq)));
    if (run > 0 && endq < 1) {
      c.save(); c.strokeStyle = 'rgba(150,220,250,0.85)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
      c.moveTo(FX, lerp(248, F.surfaceY, endq)); c.lineTo(FX, lerp(248, F.surfaceY, run)); c.stroke(); c.restore();
      if (run >= 1) [0, 0.33, 0.66].forEach(q => ripple(c, FX, F.surfaceY, (u * 2 + q) % 1));
    }
    /* 酚酞兩滴 */
    const da = at(u, still - 0.1, 0.4);
    fade(c, da, () => {
      const q = [D1, D2].map(l => (u - l) / 0.8 + D.SPLASH).find(v => v > 0 && v < 1);
      D.draw(c, {x: FX, y: 248, scale: 1.4, hw: 5.5, len: 52, fill: 0.7 - 0.12 * [D1, D2].filter(l => u > l - 0.3).length, col: 'rgba(225,240,248,0.6)', squeeze: q === undefined ? 0 : D.squeezeAt(q)});
      fitText(c, tr('酚酞', 'Phenolphthalein'), FX - 28, 180, 24, w, 190, 'right');
    });
    [D1, D2].forEach(l => D.drip(c, {x: FX, tipY: 248, surfY: F.surfaceY, q: (u - l) / 0.8 + D.SPLASH, col: 'rgba(235,246,252,0.95)'}));
    /* 右側：四個動作 */
    const n2 = (u > D1 ? 1 : 0) + (u > D2 ? 1 : 0);
    [[tr('磨成粉末', 'Crush to powder'), 0, lift], [tr('倒進錐形瓶', 'Tip into the flask'), lift, back],
      [tr('加水 50 mL 搖勻', 'Add 50 mL water'), back, still], [tr('酚酞 ', 'Indicator: ') + n2 + tr(' 滴', n2 === 1 ? ' drop' : ' drops'), still, D2 + 0.2]].forEach(([t, a, z], i) => {
      const on = u >= a && u < z, ok = u >= z, Y = 88 + i * 90;
      box(c, 640, Y, 285, 66, on ? y : ok ? g : rgba(d, 0.4), '#13352e', 12, on ? 4 : 2);
      fitText(c, t, 658, Y + 34, 25, on ? y : ok ? w : d, 215, 'left');
      if (ok) tick(c, 898, Y + 34);
    });
    frame(c, tr('磨成粉，溶進水裡，加指示劑', 'Crush, dissolve, add the indicator'),
      tr('維生素 C 溶在水裡是酸性，酚酞現在是無色', 'Vitamin C makes the water acidic: phenolphthalein is colourless'), at(u, 11.2, 0.4));
  }

  /* ───────── 3 滴到終點 ─────────
     segs＝[起秒, 迄秒, 起 mL, 迄 mL, 液滴間隔]；起秒＝第一滴落到液面；間隔 0＝只有一滴 */
  const SEG = [[0.9, 3.4, 0, 11, 0.19], [3.8, 5.8, 11, 12.3, 0.5], [6.4, 6.6, 12.3, 12.35, 0], [7.35, 7.55, 12.35, 12.4, 0], [8.3, 8.5, 12.4, 12.45, 0], [9.25, 9.45, 12.45, VEND, 0]];
  const LANDS = SEG.flatMap(([a, z, v0, v1, per]) => (per ? Array.from({length: Math.ceil((z - a) / per - 1e-6)}, (_, i) => a + i * per) : [a]).map(l => ({l, v: per ? lerp(v0, v1, (l - a) / (z - a)) : v1})));
  const LAST = 9.25, BX = 150;
  const vol = u => { let v = 0; for (const [a, z, v0, v1] of SEG) if (u > a) v = lerp(v0, v1, clamp((u - a) / (z - a))); return v; };
  /* 粉紅閃現：越接近終點，範圍越大、消失越慢；顏色＝滴落處局部變鹼的酚酞色 */
  const near = v => clamp((v - 9.5) / 3) ** 2;
  const PINK = tint('pp', 10);
  function clouds(c, x, z, u, scale) {
    LANDS.forEach(({l, v}) => {
      const t = u - l, last = l === LAST, n = near(v), life = last ? 1.1 : lerp(0.2, 0.85, n); if (t <= 0 || t >= life) return;
      const q = t / life, R = (last ? 90 + 330 * q : lerp(18, 86, n) * (0.45 + 0.75 * q)) * scale, a = (last ? 0.85 : 0.8) * (1 - q);
      for (let i = 0; i < 5; i++) {
        const an = i * 1.257 + 2.4 * q, m = i ? R * 0.45 : 0, X = x + m * Math.cos(an) * 1.5, Z = z + R * 0.45 + m * 0.6 * Math.sin(an), gr = c.createRadialGradient(X, Z, 0, X, Z, R * 0.7);
        gr.addColorStop(0, css(PINK, a * 0.75)); gr.addColorStop(1, css(PINK, 0)); c.fillStyle = gr; c.fillRect(X - R, Z - R, 2 * R, 2 * R);
      }
    });
  }
  function s3(c, u) {
    const V = vol(u), FALL = 0.55, P = {x: 330, y: 75, wd: 595, ht: 250};
    const T = tint('pp', pH(u > LAST ? lerp(12.45, VEND, ease((u - LAST) / 0.9)) : V)), end = u > LAST + 0.9;
    stand(c, {rodX: 45, top: 72, base: 449, buretteX: BX, clampY: 215});
    const open = Math.max(...LANDS.map(({l}) => clamp(1 - Math.abs(u - l + FALL * 0.75) / 0.16)), u > 0.4 && u < 3 ? 1 : 0);
    const B = burette(c, {x: BX, top: 95, len: 120, used: V, max: 25, open, marks: 10});
    if (end) glow(c, BX, 410, 110, k, 0.3 * (1 - clamp((u - LAST - 0.9) / 1.2)));
    const F = flask(c, {x: BX, base: 447, wd: 170, ht: 152, level: lv(50 + V), color: T, swirl: 0.05 * Math.sin(u * 6) * (1 - at(u, 10.4))});
    c.save(); c.beginPath(); c.moveTo(BX - F.halfAt(F.surfaceY) + 3, F.surfaceY - 3); c.lineTo(BX + F.halfAt(F.surfaceY) - 3, F.surfaceY - 3); c.lineTo(BX + 81, 436); c.lineTo(BX + 50, 445); c.lineTo(BX - 50, 445); c.lineTo(BX - 81, 436); c.closePath(); c.clip();
    clouds(c, BX, F.surfaceY, u, 0.42); c.restore();
    LANDS.forEach(({l}) => { drop(c, BX, B.tipY, F.surfaceY, 1 - (l - u) / FALL); ripple(c, BX, F.surfaceY, (u - l) / 0.6); });
    fitText(c, num(V, 2) + ' mL', BX + 27, clamp(B.level, 97, 160), 24, w, 130, 'left');
    fitText(c, 'NaOH', BX + 30, 220, 22, b, 120, 'left'); fitText(c, '0.10 M', BX + 30, 247, 22, b, 120, 'left');

    /* 放大圖：液滴落點 */
    const X = 627, S = 160;
    c.beginPath(); c.moveTo(196, F.surfaceY + 2); c.lineTo(P.x + 1, 292); c.lineTo(P.x + 1, 316); c.closePath(); c.fillStyle = rgba(b, 0.2); c.fill();
    box(c, P.x, P.y, P.wd, P.ht, null, '#0f2a24', 16);
    c.save(); rr(c, P.x + 2, P.y + 2, P.wd - 4, P.ht - 4, 15); c.clip();
    c.fillStyle = css(T, Math.max(0.2, T.a)); c.fillRect(P.x, S, P.wd, 200);
    c.save(); c.beginPath(); c.rect(P.x, S, P.wd, 200); c.clip(); clouds(c, X, S, u, 1.15); c.restore();
    line(c, P.x, S, P.x + P.wd, S, css(T, Math.min(1, T.a + 0.45)), 3);
    line(c, X - 10, 70, X - 6, 104, rgba(w, 0.85), 3); line(c, X + 10, 70, X + 6, 104, rgba(w, 0.85), 3);
    LANDS.forEach(({l}) => {
      const q = 1 - (l - u) / 0.4;
      if (q > 0 && q < 1) { c.save(); c.translate(X, lerp(112, S, clamp((q - 0.4) / 0.6) ** 2)); c.scale(1.7, 1.7); drop(c, 0, -5, -5, 0.36); c.restore(); }
      const r = (u - l) / 0.7; if (r > 0 && r < 1) { c.save(); c.strokeStyle = rgba(w, 0.6 * (1 - r)); c.lineWidth = 2.5; c.beginPath(); c.ellipse(X, S + 2, 15 + 110 * r, 3 + 9 * r, 0, 0, C21.TAU); c.stroke(); c.restore(); }
    });
    c.restore(); box(c, P.x, P.y, P.wd, P.ht, end ? k : rgba(b, 0.65), null, 16, end ? 4 : 2.5);
    fitText(c, tr('放大圖', 'Zoom'), P.x + 14, P.y + 22, 22, d, 120, 'left');
    /* 現在怎麼滴 */
    [[0.4, 3.5, tr('滴快一點', 'Drip quickly'), b], [3.5, 6, tr('接近終點：放慢', 'Getting close: slow down'), y], [6, LAST - 0.3, tr('一次只加一滴', 'One drop at a time'), y], [LAST + 0.7, 99, tr('粉紅留住：停！', 'Pink stays: stop!'), k]].forEach(([a, z, t, col]) =>
      fade(c, at(u, a, 0.25) * (1 - at(u, z - 0.25, 0.25)), () => fitText(c, t, P.x + P.wd - 14, P.y + 24, 26, col, 262, 'right')));
    fade(c, at(u, 6.5, 0.4) * (1 - at(u, LAST - 0.1, 0.3)), () => W5.label(c, tr('粉紅一閃，又消失', 'A flash of pink, then gone'), X, 302, w, 24));
    fade(c, at(u, LAST + 1), () => W5.label(c, tr('搖一搖，粉紅色也不消失', 'Swirl it: the pink does not fade'), X, 250, w, 26));

    /* 瓶中剩下的維生素 C ＝ 1 − V/12.5 */
    const left = clamp(1 - V / 12.5), used = u > LAST + 0.3;
    fitText(c, tr('瓶中剩下的維生素 C', 'Vitamin C left in the flask'), P.x, 350, 24, VITC, 420, 'left');
    fitText(c, used ? tr('用完了', 'all used up') : left < 0.03 ? tr('只剩一點點', 'only a trace') : '', P.x + P.wd, 350, 24, used ? y : w, 180, 'right');
    box(c, P.x, 370, P.wd, 28, used ? y : rgba(VITC, 0.7), '#0b1a15', 8, 2.5);
    if (!used) { c.save(); rr(c, P.x + 3, 373, P.wd - 6, 22, 6); c.clip(); c.fillStyle = VITC; c.fillRect(P.x + 3, 373, Math.max(4, (P.wd - 6) * left), 22); c.restore(); }
    fitText(c, used ? tr('OH⁻ 沒有酸可以反應了，溶液變成鹼性', 'No acid is left for OH⁻, so the solution turns basic') : tr('還有維生素 C，就會把滴進來的 OH⁻ 用掉', 'While vitamin C remains, it uses up the added OH⁻'), X, 432, 24, w, 595);
    frame(c, tr('越接近終點，滴得越慢', 'The closer to the end point, the slower the drops'),
      tr('最後一滴讓粉紅色留住，就是滴定終點', 'The last drop makes the pink stay: this is the end point'), at(u, LAST + 1.2));
  }

  /* ───────── 4 讀出用量 ───────── */
  function s4(c, u) {
    const v = 12.5 * ease((u - 2.6) / 3), X = 110, P = {x: 225, y: 80, wd: 360, ht: 372}, Z = 266, S = 150, TX = 355, H = 82;
    const fin = u > 5.7;
    const B = burette(c, {x: X, top: 108, len: 255, used: v, max: 25, marks: 5, open: u > 2.6 && u < 5.5 ? 1 : 0});
    if (u > 2.6 && u < 5.5) line(c, X, B.tipY, X, 466, 'rgba(150,220,250,0.85)', 4);
    /* 放大框：從小滴定管的液面拉出來 */
    box(c, X - 19, B.level - 14, 38, 28, y, null, 6, 3);
    c.beginPath(); c.moveTo(X + 19, B.level - 14); c.lineTo(P.x, P.y + 14); c.lineTo(P.x, P.y + P.ht - 14); c.lineTo(X + 19, B.level + 14); c.closePath(); c.fillStyle = rgba(y, 0.09); c.fill();
    box(c, P.x, P.y, P.wd, P.ht, null, '#0f2a24', 16);
    c.save(); rr(c, P.x + 2, P.y + 2, P.wd - 4, P.ht - 4, 15); c.clip();
    /* 液體＋凹的彎月面，最低點在 Z */
    const curve = () => { c.moveTo(TX - H, Z - 34); c.bezierCurveTo(TX - H + 14, Z - 8, TX - 38, Z, TX, Z); c.bezierCurveTo(TX + 38, Z, TX + H - 14, Z - 8, TX + H, Z - 34); };
    c.fillStyle = 'rgba(130,205,240,0.42)'; c.beginPath(); curve(); c.lineTo(TX + H, 460); c.lineTo(TX - H, 460); c.closePath(); c.fill();
    c.strokeStyle = w; c.lineWidth = 4; c.beginPath(); curve(); c.stroke();
    [-1, 1].forEach(i => line(c, TX + i * H, 70, TX + i * H, 460, rgba(w, 0.85), 4));
    line(c, TX - H + 12, 70, TX - H + 12, 460, rgba(w, 0.2), 5);
    /* 刻度：每小格 0.1 mL，數字往下變大 */
    for (let i = Math.max(0, Math.ceil((v - 1.35) * 10)); i <= (v + 1.35) * 10; i++) {
      const z = Z + (i / 10 - v) * S, big = i % 10 === 0, mid = i % 5 === 0;
      line(c, TX + H, z, TX + H - (big ? 62 : mid ? 44 : 26), z, rgba(w, big ? 0.95 : 0.7), big ? 3.5 : 2.5);
      if (big) fitText(c, String(i / 10), TX + H + 14, z, 32, w, 60, 'left');
    }
    c.restore(); box(c, P.x, P.y, P.wd, P.ht, y, null, 16, 3);
    /* 刻度方向 */
    fade(c, at(u, 0.5), () => vec(c, 545, 130, 545, 130 + 270 * at(u, 0.5, 1.6), b, 5));
    /* 視線：和彎月面最低處等高 */
    const e = Math.max(at(u, 0.9) * (1 - at(u, 2.4, 0.3)), at(u, 5.8));
    fade(c, e, () => {
      c.save(); c.strokeStyle = y; c.lineWidth = 3; c.setLineDash([10, 7]); c.beginPath(); c.moveTo(638, Z);
      if (v < 0.1) { c.lineTo(TX + H + 38, Z); c.moveTo(TX + H + 8, Z); }        /* 讓開數字 0 */
      c.lineTo(lerp(TX + H + 8, TX - H + 6, e), Z); c.stroke(); c.restore();
      c.save(); c.translate(668, Z); c.strokeStyle = w; c.lineWidth = 3; c.beginPath(); c.moveTo(-27, 0); c.quadraticCurveTo(0, -26, 27, 0); c.quadraticCurveTo(0, 26, -27, 0); c.closePath(); c.fillStyle = '#f6f3ea'; c.fill(); c.stroke();
      c.beginPath(); c.arc(-7, 0, 10, 0, C21.TAU); c.fillStyle = '#28465a'; c.fill(); c.restore();
      fitText(c, tr('平視最低處', 'Eye level with'), 708, Z - (LANG === 'en' ? 14 : 0), 24, y, 215, 'left');
      if (LANG === 'en') fitText(c, 'the lowest point', 708, Z + 14, 24, y, 215, 'left');
    });
    fitText(c, tr('數字往下變大', 'Numbers grow downward'), 610, 98, 24, b, 315, 'left');
    /* 右欄：起點、終點、用量 */
    const card = (Y, t, s, a, col) => fade(c, a, () => { box(c, 610, Y, 315, 58, col, '#13352e', 12, 3); fitText(c, t, 626, Y + 30, 24, w, 130, 'left'); fitText(c, s, 911, Y + 30, 30, col, 165, 'right'); });
    card(126, tr('起點', 'Start'), '0.00 mL', at(u, 1.2), b);
    card(318, fin ? tr('終點', 'End') : tr('正在下降', 'Falling'), num(v, 2) + ' mL', at(u, 2.6), fin ? y : d);
    fade(c, at(u, 7.2), () => {
      box(c, 610, 392, 315, 60, y, '#2b3520', 12, 4);
      fitText(c, '12.50 − 0.00 = 12.50 mL', 767, 423, 25, y, 296);
    });
    frame(c, tr('讀滴定管：看彎月面最低處', 'Read the burette at the lowest point of the meniscus'),
      tr('終點讀數減起點讀數，NaOH 用了 12.50 mL', 'End reading minus start reading: 12.50 mL of NaOH used'), at(u, 7.8));
  }

  /* ───────── 5 換算百分率 ───────── */
  function s5(c, u) {
    const W = [130, 206, 112, 112], G = 107, xs = []; let x = 39; W.forEach(q => { xs.push(x); x += q + G; });
    const t = [0.4, 2.2, 4.6, 7], Y = 122, Hh = 64;
    const val = i => ease((u - t[i]) / 0.9);
    const cell = [
      [tr('體積', 'Volume'), num(12.5 * val(0), 1) + ' mL', b],
      [tr('莫耳數', 'Moles'), num(1.25 * val(1), 2) + ' × 10⁻³ mol', w],
      [tr('質量', 'Mass'), num(0.22 * val(2), 2) + ' g', VITC],
      [tr('百分率', 'Percent'), num(44 * val(3), 0) + '%', y]];
    const op = ['× 0.10 M', '× 176', '÷ 0.50 g'];
    cell.forEach(([h, s, col], i) => {
      fade(c, at(u, t[i], 0.3), () => {
        const hot = u < (t[i + 1] || 9) - 0.6;
        fitText(c, h, xs[i] + W[i] / 2, 98, 24, col, W[i] + 40);
        box(c, xs[i], Y, W[i], Hh, col, i === 3 ? '#2b3520' : '#13352e', 12, hot ? 4.5 : 2.5);
        fitText(c, s, xs[i] + W[i] / 2, Y + Hh / 2 + 1, i === 3 ? 40 : 28, col, W[i] - 14);
      });
      if (i < 3) {
        const a = xs[i] + W[i] + 8, q = clamp((u - t[i + 1] + 0.75) / 0.75);
        fade(c, at(u, t[i + 1] - 0.9, 0.3), () => { fitText(c, op[i], a + (G - 16) / 2, Y + 8, 22, w, G + 6); vec(c, a, Y + 38, a + (G - 16) * ease(q), Y + 38, d, 5); });
      }
    });
    fade(c, at(u, 2.9), () => fitText(c, tr('1 mol 維生素 C 只和 1 mol OH⁻ 反應，兩者莫耳數相等', '1 mol of vitamin C reacts with 1 mol of OH⁻: equal moles'), 480, 222, 24, g, 890));
    fade(c, at(u, 5.4), () => fitText(c, tr('維生素 C 的莫耳質量是 176 g/mol', 'Molar mass of vitamin C: 176 g/mol'), 480, 258, 24, VITC, 890));

    /* 整錠藥切成兩部分 */
    const L = 80, WB = 800, Z = 322, HB = 74, m = 0.22 * val(2) / 0.5, split = at(u, 7.2, 0.8), xc = L + WB * m;
    line(c, L, 300, L, 312, d, 2); line(c, L + WB, 300, L + WB, 312, d, 2); line(c, L, 306, 400, 306, d, 2); line(c, 560, 306, L + WB, 306, d, 2);
    fitText(c, tr('藥錠 0.50 g', 'Tablet 0.50 g'), 480, 303, 24, w, 155);
    c.save(); rr(c, L, Z, WB, HB, 32); c.clip();
    let gr = c.createLinearGradient(0, Z, 0, Z + HB); gr.addColorStop(0, '#dfe6e2'); gr.addColorStop(1, '#96a59e');
    c.fillStyle = gr; c.fillRect(L, Z, WB, HB);
    fade(c, 1 - split, () => { gr = c.createLinearGradient(0, Z, 0, Z + HB); gr.addColorStop(0, '#fff6df'); gr.addColorStop(1, '#cdb88e'); c.fillStyle = gr; c.fillRect(L, Z, WB, HB); });
    if (m > 0) { gr = c.createLinearGradient(0, Z, 0, Z + HB); gr.addColorStop(0, '#ffa670'); gr.addColorStop(1, '#ee6f30'); c.fillStyle = gr; c.fillRect(L, Z, xc - L, HB); }
    c.restore();
    if (m > 0.01) line(c, xc, Z, xc, Z + HB, '#0d201a', 4);
    box(c, L, Z, WB, HB, '#fffaf0', null, 32, 3);
    const DK = '#0d201a', r = 0.44 * WB;
    fade(c, at(u, 5.2), () => fitText(c, tr('維生素 C', 'Vitamin C') + (split > 0.5 ? ' 44%' : ''), L + r / 2, Z + 38, 28, DK, r - 30));
    fade(c, split, () => fitText(c, tr('其他 56%', 'Others 56%'), L + r + (WB - r) / 2, Z + 38, 28, DK, 400));
    fade(c, at(u, 5.4), () => fitText(c, '0.22 g', L + r / 2, 424, 26, VITC, 300));
    fade(c, at(u, 7.8), () => fitText(c, tr('賦形劑：不和 NaOH 反應', 'Fillers: do not react with NaOH'), L + r + (WB - r) / 2, 424, 24, OTHER, 460));
    if (u > 8 && u < 9.4) glow(c, xs[3] + 62, Y + 32, 110, y, 0.4 * Math.sin((u - 8) / 1.4 * Math.PI));
    frame(c, tr('從 12.5 mL 算到 44%', 'From 12.5 mL to 44%'),
      tr('體積 → 莫耳數 → 質量 → 百分率：這錠有 44% 是維生素 C', 'Volume → moles → mass → percent: 44% is vitamin C'), at(u, 8.8));
  }

  const S = [s1, s2, s3, s4, s5];
  C21.mount('vitc', (c, {n, u}) => S[n - 1](c, u), [9, 12, 12, 10, 11]);
})();
