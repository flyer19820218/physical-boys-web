/* ht3d_flow_1224_v1.js — 紅血球沿著整條血路連續流動（老師 2026-12-24：「所有的動畫都優化」「微血管只能讓一個紅血球通過」）。
 * 舊版每一段血管各自循環，血球到接點就消失、下一段再冒出來。這裡先把首尾相接的區段串成長路線（動脈→小動脈→微血管→小靜脈→靜脈），
 * 同一顆血球從頭走到尾：愈細愈慢，進微血管排成一列、幾乎塞滿管腔，出來再散開；顏色沿路由鮮紅變暗紅（肺相反）。
 * 位置完全由時間決定（同一時刻永遠同一個畫面），暫停、跳步、有聲講解都不受影響。 */
const TAU = Math.PI * 2, cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, ss = (a, b, x) => sm((x - a) / (b - a)), fr = (x) => x - Math.floor(x);
const MEAN = { pulse: 0.8, pulseSoft: 0.875 }, AMP = { pulse: 1.4 / 0.8, pulseSoft: 0.5 / 0.875 };
/* 心搏造成的「忽快忽慢」：平均為 0 的週期函數（秒） */
function osc(t, T) { const n = Math.floor(t / T), a = t - n * T, p = a < T / 2 ? a / 2 - (T / (8 * Math.PI)) * Math.sin((4 * Math.PI * a) / T) : T / 4; return n * (T / 4) + p - t / 4; }
/* 血球直徑：微血管裡約佔管腔九成（只容一顆）；愈粗的血管血球相對愈小 */
export const cellDia = (R, sf) => { const wide = Math.min(0.0036, R * (1.2 - 0.62 * ss(0.0003, 0.003, R))); return wide + (1.62 * R - wide) * sf; };
export function smoothArr(a, w) { const n = a.length, c = new Float64Array(n + 1); for (let i = 0; i < n; i++) c[i + 1] = c[i] + a[i]; const o = new Float32Array(n); for (let i = 0; i < n; i++) { const l = Math.max(0, i - w), r = Math.min(n, i + w + 1); o[i] = (c[r] - c[l]) / (r - l); } return o; }

