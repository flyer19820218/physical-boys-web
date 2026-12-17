/* ==================================================================
   optics_basic_4_common_1217_v1.js ｜ 光學四「光與顏色」共用繪圖與計算（window.OB4）
   給 optics_basic_4_{prism,rgb,object,vanish}_1217_v1.js 與 optics_basic_4_labs_1217_v1.js 用；
   之後的分頁只能「新增」函式，不改既有函式的簽名（同 M3 的規矩）。
   依賴：W5（work_5_kit）→ M3（mechanics_3_common：L、T、P、fin、withA）→ 本檔
   ------------------------------------------------------------------
   座標：畫布 960×540、y 朝下；角度參數一律用「度」，畫布角度＝從 +x 往順時針（往下）量。
   物理（畫面上的光路全部由下面這組函式算出來，不手寫位置）：
     色散模型（柯西式）：n(λ)＝A＋B/λ²，λ 用 nm。
       玻璃 OB4.nGlass：取 n(700 nm 紅)＝1.50、n(400 nm 紫)＝1.60 ——「色散程度放大畫出」（真實冕牌玻璃約 1.513～1.532）。
       水滴 OB4.nWater：取 n(紅)＝1.331、n(紫)＝1.371（真實約 1.331～1.343，紫光同樣放大，讓兩色分得開）。
     光在介質中的速率 v＝c/n（c＝30 萬 km/s）：紅光 n 小 → 較快；紫光 n 大 → 較慢、偏折較多。
     司乃耳定律（向量式）OB4.refr(d, 法線, n1/n2)；全反射時回 null。
     三稜鏡 OB4.prism(cx,cy,邊長,旋轉°)：正三角形（頂角 60°），旋轉 0＝頂點朝上；邊 0＝左面（頂→左下）、邊 1＝底面、邊 2＝右面。
       OB4.tracePoly(多邊形, 起點, 方向, n)：光在多邊形的每個面上各用一次司乃耳定律（進玻璃、出玻璃；出不去就全反射繼續走）。
       OB4.incDir(稜鏡, 邊, i°)：入射角 i（和法線的夾角）的入射方向，偏向頂點那一側（標準的三稜鏡擺法）。
       OB4.disperse(稜鏡, 入射點, i°, λ 陣列)：每個波長各追一次 → {nm, n, col, pts:[光源, 入射點, 出射點], dir, dev（偏折角°）}。
       偏折角＝入射方向和出射方向的夾角；頂角 60°、n＝1.5 的最小偏折角 37.18°（OB4.check 驗算）。
     雨滴 OB4.traceDrop(圓心, 半徑, n, 起點, 方向, 內部反射次數)：進水折射 → 在水滴內反射 k 次 → 出水折射。
       主虹（反射 1 次）：紅光約 42.4°、紫光（放大後的 n）約 36.9°；OB4.bowAngle(n) 用公式驗算。
   顏色（粉筆風，不用純黑）：
     光譜七色 OB4.SPEC：紅 #ff5a4f、橙 #ff9440、黃 #ffe066、綠 #4fdc7c、藍 #4da6ff、靛 #7a7dff、紫 #c07bff（各帶代表波長）。
     OB4.wlColor(nm)：在七色之間線性內插（400～700 nm）；OB4.SAMPLES＝畫連續色帶用的 25 個波長（紅 → 紫）。
     色光燈（RGB 分頁用）OB4.LAMP：R #ff4d4d、G #3ddc84、B #4d7dff；白光 #f6f3ea；玻璃 rgba(120,200,255,.2)＋邊 #a8e3ff。
   畫法：OB4.beam（有光暈的光束，可只畫前段 frac）、OB4.fan（相鄰兩條色光之間填色，畫出連續色帶）、
         OB4.drawPrism、OB4.screen（屏幕）、OB4.lamp（手電筒圖示）、OB4.sun（太陽）、OB4.drop（雨滴）。
   文字：OB4.L、OB4.isEn、OB4.top（頂端標題 y＝56，太長自動縮，最小 22px）、OB4.rich（底部多色結論 y＝505）、OB4.fit（量字寬算字級）。
   不畫人、不畫手。檢查用：OB4.check()。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3) return;
  const COL = W5.COL, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2, D2R = Math.PI / 180;
  const OB4 = window.OB4 = {};
  const L = M3.L;
  OB4.L = L;
  OB4.TOP_Y = 56; OB4.BOT_Y = 505;
  OB4.C = { white: '#f6f3ea', dim: COL.dim, ray: COL.yellow, glass: 'rgba(120,200,255,0.20)', glassEdge: '#a8e3ff',
            normal: 'rgba(246,243,234,0.75)', screen: '#e9e4d6', deep: '#0b1a15' };
  const C = OB4.C;

  /* ─────────── 顏色 ─────────── */
  OB4.SPEC = [
    { k: 'red',    zh: '紅', en: 'Red',    nm: 700, col: '#ff5a4f' },
    { k: 'orange', zh: '橙', en: 'Orange', nm: 615, col: '#ff9440' },
    { k: 'yellow', zh: '黃', en: 'Yellow', nm: 580, col: '#ffe066' },
    { k: 'green',  zh: '綠', en: 'Green',  nm: 530, col: '#4fdc7c' },
    { k: 'blue',   zh: '藍', en: 'Blue',   nm: 470, col: '#4da6ff' },
    { k: 'indigo', zh: '靛', en: 'Indigo', nm: 440, col: '#7a7dff' },
    { k: 'violet', zh: '紫', en: 'Violet', nm: 400, col: '#c07bff' }
  ];
  OB4.RED = OB4.SPEC[0]; OB4.VIOLET = OB4.SPEC[6]; OB4.GREEN = OB4.SPEC[3];
  OB4.LAMP = { R: '#ff4d4d', G: '#3ddc84', B: '#4d7dff', W: '#f6f3ea' };
  const hex2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  OB4.mixHex = (a, b, t) => { const A = hex2(a), B = hex2(b); return toHex(A.map((v, i) => lerp(v, B[i], t))); };
  /* 波長 → 粉筆色（七色之間線性內插） */
  OB4.wlColor = function (nm) {
    const S = OB4.SPEC;                                     /* nm 由大到小排 */
    if (nm >= S[0].nm) return S[0].col;
    if (nm <= S[S.length - 1].nm) return S[S.length - 1].col;
    for (let i = 0; i < S.length - 1; i++) if (nm <= S[i].nm && nm >= S[i + 1].nm) return OB4.mixHex(S[i].col, S[i + 1].col, (S[i].nm - nm) / (S[i].nm - S[i + 1].nm));
    return S[0].col;
  };
  OB4.SAMPLES = Array.from({ length: 25 }, (_, i) => 700 - i * 12.5);   /* 700 → 400 nm */

  /* ─────────── 色散模型 ─────────── */
  function cauchy(nRed, nViolet) {
    const B = (nViolet - nRed) / (1 / (400 * 400) - 1 / (700 * 700)), A = nRed - B / (700 * 700);
    return nm => A + B / (nm * nm);
  }
  OB4.nGlass = cauchy(1.50, 1.60);
  OB4.nWater = cauchy(1.331, 1.371);
  OB4.C_KMS = 300000;                                        /* 光速（km/s，取 30 萬） */
  OB4.speed = n => OB4.C_KMS / n;

  /* ─────────── 向量與司乃耳定律 ─────────── */
  const V = (x, y) => ({ x, y });
  OB4.V = V;
  const dot = (a, b) => a.x * b.x + a.y * b.y;
  const norm = a => { const d = Math.hypot(a.x, a.y) || 1; return V(a.x / d, a.y / d); };
  const rot = (a, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return V(a.x * c - a.y * s, a.x * s + a.y * c); };
  OB4.dot = dot; OB4.norm = norm; OB4.rot = rot;
  OB4.dirDeg = deg => V(Math.cos(deg * D2R), Math.sin(deg * D2R));
  OB4.angDeg = d => Math.atan2(d.y, d.x) / D2R;
  OB4.between = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(norm(a), norm(b))))) / D2R;  /* 兩方向夾角（°） */
  /* 折射：d 入射方向（單位）、nrm 法線（任一側）、eta＝n1/n2；全反射回 null */
  function refr(d, nrm, eta) {
    let nx = nrm.x, ny = nrm.y, ci = -(nx * d.x + ny * d.y);
    if (ci < 0) { nx = -nx; ny = -ny; ci = -ci; }
    const k = 1 - eta * eta * (1 - ci * ci); if (k < 0) return null;
    const q = eta * ci - Math.sqrt(k); return V(eta * d.x + q * nx, eta * d.y + q * ny);
  }
  const reflect = (d, nrm) => { const k = 2 * dot(d, nrm); return V(d.x - k * nrm.x, d.y - k * nrm.y); };
  OB4.refr = refr; OB4.reflect = reflect;
  /* 射線 P+t·d 和線段 AB 的交點 */
  function hitSeg(P, d, A, B) {
    const ex = B.x - A.x, ey = B.y - A.y, den = d.x * ey - d.y * ex; if (Math.abs(den) < 1e-12) return null;
    const wx = A.x - P.x, wy = A.y - P.y, t = (wx * ey - wy * ex) / den, s = (wx * d.y - wy * d.x) / den;
    if (t <= 1e-7 || s < -1e-9 || s > 1 + 1e-9) return null;
    const L0 = Math.hypot(ex, ey); return { t, s, p: V(P.x + d.x * t, P.y + d.y * t), nrm: V(-ey / L0, ex / L0) };
  }
  /* 射線和直線（過 Q、方向 u）的交點 */
  OB4.hitLine = function (P, d, Q, u) {
    const den = d.x * u.y - d.y * u.x; if (Math.abs(den) < 1e-12) return null;
    const wx = Q.x - P.x, wy = Q.y - P.y, t = (wx * u.y - wy * u.x) / den;
    return { t, p: V(P.x + d.x * t, P.y + d.y * t), s: (wx * d.y - wy * d.x) / den };
  };

  /* ─────────── 三稜鏡 ─────────── */
  OB4.prism = function (cx, cy, side, rotDeg) {
    const h = side * Math.sqrt(3) / 2, r = rotDeg || 0;
    const raw = [V(0, -2 * h / 3), V(-side / 2, h / 3), V(side / 2, h / 3)];
    const verts = raw.map(p => { const q = rot(p, r); return V(cx + q.x, cy + q.y); });
    return { cx, cy, side, rot: r, verts };
  };
  OB4.edge = (pr, k) => [pr.verts[k], pr.verts[(k + 1) % 3]];
  OB4.facePt = (pr, k, t) => { const e = OB4.edge(pr, k); return V(lerp(e[0].x, e[1].x, t), lerp(e[0].y, e[1].y, t)); };
  OB4.inNormal = function (pr, k) {                          /* 面 k 指向稜鏡內部的單位法線 */
    const e = OB4.edge(pr, k), n = norm(V(-(e[1].y - e[0].y), e[1].x - e[0].x));
    const m = OB4.facePt(pr, k, 0.5); return dot(V(pr.cx - m.x, pr.cy - m.y), n) > 0 ? n : V(-n.x, -n.y);
  };
  /* 面 k 上入射角 i° 的入射方向（偏向頂點那一側：左面時光從左下往右上斜射） */
  OB4.incDir = (pr, k, iDeg) => rot(OB4.inNormal(pr, k), -iDeg);
  /* 光線穿過凸多邊形（玻璃 n，外面空氣 1）：每個面一次司乃耳定律；出不去就全反射。回傳 { pts, dir, tir, out } */
  OB4.tracePoly = function (poly, P0, d0, n, o) {
    o = o || {}; const pts = [P0]; let P = P0, d = norm(d0), inside = false, tir = 0, last = -1;
    for (let step = 0; step < (o.max || 8); step++) {
      let best = null, bi = -1;
      for (let k = 0; k < poly.length; k++) {
        if (k === last) continue;
        const h = hitSeg(P, d, poly[k], poly[(k + 1) % poly.length]); if (h && (!best || h.t < best.t)) { best = h; bi = k; }
      }
      if (!best) break;
      pts.push(best.p); P = best.p; last = bi;
      if (!inside) { const d1 = refr(d, best.nrm, 1 / n); if (!d1) return { pts, dir: d, tir, out: false }; d = norm(d1); inside = true; }
      else { const d2 = refr(d, best.nrm, n); if (d2) { d = norm(d2); inside = false; break; } d = norm(reflect(d, best.nrm)); tir++; }
    }
    return { pts, dir: d, tir, out: !inside };
  };
  /* 白光打到稜鏡面 k 的入射點 E、入射角 i°；nms 波長陣列（預設 SAMPLES）；src 光源離 E 的距離 */
  OB4.disperse = function (pr, E, iDeg, nms, o) {
    o = o || {}; const k = o.face == null ? 0 : o.face, d0 = OB4.incDir(pr, k, iDeg), back = o.src || 260;
    const P0 = V(E.x - d0.x * back, E.y - d0.y * back);
    return (nms || OB4.SAMPLES).map(nm => {
      const n = (o.nFn || OB4.nGlass)(nm), t = OB4.tracePoly(pr.verts, P0, d0, n);
      return { nm, n, col: OB4.wlColor(nm), pts: t.pts, dir: t.dir, out: t.out && !t.tir, tir: t.tir, d0, exit: t.pts[t.pts.length - 1], dev: OB4.between(d0, t.dir) };
    });
  };
  /* 從出射點沿出射方向走到屏幕（屏幕過 Q、方向 u）的交點 */
  OB4.toScreen = (r, Q, u) => { const h = OB4.hitLine(r.exit, r.dir, Q, u); return h && h.t > 0 ? h.p : null; };

  /* ─────────── 雨滴 ─────────── */
  function hitCircle(P, d, c, R) {
    const ox = P.x - c.x, oy = P.y - c.y, b = ox * d.x + oy * d.y, cc = ox * ox + oy * oy - R * R, disc = b * b - cc;
    if (disc < 0) return null; const s = Math.sqrt(disc), ts = [-b - s, -b + s].filter(t => t > 1e-6);
    if (!ts.length) return null; const t = Math.min.apply(null, ts), p = V(P.x + d.x * t, P.y + d.y * t);
    return { t, p, nrm: V((p.x - c.x) / R, (p.y - c.y) / R) };
  }
  /* 進水滴 → 反射 k 次 → 出水滴；回傳 { pts:[起點, 入射點, 反射點…, 出射點], dir } 或 null */
  OB4.traceDrop = function (c, R, n, P0, d0, k) {
    k = k == null ? 1 : k; let d = norm(d0); const pts = [P0];
    let h = hitCircle(P0, d, c, R); if (!h) return null; pts.push(h.p);
    d = norm(refr(d, h.nrm, 1 / n)); let P = h.p;
    for (let i = 0; i < k; i++) { h = hitCircle(V(P.x + d.x * 1e-4, P.y + d.y * 1e-4), d, c, R); if (!h) return null; pts.push(h.p); d = norm(reflect(d, h.nrm)); P = h.p; }
    h = hitCircle(V(P.x + d.x * 1e-4, P.y + d.y * 1e-4), d, c, R); if (!h) return null; pts.push(h.p);
    const out = refr(d, h.nrm, n); if (!out) return null;
    return { pts, dir: norm(out), exit: h.p };
  };
  /* 主虹角（反射一次、最小偏向）：cos²i＝(n²−1)/3；彩虹角＝4r−2i（°） */
  OB4.bowAngle = function (n) {
    const i = Math.acos(Math.sqrt((n * n - 1) / 3)), r = Math.asin(Math.sin(i) / n); return (4 * r - 2 * i) / D2R;
  };

  /* ─────────── 畫法 ─────────── */
  const hyp = (a, b) => Math.hypot(a, b);
  OB4.pathLen = pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += hyp(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); return s; };
  /* 折線的前 len px（回傳點列） */
  OB4.cut = function (pts, len) {
    const out = [pts[0]]; let need = len;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], d = hyp(b.x - a.x, b.y - a.y);
      if (d <= need) { out.push(b); need -= d; } else { if (need > 0) out.push(V(a.x + (b.x - a.x) * need / d, a.y + (b.y - a.y) * need / d)); break; }
    }
    return out;
  };
  function poly(c, pts) { c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y); }
  /* 光束：o＝{lw, a, frac(0..1 只畫前段), glow(光暈倍率, 0＝不要), dash} */
  OB4.beam = function (c, pts, col, o) {
    o = o || {}; const frac = o.frac == null ? 1 : o.frac; if (frac <= 0.001 || pts.length < 2) return;
    const q = frac >= 1 ? pts : OB4.cut(pts, OB4.pathLen(pts) * frac); if (q.length < 2) return;
    const lw = o.lw || 4, a = o.a == null ? 1 : o.a;
    c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineJoin = 'round';
    if (o.glow !== 0) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = W5.rgba(col, 0.16); c.lineWidth = lw * (o.glow || 4); poly(c, q); c.stroke(); c.globalCompositeOperation = 'source-over'; }
    c.strokeStyle = col; c.lineWidth = lw; c.setLineDash(o.dash || []); poly(c, q); c.stroke(); c.restore();
  };
  /* 連續色帶：rays＝[{exit, col}…]、tips＝各光線末端；相鄰兩條之間填色。
     先在離屏畫布上用不透明色填（相鄰色塊互相蓋住，沒有接縫），再整張以 fill 透明度疊加上去。 */
  OB4.fan = function (c, rays, tips, o) {
    o = o || {}; const a = (o.a == null ? 1 : o.a) * (o.fill == null ? 0.5 : o.fill); if (a <= 0.02) return;
    const tf = c.getTransform(), cw = c.canvas.width, ch = c.canvas.height;
    let off = OB4._fanCv; if (!off || off.width !== cw || off.height !== ch) { off = OB4._fanCv = document.createElement('canvas'); off.width = cw; off.height = ch; }
    const o2 = off.getContext('2d'); o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, cw, ch); o2.setTransform(tf);
    o2.lineJoin = 'round'; o2.lineWidth = 1.2;
    for (let k = 0; k < rays.length - 1; k++) {
      const A = rays[k].exit, B = tips[k], Cc = tips[k + 1], D = rays[k + 1].exit; if (!B || !Cc) continue;
      o2.fillStyle = o2.strokeStyle = rays[k].col; o2.beginPath(); o2.moveTo(A.x, A.y); o2.lineTo(B.x, B.y); o2.lineTo(Cc.x, Cc.y); o2.lineTo(D.x, D.y); o2.closePath(); o2.fill(); o2.stroke();
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter'; c.drawImage(off, 0, 0); c.restore();
  };
  /* 屏幕上的色帶（亮的實心色塊）：tips 依序紅 → 紫 */
  OB4.bandOnScreen = function (c, rays, tips, a, lw) {
    if (a <= 0.02) return; c.save(); c.globalAlpha *= a; c.lineCap = 'butt';
    for (let k = 0; k < tips.length - 1; k++) {
      if (!tips[k] || !tips[k + 1]) continue;
      c.strokeStyle = rays[k].col; c.lineWidth = lw || 12; c.beginPath(); c.moveTo(tips[k].x, tips[k].y); c.lineTo(tips[k + 1].x, tips[k + 1].y); c.stroke();
    }
    c.restore();
    const mid = tips[Math.floor(tips.length / 2)]; if (mid) W5.glow(c, mid.x, mid.y, 60, '#ffffff', 0.18 * a);
  };
  /* 屏幕：過 Q、沿 u 方向、半長 half；o.gap＝[s0,s1] 狹縫（沿 u 的範圍） */
  OB4.screen = function (c, a, Q, u, half, o) {
    o = o || {}; if (a <= 0.02) return;
    const P = s => V(Q.x + u.x * s, Q.y + u.y * s);
    const parts = o.gap ? [[-half, o.gap[0]], [o.gap[1], half]] : [[-half, half]];
    M3.withA(c, a, () => {
      c.save(); c.lineCap = 'round';
      parts.forEach(p => { if (p[1] - p[0] < 1) return; const A = P(p[0]), B = P(p[1]);
        c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = 14; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
        c.strokeStyle = C.screen; c.lineWidth = 8; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke(); });
      c.restore();
    });
  };
  /* 三稜鏡玻璃 */
  OB4.drawPrism = function (c, a, pr, o) {
    o = o || {}; if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); poly(c, pr.verts); c.closePath();
      const v = pr.verts, g = c.createLinearGradient(v[1].x, v[1].y, v[2].x, v[0].y);
      g.addColorStop(0, 'rgba(150,215,255,0.30)'); g.addColorStop(0.5, 'rgba(120,200,255,0.12)'); g.addColorStop(1, 'rgba(150,215,255,0.30)');
      c.fillStyle = g; c.fill(); c.lineWidth = o.lw || 3.2; c.lineJoin = 'round'; c.strokeStyle = C.glassEdge; c.stroke();
      /* 一道亮邊（玻璃感） */
      c.globalAlpha *= 0.55; c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.beginPath();
      const s = 0.12; c.moveTo(lerp(v[0].x, v[1].x, s) + 6, lerp(v[0].y, v[1].y, s) + 4); c.lineTo(lerp(v[0].x, v[1].x, 0.55) + 6, lerp(v[0].y, v[1].y, 0.55) + 2); c.stroke();
      c.restore();
    });
  };
  /* 法線（虛線）：過 P、方向 n、半長 len */
  OB4.normalLine = function (c, a, P, n, len) {
    M3.withA(c, a, () => { c.save(); c.strokeStyle = C.normal; c.lineWidth = 2; c.setLineDash([6, 6]);
      c.beginPath(); c.moveTo(P.x - n.x * len, P.y - n.y * len); c.lineTo(P.x + n.x * len, P.y + n.y * len); c.stroke(); c.restore(); });
  };
  /* 角度弧：圓心 P、半徑 r、從方向 a0° 掃到 a1°（畫布角度；走較短的那一邊） */
  OB4.arc = function (c, a, P, r, a0, a1, col, lw) {
    const d = ((a1 - a0) % 360 + 540) % 360 - 180;
    M3.withA(c, a, () => { c.save(); c.strokeStyle = col; c.lineWidth = lw || 3; c.beginPath();
      c.arc(P.x, P.y, r, a0 * D2R, (a0 + d) * D2R, d < 0); c.stroke(); c.restore(); });
  };
  /* 手電筒：前端（出光口中心）在 (x,y)、朝向 angDeg；o＝{a, col 光色, on 亮不亮} */
  OB4.lamp = function (c, x, y, angDeg, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return; const col = o.col || C.white;
    M3.withA(c, a, () => {
      c.save(); c.translate(x, y); c.rotate(angDeg * D2R);
      const g = c.createLinearGradient(0, -16, 0, 16); g.addColorStop(0, '#8aa59b'); g.addColorStop(0.5, '#d9e2dd'); g.addColorStop(1, '#6f877e');
      c.fillStyle = g; c.strokeStyle = '#33473f'; c.lineWidth = 2;
      W5.rr(c, -86, -12, 60, 24, 6); c.fill(); c.stroke();                       /* 握把 */
      c.beginPath(); c.moveTo(-28, -13); c.lineTo(-4, -22); c.lineTo(-4, 22); c.lineTo(-28, 13); c.closePath(); c.fill(); c.stroke();   /* 燈頭 */
      c.fillStyle = '#33473f'; c.fillRect(-70, -5, 12, 10);                       /* 開關 */
      c.fillStyle = o.on === false ? '#4d5f58' : col; c.fillRect(-4, -20, 5, 40);  /* 鏡面 */
      c.restore();
      if (o.on !== false) W5.glow(c, x, y, 34, col, 0.55);
    });
  };
  /* 太陽：圓心、半徑 */
  OB4.sun = function (c, a, x, y, r) {
    M3.withA(c, a, () => {
      W5.glow(c, x, y, r * 2.4, '#ffe066', 0.35);
      c.save(); c.strokeStyle = '#ffe066'; c.lineWidth = 3; c.lineCap = 'round';
      for (let k = 0; k < 12; k++) { const t = k * TAU / 12; c.beginPath(); c.moveTo(x + Math.cos(t) * (r + 6), y + Math.sin(t) * (r + 6)); c.lineTo(x + Math.cos(t) * (r + 16), y + Math.sin(t) * (r + 16)); c.stroke(); }
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r); g.addColorStop(0, '#fff7cf'); g.addColorStop(1, '#ffd23f');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore();
    });
  };
  /* 雨滴（圓形剖面） */
  OB4.drop = function (c, a, x, y, R) {
    M3.withA(c, a, () => {
      c.save(); const g = c.createRadialGradient(x - R * 0.35, y - R * 0.35, R * 0.1, x, y, R);
      g.addColorStop(0, 'rgba(190,232,255,0.30)'); g.addColorStop(1, 'rgba(90,170,230,0.16)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.lineWidth = 3.2; c.strokeStyle = C.glassEdge; c.stroke();
      c.globalAlpha *= 0.6; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, R - 12, -2.5, -1.9); c.stroke(); c.restore();
    });
  };

  /* ─────────── 文字 ─────────── */
  OB4.isEn = () => L('zh', 'en') === 'en';
  /* 字太長時縮字：回傳最後的字級（不小於 min） */
  OB4.fit = function (str, maxW, base, min, mono) {
    let s = base || 24; const m = min || 22;
    const mc = OB4._mc || (OB4._mc = document.createElement('canvas').getContext('2d'));
    while (s > m && W5.tw(mc, str, s, mono) > maxW) s -= 1;
    return s;
  };
  OB4._fitLog = {};                                          /* 交付回報用：每個縮過的字最後落在幾 px */
  OB4.top = function (c, a, zh, en) {
    const str = L(zh, en), s = OB4.fit(str, 900, 24, 22); if (s !== 24) OB4._fitLog[str] = s;
    return M3.P(c, a, str, 480, OB4.TOP_Y, COL.white, s);
  };
  /* 底部結論（多色字塊）；segs＝[[字, 色], …]；寬度超過 920 就縮字（最小 22） */
  OB4.rich = function (c, a, segs, x, y, border, size) {
    if (a <= 0.02) return null;
    size = size || 24; const full = segs.map(s => s[0]).join('');
    c.save(); c.font = W5.font(size);
    while (size > 22 && c.measureText(full).width + 28 > 920) { size--; c.font = W5.font(size); }
    if (size !== 24) OB4._fitLog[full] = size;
    c.globalAlpha *= a;
    const ws = segs.map(s => c.measureText(s[0]).width), tw = ws.reduce((p, q) => p + q, 0), w = tw + 28, h = size + 16;
    x = Math.max(w / 2 + 6, Math.min(954 - w / 2, x)); const x0 = x - w / 2;
    W5.glow(c, x, y, 200, border || COL.white, 0.10);
    c.fillStyle = 'rgba(11,26,21,0.90)'; W5.rr(c, x0, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = border || COL.white; c.stroke();
    c.textAlign = 'left'; c.textBaseline = 'middle'; let xx = x - tw / 2;
    segs.forEach((s, i) => { c.fillStyle = s[1]; c.fillText(s[0], xx, y); xx += ws[i]; });
    c.restore();
    if (W5.debug) W5.boxes.push({ str: full, x0, y0: y - h / 2, x1: x0 + w, y1: y + h / 2, size });
    return { x: x0, y: y - h / 2, w, h };
  };

  /* ─────────── 驗算 ─────────── */
  OB4.check = function () {
    const out = [], ok = (n, c2, d) => out.push({ name: n, ok: !!c2, detail: d == null ? '' : String(d) });
    try {
      ok('n(紅 700)＝1.50、n(紫 400)＝1.60', Math.abs(OB4.nGlass(700) - 1.5) < 1e-9 && Math.abs(OB4.nGlass(400) - 1.6) < 1e-9);
      ok('n 隨波長變短而變大（單調）', OB4.SAMPLES.every((nm, i, a) => i === 0 || OB4.nGlass(nm) > OB4.nGlass(a[i - 1])));
      ok('紅光速率 > 紫光速率', OB4.speed(OB4.nGlass(700)) > OB4.speed(OB4.nGlass(400)));
      /* 最小偏折角：n＝1.5、頂角 60° → 2·asin(1.5·sin30°)−60° ＝ 37.18° */
      const pr = OB4.prism(400, 300, 200), E = OB4.facePt(pr, 0, 0.5);
      const iMin = Math.asin(1.5 * Math.sin(30 * D2R)) / D2R;
      const r0 = OB4.disperse(pr, E, iMin, [700])[0];
      ok('最小偏折角 37.18°（n＝1.5，入射角 48.59°）', Math.abs(r0.dev - 37.181) < 0.01, r0.dev.toFixed(3));
      /* 每個介面都符合 n1·sinθ1＝n2·sinθ2 */
      const t = OB4.tracePoly(pr.verts, V(E.x - 200, E.y + 60), norm(V(200, -60)), 1.6);
      const n0 = OB4.inNormal(pr, 0), d0 = norm(V(200, -60)), d1 = norm(V(t.pts[2].x - t.pts[1].x, t.pts[2].y - t.pts[1].y));
      const s1 = Math.sin(OB4.between(d0, n0) * D2R), s2 = Math.sin(OB4.between(d1, n0) * D2R);
      ok('第一面：sin i ＝ n·sin r', Math.abs(s1 - 1.6 * s2) < 1e-9, [s1, s2]);
      const n2 = OB4.inNormal(pr, 2), s3 = Math.sin(OB4.between(d1, V(-n2.x, -n2.y)) * D2R), s4 = Math.sin(OB4.between(t.dir, V(-n2.x, -n2.y)) * D2R);
      ok('第二面：n·sin r′ ＝ sin e', Math.abs(1.6 * s3 - s4) < 1e-9, [s3, s4]);
      let allLess = true; for (let i = 38; i <= 85; i++) { const rr = OB4.disperse(pr, E, i, [700, 400]); if (!(rr[0].out && rr[1].out && rr[0].dev < rr[1].dev)) allLess = false; }
      ok('入射角 38°～85°：紅、紫都射得出來，且紅光偏折角 < 紫光', allLess);
      const tirV = OB4.disperse(pr, E, 30, [400])[0];
      ok('入射角 30°：紫光在第二面全反射（所以動手做下限取 38°）', !tirV.out);
      /* 雨滴：主虹角 */
      const bR = OB4.bowAngle(OB4.nWater(700)), bV = OB4.bowAngle(OB4.nWater(400));
      ok('主虹角：紅約 42.4°，紫比紅小', Math.abs(bR - 42.37) < 0.1 && bV < bR, [bR.toFixed(2), bV.toFixed(2)]);
      const cD = V(500, 260), R = 100, n = OB4.nWater(700), iB = Math.acos(Math.sqrt((n * n - 1) / 3));
      const td = OB4.traceDrop(cD, R, n, V(200, 260 - R * Math.sin(iB)), V(1, 0), 1);
      ok('traceDrop 在主虹入射點出射角＝主虹角', td && Math.abs(OB4.between(td.dir, V(-1, 0)) - bR) < 0.01, td && OB4.between(td.dir, V(-1, 0)));
    } catch (e) { ok('例外', false, e && e.message); }
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  };
})();

