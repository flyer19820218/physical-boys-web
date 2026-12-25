/* hs_chem_21（酸鹼滴定與指示劑）共用：化學計算＋滴定器材畫法。動畫與動手做都用這一套。 */
W5.mode = 'step';   /* 學生模式：一次播一步 */
(() => { const reg = W5.register; W5.register = (name, spec) => { const draw = spec.draw, starts = []; let total = 0; spec.steps.forEach(d => { starts.push(total); total += d; }); reg(name, {...spec, draw(c, s) { draw(c, s); AnimBar.draw(c, 960, starts, total, s.t); }}); }; })();
window.C21 = (() => {
  'use strict';
  const {COL, rgba, lerp, arrow} = W5;
  const {white: w, dim: d, teal: b, yellow: y, coral: o, green: g, pink: k} = COL;
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const num = (v, n = 2) => (Math.abs(v) < 0.5 * 10 ** (-n) ? 0 : v).toFixed(n).replace('-', '−');
  const phase = (p, start = 0, end = 0.84) => clamp((p - start) / (end - start));
  const ease = W5.ease;
  const TAU = Math.PI * 2;

  /* ───────── 化學計算（25 °C，Kw = 1.0×10⁻¹⁴） ───────── */
  const PKA = {HCl: null, CH3COOH: 4.74, HClO: 7.5, vitC: 4.1, NH4: 9.26};

  /* 解電荷平衡：f(pH) 隨 pH 遞減，用二分法 */
  function solve(f) {
    let lo = -1, hi = 15;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  /* 強鹼 NaOH（Cb M、Vb mL）滴入酸（acid 名稱、Ca M、Va mL） */
  function pHAcid(acid, Ca, Va, Cb, Vb) {
    const V = Va + Vb, ca = Ca * Va / V, na = Cb * Vb / V, pKa = PKA[acid];
    return solve(p => {
      const H = 10 ** -p, A = pKa === null ? ca : ca * 10 ** -pKa / (10 ** -pKa + H);
      return H + na - 1e-14 / H - A;
    });
  }
  /* 強酸 HCl（Ca M、Va mL 滴入量）滴入弱鹼 NH₃（Cb M、Vb mL 瓶中） */
  function pHBase(Cb, Vb, Ca, Va) {
    const V = Va + Vb, cb = Cb * Vb / V, cl = Ca * Va / V, Ka = 10 ** -PKA.NH4;
    return solve(p => { const H = 10 ** -p; return H + cb * H / (H + Ka) - 1e-14 / H - cl; });
  }

  /* ───────── 指示劑 ───────── */
  const IND = {
    mo:  {zh: '甲基橙', en: 'Methyl orange', lo: 3.1, hi: 4.4, c0: '#ff5a5a', c1: '#ffd23f', a0: 0.72, a1: 0.66, n0: ['紅', 'red'], n1: ['黃', 'yellow']},
    lit: {zh: '石蕊', en: 'Litmus', lo: 4.5, hi: 8.3, c0: '#ff5a6e', c1: '#4f7dff', a0: 0.66, a1: 0.72, n0: ['紅', 'red'], n1: ['藍', 'blue']},
    pp:  {zh: '酚酞', en: 'Phenolphthalein', lo: 8.2, hi: 10.0, c0: '#cfeeff', c1: '#ff4fa8', a0: 0.16, a1: 0.70, n0: ['無色', 'colourless'], n1: ['粉紅', 'pink']}
  };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  /* 回傳 {rgb:[r,g,b], a}；key 可傳 null（沒加指示劑的無色溶液） */
  function tint(key, pH) {
    if (!key) return {rgb: hex('#cfeeff'), a: 0.16};
    const I = IND[key], u = clamp((pH - I.lo) / (I.hi - I.lo)), t = key === 'pp' ? Math.sqrt(u) : u /* 酚酞的粉紅很淡就看得出來 */, A = hex(I.c0), B = hex(I.c1);
    return {rgb: A.map((v, i) => Math.round(lerp(v, B[i], t))), a: lerp(I.a0, I.a1, t)};
  }
  const css = (t, a = t.a) => 'rgba(' + t.rgb.join(',') + ',' + clamp(a) + ')';
  const CLEAR = tint(null, 7);

  /* ───────── 基本元件 ───────── */
  function fitText(c, s, x, z, size = 26, col = w, max = 900, align = 'center') {
    c.save(); c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col;
    do {
      c.font = '600 ' + size + 'px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
      if (c.measureText(s).width <= max || size <= 22) break;
      size--;
    } while (size >= 22);
    c.fillText(s, x, z); c.restore();
  }
  function line(c, x, z, X, Z, col = d, lw = 2, dash = false) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; if (dash) c.setLineDash([6, 6]);
    c.beginPath(); c.moveTo(x, z); c.lineTo(X, Z); c.stroke(); c.restore();
  }
  function vec(c, x, z, X, Z, col, lw = 4) {
    const len = Math.hypot(X - x, Z - z);
    if (len > 1) arrow(c, x, z, X, Z, col, lw, Math.min(len * 0.65, 14));
  }
  function dot(c, x, z, col, r = 6) { c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = col; c.fill(); }
  function circ(c, x, z, r, col = d, lw = 2, dash = false, fill) {
    c.save(); c.beginPath(); c.arc(x, z, r, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    c.strokeStyle = col; c.lineWidth = lw; if (dash) c.setLineDash([6, 6]); c.stroke(); c.restore();
  }
  /* 帶字的粒子球（H⁺、OH⁻…）；r ≥ 20 時字 22px */
  function ball(c, x, z, r, col, label) {
    c.save();
    const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.38, r * 0.08, x, z, r);
    gr.addColorStop(0, '#ffffffcc'); gr.addColorStop(0.3, col); gr.addColorStop(1, rgba(col, 0.62));
    c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = gr; c.fill(); c.restore();
    if (label) fitText(c, label, x, z + 1, Math.max(22, Math.min(26, r)), '#0d201a', r * 2.2);
  }
  function box(c, x, z, wd, ht, col = d, fill = '#13352e', r = 8, lw = 2.5) {
    c.save(); W5.rr(c, x, z, wd, ht, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (col) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
    c.restore();
  }

  /* ───────── 滴定管 ─────────
     x＝中心；top＝0 mL 刻度的 y；len＝0→max mL 的像素長；used＝讀數（已放出的 mL，0 在上、往下增加）
     color＝管內液體（tint 物件）；open＝活栓開啟 0..1；marks＝刻度數字間隔（0 不寫字）
     回傳 {tipX, tipY, level（液面 y）, yOf(mL), cockY} */
  function burette(c, {x, top, len, used = 0, max = 50, color = CLEAR, open = 0, width = 30, marks = 10, side = -1}) {
    const half = width / 2, yOf = v => top + v / max * len, level = yOf(clamp(used, 0, max));
    const head = top - 18, bottom = top + len + 18, cockY = bottom + 14, tipY = cockY + 40;
    c.save();
    /* 液體：管內、活栓下的尖嘴 */
    c.fillStyle = css(color, Math.max(0.34, color.a));
    c.fillRect(x - half + 3, level, width - 6, bottom - level);
    c.fillRect(x - 3.5, bottom, 7, tipY - bottom - 3);
    /* 彎月面：凹面，最低點就是讀數 */
    c.strokeStyle = rgba(w, 0.95); c.lineWidth = 2.5; c.beginPath();
    c.moveTo(x - half + 3, level - 7); c.quadraticCurveTo(x, level + 7, x + half - 3, level - 7); c.stroke();
    /* 玻璃管 */
    c.strokeStyle = rgba(w, 0.8); c.lineWidth = 2.5; c.beginPath();
    c.moveTo(x - half, head); c.lineTo(x - half, bottom - 6); c.lineTo(x - 5, bottom + 6); c.lineTo(x - 5, cockY - 8);
    c.moveTo(x + half, head); c.lineTo(x + half, bottom - 6); c.lineTo(x + 5, bottom + 6); c.lineTo(x + 5, cockY - 8);
    c.moveTo(x - 5, cockY + 8); c.lineTo(x - 2.5, tipY); c.moveTo(x + 5, cockY + 8); c.lineTo(x + 2.5, tipY);
    c.stroke();
    c.beginPath(); c.ellipse(x, head, half, 5, 0, 0, TAU); c.stroke();
    line(c, x - half + 6, head + 6, x - half + 6, bottom - 10, rgba(w, 0.22), 3);
    /* 刻度：每 1 mL 短、每 5 mL 中、每 10 mL 長 */
    for (let v = 0; v <= max; v++) {
      const step = len / max; if (step < 3 && v % 5) continue;
      const L = v % 10 === 0 ? half : v % 5 === 0 ? half * 0.66 : half * 0.34;
      line(c, x + side * half, yOf(v), x + side * (half - L), yOf(v), rgba(w, 0.7), 1.5);
      if (marks && v % marks === 0) fitText(c, String(v), x + side * (half + 8), yOf(v), 22, d, 60, side < 0 ? 'right' : 'left');
    }
    /* 活栓：關＝把手水平，開＝轉成鉛直 */
    box(c, x - 10, cockY - 9, 20, 18, rgba(w, 0.85), '#17332a', 4, 2);
    c.translate(x, cockY); c.rotate(open * Math.PI / 2);
    c.fillStyle = y; W5.rr(c, -24, -4.5, 48, 9, 4); c.fill();
    c.restore();
    return {tipX: x, tipY, level, yOf, cockY};
  }

  /* ───────── 錐形瓶 ─────────
     x＝中心；base＝瓶底 y；wd＝瓶底寬；ht＝總高；level＝液高占瓶身比例 0..0.85；color＝tint 物件
     swirl＝液面晃動角度（弧度，小值）。回傳 {mouthY, surfaceY, neck, halfAt(y)} */
  function flask(c, {x, base, wd = 190, ht = 190, level = 0.3, color = CLEAR, swirl = 0}) {
    const neck = wd * 0.14, mouthY = base - ht, shoulder = base - ht * 0.72, ry = wd * 0.07;
    const halfAt = z => z <= shoulder ? neck : lerp(neck, wd / 2, clamp((z - shoulder) / (base - ry - shoulder)));
    const sy = base - ry - clamp(level, 0, 0.85) * (ht * 0.72 - ry);
    c.save();
    if (level > 0) {
      const h = halfAt(sy) - 2;
      c.fillStyle = css(color); c.beginPath();
      c.moveTo(x - h, sy); c.lineTo(x - wd / 2 + 2, base - ry);
      c.ellipse(x, base - ry, wd / 2 - 2, ry - 1, 0, Math.PI, 0, true);
      c.lineTo(x + h, sy); c.closePath(); c.fill();
      c.beginPath(); c.ellipse(x, sy, h, Math.max(3, ry * h / (wd / 2)), swirl, 0, TAU);
      c.fillStyle = css(color, color.a * 0.7 + 0.08); c.fill();
      c.strokeStyle = css(color, Math.min(1, color.a + 0.3)); c.lineWidth = 2; c.stroke();
    }
    c.strokeStyle = rgba(w, 0.82); c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(x - neck, mouthY); c.lineTo(x - neck, shoulder); c.lineTo(x - wd / 2, base - ry);
    c.ellipse(x, base - ry, wd / 2, ry, 0, Math.PI, 0, true);
    c.lineTo(x + neck, shoulder); c.lineTo(x + neck, mouthY); c.stroke();
    c.beginPath(); c.ellipse(x, mouthY, neck + 3, 5, 0, 0, TAU); c.stroke();
    line(c, x - neck + 6, mouthY + 10, x - neck + 6, shoulder, rgba(w, 0.22), 3);
    c.restore();
    return {mouthY, surfaceY: sy, neck, halfAt};
  }

  /* 液滴：t＝0..1（0 在尖口長出、0.35 脫落、1 落到液面）。漣漪由呼叫端在 t 接近 1 時畫 ripple */
  function drop(c, x, y0, y1, t, color = CLEAR) {
    if (t <= 0 || t >= 1) return;
    const grow = clamp(t / 0.35), fall = clamp((t - 0.35) / 0.65);
    const z = y0 + 5 * grow + (y1 - y0 - 5) * fall * fall, r = 2.5 + 3 * grow;
    c.save(); c.fillStyle = css(color, 0.85); c.strokeStyle = rgba(w, 0.8); c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(x, z - r * 1.7); c.quadraticCurveTo(x + r, z - r * 0.3, x + r, z);
    c.arc(x, z, r, 0, Math.PI); c.quadraticCurveTo(x - r, z - r * 0.3, x, z - r * 1.7); c.fill(); c.stroke(); c.restore();
  }
  function ripple(c, x, z, t) {
    if (t <= 0 || t >= 1) return;
    c.save(); c.strokeStyle = rgba(w, 0.7 * (1 - t)); c.lineWidth = 2;
    c.beginPath(); c.ellipse(x, z, 6 + 30 * t, 2 + 6 * t, 0, 0, TAU); c.stroke(); c.restore();
  }

  /* 鐵架＋滴定管夾：rodX＝立桿 x，buretteX＝滴定管中心，clampY＝夾子高度 */
  function stand(c, {rodX, top, base, buretteX, clampY, width = 30}) {
    c.save();
    c.fillStyle = '#3c564d'; W5.rr(c, Math.min(rodX - 30, buretteX - 90), base, Math.abs(buretteX - rodX) + 130, 14, 5); c.fill();
    line(c, rodX, top, rodX, base, '#8ea59c', 8);
    line(c, rodX, clampY, buretteX + (rodX < buretteX ? -width / 2 : width / 2), clampY, '#8ea59c', 6);
    box(c, buretteX - width / 2 - 5, clampY - 8, width + 10, 16, '#8ea59c', null, 5, 3.5);
    box(c, rodX - 9, clampY - 10, 18, 20, '#8ea59c', '#3c564d', 4, 2);
    c.restore();
  }

  /* ───────── 滴定曲線座標圖 ─────────
     x,y＝原點（左下）；wd,ht＝軸長；vmax＝橫軸最大 mL；回傳 {X,Y,axes,curve,point,guide} */
  function plot(c, {x, y: z, wd, ht, vmax, vstep = 10, xl, yl = 'pH', pmax = 14}) {
    const X = v => x + v / vmax * wd, Y = p => z - clamp(p, 0, pmax) / pmax * ht;
    return {
      X, Y,
      axes() {
        for (let p = 2; p <= pmax; p += 2) { line(c, x, Y(p), x + wd, Y(p), rgba(d, 0.16), 1); fitText(c, String(p), x - 8, Y(p), 22, d, 50, 'right'); }
        for (let v = vstep; v <= vmax + 0.001; v += vstep) { line(c, X(v), z, X(v), z + 6, d, 2); fitText(c, String(v), X(v), z + 19, 22, d, 60); }
        line(c, x, z, x + wd + 10, z, d, 2.5); line(c, x, z, x, z - ht - 8, d, 2.5);
        fitText(c, yl, x - 2, z - ht - 24, 22, d, 120);
        fitText(c, xl === undefined ? tr('加入體積 (mL)', 'Volume added (mL)') : xl, x + wd, z + 48, 22, d, 300, 'right');
      },
      curve(f, upto, col = y, lw = 4, dash = false) {
        const end = clamp(upto, 0, vmax); if (end <= 0) return;
        c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; if (dash) c.setLineDash([8, 7]);
        c.beginPath(); c.moveTo(X(0), Y(f(0)));
        const n = 320; let prev = 0;
        for (let i = 1; i <= n; i++) {
          let v = Math.min(end, i * vmax / n);
          /* 突躍區斜率大：每格再細分，線才不會折 */
          for (let j = 1; j <= 4; j++) { const q = prev + (v - prev) * j / 4; c.lineTo(X(q), Y(f(q))); }
          prev = v; if (v >= end) break;
        }
        c.stroke(); c.restore();
      },
      point(v, p, col = w, r = 7) { dot(c, X(v), Y(p), col, r); circ(c, X(v), Y(p), r + 3, '#0d201a', 2); },
      guide(v, p, col = d) { line(c, X(v), z, X(v), Y(p), col, 2, true); line(c, x, Y(p), X(v), Y(p), col, 2, true); }
    };
  }

  const mount = (name, draw, steps = [6, 6, 6, 6, 6]) => W5.register(name, {canvas: 'cvs-' + name, steps, draw});

  return {
    w, d, b, y, o, g, k, clamp, num, phase, lerp, rgba, ease, TAU,
    PKA, pHAcid, pHBase, IND, tint, css, CLEAR,
    fitText, line, vec, dot, circ, ball, box, burette, flask, drop, ripple, stand, plot, mount
  };
})();
