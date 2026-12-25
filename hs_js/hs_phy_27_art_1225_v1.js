/* hs_phy_27（電磁感應、電動機與發電機）共用畫法（由物11 畫法延伸）。動畫檔只寫 draw(c, {n, p, u, t})。
   全站語意色：電子藍 #4dd2ff（由電池負極出發）、電流紅 #ff4d4d。導線 → 電子 → 元件，元件最後畫。 */
W5.mode = W5.mode === 'tour' ? 'tour' : 'step';   /* 學生模式：一次播一步 */
(() => { const reg = W5.register; W5.register = (name, spec) => { const draw = spec.draw, starts = []; let total = 0; spec.steps.forEach(d => { starts.push(total); total += d; }); reg(name, {...spec, draw(c, s) { draw(c, s); AnimBar.draw(c, 960, starts, total, s.t); }}); }; })();
window.P27 = (() => {
  'use strict';
  const {COL, rgba, lerp, arrow, rr, glow} = W5;
  const {white: w, dim: d, teal: b, yellow: y, coral: o, green: g, red: r} = COL;
  const TAU = Math.PI * 2;
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const phase = (p, a = 0, z = 0.84) => clamp((p - a) / (z - a));
  const ph = (p, a, z) => W5.ease(phase(p, a, z));                 /* p 走過 [a,z] 時 0→1 緩動 */
  const fade = (c, a, f) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); f(); c.restore(); };
  const font = s => '700 ' + s + 'px "Noto Sans TC","JetBrains Mono",Arial,"Heiti TC",sans-serif';

  /* 單行字；超過 max 寬度時縮字，最小 22px */
  function fitText(c, s, x, z, size = 26, col = w, max = 900, align = 'center') {
    c.save(); c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col;
    do { c.font = font(size); if (c.measureText(s).width <= max || size <= 22) break; size--; } while (size >= 22);
    c.fillText(s, x, z); c.restore();
  }
  function line(c, x, z, X, Z, col = d, lw = 2, dash = false) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; if (dash) c.setLineDash([7, 7]);
    c.beginPath(); c.moveTo(x, z); c.lineTo(X, Z); c.stroke(); c.restore();
  }
  function dot(c, x, z, col, rad = 6) { c.beginPath(); c.arc(x, z, rad, 0, TAU); c.fillStyle = col; c.fill(); }
  function box(c, x, z, wd, ht, col = d, fill = '#13352e', rad = 10, lw = 2.5) {
    c.save(); rr(c, x, z, wd, ht, rad);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (col) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
    c.restore();
  }
  /* 圓角標籤。(cx, cz) 是中心 */
  function chip(c, s, cx, cz, col = y, size = 24, max = 420) {
    c.save(); c.font = font(size);
    const wd = Math.min(max, c.measureText(s).width) + 26, ht = size + 16;
    box(c, cx - wd / 2, cz - ht / 2, wd, ht, col, 'rgba(11,26,21,0.92)', ht / 2, 2);
    c.restore(); fitText(c, s, cx, cz + 1, size, col, max);
  }

  /* ── 導線與電子 ── pts = [[x,z], ...]；閉合迴路要把起點再寫一次 */
  function wire(c, pts, col = '#c9d6d0', lw = 5) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore();
  }
  const length = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  /* 折線上的位置 q∈[0,1] */
  function along(pts, q) {
    let s = clamp(q) * length(pts);
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      if (s <= l || i === pts.length - 2) { const f = l ? s / l : 0; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; }
      s -= l;
    }
    return pts[0];
  }
  /* 電子：藍色小球＋深色負號 */
  function electron(c, x, z, rad = 8) { dot(c, x, z, b, rad); line(c, x - rad * 0.55, z, x + rad * 0.55, z, '#0d201a', Math.max(2, rad * 0.28)); }
  /* 電子流：沿 pts 由第一點往最後一點走（pts 請從電池負極寫到正極）。
     travel = 已走的像素距離（例 s.t * 60），spacing = 電子間距（像素） */
  function flow(c, pts, travel, spacing = 60, rad = 8) {
    const L = length(pts); if (!L) return;
    const n = Math.max(1, Math.round(L / spacing)), gap = L / n;
    for (let i = 0; i < n; i++) { const P = along(pts, (((travel + i * gap) % L) + L) % L / L); electron(c, P[0], P[1], rad); }
  }
  /* 圖例：藍球＝電子 */
  function legend(c, x = 24, z = 516) { electron(c, x, z, 9); fitText(c, tr('電子，從負極出發', 'Electrons leave the − terminal'), x + 18, z, 22, b, 360, 'left'); }

  /* ── 元件（會蓋掉所在位置的導線）── */
  const gap = (c, x, z, wd, ht) => { c.fillStyle = COL.bg; c.fillRect(x - wd / 2, z - ht / 2, wd, ht); };
  /* 電池符號：長線＝正極（橘）、短粗線＝負極（藍）。plusLeft=true 正極在左。接腳在 x±34 */
  function cell(c, x, z, plusLeft = true, label) {
    gap(c, x, z, 30, 66);
    const lx = x - 9, rx = x + 9, P = plusLeft ? lx : rx, N = plusLeft ? rx : lx;
    line(c, x - 34, z, lx, z, '#c9d6d0', 5); line(c, rx, z, x + 34, z, '#c9d6d0', 5);
    line(c, P, z - 28, P, z + 28, o, 4); line(c, N, z - 14, N, z + 14, b, 9);
    fitText(c, '＋', plusLeft ? x - 30 : x + 30, z - 26, 24, o, 30);
    fitText(c, '－', plusLeft ? x + 30 : x - 30, z - 26, 24, b, 30);
    if (label) fitText(c, label, x, z + 46, 24, w, 200);
  }
  /* 電阻（鋸齒）。接腳在 x±half；hot 0..1 發熱程度 */
  function resistor(c, x, z, label, half = 56, hot = 0, vertical = false) {
    c.save(); c.translate(x, z); if (vertical) c.rotate(Math.PI / 2);
    if (hot > 0) glow(c, 0, 0, half * 1.3, o, 0.6 * clamp(hot));
    gap(c, 0, 0, half * 2, 16);
    const col = hot > 0.02 ? W5.mix(w, o, clamp(hot)) : w, k = half * 2 / 8;
    wire(c, [[-half, 0], [-half + k, 0], [-half + k * 1.5, -14], [-half + k * 2.5, 14], [-half + k * 3.5, -14], [-half + k * 4.5, 14], [-half + k * 5.5, -14], [-half + k * 6.5, 14], [-half + k * 7, 0], [half, 0]], col, 4.5);
    c.restore();
    if (label) fitText(c, label, x + (vertical ? 28 : 0), z + (vertical ? 0 : 36), 24, w, 220, vertical ? 'left' : 'center');
  }
  /* 燈泡：(x,z) 中心，on 0..1 亮度。接腳在 x±rad */
  function bulb(c, x, z, on = 0, label, rad = 28) {
    const k = clamp(on);
    if (k > 0.02) glow(c, x, z, rad * (1.6 + 2 * k), y, 0.25 + 0.45 * k);
    dot(c, x, z, W5.mix('#1d3a32', y, k), rad);
    c.save(); c.strokeStyle = w; c.lineWidth = 3; c.beginPath(); c.arc(x, z, rad, 0, TAU); c.stroke(); c.restore();
    const q = rad * 0.7, ink = k > 0.5 ? '#6b4700' : w;
    line(c, x - q, z - q, x + q, z + q, ink, 3); line(c, x - q, z + q, x + q, z - q, ink, 3);
    if (label) fitText(c, label, x, z + rad + 22, 24, w, 220);
  }
  /* 開關：接腳在 x±half；closed 0..1 */
  function sw(c, x, z, closed = 0, label, half = 40) {
    gap(c, x, z, half * 2 - 4, 18);
    const a = -(1 - clamp(closed)) * 0.55, L = half * 2 - 6;
    line(c, x - half + 3, z, x - half + 3 + L * Math.cos(a), z + L * Math.sin(a), y, 5);
    dot(c, x - half, z, w, 7); dot(c, x + half, z, w, 7);
    if (label) fitText(c, label, x, z + 30, 24, w, 180);
  }
  /* 安培計／伏特計：圓形表。type 'A'|'V'；frac 指針 0..1（負值表示反轉撞到底） */
  function meter(c, x, z, type, frac = 0, value, rad = 38) {
    dot(c, x, z, '#13352e', rad);
    c.save(); c.strokeStyle = type === 'A' ? r : b; c.lineWidth = 4; c.beginPath(); c.arc(x, z, rad, 0, TAU); c.stroke();
    c.strokeStyle = d; c.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { const a = Math.PI * (1.2 + 0.6 * i / 4); c.beginPath(); c.moveTo(x + Math.cos(a) * rad * 0.66, z + 6 + Math.sin(a) * rad * 0.66); c.lineTo(x + Math.cos(a) * rad * 0.82, z + 6 + Math.sin(a) * rad * 0.82); c.stroke(); }
    c.restore();
    const a = Math.PI * (1.2 + 0.6 * clamp(frac, -0.14, 1.08));
    line(c, x, z + 6, x + Math.cos(a) * rad * 0.72, z + 6 + Math.sin(a) * rad * 0.72, y, 3); dot(c, x, z + 6, y, 4);
    fitText(c, type, x, z + rad * 0.55, 24, type === 'A' ? r : b, rad);
    if (value) chip(c, value, x, z - rad - 24, type === 'A' ? r : b, 22, 200);
  }

  /* ── 角色 瑪爾斯 ── 用法：P23.mars(c, 'thinking', x, 腳底 z, 高度)；圖未載入時不畫 */
  const imgs = {};
  function mars(c, pose, x, footZ, height) {
    let im = imgs[pose];
    if (!im) { im = imgs[pose] = new Image(); im.src = 'assets/characters/march/' + pose + '.png'; }
    if (!im.complete || !im.naturalWidth) return;
    const wd = height * im.naturalWidth / im.naturalHeight;
    c.drawImage(im, x - wd / 2, footZ - height, wd, height);
  }


  /* ── 電磁專用 ── N 極珊瑚、S 極藍灰。棒形磁鐵：(x,z) 中心，nRight=true 時 N 在右端 */
  const NCOL = '#e2604c', SCOL = '#4a7fc9';
  function magnet(c, x, z, len = 180, ht = 52, nRight = true) {
    const h = len / 2;
    box(c, x - h, z - ht / 2, h, ht, null, nRight ? SCOL : NCOL, 4);
    box(c, x, z - ht / 2, h, ht, null, nRight ? NCOL : SCOL, 4);
    box(c, x - h, z - ht / 2, len, ht, w, null, 4, 2);
    fitText(c, nRight ? 'S' : 'N', x - h / 2, z + 1, 28, w, h);
    fitText(c, nRight ? 'N' : 'S', x + h / 2, z + 1, 28, w, h);
  }
  /* 垂直擺放的圓線圈（斜看成橢圓）。part: 'back' 先畫（磁鐵後面那半），'front' 後畫。前半＝右側弧 */
  function ring(c, x, z, rz, rx, part, col = '#e8a15a', lw = 8) {
    c.save(); c.strokeStyle = part === 'front' ? col : W5.mix(col, COL.bg, 0.45); c.lineWidth = lw; c.lineCap = 'round';
    c.beginPath(); c.ellipse(x, z, rx, rz, 0, part === 'front' ? -Math.PI / 2 : Math.PI / 2, part === 'front' ? Math.PI / 2 : Math.PI * 1.5); c.stroke(); c.restore();
  }
  /* 中央歸零的檢流計；v ∈ [-1,1] */
  function galvo(c, x, z, v = 0, rad = 44, label = 'G') {
    dot(c, x, z, '#13352e', rad);
    c.save(); c.strokeStyle = w; c.lineWidth = 3; c.beginPath(); c.arc(x, z, rad, 0, TAU); c.stroke(); c.restore();
    for (let i = -2; i <= 2; i++) { const a = -Math.PI / 2 + i * 0.42; line(c, x + Math.cos(a) * rad * 0.62, z + 8 + Math.sin(a) * rad * 0.62, x + Math.cos(a) * rad * 0.82, z + 8 + Math.sin(a) * rad * 0.82, i ? d : w, 2); }
    const a = -Math.PI / 2 + clamp(v, -1, 1) * 0.95;
    line(c, x, z + 8, x + Math.cos(a) * rad * 0.74, z + 8 + Math.sin(a) * rad * 0.74, y, 3); dot(c, x, z + 8, y, 4);
    fitText(c, label, x, z + rad * 0.6, 22, w, rad);
  }
  /* 穿出紙面 ⊙ / 穿入紙面 ⊗ */
  function odot(c, x, z, col = w, rad = 14, into = false) {
    c.save(); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(x, z, rad, 0, TAU); c.stroke(); c.restore();
    if (into) { const q = rad * 0.6; line(c, x - q, z - q, x + q, z + q, col, 3); line(c, x - q, z + q, x + q, z - q, col, 3); }
    else dot(c, x, z, col, rad * 0.28);
  }
  /* 均勻磁場：矩形範圍內排 ⊗（into）或 ⊙ */
  function field(c, x, z, wd, ht, into = true, gapPx = 70, col = 'rgba(163,184,176,0.55)') {
    for (let X = x + gapPx / 2; X < x + wd; X += gapPx) for (let Z = z + gapPx / 2; Z < z + ht; Z += gapPx) odot(c, X, Z, col, 9, into);
  }
  /* U 形磁鐵的上下兩塊磁極（側視），north='top' 時上方為 N */
  function poles(c, x, z, wd, gapH, northTop = true, th = 44) {
    box(c, x - wd / 2, z - gapH / 2 - th, wd, th, null, northTop ? NCOL : SCOL, 6);
    box(c, x - wd / 2, z + gapH / 2, wd, th, null, northTop ? SCOL : NCOL, 6);
    fitText(c, northTop ? 'N' : 'S', x, z - gapH / 2 - th / 2, 28, w, wd);
    fitText(c, northTop ? 'S' : 'N', x, z + gapH / 2 + th / 2, 28, w, wd);
  }

  return {NCOL, SCOL, magnet, ring, galvo, odot, field, poles, w, d, b, y, o, g, r, TAU, clamp, phase, ph, fade, font, fitText, line, dot, box, chip, wire, length, along, electron, flow, legend, gap, cell, resistor, bulb, sw, meter, mars};
})();