export function buildFlow(ids, paths, FL, key, o2Of, budget, rngOf) {
  const segs = ids.filter((id) => paths.has(id)).map((id, k) => ({ id, k, p: paths.get(id), F: FL[key(id)] || { type: 'steady', v: 0.02, density: 300 } }));
  const E = (s, end) => { const p = s.p, i = end ? p.n - 1 : 0; return { x: p.P[i * 3], y: p.P[i * 3 + 1], z: p.P[i * 3 + 2], tx: p.T[i * 3], ty: p.T[i * 3 + 1], tz: p.T[i * 3 + 2], r: p.R[i] }; };
  segs.forEach((s) => { s.a = E(s, 0); s.b = E(s, 1); });
  /* 起點的空間格，找接續區段 */
  const H = 0.004, grid = new Map(), gk = (x, y, z) => Math.floor(x / H) + ',' + Math.floor(y / H) + ',' + Math.floor(z / H);
  segs.forEach((s) => { const k = gk(s.a.x, s.a.y, s.a.z); (grid.get(k) || grid.set(k, []).get(k)).push(s); });
  const cand = [];
  for (const s of segs) { const e = s.b, X = Math.floor(e.x / H), Y = Math.floor(e.y / H), Z = Math.floor(e.z / H);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) for (const q of grid.get((X + i) + ',' + (Y + j) + ',' + (Z + k)) || []) {
      if (q === s) continue; const d = Math.hypot(q.a.x - e.x, q.a.y - e.y, q.a.z - e.z); if (d > Math.max(1.2e-4, 0.6 * Math.min(e.r, q.a.r))) continue;
      const dot = e.tx * q.a.tx + e.ty * q.a.ty + e.tz * q.a.tz; if (dot < -0.2) continue; cand.push([dot + 0.8 * Math.min(e.r, q.a.r) / Math.max(e.r, q.a.r), s, q]); } }
  cand.sort((a, b) => b[0] - a[0]); for (const [, s, q] of cand) if (!s.next && !q.prev) { s.next = q; q.prev = s; }
  const seen = new Set(), chains = [];
  for (const s0 of segs) { if (seen.has(s0)) continue; let h = s0; const loop = new Set([h]); while (h.prev && !loop.has(h.prev)) { h = h.prev; loop.add(h); } const L = []; let c = h; while (c && !seen.has(c)) { seen.add(c); L.push(c); c = c.next; } chains.push(L); }
  const out = [];
  for (const L of chains) {
    let n = 0; L.forEach((s, i) => (n += s.p.n - (i ? 1 : 0)));
    const C = { L, n, P: new Float32Array(n * 3), T: new Float32Array(n * 3), N: new Float32Array(n * 3), B: new Float32Array(n * 3), R: new Float32Array(n), O: new Float32Array(n), seg: new Uint16Array(n), sf: new Float32Array(n) }, v = new Float32Array(n), amp = new Float32Array(n); let o = 0, dl = 0;
    L.forEach((s, i) => { const p = s.p, F = s.F, a = i ? 1 : 0; for (let k = a; k < p.n; k++, o++) { for (let q = 0; q < 3; q++) C.P[o * 3 + q] = p.P[k * 3 + q]; C.R[o] = p.R[k]; C.O[o] = o2Of(p.meta, k / (p.n - 1)); C.seg[o] = s.k; C.sf[o] = F.singleFile ? 1 : 0; v[o] = F.v * (MEAN[F.type] || 1); amp[o] = AMP[F.type] || 0; } dl += p.len; });
    C.len = dl; const ds = dl / Math.max(1, n - 1), w = Math.max(1, Math.round(Math.min(0.004, dl * 0.08) / ds));
    C.v = smoothArr(smoothArr(v, w), w); C.amp = smoothArr(smoothArr(amp, w), w); C.sf = smoothArr(C.sf, w); C.O = smoothArr(C.O, w);
    /* 標架（跨區段連續） */
    let nx = 0, ny = 1, nz = 0;
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3; let x = C.P[b] - C.P[a], y = C.P[b + 1] - C.P[a + 1], z = C.P[b + 2] - C.P[a + 2], l = Math.hypot(x, y, z); if (l < 1e-12 && i) { x = C.T[i * 3 - 3]; y = C.T[i * 3 - 2]; z = C.T[i * 3 - 1]; l = 1; } l = l || 1; x /= l; y /= l; z /= l;
      if (!i && Math.abs(y) > 0.9) { nx = 1; ny = 0; } const d = nx * x + ny * y + nz * z; nx -= d * x; ny -= d * y; nz -= d * z; l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      C.T.set([x, y, z], i * 3); C.N.set([nx, ny, nz], i * 3); C.B.set([y * nz - z * ny, z * nx - x * nz, x * ny - y * nx], i * 3); }
    /* 旅行時間表：τ（秒）→ 位置 */
    const cum = new Float64Array(n); for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + ds / Math.max(1e-4, 0.5 * (C.v[i] + C.v[i - 1])); C.tau = cum[n - 1] || 1; C.cum = cum;
    const K = Math.min(20000, Math.max(64, n * 2)); C.inv = new Float32Array(K + 1); for (let k = 0, i = 0; k <= K; k++) { const t = (k / K) * C.tau; while (i < n - 2 && cum[i + 1] < t) i++; C.inv[k] = i + cl((t - cum[i]) / (cum[i + 1] - cum[i] || 1)); } C.K = K;
    /* 兩群血球：thru＝從頭走到尾（含微血管單列）；fill＝只在較粗的血管裡，進微血管前淡出 */
    let i0 = -1, spMax = 0; C.runs = [];
    for (let i = 0; i <= n; i++) { const big = i < n && C.sf[i] < 0.35; if (big && i0 < 0) i0 = i; if (!big && i0 >= 0) { if (i - i0 > 6) C.runs.push([i0, i - 1]); i0 = -1; } }
    for (const s of L) if (s.F.singleFile) spMax = Math.max(spMax, Math.max(1.28 * cellDia(s.p.rMean, 1), Math.min(s.F.spacing || 0, 2.2 * cellDia(s.p.rMean, 1))) / (s.F.v || 0.004));
    C.nThru = spMax ? Math.max(1, Math.floor(C.tau / spMax)) : 0;
    C.nFill = C.runs.map(([a, b]) => { let q = 0; for (const s of L) if (!s.F.singleFile) q = Math.max(q, 0); const F = L.find((s) => s.k === C.seg[(a + b) >> 1]).F, len = (b - a) * ds, R = C.R[(a + b) >> 1]; return Math.max(3, Math.round(len * (F.density || 300) * (R > 0.004 ? 2.6 : 1.7))); });
    C.start = !L[0].prev; out.push(C);
  }
  const wantT = out.reduce((a, c) => a + c.nThru, 0), wantF = out.reduce((a, c) => a + c.nFill.reduce((x, y) => x + y, 0), 0), kF = Math.min(1, Math.max(0.12, (budget - wantT) / Math.max(1, wantF)));
  const cells = [], NM = { chain: null };
  out.forEach((C, ci) => { const rnd = rngOf(C.L[0].id); const ph0 = C.nThru > 1 || C.nFill.length ? 0 : rnd();
    for (let i = 0; i < C.nThru && cells.length < budget; i++) cells.push({ ci, run: -1, t0: (i + ph0 + rnd() * 0.10) / C.nThru, rad: Math.sqrt(rnd()) * 0.9, ang: rnd() * TAU, tum: rnd() * TAU, rate: (rnd() - 0.5) * 1.6, sc: 0.95 + rnd() * 0.08 });
    C.runs.forEach((r, ri) => { const m = Math.max(2, Math.round(C.nFill[ri] * kF)); for (let i = 0; i < m && cells.length < budget; i++) cells.push({ ci, run: ri, t0: (i + rnd() * 0.9) / m, rad: Math.sqrt(rnd()), ang: rnd() * TAU, tum: rnd() * TAU, rate: (rnd() - 0.5) * 2.6, sc: 0.84 + rnd() * 0.26 }); }); });
  return { chains: out, cells, segs };
}

