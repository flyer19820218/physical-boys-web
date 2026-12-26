/* ==================================================================
   weather_airmass_front_4_common_1226_v1.js ｜ 氣團與鋒面 6 支動畫共用的畫法（window.WF）
   依賴 work_5_kit_1103_v1.js（W5）與頁面的 tr()。座標＝畫布 px（960×540）；t 一律傳 s.t（秒）；
   o.a＝透明度 0..1（省略＝1）。全部是純函式；重的底圖第一次用到時畫進離屏快取。

   常數  WF.COLD 青藍  WF.WARM 紅  WF.HEAT 橘（熱）  WF.VAP 淺藍（水氣）  WF.WIND 黃  WF.WHITE  WF.DIM
   文字  WF.L(中,英)
         WF.T(c,a,字,x,y,色,字級,對齊,最大寬)     有深色描邊；超過最大寬會自動縮（最小 20px）
         WF.P(同上)                               圓角底板
         WF.caption(c,a,字,色)                    底部中央一句結論（y＝508，佔 y 488～528）
   時間  WF.fin(s,n,t,d)  第 n 步第 t 秒起用 d 秒淡入；之後各步＝1、之前＝0
         WF.pop(c,a,x,y,fn) 淡入並由 0.85 放大到 1（標籤出場用）
   色    WF.tcol(攝氏) → [r,g,b]（−30 藍 → 0 白 → 30 紅）   WF.css([r,g,b],a)
   快取  WF.cache(key,w,h,fn(g)) → canvas（1.5 倍解析度；畫回時要給 w,h：c.drawImage(im,x,y,w,h)）
   高空視角（地平線有弧度，看得到幾千公里）
         WF.world(c,coast,t)   天空＋地面。coast＝海岸線 x：左邊冰雪大陸、右邊溫暖海洋；
                               coast≥1100 全是冰雪，coast≤−150 全是海，改變 coast＝鏡頭橫移
         WF.horizon(x)         地平線 y（中央 300、兩側 326）
   剖面視角（鋒面、迎風面用）
         WF.sky(c,{a})                            深色天空底
         WF.land(c,x0,x1,y,h,{seed,a})            剖面地面：草、土層、石塊（y＝地表）
         WF.sea(c,x0,x1,y,h,t,{a})                剖面海面：波浪、波光（y＝平均海面）
         WF.air(c,path,col,{a,top,bot})           半透明空氣體；path(c) 只描路徑，top／bot＝色彩漸層的 y 範圍
   雲雨  WF.cloud(c,x,y,w,h,{kind,seed,dark,a,t})  (x,y)＝雲底中央；h＝雲高；dark 0 白～1 烏雲
             kind：'cu' 積雲（預設）｜'cb' 積雨雲（高塔＋砧狀頂）｜'st' 層狀雲（寬而扁）
             w、h、dark 可以每格改變（雲長大、變黑）；seed 0,1,2… 換形狀
         WF.rain(c,x0,x1,y0,y1,t,{n,slant,a,splash})  遠近三層雨絲；slant＝整段落下時水平偏移 px，n＝總條數、v＝落下速度倍率（預設 1）
   流動  WF.stream(c,pts,t,{col,lw,n,speed,base,a,head,grow})
             沿折線 pts（[[x,y],…]，每段最好 <20px）跑的流線：淡底線＋n 段帶箭頭的亮流；speed px/秒；
             grow 0..1＝只畫到這個比例（長出來）
         WF.curve([[x,y],…],段數) → 平滑折線（Catmull-Rom，給 stream／air 用）
         WF.wavy(c,x,y0,y1,t,col,{a,amp,lw})      直立的波浪箭頭（熱的傳遞），由 y0 指向 y1
         WF.dot(c,x,y,r,col,a)                    柔光小點（水氣、空氣粒子；圖章，便宜）
   物件  WF.thermo(c,x,y,h,攝氏,{lo,hi,a})         玻璃溫度計（x＝中線、y＝頂；球底在 y+h+30）
         WF.mars(c,x,footY,h,{flip,tilt,a})       瑪爾斯站立（朝右；圖未載入就略過）→ 是否畫了
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const WF = root.WF = root.WF || {}, TAU = Math.PI * 2, C = W5.COL, { clamp01, ease, lerp, hash } = W5;
  WF.COLD = '#4dd2ff'; WF.WARM = '#ff6b6b'; WF.HEAT = '#ffa94d'; WF.VAP = '#a9e6ff'; WF.WIND = '#ffe066'; WF.WHITE = C.white; WF.DIM = C.dim;
  const alpha = o => (o && o.a != null ? clamp01(o.a) : 1);
  const withA = WF.withA = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };

  /* ═══ 文字、時間、顏色 ═══ */
  WF.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  const fit = (c, str, size, max) => { while (max && size > 20 && W5.tw(c, str, size) > max) size--; return size; };
  WF.T = (c, a, str, x, y, col, size, align, max) => withA(c, a, () => W5.label(c, str, x, y, col || C.white, fit(c, str, size || 22, max), align));
  WF.P = (c, a, str, x, y, col, size, align, max) => withA(c, a, () => W5.pill(c, str, x, y, col || C.white, fit(c, str, size || 22, max && max - 28), align));
  WF.caption = (c, a, str, col) => WF.P(c, a, str, 480, 508, col || C.yellow, 24, 'center', 900);
  WF.fin = (s, n, t, d) => (s.n > n ? 1 : s.n < n ? 0 : ease((s.u - t) / (d || 0.6)));
  WF.pop = (c, a, x, y, fn) => withA(c, a, () => { const k = 0.85 + 0.15 * a; c.translate(x, y); c.scale(k, k); c.translate(-x, -y); fn(); });
  const mix3 = (a, b, k) => a.map((v, i) => Math.round(lerp(v, b[i], k)));
  WF.tcol = T => { const f = clamp01((T + 30) / 60); return f < 0.5 ? mix3([77, 210, 255], [246, 243, 234], f * 2) : mix3([246, 243, 234], [255, 107, 107], f * 2 - 1); };
  const css = WF.css = (q, a) => 'rgba(' + q[0] + ',' + q[1] + ',' + q[2] + ',' + (a == null ? 1 : a) + ')';

  /* ═══ 離屏快取 ═══ */
  const store = {}, SC = 1.5;
  const cache = WF.cache = (key, w, h, fn) => {
    let m = store[key]; if (m) return m;
    m = store[key] = document.createElement('canvas'); m.width = Math.ceil(w * SC); m.height = Math.ceil(h * SC);
    const g = m.getContext('2d'); g.scale(SC, SC); fn(g); return m;
  };
  const grad = (g, y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(([p, col]) => q.addColorStop(p, col)); return q; };
  /* 柔邊橢圓色塊 */
  function smudge(g, x, y, rx, ry, rgb, a) {
    g.save(); g.translate(x, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    q.addColorStop(0, css(rgb, a)); q.addColorStop(0.55, css(rgb, a * 0.55)); q.addColorStop(1, css(rgb, 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
  }
  WF.dot = function (c, x, y, r, col, a) {
    if (a <= 0.01) return;
    const m = cache('dot' + col, 32, 32, g => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 16), k = W5.rgba; q.addColorStop(0, '#ffffff'); q.addColorStop(0.22, k(col, 1)); q.addColorStop(0.42, k(col, 0.5)); q.addColorStop(1, k(col, 0)); g.fillStyle = q; g.fillRect(0, 0, 32, 32); });
    const old = c.globalAlpha; c.globalAlpha = old * (a == null ? 1 : Math.min(1, a)); c.drawImage(m, x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4); c.globalAlpha = old;
  };

  /* ═══ 高空視角 ═══ */
  const HZ = 300, GH = 250, SW = 1500, OW = 1300;
  const horizon = WF.horizon = x => HZ + 26 * Math.pow((x - 480) / 480, 2);
  const skyCold = () => cache('skyC', 960, 340, g => {
    g.fillStyle = grad(g, 0, 330, [[0, '#0d2029'], [0.55, '#1c4455'], [0.86, '#4b8398'], [1, '#a5cbd6']]); g.fillRect(0, 0, 960, 340);
    for (let i = 0; i < 16; i++) smudge(g, hash(i + 3) * 960, 120 + hash(i + 40) * 170, 110 + hash(i + 70) * 150, 5 + hash(i + 9) * 9, [200, 228, 238], 0.10);
  });
  const skyWarm = () => cache('skyW', OW + 300, 340, g => {
    g.fillStyle = grad(g, 0, 330, [[0, '#10262b'], [0.5, '#24504f'], [0.8, '#6f8d78'], [0.93, '#dba878'], [1, '#ffd9a0']]); g.fillRect(0, 0, OW + 300, 340);
    for (let i = 0; i < 26; i++) smudge(g, hash(i + 13) * (OW + 300), 130 + hash(i + 140) * 170, 100 + hash(i + 170) * 150, 5 + hash(i + 19) * 10, [255, 222, 184], 0.13);
    g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, 330, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, '#ffffff'); g.fillStyle = q; g.fillRect(0, 0, OW + 300, 340);
  });
  const coastX = y => SW - 90 + 26 * Math.sin(y * 0.045) + 13 * Math.sin(y * 0.13 + 1) + 6 * Math.sin(y * 0.31) - y * 0.1;
  const snowImg = () => cache('snow', SW, GH, g => {
    const edge = dx => { g.beginPath(); g.moveTo(0, 0); for (let y = 0; y <= GH; y += 3) g.lineTo(coastX(y) + dx, y); g.lineTo(0, GH); g.closePath(); };
    edge(9); g.fillStyle = 'rgba(214,242,250,0.35)'; g.fill(); edge(4); g.fillStyle = '#5d92a8'; g.fill();
    edge(0); g.save(); g.clip();
    g.fillStyle = grad(g, 0, GH, [[0, '#a9c9d6'], [0.16, '#cfe3ec'], [0.5, '#e4f0f5'], [1, '#9dbdcc']]); g.fillRect(0, 0, SW, GH);
    /* 遠處的針葉林帶與低矮起伏 */
    for (let i = 0; i < 150; i++) { const y = 6 + Math.pow(hash(i + 5), 2) * 60, k = 0.4 + y / 70; smudge(g, hash(i + 200) * SW, y, 26 * k + hash(i) * 30, 2 + 2.2 * k, [70, 112, 118], 0.30); }
    /* 雪丘：上緣亮、背光面藍 */
    for (let i = 0; i < 120; i++) {
      const v = Math.pow(hash(i + 31), 1.4), y = 18 + v * (GH - 18), k = 0.3 + v * 1.5, x = hash(i + 77) * SW, w = (50 + hash(i + 11) * 90) * k;
      smudge(g, x + w * 0.12, y + 5 * k, w, 7 * k, [96, 142, 166], 0.32); smudge(g, x, y - 1.5 * k, w * 0.85, 4.5 * k, [255, 255, 255], 0.75);
    }
    /* 結冰的河 */
    [[180, 0.9], [760, -0.7], [1180, 0.8]].forEach(([x0, d], j) => {
      for (let p = 0; p < 2; p++) { g.beginPath(); for (let y = 14; y <= GH; y += 4) { const k = y / GH, x = x0 + d * 190 * k + Math.sin(y * 0.07 + j * 2) * 46 * k; y === 14 ? g.moveTo(x, y) : g.lineTo(x, y); } g.lineCap = 'round'; g.strokeStyle = p ? 'rgba(176,214,229,0.8)' : 'rgba(92,140,164,0.5)'; g.lineWidth = p ? 2 : 4.5; g.stroke(); }
    });
    /* 風吹出的細紋 */
    g.lineWidth = 1; for (let i = 0; i < 260; i++) { const v = hash(i + 300), y = 24 + v * (GH - 24), x = hash(i + 700) * SW, w = (14 + 40 * hash(i + 2)) * (0.4 + v); g.strokeStyle = i % 2 ? 'rgba(255,255,255,0.6)' : 'rgba(110,152,174,0.35)'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 3 * v - 1, x + w, y + 1); g.stroke(); }
    g.restore();
  });
  const seaImg = () => cache('seaTop', OW, GH, g => {
    g.fillStyle = grad(g, 0, GH, [[0, '#7fb0a8'], [0.1, '#3f93a6'], [0.45, '#1f6f8c'], [1, '#0f4058']]); g.fillRect(0, 0, OW, GH);
    for (let i = 0; i < 70; i++) { const v = hash(i + 21), y = 10 + v * GH; smudge(g, hash(i + 90) * OW, y, (60 + 100 * hash(i)) * (0.4 + v), 3 + 9 * v, i % 2 ? [10, 58, 80] : [70, 176, 190], 0.28); }
    smudge(g, 640, 30, 420, 70, [255, 214, 160], 0.42);          /* 斜陽映在海上 */
    g.lineCap = 'round';
    for (let i = 0; i < 520; i++) { const v = Math.pow(hash(i + 401), 1.3), y = 5 + v * (GH - 5), x = hash(i + 811) * OW, w = (7 + 26 * hash(i + 4)) * (0.35 + v * 1.3); g.lineWidth = 0.7 + v * 1.3; g.strokeStyle = 'rgba(206,240,246,' + (0.12 + 0.25 * hash(i + 60)) + ')'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 1 - 4 * v, x + w, y); g.stroke(); }
  });
  WF.world = function (c, coast, t) {
    c.drawImage(skyCold(), 0, 0, 960, 340);
    if (coast < 1110) c.drawImage(skyWarm(), coast - 160, 0, OW + 300, 340);
    c.save(); c.beginPath(); c.moveTo(0, 540); for (let x = 0; x <= 960; x += 40) c.lineTo(x, horizon(x)); c.lineTo(960, 540); c.closePath(); c.clip();
    if (coast < 1080) {
      const ox = coast - 130; c.drawImage(seaImg(), ox, HZ, OW, GH);
      /* 會閃動的波光 */
      c.lineCap = 'round'; c.strokeStyle = '#fff1d2';
      for (let i = 0; i < 90; i++) {
        const b = Math.sin(t * (1.1 + hash(i + 7)) + i * 2.4); if (b < 0.1) continue;
        const v = Math.pow(hash(i + 51), 1.3), y = HZ + 12 + v * 225, x = ox + 130 + hash(i + 151) * 1150 + Math.sin(t * 0.5 + i) * 5, w = (5 + 13 * hash(i)) * (0.5 + v);
        c.globalAlpha = b * 0.6; c.lineWidth = 1 + v * 1.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 2 - 2 * v, x + w, y); c.stroke();
      }
      c.globalAlpha = 1;
    }
    if (coast > -90) c.drawImage(snowImg(), coast - SW + 90, HZ, SW, GH);
    c.restore();
    /* 地平線的大氣亮邊 */
    c.lineWidth = 7; c.strokeStyle = 'rgba(214,238,240,0.20)'; c.beginPath(); for (let x = 0; x <= 960; x += 40) x ? c.lineTo(x, horizon(x)) : c.moveTo(x, horizon(x)); c.stroke();
    c.lineWidth = 2; c.strokeStyle = 'rgba(240,250,248,0.55)'; c.stroke();
  };

  /* ═══ 剖面視角 ═══ */
  WF.sky = (c, o) => withA(c, alpha(o), () => c.drawImage(cache('skyS', 960, 540, g => {
    g.fillStyle = grad(g, 0, 540, [[0, '#0f242b'], [0.55, '#1d4450'], [1, '#3b6f77']]); g.fillRect(0, 0, 960, 540);
    for (let i = 0; i < 24; i++) smudge(g, hash(i + 3) * 960, 60 + hash(i + 40) * 420, 120 + hash(i + 70) * 160, 8 + hash(i + 9) * 14, [190, 222, 226], 0.06);
  }), 0, 0, 960, 540));
  WF.land = function (c, x0, x1, y, h, o) {
    o = o || {}; const w = Math.round(x1 - x0), sd = o.seed || 0, m = cache(['land', w, h, sd].join(), w, h + 14, g => {
      const top = x => 14 + Math.sin(x * 0.021 + sd) * 1.6 + Math.sin(x * 0.057 + sd * 2) * 1;
      g.beginPath(); g.moveTo(0, h + 14); for (let x = 0; x <= w; x += 6) g.lineTo(x, top(x)); g.lineTo(w, h + 14); g.closePath(); g.save(); g.clip();
      g.fillStyle = grad(g, 12, h + 14, [[0, '#6f9a52'], [0.14, '#4c7440'], [0.2, '#7a5b3a'], [0.6, '#5b422b'], [1, '#33291f']]); g.fillRect(0, 0, w, h + 14);
      for (let i = 0; i < w / 16; i++) { const q = hash(i + sd * 9), yy = 20 + h * 0.18 + q * h * 0.75, r = 2 + 5 * hash(i + 60); smudge(g, hash(i + 130) * w, yy, 40, 5, [40, 28, 18], 0.3); g.fillStyle = 'rgba(186,162,128,0.4)'; g.beginPath(); g.ellipse(hash(i + 90) * w, yy, r * 1.4, r, q, 0, TAU); g.fill(); }
      g.restore(); g.lineCap = 'round';
      for (let x = 2; x < w; x += 4) { const q = hash(x + sd); g.strokeStyle = q > 0.5 ? '#9cc46a' : '#5f8d47'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, top(x) + 2); g.quadraticCurveTo(x + q * 2, top(x) - 3, x + (q - 0.5) * 7, top(x) - 4 - q * 6); g.stroke(); }
    });
    withA(c, alpha(o), () => c.drawImage(m, x0, y - 14, w, h + 14));
  };
  WF.sea = function (c, x0, x1, y, h, t, o) {
    const wv = (x, r) => Math.sin(x * 0.045 + t * 1.6 + r * 1.7) * (2.4 + r * 0.5) + Math.sin(x * 0.017 - t * 0.8 + r) * 1.8;
    withA(c, alpha(o), () => {
      c.beginPath(); c.moveTo(x0, y + h); for (let x = x0; x < x1; x += 8) c.lineTo(x, y + wv(x, 0)); c.lineTo(x1, y + wv(x1, 0)); c.lineTo(x1, y + h); c.closePath();
      c.fillStyle = grad(c, y - 4, y + h, [[0, '#4fb3c8'], [0.18, '#2a86a6'], [1, '#0f4058']]); c.fill(); c.clip(); c.lineCap = 'round';
      for (let r = 0; r < 5; r++) { const yy = y + 2 + r * r * 2.2 + r * 9; if (yy > y + h) break; c.lineWidth = r ? 1.8 : 3; c.strokeStyle = 'rgba(222,246,250,' + (r ? 0.32 - r * 0.05 : 0.85) + ')'; c.setLineDash(r ? [26 + r * 9, 20 + r * 12] : []); c.lineDashOffset = -t * 8 * (r % 2 ? 1 : -1); c.beginPath(); for (let x = x0; x <= x1; x += 8) c.lineTo(x, yy + wv(x, r)); c.stroke(); }
      c.setLineDash([]);
    });
  };
  WF.air = function (c, path, col, o) {
    o = o || {}; withA(c, alpha(o), () => {
      c.beginPath(); path(c); c.fillStyle = grad(c, o.top == null ? 60 : o.top, o.bot == null ? 460 : o.bot, [[0, W5.rgba(col, 0.10)], [0.6, W5.rgba(col, 0.30)], [1, W5.rgba(col, 0.48)]]); c.fill();
      c.save(); c.clip(); c.lineWidth = 16; c.strokeStyle = W5.rgba(col, 0.16); c.stroke(); c.restore();
      c.lineWidth = 2.5; c.strokeStyle = W5.rgba(col, 0.75); c.stroke();
    });
  };

  /* ═══ 雲 ═══ */
  /* 圖章 [寬, 高]：雲體左右各留 18、上留 12、雲底在 高−12；依真實長寬比分開畫，拉伸時才不會變蛋形 */
  const DIM = { cu: [300, 200], cb: [320, 340], st: [560, 170] };
  /* 雲的外形：頂緣高度 top(q)、底緣 bot(q)，q＝0..1 由左到右，回傳 0（雲底）..1（雲頂） */
  const bump = (q, m, w, h) => h * Math.sqrt(Math.max(0, 1 - Math.pow((q - m) / w, 2)));
  function inside(kind, sd, q, v) {
    const j = 0.05 * Math.sin(sd * 2.3);
    if (kind === 'cb') return v > 0.8 ? Math.abs(q - 0.52) < 0.48 * Math.sqrt(1 - Math.pow((v - 0.9) / 0.11, 2)) : Math.abs(q - 0.5 - 0.03 * Math.sin(v * 7 + sd)) < 0.37 - 0.17 * Math.sin(v * 2.1) + 0.03 * Math.sin(v * 17 + sd);
    if (kind === 'st') return v < 0.12 + Math.max(bump(q, 0.5, 0.5, 0.42), bump(q, 0.3 + j, 0.2, 0.66), bump(q, 0.58 + j, 0.24, 0.86), bump(q, 0.82, 0.16, 0.52)) - (q < 0.04 || q > 0.96 ? 1 : 0);
    return v < Math.max(bump(q, 0.2, 0.2, 0.46), bump(q, 0.46 + j, 0.25, 1), bump(q, 0.7 + j, 0.2, 0.72), bump(q, 0.87, 0.13, 0.36));
  }
  const cloudImg = (kind, sd, dk) => cache(['cl', kind, sd, dk].join(), DIM[kind][0], DIM[kind][1], g => {
    const [W0, H0] = DIM[kind], bw = W0 - 36, bh = H0 - 24, by = H0 - 12, P = [];
    const hi = dk ? [188, 203, 210] : [255, 254, 249], mid = dk ? [120, 138, 150] : [226, 236, 241], lo = dk ? [60, 76, 88] : [150, 176, 192];
    for (let i = 0; i < 2600 && P.length < 300; i++) { const q = hash(i * 1.7 + sd * 37), v = hash(i * 2.9 + sd * 53 + 7); if (inside(kind, sd, q, v)) P.push([q, v, i]); }
    /* 先鋪滿柔軟的雲體，再由上往下疊小雲朵 */
    P.forEach(([q, v]) => { const x = 18 + q * bw, y = by - v * bh; smudge(g, x, y, Math.min(24, x, W0 - x), Math.min(21, y), mix3(mid, lo, (1 - v) * 0.7), 0.6); });
    P.sort((m, n) => n[1] - m[1]).forEach(([q, v, i]) => {
      const x = 18 + q * bw, y = by - v * bh, edge = !inside(kind, sd, q, v + 0.11) || !inside(kind, sd, q - 0.07, v), r = Math.min((edge ? 9 : 14) + 22 * Math.pow(hash(i + 61), 2), x - 1, W0 - x - 1, y - 1), m = mix3(mid, lo, (1 - v) * 0.62), top = mix3(hi, mid, edge ? (1 - v) * 0.35 : 0.35 + (1 - v) * 0.4);
      const z = g.createRadialGradient(x - r * 0.4, y - r * 0.5, 0, x, y, r);
      z.addColorStop(0, css(top, 0.95)); z.addColorStop(0.45, css(mix3(top, m, 0.55), 0.7)); z.addColorStop(0.8, css(m, 0.32)); z.addColorStop(1, css(m, 0));
      g.fillStyle = z; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    });
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = grad(g, by - bh * 0.55, by, [[0, css(lo, 0)], [1, css(lo, 0.7)]]); g.fillRect(0, 0, W0, H0);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = grad(g, by - 10, by + 6, [[0, 'rgba(13,32,26,0)'], [1, 'rgba(13,32,26,1)']]); g.fillRect(0, by - 10, W0, 30);
  });
  WF.cloud = function (c, x, y, w, h, o) {
    o = o || {}; if (w < 4 || h < 4) return; const kind = DIM[o.kind] ? o.kind : 'cu', sd = o.seed || 0, dk = clamp01(o.dark || 0), t = o.t || 0;
    const [dw, dh] = DIM[kind], b = 1 + 0.012 * Math.sin(t * 0.9 + sd), kx = w / (dw - 36) * b, ky = h / (dh - 24) / b;
    withA(c, alpha(o), () => {
      const put = d => c.drawImage(cloudImg(kind, sd, d), x - dw * kx / 2, y - (dh - 12) * ky, dw * kx, dh * ky);
      if (dk < 0.99) put(0); if (dk > 0.01) { c.globalAlpha *= dk; put(1); }
    });
  };
  WF.rain = function (c, x0, x1, y0, y1, t, o) {
    o = o || {}; const n = o.n || 120, sl = o.slant || 0, H = y1 - y0; if (H < 6) return;
    withA(c, alpha(o), () => {
      c.lineCap = 'round';
      for (let L = 0; L < 3; L++) {
        const v = [420, 540, 680][L], len = [13, 20, 28][L]; c.lineWidth = [1, 1.6, 2.3][L]; c.strokeStyle = ['rgba(150,196,214,0.45)', 'rgba(170,216,234,0.62)', 'rgba(205,238,250,0.8)'][L]; c.beginPath();
        for (let i = L; i < n; i += 3) { const f = (t * v * (o.v || 1) / H + hash(i + 17)) % 1, x = x0 + hash(i + 401) * (x1 - x0), y = y0 + f * H, e = Math.min(y1, y + len); c.moveTo(x + sl * f, y); c.lineTo(x + sl * (e - y0) / H, e); }
        c.stroke();
      }
      if (o.splash !== false) { c.strokeStyle = 'rgba(205,238,250,0.6)'; c.lineWidth = 1.3; for (let i = 0; i < n / 5; i++) { const f = (t * 2.2 + hash(i + 71)) % 1, x = x0 + sl + hash(i + 900 + Math.floor(t * 2.2 + hash(i + 71))) * (x1 - x0); c.globalAlpha = alpha(o) * (1 - f); c.beginPath(); c.ellipse(x, y1, 2 + 7 * f, 1 + 2 * f, 0, 0, TAU); c.stroke(); } }
    });
  };

  /* ═══ 流線 ═══ */
  WF.curve = function (p, n) {
    const out = [], q = i => p[Math.max(0, Math.min(p.length - 1, i))]; n = n || 12;
    for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) { const u = j / n, a = q(i - 1), b = q(i), d = q(i + 1), e = q(i + 2); out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u * u * u))); }
    out.push(p[p.length - 1]); return out;
  };
  WF.stream = function (c, pts, t, o) {
    o = o || {}; const col = o.col || C.white, lw = o.lw || 3.5, n = o.n || 2, S = [0]; if (pts.length < 2) return;
    for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tot = S[S.length - 1], end = tot * (o.grow == null ? 1 : clamp01(o.grow)); if (end < 4) return;
    const at = d => { let i = 1; while (i < S.length - 1 && S[i] < d) i++; const u = clamp01((d - S[i - 1]) / (S[i] - S[i - 1] || 1)), a = pts[i - 1], b = pts[i]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    withA(c, alpha(o), () => {
      c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = col; const A = c.globalAlpha;
      c.globalAlpha = A * (o.base == null ? 0.22 : o.base); c.lineWidth = lw; c.beginPath(); for (let i = 0; i < pts.length && S[i] <= end; i++) i ? c.lineTo(pts[i][0], pts[i][1]) : c.moveTo(pts[i][0], pts[i][1]); c.stroke();
      const len = Math.min(110, tot / n * 0.62), hd = o.head || lw * 3.1;
      for (let j = 0; j < n; j++) {
        const f = ((t * (o.speed || 70) / tot + j / n) % 1 + 1) % 1, d = f * tot; if (d > end || d < 3) continue;
        const e = Math.min(1, f * 6, (1 - f) * 6), p = at(d);
        for (let i = 0; i < 7; i++) { const q0 = d - len * (1 - i / 7), q1 = d - len * (1 - (i + 1) / 7); if (q1 <= 0) continue; const a = at(Math.max(0, q0)), b = at(q1); c.globalAlpha = A * e * (i + 1) / 7; c.lineWidth = lw * (0.35 + 0.65 * (i + 1) / 7); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
        c.globalAlpha = A * e; c.save(); c.translate(p[0], p[1]); c.rotate(p[2]); c.beginPath(); c.moveTo(hd * 0.9, 0); c.lineTo(-hd * 0.5, -hd * 0.58); c.lineTo(-hd * 0.2, 0); c.lineTo(-hd * 0.5, hd * 0.58); c.closePath(); c.fill(); c.restore();
      }
    });
  };
  WF.wavy = function (c, x, y0, y1, t, col, o) {
    o = o || {}; const d = Math.sign(y1 - y0), L = Math.abs(y1 - y0), am = o.amp || 5, lw = o.lw || 3.5; if (L < 14) return;
    withA(c, alpha(o), () => {
      c.strokeStyle = c.fillStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath();
      for (let q = 0; q <= L - 11; q += 3) { const X = x + Math.sin(q * 0.2 - t * 6) * am * Math.min(1, q / 12, (L - 11 - q) / 9), Y = y0 + d * q; q ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke();
      c.beginPath(); c.moveTo(x, y1); c.lineTo(x - lw * 2.3, y1 - d * lw * 3.6); c.lineTo(x + lw * 2.3, y1 - d * lw * 3.6); c.closePath(); c.fill();
    });
  };

  /* ═══ 物件 ═══ */
  WF.thermo = function (c, x, y, h, T, o) {
    o = o || {}; const lo = o.lo == null ? -40 : o.lo, hi = o.hi == null ? 40 : o.hi, by = y + h + 14, col = css(WF.tcol(T)), Y = v => y + 10 + (h - 14) * (1 - (v - lo) / (hi - lo)), yt = Y(Math.max(lo, Math.min(hi, T)));
    withA(c, alpha(o), () => {
      const g = c.createLinearGradient(x - 11, 0, x + 11, 0); g.addColorStop(0, 'rgba(230,244,248,0.42)'); g.addColorStop(0.35, 'rgba(230,244,248,0.12)'); g.addColorStop(1, 'rgba(230,244,248,0.3)');
      c.beginPath(); c.arc(x, y + 11, 11, Math.PI, 0); c.lineTo(x + 11, by - 12); c.arc(x, by, 16, -0.82, Math.PI + 0.82); c.closePath(); c.fillStyle = 'rgba(11,26,21,0.5)'; c.fill(); c.fillStyle = g; c.fill();
      c.fillStyle = col; W5.rr(c, x - 4.5, yt, 9, by - yt, 4.5); c.fill(); W5.ball(c, x, by, 11.5, '#' + WF.tcol(T).map(v => v.toString(16).padStart(2, '0')).join(''));
      c.beginPath(); c.arc(x, y + 11, 11, Math.PI, 0); c.lineTo(x + 11, by - 12); c.arc(x, by, 16, -0.82, Math.PI + 0.82); c.closePath(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.8)'; c.stroke();
      c.lineWidth = 1.5; c.beginPath(); for (let v = lo; v <= hi; v += 10) { c.moveTo(x + 13, Y(v)); c.lineTo(x + (v === 0 ? 24 : 19), Y(v)); } c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 6.5, y + 14); c.lineTo(x - 6.5, by - 24); c.stroke();
    });
  };
  const mars = new Image(); mars.src = 'assets/characters/march/full_right_web_1216_v1.png';
  WF.mars = function (c, x, footY, h, o) {
    o = o || {}; if (!mars.complete || !mars.naturalWidth) return false; const k = h / 700;
    withA(c, alpha(o), () => {
      c.fillStyle = 'rgba(11,26,21,0.45)'; c.beginPath(); c.ellipse(x, footY + 1, h * 0.13, h * 0.024, 0, 0, TAU); c.fill();
      c.translate(x, footY); c.rotate(o.tilt || 0); if (o.flip) c.scale(-1, 1); c.drawImage(mars, -78 * k, -699 * k, 138 * k, h);
    });
    return true;
  };
})(window);
