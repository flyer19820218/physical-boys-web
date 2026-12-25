/* hs_chem_17 Animation: H₂ + I₂ ⇌ 2HI 動態平衡 (cvs-eq, 960 × 540)
   本檔前半是 hs_chem_17 各動畫共用的 window.X17（粒子排程與小圖元件），所以要最先載入。 */

/* ── X17：共用元件 ──
   bake(o)：載入後第一次用到時，把整段粒子軌跡「預先算好」存成表；draw 只查表，同樣的 t 一定是同樣畫面。
     o.dur 秒、o.SP 物種 {名:{el:[原子], off:[[dx,dy]…], r 碰撞半徑, m:[狀態值]}}、o.units [[物種,x,y]…]
     o.box(t)→[x0,y0,x1,y1]、o.speed(t)→px/s、o.script(t, api) 每格呼叫一次，決定何時反應
     api.react({from:[…], to:[…], turn, at:[[沿軸,垂直]…]}, {prefer 原子編號, near:[x,y]})、api.count(sp)、api.free(sp)
     api.add(sp,x,y,opt)、api.send(unit,x,y,秒,{fix|remove|to|early 一離開就變色})、api.release(unit)
   回傳 at(t) → [{el,x,y,m,a,sp,id}…] */
window.X17 = (() => {
  'use strict';
  const {w, d, y: yel, clamp, lerp, rgba, fitText, line, vec, box} = window.C01;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const seg = (u, a, b) => ease((u - a) / (b - a));
  const FPS = 30;

  function bake(o) {
    const SP = o.SP, names = Object.keys(SP), atoms = [], units = [], procs = [], frames = [];
    let hi = o.seed || 1;
    const rnd = () => W5.hash(hi++ * 1.37 + 0.11);
    const place = u => SP[u.sp].off.forEach((q, i) => {
      const A = atoms[u.ids[i]], C = Math.cos(u.ang), S = Math.sin(u.ang);
      A.x = u.x + q[0] * C - q[1] * S; A.y = u.y + q[0] * S + q[1] * C;
      A.m = (SP[u.sp].m || [])[i] || 0; A.sp = names.indexOf(u.sp);
    });
    const mk = (sp, x, z, ids, q = {}) => {
      const a = rnd() * 6.283, u = {sp, x, y: z, ids, vx: q.vx == null ? Math.cos(a) : q.vx, vy: q.vy == null ? Math.sin(a) : q.vy,
        ang: q.ang == null ? rnd() * 6.283 : q.ang, om: (rnd() - 0.5) * (o.spin == null ? 2.4 : o.spin), age: q.age || 0, busy: false, fix: !!q.fix, wob: rnd() * 6.283, home: q.home};
      units.push(u); return u;
    };
    const add = (sp, x, z, q = {}) => {
      const ids = SP[sp].el.map(el => atoms.push({el, x, y: z, m: 0, a: q.a == null ? 1 : q.a, fade: q.a == null ? 0 : 2.5, sp: 0}) - 1);
      const u = mk(sp, x, z, ids, q); place(u); return u;
    };
    (o.units || []).forEach(q => add(q[0], q[1], q[2], Object.assign({age: 9}, q[3])));

    let t = 0, B = o.box(0);
    const free = sp => units.filter(u => u.sp === sp && !u.busy && !u.fix);
    const count = sp => units.filter(u => u.sp === sp && !u.busy).length +
      procs.reduce((n, p) => n + p.to.filter(q => q === sp).length, 0);
    const drop = u => units.splice(units.indexOf(u), 1);
    const start = (us, to, X, Z, Ta, q = {}) => {
      us.forEach(u => { u.busy = true; });
      procs.push({us, to, X, Z, t0: t, Ta, Tm: q.Tm || 0.5, q, from: us.map(u => ({x: u.x, y: u.y, vx: u.vx, vy: u.vy, ang: u.ang}))});
    };
    const api = {
      units, atoms, free, count, add, rnd,
      react(rule, q = {}) {
        const need = rule.from, ok = u => u.age > 0.5 && !u.busy && (!u.fix || rule.fixed);
        const has = u => q.prefer != null && u.ids.includes(q.prefer);
        let best = null, bd = 1e9;
        const A = units.filter(u => u.sp === need[0] && ok(u)), Q = need[1] ? units.filter(u => u.sp === need[1] && ok(u)) : [null];
        A.forEach(a => Q.forEach(b => {
          if (a === b) return;
          let D = b ? Math.hypot(a.x - b.x, a.y - b.y) : a.y * 0 + rnd() * 50;
          if (q.near) D += Math.hypot(a.x - q.near[0], a.y - q.near[1]);
          if (has(a) || (b && has(b))) D -= 2000;
          if (q.avoid != null && (a.ids.includes(q.avoid) || (b && b.ids.includes(q.avoid)))) D += 5000;
          if (D < bd) { bd = D; best = [a, b]; }
        }));
        if (!best) return false;
        const us = best.filter(Boolean), a = us[0], b = us[1];
        for (let k = 2; k < need.length; k++) {          /* 三個以上的反應物：再找離碰撞點最近的 */
          const L = units.filter(u => u.sp === need[k] && ok(u) && !us.includes(u)).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y));
          if (!L.length) return false; us.push(L[0]);
        }
        const D = b ? Math.hypot(a.x - b.x, a.y - b.y) : 0, V = o.speed(t);
        const R = Math.max(...us.map(u => SP[u.sp].r)) + 8;
        const X = clamp(b ? (a.x + b.x) / 2 : a.x, B[0] + R * 1.6, B[2] - R * 1.6), Z = clamp(b ? (a.y + b.y) / 2 : a.y, B[1] + R * 1.6, B[3] - R * 1.6);
        start(us, rule.to, X, Z, b ? clamp(D / (V * 2.2), us.length > 2 ? 0.9 : 0.45, us.length > 2 ? 1.7 : 1.3) : 0.25, {turn: rule.turn, Tm: rule.Tm, at: rule.at});
        return true;
      },
      send(u, x, z, T, q = {}) { start([u], q.to ? [q.to] : [u.sp], x, z, T, Object.assign({Tm: 0.25, send: true}, q)); },
      release(u, vx, vy) { u.fix = false; u.vx = vx; u.vy = vy; u.age = 0; }
    };

    const dt = 1 / FPS, N = Math.ceil(o.dur * FPS) + 2;
    for (let f = 0; f < N; f++) {
      t = f * dt;
      const nb = o.box(t), V = o.speed(t);
      if (nb.some((v, i) => Math.abs(v - B[i]) > 1e-6)) {
        const mx = x => nb[0] + (x - B[0]) * (nb[2] - nb[0]) / (B[2] - B[0]), mz = z => nb[1] + (z - B[1]) * (nb[3] - nb[1]) / (B[3] - B[1]);
        units.forEach(u => { if (!u.fix) { u.x = mx(u.x); u.y = mz(u.y); } });
        procs.forEach(p => { if (p.q.send) return; p.X = mx(p.X); p.Z = mz(p.Z); p.from.forEach(q => { q.x = mx(q.x); q.y = mz(q.y); }); if (p.a0) p.a0.forEach(L => L.forEach(q => { q[0] = mx(q[0]); q[1] = mz(q[1]); })); });
        B = nb;
      }
      if (o.script && f) o.script(t, api);

      const fr = units.filter(u => !u.busy && !u.fix);
      fr.forEach((u, i) => {
        const S = V * (SP[u.sp].v || 1);
        let ax = 0, ay = 0;
        units.forEach(q => {
          if (q === u) return;
          const dx = u.x - q.x, dy = u.y - q.y, D = Math.hypot(dx, dy) || 1, R = SP[u.sp].r + SP[q.sp].r + 5;
          if (D < R) { const k = (R - D) / R * 26; ax += dx / D * k; ay += dy / D * k; }
        });
        if (o.force) { const F = o.force(u, t); ax += F[0]; ay += F[1]; }
        const wob = Math.sin(t * 1.3 + u.wob) * (o.wander || 0) * dt;
        let vx = u.vx * Math.cos(wob) - u.vy * Math.sin(wob), vy = u.vx * Math.sin(wob) + u.vy * Math.cos(wob);
        vx += ax * dt; vy += ay * dt;
        const n = Math.hypot(vx, vy) || 1, tgt = n > 1 ? Math.max(1, n - 2.2 * dt * n) : Math.min(1, n + 1.5 * dt);
        u.vx = vx / n * Math.min(tgt, 2.2); u.vy = vy / n * Math.min(tgt, 2.2);
        u.x += u.vx * S * dt; u.y += u.vy * S * dt; u.ang += u.om * dt * (V / 60); u.age += dt;
        const r = SP[u.sp].r;
        if (u.x < B[0] + r) { u.x += Math.min(B[0] + r - u.x, 4); u.vx = Math.abs(u.vx); }
        if (u.x > B[2] - r) { u.x -= Math.min(u.x - B[2] + r, 4); u.vx = -Math.abs(u.vx); }
        if (u.y < B[1] + r) { u.y += Math.min(B[1] + r - u.y, 4); u.vy = Math.abs(u.vy); }
        if (u.y > B[3] - r) { u.y -= Math.min(u.y - B[3] + r, 4); u.vy = -Math.abs(u.vy); }
      });
      units.forEach(u => { if (!u.busy) place(u); });

      for (let i = procs.length - 1; i >= 0; i--) {
        const p = procs[i], ua = clamp((t - p.t0) / p.Ta), two = p.us.length > 1;
        if (p.axis == null) p.axis = two ? Math.atan2(p.us[1].y - p.us[0].y, p.us[1].x - p.us[0].x) : p.us[0].ang;
        if (!p.a0) {
          p.us.forEach((u, j) => {
            const q = p.from[j], sg = two ? (j ? 1 : -1) : 0, R = two ? (p.q.turn ? 14 : SP[u.sp].r * 0.95) : 0;
            let ex = p.X + Math.cos(p.axis) * sg * R, ez = p.Z + Math.sin(p.axis) * sg * R;
            if (j > 1) { const f = j === 2 ? -10 : 10, h = SP[p.us[0].sp].r * 1.3; ex = p.X + Math.cos(p.axis) * f - Math.sin(p.axis) * h; ez = p.Z + Math.sin(p.axis) * f + Math.cos(p.axis) * h; }
            const h1 = ua * (1 - ua) * (1 - ua) * p.Ta * V, k = ease(ua);
            u.x = lerp(q.x, ex, k) + q.vx * h1; u.y = lerp(q.y, ez, k) + q.vy * h1;
            if (p.q.turn) { let da = (p.axis + Math.PI / 2 - q.ang) % 6.283; if (da > Math.PI) da -= 6.283; if (da < -Math.PI) da += 6.283; u.ang = q.ang + da * k; }
            place(u);
            if (p.q.early) u.ids.forEach((id, n) => { atoms[id].m = lerp(atoms[id].m, (SP[p.q.to].m || [])[n] || 0, ease(ua / 0.35)); });
          });
          if (ua >= 1) {
            if (p.q.send && !p.q.to && !p.q.remove) { const u = p.us[0]; u.busy = false; u.fix = !!p.q.fix; u.age = 0; u.vx = 0; u.vy = -0.3; if (p.q.done) p.q.done(u); procs.splice(i, 1); continue; }
            p.a0 = p.us.map(u => u.ids.map(id => [atoms[id].x, atoms[id].y, atoms[id].m]));
            p.t1 = t;
            const pool = [].concat(...p.us.map(u => u.ids)), np = p.to.length, sep = p.q.turn ? p.axis + Math.PI / 2 : p.axis;
            p.pr = p.q.remove ? [] : p.to.map((sp, j) => {
              const sg = np > 1 ? (j ? 1 : -1) : 0, R = SP[sp].r * 1.15;
              const T = {sp, x: p.X + Math.cos(sep) * sg * R, y: p.Z + Math.sin(sep) * sg * R, ang: p.axis, sg, sep};
              if (p.q.at) { const [m, n] = p.q.at[j], C = Math.cos(p.axis), S = Math.sin(p.axis); T.x = p.X + m * C - n * S; T.y = p.Z + m * S + n * C; T.sg = 1; T.sep = Math.atan2(T.y - p.Z, T.x - p.X); }
              T.ids = SP[sp].el.map((el, k) => {
                const X = T.x + SP[sp].off[k][0] * Math.cos(T.ang) - SP[sp].off[k][1] * Math.sin(T.ang), Z = T.y + SP[sp].off[k][0] * Math.sin(T.ang) + SP[sp].off[k][1] * Math.cos(T.ang);
                let bi = -1, bd = 1e9;
                pool.forEach((id, n) => { if (atoms[id].el !== el) return; const D = Math.hypot(atoms[id].x - X, atoms[id].y - Z); if (D < bd) { bd = D; bi = n; } });
                if (bi < 0) return atoms.push({el, x: p.X, y: p.Z, m: 0, a: 0, fade: 2.5, sp: 0}) - 1;
                return pool.splice(bi, 1)[0];
              });
              return T;
            });
            p.left = pool;
            p.src = {}; p.us.forEach((u, j) => u.ids.forEach((id, k) => { p.src[id] = p.a0[j][k]; }));
          }
        }
        if (p.a0) {
          const k = clamp((t - p.t1) / p.Tm), e = ease(k);
          p.pr.forEach(T => SP[T.sp].off.forEach((q, n) => {
            const A = atoms[T.ids[n]], S = p.src[T.ids[n]] || [p.X, p.Z, 0];
            const X = T.x + q[0] * Math.cos(T.ang) - q[1] * Math.sin(T.ang), Z = T.y + q[0] * Math.sin(T.ang) + q[1] * Math.cos(T.ang);
            A.x = lerp(S[0], X, e); A.y = lerp(S[1], Z, e); A.m = lerp(S[2], (SP[T.sp].m || [])[n] || 0, e);
            A.sp = k > 0.5 ? names.indexOf(T.sp) : A.sp;
          }));
          p.left.forEach(id => { atoms[id].a = 1 - e; atoms[id].fade = 0; });
          if (k >= 1) {
            p.us.forEach(drop);
            p.pr.forEach(T => {
              const a = p.pr.length > 1 ? T.sep + (T.sg < 0 ? Math.PI : 0) : rnd() * 6.283;
              const u = mk(T.sp, T.x, T.y, T.ids, {vx: Math.cos(a) * 0.9, vy: Math.sin(a) * 0.9, ang: T.ang});
              if (p.q.fix) u.fix = true;
              if (p.q.done) p.q.done(u);
            });
            procs.splice(i, 1);
          }
        }
      }
      atoms.forEach(A => { if (A.fade) A.a = Math.min(1, A.a + A.fade * dt); });
      const F = new Float32Array(atoms.length * 5);
      atoms.forEach((A, i) => { F[i * 5] = A.x; F[i * 5 + 1] = A.y; F[i * 5 + 2] = A.m; F[i * 5 + 3] = A.a; F[i * 5 + 4] = A.sp; });
      frames.push(F);
    }
    const at = T => {
      const q = clamp(T, 0, o.dur) * FPS, f = Math.min(N - 2, Math.floor(q)), k = q - f, P = frames[f], Q = frames[f + 1], out = [];
      for (let i = 0; i * 5 < P.length; i++) {
        const j = i * 5, a = lerp(P[j + 3], Q[j + 3], k);
        if (a > 0.01) out.push({el: atoms[i].el, x: lerp(P[j], Q[j], k), y: lerp(P[j + 1], Q[j + 1], k), m: lerp(P[j + 2], Q[j + 2], k), a, sp: names[P[j + 4]], id: i});
      }
      return out;
    };
    at.count = (T, sp) => { const L = at(T).filter(q => q.sp === sp && q.a > 0.5); return Math.round(L.length / SP[sp].el.length); };
    return at;
  }
  const lazy = fn => { let v; return () => v || (v = fn()); };

  /* 在方框裡均勻撒點（格點＋抖動） */
  function scatter(n, x0, y0, x1, y1, seed = 1) {
    const cols = Math.max(1, Math.ceil(Math.sqrt(n * (x1 - x0) / (y1 - y0)))), rows = Math.ceil(n / cols), L = [];
    for (let i = 0; i < cols * rows; i++) L.push([x0 + (i % cols + 0.5 + (W5.hash(seed + i * 3) - 0.5) * 0.4) * (x1 - x0) / cols, y0 + (Math.floor(i / cols) + 0.5 + (W5.hash(seed + i * 7) - 0.5) * 0.4) * (y1 - y0) / rows]);
    return L.map((q, i) => [W5.hash(seed * 5 + i * 11), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]).slice(0, n);
  }

  function withA(c, a, fn) { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); }
  function frame(c, title, footer) {
    fitText(c, title, 480, 50, 30, w, 880);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fitText(c, footer, 480, 500, 26, yel, 890);
  }
  /* 小球：立體感；a 不透明度 */
  function atom(c, x, z, r, col, a = 1) {
    withA(c, a, () => {
      const G = c.createRadialGradient(x - r * 0.35, z - r * 0.4, r * 0.1, x, z, r);
      G.addColorStop(0, '#ffffff'); G.addColorStop(0.35, col); G.addColorStop(1, W5.mix(col.startsWith('#') ? col : '#a3b8b0', '#0b1a15', 0.45));
      c.beginPath(); c.arc(x, z, r, 0, 6.2832); c.fillStyle = G; c.fill();
    });
  }
  /* 分數 */
  function frac(c, top, bot, x, z, size, col, wd) {
    fitText(c, top, x, z - size * 0.72, size, col, wd); fitText(c, bot, x, z + size * 0.78, size, col, wd);
    line(c, x - wd / 2, z, x + wd / 2, z, col, 2.5);
  }
  /* 座標圖：g={x,y,w,h,x0,x1,y0,y1}，(x,y) 是原點 */
  const PX = (g, v) => g.x + (v - g.x0) / (g.x1 - g.x0) * g.w, PY = (g, v) => g.y - (v - g.y0) / (g.y1 - g.y0) * g.h;
  function axes(c, g, xl, yl) {
    line(c, g.x, g.y, g.x + g.w + 14, g.y, d, 2.5); line(c, g.x, g.y, g.x, g.y - g.h - 14, d, 2.5);
    vec(c, g.x + g.w, g.y, g.x + g.w + 18, g.y, d, 2.5); vec(c, g.x, g.y - g.h, g.x, g.y - g.h - 18, d, 2.5);
    if (xl) fitText(c, xl, g.x + g.w + 16, g.y + 22, 22, d, g.w, 'right');
    if (yl) fitText(c, yl, g.x - 6, g.y - g.h - 34, 22, d, g.w + 20, 'left');
  }
  function plot(c, g, fn, a, b, col, lw = 4, dash) {
    if (b <= a) return;
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; if (dash) c.setLineDash(dash);
    c.beginPath();
    for (let i = 0; i <= 120; i++) { const v = lerp(a, b, i / 120); c[i ? 'lineTo' : 'moveTo'](PX(g, v), PY(g, fn(v))); }
    c.stroke(); c.restore();
  }
  function tip(c, g, x, v, col) { atom(c, PX(g, x), PY(g, v), 8, col); }
  /* 雙箭頭 ⇌：fw、bw 0～1 決定兩支箭頭的亮度與粗細 */
  function eqArrow(c, x, z, wd, fw, bw, cf = '#ffe066', cb = '#ff8040') {
    withA(c, 0.25 + 0.75 * fw, () => vec(c, x - wd / 2, z - 7, x + wd / 2, z - 7, fw > 0.05 ? cf : d, 3 + 3 * fw));
    withA(c, 0.25 + 0.75 * bw, () => vec(c, x + wd / 2, z + 8, x - wd / 2, z + 8, bw > 0.05 ? cb : d, 3 + 3 * bw));
  }
  return {bake, lazy, scatter, ease, seg, withA, frame, atom, frac, PX, PY, axes, plot, tip, eqArrow, box};
})();

