// Adapted locally from conc1_states_1208_v1.js. No changes to the chemistry lesson.
// The fixed-step simulation is shared by freezing, the five-step tour and curve scrubbing.
window.Water5=(()=>{
    'use strict';
    const {oval,gold}=Heat5;
    const W = 960, H = 540;
    const DUR = [7, 10, 8, 12, 9];
    const STARTS = []; let TOTAL = 0; DUR.forEach(d => { STARTS.push(TOTAL); TOTAL += d; });
    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const lerp = (a, b, t) => a + (b - a) * t;
    function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

    /* ───────── 幾何 ───────── */
    const BK = { x: 290, y: 420, w: 340, h: 300 };
    const RY = BK.w * 0.13, BOT = BK.y - RY, TOP = BOT - BK.h;
    const R = 13;                                    // 分子碰撞半徑
    const XL = BK.x - BK.w / 2 + 6, XR = BK.x + BK.w / 2 - 6, FLOOR = BOT + 4;
    const RO = 9.5, RH = 5.8, LOH = 12.5, HALF = 104.5 / 2 * Math.PI / 180;
    const A = 31;                                    // 冰：相鄰分子（氧）距離
    const ICE_H = 100;
    const DLIQ = 33.5;                                 // 液態：分子互斥距離
    const BENCH = 528;
    const P_REST = TOP + 46, P_DOWN = TOP + 126;     // 活塞（底面中心 y）
    /* ───────── 冰的蜂巢晶格 ───────── */
    const SITES = (function () {
        const pts = [], s3 = Math.sqrt(3);
        const ox = XL + R, oy = FLOOR - R;
        for (let j = 0; j < 8; j++) for (let i = -6; i < 12; i++) {
            const lx = ox + i * s3 * A + j * s3 * A / 2, ly = oy - j * 1.5 * A;
            [[lx, ly], [lx, ly - A]].forEach(p => {
                if (p[0] >= XL + R - 1 && p[0] <= XR - R + 1 && p[1] <= FLOOR - R + 0.5 && p[1] >= FLOOR - R - ICE_H) pts.push({ x: p[0], y: p[1] });
            });
        }
        let list = pts;
        for (let k = 0; k < 1; k++) {          // 去掉孤立（沒有鄰居）的分子
            list = list.filter(p => list.filter(q => q !== p && Math.abs(Math.hypot(q.x - p.x, q.y - p.y) - A) < 1).length >= 1);
        }
        let mn = 1e9, mx = -1e9; list.forEach(p => { mn = Math.min(mn, p.x); mx = Math.max(mx, p.x); });
        const sh = (XL + XR) / 2 - (mn + mx) / 2;
        list.forEach(p => { p.x += sh; });
        list.forEach((p, i) => { p.i = i; p.nb = list.filter(q => q !== p && Math.abs(Math.hypot(q.x - p.x, q.y - p.y) - A) < 1); });
        return list;
    })();
    const N = SITES.length;
    const ICE_TOP = Math.min.apply(null, SITES.map(p => p.y)) - R;
    const ICE_MINX = Math.min.apply(null, SITES.map(p => p.x)), ICE_MAXX = Math.max.apply(null, SITES.map(p => p.x));
    /* 每個分子的兩個 H 指向兩個鄰居（二維示意） */
    (function () {
        const r = rng(7);
        SITES.forEach(p => {
            const nb = p.nb.slice();
            while (nb.length > 2) nb.splice(Math.floor(r() * nb.length), 1);
            let ux = 0, uy = 0;
            nb.forEach(q => { const d = Math.hypot(q.x - p.x, q.y - p.y); ux += (q.x - p.x) / d; uy += (q.y - p.y) / d; });
            p.th = Math.atan2(uy, ux);
        });
    })();
    /* 冰的熔化順序：外圍（上面、兩側）先鬆開 */
    (function () {
        const r = rng(11);
        const o = SITES.map(p => ({ p, v: Math.min(p.x - ICE_MINX, ICE_MAXX - p.x, p.y - (ICE_TOP + R)) + r() * 14 }));
        o.sort((a, b) => a.v - b.v);
        o.forEach((e, k) => { e.p.meltT = 1.3 + 6.6 * k / Math.max(1, N - 1); });
    })();
    /* 冰晶裡的一個六角形空隙（標「空隙」用） */
    const VOID = (function () {
        const c = [];
        SITES.forEach(p => {
            for (let k = 0; k < 12; k++) {
                const a = k * Math.PI / 6, x = p.x + Math.cos(a) * A, y = p.y + Math.sin(a) * A;
                const n = SITES.filter(q => Math.abs(Math.hypot(q.x - x, q.y - y) - A) < 1.5).length;
                const tooClose = SITES.some(q => Math.hypot(q.x - x, q.y - y) < A * 0.6);
                if (n === 6 && !tooClose) c.push({ x, y });
            }
        });
        c.sort((a, b) => (b.x - a.x) + (a.y - b.y) * 0.3);
        return c[0] || { x: XR - 60, y: FLOOR - 60 };
    })();

    /* ───────── 分子 ───────── */
    const M = SITES.map(p => ({ x: p.x, y: p.y, vx: 0, vy: 0, th: p.th, om: 0, st: 'ice', site: p, br: 0, ph: p.i * 1.7 }));

    /* ───────── 狀態 ───────── */
    const S = {
        step: 1, t: 0, clock: 0,
        surf: FLOOR, dep: 0, depT: [], depMode: [], liqSurf0: FLOOR
    };

    /* ───────── 液體／氣體物理 ───────── */
    const RND = rng(1217);
    function liquidStep(dt, t, noise, pist) {
        const sub = 3, h = dt / sub, K = 3200, G = 520;
        for (let s = 0; s < sub; s++) {
            for (let i = 0; i < N; i++) {
                const m = M[i]; if (m.st !== 'liq') continue;
                let ax = 70 * Math.sin(m.y * 0.05 + t * 0.9 + (m.y > FLOOR - 60 ? 1.7 : 0)) * noise + (RND() - 0.5) * 900 * noise;
                let ay = G + (RND() - 0.5) * 500 * noise;
                if (m.y < S.surf + R * 0.5) ay += 2600 * Math.min(1, (S.surf + R * 0.5 - m.y) / 6);
                for (let j = 0; j < N; j++) {
                    if (j === i) continue;
                    const o = M[j]; if (o.st === 'gas') continue;
                    const rr = o.st === 'bub' ? o.br + R : DLIQ;
                    const dx = m.x - o.x, dy = m.y - o.y, d2 = dx * dx + dy * dy;
                    if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2), f = Math.min(K * (rr - d), 9000) / d; ax += dx * f; ay += dy * f; }
                }
                m.vx += ax * h; m.vy += ay * h;
                const damp = Math.exp(-6 * h); m.vx *= damp; m.vy *= damp;
                const sp = Math.hypot(m.vx, m.vy); if (sp > 260) { m.vx *= 260 / sp; m.vy *= 260 / sp; }
                m.x += m.vx * h; m.y += m.vy * h;
                if (m.x < XL + R) { m.x = XL + R; m.vx = Math.abs(m.vx) * 0.3; }
                if (m.x > XR - R) { m.x = XR - R; m.vx = -Math.abs(m.vx) * 0.3; }
                if (m.y > FLOOR - R) { m.y = FLOOR - R; m.vy = -Math.abs(m.vy) * 0.2; }
                if (pist != null && m.y < pist + R + 4) { m.y = pist + R + 4; m.vy = Math.abs(m.vy); }
            }
        }
        for (const m of M) if (m.st === 'liq') { m.om += (RND() - 0.5) * 6 * dt; m.om *= Math.exp(-1.5 * dt); m.th += m.om * dt; }
    }
    function gasStep(dt, pist, pv, liqTop) {
        for (const m of M) {
            if (m.st === 'bub') {
                m.br = Math.min(21, m.br + 40 * dt);
                m.y -= 115 * dt; m.x += Math.sin(S.clock * 5 + m.ph) * 12 * dt; m.th += 2 * dt;
                m.x = clamp(m.x, XL + m.br, XR - m.br);
                if (m.y - m.br <= S.surf + 2) { m.st = 'gas'; launchGas(m, true); }
                continue;
            }
            if (m.st !== 'gas') continue;
            m.x += m.vx * dt; m.y += m.vy * dt; m.th += m.om * dt;
            if (m.x < XL + R) { m.x = XL + R; m.vx = Math.abs(m.vx); }
            if (m.x > XR - R) { m.x = XR - R; m.vx = -Math.abs(m.vx); }
            const floor = liqTop != null ? liqTop - R : FLOOR - R;
            if (m.y > floor && m.vy > 0) { m.y = floor; m.vy = -Math.abs(m.vy); }
            if (pist != null && m.y < pist + R + 4) { m.y = pist + R + 4; m.vy = Math.abs(m.vy) + Math.max(0, pv); }
        }
    }
    // Equal-mass elastic collisions keep each enlarged gas molecule distinguishable.
    function collideGas(piston, surface) {
        const gas=M.filter(m=>m.st==='gas');
        const low=(piston??TOP)+R+4, high=surface-R;
        for(let pass=0;pass<3;pass++){
            for(let j=0;j<gas.length;j++)for(let i=0;i<j;i++){
                const a=gas[i], b=gas[j], dx=b.x-a.x, dy=b.y-a.y;
                const d=Math.hypot(dx,dy);
                if(!d||d>=2*R)continue;
                const x=dx/d,y=dy/d,overlap=R-d/2;
                a.x-=x*overlap;a.y-=y*overlap;b.x+=x*overlap;b.y+=y*overlap;
                const closing=(a.vx-b.vx)*x+(a.vy-b.vy)*y;
                if(closing>0){
                    a.vx-=closing*x;a.vy-=closing*y;
                    b.vx+=closing*x;b.vy+=closing*y;
                }
            }
            for(const m of gas){
                m.x=clamp(m.x,XL+R,XR-R);m.y=clamp(m.y,low,high);
            }
        }
    }
    function launchGas(m, up) {
        const sp = 150 + RND() * 230, a = up ? -Math.PI / 2 + (RND() - 0.5) * 1.3 : RND() * TAU;
        m.vx = Math.cos(a) * sp; m.vy = Math.sin(a) * sp; m.om = (RND() - 0.5) * 7; m.br = 0;
    }

    function liqTopOf(list) {
        const ys = list.filter(m => m.st === 'liq').map(m => m.y).sort((a, b) => a - b);
        if (!ys.length) return null;
        const k = Math.min(4, ys.length); let s = 0; for (let i = 0; i < k; i++) s += ys[i];
        return s / k - R * 0.9;
    }
    // Settle a copy of the same molecules to measure the reference liquid level.
    M.forEach(m=>{m.st='liq'}); S.surf=-1e4;
    for(let i=0;i<420;i++)liquidStep(1/60,i/60,i<300 ? .6 : .15,null);
    S.liqSurf0=liqTopOf(M);
    const A_ICE = (FLOOR - ICE_TOP) / N, A_LIQ = (FLOOR - S.liqSurf0) / N;   // 每個分子佔的「高度」（同寬燒杯）
    function surfTarget() {
        let ni = 0, nl = 0; for (const m of M) { if (m.st === 'ice') ni++; else if (m.st === 'liq' || m.st === 'bub') nl++; }
        return (ni + nl) ? FLOOR - ni * A_ICE - nl * A_LIQ : null;
    }

    function setIce() { M.forEach(m => { m.st = 'ice'; m.x = m.site.x; m.y = m.site.y; m.th = m.site.th; m.vx = m.vy = m.om = 0; m.br = 0; }); S.surf = ICE_TOP; }
    function buildDepartures() {
        S.depT = []; S.depMode = []; S.dep = 0;
        for (let k = 0; k < N; k++) {
            const f = k / Math.max(1, N - 1), t = 1.6 + 8.6 * Math.pow(f, 0.7);
            S.depT.push(t);
            S.depMode.push(t < 4.6 || t > 9.4 ? 'surf' : (k % 5 === 1 ? 'surf' : 'bub'));
        }
    }
    function depart(mode) {
        const liq = M.filter(m => m.st === 'liq'); if (!liq.length) return;
        if (mode === 'bub') {
            const cand = liq.filter(m => m.x > XL + 40 && m.x < XR - 40 && m.y > S.surf + 50);
            if (cand.length) { cand.sort((a, b) => b.y - a.y); const m = cand[Math.floor(Math.random() * Math.min(5, cand.length))]; m.st = 'bub'; m.br = 6; m.vx = m.vy = 0; return; }
        }
        liq.sort((a, b) => a.y - b.y);
        const m = liq[Math.floor(Math.random() * Math.min(2, liq.length))];
        m.st = 'gas'; launchGas(m, true);
    }

    function pistonY() {
        if (S.step < 4) return null;
        if (S.step === 4) return lerp(TOP - 140, P_REST, smooth(S.t / 1.3));
        return lerp(P_REST, P_DOWN, smooth((S.t - 2.2) / 3.2));
    }
    function update(dt) {
        S.clock += dt;
        S.t=Math.min(DUR[S.step-1],S.t+dt);
        const st = S.step, t = S.t;
        if (st === 2) for (const m of M) if (m.st === 'ice' && t >= m.site.meltT) { m.st = 'liq'; m.vx = (Math.random() - 0.5) * 30; m.vy = -10; }
        if (st === 4) while (S.dep < S.depT.length && t >= S.depT[S.dep]) { depart(S.depMode[S.dep]); S.dep++; }
        if (st === 4 && S.t >= DUR[3]) M.forEach(m => { if (m.st === 'liq') { m.st = 'gas'; launchGas(m, true); } });
        /* 冰：原位振動 */
        const amp = st === 2 ? 1.6 + 2.6 * smooth(t / 2) : 1.6;
        for (const m of M) if (m.st === 'ice') {
            m.x = m.site.x + amp * Math.sin(S.clock * 23 + m.ph);
            m.y = m.site.y + amp * Math.cos(S.clock * 19 + m.ph * 1.3);
            m.th = m.site.th + 0.06 * Math.sin(S.clock * 17 + m.ph);
        }
        const p = pistonY();
        const pv = S._lastP != null && p != null && dt > 0 ? (p - S._lastP) / dt : 0; S._lastP = p;
        liquidStep(dt, S.clock, st >= 4 ? 1.25 : 1, p);
        const lt = surfTarget();
        if (lt == null) S.surf = FLOOR; else S.surf += (lt - S.surf) * Math.min(1, dt * 2.5);
        const surface=M.some(m=>m.st==='liq')?S.surf:null;
        gasStep(dt,p,pv,surface);
        if(st>=4)collideGas(p,surface??FLOOR);
    }

    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function drawMol(c, x, y, th, s, a) {
        s = s || 1; a = a == null ? 1 : a;
        c.save(); c.globalAlpha *= a;
        for (const k of [-1, 1]) {
            const hx = x + Math.cos(th + k * HALF) * LOH * s, hy = y + Math.sin(th + k * HALF) * LOH * s;
            const g = c.createRadialGradient(hx - RH * s * 0.35, hy - RH * s * 0.35, 0.5, hx, hy, RH * s);
            g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfd8dc');
            c.fillStyle = g; c.beginPath(); c.arc(hx, hy, RH * s, 0, TAU); c.fill();
            c.strokeStyle = 'rgba(90,110,120,0.8)'; c.lineWidth = 1 * s; c.stroke();
        }
        const g = c.createRadialGradient(x - RO * s * 0.35, y - RO * s * 0.4, 1, x, y, RO * s);
        g.addColorStop(0, '#ff9a8a'); g.addColorStop(0.55, '#e8432f'); g.addColorStop(1, '#a8261a');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, RO * s, 0, TAU); c.fill();
        c.restore();
    }
    function drawTripod(c) {
        const cx = BK.x, y = BOT + 2, hw = BK.w / 2 + 26;
        c.save(); c.lineCap = 'round';
        c.strokeStyle = '#7d8a90'; c.lineWidth = 6;
        [[-hw + 14, -hw - 6], [hw - 14, hw + 6]].forEach(l => { c.beginPath(); c.moveTo(cx + l[0], y + RY * 0.7); c.lineTo(cx + l[1], BENCH - 2); c.stroke(); });
        /* 陶瓷纖維網（俯視成平行四邊形） */
        c.fillStyle = 'rgba(170,180,185,0.55)'; c.strokeStyle = '#b8c3c8'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(cx - hw + 20, y - RY - 6); c.lineTo(cx + hw + 4, y - RY - 6); c.lineTo(cx + hw - 20, y + RY + 6); c.lineTo(cx - hw - 4, y + RY + 6); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(236,232,222,0.85)'; c.beginPath(); c.ellipse(cx, y, BK.w * 0.3, RY * 0.6, 0, 0, TAU); c.fill();
        c.restore();
    }
    function drawPiston(c, p) {
        if (p == null) return;
        const rx = BK.w / 2 - 4, th = 14, rod = 34;
        c.save();
        /* 活塞桿＋握把 */
        const rg = c.createLinearGradient(BK.x - 8, 0, BK.x + 8, 0); rg.addColorStop(0, '#6f7c85'); rg.addColorStop(0.45, '#e4ecef'); rg.addColorStop(1, '#6f7c85');
        c.fillStyle = rg; c.fillRect(BK.x - 8, p - th - rod - RY, 16, rod + RY);
        c.fillStyle = '#9aa7ad'; rr(c, BK.x - 46, p - th - rod - RY - 12, 92, 14, 6); c.fill();
        /* 活塞（金屬圓盤：側面＋上面） */
        const sg = c.createLinearGradient(BK.x - rx, 0, BK.x + rx, 0); sg.addColorStop(0, '#5d6a72'); sg.addColorStop(0.35, '#c9d3d8'); sg.addColorStop(1, '#55626a');
        c.fillStyle = sg; c.beginPath(); c.ellipse(BK.x, p, rx, RY, 0, 0, Math.PI); c.lineTo(BK.x - rx, p - th); c.ellipse(BK.x, p - th, rx, RY, 0, Math.PI, 0, true); c.closePath(); c.fill();
        c.fillStyle = '#aab6bc'; c.beginPath(); c.ellipse(BK.x, p - th, rx, RY, 0, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(240,245,248,0.6)'; c.lineWidth = 1.5; c.stroke();
        const tg = c.createLinearGradient(BK.x - 8, 0, BK.x + 8, 0); tg.addColorStop(0, '#6f7c85'); tg.addColorStop(0.45, '#e4ecef'); tg.addColorStop(1, '#6f7c85');
        c.fillStyle = tg; c.fillRect(BK.x - 8, p - th - RY * 0.9, 16, RY * 0.9);
        c.fillStyle = '#c9d3d8'; c.beginPath(); c.ellipse(BK.x, p - th, 8, 3, 0, 0, TAU); c.fill();
        c.restore();
        /* 燒杯口前半圈畫回最前面 */
        if (p - th < TOP + RY + 4) { c.save(); c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 2.8; c.beginPath(); c.ellipse(BK.x, TOP, BK.w / 2, RY, 0, 0, Math.PI); c.stroke(); c.restore(); }
    }

    function drawInner(c, M, S, track) {
        const st = S.step;
        /* 冰：分子之間的吸引（氫鍵，虛線） */
        c.save(); c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeStyle = 'rgba(77,210,255,0.6)';
        for (const m of M) if (m.st === 'ice') for (const q of m.site.nb) {
            const o = M[q.i]; if (o.st !== 'ice' || q.i < m.site.i) continue;
            const dx = o.x - m.x, dy = o.y - m.y, d = Math.hypot(dx, dy) || 1;
            c.beginPath(); c.moveTo(m.x + dx / d * RO, m.y + dy / d * RO); c.lineTo(o.x - dx / d * RO, o.y - dy / d * RO); c.stroke();
        }
        c.restore();
        /* 原本冰面（虛線） */
        if (st === 2 || st === 3) {
            c.save(); c.setLineDash([10, 7]); c.strokeStyle = 'rgba(77,210,255,0.85)'; c.lineWidth = 2.5;
            c.beginPath(); c.ellipse(BK.x, ICE_TOP, BK.w / 2 - 2, RY * 0.92, 0, 0, TAU); c.stroke(); c.restore();
        }
        /* 氣泡 */
        for (const m of M) if (m.st === 'bub') {
            c.save(); c.fillStyle = 'rgba(200,235,255,0.18)'; c.strokeStyle = 'rgba(235,250,255,0.85)'; c.lineWidth = 2;
            c.beginPath(); c.arc(m.x, m.y, m.br, 0, TAU); c.fill(); c.stroke();
            c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(m.x - m.br * 0.4, m.y - m.br * 0.45, m.br * 0.18, 0, TAU); c.fill();
            c.restore();
        }
        for (const m of M) drawMol(c, m.x, m.y, m.th, 1, 1);
        if(track){
            const m=M[tracked];
            oval(c,m.x,m.y,20,20,null,'#15251d',5);
            oval(c,m.x,m.y,20,20,null,gold,3);
        }
        /* 氣體：速度短尾巴（越長越快） */
        c.save(); c.lineCap = 'round';
        for (const m of M) if (m.st === 'gas') {
            const sp = Math.hypot(m.vx, m.vy) || 1;
            c.strokeStyle = 'rgba(255,224,102,0.45)'; c.lineWidth = 3;
            c.beginPath(); c.moveTo(m.x - m.vx / sp * (RO + 2), m.y - m.vy / sp * (RO + 2)); c.lineTo(m.x - m.vx * 0.09, m.y - m.vy * 0.09); c.stroke();
        }
        c.restore();
    }


    // Advance only on a cache miss. A jump and a replay use the same paths and molecule IDs.
    const frames=[],fps=30;let tracked=Math.floor(N*.56);
    setIce();
    function frameAt(seconds){
        const target=Math.round(clamp(seconds,0,TOTAL)*fps);
        while(frames.length<=target){
            const i=frames.length;
            if(i){
                if(S.step<5 && i>STARTS[S.step]*fps){
                    S.step++;S.t=0;
                    if(S.step===4)buildDepartures();
                }
                update(1/60);update(1/60);
            }
            const data=new Float32Array(N*7);
            M.forEach((m,j)=>{
                const k=j*7;
                data[k]=m.x;data[k+1]=m.y;data[k+2]=m.th;data[k+3]=m.vx;data[k+4]=m.vy;
                data[k+5]=m.br;data[k+6]=['ice','liq','bub','gas'].indexOf(m.st);
            });
            frames.push({data,surf:S.surf,step:S.step,piston:pistonY(),clock:i/fps});
        }
        const f=frames[target],d=f.data;
        const molecules=SITES.map((site,j)=>{
            const k=j*7;
            return {site,x:d[k],y:d[k+1],th:d[k+2],vx:d[k+3],vy:d[k+4],br:d[k+5],st:['ice','liq','bub','gas'][d[k+6]]};
        });
        return {...f,molecules,tracked:molecules[tracked]};
    }
    function vessel(c,f,{lit=false,track=false,piston=false,stand=false}={}){
        if(stand){
            ChemGlass.bench(c,BENCH,W,H);
            ChemGlass.lamp(c,{x:BK.x,y:BENCH,s:.78,lit:lit?1:0,t:f.clock,burnt:true});
            drawTripod(c);
        }
        const frozen=f.molecules.filter(m=>m.st==='ice').length;
        const level=clamp((BOT-4-f.surf)/(BK.h-14),0,1);
        const colA=.4*smooth(1-frozen/(N*.35));
        ChemGlass.beaker(c,{...BK,level:colA>.02?level:0,col:'77,170,230',colA,spout:false,
            inner:ctx=>drawInner(ctx,f.molecules,f,track)});
        if(piston)drawPiston(c,f.piston);
    }
    return {frameAt,vessel,drawMol,drawInner,track:i=>{tracked=i},N,DUR,VOID,ICE_TOP,FLOOR,BK};
})();
