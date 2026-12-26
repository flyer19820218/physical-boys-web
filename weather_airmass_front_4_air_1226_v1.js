/* weather_airmass_front_4｜wfAir：把一大團空氣「養」成氣團（高空視角）。
   步 1 冷暖不均的空氣飄來，停在冰雪大陸上；步 2 地面把熱帶走，由下往上變冷、水氣少，整團一致；
   步 3 鏡頭移到溫暖海面，另一團空氣停下來；步 4 加熱＋水氣蒸發，由下往上變暖變溼；步 5 兩團並排，下沉外流＝高氣壓。
   模型（沿用舊版）：每過一天，溫度與水氣量朝地面的值靠近，時間常數 4 天；越高處越晚受影響（示意）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WF) return;
  const L = WF.L, { clamp01, ease, lerp, hash } = W5, TAU = Math.PI * 2, FULL = 1100, NONE = -150, DAYS = 20;
  const SRC = { cold: { T: -30, q: 0.08 }, warm: { T: 28, q: 0.95 } }, T0 = 15, Q0 = 0.5;
  /* 高度 v（0 地面～1 頂）處、停留 d 天的溫度；dev＝起初的不均勻（°C） */
  const temp = (S, d, v, dev) => { const k = Math.exp(-Math.max(0, d - 2.5 * v) / 4); return S.T + (T0 + (dev || 0) - S.T) * k; };
  const mean = (S, d) => (temp(S, d, 0) + temp(S, d, 0.5) + temp(S, d, 1)) / 3;
  const wet = (S, d) => S.q + (Q0 - S.q) * Math.exp(-d / 4);
  const deg = T => { const v = Math.round(T); return (v < 0 ? '−' + -v : v) + '°C'; };

  const half = v => Math.pow(1 - Math.pow(clamp01(v), 2.2), 1 / 2.6);          /* 高度 v 處的半寬比例 */
  /* 空氣團：B＝{x 中心, y 底面中心, rx, ry, H}；S＝來源地、d＝停留天數 */
  function mass(c, B, S, d, t, o) {
    if (B.x + B.rx < -20 || B.x - B.rx > 980) return;
    o = o || {}; const { x, y, rx, ry, H } = B, k = rx / 350;
    const P = (u, v) => [x + u * rx * half(v), y - v * H];
    const body = () => {
      c.beginPath(); c.moveTo(x - rx, y);
      for (let i = 1; i < 90; i++) { const a = Math.PI * i / 90, q = -Math.cos(a), v = Math.pow(1 - Math.pow(Math.abs(q), 2.6), 1 / 2.2); c.lineTo(x + q * rx + Math.sin(a * 5 + t * 0.7) * 2 * k, y - v * H + Math.sin(a * 4 - t * 0.6) * 2.5 * k * Math.sin(a)); }
      c.lineTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); c.closePath();
    };
    /* 落在地面上的影子與色光 */
    const base = WF.tcol(temp(S, d, 0));
    c.fillStyle = 'rgba(13,42,54,0.28)'; c.beginPath(); c.ellipse(x + 10 * k, y + 7 * k, rx * 1.03, ry * 1.1, 0, 0, TAU); c.fill();
    c.save(); body();
    const g = c.createLinearGradient(0, y - H, 0, y + ry);
    for (let i = 0; i <= 6; i++) { const v = 1 - i / 6; g.addColorStop(i / 6, WF.css(WF.tcol(temp(S, d, v)), 0.30 + 0.20 * (1 - v) + 0.17 * clamp01((temp(S, d, v) - 15) / 13))); }
    c.fillStyle = g; c.fill(); c.clip();
    /* 起初冷暖不均的斑塊，隨停留天數消失 */
    const un = Math.exp(-d / 4.5);
    if (un > 0.03) for (let i = 0; i < 15; i++) {
      const v = 0.06 + 0.82 * hash(i + 11), p = P((hash(i + 31) * 2 - 1) * 0.86, v), r = (70 + 70 * hash(i + 51)) * k;
      c.globalAlpha = un * 0.6; c.drawImage(blot(i % 2 ? 'w' : 'c'), p[0] - r + Math.sin(t * 0.5 + i) * 10 * k, p[1] - r * 0.6 + Math.cos(t * 0.4 + i * 2) * 5 * k, r * 2, r * 1.2);
    }
    c.globalAlpha = 1;
    /* 體積感：左上受光、右側與邊緣較厚 */
    c.drawImage(shade(), x - rx - 4, y - H - 4, rx * 2 + 8, H + ry + 8);
    c.lineWidth = 20 * k; c.strokeStyle = WF.css(WF.tcol(temp(S, d, 0.5)), 0.16); body(); c.stroke(); c.lineWidth = 8 * k; c.stroke();
    c.restore();
    /* 後緣與輪廓 */
    c.strokeStyle = WF.css(base, 0.35); c.lineWidth = 1.5; c.setLineDash([7, 7]); c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, TAU); c.stroke(); c.setLineDash([]);
    body(); c.strokeStyle = 'rgba(246,250,250,0.62)'; c.lineWidth = 2; c.stroke();
    /* 緩慢的空氣流動（俯視順時針：靠近我們這側往左） */
    if (o.swirl) [[0.18, 0.86], [0.44, 0.8], [0.7, 0.72]].forEach(([v, f], i) => {
      const pts = []; for (let q = 0; q <= 22; q++) { const a = 0.12 * Math.PI + 0.76 * Math.PI * q / 22; pts.push([x + Math.cos(a) * rx * half(v) * f, y - v * H + Math.sin(a) * ry * 0.7 * half(v)]); }
      WF.stream(c, pts, t + i * 1.3, { col: '#f6f3ea', lw: 2.4 * Math.max(0.8, k), n: 2, speed: 38, base: 0.13, a: 0.55 * o.swirl });
    });
    /* 水氣：每一點有自己的門檻；變乾時沉到地面消失，變溼時從海面升上來 */
    const N = 76, q = wet(S, d);
    for (let i = 0; i < N; i++) {
      const th = (i + 0.5) / N, v = 0.05 + 0.84 * hash(i * 3.7 + 2), u = (hash(i * 5.3 + 8) * 2 - 1) * 0.9, h = P(u, v), wx = Math.sin(t * 0.8 + i * 2.1) * 6 * k, wy = Math.cos(t * 0.7 + i) * 4 * k;
      const gy = y + ry * 0.8 * (hash(i + 77) * 2 - 1) * Math.sqrt(1 - u * u);
      let m = 1, a = 0.95;
      if (S.q > Q0) { if (th > Q0) { if (th >= S.q - 0.003) continue; const birth = -4 * Math.log((S.q - th) / (S.q - Q0)); m = ease((d - birth) / 4.5 + (birth > 9 ? (birth - 9) / 4.5 : 0)); a *= clamp01(m * 6); } }
      else if (th > q) { const gone = th >= Q0 ? 99 : -4 * Math.log((th - S.q) / (Q0 - S.q)), f = clamp01((d - gone) / 3); if (th >= Q0) continue; m = 1 - ease(f); a *= 1 - f; }
      WF.dot(c, h[0] + wx, lerp(gy, h[1] + wy, m), 4.2 * Math.max(0.72, k), WF.VAP, a);
    }
  }
  const blot = w => WF.cache('blot' + w, 100, 60, g => { const rgb = w === 'w' ? '255,140,110' : '110,200,235'; g.scale(1, 0.6); const q = g.createRadialGradient(50, 50, 0, 50, 50, 50); q.addColorStop(0, 'rgba(' + rgb + ',0.75)'); q.addColorStop(0.5, 'rgba(' + rgb + ',0.4)'); q.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = q; g.fillRect(0, 0, 100, 100); });
  const shade = () => WF.cache('massShade', 500, 260, g => {
    let q = g.createRadialGradient(165, 45, 5, 165, 60, 210); q.addColorStop(0, 'rgba(255,255,255,0.42)'); q.addColorStop(0.35, 'rgba(255,255,255,0.14)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 500, 260);
    q = g.createRadialGradient(210, 90, 130, 250, 130, 300); q.addColorStop(0, 'rgba(12,44,58,0)'); q.addColorStop(1, 'rgba(12,44,58,0.42)'); g.fillStyle = q; g.fillRect(0, 0, 500, 260);
  });

  /* 左上：停留天數（日曆）＋水氣量（水滴）；右上：溫度計 */
  function gauges(c, a, S, d, t) {
    if (a <= 0.01) return; const q = wet(S, d), day = Math.min(DAYS, Math.floor(d + 1e-6)), fr = d - Math.floor(d), x = 78;
    WF.withA(c, a, () => {
      c.fillStyle = 'rgba(11,26,21,0.4)'; W5.rr(c, x - 47, 44, 100, 104, 10); c.fill();
      c.fillStyle = '#d8d2c0'; W5.rr(c, x - 47, 42, 94, 102, 10); c.fill(); c.fillStyle = '#f6f3ea'; W5.rr(c, x - 50, 38, 94, 102, 10); c.fill();
      c.save(); W5.rr(c, x - 50, 38, 94, 102, 10); c.clip(); c.fillStyle = '#2b7a78'; c.fillRect(x - 50, 38, 94, 34); c.restore();
      c.font = W5.font(22); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f6f3ea'; c.fillText(L('停留', 'Stay'), x - 3, 56);
      const sq = d > 0 && d < DAYS ? Math.min(1, 0.35 + fr * 3) : 1; c.save(); c.translate(x - 3, 92); c.scale(1, sq); c.font = W5.font(34, true); c.fillStyle = '#17332a'; c.fillText(String(day), 0, 0); c.restore();
      c.font = W5.font(20); c.fillStyle = '#4a625a'; c.fillText(L('天', day === 1 ? 'day' : 'days'), x - 3, 124);
      ['#8fa39b', '#8fa39b'].forEach((col, i) => { c.fillStyle = col; W5.rr(c, x - 30 + i * 48, 31, 7, 15, 3.5); c.fill(); });
      /* 水滴量表 */
      const X = x - 3, Y = 206, drop = () => { c.beginPath(); c.moveTo(X, Y - 42); c.bezierCurveTo(X + 10, Y - 22, X + 27, Y - 8, X + 27, Y + 8); c.arc(X, Y + 8, 27, 0, Math.PI); c.bezierCurveTo(X - 27, Y - 8, X - 10, Y - 22, X, Y - 42); c.closePath(); };
      drop(); c.fillStyle = 'rgba(11,26,21,0.55)'; c.fill(); c.save(); drop(); c.clip(); const ly = Y + 35 - 72 * q;
      const g = c.createLinearGradient(0, ly, 0, Y + 35); g.addColorStop(0, '#a9e6ff'); g.addColorStop(1, '#2f8fbd'); c.fillStyle = g; c.beginPath(); c.moveTo(X - 30, Y + 40); for (let i = -30; i <= 30; i += 5) c.lineTo(X + i, ly + Math.sin(i * 0.16 + t * 3) * 1.8); c.lineTo(X + 30, Y + 40); c.fill(); c.restore();
      drop(); c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(X, Y + 8, 19, 2.5, 3.3); c.stroke();
      WF.T(c, 1, L('水氣', 'Vapor'), X, 262, WF.VAP, 22);
      WF.T(c, q < 0.2 ? ease((0.2 - q) / 0.06) : 0, L('少', 'low'), X, 290, WF.VAP, 24); WF.T(c, q > 0.8 ? ease((q - 0.8) / 0.08) : 0, L('多', 'high'), X, 290, WF.VAP, 24);
      const T = mean(S, d); WF.thermo(c, 886, 40, 158, T); WF.T(c, 1, deg(T), 886, 262, WF.css(WF.tcol(T)), 28);
    });
  }

  /* 同一團裡三個地方的溫度：起初不一樣，最後都一樣 */
  const PROBE = [[-0.56, 0.24, 5], [0, 0.36, -4], [0.56, 0.24, 1]];
  function probes(c, a, B, S, d) {
    PROBE.forEach(([u, v, dev]) => { const x = B.x + u * B.rx, y = B.y - v * B.H, T = temp(S, d, v, dev); WF.withA(c, a, () => { c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(x, y + 24, 4, 0, TAU); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 24); c.lineTo(x, y + 12); c.stroke(); }); WF.P(c, a, deg(T), x, y - 6, WF.css(WF.tcol(T)), 22); });
  }
  const BIG = { x: 480, y: 398, rx: 350, ry: 52, H: 282 };
  const at = x => Object.assign({}, BIG, { x });
  function nameTag(c, a, x, cold) { WF.pop(c, a, x, 190, () => WF.T(c, 1, cold ? L('蒙古大陸冷氣團', 'Mongolian cold air mass') : L('太平洋暖氣團', 'Pacific warm air mass'), x, 186, cold ? WF.COLD : WF.WARM, 36, 'center', 480)); }
  /* 進場時空氣後方的拖曳流線 */
  function trail(c, B, dir, a, t) { [0.2, 0.45, 0.7].forEach((v, i) => { const y = B.y - v * B.H, x = B.x + dir * B.rx * (half(v) + 0.04); WF.stream(c, WF.curve([[x + dir * 260, y - 10], [x + dir * 130, y + 8], [x, y]], 10), t + i, { col: '#f6f3ea', lw: 3, n: 1, speed: 210, base: 0.2, a: a * 0.8 }); }); }
  function widthMark(c, a, k) {
    if (a <= 0.01) return; const y = 466, w = 350 * k, str = L('寬約數千公里', 'Thousands of km wide'), h = W5.tw(c, str, 24) / 2 + 14;
    WF.withA(c, a, () => { if (w > h + 24) { W5.arrow(c, 480 - h, y, 480 - w, y, '#17332a', 7, 20); W5.arrow(c, 480 + h, y, 480 + w, y, '#17332a', 7, 20); W5.arrow(c, 480 - h, y, 480 - w + 3, y, WF.WIND, 3.5, 14); W5.arrow(c, 480 + h, y, 480 + w - 3, y, WF.WIND, 3.5, 14); } });
    WF.T(c, a, str, 480, y, WF.WIND, 24);
  }
  /* 地面與空氣之間的熱：up＝+1 往上（海面加熱）、−1 往下（冰雪帶走） */
  function heat(c, a, up, t) { for (let i = 0; i < 6; i++) { const x = 216 + i * 105.6, y = 398 + 24 * Math.sin((i + 0.5) / 6 * Math.PI), b = 0.65 + 0.35 * Math.sin(t * 2.4 + i * 1.7); WF.wavy(c, x, up > 0 ? y + 12 : y - 48, up > 0 ? y - 48 : y + 12, t, WF.HEAT, { a: a * b, lw: 4 }); } }
  /* 高氣壓：中央下沉、貼地向外流 */
  function sink(c, a, B, t, grow) {
    [-1, 1].forEach(e => [[0.12, 0.7, 0.98, 24, 0.2, 0.06], [0.42, 0.66, 1.2, -4, 0.14, 0.2]].forEach(([u, top, out, dy, w, lv], i) => WF.stream(c, WF.curve([[B.x + e * u * B.rx, B.y - top * B.H], [B.x + e * (u + 0.03) * B.rx, B.y - 0.4 * B.H], [B.x + e * (u + w) * B.rx, B.y - lv * B.H + dy * 0.4], [B.x + e * out * B.rx, B.y + dy]], 12), t + i * 0.8, { col: WF.WIND, lw: 4, n: 2, speed: 60, base: 0.32, a, grow })));
  }

  W5.register('wfAir', {
    canvas: 'afCanvas', steps: [8, 10, 8, 10, 10],
    draw(c, s) {
      const n = s.n, u = s.u, t = s.t, S1 = SRC.cold, S2 = SRC.warm;
      /* 停留天數：步 2、步 4 各走 20 天 */
      const run = m => (n > m ? DAYS : n < m ? 0 : DAYS * clamp01((u - 0.8) / 6.4)), d1 = run(2), d2 = run(4);
      const pan = n === 3 ? ease(u / 2.6) : n > 3 ? 1 : 0, back = n === 5 ? ease(u / 2.4) : 0;
      const coast = n === 5 ? lerp(NONE, 480, back) : lerp(FULL, NONE, pan);
      WF.world(c, coast, t);
      if (n <= 3 && pan < 1) {
        const i = n === 1 ? 1 - Math.pow(1 - clamp01(u / 3.6), 3) : 1, B = at(480 - 900 * (1 - i) - 1250 * pan);
        if (n === 1) trail(c, B, -1, 1 - ease((u - 1.2) / 1.6), t);
        mass(c, B, S1, d1, t, { swirl: 1 });
        if (n === 3) { const a = 1 - ease(u / 0.7); probes(c, a, B, S1, DAYS); nameTag(c, a, B.x, true); }
      }
      if (n === 3 || n === 4) {
        const i = n === 3 ? 1 - Math.pow(1 - clamp01((u - 1.2) / 3.4), 3) : 1, B = at(480 + 900 * (1 - i));
        if (n === 3) trail(c, B, 1, clamp01(u - 1) * (1 - ease((u - 2.6) / 1.4)), t);
        mass(c, B, S2, d2, t, { swirl: 1 });
      }
      if (n === 1) {
        WF.T(c, WF.fin(s, 1, 3.2), L('一大團空氣', 'A huge body of air'), 480, 168, WF.WHITE, 30);
        const w = ease((u - 4) / 1.2); widthMark(c, ease((u - 3.9) / 0.4), w);
        WF.caption(c, WF.fin(s, 1, 5.4), L('停在廣大平坦的冰雪大陸（蒙古、西伯利亞）', 'Resting over snowy plains: Mongolia and Siberia'));
      }
      if (n === 3) {
        widthMark(c, ease((u - 4.4) / 0.4), ease((u - 4.5) / 1));
        WF.T(c, WF.fin(s, 3, 4), L('換一團空氣', 'Another body of air'), 480, 168, WF.WHITE, 30);
        WF.caption(c, WF.fin(s, 3, 5.6), L('這次停在溫暖的太平洋海面', 'This time it rests over the warm Pacific'));
      }
      if (n === 2 || n === 4) {
        const cold = n === 2, S = cold ? S1 : S2, d = cold ? d1 : d2, off = 1 - ease((u - 7) / 0.8), on = ease(u / 0.8);
        heat(c, on * off, cold ? -1 : 1, t);
        WF.T(c, 1 - ease(u / 0.5), cold ? L('一大團空氣', 'A huge body of air') : L('換一團空氣', 'Another body of air'), 480, 168, WF.WHITE, 30);
        WF.P(c, on, cold ? L('冰雪地面 −30°C', 'Snowy ground −30°C') : L('海面 28°C', 'Sea surface 28°C'), 480, 466, cold ? WF.COLD : WF.WARM, 22);
        WF.P(c, on * off, cold ? L('熱被地面帶走', 'Heat lost to the ground') : L('海面把空氣加熱', 'The sea heats the air'), 330, 466, WF.HEAT, 22, 'right');
        if (!cold) WF.P(c, on * off, L('水氣蒸發上來', 'Water evaporates'), 630, 466, WF.VAP, 22, 'left');
        if (!cold) for (let i = 0; i < 5; i++) { const x = 269 + i * 105.6; WF.wavy(c, x, 420, 420 - 88 * ease((u - 0.4 - i * 0.12) / 1.2), t * 0.7 + i, WF.VAP, { a: on * off * 0.75, lw: 3, amp: 8 }); }
        probes(c, on, BIG, S, d); if (cold) widthMark(c, 1 - ease(u / 0.4), 1);
        nameTag(c, ease((u - 7.2) / 0.7), 480, cold);
        WF.caption(c, ease((u - 7.8) / 0.6), cold ? L('整團空氣到處都一樣寒冷乾燥', 'Cold and dry throughout') : L('整團空氣到處都一樣溫暖潮溼', 'Warm and humid throughout'));
      }
      const g1 = n === 1 ? ease((u - 4.6) / 0.8) : n === 2 ? 1 : n === 3 ? 1 - ease(u / 0.7) : 0, g2 = n === 3 ? ease((u - 4.8) / 0.8) : n === 4 ? 1 : n === 5 ? 1 - ease(u / 0.7) : 0;
      gauges(c, g1, S1, d1, t); gauges(c, g2, S2, d2, t);
      if (n === 5) {
        const k = lerp(1, 0.56, back), sz = x => ({ x, y: lerp(398, 404, back), rx: 350 * k, ry: 52 * lerp(1, 0.7, back), H: lerp(282, 206, back) });
        const A = sz(lerp(-330, 236, back)), B = sz(lerp(480, 724, back));
        mass(c, A, S1, DAYS, t, { swirl: 1 - ease((u - 5) / 0.8) }); mass(c, B, S2, DAYS, t, { swirl: 1 - ease((u - 5) / 0.8) });
        const a0 = 1 - ease(u / 0.6); probes(c, a0, B, S2, DAYS); nameTag(c, a0, B.x, false);
        const p = ease((u - 5.4) / 0.6), grow = ease((u - 5.4) / 1.6); sink(c, p, A, t, grow); sink(c, p, B, t, grow);
        [[A, WF.COLD, L('蒙古大陸冷氣團', 'Mongolian cold air mass'), L('寒冷乾燥', 'Cold and dry'), L('−30°C　水氣少', '−30°C, little vapor'), 0], [B, WF.WARM, L('太平洋暖氣團', 'Pacific warm air mass'), L('溫暖潮溼', 'Warm and humid'), L('28°C　水氣多', '28°C, much vapor'), 0.7]].forEach(([M, col, nm, ch, dt, w]) => {
          const a = ease((u - 2.3 - w) / 0.6), b = ease((u - 3.3 - w) / 0.6);
          WF.T(c, a, nm, M.x, 62, col, 28, 'center', 440); WF.pop(c, b, M.x, 104, () => WF.T(c, 1, ch, M.x, 106, WF.WHITE, 34));
          WF.P(c, b, dt, M.x, 464, col, 22);
          const h = ease((u - 6.6) / 0.6); WF.pop(c, h, M.x, 226, () => WF.P(c, 1, L('高氣壓', 'High pressure'), M.x, 226, WF.WIND, 26));
        });
        WF.caption(c, ease((u - 7.4) / 0.6), L('氣團通常會形成高氣壓：空氣下沉、向外流', 'Air masses usually form highs: air sinks and flows outward'));
      }
    }
  });
})();