/* 每一格：把所有血球寫進 InstancedMesh 的矩陣與顏色 */
export function writeFlow(FLW, M, Col, ft, T, cam, alphaOf, rich, poor) {
  const os = osc(ft, T), { chains, cells } = FLW;
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i], C = chains[c.ci]; let tau, a0 = 0, a1 = C.n - 1, span = C.tau, base = 0;
    if (c.run >= 0) { [a0, a1] = C.runs[c.run]; base = C.cum[a0]; span = Math.max(1e-3, C.cum[a1] - base); }
    const lam = c.run >= 0 ? 1.18 - 0.42 * c.rad * c.rad : 1;   // 層流：靠管壁的走得慢
    tau = fr(c.t0 + (ft * lam) / span) * span; const ib = C.inv[Math.round(cl((base + tau) / C.tau) * C.K)]; tau = Math.min(span, Math.max(0, tau + C.amp[ib | 0] * os));
    const f = Math.min(a1, Math.max(a0, C.inv[Math.round(cl((base + tau) / C.tau) * C.K)])), k = Math.min(C.n - 2, f | 0), g = f - k, k3 = k * 3, R = C.R[k] + (C.R[k + 1] - C.R[k]) * g, sf = C.sf[k];
    const D = cellDia(R, sf) * (sf > 0.5 ? 1 : c.sc), off = Math.max(0, 0.80 * R - D * 0.5) * c.rad * (1 - sf), ca = Math.cos(c.ang) * off, sa = Math.sin(c.ang) * off;
    const tx = C.T[k3], ty = C.T[k3 + 1], tz = C.T[k3 + 2], nx = C.N[k3], ny = C.N[k3 + 1], nz = C.N[k3 + 2], bx = C.B[k3], by = C.B[k3 + 1], bz = C.B[k3 + 2];
    const px = C.P[k3] + (C.P[k3 + 3] - C.P[k3]) * g + nx * ca + bx * sa, py = C.P[k3 + 1] + (C.P[k3 + 4] - C.P[k3 + 1]) * g + ny * ca + by * sa, pz = C.P[k3 + 2] + (C.P[k3 + 5] - C.P[k3 + 2]) * g + nz * ca + bz * sa;
    const e = c.run >= 0 ? Math.max(2, (a1 - a0) * 0.07) : Math.max(1, C.n * 0.012), s = D * alphaOf(C.seg[k]) * sm((f - a0) / e + 0.02) * sm((a1 - f) / e + 0.02);
    /* 方向：盤面（法線 y）。微血管裡盤面沿著管走、大致朝向鏡頭並輕輕搖擺，看得到中央凹陷；粗血管裡自由翻滾 */
    let yx, yy, yz; const w = c.tum + c.rate * ft;
    if (sf > 0.02) { let cx = cam.x - px, cy = cam.y - py, cz = cam.z - pz; const d = cx * tx + cy * ty + cz * tz; cx -= d * tx; cy -= d * ty; cz -= d * tz; const l = Math.hypot(cx, cy, cz) || 1; cx /= l; cy /= l; cz /= l; const qx = ty * cz - tz * cy, qy = tz * cx - tx * cz, qz = tx * cy - ty * cx, h = 0.62 * Math.sin(w) + 0.25, ch = Math.cos(h), sh = Math.sin(h), tl = 0.22 * Math.sin(w * 1.3 + 1); yx = cx * ch + qx * sh + tx * tl; yy = cy * ch + qy * sh + ty * tl; yz = cz * ch + qz * sh + tz * tl; }
    else { const cw = Math.cos(w), sw = Math.sin(w), t2 = 0.8 * Math.sin(w * 0.61 + c.ang); yx = nx * cw + bx * sw + tx * t2; yy = ny * cw + by * sw + ty * t2; yz = nz * cw + bz * sw + tz * t2; }
    let l = 1 / (Math.hypot(yx, yy, yz) || 1); yx *= l; yy *= l; yz *= l; let d = tx * yx + ty * yy + tz * yz, xx = tx - d * yx, xy = ty - d * yy, xz = tz - d * yz; l = Math.hypot(xx, xy, xz); if (l < 1e-3) { xx = nx; xy = ny; xz = nz; l = 1; } xx /= l; xy /= l; xz /= l;
    const zx = xy * yz - xz * yy, zy = xz * yx - xx * yz, zz = xx * yy - xy * yx, o = i * 16, sq = 1 + 0.10 * sf;   // 擠過微血管時順著流向微微拉長
    M[o] = xx * s * sq; M[o + 1] = xy * s * sq; M[o + 2] = xz * s * sq; M[o + 3] = 0; M[o + 4] = yx * s; M[o + 5] = yy * s; M[o + 6] = yz * s; M[o + 7] = 0; M[o + 8] = zx * s; M[o + 9] = zy * s; M[o + 10] = zz * s; M[o + 11] = 0; M[o + 12] = px; M[o + 13] = py; M[o + 14] = pz; M[o + 15] = 1;
    const O = C.O[k], q = i * 3; Col[q] = poor.r + (rich.r - poor.r) * O; Col[q + 1] = poor.g + (rich.g - poor.g) * O; Col[q + 2] = poor.b + (rich.b - poor.b) * O;
  }
  return cells.length;
}
