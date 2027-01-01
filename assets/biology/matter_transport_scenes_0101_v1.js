/* ==================================================================
   生命的材料與細胞膜｜分頁 2～5 的新畫面（2027-01-01）  掛在 window.MatterArt 上
   模型沒有改：擴散、滲透、紅血球的數值、體積與輪廓仍由 matter_transport_v5.js 計算，這裡只負責畫。
   ================================================================== */
(function (root) {
  'use strict';
  const A = root.MatterArt, { TAU, COL, tr, clamp, lerp, ease, seg, hash, wob } = A, M = () => root.MatterTransport;

  /* ───────── 分頁2：小單元 → 長鏈（p：0 分散、1 連接完成） ───────── */
  const NG = 10, NA = 18;
  const gHome = i => [74 + (i * 83.6) % 760 + 18 * (hash(i + 3) - 0.5), (i % 2 ? 96 : 178) + 22 * (hash(i + 8) - 0.5)];
  const aHome = i => [58 + i * 46, 340 + [0, 84, 38][i % 3] + 14 * (hash(i + 70) - 0.5)];
  function glucoseLane(c, p, t) {
    const P = [];
    for (let i = 0; i < NG; i++) {
      const e = ease(seg(p * 1.25, i * 0.085, i * 0.085 + 0.4)), h = gHome(i), lx = 72 + i * 84, ly = 138 + Math.sin(i * 0.95 + t * 0.55) * 17, f = 1 - e;
      P.push({ x: lerp(h[0] + 13 * wob(i, t), lx, e), y: lerp(h[1] + 13 * wob(i + 20, t), ly, e), r: lerp(0.5 * wob(i + 40, t * 0.6), 0.12 * Math.sin(i * 0.95 + 0.6 + t * 0.55), e), e, f });
    }
    const end = seg(p, 0.9, 1);
    if (end > 0) { c.save(); c.globalAlpha = 0.75 * end; A.rope(c, 6, P[0].y - 4, P[0].x, P[0].y, 9, '#c98437'); A.rope(c, P[NG - 1].x, P[NG - 1].y, 894, P[NG - 1].y - 6, 9, '#c98437'); c.restore(); }
    for (let i = 1; i < NG; i++) { const k = ease(seg(P[i].e, 0.85, 1)); if (k > 0) { const a = P[i - 1], b = P[i]; c.save(); c.globalAlpha = k; A.rope(c, a.x, a.y, b.x, b.y, 12, '#c98437', '#ffd9a0'); c.restore(); } }
    P.forEach(q => A.hex(c, q.x, q.y, 30, q.r));
    for (let i = 1; i < NG; i++) { const k = P[i].e; if (k > 0.86 && k < 1) { c.save(); c.globalAlpha = (1 - k) * 6; c.fillStyle = '#fff3c4'; c.beginPath(); c.arc((P[i].x + P[i - 1].x) / 2, (P[i].y + P[i - 1].y) / 2, 16, 0, TAU); c.fill(); c.restore(); } }
  }
  function aminoLane(c, p, t) {
    const P = [], fold = ease(seg(p, 0.55, 1)), sp = 0.45 * Math.sin(t * 0.4);
    for (let i = 0; i < NA; i++) {
      const e = ease(seg(p * 1.9, i * 0.03, i * 0.03 + 0.4)), h = aHome(i), q = A.foldAt(i, NA, 74, sp), lx = 62 + i * 45.6, ly = 378 + Math.sin(i * 0.7 + t * 0.6) * 20;
      const x = lerp(lerp(h[0] + 11 * wob(i + 90, t), lx, e), 450 + q.x, fold), y = lerp(lerp(h[1] + 11 * wob(i + 120, t), ly, e), 380 + q.y, fold);
      P.push({ x, y, z: q.z * fold, link: i && e > 0.97 });
    }
    A.beads(c, P, 17);
  }
  function chain(c, p, t) {
    A.bg(c, 900, 480); c.fillStyle = 'rgba(242,236,217,0.16)'; c.fillRect(24, 236, 852, 2);
    glucoseLane(c, p, t); aminoLane(c, p, t);
    const k = ease(seg(p, 0.5, 0.85));
    const pair = (y, a, b) => { c.save(); c.globalAlpha = 1 - k; if (k < 1) A.text(c, a, 26, y, COL.white, 27, 'left'); c.globalAlpha = k; if (k > 0) A.text(c, b, 26, y, COL.yellow, 27, 'left'); c.restore(); };
    pair(36, tr('葡萄糖：一個一個的小分子', 'Glucose: separate small molecules'), tr('澱粉的一小段：許多葡萄糖接成的大分子', 'Part of starch: a large molecule of linked glucose'));
    pair(266, tr('胺基酸：一個一個的小分子', 'Amino acids: separate small molecules'), tr('蛋白質：胺基酸接成長鏈，再摺成一團', 'Protein: linked amino acids, folded up'));
  }

  /* ───────── 分頁3：細胞膜 ───────── */
  const YT = 222, YB = 322, MID = 272;
  const home = (i, top) => [44 + ((i * 0.618034 + 0.07) % 1) * 812, top ? 84 + 82 * hash(i + 5) : 366 + 62 * hash(i + 9)];
  /* 在膜兩側來回的分子：q 0～1 由上到下、1～2 由下到上；through＝穿膜那一段佔多久 */
  function shuttle(i, q, t, px, hw) {
    q = ((q % 2) + 2) % 2; const up = q >= 1, k = up ? q - 1 : q, a = home(i, !up), b = home(i + 37, up), s = up ? -1 : 1, D = px == null ? 82 : 106, e0 = MID - s * D, e1 = MID + s * D;
    const ax = a[0] + 17 * wob(i, t), ay = a[1] + 13 * wob(i + 50, t), bx = b[0] + 17 * wob(i, t), by = b[1] + 13 * wob(i + 50, t), x0 = px == null ? a[0] : px, m = [0.5 - 0.5 * hw - 0.16, 0.5 - 0.5 * hw, 0.5 + 0.5 * hw, 0.5 + 0.5 * hw + 0.16];
    const j = (px == null ? 7 : 2.2) * wob(i + 70, t * 1.6);
    if (k < m[0]) return [ax, ay]; if (k < m[1]) { const e = Math.pow(seg(k, m[0], m[1]), 1.6); return [lerp(ax, x0 + j, ease(e)), lerp(ay, e0, e)]; }
    if (k < m[2]) return [x0 + j, lerp(e0, e1, seg(k, m[1], m[2]))]; const e = 1 - Math.pow(1 - seg(k, m[2], m[3]), 1.6), x1 = px == null ? x0 : px; return [lerp(x1 + j, px == null ? a[0] + 17 * wob(i, t) : bx, ease(e)), lerp(e1, by, e)];
  }
  function lobe(c, s, ang, front) {          /* 運輸蛋白的一半；ang＝上面張開的角度 */
    c.save(); c.translate(450 + s * 25, MID); c.rotate(s * ang); c.scale(s, 1);
    c.beginPath(); c.moveTo(-6, -84); c.bezierCurveTo(8, -100, 46, -96, 50, -66); c.bezierCurveTo(56, -30, 56, 30, 50, 66); c.bezierCurveTo(46, 96, 8, 100, -6, 84); c.bezierCurveTo(-18, 60, -19, 42, -12, 26); c.bezierCurveTo(-3, 12, -3, -12, -12, -26); c.bezierCurveTo(-19, -42, -18, -60, -6, -84); c.closePath();
    const g = c.createLinearGradient(-18, -60, 56, 60); g.addColorStop(0, s > 0 ? '#5f8fd6' : '#a5cbff'); g.addColorStop(0.5, s > 0 ? '#3c69ad' : '#5f93da'); g.addColorStop(1, s > 0 ? '#21406f' : '#3a68ab'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(205,228,255,0.75)'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 9; c.lineCap = 'round'; for (const x of [14, 34]) { c.beginPath(); c.moveTo(x, -66); c.quadraticCurveTo(x + 5, 0, x, 66); c.stroke(); } c.restore();
  }
  function aquaBack(c) { const g = c.createLinearGradient(400, 0, 500, 0); g.addColorStop(0, '#16304f'); g.addColorStop(0.5, '#2c5687'); g.addColorStop(1, '#16304f'); c.fillStyle = g; A.rr(c, 398, 186, 104, 172, 26); c.fill(); }
  function aquaHalf(c, s) {
    c.save(); c.translate(450, MID); c.scale(s, 1); c.beginPath(); c.moveTo(34, -92); c.bezierCurveTo(56, -100, 76, -86, 76, -60); c.bezierCurveTo(70, -20, 70, 20, 76, 60); c.bezierCurveTo(76, 86, 56, 100, 34, 92); c.bezierCurveTo(24, 62, 20, 30, 20, 0); c.bezierCurveTo(20, -30, 24, -62, 34, -92); c.closePath();
    const g = c.createLinearGradient(s < 0 ? 76 : 20, -70, s < 0 ? 20 : 76, 70); g.addColorStop(0, '#b3d5ff'); g.addColorStop(0.45, '#6698dc'); g.addColorStop(1, '#2d528c'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(214,234,255,0.8)'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.2)'; c.lineWidth = 9; c.lineCap = 'round'; for (const x of [38, 56]) { c.beginPath(); c.moveTo(x, -70); c.quadraticCurveTo(x - 6, 0, x, 70); c.stroke(); } c.restore();
  }
  const CY = 4.6;
  function glucosePath(n, k) {               /* 第 n 輪、進度 k：哪一顆在走、往哪走 */
    const m = ((n % 4) + 4) % 4, who = m === 0 || m === 3 ? 0 : 1, down = m === 0 || m === 2; return { who, down, k };
  }
  function membrane(c, species, t) {
    c.save(); A.bg(c, 900, 480, '#1d5a63', '#3a2f2a');
    const g = c.createLinearGradient(0, YB, 0, 480); g.addColorStop(0, 'rgba(120,96,60,0.25)'); g.addColorStop(1, 'rgba(60,44,30,0.45)'); c.fillStyle = g; c.fillRect(0, YB, 900, 158);
    const aqua = species === 'water', glu = species === 'glucose', ch = aqua || glu;
    const n = Math.floor(t / CY), k = t / CY - n, G = glucosePath(n, k), q = lerp(-1, 1, ease(seg(k, 0.42, 0.6))) * (G.down ? 1 : -1);
    /* 膜兩側一直都有水；背景水畫淡一點，被選的物質才清楚 */
    if (!aqua) for (let i = 0; i < 22; i++) { const h = home(i + 200, i % 2); A.water(c, h[0] + 14 * wob(i + 300, t), h[1] + 11 * wob(i + 340, t), 7, 2 * wob(i + 380, t * 0.5), 0.3); }
    A.bilayer(c, { x0: 6, x1: 900, yT: YT, yB: YB, t, skip: ch ? x => Math.abs(x - 450) < 76 : null, skipBack: ch ? (x, r) => Math.abs(x - 450) < 84 - r * 5 : null });
    if (aqua) aquaBack(c); if (glu) { c.fillStyle = '#17304f'; A.rr(c, 404, 204, 92, 136, 24); c.fill(); }
    if (glu) { lobe(c, -1, -q * 0.2); lobe(c, 1, -q * 0.2); }
    if (aqua) {
      for (let i = 0; i < 22; i++) { const h = home(i + 60, i % 2), x = h[0] + 20 * wob(i + 400, t), y = h[1] + 15 * wob(i + 440, t); A.water(c, x, y, 11, 2.2 * wob(i + 480, t * 0.5)); }
      for (let i = 0; i < 9; i++) { const p = shuttle(i + 500, t / 9 + i * 2 / 9, t, 450, 0.1); A.water(c, p[0], p[1], 11, 2.2 * wob(i + 520, t * 0.45)); }
      aquaHalf(c, -1); aquaHalf(c, 1);
    } else if (glu) {
      for (let i = 0; i < 8; i++) { const h = home(i + 20, i % 2); A.hex(c, h[0] + 18 * wob(i + 600, t), h[1] + 13 * wob(i + 640, t), 15, 1.2 * wob(i + 660, t * 0.5)); }
      for (let w = 0; w < 2; w++) {
        const m = ((n % 4) + 4) % 4, top = [[330, 126], [590, 128]][w], bot = [[566, 398], [326, 402]][w], wx = 12 * wob(w + 700, t), wy = 9 * wob(w + 710, t); let x, y;
        if (G.who === w) {
          const a = G.down ? top : bot, b = G.down ? bot : top, s = G.down ? 1 : -1, e = ease(seg(k, 0.06, 0.4)), f = ease(seg(k, 0.62, 0.95)), o = 1 - e + f;
          x = f > 0 ? lerp(450, b[0], f * f) : lerp(a[0], 450, Math.sqrt(e)); y = f > 0 ? lerp(MID, b[1], Math.sqrt(f)) : lerp(a[1], MID, e * e); x += wx * o; y += wy * o;
        } else { const at = w === 0 ? (m === 1 || m === 2 ? bot : top) : (m === 0 || m === 3 ? bot : top); x = at[0] + wx; y = at[1] + wy; }
        A.hex(c, x, y, 15, 0.5 * wob(w + 720, t * 0.5));
      }
    } else if (species === 'oxygen') {
      for (let i = 0; i < 15; i++) { const h = home(i + 500, true), p = shuttle(i + 500, t / (7.5 + 3 * hash(i)) + 2 * hash(i + 90), t, null, 0.3); A.oxygen(c, p[0], p[1], 10.5, 2.4 * wob(i + 560, t * 0.6)); }
    } else {
      for (let i = 0; i < 2; i++) { const x = 245 + i * 400 + 26 * wob(i + 800, t * 0.5), b = Math.abs(Math.sin(t * 0.75 + i * 1.3)); if (species === 'protein') A.protein(c, x, 146 - 22 * b, 50, t + i * 5); else A.starch(c, x, 158 - 24 * b, 1.16, t + i * 3); }
    }
    A.text(c, tr('細胞外', 'Outside the cell'), 22, 34, COL.white, 27, 'left'); A.text(c, tr('細胞內', 'Inside the cell'), 22, 452, COL.white, 27, 'left');
    const B = { oxygen: [tr('從膜的脂質之間穿過', 'Passes between the lipids'), COL.green], water: [tr('許多細胞：走水通道比較快', 'Water channels speed it up'), COL.green], glucose: [tr('要運輸蛋白幫忙才能通過', 'Needs a transport protein'), COL.yellow], starch: [tr('太大，不能直接穿過', 'Too large to pass directly'), COL.red], protein: [tr('太大，不能直接穿過', 'Too large to pass directly'), COL.red] }[species];
    A.pill(c, B[0], 880, 36, B[1], 26, 'right');
    if (ch) A.leader(c, aqua ? tr('水通道', 'Water channel') : tr('運輸蛋白', 'Transport protein'), 624, 452, 512, 340, '#bfe0ff'); else A.leader(c, tr('細胞膜', 'Cell membrane'), 624, 452, 560, 332, '#a9ecd9');
    c.restore();
  }

  /* ───────── 分頁4：擴散 ───────── */
  const BOX = { x: 109, y: 238, w: 260, h: 206 }, SURF = 238, BOT = 446, CX = 239, FALL = 1.35;
  const GX = 30, GY = 22;
  function field(s) {
    const d = new Float32Array(GX * GY); for (const p of s.particles) d[Math.min(GY - 1, p.y * GY | 0) * GX + Math.min(GX - 1, p.x * GX | 0)]++;
    let a = d; for (let n = 0; n < 12; n++) { const b = new Float32Array(GX * GY); for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { let v = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) v += a[clamp(y + j, 0, GY - 1) * GX + clamp(x + i, 0, GX - 1)] * (2 - Math.abs(i)) * (2 - Math.abs(j)); b[y * GX + x] = v / 16; } a = b; }
    if (!s.field) s.field = a; else for (let i = 0; i < a.length; i++) s.field[i] += (a[i] - s.field[i]) * 0.07; return s.field;
  }
  let fcv = null;
  const inside = c => { c.beginPath(); c.moveTo(CX - 139, SURF); c.lineTo(CX - 136, BOT - 18); c.quadraticCurveTo(CX - 135, BOT + 2, CX - 110, BOT + 6); c.quadraticCurveTo(CX, BOT + 15, CX + 110, BOT + 6); c.quadraticCurveTo(CX + 135, BOT + 2, CX + 136, BOT - 18); c.lineTo(CX + 139, SURF); c.ellipse(CX, SURF, 139, 15, 0, 0, Math.PI); c.closePath(); };
  function diffusion(c, s, t) {
    const W = 900, H = 540, landed = !(s.fall < FALL), added = s.particles.length > 0;
    A.bg(c, W, H); const b = c.createLinearGradient(0, 446, 0, H); b.addColorStop(0, '#7a5736'); b.addColorStop(0.2, '#5d4027'); b.addColorStop(1, '#33241a'); c.fillStyle = b; c.fillRect(0, 440, W, 100); c.fillStyle = 'rgba(255,226,180,0.3)'; c.fillRect(0, 440, W, 2);
    A.shadow(c, CX + 8, 458, 185, 0.13);
    /* 杯後壁、水 */
    c.fillStyle = 'rgba(200,236,245,0.07)'; c.fillRect(CX - 142, 158, 284, 290);
    c.save(); inside(c); c.clip(); const wg = c.createLinearGradient(0, SURF, 0, BOT); wg.addColorStop(0, 'rgba(150,214,232,0.36)'); wg.addColorStop(1, 'rgba(86,160,190,0.42)'); c.fillStyle = wg; c.fillRect(90, SURF - 20, 300, 240);
    if (added && landed) {
      if (!fcv) { fcv = root.document.createElement('canvas'); fcv.width = GX + 2; fcv.height = GY + 2; }
      const f = field(s), k = fcv.getContext('2d'), im = k.createImageData(GX + 2, GY + 2);
      for (let y = 0; y < GY + 2; y++) for (let x = 0; x < GX + 2; x++) { const v = f[clamp(y - 1, 0, GY - 1) * GX + clamp(x - 1, 0, GX - 1)], i = (y * (GX + 2) + x) * 4, a = 1 - Math.exp(-v * 1.5); im.data[i] = lerp(240, 205, a); im.data[i + 1] = lerp(92, 34, a); im.data[i + 2] = lerp(124, 74, a); im.data[i + 3] = 235 * a; }
      k.putImageData(im, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; const cw = 276 / GX, ch = (BOX.h + 16) / GY; c.drawImage(fcv, CX - 138 - cw, SURF - 6 - ch, cw * (GX + 2), ch * (GY + 2));
    }
    const sh = c.createLinearGradient(100, 0, 380, 0); [[0, 'rgba(8,24,30,0.4)'], [0.14, 'rgba(255,255,255,0.13)'], [0.3, 'rgba(255,255,255,0)'], [0.8, 'rgba(8,24,30,0.04)'], [1, 'rgba(8,24,30,0.42)']].forEach(p => sh.addColorStop(p[0], p[1])); c.fillStyle = sh; c.fillRect(90, SURF - 20, 300, 240); c.restore();
    /* 正在下沉的色素滴 */
    const dx = BOX.x + (s.x0 == null ? 0.16 : s.x0) * BOX.w, dy = BOX.y + (s.y0 == null ? 0.48 : s.y0) * BOX.h, tip = 150, u = s.fall == null ? 9 : s.fall, D = root.ChemDropper, DC = '#e2365c';
    if (added && u >= 0.75 && !landed) { const q = ease(seg(u, 0.75, FALL)), y = lerp(SURF + 6, dy, q); c.save(); inside(c); c.clip(); for (let i = 7; i >= 0; i--) { const e = Math.max(0, q - i * 0.07), yy = lerp(SURF + 6, dy, e); c.fillStyle = 'rgba(226,54,92,' + (0.5 - i * 0.055) + ')'; c.beginPath(); c.arc(dx + 2 * Math.sin(i), yy, (9 - i * 0.8) * (1 + 0.4 * q), 0, TAU); c.fill(); } c.restore(); }
    /* 液面與玻璃前壁 */
    c.fillStyle = 'rgba(190,232,242,0.24)'; c.beginPath(); c.ellipse(CX, SURF, 139, 15, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(225,248,252,0.85)'; c.lineWidth = 2; c.stroke();
    if (added && u > 0.72 && u < 1.9) for (let i = 0; i < 3; i++) { const q = seg(u, 0.72 + i * 0.16, 1.5 + i * 0.16); if (q > 0 && q < 1) { c.save(); c.beginPath(); c.ellipse(CX, SURF, 138, 14, 0, 0, TAU); c.clip(); c.globalAlpha = 0.9 * (1 - q); c.strokeStyle = '#f0fbff'; c.lineWidth = 2; c.beginPath(); c.ellipse(dx, SURF, 6 + 70 * q, 1.5 + 8 * q, 0, 0, TAU); c.stroke(); c.restore(); } }
    c.lineJoin = c.lineCap = 'round'; c.strokeStyle = 'rgba(214,244,250,0.94)'; c.lineWidth = 4; c.beginPath(); c.moveTo(CX - 146, 160); c.lineTo(CX - 141, BOT - 16); c.quadraticCurveTo(CX - 140, BOT + 5, CX - 112, BOT + 9); c.quadraticCurveTo(CX, BOT + 18, CX + 112, BOT + 9); c.quadraticCurveTo(CX + 140, BOT + 5, CX + 141, BOT - 16); c.lineTo(CX + 146, 166); c.stroke();
    c.beginPath(); c.ellipse(CX, 160, 146, 17, 0, 0.14, TAU - 0.16); c.stroke(); c.beginPath(); c.moveTo(CX + 144, 157); c.quadraticCurveTo(CX + 158, 152, CX + 168, 150); c.quadraticCurveTo(CX + 158, 162, CX + 146, 176); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 7; c.beginPath(); c.moveTo(CX - 128, 190); c.lineTo(CX - 124, 410); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(CX + 126, 196); c.lineTo(CX + 122, 404); c.stroke();
    c.strokeStyle = 'rgba(225,248,252,0.8)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { const y = 418 - i * 30; c.beginPath(); c.moveTo(CX + 112 - (i % 2 ? 26 : 16), y); c.lineTo(CX + 112, y); c.stroke(); }
    /* 滴管（共用畫法）：滴完就移開 */
    const gone = added ? ease(seg(u < FALL ? 0 : s.elapsed, 0.3, 1.5)) : 0;
    if (D && gone < 1) { const q = added ? u : 0; D.draw(c, { x: dx, y: tip - 60 * gone, len: 42, hw: 6, scale: 1.35, fill: added && q > 0.3 ? 0.42 : 0.6, col: DC, squeeze: added ? D.squeezeAt(clamp(q / 1.1, 0, 1)) : 0, alpha: 1 - gone }); if (added && q < 0.35) D.pendant(c, dx, tip, q / 0.35, 8, DC); else if (added && q < 0.75) { const f = (q - 0.35) / 0.4; D.drop(c, dx, lerp(tip + 16, SURF - 4, f * f), 8, DC); } }
    /* 對應線：右邊是整杯水的粒子視圖 */
    c.save(); c.setLineDash([7, 7]); c.strokeStyle = 'rgba(85,233,255,0.6)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(CX + 139, SURF); c.lineTo(488, 74); c.moveTo(CX + 136, BOT - 16); c.lineTo(488, 410); c.stroke(); c.restore();
    /* 粒子視圖 */
    c.save(); A.rr(c, 488, 62, 380, 360, 18); const pg = c.createLinearGradient(488, 62, 868, 422); pg.addColorStop(0, '#1e5560'); pg.addColorStop(1, '#123138'); c.fillStyle = pg; c.fill(); c.clip();
    for (let i = 0; i < 70; i++) { const x = 496 + ((i * 0.754878) % 1) * 364, y = 70 + ((i * 0.569840) % 1) * 344; A.water(c, x + 12 * wob(i + 900, t), y + 12 * wob(i + 980, t), 7.5, 2.6 * wob(i + 1060, t * 0.6), 0.42); }
    c.setLineDash([10, 9]); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(678, 62); c.lineTo(678, 422); c.stroke(); c.setLineDash([]);
    if (landed) for (const p of s.particles) A.ball(c, 496 + p.x * 364, 70 + p.y * 344, 5, 'dye'); c.restore();
    c.strokeStyle = '#7fd6df'; c.lineWidth = 3; A.rr(c, 488, 62, 380, 360, 18); c.stroke();
    const n = added && landed ? M().diffusionCounts(s) : { left: 0, right: 0 };
    A.text(c, tr('左半 ', 'Left ') + n.left, 583, 466, COL.white, 28); A.text(c, tr('右半 ', 'Right ') + n.right, 773, 466, COL.white, 28);
    A.text(c, tr('虛線只是分左右，沒有隔板', 'Dashed line: no wall here'), 678, 510, COL.dim, 24, 'center', 420);
  }

  /* ───────── 分頁5：滲透 ───────── */
  const REG = [24, 24, 852, 492];
  const trace = (c, p) => { c.beginPath(); p.forEach((v, i) => (i ? c.lineTo(v.x, v.y) : c.moveTo(v.x, v.y))); c.closePath(); };
  function box(c, b, r) { if (b.outline) trace(c, b.outline); else A.rr(c, b.x, b.y, b.w, b.h, r); }
  /* 細胞膜框內的相對座標 (u,v) → 畫面位置；膜變形時跟著變 */
  function mapIn(g, u, v) { const m = g.membrane, cu = clamp(u, 0, 1), cv = clamp(v, 0, 1), p = M().deformPlantPoint({ x: m.x + cu * m.w, y: m.y + cv * m.h }, m, g.swell, g.shrink); return { x: p.x + (u - cu) * m.w, y: p.y + (v - cv) * m.h }; }
  function plantBody(c, g, t, inner) {
    const wall = g.wall, m = g.membrane, v = g.vacuole, n = g.nucleus;
    /* 厚度與細胞壁 */
    c.save(); c.translate(9, 11); box(c, wall, 32); c.fillStyle = '#4b6b3c'; c.fill(); c.restore();
    box(c, wall, 32); c.fillStyle = 'rgba(24,62,58,0.96)'; c.fill();
    if (inner) inner();
    /* 細胞質 */
    const f = c.createLinearGradient(m.x, m.y, m.x + m.w, m.y + m.h); f.addColorStop(0, '#a9d29a'); f.addColorStop(1, '#4f9277'); box(c, m, 28); c.fillStyle = f; c.fill();
    /* 液胞：裝水的大袋子 */
    const vg = c.createRadialGradient(v.x + v.w * 0.32, v.y + v.h * 0.26, 10, v.x + v.w * 0.5, v.y + v.h * 0.5, v.w * 0.78); vg.addColorStop(0, '#d3c6f0'); vg.addColorStop(0.5, '#9a92cf'); vg.addColorStop(1, '#5c66a3');
    trace(c, v.outline); c.fillStyle = vg; c.fill(); c.strokeStyle = '#e0d4ff'; c.lineWidth = 3.5; c.stroke();
    c.save(); trace(c, v.outline); c.clip(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(v.x + v.w * 0.1, v.y + v.h * 0.34); c.quadraticCurveTo(v.x + v.w * 0.09, v.y + v.h * 0.1, v.x + v.w * 0.34, v.y + v.h * 0.09); c.stroke(); c.restore();
  }
  function plantOrganelles(c, g, t) {
    const n = g.nucleus, e = 0.026 - 0.006 * g.swell, L = [];
    for (let k = 0; k < 7; k++) { const f = 0.14 + k * 0.12; L.push([f, e, 0], [f, 1 - e, 0]); } for (const f of [0.16, 0.33, 0.49, 0.87]) L.push([e, f, 1], [1 - e, f, 1]); L.push([1 - e, 0.7, 1]);
    L.forEach((q, i) => {
      const s = 0.006 * wob(i + 30, t * 0.4), p = mapIn(g, q[2] ? q[0] : q[0] + s, q[2] ? q[1] + s : q[1]); if (Math.hypot(p.x - n.x, p.y - n.y) < n.ry + 16) return;
      const a = mapIn(g, q[2] ? q[0] : q[0] - 0.02, q[2] ? q[1] - 0.02 : q[1]), b = mapIn(g, q[2] ? q[0] : q[0] + 0.02, q[2] ? q[1] + 0.02 : q[1]), d = Math.atan2(b.y - a.y, b.x - a.x);
      c.save(); c.translate(p.x, p.y); c.rotate(d); const h = c.createRadialGradient(-5, -3, 1, 0, 0, 15); h.addColorStop(0, '#cdf08a'); h.addColorStop(0.5, '#62ab3c'); h.addColorStop(1, '#2c6424'); c.fillStyle = h; c.beginPath(); c.ellipse(0, 0, 14, 6, 0, 0, TAU); c.fill(); c.strokeStyle = '#2b5c22'; c.lineWidth = 1.2; c.stroke();
      c.strokeStyle = 'rgba(25,74,22,0.55)'; c.lineWidth = 1.6; for (const x of [-7, -2, 3, 8]) { c.beginPath(); c.moveTo(x, -3.4); c.lineTo(x, 3.4); c.stroke(); } c.restore();
    });
    if (n.outline) trace(c, n.outline); else { c.beginPath(); c.ellipse(n.x, n.y, n.rx, n.ry, -0.1, 0, TAU); }
    const ng = c.createRadialGradient(n.x - n.rx * 0.4, n.y - n.ry * 0.45, 2, n.x, n.y, n.ry * 1.2); ng.addColorStop(0, '#f0d6ff'); ng.addColorStop(0.45, '#a976cf'); ng.addColorStop(1, '#5a3580'); c.fillStyle = ng; c.fill(); c.strokeStyle = '#ecd2ff'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#4c2b6b'; c.beginPath(); c.arc(n.x + 3, n.y + 3, n.rx * 0.34, 0, TAU); c.fill();
  }
  function plantEdges(c, g) {
    const wall = g.wall, m = g.membrane;
    box(c, m, 28); c.strokeStyle = 'rgba(10,60,70,0.55)'; c.lineWidth = 7; c.stroke(); box(c, m, 28); c.strokeStyle = COL.teal; c.lineWidth = 4; c.stroke();
    box(c, wall, 32); c.strokeStyle = '#5d8448'; c.lineWidth = 15; c.stroke(); box(c, wall, 32); c.strokeStyle = '#a9cb86'; c.lineWidth = 10; c.stroke(); box(c, wall, 32); c.strokeStyle = 'rgba(244,255,220,0.65)'; c.lineWidth = 2.5; c.stroke();
  }
  /* 水分子穿過膜：dir 1＝進、-1＝出；哪個方向多，由模型的進出速率決定 */
  function stepWater(s, dt, rates) {
    const w = s.art || (s.art = { t: 0, seed: 1, list: [], flow: [0.8, 0.8] }); w.t += dt; w.flow[0] += (rates.inward - w.flow[0]) * Math.min(1, dt * 3); w.flow[1] += (rates.outward - w.flow[1]) * Math.min(1, dt * 3);
    const total = rates.inward + rates.outward, rnd = () => hash(w.seed++ * 1.37 + 0.5), spawn = o => { o.dir = rnd() < rates.inward / total ? 1 : -1; o.side = Math.floor(rnd() * 4); o.f = 0.14 + 0.72 * rnd(); o.p = 0; o.id = w.seed; o.v = 0.85 + 0.3 * rnd(); return o; };
    while (w.list.length < 13) { const o = spawn({}); o.p = w.list.length / 13; w.list.push(o); }
    for (const o of w.list) { o.p += dt / 3 * o.v * total / 1.6; if (o.p >= 1) spawn(o); }
  }
  const depth = o => { const q = o.dir > 0 ? o.p : 1 - o.p; return q; };       /* 0＝外面、1＝裡面 */
  const LY = [198, 268];
  function crossers(c, s, at) { for (const o of s.art.list) { const p = at(o, depth(o)), a = Math.min(1, o.p * 6, (1 - o.p) * 6); A.water(c, p.x + 4 * wob(o.id, s.art.t * 1.4), p.y + 4 * wob(o.id + 9, s.art.t * 1.4), 10.5, 2.4 * wob(o.id + 17, s.art.t * 0.7), a); } }
  const TXT = [[30, 34, 336, 140], [30, 170, 112, 130], [30, 302, 330, 66], [30, 400, 250, 110]];
  const inTxt = (x, y) => TXT.some(r => x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]);
  /* 外液：橘點密度與細胞內相同（等濃度）或兩倍（較濃）；away(x,y)＝離細胞多遠 */
  function outside(c, s, dens, away, t) {
    const n = Math.round(dens * s.external * REG[2] * REG[3]);
    for (let i = 0; i < n; i++) { const x = REG[0] + 10 + ((i * 0.754878 + 0.31) % 1) * (REG[2] - 20), y = REG[1] + 10 + ((i * 0.569840 + 0.17) % 1) * (REG[3] - 20); if (inTxt(x, y)) continue; const a = clamp((away(x, y) - 7) / 7, 0, 1); if (a > 0) A.ball(c, x + 4 * wob(i + 2000, t), y + 4 * wob(i + 2300, t), 5.2, 'solute', a); }
    for (let i = 0; i < 26; i++) { const x = REG[0] + 20 + ((i * 0.569840 + 0.2) % 1) * (REG[2] - 40), y = REG[1] + 20 + ((i * 0.754878 + 0.4) % 1) * (REG[3] - 40); if (inTxt(x, y)) continue; const a = clamp((away(x, y) - 20) / 10, 0, 1); if (a > 0) A.water(c, x + 9 * wob(i + 2500, t), y + 9 * wob(i + 2600, t), 9, 2.4 * wob(i + 2700, t * 0.5), a * 0.8); }
  }
  function liquid(c) { A.bg(c, 900, 540, '#143730', '#0b1d18'); c.save(); A.rr(c, REG[0], REG[1], REG[2], REG[3], 24); const g = c.createLinearGradient(0, 24, 0, 516); g.addColorStop(0, '#2a7380'); g.addColorStop(1, '#16414f'); c.fillStyle = g; c.fill(); c.strokeStyle = '#7fc4cc'; c.lineWidth = 2; c.stroke(); c.clip(); c.fillStyle = 'rgba(210,245,250,0.07)'; for (const x of [90, 330, 700]) { c.beginPath(); c.moveTo(x, 20); c.lineTo(x + 90, 20); c.lineTo(x - 30, 520); c.lineTo(x - 180, 520); c.closePath(); c.fill(); } c.restore(); }
  function flow(c, s, x1, x2) {
    const f = s.art.flow, w = r => clamp(9 + (r - 0.8) * 24, 9, 24);
    A.arrow(c, x1, LY[0], x2, LY[0], w(f[0]), 'rgba(85,233,255,0.62)'); A.arrow(c, x2, LY[1], x1, LY[1], w(f[1]), 'rgba(85,233,255,0.62)');
  }
  function flowText(c, s) {
    const f = s.art.flow, d = f[0] - f[1]; A.text(c, tr('水進入', 'In'), 44, LY[0], COL.white, 26, 'left'); A.text(c, tr('水離開', 'Out'), 44, LY[1], COL.white, 26, 'left');
    A.pill(c, d > 0.02 ? tr('進的比較多', 'More goes in') : d < -0.02 ? tr('出的比較多', 'More goes out') : s.insideSolute && s.external === 0 && !('lysed' in s) ? tr('壁撐住了，進出差不多', 'Wall holds: balanced') : tr('進出差不多', 'In and out balance'), 44, 334, COL.teal, 26, 'left');
  }
  const extName = s => (s.external === 0 ? tr('外液：清水', 'Outside: pure water') : s.external === 1 ? tr('外液：和細胞內一樣濃', 'Outside: same concentration') : tr('外液：比細胞內濃', 'Outside: more concentrated'));
  function plant(c, s) {
    if (!s.art) stepWater(s, 0, M().osmoticRates(s)); const t = s.art.t, g = M().plantGeometry(s), wall = g.wall, m = g.membrane, n = g.nucleus; liquid(c);
    const ow = (x, y) => Math.max(wall.x - x, x - wall.x - wall.w, wall.y - y, y - wall.y - wall.h), D0 = 16 / 86000;
    outside(c, s, D0, ow, t); A.shadow(c, 590, 462, 210, 0.1);
    plantBody(c, g, t, () => {       /* 膜縮離細胞壁後，空隙裡是外液 */
      if (g.shrink <= 0.02) return; c.save(); A.rr(c, wall.x + 7, wall.y + 7, wall.w - 14, wall.h - 14, 26); c.clip(); c.fillStyle = '#1d5462'; c.fillRect(wall.x, wall.y, wall.w, wall.h);
      const k = Math.round(D0 * s.external * wall.w * wall.h); for (let i = 0; i < k; i++) A.ball(c, wall.x + 14 + ((i * 0.754878 + 0.44) % 1) * (wall.w - 28) + 3 * wob(i + 3000, t), wall.y + 14 + ((i * 0.569840 + 0.6) % 1) * (wall.h - 28) + 3 * wob(i + 3100, t), 5.2, 'solute'); c.restore();
    });
    /* 起始輪廓（虛線）：外＝細胞壁、內＝液胞 */
    c.save(); c.setLineDash([8, 7]); c.strokeStyle = 'rgba(255,250,232,0.85)'; c.lineWidth = 2.5; trace(c, M().plantGeometry({ volume: 1 }).vacuole.outline); c.stroke(); c.restore();
    plantOrganelles(c, g, t);
    let k = 0; for (let i = 0; k < 16 && i < 60; i++) { const u = 0.09 + 0.82 * ((i * 0.754878 + 0.2) % 1), v = 0.09 + 0.82 * ((i * 0.569840 + 0.1) % 1); if (u < 0.3 && v > 0.55 && v < 0.85) continue; k++; const p = mapIn(g, u + 0.01 * wob(i + 3300, t), v + 0.01 * wob(i + 3400, t)); A.ball(c, p.x, p.y, 5.2, 'solute'); }
    for (let i = 0; i < 15; i++) { const u = 0.1 + 0.8 * ((i * 0.569840 + 0.5) % 1), v = 0.1 + 0.8 * ((i * 0.754878 + 0.13) % 1); if (u < 0.32 && v > 0.52 && v < 0.88) continue; const p = mapIn(g, u + 0.025 * wob(i + 3500, t), v + 0.025 * wob(i + 3600, t)); A.water(c, p.x, p.y, 9, 2.4 * wob(i + 3700, t * 0.5), 0.8); }
    plantEdges(c, g); c.save(); c.setLineDash([8, 7]); c.strokeStyle = 'rgba(255,250,232,0.8)'; c.lineWidth = 2; A.rr(c, 410, 90, 350, 350, 28); c.stroke(); c.restore();
    flow(c, s, 142, m.x + m.w * 0.2);
    crossers(c, s, (o, q) => {
      if (o.side === 0) return { x: lerp(170, m.x + m.w * 0.26, q), y: LY[o.dir > 0 ? 0 : 1] + 10 * (o.f - 0.5) };
      const out = (o.side === 1 ? 88 : 54) + (g.shrink > 0 ? 24 : 0), d = lerp(-out, 76, q) / m.w; return o.side === 1 ? mapIn(g, 1 - d, o.f) : o.side === 2 ? mapIn(g, o.f, d) : mapIn(g, 0.3 + 0.6 * o.f, 1 - d);
    });
    A.text(c, extName(s), 44, 58, COL.yellow, 27, 'left', 350);
    const mp = mapIn(g, 0, 0.14); A.leader(c, tr('細胞壁', 'Cell wall'), 44, 106, wall.x + 3, wall.y + 40, '#cfe8ae'); A.leader(c, tr('細胞膜', 'Membrane'), 44, 150, mp.x, mp.y, COL.teal);
    A.leader(c, tr('細胞核', 'Nucleus'), 44, 424, n.x - 6, n.y + 6, '#e6c8ff'); const cp = mapIn(g, 0.14, 1 - 0.022); A.leader(c, tr('葉綠體', 'Chloroplast'), 44, 476, cp.x - 2, cp.y, '#bfe88a'); const vp = mapIn(g, 0.62, 0.5); A.text(c, tr('液胞', 'Vacuole'), vp.x, vp.y, COL.white, 30);
    flowText(c, s);
  }

  /* 紅血球：膜的輪廓、半徑與破膜時間都來自模型 */
  function rbcPath(c, g, k) { c.beginPath(); for (let i = 0; i <= 200; i++) { const a = i / 200 * TAU, w = Math.cos(a * 14), rr = g.r * k * (1 + 0.1 * g.crenation * (w > 0 ? Math.pow(w, 0.7) : w)); c.lineTo(g.x + Math.cos(a) * rr, g.y + Math.sin(a) * rr); } c.closePath(); }
  function side(c, g, x, y, lysed) {
    const L = 42 * g.r / 122, half = r => { const s = Math.sqrt(Math.max(0, 1 - r * r)); return L * s * lerp(0.5 * (0.207 + 2.003 * r * r - 1.123 * r ** 4) * 1.15, 1, ease(g.swell)); }, bump = a => 1 + 0.13 * g.crenation * Math.cos(a * 22);
    c.beginPath(); for (let i = -40; i <= 40; i++) c.lineTo(x + i / 40 * L, y - half(i / 40) * bump(i / 40 * 1.4)); for (let i = 40; i >= -40; i--) c.lineTo(x + i / 40 * L, y + half(i / 40) * bump(i / 40 * 1.4)); c.closePath();
    const f = c.createLinearGradient(0, y - 40, 0, y + 40); f.addColorStop(0, '#f59a9a'); f.addColorStop(0.5, '#cf3f4c'); f.addColorStop(1, '#7d1f2d'); c.fillStyle = f; if (!lysed) c.fill(); c.strokeStyle = '#ffc4c8'; c.lineWidth = 2.5; if (lysed) c.setLineDash([7, 6]); c.stroke(); c.setLineDash([]);
  }
  function redcell(c, s) {
    if (!s.art) stepWater(s, 0, M().redCellRates(s)); const t = s.art.t, g = M().redCellGeometry(s), { x, y, r } = g; liquid(c);
    const D0 = 11 / 46700, aw = s.lysed ? () => 99 : (a, b) => Math.hypot(a - x, b - y) - r * (1 + 0.1 * g.crenation); outside(c, s, D0, aw, t);
    if (!s.lysed) {
      A.shadow(c, x + 16, y + r * 0.95, r * 1.05, 0.25);
      rbcPath(c, g, 1); const b = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x, y, r * 1.06); b.addColorStop(0, '#ffb3ac'); b.addColorStop(0.35, '#e25560'); b.addColorStop(0.78, '#b92f3f'); b.addColorStop(1, '#6d1828'); c.fillStyle = b; c.fill();
      c.save(); rbcPath(c, g, 1); c.clip(); const fl = 1 - ease(g.swell);          /* 中央凹陷：吸水後慢慢消失 */
      if (fl > 0) { c.globalAlpha = fl; const d = c.createRadialGradient(x, y, r * 0.05, x, y, r * 0.62); d.addColorStop(0, 'rgba(255,196,186,0.85)'); d.addColorStop(0.5, 'rgba(238,128,128,0.6)'); d.addColorStop(0.85, 'rgba(150,26,44,0.35)'); d.addColorStop(1, 'rgba(150,26,44,0)'); c.fillStyle = d; c.beginPath(); c.arc(x, y, r * 0.62, 0, TAU); c.fill();
        const h = c.createLinearGradient(x - r * 0.4, y - r * 0.4, x + r * 0.4, y + r * 0.4); h.addColorStop(0, 'rgba(96,10,26,0.6)'); h.addColorStop(0.5, 'rgba(96,10,26,0)'); h.addColorStop(1, 'rgba(255,225,215,0.5)'); c.fillStyle = h; c.beginPath(); c.arc(x, y, r * 0.5, 0, TAU); c.fill(); }
      c.globalAlpha = 1; if (g.crenation > 0.02) for (let i = 0; i < 26; i++) { const a = i * 2.39996, q = r * 0.92 * Math.sqrt((i + 0.5) / 26), bx = x + Math.cos(a) * q, by = y + Math.sin(a) * q, br = r * 0.13 * (0.5 + 0.5 * g.crenation), h = c.createRadialGradient(bx - br * 0.4, by - br * 0.4, 1, bx, by, br); h.addColorStop(0, 'rgba(255,190,182,' + 0.85 * g.crenation + ')'); h.addColorStop(0.6, 'rgba(206,64,76,' + 0.5 * g.crenation + ')'); h.addColorStop(1, 'rgba(96,14,30,0)'); c.fillStyle = h; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); }
      c.restore();
      for (let i = 0; i < 11; i++) { const a = i * 2.39996 + 0.5, q = r * 0.8 * Math.sqrt((i + 0.5) / 11); A.ball(c, x + Math.cos(a) * q + 4 * wob(i + 4000, t), y + Math.sin(a) * q + 4 * wob(i + 4100, t), 5.2, 'solute'); }
      for (let i = 0; i < 7; i++) { const a = i * 2.39996 + 2, q = r * 0.7 * Math.sqrt((i + 0.5) / 7); A.water(c, x + Math.cos(a) * q + 8 * wob(i + 4200, t), y + Math.sin(a) * q + 8 * wob(i + 4300, t), 9, 2.4 * wob(i + 4400, t * 0.5), 0.85); }
      rbcPath(c, g, 1); c.strokeStyle = 'rgba(90,12,28,0.6)'; c.lineWidth = 7; c.stroke(); rbcPath(c, g, 1); c.strokeStyle = '#ffb9bf'; c.lineWidth = 3.5; c.stroke();
    } else {
      /* 溶血：膜留下殘影與裂口，血紅素向四周散開 */
      const e = s.release, old = s.elapsed - s.lysisAt; c.save(); A.rr(c, REG[0], REG[1], REG[2], REG[3], 24); c.clip();
      const hz = c.createRadialGradient(x, y, 10, x, y, r + 170 * e); hz.addColorStop(0, 'rgba(214,62,80,' + lerp(0.85, 0.34, e) + ')'); hz.addColorStop(0.6, 'rgba(214,62,80,' + lerp(0.7, 0.2, e) + ')'); hz.addColorStop(1, 'rgba(214,62,80,0)'); c.fillStyle = hz; c.fillRect(REG[0], REG[1], REG[2], REG[3]);
      for (let i = 0; i < 90; i++) { const a = i * 2.39996, q = (r * 0.92 + 130 * e * (0.4 + 0.9 * hash(i + 5)) + Math.min(60, old * 4) * hash(i + 8)) * Math.sqrt((i + 0.5) / 90); A.ball(c, x + Math.cos(a) * q + 9 * wob(i + 4500, t), y + Math.sin(a) * q * 0.94 + 9 * wob(i + 4600, t), 4.6, 'hb', 0.95); }
      c.restore(); for (let i = 0; i < 11; i++) { const a = i * 2.39996 + 0.5, q = (r * 0.8 + 70 * e) * Math.sqrt((i + 0.5) / 11); A.ball(c, x + Math.cos(a) * q + 6 * wob(i + 4000, t), y + Math.sin(a) * q + 6 * wob(i + 4100, t), 5.2, 'solute'); }
      for (let i = 0; i < 14; i++) { const a = i * 2.39996, q = 190 * Math.sqrt((i + 0.5) / 14); A.water(c, x + Math.cos(a) * q + 16 * wob(i + 4700, t), y + Math.sin(a) * q * 0.95 + 16 * wob(i + 4800, t), 9.5, 2.4 * wob(i + 4900, t * 0.5)); }
      const gap = 0.16 + 0.3 * e; c.beginPath(); for (let i = 0; i <= 120; i++) { const a = -0.5 + gap + (TAU - 2 * gap) * i / 120, rr = r * (1 - 0.07 * e) + 3.5 * Math.sin(a * 5 + t * 0.7) * e; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(90,12,28,0.5)'; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#ffc2c7'; c.lineWidth = 4; c.stroke();
    }
    c.save(); c.setLineDash([8, 7]); c.strokeStyle = 'rgba(255,250,232,0.85)'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 122, 0, TAU); c.stroke(); c.restore();
    if (!s.lysed) { flow(c, s, 142, x - r * 0.52); crossers(c, s, (o, q) => { if (o.side === 0) return { x: lerp(170, x - r * 0.46, q), y: LY[o.dir > 0 ? 0 : 1] + 10 * (o.f - 0.5) }; const a = -2.1 + 4.2 * (o.side - 1 + (o.f - 0.14) / 0.72) / 3, d = r + lerp(92, -r * 0.55, q); return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }; }); flowText(c, s); }
    A.text(c, extName(s), 44, 58, COL.yellow, 27, 'left', 350); const la = -2.5;
    A.leader(c, s.lysed ? tr('破掉的細胞膜', 'Ruptured membrane') : tr('細胞膜（沒有細胞壁）', 'Membrane (no wall)'), 44, 110, x + Math.cos(la) * r, y + Math.sin(la) * r, '#ffc2c7');
    if (s.lysed) { A.pill(c, tr('溶血：血紅素散出來', 'Hemoglobin escapes'), 44, 190, COL.red, 26, 'left'); }
    A.text(c, tr('從側面看', 'Side view'), 44, 456, COL.white, 26, 'left'); side(c, g, 236, 456, s.lysed);
  }

  Object.assign(A, { glucoseLane, chain, membrane, diffusion, BOX, FALL, plant, plantBody, plantOrganelles, plantEdges, redcell, stepWater });
})(window);