/* ==================================================================
   追加（分頁 2「色光三原色」用，2026-12-17）：色光的加法混色。只新增，不改上面的函式。
   模型：一種色光＝[R, G, B] 三個通道，各 0～255（螢幕子像素的亮度等級）。
     OB4.PRIM            三原色光：R [255,0,0]、G [0,255,0]、B [0,0,255]（畫「光」本身一律用這組，才加得出黃、青、洋紅、白）
     OB4.addMix(a, b, …) 加法混色＝各通道相加、超過 255 就停在 255（clip）。例：R＋G＝[255,255,0]。
     OB4.scaleRGB(c, k)  亮度縮放（k＝0..1）；OB4.lights(r,g,b)＝紅綠藍三個子像素各自的光 [[r,0,0],[0,g,0],[0,0,b]]
     OB4.rgbCss(c, a)    畫在畫布上的顏色：各通道至少取黑板深色 (11,26,21)，所以「全不亮」畫成 #0b1a15，不出現純黑 #000。
     OB4.rgbText(c)      "(255, 120, 0)"（JetBrains Mono 用）
     OB4.RGB_TARGETS     動手做的五個目標色（黃、橘、青沿用舊版 optics_5.html 的 rgbTargets；粉紅、紫為新增）
     OB4.matchPct(c, t)  匹配度（舊版 optics_5.html 的規則，不改）：100 − 距離 ÷ √(3·255²) × 100，四捨五入、最低 0；OB4.MATCH_OK＝95
   OB4.LAMP（#ff4d4d 等）只當文字／滑桿的標示色：它們不是純原色，用 lighter 相加會變成米白而不是黃，所以光本身不用它。
   檢查：OB4.checkRGB()
   ================================================================== */
