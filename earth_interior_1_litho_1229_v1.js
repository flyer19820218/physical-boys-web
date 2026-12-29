/* ==================================================================
   earth_interior_1 分頁四「兩種分層，切換看看」寫實重畫（2026-12-29）
   只換畫面：三種模式、按鈕、狀態（LYS）、深度比例（1 km＝1 px）、各層邊界（lyCrust、LITH、ASTH）、方框出現順序都沿用原檔；
   畫錯時自動退回原本的 lyDraw。
   岩石、地景、軟流圈的貼圖只算一次；軟流圈是「固體的晶粒慢慢被拉長、錯開」，不畫成發亮的岩漿。
   地表的山、海是往後看的風景（示意，沒有照深度比例）；照比例的是正面的剖面。
   ================================================================== */
(function () {
  'use strict';
  const E = window.EI1Art, A = window.ES3Art; if (!E || !A || typeof LY === 'undefined' || typeof window.lyDraw !== 'function') return;
  const { clamp, lerp, smooth, hash, canvas, cached, label, lines } = E;
  const X0 = LY.x0, X1 = LY.x1, W = X1 - X0, Y0 = LY.y0, YM = LY.y(LY.MAX), YL = LY.y(LY.LITH), YA = LY.y(LY.ASTH), TOP = 32, COAST = 470, P = 960, HA = LY.ASTH - LY.LITH;
  const CORE = { y0: 492, y1: 528 }, WHT = '#f6f3ea', YEL = '#ffe066', NP = { plate: false }, LC = { crust: '#e3cfa6', mantle: '#ffb38a', core: '#ffcf4a', lith: '#9fd8ff', asth: '#ff9a7c' };
  const zh = () => tr('zh', 'en') === 'zh', N = (x, y, a, b, s) => A.noise(x, y, a, b, P, P, s), mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

  /* 晶粒（一顆一顆互相卡緊的礦物）：回傳 [編號, 離邊界多遠]；u 方向每 nu 格循環 */
  function cell(u, v, nu, sd) {
    let a = 9, b = 9, id = 0; const iu = Math.floor(u), iv = Math.floor(v);
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const m = ((iu + i) % nu + nu) % nu, q = m * 57.3 + (iv + j) * 113.9 + sd, d = Math.hypot(iu + i + 0.1 + 0.8 * hash(q) - u, iv + j + 0.1 + 0.8 * hash(q + 7.7) - v); if (d < a) { b = a; a = d; id = q; } else if (d < b) b = d; }
    return [id, b - a];
  }
  /* 逐點算顏色的貼圖 */
  function paint(w, h, f) { const S = canvas(w, h), k = S.getContext('2d'), im = k.createImageData(S.width, S.height), D = im.data; for (let y = 0, i = 0; y < S.height; y++) for (let x = 0; x < S.width; x++, i += 4) { const C = f(x, y); D[i] = clamp(C[0], 14, 255); D[i + 1] = clamp(C[1], 12, 255); D[i + 2] = clamp(C[2], 12, 255); D[i + 3] = C[3] === undefined ? 255 : C[3] * 255; } k.putImageData(im, 0, 0); return S; }

  /* ── 各種岩石：x 橫向（畫布座標）、d 深度 km ── */
  const surfD = x => lySurf(x) - Y0, mohoD = x => LY.SEA * (1 - smooth(COAST, 520, x)) + lyCrust(x);
  /* 冷而硬的岩石：一塊一塊的節理（裂縫），表面有稜有角 */
  function rigid(x, d, base) {
    const wx = x + N(x, d + 300, 30, 26, 201) * 16, wd = d + N(x, d + 300, 26, 30, 203) * 14, [id, e] = cell(wx / 40, wd / 24, 24, 3), h = (a, b) => N(a, b, 7, 6, 205) * 0.6 + N(a, b, 3, 2.6, 207) * 0.5, g = h(x, d + 300), em = g - h(x - 1.2, d + 298.8);
    const s = 0.94 + 0.17 * (hash(id) - 0.5) + g * 0.24 + em * 0.5 - smooth(0.05, 0, e) * 0.3 + smooth(0.05, 0.09, e) * smooth(0.16, 0.09, e) * 0.07; return [base[0] * s, base[1] * s, base[2] * s];
  }
  /* 地函的岩石（橄欖岩）：粗顆粒、扎實，越深越暖 */
  function mantle(x, d) {
    const [id, e] = cell((x + N(x, d, 18, 16, 211) * 6) / 7.5, (d + N(x, d, 16, 18, 213) * 5) / 5.4, 128, 11), big = N(x, d, 120, 60, 215) * 0.5 + N(x, d, 44, 24, 217) * 0.3, g = N(x, d, 3, 2.6, 219), k = d / LY.MAX, C = mix([198, 116, 76], [164, 70, 48], k), q = hash(id + 5);
    const D = q > 0.86 ? mix(C, [138, 122, 70], 0.34) : q < 0.06 ? mix(C, [104, 40, 36], 0.36) : C, s = 0.98 + (hash(id) - 0.5) * 0.17 + big * 0.34 + g * 0.2 - smooth(0.1, 0, e) * 0.16; return [D[0] * s, D[1] * s, D[2] * s];
  }
  /* 地殼：海洋＝深色玄武岩、大陸＝淺色花岡岩類（上面有薄薄的沉積岩層、褶皺、斷層） */
  function crust(x, d) {
    const top = x < COAST ? LY.SEA : surfD(x), z = d - top, th = mohoD(x) - top, g = N(x, d + 200, 3, 2.6, 221), g2 = N(x, d + 200, 1.9, 1.8, 223);
    const oc = (() => { const s = 0.96 + g * 0.35 + g2 * 0.2 - (hash(Math.floor(x / 3)) - 0.5) * 0.14 - z * 0.012; return z < 1.2 ? [150 * s, 142 * s, 122 * s] : [84 * s, 90 * s, 96 * s]; })();
    const cc = (() => {
      const ft = Math.floor((x + d * 0.35 + 6) / 74), fx = Math.abs((x + d * 0.35 + 6) / 74 - ft - 0), jump = (hash(ft * 3.1) - 0.5) * 6, fo = z + jump + 3.2 * Math.sin(x / 17) + N(x, d + 200, 40, 20, 225) * 10, sed = z < 9 + N(x, 200, 60, 20, 227) * 5;
      let C, s; if (sed) { const b = Math.floor((z + jump * 0.6 + 1.8 * Math.sin(x / 21)) / 2.7); C = [[214, 184, 128], [178, 140, 98], [226, 204, 158], [160, 148, 124]][((b % 4) + 4) % 4]; s = 1 + g * 0.24; }
      else { const v = Math.sin(fo * 0.8) * 0.5 + 0.5; C = mix([208, 184, 150], [172, 142, 116], v * smooth(8, 24, z) * 0.9); s = 1 + g * 0.34 + g2 * 0.28; if (g2 > 0.3) s *= 0.7; }
      if (Math.min(fx, 1 - fx) < 0.011) s *= 0.62; return [C[0] * s, C[1] * s, C[2] * s]; })();
    const m = smooth(-8, 10, x - 488 - d * 0.55 + N(x, d + 200, 12, 8, 229) * 14), o = mix(oc, cc, m), ed = th - z; return ed < 1.4 ? mix(o, [58, 38, 32], 0.55) : o;
  }

  /* 剖面正面的底圖（不含會動的軟流圈）；m＝comp／phys／both */
  const face = m => cached('lyF' + m, () => paint(W, LY.MAX + 8, (i, j) => {
    const x = X0 + i, d = j - 8; if (d < Math.min(surfD(x), 0) - 0.5) return [0, 0, 0, 0]; if (x < COAST && d < LY.SEA) return mix([96, 176, 214], [34, 98, 156], d / LY.SEA);
    if (m !== 'phys') { if (d < mohoD(x)) return crust(x, d); const C = mantle(x, d); if (m === 'comp') return C; const r = rigid(x, d, [172, 122, 98]), a = smooth(LY.LITH + 1.5, LY.LITH - 1.5, d); return mix(C, r, a * 0.62); }
    if (d < LY.LITH) { const C = rigid(x, d, mix([146, 146, 146], [132, 122, 116], d / LY.LITH)); return C; }
    const [id, e] = cell(x / 15, d / 11, 64, 31), s = 0.96 + (hash(id) - 0.5) * 0.13 + N(x, d, 90, 60, 231) * 0.3 + N(x, d, 3, 2.6, 233) * 0.22 - smooth(0.1, 0, e) * 0.13, C = mix([146, 80, 58], [122, 60, 46], (d - LY.ASTH) / 150); return [C[0] * s, C[1] * s, C[2] * s];
  }));
  /* 軟流圈：晶粒被拉長成扁扁的一片片（固體的塑性變形）；橫向 960 循環，右邊多接一段方便捲動 */
  const asth = () => cached('lyA', () => {
    const T = paint(P, HA, (x, y) => {
      const wy = y + 300 + N(x, y + 300, 120, 50, 241) * 26, [id, e] = cell(x / 30 + N(x, y + 300, 40, 14, 243) * 0.7, wy / 8.5, 32, 71), k = y / HA, bd = N(x, wy, 160, 9, 245), g = N(x, y + 300, 4, 2.6, 247), h = N(x, wy, 60, 5, 249), q = hash(id + 3), C0 = mix([214, 122, 82], [188, 92, 62], k), C = q > 0.84 ? mix(C0, [150, 132, 78], 0.45) : q < 0.1 ? mix(C0, [122, 52, 44], 0.45) : C0;
      const s = 0.98 + (hash(id) - 0.5) * 0.24 + bd * 0.34 + h * 0.24 + g * 0.2 - smooth(0.12, 0, e) * 0.17; return [C[0] * s, C[1] * s, C[2] * s]; });
    const S = canvas(P + W, HA), k = S.getContext('2d'); k.drawImage(T, 0, 0); k.drawImage(T, P, 0); return S;
  });
  /* 流動：越上面越快（速度沿用原檔：每秒 16 → 2 px）；兩份貼圖輪流淡入，晶粒會一直被剪切拉斜又不會累積成條紋 */
  const vel = f => 14 * (1 - f) + 2, TC = 14;
  function flowing(c, t, a) {
    const S = asth(), H = 2, w1 = a * Math.abs(2 * ((t / TC) % 1) - 1); c.save(); /* 第一份換圖的瞬間（相位 0）剛好被第二份蓋滿 */
    for (let n = 0; n < 2; n++) { const ph = (t / TC + n * 0.5) % 1; c.globalAlpha = n ? w1 : a; if (c.globalAlpha < 0.004 && n) continue;
      const base = Math.floor(t / TC + n * 0.5) * 173 + n * 401; for (let y = 0; y < HA; y += H) { const o = ((base - vel(y / HA) * (ph - 0.5) * TC) % P + P) % P; c.drawImage(S, o, y, W, H, X0, YL + y, W, H); } }
    c.restore();
  }
  /* 跟著流動的長晶粒（原檔的小點）：扁長、暗邊，看得出來是固體顆粒 */
  function grains(c) {
    const S = cached('lyG', () => { const T = canvas(48, 20), k = T.getContext('2d'); k.translate(24, 10); k.beginPath(); k.moveTo(-21, 3); k.quadraticCurveTo(-9, -8, 5, -6); k.quadraticCurveTo(15, -5, 21, -3); k.quadraticCurveTo(9, 8, -5, 6); k.quadraticCurveTo(-15, 5, -21, 3); const G = k.createLinearGradient(0, -7, 0, 7); G.addColorStop(0, '#efc398'); G.addColorStop(0.55, '#d29a70'); G.addColorStop(1, '#a86a4a'); k.fillStyle = G; k.fill(); k.strokeStyle = 'rgba(84,36,26,0.75)'; k.lineWidth = 1.6; k.stroke(); k.strokeStyle = 'rgba(110,56,36,0.45)'; k.lineWidth = 1; k.beginPath(); k.moveTo(-9, 1); k.lineTo(8, -2.4); k.stroke(); return T; });
    c.save(); c.beginPath(); c.rect(X0, YL, W, HA); c.clip(); for (let i = 0; i < 44; i++) { const d = LY.LITH + 7 + ((i + 0.5 + (labH(i + 5) - 0.5)) / 44) * (HA - 14), f = (d - LY.LITH) / HA, x = X0 - 16 + ((((i * 0.618 + 0.13 * labH(i + 6)) % 1) * (W + 32) + LYS.t * vel(f)) % (W + 32)), s = 0.36 + 0.26 * labH(i + 40); c.drawImage(S, x - 24 * s, LY.y(d) - 10 * s, 48 * s, 20 * s); } c.restore();
  }

  /* 地表風景：天空、海面、遠山、樹林（從剖面往後看，示意） */
  const scene = () => cached('lyS', () => {
    const q = 2, S = canvas(W * q, 48 * q), c = S.getContext('2d'); c.scale(q, q); c.translate(-X0, -TOP); let G = c.createLinearGradient(0, TOP, 0, 52); G.addColorStop(0, '#6ba9d2'); G.addColorStop(1, '#d2e8ee'); c.fillStyle = G; c.fillRect(X0, TOP, W, 44);
    for (let i = 0; i < 26; i++) { const g = Math.floor(i / 6), x = [252, 402, 560, 742, 330][g] + (hash(i * 2.3) - 0.5) * 60, y = 39 + (hash(i * 4.1) - 0.5) * 5; E.glow(c, '#ffffff', x, y, 15, 4, 0.5); }
    /* 海：越遠越淡、浪越密 */
    const hz = 47; G = c.createLinearGradient(0, hz, 0, Y0 + 4); G.addColorStop(0, '#7fb9d0'); G.addColorStop(0.35, '#2f7fae'); G.addColorStop(1, '#1f669c'); c.fillStyle = G; c.fillRect(X0, hz, W, Y0 + 4 - hz);
    for (let i = 0; i < 260; i++) { const u = Math.pow(hash(i * 1.9), 1.4), y = hz + 1 + u * 23, w = 3 + u * 13, x = X0 + hash(i * 3.7) * 330; c.strokeStyle = i % 3 ? `rgba(206,236,244,${0.18 + 0.25 * u})` : 'rgba(12,58,98,0.3)'; c.lineWidth = 0.4 + u * 0.7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 1.2 * u, x + w, y); c.stroke(); }
    /* 陸地：海岸線往右後方彎 */
    const cx = y => COAST + 2 + (Y0 + 4 - y) * 1.5 + 5 * Math.sin(y * 0.5), land = () => { c.beginPath(); c.moveTo(X1, Y0 + 8); c.lineTo(COAST, Y0 + 8); for (let y = Y0 + 4; y >= hz; y -= 1) c.lineTo(cx(y), y); c.lineTo(X1, hz); c.closePath(); };
    c.lineJoin = 'round'; land(); c.strokeStyle = 'rgba(226,246,246,0.75)'; c.lineWidth = 4; c.stroke(); G = c.createLinearGradient(0, hz, 0, Y0); G.addColorStop(0, '#93b080'); G.addColorStop(1, '#5b8c46'); c.fillStyle = G; c.fill(); c.save(); land(); c.clip(); c.strokeStyle = '#dcca98'; c.lineWidth = 5; c.beginPath(); for (let y = Y0 + 6; y >= hz; y--) c.lineTo(cx(y), y); c.stroke(); c.restore();
    /* 山脈：一欄一欄打光，山頂有雪 */
    const rg = (x, s, a) => a * (0.62 + 0.6 * (0.5 - Math.abs(N(x, 40, 34, 20, s))) + 0.5 * N(x, 40, 11, 9, s + 2) + 0.2 * N(x, 40, 4, 4, s + 4));
    for (const [a, b, bs, am, s, far] of [[528, 770, 55, 10, 251, 1], [532, 668, 62, 19, 261, 0]]) { const im = 0.5; for (let x = a; x < Math.min(b, X1); x += im) { const ev = smooth(a, a + 34, x) * smooth(b, b - 40, x), H = rg(x, s, am) * ev, sl = (rg(x + 1.6, s, am) - rg(x - 1.6, s, am)) * 0.3; for (let y = 0; y < H; y += im) { const r = N(x + y * 0.9, y * 0.8 + 100, 7, 7, s + 6) * 1.1 + N(x - y * 0.7, y * 1.1 + 100, 2.6, 2.6, s + 8) * 0.6, li = clamp(0.78 + sl * 0.5 + r * 0.9, 0.42, 1.25), h = y / am, sn = !far && y > am * 0.72 + r * 6 ? 1 : 0; let C = sn ? [242, 246, 250] : mix([84, 112, 66], [138, 122, 106], smooth(0.12, 0.42, h + r * 0.3)); if (far) C = mix(C, [160, 190, 206], 0.62); const L = far ? lerp(li, 1, 0.5) : sn ? lerp(li, 1, 0.45) : li; c.fillStyle = `rgb(${C.map(v => Math.round(clamp(v * L, 0, 255))).join()})`; c.fillRect(x, bs - y, im + 0.1, im + 0.1); } } }
    /* 樹林：前面大、後面小 */
    for (let i = 0; i < 420; i++) { const u = i / 420, y = 58 + u * 12, x = cx(y) + 12 + hash(i * 2.7) * (X1 - cx(y)), s = (0.8 + u * 1.5) * (0.7 + 0.6 * hash(i * 5.1)); if (N(x, y * 6, 40, 40, 271) < -0.12 || x > X1) continue; c.fillStyle = 'rgba(26,52,28,0.4)'; c.fillRect(x - s, y - 0.4, s * 2.6, 0.9); c.fillStyle = ['#2f6334', '#3d7a3c', '#4c8a44', '#28562f'][i % 4]; c.beginPath(); c.arc(x, y - s, s, 0, 6.3); c.fill(); c.fillStyle = 'rgba(190,220,130,0.4)'; c.beginPath(); c.arc(x - s * 0.3, y - s * 1.3, s * 0.45, 0, 6.3); c.fill(); }
    return S;
  });

  const core = () => cached('lyC', () => { const h = CORE.y1 - CORE.y0, S = canvas(W, h), k = S.getContext('2d'); k.drawImage(E.tile('core', W, h, { k0: 0.25, k1: 0.6 }), 0, 0); return S; });
  /* 鋸齒斷開：省略 400～2900 km */
  function torn(c) {
    const z = (y0, rev) => { const n = Math.ceil(W / 12); for (let i = 0; i <= n; i++) { const k = rev ? n - i : i, x = X0 + k * 12; c.lineTo(x, y0 + (k % 2 ? -4 : 4)); } };
    c.save(); c.beginPath(); c.rect(X0, YM, W, CORE.y0 - YM); c.clip(); c.fillStyle = '#7f3f2c'; c.fillRect(X0, YM, W, CORE.y0 - YM); c.beginPath(); z(478); z(486, 1); c.closePath(); c.fillStyle = '#14292a'; c.fill(); c.strokeStyle = WHT; c.lineWidth = 2; for (const y of [478, 486]) { c.beginPath(); z(y); c.stroke(); } c.restore();
  }
  function dash(c, y, col, w) { c.save(); c.strokeStyle = 'rgba(34,18,14,0.6)'; c.lineWidth = w + 3; c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); c.setLineDash([11, 7]); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore(); }
  /* 岩石圈整塊一起移動：每一個箭頭速度都一樣 */
  function arrows(c) {
    const off = (LYS.t * 14) % 60; c.save(); c.lineJoin = c.lineCap = 'round'; for (const y of [LY.y(24), LY.y(87)]) for (let x = X0 + off - 60; x < X1; x += 60) { const a = smooth(X0 + 6, X0 + 40, x) * smooth(X1 - 6, X1 - 44, x + 14); if (a <= 0) continue; c.globalAlpha = a; for (const [w, col] of [[6.5, 'rgba(26,30,32,0.6)'], [3, '#f4f8fa']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 14, y); c.moveTo(x + 7, y - 6); c.lineTo(x + 14, y); c.lineTo(x + 7, y + 6); c.stroke(); } } c.restore();
  }
  /* 一層一個框，框線畫出來（同原檔）；S＝每一行字，第一行是名字 */
  function box(c, x, y0, y1, w, col, p, S, o) {
    if (p <= 0) return; o = o || {}; const h = y1 - y0, per = 2 * (w + h), rr = () => { c.beginPath(); if (c.roundRect) c.roundRect(x, y0, w, h, 8); else c.rect(x, y0, w, h); }, al = Math.min(1, p * 1.6);
    c.save(); c.globalAlpha = al; rr(); c.fillStyle = 'rgba(14,34,34,0.92)'; c.fill(); c.globalAlpha = al * 0.13; c.fillStyle = col; c.fill(); c.globalAlpha = al; c.setLineDash([per * Math.min(1, p), per]); c.strokeStyle = col; c.lineWidth = 4; rr(); c.stroke(); c.setLineDash([]);
    const lh = o.lh || 27, y = (y0 + y1) / 2 - lh * (S.length - 1) / 2 + 8; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; S.forEach((s, i) => { c.font = `bold ${i ? 22 : o.big || 24}px "Noto Sans TC", "JetBrains Mono"`; c.fillStyle = i ? '#e9efeb' : col; c.fillText(s, x + w / 2, y + i * lh); }); c.restore();
  }

  function draw(c, t, dt) {
    LYS.t += dt; LYS.since += dt; const m = LYS.mode, phys = m !== 'comp', both = m === 'both', comp = m !== 'phys', Z = zh(), rv = k => clamp((LYS.since - k * 0.45) / 0.5, 0, 1);
    asth(); /* 先算好，切換模式時才不會卡一下 */
    c.drawImage(scene(), X0, TOP, W, 48);
    c.save(); c.beginPath(); c.rect(X0, TOP, W, YM - TOP); c.clip(); c.drawImage(face(m), X0, Y0 - 8);
    /* 海面的浪光慢慢移動 */
    c.fillStyle = 'rgba(240,250,252,0.7)'; for (let i = 0; i < 12; i++) { const u = (i * 22 + LYS.t * 6) % (COAST - X0 - 16); c.fillRect(X0 + 4 + u, Y0 - 0.6, 9, 1.3); }
    if (phys) { flowing(c, LYS.t, both ? 0.86 : 1); grains(c);
      /* 岩石圈底部的陰影：硬的一整塊壓在上面 */
      const G = c.createLinearGradient(0, YL, 0, YL + 12); G.addColorStop(0, 'rgba(50,22,16,0.4)'); G.addColorStop(1, 'rgba(50,22,16,0)'); c.fillStyle = G; c.fillRect(X0, YL, W, 12); arrows(c); }
    c.restore();
    if (comp) { torn(c); c.drawImage(core(), X0, CORE.y0); }
    if (phys) { dash(c, YL, '#fff6de', 3); dash(c, YA, '#ffcfae', 2.4); }
    c.strokeStyle = 'rgba(246,243,234,0.75)'; c.lineWidth = 2; c.strokeRect(X0, TOP, W, YM - TOP); if (comp) c.strokeRect(X0, CORE.y0, W, CORE.y1 - CORE.y0);
    /* 深度刻度 */
    c.fillStyle = WHT; c.font = 'bold 22px "Noto Sans TC", "JetBrains Mono"'; c.textBaseline = 'alphabetic'; c.textAlign = 'right'; c.strokeStyle = WHT;
    for (let d = 0; d <= LY.MAX; d += 50) { const y = LY.y(d), b = d % 100 === 0; c.lineWidth = b ? 2.4 : 1.4; c.beginPath(); c.moveTo(X0 - (b ? 8 : 5), y); c.lineTo(X0, y); c.stroke(); if (b) c.fillText(d + ' km', X0 - 11, y + 8); } c.textAlign = 'left';

    label(c, tr('依真實比例畫：深度 0～400 km（橫的方向縮短了）', 'Depth to scale: 0–400 km (width compressed)'), (X0 + X1) / 2, 23, '#dbe5e0', 'center', NP);
    label(c, tr('海洋', 'Ocean'), 300, 62, '#d8f0ff', 'center'); label(c, tr('大陸', 'Continent'), Z ? 710 : 692, 62, '#d6f5c8', 'center');
    if (comp) {
      const lw = 122, yc = LY.y(LY.CC); label(c, tr('依組成物質：3 層', 'By composition: 3'), 6, 28, YEL, 'left', NP);
      box(c, 6, 54, yc - 2, lw, LC.crust, rv(0), [tr('地殼', 'Crust'), tr('7～40 km', '7–40 km')], { lh: 23, big: 23 });
      box(c, 6, yc + 3, 484, lw, LC.mantle, rv(1), Z ? ['地函', '地殼底部', '到約', '2900 km'] : ['Mantle', 'crust base', 'to about', '2900 km'], { lh: 30, big: 26 });
      box(c, 6, CORE.y0 - 2, CORE.y1 + 2, 200, LC.core, rv(2), [tr('地核　到地心', 'Core: to centre')], { big: 23 });
      label(c, tr('中間省略，沒有照比例', 'Gap skipped, not to scale'), (X0 + X1) / 2, 460, WHT, 'center');
      label(c, tr('地核：約 2900 km 到地心（約 6370 km）', 'Core: ~2900 km to the centre (~6370 km)'), (X0 + X1) / 2, CORE.y1 - 10, '#4a2608', 'center', NP);
      if (!both) { c.strokeStyle = 'rgba(24,20,20,0.7)'; for (const [w, col] of [[5, 'rgba(24,20,20,0.7)'], [2.2, WHT]]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(330, 112); c.lineTo(330, 79); c.stroke(); c.beginPath(); c.arc(330, 78, w * 0.7 + 1, 0, 6.3); c.fill(); }
        label(c, tr('海洋地殼 約 7 km', 'Oceanic crust ~7 km'), 336, 132, WHT, 'center'); label(c, tr('大陸地殼 約 40 km', 'Continental crust ~40 km'), Z ? 642 : 612, 98, '#ffe9bd', 'center'); }
    }
    if (phys) {
      const rx = X1 + 10, rw = LY.W - rx - 6, k0 = both ? 3 : 0; label(c, tr('依物理性質：2 層', 'By properties: 2'), rx + rw / 2, 28, YEL, 'center', NP);
      box(c, rx, 54, YL - 2, rw, LC.lith, rv(k0), both ? (Z ? ['岩石圈', '約 100 km，堅硬', '＝地殼＋', '地函最上部'] : ['Lithosphere', '~100 km, rigid', '= crust +', 'top mantle']) : (Z ? ['岩石圈', '約 100 km，堅硬', '整塊一起移動'] : ['Lithosphere', '~100 km, rigid', 'moves as', 'one piece']), { lh: 26 });
      box(c, rx, YL + 3, YA, rw, LC.asth, rv(k0 + 1), Z ? ['軟流圈', '約 100～250 km', '可塑、極緩慢流動', '在地函裡面'] : ['Asthenosphere', '~100–250 km', 'plastic,', 'slow flow,', 'inside mantle'], { lh: 27 });
      if (!both) { if (Z) label(c, '地函的其他部分', rx + rw / 2, (YA + YM) / 2 + 8, '#e6b39a', 'center', NP); else lines(c, ['Rest of', 'the mantle'], rx + rw / 2, (YA + YM) / 2 - 4, '#e6b39a', 'center', { bg: 'rgba(16,34,32,0)' });
        label(c, tr('岩石圈整塊一起移動 →', 'The lithosphere moves as one piece →'), (X0 + X1) / 2, LY.y(64), WHT, 'center'); }
      else { label(c, tr('岩石圈 ＝ 地殼 ＋ 地函最上部', 'Lithosphere = crust + uppermost mantle'), (X0 + X1) / 2, LY.y(64), YEL, 'center'); label(c, tr('軟流圈在地函裡面', 'The asthenosphere is inside the mantle'), (X0 + X1) / 2, LY.y(180), YEL, 'center'); }
    }
  }
  const old = window.lyDraw; let bad = false;
  window.lyDraw = function (c, t, dt) {
    if (bad) return old(c, t, dt);
    c.save(); try { draw(c, t, dt); c.restore(); } catch (e) { bad = true; console.warn('litho redraw fallback', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; old(c, t, dt); }
  };
})();
