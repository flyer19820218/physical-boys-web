/* kinematics_common_1223_v1.js ｜ kinematics「位置、路徑長與位移」動畫共用物件（window.KN）
   街道、地圖、旗子、數線、足跡、位移箭頭、角色 March。需先載入 work_5_kit_1103_v1.js。
   顏色語意：路徑長＝黃、位移＝綠、位置標記＝青。所有函式都不累積狀態（底圖層只快取、不會變）。 */
(function (root) {
  'use strict';
  const { COL, clamp01, ease, lerp, seg, hash, rgba, mix, rr, tw, label, pill, glow, TAU } = W5;
  const PATH = COL.yellow, DISP = COL.green, POS = COL.teal;

  /* ── 圖片 ── */
  const DIR = 'assets/characters/march/', waiters = [];
  function load(src) { const im = new Image(); im.onload = () => waiters.forEach(f => f()); im.src = src; return im; }
  const IMG = { run: load(DIR + 'running.png'), stand: load(DIR + 'full_right.png') };
  const ready = im => im.complete && im.naturalWidth > 0;

  function shadow(c, x, y, w) {
    c.save(); c.fillStyle = 'rgba(6,16,12,0.45)'; c.beginPath(); c.ellipse(x, y, w, w * 0.2, 0, 0, TAU); c.fill(); c.restore();
  }
  /* 站立的 March：x 是身體中線，footY 是鞋底；dir=1 面向右 */
  function stand(c, x, footY, h, dir) {
    shadow(c, x, footY - 1, h * 0.17);
    if (!ready(IMG.stand)) return;
    const w = h * 294 / 1492;
    c.save(); c.translate(x, footY); c.scale(dir < 0 ? -1 : 1, 1);
    c.imageSmoothingQuality = 'high';
    c.drawImage(IMG.stand, 344, 13, 294, 1492, -w * 0.52, -h, w, h); c.restore();
  }
  /* 跑步的 March：phase 用「走過的公尺數」，步伐會跟著距離走 */
  function run(c, x, footY, h, dir, phase) {
    shadow(c, x, footY - 1, h * 0.3);
    if (!ready(IMG.run)) return;
    const b = Math.abs(Math.sin((phase || 0) * Math.PI * 0.75)), k = h / 349;
    c.save(); c.translate(x, footY - b * h * 0.035); c.scale(dir < 0 ? -1 : 1, 1); c.rotate((b - 0.5) * 0.05);
    c.imageSmoothingQuality = 'high';
    c.drawImage(IMG.run, -205 * k, -h, 357 * k, h); c.restore();
  }
  /* 俯視圖用的大頭圖釘：針尖在 (x,y) */
  function avatar(c, x, y, r, dir) {
    r = r || 24; const cy = y - r * 1.55;
    c.save(); c.fillStyle = 'rgba(6,16,12,0.45)'; c.beginPath(); c.ellipse(x, y, r * 0.5, r * 0.18, 0, 0, TAU); c.fill();
    c.fillStyle = POS; c.beginPath(); c.moveTo(x, y); c.lineTo(x - r * 0.62, cy + r * 0.72); c.lineTo(x + r * 0.62, cy + r * 0.72); c.closePath(); c.fill();
    c.beginPath(); c.arc(x, cy, r + 3, 0, TAU); c.fill();
    c.beginPath(); c.arc(x, cy, r, 0, TAU); c.fillStyle = '#dcefe8'; c.fill(); c.clip();
    if (ready(IMG.run)) { c.translate(x, cy); c.scale(dir < 0 ? -1 : 1, 1); c.drawImage(IMG.run, 186, -6, 138, 138, -r * 1.02, -r, r * 2.04, r * 2.04); }
    c.restore();
  }

  /* ── 不會動的底圖：畫一次存起來 ── */
  const LAYERS = {};
  function layer(c, key, w, h, fn, x, y) {
    let L = LAYERS[key];
    if (!L) { L = LAYERS[key] = document.createElement('canvas'); L.width = w; L.height = h; fn(L.getContext('2d')); }
    c.drawImage(L, x || 0, y || 0);
  }

  function tree(c, x, y, s) {
    c.fillStyle = '#4a3b2c'; c.fillRect(x - 3 * s, y - 26 * s, 6 * s, 26 * s);
    [[0, -48, 22, '#2b6a4d'], [-13, -36, 16, '#255e44'], [13, -37, 16, '#255e44'], [-5, -54, 12, '#3b8160']].forEach(q => {
      c.fillStyle = q[3]; c.beginPath(); c.arc(x + q[0] * s, y + q[1] * s, q[2] * s, 0, TAU); c.fill();
    });
  }
  function lamp(c, x, y) {
    glow(c, x + 17, y - 92, 40, '#ffe066', 0.24);
    c.strokeStyle = '#7f958c'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 84); c.quadraticCurveTo(x, y - 98, x + 15, y - 97); c.stroke();
    c.fillStyle = '#fff0b0'; c.beginPath(); c.ellipse(x + 18, y - 93, 9, 4, 0, 0, TAU); c.fill();
  }

  /* 傍晚街景：gy＝人行道後緣，rb＝路面下緣 */
  function street(c, gy, rb, w) {
    w = w || 960;
    layer(c, 'street' + gy + '_' + rb + '_' + w, w, rb + 14, g => {
      let gr = g.createLinearGradient(0, 0, 0, gy);
      gr.addColorStop(0, '#0f2620'); gr.addColorStop(0.6, '#1b4440'); gr.addColorStop(1, '#3a675a');
      g.fillStyle = gr; g.fillRect(0, 0, w, gy);
      for (let i = 0; i < 26; i++) { g.fillStyle = rgba('#f6f3ea', 0.15 + 0.35 * hash(i + 3)); g.fillRect(hash(i) * w, hash(i + 60) * gy * 0.45, 2, 2); }
      const Hs = gy > 200 ? 1.4 : gy / 200;
      let x = -20, i = 0;                                         /* 遠方樓房 */
      while (x < w) { const bw = 48 + hash(i + 9) * 50, bh = (70 + hash(i + 21) * 90) * Hs; g.fillStyle = '#1a3f39'; g.fillRect(x, gy - bh, bw, bh); x += bw + 4; i++; }
      x = -10; i = 0;                                             /* 近處店家 */
      while (x < w) {
        const bw = 92 + hash(i + 41) * 46, bh = (52 + hash(i + 77) * 50) * Hs, top = gy - bh;
        g.fillStyle = ['#24504a', '#2a4d42', '#2f4a4c', '#264740'][i % 4]; g.fillRect(x, top, bw, bh);
        g.fillStyle = 'rgba(246,243,234,0.10)'; g.fillRect(x, top, bw, 4);
        for (let a = 0; a < Math.floor((bw - 14) / 24); a++) for (let b = 0; b < Math.floor((bh - 34 * Hs) / 22); b++) {
          g.fillStyle = hash(i * 31 + a * 7 + b * 3) > 0.52 ? 'rgba(255,224,130,0.60)' : 'rgba(12,30,26,0.55)';
          g.fillRect(x + 11 + a * 24, top + 11 + b * 22, 12, 11);
        }
        if (bh > 60) {
          const aw = bw - 12, n = 6, col = ['#a9604a', '#3f8d7c', '#a88a44'][i % 3];
          for (let a = 0; a < n; a++) { g.fillStyle = a % 2 ? '#c9d3c8' : col; g.globalAlpha = 0.75; g.fillRect(x + 6 + a * aw / n, gy - 28, aw / n, 9); }
          g.globalAlpha = 1; g.fillStyle = 'rgba(255,224,130,0.28)'; g.fillRect(x + 12, gy - 18, bw - 24, 18);
        }
        x += bw + (hash(i + 5) > 0.5 ? 34 : 6); i++;
      }
      g.fillStyle = '#60736b'; g.fillRect(0, gy, w, 16);           /* 人行道 */
      g.strokeStyle = 'rgba(13,32,26,0.35)'; g.lineWidth = 2;
      for (let a = 0; a < w; a += 36) { g.beginPath(); g.moveTo(a, gy); g.lineTo(a - 8, gy + 16); g.stroke(); }
      if (Hs > 1) { [150, 520, 905].forEach(a => tree(g, a, gy + 8, 1.25)); [300, 700].forEach(a => lamp(g, a, gy + 8)); }
      else [90, 330, 610, 880].forEach(a => tree(g, a, gy + 8, 0.7));
      g.fillStyle = '#93a59c'; g.fillRect(0, gy + 16, w, 5);
      gr = g.createLinearGradient(0, gy + 21, 0, rb); gr.addColorStop(0, '#2a3a38'); gr.addColorStop(1, '#354744');
      g.fillStyle = gr; g.fillRect(0, gy + 21, w, rb - gy - 21);
      for (let a = 0; a < 260; a++) { g.fillStyle = a % 2 ? 'rgba(246,243,234,0.07)' : 'rgba(6,16,12,0.16)'; g.fillRect(hash(a + 500) * w, gy + 22 + hash(a + 900) * (rb - gy - 24), 3, 2); }
      g.fillStyle = '#93a59c'; g.fillRect(0, rb, w, 4); g.fillStyle = 'rgba(6,16,12,0.5)'; g.fillRect(0, rb + 4, w, 5);
    });
  }

  /* 街廓地圖：一格 cell px */
  function map(c, x, y, cols, rows, cell) {
    layer(c, 'map' + [cols, rows, cell].join('_'), cols * cell + 12, rows * cell + 12, g => {
      const w = cols * cell, h = rows * cell; g.translate(6, 6);
      g.fillStyle = '#7f958c'; rr(g, -5, -5, w + 10, h + 10, 10); g.fill();
      g.fillStyle = '#3b4f4a'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const q = hash(i * 13 + j * 29 + 4), bx = i * cell + 6, by = j * cell + 6, b = cell - 12;
        g.fillStyle = q < 0.34 ? '#215240' : q < 0.44 ? '#1f5563' : '#22423a'; rr(g, bx, by, b, b, 6); g.fill();
        if (q < 0.34) for (let k = 0; k < 4; k++) {
          const tx = bx + 9 + hash(i + j * 7 + k * 3) * (b - 18), ty = by + 9 + hash(i * 5 + j + k * 11) * (b - 18);
          g.fillStyle = 'rgba(8,24,18,0.4)'; g.beginPath(); g.arc(tx + 2, ty + 3, 7, 0, TAU); g.fill();
          g.fillStyle = k % 2 ? '#34785a' : '#2d6a4f'; g.beginPath(); g.arc(tx, ty, 7, 0, TAU); g.fill();
        } else if (q < 0.44) {
          g.strokeStyle = 'rgba(160,215,230,0.35)'; g.lineWidth = 2;
          for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(bx + 9, by + 14 + k * 13); g.quadraticCurveTo(bx + b / 2, by + 8 + k * 13, bx + b - 9, by + 14 + k * 13); g.stroke(); }
        } else {
          const n = q > 0.74 ? 2 : 1, d = (b - 12) / n;
          for (let a = 0; a < n; a++) {
            g.fillStyle = 'rgba(8,24,18,0.5)'; g.fillRect(bx + 8 + a * d, by + 9, d - 4, b - 14);
            g.fillStyle = ['#48655c', '#4f6a68', '#5b6a58', '#3f5f58'][(i + j * 2 + a) % 4]; g.fillRect(bx + 5 + a * d, by + 5, d - 4, b - 14);
            g.fillStyle = 'rgba(246,243,234,0.12)'; g.fillRect(bx + 5 + a * d, by + 5, d - 4, 3);
          }
        }
      }
      g.strokeStyle = 'rgba(246,243,234,0.34)'; g.lineWidth = 1.5;
      for (let i = 0; i <= cols; i++) { g.beginPath(); g.moveTo(i * cell, 0); g.lineTo(i * cell, h); g.stroke(); }
      for (let j = 0; j <= rows; j++) { g.beginPath(); g.moveTo(0, j * cell); g.lineTo(w, j * cell); g.stroke(); }
    }, x - 6, y - 6);
  }

  /* ── 標示 ── */
  const sgn = v => v > 0 ? '+' + v : v < 0 ? '−' + Math.abs(v) : '0';     /* 帶正負號（全形減號 U+2212） */
  const num = v => v < 0 ? '−' + Math.abs(v) : '' + v;

  /* 數線：o={X(m),y,from,to,step,zero(原點在世界座標哪裡),show(a 0..1 or fn(m)→alpha),color(fn),size} */
  function numline(c, o) {
    const a = m => o.alpha ? o.alpha(m) : 1;
    c.save(); c.strokeStyle = COL.white; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(o.X(o.from) - 18, o.y); c.lineTo(o.X(o.to) + 14, o.y); c.stroke();
    c.fillStyle = COL.white; c.beginPath(); c.moveTo(o.X(o.to) + 30, o.y); c.lineTo(o.X(o.to) + 13, o.y - 9); c.lineTo(o.X(o.to) + 13, o.y + 9); c.fill();
    for (let m = o.from; m <= o.to; m++) {
      const big = (m - (o.zero || 0)) % (o.step || 1) === 0, h = big ? 11 : 6;
      c.lineWidth = big ? 3 : 2; c.beginPath(); c.moveTo(o.X(m), o.y - h); c.lineTo(o.X(m), o.y + h); c.stroke();
    }
    c.restore();
    for (let m = o.from; m <= o.to; m++) {
      const v = m - (o.zero || 0); if (v % (o.step || 1) !== 0) continue;
      const al = a(m); if (al <= 0.01) continue;
      c.save(); c.globalAlpha *= al; label(c, num(v), o.X(m), o.y + 30, o.color ? o.color(v) : COL.white, o.size || 22, 'center', true); c.restore();
    }
  }
  function flag(c, x, y, h, txt, wave) {
    shadow(c, x, y, 14);
    c.save(); c.strokeStyle = '#e8e4d6'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
    c.fillStyle = COL.yellow; c.beginPath(); c.arc(x, y - h, 6, 0, TAU); c.fill();
    const w = 58, q = Math.sin((wave || 0) * 3) * 4;
    c.fillStyle = COL.coral; c.beginPath(); c.moveTo(x + 2, y - h + 6); c.quadraticCurveTo(x + w / 2, y - h + 6 - q, x + w, y - h + 8 + q);
    c.lineTo(x + w, y - h + 44 + q); c.quadraticCurveTo(x + w / 2, y - h + 42 - q, x + 2, y - h + 42); c.closePath(); c.fill(); c.restore();
    c.save(); c.font = W5.font(27); c.fillStyle = COL.deep; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt || 'O', x + 29, y - h + 26); c.restore();
  }
  /* 位置標記：數線上的青色點 */
  function dot(c, x, y, r) {
    r = r || 10; glow(c, x, y, r * 2.4, POS, 0.5);
    c.save(); c.fillStyle = POS; c.strokeStyle = COL.white; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.restore();
  }
  /* 走過的足跡（黃），pts=[[x,y],…] */
  function trail(c, pts, w) {
    if (pts.length < 2) return;
    c.save(); c.lineCap = c.lineJoin = 'round';
    const go = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
    w = w || 9;
    c.strokeStyle = rgba(PATH, 0.22); c.lineWidth = w * 2.1; go();
    c.strokeStyle = PATH; c.lineWidth = w; go();
    c.strokeStyle = 'rgba(13,32,26,0.45)'; c.lineWidth = 2; c.setLineDash([9, 11]); go();
    c.restore();
  }
  /* 位移（綠箭頭）；太短就不畫 */
  function disp(c, x1, y1, x2, y2, w) {
    const d = Math.hypot(x2 - x1, y2 - y1); if (d < 6) return; w = w || 8;
    W5.arrow(c, x1, y1, x2, y2, rgba(DISP, 0.22), w * 2, Math.min(d, w * 3.4));
    W5.arrow(c, x1, y1, x2, y2, DISP, w, Math.min(d, w * 2.9));
  }
  function bar(c, x, y, w, h, color) {
    if (w < 1) return; c.save(); const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, mix(color, '#ffffff', 0.35)); g.addColorStop(0.4, color); g.addColorStop(1, mix(color, '#0b1a15', 0.3));
    c.fillStyle = g; rr(c, x, y, w, h, 6); c.fill(); c.restore();
  }
  function panel(c, x, y, w, h, color) {
    c.save(); c.fillStyle = 'rgba(17,40,33,0.94)'; rr(c, x, y, w, h, 14); c.fill();
    c.strokeStyle = rgba(color || COL.dim, 0.55); c.lineWidth = 2; c.stroke(); c.restore();
  }
  /* 上方一句話（單行；放不下時由 26 縮到 22） */
  function cap(c, s, zh, en, color, x, maxW) {
    const t = tr(zh, en); let z = 26; while (z > 22 && tw(c, t, z) + 28 > (maxW || 920)) z--;
    c.save(); c.globalAlpha *= s.k; pill(c, t, x || 480, 42, color || COL.white, z); c.restore();
  }
  function alpha(c, a, fn) { a = clamp01(a); if (a <= 0.01) return; c.save(); c.globalAlpha *= a; fn(); c.restore(); }
  function dash(c, x1, y1, x2, y2, color, w) {
    c.save(); c.strokeStyle = color; c.lineWidth = w || 3; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
  }

  /* 一行混排：文字裡用 _初 _末 表示下標；回傳寬度。x 為左緣 */
  function rich(c, str, x, y, color, size, measure) {
    let w = 0;
    str.split(/(_.)/).forEach(q => {
      if (!q) return; const sub = q[0] === '_', z = sub ? 22 : size, t = sub ? q[1] : q;
      if (!measure) label(c, t, x + w, y + (sub ? size * 0.3 : 0), color, z, 'left');
      w += tw(c, t, z) + (sub ? 1 : 0);
    });
    return w;
  }

  root.KN = { rich, PATH, DISP, POS, IMG, ready, onload: f => waiters.push(f), shadow, stand, run, avatar, layer, street, map, tree,
    sgn, num, numline, flag, dot, trail, disp, bar, panel, cap, alpha, dash };
})(window);