(function () {
  'use strict';
  const OB4 = window.OB4; if (!OB4) return;
  const clip = v => Math.max(0, Math.min(255, Math.round(v)));
  OB4.clip255 = clip;
  OB4.PRIM = { R: [255, 0, 0], G: [0, 255, 0], B: [0, 0, 255] };
  OB4.addMix = function () {
    const out = [0, 0, 0];
    for (let i = 0; i < arguments.length; i++) { const L0 = arguments[i]; if (L0) for (let k = 0; k < 3; k++) out[k] += L0[k]; }
    return out.map(clip);
  };
  OB4.scaleRGB = (c, k) => c.map(v => clip(v * k));
  OB4.lights = (r, g, b) => [[clip(r), 0, 0], [0, clip(g), 0], [0, 0, clip(b)]];
  const FLOOR = [11, 26, 21];
  OB4.rgbCss = function (c, a) {
    const q = c.map((v, k) => Math.max(FLOOR[k], clip(v)));
    return a == null ? 'rgb(' + q.join(',') + ')' : 'rgba(' + q.join(',') + ',' + a + ')';
  };
  OB4.rgbText = c => '(' + c.map(clip).join(', ') + ')';
  OB4.luma = c => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
  OB4.RGB_TARGETS = [
    { k: 'yellow', zh: '黃色',   en: 'Yellow', short: '黃',   rgb: [255, 255, 0] },
    { k: 'orange', zh: '橘色',   en: 'Orange', short: '橘',   rgb: [255, 120, 0] },
    { k: 'pink',   zh: '粉紅色', en: 'Pink',   short: '粉紅', rgb: [255, 150, 200] },
    { k: 'purple', zh: '紫色',   en: 'Purple', short: '紫',   rgb: [150, 0, 255] },
    { k: 'cyan',   zh: '青色',   en: 'Cyan',   short: '青',   rgb: [0, 255, 255] }
  ];
  OB4.rgbTarget = k => OB4.RGB_TARGETS.find(t => t.k === k);
  OB4.MATCH_OK = 95;
  OB4.matchPct = function (c, t) {
    const d = Math.hypot(c[0] - t[0], c[1] - t[1], c[2] - t[2]);
    return Math.max(0, Math.round(100 - d / Math.sqrt(3 * 255 * 255) * 100));
  };
  /* 名字：純原色與兩兩相加的結果 */
  OB4.MIX_NAMES = [
    { rgb: [255, 0, 0], zh: '紅', en: 'Red' }, { rgb: [0, 255, 0], zh: '綠', en: 'Green' }, { rgb: [0, 0, 255], zh: '藍', en: 'Blue' },
    { rgb: [255, 255, 0], zh: '黃', en: 'Yellow' }, { rgb: [255, 0, 255], zh: '洋紅', en: 'Magenta' }, { rgb: [0, 255, 255], zh: '青', en: 'Cyan' },
    { rgb: [255, 255, 255], zh: '白', en: 'White' }, { rgb: [0, 0, 0], zh: '黑', en: 'Black' }
  ];
  OB4.mixName = c => OB4.MIX_NAMES.find(m => m.rgb.every((v, k) => v === c[k])) || null;

  OB4.checkRGB = function () {
    const out = [], ok = (n, c2, d) => out.push({ name: n, ok: !!c2, detail: d == null ? '' : String(d) });
    const eq = (a, b) => a.every((v, k) => v === b[k]);
    const P = OB4.PRIM, M = OB4.addMix;
    try {
      ok('紅＋綠＝黃 (255,255,0)', eq(M(P.R, P.G), [255, 255, 0]));
      ok('紅＋藍＝洋紅 (255,0,255)', eq(M(P.R, P.B), [255, 0, 255]));
      ok('綠＋藍＝青 (0,255,255)', eq(M(P.G, P.B), [0, 255, 255]));
      ok('紅＋綠＋藍＝白 (255,255,255)', eq(M(P.R, P.G, P.B), [255, 255, 255]));
      ok('全不亮＝黑 (0,0,0)', eq(M(), [0, 0, 0]) && eq(M.apply(null, OB4.lights(0, 0, 0)), [0, 0, 0]));
      ok('超過 255 停在 255（黃＋紅仍是黃）', eq(M([255, 255, 0], P.R), [255, 255, 0]));
      ok('三個子像素相加＝(r,g,b)', eq(M.apply(null, OB4.lights(255, 120, 0)), [255, 120, 0]));
      ok('黑畫成黑板深色、不是 #000', OB4.rgbCss([0, 0, 0]) === 'rgb(11,26,21)');
      ok('每個目標本身匹配度 100%', OB4.RGB_TARGETS.every(t => OB4.matchPct(t.rgb, t.rgb) === 100));
      ok('匹配度：黑對白＝0%', OB4.matchPct([0, 0, 0], [255, 255, 255]) === 0);
      ok('匹配度：差 24（一個通道）仍 ≥95%、差 25 則 <95%', OB4.matchPct([255, 96, 0], [255, 120, 0]) >= 95 && OB4.matchPct([255, 95, 0], [255, 120, 0]) < 95);
    } catch (e) { ok('例外', false, e && e.message); }
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  };
})();