/* ── eq：H₂(g) + I₂(g) ⇌ 2HI(g)，約 450 °C，K ≈ 49 ── */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, num, lerp, rgba, fitText, line, vec, box, mount} = window.C01;
  const X = window.X17, {ease, seg, withA} = X;
  const VIO = '#b58cff', COLS = {H: b, I: VIO}, RAD = {H: 10, I: 15};
  const N0 = 18;                                    /* 1.00 M ＝ 18 個分子 → 平衡 4、4、28 個 */
  const STEPS = [9, 10, 10, 10, 10];

  /* 二級動力學：kf = 1、kr = 1/49，數值積分；x＝[H₂] 的消耗量，F、R＝累積正、逆反應量 */
  const DT = 0.01;
  function kin(h0, hi0) {
    const L = [{h: h0, hi: hi0, F: 0, R: 0}];
    for (let i = 0; i < 2400; i++) {
      const q = L[i], f = q.h * q.h, r = q.hi * q.hi / 49;
      L.push({h: q.h - (f - r) * DT, hi: q.hi + 2 * (f - r) * DT, F: q.F + f * DT, R: q.R + r * DT});
    }
    return T => {
      const p = clamp(T / DT, 0, 2399), i = Math.floor(p), k = p - i, A = L[i], C = L[i + 1], z = {};
      for (const n in A) z[n] = lerp(A[n], C[n], k);
      z.f = z.h * z.h; z.r = z.hi * z.hi / 49; return z;
    };
  }
  const K1 = kin(1, 0), K2 = kin(0, 2);
  /* 畫面秒 → 反應時間（步驟 1 慢放，之後加快） */
  const T1 = 1.25, T2 = 7;
  const tau = t => t < 1 ? 0 : t < 9 ? T1 * (t - 1) / 8 : t < 19 ? T1 + (T2 - T1) * (t - 9) / 10 * lerp(0.7, 1, (t - 9) / 10) : T2 + (t - 19) * 0.6;
  const tau4 = u => clamp((u - 0.8) * 1.05, 0, 9);

  const V = [48, 84, 458, 412];
  const SP = {
    H2: {el: ['H', 'H'], off: [[-9, 0], [9, 0]], r: 20},
    I2: {el: ['I', 'I'], off: [[-13, 0], [13, 0]], r: 28},
    HI: {el: ['H', 'I'], off: [[-15, 0], [6, 0]], r: 23}
  };
  const FWD = {from: ['H2', 'I2'], to: ['HI', 'HI'], turn: true}, REV = {from: ['HI', 'HI'], to: ['H2', 'I2'], turn: true};
  const inner = () => [V[0] + 4, V[1] + 4, V[2] - 4, V[3] - 4];
  const LOOK = 0.9;                                 /* 從碰撞開始到換好夥伴約 0.9 秒，提早排程才會跟曲線同步 */
  const driver5 = (K, T, nf, nr) => (t, api) => {
    const q = K(T(t + LOOK));
    if (q.F * N0 >= nf + 0.5 && api.react(FWD)) nf++;
    if (q.R * N0 >= nr + 0.5 && api.react(REV)) nr++;
  };
  const driver = (K, T, prefer) => {
    let nf = 0, nr = 0;
    return (t, api) => {
      const q = K(T(t + LOOK)), pf = prefer ? prefer(t) : null, id = pf == null ? {} : {prefer: pf};
      if (q.F * N0 >= nf + 0.5 && api.react(FWD, id)) nf++;
      if (q.R * N0 >= nr + 0.5 && api.react(REV, id)) nr++;
    };
  };
  const TRACK = 2 * N0 + 9;                         /* 被追蹤的 I 原子編號 */
  const pts = X.scatter(36, V[0] + 26, V[1] + 26, V[2] - 26, V[3] - 26, 4);
  const S1 = X.lazy(() => X.bake({dur: 29, SP, box: inner, speed: () => 62, wander: 1.2, seed: 5,
    units: pts.map((q, i) => [i < N0 ? 'H2' : 'I2', q[0], q[1]]), script: driver(K1, tau, t => t > 18.6 ? TRACK : null)}));
  const S2 = X.lazy(() => X.bake({dur: 10, SP, box: inner, speed: () => 62, wander: 1.2, seed: 9,
    units: pts.map(q => ['HI', q[0], q[1]]), script: driver(K2, tau4)}));

  /* 步驟 5 的兩個小容器：照數線上 Q 的步調另外排程，粒子仍以正常速度運動 */
  const pace = u => Math.pow(clamp((u - 0.8) / 7.6), 2.8), ta5 = u => 0.15 + 11.5 * pace(u), tb5 = u => 0.02 + 11.5 * pace(u);
  const S5a = X.lazy(() => X.bake({dur: 10, SP, box: inner, speed: () => 74, wander: 1.2, seed: 21,
    units: pts.map((q, i) => i < 4 ? ['HI', q[0], q[1]] : [i % 2 ? 'H2' : 'I2', q[0], q[1]]), script: driver5(K1, ta5, 2, 0)}));
  const S5b = X.lazy(() => X.bake({dur: 10, SP, box: inner, speed: () => 74, wander: 1.2, seed: 33,
    units: pts.map(q => ['HI', q[0], q[1]]), script: driver5(K2, tb5, 0, 0)}));

  function vessel(c, L, i2) {
    c.save();
    W5.rr(c, V[0], V[1], V[2] - V[0], V[3] - V[1], 22);
    c.fillStyle = '#14302a'; c.fill(); c.fillStyle = rgba(VIO, 0.5 * i2); c.fill();
    c.strokeStyle = rgba(w, 0.8); c.lineWidth = 4; c.stroke();
    c.beginPath(); c.moveTo(V[0] + 14, V[1] + 34); c.lineTo(V[0] + 14, V[3] - 60); c.strokeStyle = rgba(w, 0.22); c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
    c.restore();
    L.slice().sort((p, q) => (p.el === 'I' ? 0 : 1) - (q.el === 'I' ? 0 : 1)).forEach(p => X.atom(c, p.x, p.y, RAD[p.el], COLS[p.el], p.a));
  }
  function legend(c, x, z) {
    const it = [['H₂', 'H', 'H', 9, 9], ['I₂', 'I', 'I', 13, 13], ['HI', 'H', 'I', 15, 6]];
    it.forEach((q, i) => {
      const X0 = x + i * 132;
      X.atom(c, X0 - q[3], z, RAD[q[1]], COLS[q[1]]); X.atom(c, X0 + q[4], z, RAD[q[2]], COLS[q[2]]);
      if (i === 2) { X.atom(c, X0 + q[4], z, 15, VIO); X.atom(c, X0 - q[3], z, 10, b); }
      fitText(c, q[0], X0 + 34, z, 24, w, 60, 'left');
    });
  }
  const EQN = c => fitText(c, 'H₂ ＋ I₂', 612, 116, 30, w, 170);
  function equation(c, fw, bw) { EQN(c); X.eqArrow(c, 734, 116, 84, fw, bw); fitText(c, '2HI', 836, 116, 30, w, 100); }

  function concBars(c, h, hi, top = 172) {
    const base = 410, sc = (base - top - 34) / 1.6;
    line(c, 520, base, 920, base, d, 2.5);
    [['[H₂]', h, b], ['[I₂]', h, VIO], ['[HI]', hi, g]].forEach(([s, v, col], i) => {
      const x = 590 + i * 130;
      box(c, x - 34, base - v * sc, 68, v * sc, col, rgba(col, 0.45), 4);
      fitText(c, num(v) + ' M', x, base - v * sc - 18, 24, col, 120);
      fitText(c, s, x, base + 26, 24, col, 100);
    });
  }
  const G2 = {x: 530, y: 412, w: 370, h: 206, x0: T1, x1: T2 + 0.2, y0: 0, y1: 0.22};

  function rateGraph(c, G, T) {
    X.axes(c, G, tr('時間', 'time'), tr('反應速率', 'Reaction rate'));
    X.plot(c, G, v => K1(v).f, T1, T, y); X.plot(c, G, v => K1(v).r, T1, T, o);
    const q = K1(T); X.tip(c, G, T, q.f, y); X.tip(c, G, T, q.r, o);
  }

  function step1(c, s) {
    const T = tau(s.t), q = K1(T);
    X.frame(c, tr('只有 H₂ 和 I₂：一開始只有正反應', 'Only H₂ and I₂: at first, only the forward reaction'),
      tr('碰撞生成 HI，I₂ 變少，紫色越來越淡', 'Collisions make HI. Less I₂, so the purple fades'));
    vessel(c, S1()(s.t), q.h); legend(c, 110, 438);
    equation(c, clamp(q.f), clamp(q.r * 3));
    concBars(c, q.h, q.hi);
  }
  function step2(c, s) {
    const T = tau(s.t), q = K1(T);
    X.frame(c, tr('HI 變多，逆反應也越來越快', 'More HI, so the reverse reaction speeds up'),
      tr('反應物變少，正反應變慢；兩個速率越來越接近', 'Fewer reactants slow the forward reaction; the rates close in'));
    vessel(c, S1()(s.t), q.h); legend(c, 110, 438);
    equation(c, clamp(q.f / 0.2), clamp(q.r / 0.2 + 0.15));
    rateGraph(c, G2, T);
    fitText(c, tr('正反應速率', 'forward rate'), 700, 262, 24, y, 200, 'left');
    withA(c, seg(s.u, 1, 2), () => fitText(c, tr('逆反應速率', 'reverse rate'), 560, 434, 24, o, 200, 'left'));
  }
  function step3(c, s) {
    const T = tau(s.t), q = K1(T), L = S1()(s.t);
    X.frame(c, tr('動態平衡：速率相等，濃度不變', 'Dynamic equilibrium: equal rates, steady concentrations'),
      tr('看起來沒變，其實正、逆反應都還在進行', 'It looks still, yet both reactions keep going'));
    vessel(c, L, q.h);
    const A = L.find(p => p.id === TRACK);
    if (A) {
      withA(c, s.k, () => {
        W5.glow(c, A.x, A.y, 40, y, 0.45);
        c.save(); c.strokeStyle = y; c.lineWidth = 4; c.beginPath(); c.arc(A.x, A.y, 23, 0, 6.2832); c.stroke(); c.restore();
      });
      c.save(); c.strokeStyle = y; c.lineWidth = 3; c.beginPath(); c.arc(66, 438, 9, 0, 6.2832); c.stroke(); c.restore();
      fitText(c, tr('追蹤這個 I 原子，它現在在 ', 'Track this I atom: now in ') + (A.sp === 'HI' ? 'HI' : 'I₂'), 84, 438, 22, A.sp === 'HI' ? g : VIO, 380, 'left');
    }
    equation(c, 0.6, 0.6);
    const x1 = T2 + 6.2;
    const Ga = {x: 530, y: 262, w: 370, h: 84, x0: T1, x1, y0: 0, y1: 0.22}, Gb = {x: 530, y: 424, w: 370, h: 96, x0: T1, x1, y0: 0, y1: 1.7};
    X.axes(c, Ga); X.axes(c, Gb, tr('時間', 'time'));
    X.plot(c, Ga, v => K1(v).f, T1, T, y); X.plot(c, Ga, v => K1(v).r, T1, T, o);
    X.tip(c, Ga, T, q.f, y);
    fitText(c, tr('正速率 ＝ 逆速率', 'forward = reverse'), 726, 206, 24, y, 240);
    X.plot(c, Gb, v => K1(v).hi, T1, T, g); X.plot(c, Gb, v => K1(v).h, T1, T, VIO);
    X.tip(c, Gb, T, q.hi, g); X.tip(c, Gb, T, q.h, VIO);
    fitText(c, tr('[HI] 1.56 M 不變', '[HI] stays 1.56 M'), 730, 361, 23, g, 330);
    fitText(c, tr('[H₂]＝[I₂] 0.22 M', '[H₂] = [I₂] 0.22 M'), 730, 389, 23, VIO, 330);
  }
  function step4(c, s) {
    const T = tau4(s.u), q = K2(T);
    X.frame(c, tr('只放 HI 2.00 M，從另一邊出發', 'Start with HI only, 2.00 M: from the other side'),
      tr('起點不同，最後走到同一組平衡濃度', 'A different start, the same equilibrium concentrations'));
    vessel(c, S2()(s.u), q.h); legend(c, 110, 438);
    equation(c, clamp(q.f / 0.082), clamp(q.r / 0.082), y, o);
    const G = {x: 530, y: 412, w: 300, h: 206, x0: 0, x1: 9.2, y0: 0, y1: 2.05};
    X.axes(c, G, tr('時間', 'time'), tr('濃度 (M)', 'Concentration (M)'));
    line(c, G.x, X.PY(G, 1.556), G.x + G.w, X.PY(G, 1.556), rgba(g, 0.6), 2, true);
    line(c, G.x, X.PY(G, 0.222), G.x + G.w, X.PY(G, 0.222), rgba(VIO, 0.6), 2, true);
    fitText(c, '1.56', G.x + G.w + 14, X.PY(G, 1.556), 24, g, 80, 'left'); fitText(c, '0.22', G.x + G.w + 14, X.PY(G, 0.222), 24, VIO, 80, 'left');
    X.plot(c, G, v => K2(v).hi, 0, T, g); X.plot(c, G, v => K2(v).h, 0, T, VIO);
    X.tip(c, G, T, q.hi, g); X.tip(c, G, T, q.h, VIO);
    fitText(c, '[HI] ' + num(q.hi), 690, 288, 24, g, 200); fitText(c, tr('[H₂]＝[I₂] ', '[H₂] = [I₂] ') + num(q.h), 690, 356, 24, VIO, 260);
  }
  /* 5：兩個小容器重播剛才的兩種起點，Q 沿著同一條數線走向 K */
  function mini(c, L, i2, x, z, k) { c.save(); c.translate(x - V[0] * k, z - V[1] * k); c.scale(k, k); vessel(c, L, i2); c.restore(); }
  function step5(c, s) {
    const u = s.u;
    X.frame(c, tr('比較 Q 與 K，就知道往哪邊走', 'Compare Q with K to find the direction'),
      tr('Q＜K 向右；Q＞K 向左；Q＝K 就是平衡', 'Q < K goes right; Q > K goes left; Q = K is equilibrium'));
    fitText(c, 'K ＝', 352, 124, 28, w, 80);
    X.frac(c, '[HI]²', '[H₂][I₂]', 440, 124, 27, w, 110);
    fitText(c, '＝', 518, 124, 28, w, 40);
    X.frac(c, '1.556²', '0.222²', 584, 124, 27, w, 100);
    fitText(c, '≈ 49', 678, 124, 32, y, 90);
    const ta = ta5(u), tb = tb5(u);
    const qa = K1(ta), qb = K2(tb), Q = q => q.hi * q.hi / (q.h * q.h);
    mini(c, S5a()(u), qa.h, 44, 178, 0.47); mini(c, S5b()(u), qb.h, 723, 178, 0.47);
    fitText(c, tr('從 H₂、I₂ 出發', 'From H₂ and I₂'), 140, 158, 23, w, 230); fitText(c, tr('從 HI 出發', 'From HI'), 820, 158, 23, w, 200);
    const x0 = 90, x1 = 870, lz = 396, pos = v => clamp(lerp(x0, x1, (Math.log10(v) + 1.6) / 6.6), x0, x1), xk = pos(49);
    line(c, x0 - 30, lz, x1 + 30, lz, d, 4);
    W5.glow(c, xk, lz, 34, y, 0.4); line(c, xk, lz - 34, xk, lz + 16, y, 5); fitText(c, 'K ＝ 49', xk, lz - 52, 26, y, 130);
    const A = pos(Q(qa)), D = pos(Q(qb));
    if (xk - A > 60) vec(c, A + 18, lz, Math.min(A + 78, xk - 6), lz, b, 6);
    if (D - xk > 60) vec(c, D - 18, lz, Math.max(D - 78, xk + 6), lz, o, 6);
    X.atom(c, A, lz, 13, b); X.atom(c, D, lz, 13, o);
    const fmt = v => v < 10 ? num(v, 1) : v > 999 ? tr('很大', 'huge') : num(v, 0);
    fitText(c, 'Q ＝ ' + fmt(Q(qa)), 348, 250, 26, b, 170); fitText(c, 'Q ＝ ' + fmt(Q(qb)), 612, 250, 26, o, 170);
    fitText(c, tr('Q＜K：向右', 'Q < K: right'), 190, 438, 25, b, 280); fitText(c, tr('Q＞K：向左', 'Q > K: left'), 770, 438, 25, o, 280);
  }
  mount('eq', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
