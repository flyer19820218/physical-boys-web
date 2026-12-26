/* weather_airmass_front_4｜wfFront：從側面切開鋒面，再站到測站裡看它通過。
   步 1 冷鋒結構；2 冷鋒通過測站（同步畫氣溫線、雨量柱）；3 暖鋒結構；4 暖鋒通過測站；5 冷暖鋒並排比較。
   整支共用一個「世界」：x 向右、y 向下（地面近緣 y＝446，遠緣 392），鏡頭＝{L 左緣, k 倍率}；鋒面永遠由左往右走。
   立體感：剖面線往右上方平移 (DX,DY) 得到遠側剖面線，中間那片就是鋒面；地上的鋒面線直接帶天氣圖記號。
   畫面內容全由鋒面位置決定（純函式）：測站氣溫、雨量＝鋒面離測站多遠的函數，雨區和雲用同一組距離。
   氣溫沿用舊版數值：冷鋒 26→16 °C、暖鋒 12→22 °C。高度、坡度、雨區寬度都是示意（高度放大很多倍）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WF) return;
  const L = WF.L, { clamp01, ease, lerp, hash } = W5, TAU = Math.PI * 2, COLD = WF.COLD, WARM = WF.WARM, RAIN = '#7cc7ff', TEMP = WF.HEAT;
  const G = 446, DX = 46, DY = -54, MID = 0.35, GM = G + DY * MID, XM = DX * MID;   /* MID：測站、雨、雲所在的深度 */
  const ST = 930, S0 = ST - XM;                                                      /* 鋒面近緣走到 S0 時，剛好通過測站 */
  const col3 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  /* ═══ 科學模型：剖面高度、測站氣溫與雨量（都是離鋒面距離的函數） ═══ */
  const TOP = 288;
  const hCold = b => (b <= 0 ? 0 : TOP * (1 - Math.exp(-b / 82)));                   /* b＝鋒後多遠；陡 */
  const hWarm = a => (a <= 0 ? 0 : 330 * (1 - Math.exp(-a / 640)));                  /* a＝鋒前多遠；緩 */
  const RC = [-232, -22], RW = [16, 310];                                            /* 雨區：相對鋒面的 x */
  const edge = (x, a, b, w) => ease((x - a) / w) * ease((b - x) / w);
  const rainC = xf => edge(S0 - xf, RC[0] - 12, RC[1] + 12, 34), rainW = xf => 0.42 * edge(S0 - xf, RW[0] - 14, RW[1] + 16, 34);
  const tempC = xf => lerp(26, 16, ease((xf - S0 + 8) / 190)), tempW = xf => lerp(12, 22, ease((xf - S0 + 12) / 170));

  /* ═══ 底圖 ═══ */
  const lg = (g, y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(z => q.addColorStop(z[0], z[1])); return q; };
  const soft = (g, x, y, rx, ry, q, a) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const z = g.createRadialGradient(0, 0, 0, 0, 0, rx); z.addColorStop(0, WF.css(q, a)); z.addColorStop(0.5, WF.css(q, a * 0.6)); z.addColorStop(1, WF.css(q, 0)); g.fillStyle = z; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); };
  const skyImg = () => WF.cache('ffSky', 960, 460, g => {
    g.fillStyle = lg(g, 0, 440, [[0, '#123646'], [0.5, '#2b6478'], [0.86, '#7fa9ae'], [1, '#cfd6c0']]); g.fillRect(0, 0, 960, 460);
    for (let i = 0; i < 26; i++) soft(g, hash(i + 3) * 960, 150 + hash(i + 40) * 270, 110 + 150 * hash(i + 70), 6 + 9 * hash(i + 9), [226, 238, 236], 0.10);
  });
  const WX = -120, WW0 = 2420, HY = 392;   /* 地面圖：世界 x −120～2300，y 330～640 */
  const landImg = () => WF.cache('ffLand', WW0, 310, g => {
    g.translate(0, -330);
    /* 遠山兩層 */
    [[34, '#57818a', 0.011, 1], [22, '#4b7466', 0.019, 5]].forEach(([h, col, f, s]) => { g.beginPath(); g.moveTo(0, HY + 6); for (let x = 0; x <= WW0; x += 6) g.lineTo(x, HY - h * (0.45 + 0.35 * Math.sin(x * f + s) + 0.2 * Math.sin(x * f * 2.7 + s * 2) + 0.09 * Math.sin(x * f * 7 + s))); g.lineTo(WW0, HY + 6); g.closePath(); g.fillStyle = lg(g, HY - h, HY + 4, [[0, col], [1, '#8db09a']]); g.fill(); });
    g.fillStyle = lg(g, HY, G, [[0, '#8fb27a'], [0.3, '#739f5c'], [1, '#558544']]); g.fillRect(0, HY, WW0, G - HY + 4);
    /* 田地：跟鋒面同一個斜向，看得出深度 */
    const Q = (x0, x1, d0, d1) => { g.beginPath(); [[x0, d0], [x1, d0], [x1, d1], [x0, d1]].forEach(([x, d], i) => { const X = x + DX * d, Y = G + DY * d; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
    for (let i = 0, x = -90; x < WW0; i++) {
      const w = 90 + 110 * hash(i + 21); [[0.04, 0.44], [0.5, 0.74], [0.78, 0.95]].forEach(([a, b], j) => {
        const q = hash(i * 3 + j + 60); if (q < 0.3) return; const x0 = x + 5 + 30 * hash(i + j * 9), x1 = x + w - 5; Q(x0, x1, a, b); g.fillStyle = q > 0.78 ? 'rgba(206,186,104,0.55)' : q > 0.55 ? 'rgba(58,116,66,0.5)' : 'rgba(150,192,98,0.45)'; g.fill();
        g.save(); g.clip(); g.strokeStyle = 'rgba(38,78,46,0.28)'; g.lineWidth = 1.2; for (let d = a; d < b; d += 0.055) { g.beginPath(); g.moveTo(x0 + DX * d, G + DY * d); g.lineTo(x1 + DX * d, G + DY * d); g.stroke(); } g.restore();
      }); x += w;
    }
    /* 樹叢 */
    for (let i = 0; i < 150; i++) { const d = 0.45 + 0.55 * hash(i + 300), x = hash(i + 500) * WW0, y = G + DY * d, r = (1.15 - d * 0.55) * (6 + 5 * hash(i)); if (Math.abs(x + WX - ST) < 90 && d < 0.75) continue; soft(g, x + r * 0.5, y + 1, r * 1.5, r * 0.4, [24, 52, 34], 0.5); [[0, -r * 0.75, r], [-r * 0.6, -r * 0.4, r * 0.7], [r * 0.6, -r * 0.4, r * 0.7]].forEach(([a, b, q]) => { const z = g.createRadialGradient(x + a - q * 0.35, y + b - q * 0.4, 0, x + a, y + b, q); z.addColorStop(0, '#9ac070'); z.addColorStop(0.6, '#4e8148'); z.addColorStop(1, '#2c5636'); g.fillStyle = z; g.beginPath(); g.arc(x + a, y + b, q, 0, TAU); g.fill(); }); }
    /* 切開的土層 */
    const top = x => G + Math.sin(x * 0.021) * 1.4 + Math.sin(x * 0.057); g.save(); g.beginPath(); g.moveTo(0, 640); for (let x = 0; x <= WW0; x += 6) g.lineTo(x, top(x)); g.lineTo(WW0, 640); g.closePath(); g.clip();
    g.fillStyle = lg(g, G, 640, [[0, '#6c9a4c'], [0.045, '#47703c'], [0.07, '#7d5e3d'], [0.35, '#644a31'], [1, '#33291f']]); g.fillRect(0, G - 5, WW0, 220);
    for (let b = 0; b < 4; b++) { g.beginPath(); const Y = x => G + 32 + b * 31 + 5 * Math.sin(x * 0.012 + b * 2) + 3 * Math.sin(x * 0.04 + b); for (let x = 0; x <= WW0; x += 8) x ? g.lineTo(x, Y(x)) : g.moveTo(x, Y(x)); g.lineWidth = 9; g.strokeStyle = b % 2 ? 'rgba(38,26,17,0.32)' : 'rgba(170,132,90,0.22)'; g.stroke(); }
    for (let i = 0; i < 330; i++) { const r = 1.6 + 5 * Math.pow(hash(i + 60), 2), x = hash(i + 90) * WW0, y = G + 20 + 165 * hash(i + 700); g.fillStyle = 'rgba(28,19,12,0.35)'; g.beginPath(); g.ellipse(x + 1, y + 1.5, r * 1.5, r, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(190,164,128,0.5)'; g.beginPath(); g.ellipse(x, y, r * 1.4, r * 0.9, 0, 0, TAU); g.fill(); }
    g.restore(); g.lineCap = 'round';
    for (let x = 2; x < WW0; x += 4) { const q = hash(x + 0.5); g.strokeStyle = q > 0.5 ? '#a6cc74' : '#64934a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, top(x) + 2); g.quadraticCurveTo(x + q * 2, top(x) - 2, x + (q - 0.5) * 7, top(x) - 3 - q * 5); g.stroke(); }
  });
  const cirrus = () => WF.cache('ffCi', 300, 90, g => {   /* 卷雲：高處的細絲，尾端帶鉤 */
    g.lineCap = 'round';
    for (let i = 0; i < 12; i++) soft(g, 70 + 160 * hash(i + 205), 26 + 40 * hash(i + 245), 46 + 18 * hash(i + 225), 4 + 4 * hash(i + 265), [248, 251, 250], 0.30);
    for (let i = 0; i < 7; i++) { const X = 14 + 24 * i + 10 * hash(i + 5), Y = 72 - 7 * i + 12 * hash(i + 45), w = 105 + 25 * hash(i + 85); for (let j = 0; j < 16; j++) { const o = j * 0.9, z = j * 2.6 * (0.4 + hash(i * 20 + j)); g.strokeStyle = 'rgba(252,253,251,' + (0.26 - j * 0.012) + ')'; g.lineWidth = 2.2 - j * 0.09; g.beginPath(); g.moveTo(X + z, Y + o); g.bezierCurveTo(X + w * 0.35, Y - 2 + o * 0.7, X + w * 0.7, Y - 5 + o * 0.3, X + w - z * 0.2, Y - 12 + o * 0.15); g.quadraticCurveTo(X + w + 7, Y - 17, X + w + 1, Y - 20 + o * 0.1); g.stroke(); } }
  });

  /* ═══ 場景 ═══ S＝{cam:{L,k}, cf 冷鋒 x, wf 暖鋒 x, ground:0..1（暖鋒高度線接手的比例）, cg 冷鋒雲成長, wg 暖鋒雲長到鋒前多遠, cr／wr 雨, st 測站透明度…}
       有冷鋒：冷空氣在它後面；有暖鋒：冷空氣在它前面。兩個都有時（步 3 開頭）冷空氣夾在中間。 */
  function heightFn(S) {
    return x => { let h = S.cf == null ? TOP : hCold(S.cf - x); if (S.wf != null) h = Math.min(h, lerp(TOP, hWarm(x - S.wf), S.mix == null ? 1 : S.mix)); return h; };
  }
  function scene(c, S, t) {
    const k = S.cam.k, X0 = S.cam.L, X1 = X0 + S.w / k, H = heightFn(S), y1 = 540 / k;
    c.drawImage(skyImg(), X0, 0, X1 - X0, 460);
    /* 暖空氣：整片天空先染淡紅，靠近地面較濃 */
    const q = c.createLinearGradient(0, 60, 0, G); q.addColorStop(0, 'rgba(255,107,107,0.03)'); q.addColorStop(0.55, 'rgba(255,107,107,0.17)'); q.addColorStop(1, 'rgba(255,107,107,0.36)'); c.fillStyle = q; c.fillRect(X0, 0, X1 - X0, G);
    c.drawImage(landImg(), WX, 330, WW0, 310); if (y1 > 636) { c.fillStyle = '#33291f'; c.fillRect(X0, 636, X1 - X0, y1 - 636); }
    /* 冷空氣體：剖面多邊形＋往遠處延伸的鋒面 */
    const A = Math.max(X0 - 90, S.wf == null ? -1e9 : S.wf), B = Math.min(X1 + 10, S.cf == null ? 1e9 : S.cf), P = [];
    if (B > A) {
      for (let x = A; x < B; x += (B - x < 90 || x - A < 40 ? 4 : 12)) P.push([x, G - H(x)]); P.push([B, G - H(B)]);
      const line = (dx, dy, on) => P.forEach((p, i) => (i || on ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy)));
      const body = dx => { c.beginPath(); line(dx * DX, dx * DY); c.lineTo(B + dx * DX, G + dx * DY); c.lineTo(A + dx * DX, G + dx * DY); c.closePath(); };
      body(1); c.fillStyle = 'rgba(44,120,158,0.26)'; c.fill();
      body(0); const z = c.createLinearGradient(0, G - TOP, 0, G); z.addColorStop(0, 'rgba(70,170,214,0.34)'); z.addColorStop(0.6, 'rgba(38,128,176,0.55)'); z.addColorStop(1, 'rgba(30,108,160,0.66)'); c.fillStyle = z; c.fill();
      /* 冷空氣裡緩緩流動的霧氣與密密的粒子（密度大） */
      c.save(); c.clip(); const ref = S.cf != null ? S.cf : S.wf, sg = S.cf != null ? -1 : 1;
      for (let i = 0; i < 46; i++) { const u = hash(i + 11) * 1300, x = ref + sg * u + 16 * Math.sin(t * 0.5 + i); if (x < X0 - 90 || x > X1 + 90) continue; const y = G - 16 - hash(i + 61) * 240, m = WF.cache('ffFog', 180, 60, g => soft(g, 90, 30, 90, 28, [176, 228, 246], 0.5)); c.globalAlpha = 0.34; c.drawImage(m, x - 90, y - 30, 180, 60); }
      c.globalAlpha = 1;
      for (let i = 0; i < 150; i++) { const x = ref + sg * (14 + 1300 * hash(i + 131)) + 5 * Math.sin(t * 1.3 + i * 2); if (x < X0 || x > X1) continue; const h = H(x); WF.dot(c, x, G - h * (0.05 + 0.9 * hash(i + 231)) + 3 * Math.sin(t * 1.7 + i), 3, COLD, 0.85); }
      c.restore();
      /* 鋒面（交界面）：亮面＋等距的淡線 */
      c.beginPath(); line(0, 0); for (let i = P.length - 1; i >= 0; i--) c.lineTo(P[i][0] + DX, P[i][1] + DY); c.closePath(); c.fillStyle = 'rgba(160,226,248,0.26)'; c.fill();
      c.lineJoin = 'round'; [0.33, 0.66, 1].forEach(d => { c.beginPath(); line(DX * d, DY * d); c.lineWidth = 1.6; c.strokeStyle = 'rgba(206,242,252,' + (0.42 - d * 0.2) + ')'; c.stroke(); });
      c.beginPath(); line(0, 0); c.lineWidth = 7; c.strokeStyle = 'rgba(13,32,40,0.35)'; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#c9f1ff'; c.stroke();
    }
    /* 暖空氣的粒子：比較稀疏（密度小） */
    for (let i = 0; i < 70; i++) { const x = X0 + ((hash(i + 431) * 1500 + (S.wf != null ? t * 16 : t * -7)) % 1500 + 1500) % 1500, y = 60 + 370 * hash(i + 531) + 4 * Math.sin(t + i); if (x > X1 || G - y < H(x) + 8) continue; WF.dot(c, x, y, 3, WARM, 0.8); }
    if (S.cf != null) symLine(c, S.cf, 0); if (S.wf != null) symLine(c, S.wf, 1);
    if (S.cf != null) coldFront(c, S, t, 0); if (S.wf != null) warmFront(c, S, t, 0);
    if (S.st > 0) station(c, S, t);
    if (S.cf != null) coldFront(c, S, t, 1); if (S.wf != null) warmFront(c, S, t, 1);
  }
  /* 地上的鋒面線：天氣圖記號平貼在地面，指向移動方向（右） */
  function symLine(c, x, kind) {
    const P = d => [x + DX * d, G + DY * d]; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let p = 0; p < 2; p++) {
      c.strokeStyle = p ? (kind ? WARM : COLD) : 'rgba(13,32,26,0.6)'; c.fillStyle = c.strokeStyle; c.lineWidth = p ? 6 : 11; c.beginPath(); c.moveTo(...P(0)); c.lineTo(...P(1)); c.stroke();
      [0.26, 0.74].forEach(d => { const r = 0.19, m = P(d); c.beginPath(); if (!kind) { c.moveTo(...P(d - r)); c.lineTo(m[0] + 32, m[1] + 1); c.lineTo(...P(d + r)); } else for (let i = 0; i <= 14; i++) { const e = Math.PI * i / 14, w = P(d - r * Math.cos(e)); c.lineTo(w[0] + 19 * Math.sin(e), w[1]); } c.closePath(); if (p) c.fill(); else { c.lineWidth = 5; c.stroke(); } });
    }
  }
  /* 冷鋒：雲、雨、被抬升的暖空氣。layer 0＝測站後面（遠處的雨、雲），1＝測站前面（近處的雨、氣流） */
  const CC = [ /* 相對鋒面 x、雲底離地高、寬、高、種類、seed、dark、幾時長出來 */
    [-232, 268, 150, 74, 'cu', 1, 0.35, 0.45, 0], [-176, 246, 170, 104, 'cu', 2, 0.55, 0.3, 0], [-8, 172, 112, 70, 'cu', 0, 0.1, 0.05, 1], [-40, 182, 150, 116, 'cu', 1, 0.3, 0, 0], [-112, 192, 236, 220, 'cb', 0, 0.5, 0.15, 1], [-196, 230, 150, 70, 'cu', 0, 0.75, 0.5, 1]];
  const LC = [[[300, 40], [170, 46], [70, 66], [14, 118], [-24, 186], [-60, 258], [-96, 330]], [[300, 104], [180, 112], [92, 142], [44, 196], [14, 262], [-14, 336]], [[210, 18], [110, 22], [44, 40], [2, 92], [-34, 152], [-78, 222], [-130, 292]]].map(p => WF.curve(p.map(([x, h]) => [x, -h]), 9));
  function coldFront(c, S, t, layer) {
    const x = S.cf, g = S.cg, r = S.cr, a = S.ca == null ? 1 : S.ca; if (a <= 0) return;
    if (layer === 0) { WF.rain(c, x + RC[0] + 14, x + RC[1] + 18, G - 250, G - 40, t, { n: 150, slant: 22, a: 0.6 * r * a, v: 1.15 }); }
    else WF.rain(c, x + RC[0] - 8, x + RC[1] - 6, G - 188, G - 6, t + 3, { n: 150, slant: 20, a: 0.95 * r * a, v: 1.25 });
    if (layer === 0) return void CC.forEach(([dx, h, w, hh, kind, seed, dark, at]) => { const q = ease((g - at) / 0.5); if (q > 0) WF.cloud(c, x + dx + XM, G - h + 6, w * (0.4 + 0.6 * q), hh * (0.18 + 0.82 * q), { kind, seed, dark: dark * (0.3 + 0.7 * r), a: Math.min(1, q * 2.5) * a, t }); });
    const up = S.cu == null ? 1 : S.cu; if (up > 0) { c.save(); c.translate(x, G); LC.forEach((p, i) => WF.stream(c, p, t + i * 0.8, { col: '#ff6b6b', lw: 5.5 - i * 0.5, n: 2, speed: 135, base: 0.3, head: 17, a: a * up, grow: S.gr })); c.restore(); }
    const push = S.cp == null ? 1 : S.cp; if (push > 0) [[26, 330], [92, 360]].forEach(([h, l], i) => WF.stream(c, [[x - l, G - h], [x - l * 0.6, G - h], [x - 34 - i * 26, G - h]], t + i * 1.3, { col: '#9beaff', lw: 6.5, n: 2, speed: 95, base: 0.2, head: 19, a: a * push }));
  }
  /* 暖鋒：雲沿著平緩的鋒面鋪開，近處低而厚、遠處高而薄 */
  const WC = []; for (let i = 0; i < 10; i++) { const a = 40 + i * 64, f = i / 9; WC.push([a, lerp(300, 270, f), lerp(74, 34, f), i % 3, lerp(0.95, 0.1, Math.min(1, f * 1.5)), lerp(1, 0.75, f)]); }
  const LW = [[-330, 34, 20], [-330, 84, 62], [-250, 140, 112]].map(([x0, h0, up]) => { const p = []; for (let x = x0; x <= 700; x += 16) { const s = ease((x + 130) / 260); p.push([x, -lerp(h0, hWarm(Math.max(0, x)) + up, s)]); } return p; });
  function warmFront(c, S, t, layer) {
    const x = S.wf, g = S.wg, r = S.wr, a = S.wa == null ? 1 : S.wa; if (a <= 0) return;
    if (layer === 0) { WF.rain(c, x + RW[0] + 16, x + RW[1] + 34, G - 160, G - 40, t * 0.62, { n: 105, slant: 5, a: 0.62 * r * a, v: 1 }); }
    else WF.rain(c, x + RW[0] + 2, x + RW[1] + 8, G - 150, G - 6, t * 0.62 + 3, { n: 105, slant: 5, a: 0.8 * r * a, v: 1 });
    if (layer === 0) { [[690, 292, 250, 74, 0.95], [860, 318, 270, 80, 0.85], [560, 268, 200, 56, 0.5]].forEach(([dx, h, w, hh, al], i) => { const q = ease((g - dx + 60) / 160); if (q > 0) { c.save(); c.globalAlpha *= q * al * a; c.drawImage(cirrus(), x + dx - w / 2 + 6 * Math.sin(t * 0.3 + i), G - h - hh, w, hh); c.restore(); } });
    for (let i = WC.length - 1; i >= 0; i--) { const [d, w, h, seed, dark, al] = WC[i], q = ease((g - d + 40) / 170); if (q > 0 && i < 6) WF.cloud(c, x + d + XM + 50, G - Math.max(156, hWarm(d) + 6) - h * 0.5, w * 0.86 * (0.6 + 0.4 * q), h * 0.75 * q, { kind: 'st', seed: (seed + 1) % 3, dark: dark * 0.6, a: Math.min(1, q * 1.6) * a, t }); if (q > 0) WF.cloud(c, x + d + XM + 20, G - Math.max(156, hWarm(d) + 6), w * (0.6 + 0.4 * q), h * (0.4 + 0.6 * q), { kind: 'st', seed, dark: dark * (0.4 + 0.6 * r), a: Math.min(1, q * 1.6) * al * a, t }); } return; }
    c.save(); c.translate(x, G); LW.forEach((p, i) => WF.stream(c, p, t + i * 1.5, { col: '#ff6b6b', lw: 5.5 - i * 0.5, n: 4, speed: 66, base: 0.28, head: 17, a: a * (S.wu == null ? 1 : S.wu), grow: S.gr })); c.restore();
    WF.stream(c, [[x + 380, G - 34], [x + 480, G - 34], [x + 600, G - 34]], t, { col: '#9beaff', lw: 5, n: 1, speed: 46, base: 0.2, head: 16, a: a * 0.9 });
  }

  /* ═══ 測站：百葉箱、雨量筒、溫度計、瑪爾斯 ═══ */
  const boxImg = () => WF.cache('ffBox', 64, 92, g => {
    g.lineCap = 'round'; g.strokeStyle = '#d9dccf'; g.lineWidth = 4.5; [[13, 50, 9, 90], [51, 50, 55, 90], [22, 48, 20, 84], [42, 48, 44, 84]].forEach(l => { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
    const q = g.createLinearGradient(8, 0, 56, 0); q.addColorStop(0, '#fbfaf2'); q.addColorStop(0.6, '#e6e8df'); q.addColorStop(1, '#a9b6b4'); g.fillStyle = q; W5.rr(g, 8, 14, 48, 40, 2); g.fill();
    for (let y = 19; y < 52; y += 5) { g.strokeStyle = 'rgba(86,108,112,0.75)'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(12, y); g.lineTo(30, y + 1.5); g.moveTo(34, y); g.lineTo(52, y + 1.5); g.stroke(); }
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(2, 15); g.lineTo(32, 3); g.lineTo(62, 15); g.lineTo(60, 18); g.lineTo(4, 18); g.closePath(); g.fill(); g.strokeStyle = '#8fa09f'; g.lineWidth = 1.4; g.stroke();
  });
  function umbrella(c, hx, hy, top, o) {   /* 傘柄在角色後面；o＝張開 0..1 */
    if (o <= 0.01) return; const w = lerp(9, 62, o), h = lerp(46, 30, o), y = top;
    WF.withA(c, Math.min(1, o * 4), () => {
      c.lineCap = 'round'; c.strokeStyle = '#e8d9a8'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(hx, y - 4); c.lineTo(hx, hy + 6); c.arc(hx - 5, hy + 6, 5, 0, Math.PI); c.stroke();
      const E = i => hx - w + w * 2 * i / 6, g = c.createLinearGradient(hx - w, y - h, hx + w, y + 10); g.addColorStop(0, '#fff0a8'); g.addColorStop(0.45, '#ffd23f'); g.addColorStop(1, '#c78a1c');
      c.beginPath(); c.moveTo(hx - w, y); c.bezierCurveTo(hx - w * 0.92, y - h * 0.95, hx - w * 0.35, y - h * 1.22, hx, y - h * 1.22); c.bezierCurveTo(hx + w * 0.35, y - h * 1.22, hx + w * 0.92, y - h * 0.95, hx + w, y); for (let i = 5; i >= 0; i--) c.quadraticCurveTo((E(i) + E(i + 1)) / 2, y - 7 * o, E(i), y); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(92,60,12,0.8)'; c.stroke();
      c.lineWidth = 1.4; c.strokeStyle = 'rgba(120,78,16,0.55)'; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(hx, y - h * 1.2); c.quadraticCurveTo(hx + (E(i) - hx) * 0.95, y - h * 0.95, E(i), y); c.stroke(); }
      c.strokeStyle = '#e8d9a8'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx, y - h * 1.22); c.lineTo(hx, y - h * 1.22 - 6); c.stroke();
    });
  }
  function station(c, S, t) {
    const y = GM, wet = Math.max(S.cf == null ? 0 : rainC(S.cf - 20), S.cf == null ? 0 : rainC(S.cf + 20), S.wf == null ? 0 : rainW(S.wf - 20) / 0.42, S.wf == null ? 0 : rainW(S.wf + 30) / 0.42);
    WF.withA(c, S.st, () => {
      c.fillStyle = 'rgba(20,44,30,0.4)'; c.beginPath(); c.ellipse(ST - 66, y + 2, 38, 6, 0, 0, TAU); c.fill(); c.drawImage(boxImg(), ST - 98, y - 88, 64, 92);
      /* 雨量筒：水位＝到目前為止的累積雨量 */
      const q = c.createLinearGradient(ST + 50, 0, ST + 74, 0); q.addColorStop(0, 'rgba(236,248,250,0.75)'); q.addColorStop(0.4, 'rgba(236,248,250,0.25)'); q.addColorStop(1, 'rgba(180,206,214,0.65)');
      const lv = 26 * clamp01(S.sum || 0); c.fillStyle = 'rgba(20,44,30,0.4)'; c.beginPath(); c.ellipse(ST + 62, y + 2, 19, 5, 0, 0, TAU); c.fill(); c.fillStyle = '#3f9be0'; if (lv > 0.5) c.fillRect(ST + 52, y - 1 - lv, 20, lv); c.fillStyle = q; c.fillRect(ST + 51, y - 36, 22, 36);
      c.strokeStyle = 'rgba(246,250,246,0.9)'; c.lineWidth = 2; c.strokeRect(ST + 51, y - 36, 22, 36); c.fillStyle = 'rgba(214,232,236,0.95)'; c.beginPath(); c.moveTo(ST + 46, y - 46); c.lineTo(ST + 78, y - 46); c.lineTo(ST + 72, y - 35); c.lineTo(ST + 52, y - 35); c.closePath(); c.fill(); c.stroke();
      const hh = 128, k = hh / 700; umbrella(c, ST + 18 * k, y - 292 * k, y - hh - 6, ease(wet * 1.4));
      WF.mars(c, ST, y + 1, hh, { flip: true });
    });
  }

  /* ═══ 測站紀錄 ═══ 橫軸＝時間（鋒面等速前進，所以就是鋒面位置）；只畫到現在 */
  const CX0 = 96, CX1 = 926;
  function chart(c, a, xf, x0, x1, kind) {
    if (a <= 0) return; const fT = kind ? tempW : tempC, fR = kind ? rainW : rainC, X = v => lerp(CX0, CX1, (v - x0) / (x1 - x0)), Y = T => 374 + (26 - T) * 4.1, yb = 480, col = kind ? WARM : COLD;
    c.save(); c.translate(0, (1 - a) * 200);
    c.fillStyle = 'rgba(11,28,24,0.95)'; W5.rr(c, 12, 348, 936, 186, 14); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.2; c.beginPath();[26, 16].forEach(T => { c.moveTo(CX0, Y(T)); c.lineTo(CX1, Y(T)); }); c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(CX0, 358); c.lineTo(CX0, yb); c.lineTo(CX1 + 6, yb); c.stroke(); c.beginPath(); c.moveTo(CX1 + 14, yb); c.lineTo(CX1 + 3, yb - 5); c.lineTo(CX1 + 3, yb + 5); c.closePath(); c.fillStyle = 'rgba(246,243,234,0.8)'; c.fill();
    WF.T(c, 1, L('氣溫', 'Temp'), 54, 386, TEMP, 22, 'center', 74); WF.T(c, 1, L('雨量', 'Rain'), 54, 460, RAIN, 22, 'center', 74);
    /* 雨量柱：一根一根長出來 */
    const N = 46, st = (x1 - x0) / N; for (let i = 0; i < N; i++) { const m = x0 + (i + 0.5) * st, g = clamp01((xf - m) / st + 0.5), h = 56 * fR(m) * (0.9 + 0.16 * hash(i + 77)) * g; if (h < 1) continue; const x = X(m) - 6.5, q = c.createLinearGradient(x, 0, x + 13, 0); q.addColorStop(0, '#a9dcff'); q.addColorStop(0.5, '#57aef2'); q.addColorStop(1, '#2f7fc4'); c.fillStyle = q; W5.rr(c, x, yb - h, 13, h, Math.min(3, h / 2)); c.fill(); }
    /* 過境時刻 */
    const p = clamp01((xf - S0) / 24); if (p > 0) { c.globalAlpha = p; c.strokeStyle = col; c.lineWidth = 2.5; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(X(S0), 356); c.lineTo(X(S0), yb); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    /* 氣溫線 */
    c.lineJoin = c.lineCap = 'round'; for (let z = 0; z < 2; z++) { c.strokeStyle = z ? TEMP : 'rgba(255,169,77,0.25)'; c.lineWidth = z ? 4 : 10; c.beginPath(); for (let v = x0; v < xf; v += 8) c.lineTo(X(v), Y(fT(v))); c.lineTo(X(xf), Y(fT(xf))); c.stroke(); }
    WF.dot(c, X(xf), Y(fT(xf)), 9, TEMP, 1);
    c.restore(); return { X, Y, p };
  }
  const chartText = (c, a, xf, x0, x1, kind) => {   /* 文字最後畫，避免被柱子蓋住 */
    if (a <= 0.02) return; const X = v => lerp(CX0, CX1, (v - x0) / (x1 - x0)), dy = (1 - a) * 200, Y = T => 374 + (26 - T) * 4.1, e = clamp01((xf - x0) / 60), f = clamp01((xf - x1 + 70) / 40);
    WF.T(c, e, kind ? '12 °C' : '26 °C', CX0 + 12, dy + (kind ? Y(12) - 19 : Y(26) + 20), TEMP, 22, 'left');
    WF.T(c, f, kind ? '22 °C' : '16 °C', CX1 - 8, dy + (kind ? Y(22) + 20 : Y(16) - 19), TEMP, 22, 'right');
    WF.T(c, clamp01((xf - S0) / 40), kind ? L('暖鋒過境', 'Front passes') : L('冷鋒過境', 'Front passes'), X(S0) + (kind ? 12 : -10), dy + (kind ? 366 : 436), kind ? WARM : COLD, 22, kind ? 'left' : 'right');
    WF.T(c, 1, L('時間', 'Time'), CX1 - 4, dy + 462, WF.DIM, 22, 'right');
  };

  /* ═══ 時間表：鋒面位置（只會變大） ═══ */
  const D = [10.5, 11, 11, 12.5, 10], K2 = 0.76, L2 = 200;
  const go = (u, a, b, x0, x1) => lerp(x0, x1, clamp01((u - a) / (b - a)));
  const xC1 = u => go(u, 0, 10.5, 50, 500), xC2 = u => go(u, 0, 9.9, 500, 1310), xW3 = u => go(u, 0, 11, -290, 330), xW4 = u => go(u, 0, 11.6, 330, 1200);
  const C1 = { L: 72, k: 1 }, C2 = { L: L2, k: K2 }, C3 = { L: 120, k: 0.88 };
  const camMix = (a, b, u) => ({ L: lerp(a.L, b.L, u), k: lerp(a.k, b.k, u) });
  const sumOf = (f, xf, x0, tot) => { let s = 0; for (let v = x0; v < xf; v += 20) s += f(v); return s * 20 / tot; };
  const inX = (x, a, b, w) => clamp01((x - a) / w) * clamp01((b - x) / w);
  const ROW = [{ x: 12, y: 34, w: 628, h: 218 }, { x: 12, y: 262, w: 628, h: 218 }];

  function panel5(c, i, a, u, t) {   /* 右側：名稱、天氣圖記號、過境前後的氣溫 */
    const y = ROW[i].y, col = i ? WARM : COLD, p = ease((u - 3.4) / 3), T = i ? lerp(12, 22, p) : lerp(26, 16, p);
    WF.withA(c, a, () => {
      c.fillStyle = 'rgba(11,28,24,0.9)'; W5.rr(c, 652, y, 296, 218, 14); c.fill(); c.strokeStyle = W5.rgba(col, 0.8); c.lineWidth = 2.5; c.stroke();
      WF.T(c, 1, i ? L('暖鋒', 'Warm front') : L('冷鋒', 'Cold front'), 672, y + 32, col, L(32, 26), 'left', 150);
      if (typeof frontSym === 'function') { c.save(); c.lineCap = 'round'; frontSym(c, [[690, y + 204], [690, y + 60]], i ? 'warm' : 'cold', -1, 16, 48); c.restore(); }   /* 線由下往上畫，記號在右邊＝往右前進 */
      const dx = 10 * ((t * 0.7) % 1), f = Math.sin(Math.PI * ((t * 0.7) % 1)); c.save(); c.globalAlpha *= 0.4 + 0.6 * f; W5.arrow(c, 724 + dx, y + 116, 764 + dx, y + 116, WF.WHITE, 4, 14); c.restore();
      WF.T(c, 1, L('前進', 'Moves'), 752, y + 146, WF.WHITE, 22, 'center', 84);
      WF.thermo(c, 832, y + 58, 100, T, { lo: 0, hi: 30 });
      WF.T(c, 1, Math.round(T) + ' °C', 902, y + 112, TEMP, 26, 'center', 84);
      WF.T(c, ease((u - 4.4) / 0.6), i ? L('上升', 'Rises') : L('下降', 'Falls'), 902, y + 152, i ? WARM : COLD, 26, 'center', 84);
      WF.T(c, 1, L('過境後氣溫', 'Temp after'), 938, y + 32, WF.WHITE, 22, 'right', L(150, 122));
    });
  }

  W5.register('wfFront', {
    canvas: 'cfCanvas', steps: D,
    draw(c, s) {
      const n = s.n, u = s.u, t = s.t, E = (a, d) => ease((u - a) / (d || 0.6)), Cp = (a, zh, en, col) => WF.caption(c, a, L(zh, en), col);
      if (n === 5) return five(c, s, E);
      let S = { w: 960, st: 1 }, cam, xf, sc, ch = 0;
      if (n === 1) { cam = C1; xf = xC1(u); S = { ...S, cf: xf, cg: ease((u - 3.6) / 5), cr: E(8, 1.6), gr: E(1.8, 3.2), cu: E(1.8, 0.6), cp: E(1, 0.8) }; }
      if (n === 2) { cam = camMix(C1, C2, E(0, 1.7)); xf = xC2(u); ch = E(0.5, 1.1); S = { ...S, cf: xf, cg: 1, cr: 1, gr: 1, sum: sumOf(rainC, xf, 500, 190) }; }
      if (n === 3) { cam = camMix(C2, C3, E(0, 1.8)); xf = xW3(u); ch = 1 - E(0, 0.7); const out = 1310 + 90 * u + 380 * u * u; S = { ...S, cf: out < 2100 ? out : null, cg: 1, cr: 1, ca: 1 - E(1, 0.9), wf: u < 0.25 ? null : xf, mix: E(0.25, 2.6), wg: go(u, 3, 9.4, 0, 1000), wr: E(6.2, 1.8), wu: E(2.2, 0.8), gr: ease((u - 2.4) / 5.5), sum: (1 - E(0, 0.7)) * 0.98 }; }
      if (n === 4) { cam = camMix(C3, C2, E(0, 1.7)); xf = xW4(u); ch = E(0.5, 1.1); S = { ...S, wf: xf, wg: 1000, wr: 1, gr: 1, sum: sumOf(rainW, xf, 330, 270) }; }
      S.cam = cam; sc = x => (x - cam.L) * cam.k; const sy = y => y * cam.k;
      c.save(); c.scale(cam.k, cam.k); c.translate(-cam.L, 0); scene(c, S, t); c.restore();

      /* 溫度計與讀數（螢幕座標，字不跟著縮小） */
      const T = n === 1 ? 26 : n === 2 ? tempC(xf) : n === 3 ? lerp(16, 12, E(1, 2)) : tempW(xf), tx = sc(ST) + (n === 1 ? 0 : lerp(92, 92, 1)), show = n === 1 ? 0 : 1;
      if (show) { const a = n === 2 ? E(0.9, 0.6) : 1, ty = sy(GM) - 118; WF.thermo(c, tx + 10, ty, 74, T, { lo: 0, hi: 30, a }); WF.P(c, a, Math.round(T) + ' °C', tx + 32, ty + 34, TEMP, 24, 'left'); }
      WF.T(c, n === 1 ? E(0.3) : 1, L('高度放大示意', 'Not to scale'), 18, 44, WF.DIM, 22, 'left', 160);

      const x = sc(xf);
      if (n === 1) {
        WF.T(c, E(0.5), L('暖氣團（密度小）', 'Warm air (less dense)'), 730, 110, WARM, 28, 'center', 330);
        WF.T(c, E(2.6), L('冷氣團', 'Cold air'), Math.max(20, x - 420), 236, '#bff0ff', 28, 'left', 190); WF.T(c, E(2.6), L('（密度大）', '(denser)'), Math.max(20, x - 420), 272, '#bff0ff', 26, 'left', 190);
        WF.P(c, E(4.4), L('快速抬升', 'Forced up fast'), x + 92, 262, WARM, 24, 'left', 230);
        WF.P(c, E(8), L('積狀雲', 'Cumulus-type cloud'), x + 78, 172, WF.WHITE, 24, 'left', 270);
        WF.P(c, E(6.4), L('交界面陡', 'Steep boundary'), x + 92, 312, COLD, 24, 'left', 230);
        Cp(E(1.4) * (1 - E(6.2, 0.5)), '冷空氣密度大，切入暖空氣下方', 'Dense cold air wedges under the warm air', COLD);
        Cp(E(6.7), '冷鋒：暖空氣被迫快速抬升，長出高聳的積狀雲', 'Cold front: warm air is forced up fast into tall clouds', COLD);
      }
      if (n === 2 || n === 4) {
        const w = n === 4, R0 = w ? 330 : 500, R1 = w ? 1200 : 1310; chart(c, ch, xf, R0, R1, w ? 1 : 0); chartText(c, ch, xf, R0, R1, w ? 1 : 0);
        if (!w) {
          WF.T(c, E(0.8) * clamp01((800 - x) / 60), L('暖氣團', 'Warm air'), Math.min(870, x + 230), 118, WARM, 26, 'center', 150);
          WF.T(c, E(0.8), L('冷氣團', 'Cold air'), Math.max(22, Math.min(330, x - 360)), 250, '#bff0ff', 26, 'left', 130);
          Cp(E(0.9) * inX(xf, 0, S0 - 10, 30), '鋒面來之前：在暖空氣裡，氣溫 26 °C', 'Before the front: warm air, 26 °C', WARM);
          Cp(clamp01((xf - S0) / 30), '冷鋒過後：下雨（雨勢較大、時間短），氣溫下降', 'Behind the cold front: short, heavy rain; it turns colder', COLD);
        } else {
          WF.T(c, E(0.8), L('暖氣團', 'Warm air'), Math.max(72, x - 192), 210, WARM, 26, 'center', 130);
          WF.T(c, E(0.8) * clamp01((700 - x) / 60), L('冷氣團', 'Cold air'), 870, 296, '#bff0ff', 26, 'center', 130);
          Cp(E(0.9) * inX(xf, 0, S0 - RW[1] - 6, 40), '暖鋒還很遠：先看到又高又薄的雲', 'Front still far away: high, thin clouds come first', WF.WHITE);
          Cp(inX(xf, S0 - RW[1] + 40, S0 - 4, 30), '暖鋒前就下雨：雨勢緩和、範圍廣', 'Rain ahead of the warm front: gentle and widespread', RAIN);
          Cp(clamp01((xf - S0) / 30), '暖鋒過後：雨停了，氣溫上升', 'Behind the warm front: rain stops and it turns warmer', WARM);
        }
      }
      if (n === 3) {
        chart(c, ch, 1310, 500, 1310, 0); chartText(c, ch, 1310, 500, 1310, 0);
        WF.T(c, E(3), L('暖氣團', 'Warm air'), Math.max(72, x - 104), 190, WARM, 28, 'center', 120);
        WF.T(c, E(1.6), L('冷氣團', 'Cold air'), 886, 222, '#bff0ff', 26, 'center', 150);
        WF.P(c, E(4.6), L('緩慢爬升', 'Climbs slowly'), Math.max(150, x + 20), 150, WARM, 24, 'center', 220);
        WF.P(c, E(7.6), L('層狀雲', 'Layer clouds'), x + 262, 136, WF.WHITE, 24, 'center', 200);
        WF.P(c, E(8.6), L('卷雲', 'Cirrus'), x + 640, 62, WF.WHITE, 24, 'center', 150);
        WF.P(c, E(6.4), L('交界面緩', 'Gentle boundary'), x + 322, 344, COLD, 24, 'center', 230);
        Cp(E(0.9) * (1 - E(6.2, 0.5)), '換一天看暖鋒：暖氣團移向冷氣團', 'Another day, a warm front: warm air moves towards cold air', WARM);
        Cp(E(6.7), '暖鋒：暖空氣緩慢爬升，形成範圍很廣的層狀雲', 'Warm front: warm air climbs slowly into wide layer clouds', WARM);
      }
    }
  });

  function five(c, s, E) {
    const u = s.u, t = s.t, a = E(0, 1.5), P = ROW[1], x4 = 1200 + 13 * u, b = E(0.4, 1.2);
    c.fillStyle = '#0f2822'; c.fillRect(0, 0, 960, 540);
    /* 下排：第 4 步的畫面縮下來 */
    const row = (r, S, sc) => { c.save(); W5.rr(c, r.x, r.y, r.w, r.h, r.rad); c.clip(); c.translate(r.x, r.y - r.off); c.scale(S.cam.k, S.cam.k); c.translate(-S.cam.L, 0); scene(c, S, t); c.restore(); if (r.rad > 1) { c.strokeStyle = sc; c.lineWidth = 2.5; W5.rr(c, r.x, r.y, r.w, r.h, r.rad); c.stroke(); } };
    const r1 = { x: lerp(0, P.x, a), y: lerp(0, P.y, a), w: lerp(960, P.w, a), h: lerp(540, P.h, a), rad: 14 * a, off: 10 * a };
    row(r1, { w: r1.w, cam: camMix(C2, { L: 930, k: 0.49 }, a), wf: x4, wg: 1000, wr: 1, gr: 1, st: 1 - a, sum: 0.98 }, WARM);
    chart(c, 1 - E(0, 0.6), 1200, 330, 1200, 1);
    const r0 = { ...ROW[0], y: ROW[0].y - 260 * (1 - b), rad: 14, off: 10 };
    if (b > 0) row(r0, { w: r0.w, cam: { L: 560, k: 0.49 }, cf: 1230 + 17 * u, cg: 1, cr: 1, gr: 1, st: 0 }, COLD);
    panel5(c, 1, E(1.2, 0.8), u, t); panel5(c, 0, E(1.6, 0.8), u, t);
    const xc = 12 + (1230 + 17 * u - 560) * 0.49, xw = 12 + (x4 - 930) * 0.49, y0 = ROW[0].y, y1 = ROW[1].y, W = WF.WHITE;
    WF.T(c, E(2.6), L('交界面陡', 'Steep'), xc + 62, y0 + 128, W, 24, 'left', 180); WF.T(c, E(3.4), L('積狀雲', 'Cumulus-type'), xc + 40, y0 + 48, W, 24, 'left', 190); WF.T(c, E(4.2), L('鋒後下雨', 'Rain behind'), xc - 134, y0 + 122, RAIN, 24, 'right', 200);
    WF.T(c, E(3), L('交界面緩', 'Gentle slope'), xw + 330, y1 + 152, W, 24, 'center', 200); WF.T(c, E(3.8), L('層狀雲', 'Layer clouds'), xw + 118, y1 + 46, W, 24, 'center', 180); WF.T(c, E(4.6), L('鋒前下雨', 'Rain ahead'), xw + 168, y1 + 188, RAIN, 24, 'left', 170);
    WF.caption(c, E(6), L('冷鋒：鋒後下雨、變冷；暖鋒：鋒前下雨、變暖', 'Cold: rain behind, then colder. Warm: rain ahead, then warmer'));
  }
})();