/* ==================================================================
   追加（分頁 3「物體的顏色」用，2026-12-17）：物體反射／濾光片透射的理想模型。只新增，不改上面的函式。
   理想化（國中）模型，每種光只看三個通道 R、G、B（0／1）：
     燈光 OB4.LIGHT_OPTS：白＝[1,1,1]、紅＝[1,0,0]、綠＝[0,1,0]、藍＝[0,0,1]（沿用舊版 optics_5.html object_color 的四種燈光）
     物體 OB4.OBJ_OPTS：紅、綠、藍、白、黑（同舊版 colorMap 的五種；白＝三色都反射／都通過，黑＝都不反射／都不通過）
     OB4.seen(燈光, 物體, kind)：kind＝'opaque'（不透明衣服，反射）或 'filter'（透明濾片，透射）
       進入眼睛的通道＝燈光有 AND 物體會反射（透射）；其他照到的通道被吸收（濾片：被擋住）。
       回傳 { kind, inc, out, lost（0/1 陣列）, rgb（OB4.addMix 純原色相加）, name{zh,en}, none（沒有光進入眼睛） }
       看到的顏色名用 OB4.mixName(rgb)（全 0＝黑）；畫顏色用 OB4.rgbCss(rgb)（黑畫成 #0b1a15）。
     OB4.CHS：三個通道（k、zh、en、prim 純原色、lab 標示色 OB4.LAMP）；OB4.chNames(陣列, lang) 列出名字。
   真實染料與濾片的光譜不是這麼「乾淨」，畫面上要有一行小字說明「理想化模型」。檢查：OB4.checkObject()
   ================================================================== */
