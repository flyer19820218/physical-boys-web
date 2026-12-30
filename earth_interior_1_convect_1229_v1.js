/* ==================================================================
   earth_interior_1 分頁五「地函熱對流與板塊」寫實重畫（2026-12-29）
   只換畫面：按鈕、狀態（CVS 的 run、heat、t、myr）、讀數、板塊的速度（每秒 0.012 弧度）都沿用原檔；
   畫錯時自動退回原本的 cvDraw。
   地函＝一顆一顆的岩石晶粒（熱但仍是固體），沿著同一個流函數的封閉流線走，永遠接得起來、不會跳：
     ψ(θ, r) = S(θ)·A·sin(πz)；S 在中央窄（上升流集中）、在兩側寬（跟著板塊一起下沉）；
     A 由「貼著板塊底部的地函，跟板塊一樣快」決定，所以板塊與下方的對流同步。
   所有位置都只由 CVS.t 算出來：暫停就停、重來就回到原樣。貼圖只算一次。
   ================================================================== */
(function () {
  'use strict';
  const E = window.EI1Art, A = window.ES3Art; if (!E || !A || typeof CV === 'undefined' || typeof CVS === 'undefined' || typeof window.cvDraw !== 'function') return;
  const { clamp, lerp, smooth, hash, canvas, cached, label, lines, glow } = E, W = CV.W, H = CV.H, O = CV.O, R = CV.R, RC = CV.RC, LT = CV.LT, RL = R - LT, B = CV.B, SP = CV.SPAN, HM = RL - RC, PI = Math.PI, TAU = PI * 2;
  const YEL = '#ffe066', WHT = '#f6f3ea', NP = { plate: false }, WP = 0.012, VP = WP * R; /* VP＝板塊每秒幾像素（原檔的 vPl） */
  const zh = () => tr('zh', 'en') === 'zh', pt = (th, r) => [O.x + r * Math.sin(th), O.y - r * Math.cos(th)], mod = (a, n) => ((a % n) + n) % n;
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], css = (C, a) => `rgba(${C.map(v => Math.round(clamp(v, 14, 255))).join()},${a === undefined ? 1 : a})`;
  const sector = (c, r0, r1, a) => { a = a || SP; c.beginPath(); c.arc(O.x, O.y, r1, -PI / 2 - a, -PI / 2 + a); c.arc(O.x, O.y, r0, -PI / 2 + a, -PI / 2 - a, true); c.closePath(); };

  /* ══════════ 溫度 0（冷）～1（熱）══════════ */
  const T0 = z => clamp(0.98 - 0.86 * Math.pow(z, 0.8), 0, 1); /* 還沒流動：越深越熱 */
  function T1(th, z) {
    let s = Math.abs(th) / B; if (s > 1) s = 2 - s; const e = v => Math.exp(-v * v), q = 1 - s;
    const hot = Math.max(e(s / (0.14 + 0.05 * z)), e((1 - z) / 0.2) * (1 - smooth(0.02, 0.62, s)), 0.9 * e(z / 0.15) * (1 - smooth(0.55, 0.95, s)));
    const cold = Math.max(0.95 * e(q / 0.17) * smooth(0.02, 0.3, z), e((1 - z) / 0.13) * smooth(0.3, 0.9, s), 0.5 * e(z / 0.13) * smooth(0.6, 1, s));
    return clamp(0.5 + 0.5 * hot - 0.52 * cold, 0, 1);
  }
  /* 開始對流以後，熱的從下往上推、冷的從上往下沉（6 秒內完成） */
  const grown = (t, z, up) => { const a = (up ? z : 1 - z) * 2.6; return smooth(a, a + 3.2, t); };
  const temp = (t, a, b, z) => t >= 6 ? b : lerp(a, b, grown(t, z, b > a));
  const HOT = [[0, [98, 142, 180]], [0.2, [122, 132, 152]], [0.36, [176, 98, 78]], [0.5, [206, 86, 48]], [0.72, [238, 122, 50]], [1, [255, 206, 98]]];
  const ramp = k => { for (let i = 1; i < HOT.length; i++) if (k <= HOT[i][0]) return mix(HOT[i - 1][1], HOT[i][1], (k - HOT[i - 1][0]) / (HOT[i][0] - HOT[i - 1][0])); return HOT[HOT.length - 1][1]; };
  const rock = z => mix([176, 84, 56], [146, 72, 54], z);

  /* ══════════ 流線：每一條都是封閉的，照「時間」等分取點 ══════════ */
  const NS = 192, top = th => HM + 17 * Math.exp(-(th * th) / 0.0025); /* 中央的板塊比較薄，熱的地函可以更靠近地表 */
  const AM = WP * RL * HM / PI, E0 = 0.39;
  const S = th => { const v = Math.sin(PI * th / B); return th > B / 2 ? v : v * Math.sqrt(1 + E0 * E0) / Math.sqrt(v * v + E0 * E0); };
  const dS = th => (S(th + 1e-4) - S(th - 1e-4)) / 2e-4;
  const vel = (th, z) => { const r = RC + z * HM; return [-S(th) * AM * PI * Math.cos(PI * z) / HM / r, dS(th) * AM * Math.sin(PI * z) / r / HM]; };
  function orbit(z0) {
    const c0 = B / 2, h = 0.2, P = [[c0, z0]]; let th = c0, z = z0, T = 0;
    for (let i = 0; i < 6000; i++) {
      const a = vel(th, z), b = vel(th + a[0] * h / 2, z + a[1] * h / 2), c = vel(th + b[0] * h / 2, z + b[1] * h / 2), d = vel(th + c[0] * h, z + c[1] * h), t0 = th;
      th += (a[0] + 2 * b[0] + 2 * c[0] + d[0]) * h / 6; z += (a[1] + 2 * b[1] + 2 * c[1] + d[1]) * h / 6;
      if (i > 5 && t0 < c0 && th >= c0 && z > 0.5) { T = (i + (c0 - t0) / (th - t0)) * h; P.push([th, z]); break; } P.push([th, z]);
    }
    const o = { T, x: new Float32Array(NS + 1), y: new Float32Array(NS + 1), c: new Float32Array(NS + 1), s: new Float32Array(NS + 1), a: new Float32Array(NS + 1), b: new Float32Array(NS + 1), z: new Float32Array(NS + 1), th: new Float32Array(NS + 1) };
    for (let i = 0; i <= NS; i++) { const u = (i % NS) / NS * T / h, k = Math.min(P.length - 2, Math.floor(u)), f = u - k, q = lerp(P[k][0], P[k + 1][0], f), w = lerp(P[k][1], P[k + 1][1], f), p = pt(q, RC + w * top(q)); o.x[i] = p[0] - O.x; o.y[i] = p[1]; o.th[i] = q; o.z[i] = w; o.a[i] = T0(w); o.b[i] = T1(q, w); }
    for (let i = 0; i <= NS; i++) { const a = mod(i - 1, NS), b = (i + 1) % NS, dx = o.x[b] - o.x[a], dy = o.y[b] - o.y[a], l = Math.hypot(dx, dy) || 1; o.c[i] = dx / l; o.s[i] = dy / l; }
    return o;
  }
  /* 晶粒的數量依照「流管的面積」分配：不可壓縮的流動，密度會永遠保持均勻 */
  const world = () => cached('cvW', () => {
    const M = 64, L = [], G = []; let id = 0;
    for (let j = 0; j < M; j++) { const za = 0.5 + 0.497 * j / M, zb = 0.5 + 0.497 * (j + 1) / M, o = orbit((za + zb) / 2); L.push(o); o.n = o.T * AM * (Math.sin(PI * za) - Math.sin(PI * zb)) / 66; }
    /* 0 右胞、1 左胞、2 右外側（隔壁的胞，只露出一點點）、3 左外側 */
    let acc = 0; for (let k = 0; k < 4; k++) L.forEach((o, j) => { acc += o.n; const n = Math.floor(acc); acc -= n; const p0 = hash(j * 3.7 + k * 41.3); for (let i = 0; i < n; i++) { id++; G.push({ o, k, p: (p0 + (i + 0.7 * hash(id * 1.7)) / n) % 1, v: Math.floor(hash(id * 2.3) * 6), q: hash(id * 5.9), s: 0.45 + 0.42 * Math.pow(hash(id * 7.1), 1.6), r: (hash(id * 9.3) - 0.5) * 0.7, e: hash(id * 11.7) }); } });
    G.sort((a, b) => a.e - b.e); return { L, G };
  });
  /* 隔壁的胞＝對著 θ＝B 這條線鏡射 */
  const C2 = Math.cos(2 * B), S2 = Math.sin(2 * B);

  /* ══════════ 晶粒貼圖：橫＝6 種形狀、直＝顏色（每一種顏色有兩排：一般、少數的橄欖綠或深色礦物） ══════════ */
  const NL = 18, CW = 40, CH = 24;
  const atlas = heat => cached('cvA' + heat, () => {
    const T = canvas(CW * 6, CH * NL * 2), c = T.getContext('2d'); c.lineJoin = 'round';
    for (let j = 0; j < NL * 2; j++) for (let i = 0; i < 6; i++) {
      const k = (j >> 1) / (NL - 1); let C = heat ? ramp(k) : rock(k); if (j & 1) C = mix(C, i % 2 ? [128, 120, 66] : [92, 40, 38], heat ? 0.24 : 0.42);
      const cx = i * CW + CW / 2, cy = j * CH + CH / 2, h = n => hash(i * 17.1 + n * 3.3), P = []; for (let n = 0; n < 7; n++) { const a = (n + 0.7 * (h(n) - 0.5)) / 7 * TAU; P.push([cx + Math.cos(a) * 18 * (0.8 + 0.22 * h(n + 9)), cy + Math.sin(a) * 11 * (0.76 + 0.28 * h(n + 19))]); }
      const go = () => { c.beginPath(); P.forEach((p, n) => { const q = P[(n + 1) % 7], l = P[(n + 6) % 7]; c.lineTo(lerp(l[0], p[0], 0.86), lerp(l[1], p[1], 0.86)); c.quadraticCurveTo(p[0], p[1], lerp(p[0], q[0], 0.14), lerp(p[1], q[1], 0.14)); }); c.closePath(); };
      const g = c.createLinearGradient(cx - 6, cy - 9, cx + 6, cy + 9), br = 0.86 + 0.28 * h(31), m = f => C.map(v => v * f * br); g.addColorStop(0, css(m(1.14))); g.addColorStop(0.5, css(m(1))); g.addColorStop(1, css(m(0.84))); go(); c.fillStyle = g; c.fill();
      c.strokeStyle = css(m(0.58), 0.6); c.lineWidth = 1.7; c.stroke(); c.save(); go(); c.clip(); c.strokeStyle = css(m(0.72), 0.5); c.lineWidth = 1; for (let n = 0; n < 2; n++) { const y = cy + (h(n + 41) - 0.5) * 11; c.beginPath(); c.moveTo(cx - 18, y + 2); c.lineTo(cx + (h(n + 45) - 0.2) * 16, y - 1.5); c.stroke(); }
      for (let n = 0; n < 7; n++) { c.fillStyle = n % 2 ? css(m(1.26), 0.4) : css(m(0.66), 0.4); c.fillRect(cx + (h(n + 51) - 0.5) * 30, cy + (h(n + 61) - 0.5) * 14, 1.6, 1.3); } c.restore();
    } return T;
  });
  /* 晶粒後面的底色：很小的一張溫度圖，放大後很柔和；只有剛開始的 6 秒要重算 */
  const FD = canvas(120, 68), FM = { key: '' };
  function field(t, heat) {
    const key = heat ? Math.min(6, Math.round(t * 12) / 12) : -1; if (FM.key === key) return FD; FM.key = key; const k = FD.getContext('2d'), im = k.createImageData(120, 68), D = im.data;
    for (let j = 0; j < 68; j++) for (let i = 0; i < 120; i++) { const x = (i + 0.5) * 8 - O.x, y = O.y - (j + 0.5) * 8, th = clamp(Math.atan2(x, y), -SP - 0.05, SP + 0.05), z = clamp((Math.hypot(x, y) - RC) / HM, 0, 1), C = heat ? ramp(temp(t, T0(z), T1(th, z), z)) : rock(z), o = (j * 120 + i) * 4; D[o] = C[0] * 0.92; D[o + 1] = C[1] * 0.89; D[o + 2] = C[2] * 0.88; D[o + 3] = 255; }
    k.putImageData(im, 0, 0); return FD;
  }
  /* 地函流得很慢（每秒最多二十幾個像素），所以晶粒分幾格畫在另一張畫布上，畫完才換上去；暫停時完全不用重畫。
     跳時間（重來、講解快轉）或切換冷熱時，一次畫完 */
  const BUF = [canvas(W, H), canvas(W, H)], JB = { cur: 0, T: null, heat: null, job: null, part: 3, ms: 0 };
  function grains(c, t, heat, i0, i1) {
    const G = world().G, AT = atlas(heat), mx = SP + 0.02;
    for (let n = i0; n < i1; n++) {
      const g = G[n], o = g.o, u = ((g.p + t / o.T) % 1) * NS, i = u | 0, f = u - i, th = o.th[i]; if (g.k > 1 && 2 * B - th > mx) continue;
      let x = o.x[i] + (o.x[i + 1] - o.x[i]) * f, y = o.y[i] + (o.y[i + 1] - o.y[i]) * f, cs = o.c[i] + (o.c[i + 1] - o.c[i]) * f, sn = o.s[i] + (o.s[i + 1] - o.s[i]) * f; const z = o.z[i] + (o.z[i + 1] - o.z[i]) * f;
      if (y > H + 14) continue;
      if (g.k > 1) { const X = x, Y = O.y - y; x = X * -C2 + Y * S2; y = O.y - (X * S2 + Y * C2); const a = cs; cs = -a * C2 - sn * S2; sn = -(a * S2 - sn * C2); }
      if (g.k & 1) { x = -x; cs = -cs; }
      const a = cs - sn * g.r, b = sn + cs * g.r, k = heat ? temp(t, o.a[i] + (o.a[i + 1] - o.a[i]) * f, o.b[i] + (o.b[i + 1] - o.b[i]) * f, z) : z, l = clamp(Math.round(k * (NL - 1) + (g.q - 0.5) * 1.6), 0, NL - 1), s = g.s;
      c.setTransform(a * s, b * s, -b * s, a * s, O.x + x, y); c.drawImage(AT, g.v * CW, (l * 2 + (g.q > 0.88 ? 1 : 0)) * CH, CW, CH, -CW / 2, -CH / 2, CW, CH);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  function mantle(c, t, heat) {
    const jump = JB.T === null || Math.abs(t - JB.T) > 0.5 || heat !== JB.heat || t < JB.T;
    if (jump) JB.job = null; if (!JB.job && (jump || t !== JB.T)) JB.job = { t, heat, i: 0 };
    const J = JB.job; if (J) {
      const k = BUF[1 - JB.cur].getContext('2d'), n = world().G.length, a = performance.now(); if (!J.i) { k.globalCompositeOperation = 'source-over'; k.imageSmoothingQuality = 'high'; k.drawImage(field(J.t, heat), 0, 0, W, H); }
      const e = jump ? n : Math.min(n, J.i + Math.ceil(n / JB.part)); grains(k, J.t, heat, J.i, e); J.i = e; if (!jump) { JB.ms = JB.ms * 0.9 + (performance.now() - a) * 0.1; if (JB.ms > 7 && JB.part < 8) { JB.part++; JB.ms = 4; } }
      if (e >= n) {
        const q = k.createRadialGradient(O.x, O.y, RC, O.x, O.y, RC + 46); q.addColorStop(0, 'rgba(255,190,84,0.62)'); q.addColorStop(0.4, 'rgba(255,150,60,0.2)'); q.addColorStop(1, 'rgba(255,140,60,0)'); k.fillStyle = q; k.fillRect(150, 420, 660, 120); /* 地核加熱最底部 */
        k.globalCompositeOperation = 'destination-in'; k.fillStyle = '#fff'; sector(k, RC - 1, R - 6); k.fill(); k.globalCompositeOperation = 'source-over'; JB.cur = 1 - JB.cur; JB.T = J.t; JB.heat = heat; JB.job = null;
      }
    }
    c.drawImage(BUF[JB.cur], 0, 0);
  }
  /* 流向：一條淡淡的流線，箭頭沿著它一直走（跟晶粒同一個速度） */
  function arrows(c, t) {
    const o = world().L[49]; c.save(); c.lineJoin = c.lineCap = 'round';
    for (const m of [1, -1]) {
      c.beginPath(); for (let i = 0; i <= NS; i++) c.lineTo(O.x + m * o.x[i], o.y[i]); c.closePath(); c.strokeStyle = 'rgba(60,22,14,0.35)'; c.lineWidth = 4.5; c.stroke(); c.strokeStyle = 'rgba(255,250,238,0.5)'; c.lineWidth = 2; c.stroke();
      for (let k = 0; k < 9; k++) { const u = ((k / 9 + t / o.T) % 1) * NS, i = u | 0, f = u - i; c.setTransform(m * o.c[i], o.s[i], -m * o.s[i], o.c[i], O.x + m * lerp(o.x[i], o.x[i + 1], f), lerp(o.y[i], o.y[i + 1], f));
        c.beginPath(); c.moveTo(13, 0); c.lineTo(-9, -9.5); c.lineTo(-4, 0); c.lineTo(-9, 9.5); c.closePath(); c.fillStyle = '#fffaf0'; c.strokeStyle = 'rgba(70,24,14,0.75)'; c.lineWidth = 2.6; c.stroke(); c.fill(); }
      c.setTransform(1, 0, 0, 1, 0, 0);
    } c.restore();
  }

  /* ══════════ 板塊：一長條岩石，從中央往外走，到兩側彎下去、沉進地函 ══════════ */
  const TW = 512, TQ = 2, NZ = (x, y, a, b, s) => A.noise(x, y, a, b, TW, TW, s);
  function strip(key, h, f) { return cached('cvP' + key, () => { const w = (TW + 12) * TQ, S = canvas(w, h * TQ), k = S.getContext('2d'), im = k.createImageData(w, h * TQ), D = im.data; for (let j = 0, i = 0; j < h * TQ; j++) for (let n = 0; n < w; n++, i += 4) { const C = f((n / TQ) % TW, j / TQ); D[i] = clamp(C[0], 14, 255); D[i + 1] = clamp(C[1], 14, 255); D[i + 2] = clamp(C[2], 14, 255); D[i + 3] = 255; } k.putImageData(im, 0, 0); return S; }); }
  function cell(u, v, nu) { let a = 9, b = 9, id = 0; const iu = Math.floor(u), iv = Math.floor(v); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = mod(iu + i, nu) * 57.3 + (iv + j) * 113.9, d = Math.hypot(iu + i + 0.15 + 0.7 * hash(q) - u, iv + j + 0.15 + 0.7 * hash(q + 7.7) - v); if (d < a) { b = a; a = d; id = q; } else if (d < b) b = d; } return [id, b - a]; }
  const joint = (x, y, C, cw, ch, k) => { const [id, e] = cell(x / cw + NZ(x, y + 60, 16, 12, 305) * 0.25, y / ch, Math.round(TW / cw)), g = NZ(x, y + 60, 4, 4, 301) * 0.6 + NZ(x, y + 60, 2, 2, 303) * 0.4, em = g - NZ(x - 1, y + 59, 4, 4, 301) * 0.6 - NZ(x - 1, y + 59, 2, 2, 303) * 0.4, s = 0.98 + (hash(id) - 0.5) * k + g * 0.26 + em * 0.3 - smooth(0.09, 0, e) * 0.34; return [C[0] * s, C[1] * s, C[2] * s]; };
  /* 海洋的板塊：薄薄的沉積物、深色的地殼、下面是又冷又硬的地函最上部 */
  const ocean = () => strip('O', LT, (x, y) => { const m = 8.5 + NZ(x, 20, 30, 9, 307) * 2.5; if (y < 1.8) return [206, 190, 156]; if (y < m) return joint(x, y, [92, 102, 112], 12.8, 5, 0.3); if (y < m + 0.9) return [64, 54, 52]; return joint(x, y, mix([156, 136, 120], [146, 112, 96], y / LT), 25.6, 13, 0.36); });
  const land = () => strip('L', LT + 16, (x, y) => { if (y < 1.6) return [104, 138, 72]; if (y < 29) return joint(x, y, y < 7 ? [204, 174, 126] : [190, 170, 144], 21.33, 8, 0.26); if (y < 30) return [74, 56, 50]; return joint(x, y, [152, 122, 104], 25.6, 13, 0.3); });
  /* 板塊頂面的路線：u＝離中央多遠（像素）→ [x, y, 朝向] */
  const U1 = 0.468 * R, UB = 92, UE = U1 + 190, DU = 6;
  const route = () => cached('cvR', () => { const P = []; let x, y, a; for (let u = 0; u <= UE + DU; u += DU) { if (u <= U1) { const th = u / R; [x, y] = pt(th, R); a = th; } else { a = U1 / R + 0.8 * smooth(U1 - 24, U1 + UB, u); x += Math.cos(a) * DU; y += Math.sin(a) * DU; } P.push([x, y, a]); } return P; });
  const at = u => { const P = route(), i = clamp(u / DU, 0, P.length - 1.001), k = i | 0, f = i - k; return [lerp(P[k][0], P[k + 1][0], f), lerp(P[k][1], P[k + 1][1], f), lerp(P[k][2], P[k + 1][2], f)]; };
  const thick = u => LT * (0.32 + 0.68 * Math.pow(clamp(u / 170, 0, 1), 0.5));
  /* 沉下去的一段另外畫在小畫布上，再整段由上往下淡出：只到地函的中上部，越深越細，跟周圍的地函融在一起 */
  const TB = { x: 770, y: 170, w: 190, h: 230 }, tail = canvas(TB.w, TB.h), tkAt = u => 1 - 0.62 * smooth(U1 + 50, UE, u);
  function slab(c, t, m, lo, hi, X, sd, Y) {
    const S = ocean(), P = route(), off = mod(-VP * t + (m > 0 ? 40 : 300), TW), n0 = P.length - 1, i0 = Math.floor(lo / DU), i1 = Math.min(n0 - 1, Math.floor(hi / DU)), set = p => { const cs = Math.cos(p[2]), sn = Math.sin(p[2]); c.setTransform(sd * cs, sn, -sd * sn, cs, X + sd * p[0], p[1] + Y); };
    for (let i = i1; i >= i0; i--) { const u = i * DU, h = thick(u), tk = tkAt(u); set(P[i]); c.drawImage(S, mod(u + off, TW) * TQ, 0, (DU + 1) * TQ, h * TQ, 0, h * (1 - tk) / 2, DU + 1, h * tk); }
    c.setTransform(sd, 0, 0, 1, X, Y); c.lineCap = 'round'; const edge = (bot, a, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = Math.max(i0, Math.ceil(a / DU)); i <= i1 + 1; i++) { const p = P[i], h = thick(i * DU), tk = tkAt(i * DU), d = h * (bot ? 1 + tk : 1 - tk) / 2; c.lineTo(p[0] - Math.sin(p[2]) * d, p[1] + Math.cos(p[2]) * d); } c.stroke(); };
    edge(true, 0, 'rgba(54,22,16,0.55)', 2); edge(false, U1, 'rgba(30,24,26,0.8)', 2); c.setTransform(1, 0, 0, 1, 0, 0);
  }
  function plate(c, t, m) {
    const k = tail.getContext('2d'); k.clearRect(0, 0, TB.w, TB.h); slab(k, t, m, U1 - DU, UE, -TB.x, 1, -TB.y);
    const G = k.createLinearGradient(0, 266 - TB.y, 0, 366 - TB.y); G.addColorStop(0, 'rgba(255,255,255,1)'); G.addColorStop(0.5, 'rgba(255,255,255,0.62)'); G.addColorStop(1, 'rgba(255,255,255,0)'); k.globalCompositeOperation = 'destination-in'; k.fillStyle = G; k.fillRect(0, 0, TB.w, TB.h); k.globalCompositeOperation = 'source-over';
    c.save(); slab(c, t, m, 0, U1 - DU, m > 0 ? 0 : 2 * O.x, m, 0); c.setTransform(m, 0, 0, 1, m < 0 ? 2 * O.x : 0, 0); c.drawImage(tail, TB.x, TB.y); c.restore();
  }
  /* 隔壁的板塊（大陸）：從外側往中央推；邊緣就是沉下去那塊板塊的頂面 */
  const COAST = 0.534;
  function neighbour(c, t, m) {
    const S = land(), P = route(), off = mod(VP * t + (m > 0 ? 90 : 260), TW), up = 15; c.save(); c.setTransform(m, 0, 0, 1, m < 0 ? 2 * O.x : 0, 0); c.beginPath(); const i0 = Math.ceil((U1 + 34) / DU); let p = P[i0]; c.moveTo(p[0], p[1]);
    for (let i = i0; i < P.length && Math.hypot(P[i][0] - O.x, P[i][1] - O.y) > RL - 1; i++) { p = P[i]; c.lineTo(p[0], p[1]); } let a = Math.atan2(p[0] - O.x, O.y - p[1]); for (; a < SP; a += 0.01) c.lineTo(...pt(a, RL)); c.lineTo(...pt(SP, RL)); c.lineTo(...pt(SP, R + up)); c.lineTo(...pt(COAST, R + up)); c.closePath(); c.save(); c.clip();
    for (let u = 0.45 * R; u < SP * R + 3; u += 4) { const th = u / R, q = pt(th, R + up), cs = Math.cos(th), sn = Math.sin(th); c.setTransform(m * cs, sn, -m * sn, cs, O.x + m * (q[0] - O.x), q[1]); c.drawImage(S, mod(u + off, TW) * TQ, 0, 5 * TQ, (LT + 16) * TQ, 0, 0, 5, LT + 16); } c.restore();
    c.setTransform(m, 0, 0, 1, m < 0 ? 2 * O.x : 0, 0); c.strokeStyle = 'rgba(54,22,16,0.55)'; c.lineWidth = 2; c.beginPath(); for (let b = a - 0.05; b <= SP; b += 0.005) if (b > Math.atan2(p[0] - O.x, O.y - p[1])) c.lineTo(...pt(b, RL)); c.stroke(); c.restore();
  }
  /* 推擠處的山脈：一面受光、一面陰影，山頂有雪 */
  const mount = () => cached('cvM', () => { const q = 3, w = 76, h = 34, T = canvas(w * q, h * q), k = T.getContext('2d'); k.scale(q, q);
    const HT = x => { const e = smooth(0, 16, x) * smooth(76, 56, x); let v = 0; for (const [cx, a, s] of [[14, 13, 12], [28, 24, 15], [43, 29, 16], [58, 19, 14], [70, 10, 11]]) v = Math.max(v, a * (1 - Math.abs(x - cx) / s)); return Math.max(0, v + NZ(x * 3, 40, 14, 14, 311) * 4 + NZ(x * 3, 40, 5, 5, 313) * 2) * e; };
    for (let x = 0; x < w; x += 0.34) { const z = HT(x), sl = HT(x + 1.6) - HT(x - 1.6); for (let y = 0; y < z; y += 0.34) { const r = NZ(x * 4 + y * 3, y * 4 + 60, 11, 11, 315) + NZ(x * 4 - y * 3, y * 5 + 60, 4, 4, 317) * 0.6, li = clamp(0.92 + sl * 0.09 + r * 0.7, 0.62, 1.25), sn = y > 14 + r * 7 && z > 15; const C = sn ? [240, 245, 250] : mix([88, 118, 68], [140, 122, 104], smooth(3, 10, y + r * 5)); k.fillStyle = css(C.map(v => v * (sn ? lerp(li, 1, 0.45) : li))); k.fillRect(x, h - y, 0.5, 0.5); } } return T; });
  const WL = 13; /* 海水深（加高畫） */
  /* 海底擴張：兩塊大陸一開始靠得很近，跟著板塊往兩側漂開，中間的海洋越來越寬。
     前段速度＝板塊速度 VP，接近推擠處時慢慢放緩；分離處只有低矮的中洋脊，不冒出任何山 */
  const U0 = 62, UMAX = 300, spread = T => { const D = UMAX - U0, k = 0.72 * D, x = VP * T; return x < k ? x : k + (D - k) * (1 - Math.exp(-(x - k) / (D - k))); };
  const UT = 20; /* 大陸頂面高出海底幾像素（比海面高） */
  function continent(c, s, m) {
    const S = land(), uc = U0 + s, a0 = uc / R, a1 = COAST + 0.004, mir = () => c.setTransform(m, 0, 0, 1, m < 0 ? 2 * O.x : 0, 0);
    const shape = () => { c.beginPath(); c.moveTo(...pt(a0, R - 2)); c.lineTo(...pt(a0 + 0.022, R + UT)); c.arc(O.x, O.y, R + UT, -PI / 2 + a0 + 0.022, -PI / 2 + a1); c.lineTo(...pt(a1, R - 9)); c.arc(O.x, O.y, R - 9, -PI / 2 + a1, -PI / 2 + a0 + 0.012, true); c.closePath(); };
    c.save(); mir(); shape(); c.clip();
    for (let u = uc - 4; u < a1 * R + 3; u += 4) { const th = u / R, q = pt(th, R + UT), cs = Math.cos(th), sn = Math.sin(th); c.setTransform(m * cs, sn, -m * sn, cs, O.x + m * (q[0] - O.x), q[1]); c.drawImage(S, mod(u - uc + 90, TW) * TQ, 0, 5 * TQ, 31 * TQ, 0, 0, 5, 31); }
    c.restore(); c.save(); mir(); shape(); c.strokeStyle = 'rgba(40,24,18,0.75)'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.stroke();
    /* 推擠處的山：大陸擠向旁邊的板塊，越擠越高 */
    const g = 0.3 + 0.9 * clamp(s / (UMAX - U0), 0, 1), th = COAST - 0.012, q = pt(th, R + UT - 1); c.translate(q[0], q[1]); c.rotate(th); c.drawImage(mount(), -34, -32 * g, 68, 32 * g); c.restore();
  }
  /* 海洋寬度：兩岸之間的雙箭頭 */
  function span(c, s) {
    const a = (U0 + s) / R, r = R - 40;
    c.save(); c.lineCap = c.lineJoin = 'round';
    for (const [w, k] of [[7, 'rgba(10,28,40,0.75)'], [3, '#bfefff']]) {
      c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.arc(O.x, O.y, r, -PI / 2 - a, -PI / 2 + a); c.stroke();
      for (const m of [-1, 1]) { const q = pt(m * a, r); c.save(); c.translate(q[0], q[1]); c.rotate(m * a); c.beginPath(); c.moveTo(-m * 12, -8); c.lineTo(0, 0); c.lineTo(-m * 12, 8); c.stroke(); c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 12); c.stroke(); c.restore(); }
    }
    c.restore();
  }
  const waterPath = c => { const P = route(), j = Math.ceil((U1 + 34) / DU); c.beginPath(); c.arc(O.x, O.y, R + WL, -PI / 2 - COAST, -PI / 2 + COAST); for (let i = j; i >= 0; i--) c.lineTo(P[i][0], P[i][1]); for (let i = 0; i <= j; i++) c.lineTo(2 * O.x - P[i][0], P[i][1]); c.closePath(); };
  function water(c, t) {
    c.save(); waterPath(c); const G = c.createRadialGradient(O.x, O.y, R - 14, O.x, O.y, R + WL); G.addColorStop(0, 'rgba(14,58,104,0.86)'); G.addColorStop(0.55, 'rgba(26,96,150,0.62)'); G.addColorStop(1, 'rgba(84,170,208,0.55)'); c.fillStyle = G; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(214,242,250,0.85)'; c.beginPath(); c.arc(O.x, O.y, R + WL, -PI / 2 - COAST, -PI / 2 + COAST); c.stroke(); c.restore();
  }
  /* 分離處：中央裂谷，只有正下方一小條岩石熔化、冒上來變成新的地殼 */
  function ridge(c, t, on) {
    c.save(); const y = O.y - R; c.fillStyle = '#4b4a50'; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(O.x + m * 2.4, y + 3); c.lineTo(O.x + m * 7, y - 5.5); c.quadraticCurveTo(O.x + m * 14, y - 3, O.x + m * 30, y + 1.4); c.lineTo(O.x + m * 30, y + 3); c.lineTo(O.x + m * 2.4, y + 8); c.closePath(); c.fill(); }
    const b = on ? 0.86 + 0.14 * Math.sin(t * 2.2) : 0.8; c.globalCompositeOperation = 'lighter'; glow(c, '#ff8a3a', O.x, y + 6, 26, 15, 0.55 * b); c.globalCompositeOperation = 'source-over'; const G = c.createLinearGradient(0, y - 1, 0, y + 24); G.addColorStop(0, '#ff9a3c'); G.addColorStop(0.3, '#ffd07a'); G.addColorStop(1, 'rgba(255,176,84,0)'); c.fillStyle = G; c.beginPath(); c.moveTo(O.x - 2, y - 0.5); c.quadraticCurveTo(O.x - 2.4, y + 10, O.x - 8, y + 24); c.lineTo(O.x + 8, y + 24); c.quadraticCurveTo(O.x + 2.4, y + 10, O.x + 2, y - 0.5); c.closePath(); c.fill(); c.restore();
  }

  /* ══════════ 不動的背景：太空、大氣、地核 ══════════ */
  const back = () => cached('cvB', () => { const S = canvas(W, H), c = S.getContext('2d'); c.drawImage(E.space(W, H), 0, 0); for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(110,190,236,${0.24 * Math.pow(1 - i / 26, 2)})`; c.lineWidth = 1.4; c.beginPath(); c.arc(O.x, O.y, R + 8 + i, -PI / 2 - SP, -PI / 2 + SP); c.stroke(); } return S; });
  const core = () => cached('cvC', () => { const w = 620, h = 76, S = canvas(w, h), c = S.getContext('2d'); c.beginPath(); c.arc(O.x - 170, O.y - 464, RC, -PI / 2 - SP, -PI / 2 + SP); c.lineTo(O.x - 170, O.y - 464); c.closePath(); c.clip(); c.drawImage(E.tile('core', w, h, { k0: 0.25, k1: 0.72 }), 0, 0); return S; });
  const hills = () => cached('cvH', () => { const S = canvas(W, H), c = S.getContext('2d'); for (const m of [1, -1]) { const p = pt(0.588, R + 14.6); c.setTransform(m * Math.cos(0.588), Math.sin(0.588), -m * Math.sin(0.588), Math.cos(0.588), O.x + m * (p[0] - O.x), p[1]); c.drawImage(mount(), -28, -27, 56, 28); } c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.beginPath(); c.moveTo(O.x, O.y); c.lineTo(...pt(-SP, 1100)); c.lineTo(...pt(SP, 1100)); c.closePath(); c.fill(); return S; });

  function yArrow(c, a, b, m) {
    const p = pt(m * a[0], a[1]), q = pt(m * b[0], b[1]), g = Math.atan2(q[1] - p[1], q[0] - p[0]), l = Math.hypot(q[0] - p[0], q[1] - p[1]); c.save(); c.translate(p[0], p[1]); c.rotate(g); c.lineCap = c.lineJoin = 'round';
    for (const [w, k] of [[8.5, 'rgba(14,26,30,0.7)'], [4.2, YEL]]) { c.strokeStyle = c.fillStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.lineTo(l - 12, 0); c.stroke(); c.lineWidth = w - 3.5; c.beginPath(); c.moveTo(l, 0); c.lineTo(l - 15, -8); c.lineTo(l - 15, 8); c.closePath(); c.stroke(); c.fill(); } c.restore();
  }
  function text(c, heat) {
    const Z = zh(), two = (s, x, y, col, al, o) => lines(c, s, x, y, col, al, o);
    label(c, tr('分離處', 'Moving apart'), O.x, 46, YEL, 'center');
    const sp = spread(CVS.t), uc = U0 + sp; label(c, CVS.t > 0 ? tr('海洋越來越寬', 'The ocean widens') : tr('海洋', 'Ocean'), O.x, 196, '#bfefff', 'center');
    for (const m of [-1, 1]) { const x = O.x + m * 462; if (Z) label(c, '推擠處', x, 92, YEL, m < 0 ? 'left' : 'right'); else two(['Pushing', 'together'], x, 78, YEL, m < 0 ? 'left' : 'right', { lh: 25 });
      const p = pt(m * 0.42, R - 70); label(c, tr('板塊', 'Plate'), p[0], p[1], WHT, 'center');
      const d = pt(m * ((uc + COAST * R) / 2 + 14) / R, R + 56); label(c, tr('大陸', 'Continent'), d[0], d[1], '#ffe9c4', 'center');
      const q = pt(m * 0.345, 572); if (Z) label(c, '冷卻後下沉', q[0], q[1], heat ? '#a9d6ff' : WHT, 'center'); else two(['Cooled', 'material sinks'], q[0], q[1] - 12, heat ? '#a9d6ff' : WHT, 'center', { lh: 25 }); }
    if (Z) label(c, '熱的物質上升', O.x, 292, '#ffd98a', 'center'); else two(['Hot material', 'rises'], O.x, 280, '#ffd98a', 'center', { lh: 25 });
    label(c, tr('地核（最熱）', 'Core (hottest)'), O.x, 518, '#4a2608', 'center', NP);
    (Z ? ['示意圖：', '不依真實比例', '動畫已加速'] : ['Not to scale;', 'animation', 'sped up']).forEach((s, i) => label(c, s, 14, 472 + i * 27, '#cfdad5', 'left', NP));
    if (heat) { const a = Z ? 832 : 846, b = Z ? 914 : 890, G = c.createLinearGradient(a, 0, b, 0); for (let i = 0; i <= 6; i++) G.addColorStop(i / 6, css(ramp(1 - i / 6))); c.fillStyle = G; c.beginPath(); if (c.roundRect) c.roundRect(a, 510, b - a, 15, 5); else c.rect(a, 510, b - a, 15); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 1.4; c.stroke(); label(c, tr('熱', 'hot'), a - 7, 526, '#ffd98a', 'right', NP); label(c, tr('冷', 'cool'), b + 7, 526, '#a9d6ff', 'left', NP); }
    label(c, tr(`約 ${Math.round(CVS.myr * 100)} 萬年`, `≈ ${CVS.myr.toFixed(1)} million yr`), W - 16, 38, YEL, 'right');
  }

  function draw(c, t) {
    const T = CVS.t, heat = CVS.heat; c.drawImage(back(), 0, 0);
    mantle(c, T, heat); c.drawImage(core(), 170, 464); c.save(); c.beginPath(); c.arc(O.x, O.y, RC, -PI / 2 - SP, -PI / 2 + SP); c.lineTo(O.x, O.y); c.closePath(); c.clip(); E.flow(c, 200, 470, 560, 70, t, 0.3, 4, 0); c.restore();
    c.strokeStyle = 'rgba(255,232,160,0.85)'; c.lineWidth = 2; c.beginPath(); c.arc(O.x, O.y, RC, -PI / 2 - SP, -PI / 2 + SP); c.stroke();
    c.save(); c.beginPath(); c.moveTo(O.x, O.y); c.lineTo(...pt(-SP, 1100)); c.lineTo(...pt(SP, 1100)); c.closePath(); c.clip();
    const sp = spread(T), Te = sp / VP; for (const m of [1, -1]) { neighbour(c, Te, m); plate(c, Te, m); } ridge(c, t, CVS.run); water(c, t); for (const m of [1, -1]) continent(c, sp, m); c.restore();
    c.drawImage(hills(), 0, 0); arrows(c, T); span(c, sp);
    c.save(); c.lineCap = 'round'; for (const m of [-1, 1]) for (const [w, k] of [[3.4, 'rgba(24,14,12,0.45)'], [1.4, 'rgba(255,240,214,0.7)']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(...pt(m * SP, 400)); c.lineTo(...pt(m * SP, R + 9)); c.stroke(); } c.restore();
    for (const m of [-1, 1]) { yArrow(c, [(U0 + sp - 46) / R, R + 40], [(U0 + sp + 26) / R, R + 40], m); yArrow(c, [0.615, R + 62], [0.57, R + 54], m); }
    text(c, heat);
  }

  /* 貼圖趁空檔一張一張先算好，打開這個分頁時才不會卡 */
  const WARM = [world, () => atlas(true), () => atlas(false), ocean, land, back, core, hills, mount, () => E.flow(canvas(4, 4).getContext('2d'), 0, 0, 4, 4, 0, 1, 1, 0)];
  const warm = i => { if (i < WARM.length) setTimeout(() => { try { WARM[i](); warm(i + 1); } catch (e) { /* 真的畫的時候會退回原本的畫法 */ } }, i ? 60 : 1800); };
  window.addEventListener('load', () => warm(0));

  const old = window.cvDraw; let bad = false;
  window.cvDraw = function (c, t, dt) {
    if (bad) return old(c, t, dt);
    /* 時間與讀數：跟原檔同一行 */
    if (CVS.run) { CVS.t += dt; CVS.myr += dt * CV.MYR; if (t - cvLastUI > 0.25) { cvLastUI = t; cvUI(); } }
    c.save(); try { draw(c, t); c.restore(); } catch (e) { bad = true; console.warn('convect redraw fallback', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(kBackground(W, H, H), 0, 0); old(c, t, 0); }
  };
})();