(function () {
  'use strict';
  const OB4 = window.OB4; if (!OB4 || !OB4.addMix) return;
  OB4.CHS = [
    { k: 'R', zh: '紅', en: 'Red',   prim: OB4.PRIM.R, lab: OB4.LAMP.R },
    { k: 'G', zh: '綠', en: 'Green', prim: OB4.PRIM.G, lab: OB4.LAMP.G },
    { k: 'B', zh: '藍', en: 'Blue',  prim: OB4.PRIM.B, lab: OB4.LAMP.B }
  ];
  OB4.LIGHT_OPTS = [
    { k: 'white', zh: '白', en: 'White', ch: [1, 1, 1] },
    { k: 'red',   zh: '紅', en: 'Red',   ch: [1, 0, 0] },
    { k: 'green', zh: '綠', en: 'Green', ch: [0, 1, 0] },
    { k: 'blue',  zh: '藍', en: 'Blue',  ch: [0, 0, 1] }
  ];
  OB4.OBJ_OPTS = [
    { k: 'red',   zh: '紅', en: 'Red',   ch: [1, 0, 0] },
    { k: 'green', zh: '綠', en: 'Green', ch: [0, 1, 0] },
    { k: 'blue',  zh: '藍', en: 'Blue',  ch: [0, 0, 1] },
    { k: 'white', zh: '白', en: 'White', ch: [1, 1, 1] },
    { k: 'black', zh: '黑', en: 'Black', ch: [0, 0, 0] }
  ];
  const chOf = (v, list) => Array.isArray(v) ? v.map(x => (x ? 1 : 0)) : (list.find(o => o.k === v) || { ch: [0, 0, 0] }).ch.slice();
  OB4.lightCh = v => chOf(v, OB4.LIGHT_OPTS);
  OB4.objCh = v => chOf(v, OB4.OBJ_OPTS);
  OB4.seen = function (light, obj, kind) {
    const inc = OB4.lightCh(light), keep = OB4.objCh(obj);
    const out = inc.map((v, k) => v & keep[k]), lost = inc.map((v, k) => v & (1 - keep[k]));
    const rgb = OB4.addMix.apply(null, OB4.CHS.map((c, k) => (out[k] ? c.prim : null)));
    const m = OB4.mixName(rgb) || { zh: '?', en: '?' };
    return { kind: kind === 'filter' ? 'filter' : 'opaque', inc, out, lost, rgb, name: { zh: m.zh, en: m.en }, none: out.every(v => !v) };
  };
  /* 通道陣列 → 名字串（例：[0,1,1] → 「綠、藍」／"green, blue"） */
  OB4.chNames = function (arr, en) {
    const xs = OB4.CHS.filter((c, k) => arr[k]).map(c => (en ? c.en.toLowerCase() : c.zh));
    return xs.join(en ? ', ' : '、');
  };
  OB4.checkObject = function () {
    const out = [], ok = (n, c2, d) => out.push({ name: n, ok: !!c2, detail: d == null ? '' : String(d) });
    const nm = (l, o, k) => OB4.seen(l, o, k).name.zh;
    try {
      ok('紅衣：白光 → 紅', nm('white', 'red') === '紅');
      ok('紅衣：紅光 → 紅', nm('red', 'red') === '紅');
      ok('紅衣：綠光 → 黑（沒有光進入眼睛）', nm('green', 'red') === '黑' && OB4.seen('green', 'red').none);
      ok('紅衣：藍光 → 黑', nm('blue', 'red') === '黑');
      ok('紅衣在白光下：綠、藍被吸收', OB4.seen('white', 'red').lost.join() === '0,1,1');
      ok('白衣：藍光 → 藍', nm('blue', 'white') === '藍');
      ok('白衣：白光 → 白', nm('white', 'white') === '白');
      ok('黑衣：任何燈光 → 黑', OB4.LIGHT_OPTS.every(l => nm(l.k, 'black') === '黑' && OB4.seen(l.k, 'black').lost.join() === l.ch.join()));
      ok('綠衣：白光 → 綠；藍衣：白光 → 藍', nm('white', 'green') === '綠' && nm('white', 'blue') === '藍');
      ok('紅濾片：白光 → 只剩紅', nm('white', 'red', 'filter') === '紅' && OB4.seen('white', 'red', 'filter').out.join() === '1,0,0');
      ok('紅濾片：綠光 → 沒有光通過', OB4.seen('green', 'red', 'filter').none);
      ok('看到的光是照到的光的一部分（不會多出顏色）', OB4.LIGHT_OPTS.every(l => OB4.OBJ_OPTS.every(o => { const s = OB4.seen(l.k, o.k); return s.out.every((v, k) => v <= s.inc[k]) && s.out.every((v, k) => v + s.lost[k] === s.inc[k]); })));
      ok('黑畫成黑板深色、不是 #000', OB4.rgbCss(OB4.seen('white', 'black').rgb) === 'rgb(11,26,21)');
    } catch (e) { ok('例外', false, e && e.message); }
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  };
})();

/* ==================================================================
   追加（分頁 4「顏色消失密室」用，2026-12-17）：黑底、白字、紅愛心卡片。只新增，不改上面的函式。
   卡片三個部分，各自用 OB4.seen(燈光, 顏色, 'opaque') 算（同分頁 3 的理想模型）：
     白字（白：三色都反射）、愛心（預設紅：只反射紅；動手做可換綠、藍）、黑底（黑：全部吸收）。
   OB4.vanishCard(燈光, 愛心色)＝{ light, heartCol, text, heart, bg（三個 seen 結果）, visible, sameAsText }
     visible＝愛心有光反射進眼睛（heart.none 為假）＝愛心的顏色和黑底不同 → 看得見；否則和黑底一樣 → 「消失」。
     sameAsText＝愛心和白字在這盞燈下看起來同色（例：紅光下兩個都是紅）。
   OB4.VANISH_HEARTS：動手做的愛心顏色（紅、綠、藍）。檢查：OB4.checkVanish()
   ================================================================== */
(function () {
  'use strict';
  const OB4 = window.OB4; if (!OB4 || !OB4.seen) return;
  OB4.VANISH_HEARTS = OB4.OBJ_OPTS.filter(o => ['red', 'green', 'blue'].includes(o.k));
  OB4.vanishCard = function (light, heartCol) {
    heartCol = heartCol || 'red';
    const text = OB4.seen(light, 'white', 'opaque'), heart = OB4.seen(light, heartCol, 'opaque'), bg = OB4.seen(light, 'black', 'opaque');
    const same = (a, b) => a.rgb.every((v, k) => v === b.rgb[k]);
    return { light, heartCol, text, heart, bg, visible: !heart.none && !same(heart, bg), sameAsText: same(heart, text) };
  };
  OB4.checkVanish = function () {
    const out = [], ok = (n, c2, d) => out.push({ name: n, ok: !!c2, detail: d == null ? '' : String(d) });
    const V = OB4.vanishCard;
    try {
      ok('紅愛心：白光 → 看得見（紅）', V('white', 'red').visible && V('white', 'red').heart.name.zh === '紅');
      ok('紅愛心：紅光 → 看得見（紅），白字也變紅', V('red', 'red').visible && V('red', 'red').heart.name.zh === '紅' && V('red', 'red').text.name.zh === '紅' && V('red', 'red').sameAsText);
      ok('紅愛心：綠光 → 消失（和黑底一樣）', !V('green', 'red').visible && V('green', 'red').heart.name.zh === '黑' && V('green', 'red').text.name.zh === '綠');
      ok('紅愛心：藍光 → 消失', !V('blue', 'red').visible && V('blue', 'red').heart.name.zh === '黑' && V('blue', 'red').text.name.zh === '藍');
      ok('綠愛心：綠光 → 看得見（綠）；紅、藍光 → 消失', V('green', 'green').visible && V('green', 'green').heart.name.zh === '綠' && !V('red', 'green').visible && !V('blue', 'green').visible);
      ok('藍愛心：藍光 → 看得見（藍）；紅、綠光 → 消失', V('blue', 'blue').visible && V('blue', 'blue').heart.name.zh === '藍' && !V('red', 'blue').visible && !V('green', 'blue').visible);
      ok('任何燈光：黑底都是黑、白字＝燈光的顏色', OB4.LIGHT_OPTS.every(l => { const v = V(l.k, 'red'); return v.bg.none && v.text.inc.join() === v.text.out.join(); }));
      ok('任何愛心：白光下都看得見', OB4.VANISH_HEARTS.every(h => V('white', h.k).visible));
      ok('每種愛心剛好有 2 盞色燈讓它消失', OB4.VANISH_HEARTS.every(h => OB4.LIGHT_OPTS.filter(l => !V(l.k, h.k).visible).length === 2));
      ok('消失的愛心畫成黑板深色（和黑底同一個顏色、不是 #000）', OB4.rgbCss(V('green', 'red').heart.rgb) === OB4.rgbCss(V('green', 'red').bg.rgb) && OB4.rgbCss(V('green', 'red').bg.rgb) === 'rgb(11,26,21)');
    } catch (e) { ok('例外', false, e && e.message); }
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  };
})();
