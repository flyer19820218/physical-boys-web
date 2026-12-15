/* ==================================================================
   optics_basic_1_lab_reflect_1216_v1.js ｜ 光學一 分頁「反射」（id=reflect）下方的動手做
   依賴：W5 → M3 → M4Lab（organics_1_labkit）→ OB1UI（optics_basic_1_labui_1216_v1.js）→ 本檔
   註冊：M4Lab.make({ key:'reflect', tab:'reflect' }) → 桌台 #lab-reflect；測試 window.OB1ReflectLab = { check(), S }
   ------------------------------------------------------------------
   側視圖 960×540。鏡子繞中心 O 轉動（傾角 β＝−40°～40°，拖鏡子右端的把手）；
   雷射筆永遠對準 O，學生拖雷射筆改位置（離 O 140～280 px、偏離鉛直 ±85°），指向跟著變；入射角限制 ≤ 82°（雷射不能跑到鏡子背面）。
   物理（複製自 optics_basic_1_reflect_1215_v1.js，不改原檔）：
     入射方向 d＝(O − 雷射)/|…|；鏡面法線 n＝(sinβ, −cosβ)；反射 r＝d − 2(d·n)n；
     入射角＝∠(−d, n)、反射角＝∠(r, n)，都由向量內積算（畫面數字、弧、結果框同一組數值）。
     鏡子轉 Δβ（雷射不動）→ 反射光方向轉 2Δβ（check 驗證）。
   畫布內「表面」分段鈕：平滑鏡面／粗糙表面。粗糙＝5 個傾角不同的小斜面（傾角同動畫第 5 步 PHI＝−34、12、−19、0、−10°），
     平行光各自用該小面的法線算反射 → 射向四面八方（同動畫畫法）。
   顏色：入射光黃、反射光珊瑚、法線白虛線、入射角青、反射角綠、說明淡灰。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || typeof W5 === 'undefined' || !window.M3) return;
  const { make, T, COL } = M4Lab, UI = OB1UI;
  const TAU = Math.PI * 2, DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const C_IN = COL.yellow, C_OUT = COL.coral, C_NRM = COL.white, C_AI = COL.teal, C_AR = COL.green, C_DIM = COL.dim;

  /* ── 版面 ── */
  const O = { x: 480, y: 340 }, HL = 170, HD = 190;      /* 鏡子半長、把手離中心 */
  const RMIN = 140, RMAX = 280, PHMAX = 85, BMAX = 40, AIMAX = 82;
  const SEG = { x0: 700, y: 516, w: 120, h: 40 };
  const PHI = [-34, 12, -19, 0, -10], FS = [-72, -36, 0, 36, 72], FW = 14, BUMP = [-9, 6, -10, 7, -8, 5];
  const INIT = { beta: 0, phi: -40, R: 250, rough: false };

  /* ═════ 向量與反射（複製自動畫） ═════ */
  const V = (x, y) => ({ x, y });
  const add = (a, b) => V(a.x + b.x, a.y + b.y), sub = (a, b) => V(a.x - b.x, a.y - b.y), mul = (a, k) => V(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y, cross = (a, b) => a.x * b.y - a.y * b.x;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const reflect = (d, n) => sub(d, mul(n, 2 * dot(d, n)));
  const angDeg = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b))))) / DEG;
  const rot = (p, b) => V(p.x * Math.cos(b) - p.y * Math.sin(b), p.x * Math.sin(b) + p.y * Math.cos(b));
  const OV = V(O.x, O.y);
  function clipLen(p, r, Lmax) {
    let t = Lmax;
    if (r.x > 0) t = Math.min(t, (950 - p.x) / r.x);
    if (r.x < 0) t = Math.min(t, (p.x - 10) / -r.x);
    if (r.y < 0) t = Math.min(t, (p.y - 12) / -r.y);
    if (r.y > 0) t = Math.min(t, (470 - p.y) / r.y);
    return Math.max(0, t);
  }
  function geo(S) {
    const b = S.beta * DEG, ph = S.phi * DEG;
    const t = V(Math.cos(b), Math.sin(b)), n = V(Math.sin(b), -Math.cos(b));
    const Lp = add(OV, V(S.R * Math.sin(ph), -S.R * Math.cos(ph)));
    const d = unit(sub(OV, Lp)), r = reflect(d, n);
    const facets = FS.map((s, i) => {
      const fb = b + PHI[i] * DEG, ft = V(Math.cos(fb), Math.sin(fb)), fn = V(Math.sin(fb), -Math.cos(fb));
      const F = add(OV, mul(t, s)), fr = reflect(d, fn);
      return { F, t: ft, n: fn, r: fr, ai: angDeg(mul(d, -1), fn), ar: angDeg(fr, fn), A: sub(F, mul(ft, FW)), B: add(F, mul(ft, FW)) };
    });
    return { b, t, n, L: Lp, d, r, ai: angDeg(mul(d, -1), n), ar: angDeg(r, n), psi: Math.atan2(r.y, r.x) / DEG, facets };
  }
  const wrap = a => { while (a > 180) a -= 360; while (a <= -180) a += 360; return a; };

  /* ═════ 畫法（複製自動畫：mirror、laser、head、normal、angArc、wedgeSpot） ═════ */
  function mirror(c, x0, x1, y) {
    c.save();
    c.fillStyle = 'rgba(160,205,215,0.30)'; c.fillRect(x0, y, x1 - x0, 9);
    c.fillStyle = '#5d7068'; c.fillRect(x0, y + 9, x1 - x0, 4);
    c.beginPath(); c.rect(x0, y + 13, x1 - x0, 16); c.clip();
    c.strokeStyle = C_DIM; c.lineWidth = 2; c.beginPath();
    for (let x = x0 + 4; x <= x1 + 16; x += 13) { c.moveTo(x, y + 13); c.lineTo(x - 14, y + 29); }
    c.stroke(); c.restore();
    c.save(); c.strokeStyle = '#eaf6f8'; c.lineWidth = 4; c.lineCap = 'round';
    c.shadowColor = 'rgba(234,246,248,0.6)'; c.shadowBlur = 8;
    c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore();
  }
  function laser(c, tip, dir) {
    const ang = Math.atan2(dir.y, dir.x);
    c.save(); c.translate(tip.x, tip.y); c.rotate(ang);
    const g = c.createLinearGradient(0, -10, 0, 10);
    g.addColorStop(0, '#c9d6d0'); g.addColorStop(0.45, '#8ea39a'); g.addColorStop(1, '#4b5f57');
    W5.rr(c, -62, -10, 52, 20, 7); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = COL.white; c.stroke();
    W5.rr(c, -12, -7, 12, 14, 3); c.fillStyle = '#2c3b35'; c.fill(); c.stroke();
    W5.rr(c, -44, -13, 14, 5, 2); c.fillStyle = C_IN; c.fill();
    c.restore();
    W5.glow(c, tip.x, tip.y, 22, C_IN, 0.85);
  }
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  function seg(c, p0, p1, col, lw, arrowAt, fade) {
    const v = sub(p1, p0), L0 = len(v); if (L0 < 1) return;
    const u = mul(v, 1 / L0);
    c.save(); c.lineCap = 'round'; c.lineWidth = lw || 3.5;
    let st = col;
    if (fade) { const g = c.createLinearGradient(p0.x, p0.y, p1.x, p1.y); g.addColorStop(0, col); g.addColorStop(0.62, col); g.addColorStop(1, W5.rgba(col, 0.06)); st = g; }
    c.strokeStyle = st; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
    if (arrowAt != null && L0 > arrowAt * L0 + 12) head(c, add(p0, mul(u, arrowAt * L0)), u, col, 10);
    c.restore();
  }
  function normal(c, P0, n, h, lw) {
    const q = add(P0, mul(n, h));
    c.save(); c.setLineDash([9, 7]); c.strokeStyle = C_NRM; c.lineWidth = lw || 2.5;
    c.beginPath(); c.moveTo(P0.x, P0.y); c.lineTo(q.x, q.y); c.stroke(); c.restore();
  }
  function angArc(c, P0, ua, ub, rad, col, lw) {
    const a1 = Math.atan2(ua.y, ua.x);
    let dl = Math.atan2(ub.y, ub.x) - a1;
    while (dl > Math.PI) dl -= TAU; while (dl <= -Math.PI) dl += TAU;
    c.save();
    c.fillStyle = W5.rgba(col, 0.16); c.beginPath(); c.moveTo(P0.x, P0.y); c.arc(P0.x, P0.y, rad, a1, a1 + dl, dl < 0); c.closePath(); c.fill();
    c.strokeStyle = col; c.lineWidth = lw || 3; c.beginPath(); c.arc(P0.x, P0.y, rad, a1, a1 + dl, dl < 0); c.stroke();
    c.restore();
  }
  function wedgeSpot(P0, ua, ub, w, h, mg, r0, r1) {
    const sab = Math.sign(cross(ua, ub)); if (!sab) return null;
    const m = unit(add(ua, ub));
    for (let r = r0; r <= r1; r += 2) {
      const C = add(P0, mul(m, r)); let ok = true;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        const v = sub(V(C.x + sx * w / 2, C.y + sy * h / 2), P0);
        if (cross(ua, v) * sab < mg || cross(v, ub) * sab < mg) ok = false;
      }
      if (ok) return C;
    }
    return null;
  }
  function wedgeNum(c, P0, ua, ub, str, col, r0, r1) {
    const w = W5.tw(c, str, 26, true) + 6, C = wedgeSpot(P0, ua, ub, w, 30, 9, r0, r1);
    if (C) UI.lab(c, str, C.x, C.y, col, 26, 'center', true);
  }
  /* 粗糙表面（鏡子座標系裡的折線，轉 β 畫出） */
  function roughSurf(c, g) {
    const pts = [V(-HL, 3)];
    g.facets.forEach((f, i) => {
      const A = rot(sub(f.A, OV), -g.b), B = rot(sub(f.B, OV), -g.b), p = pts[pts.length - 1];
      pts.push(V((p.x + A.x) / 2, BUMP[i])); pts.push(A); pts.push(B);
    });
    const p = pts[pts.length - 1]; pts.push(V((p.x + HL) / 2, BUMP[5])); pts.push(V(HL, 2));
    c.save(); c.translate(O.x, O.y); c.rotate(g.b);
    c.beginPath(); c.moveTo(-HL, 30); pts.forEach(q => c.lineTo(q.x, q.y)); c.lineTo(HL, 30); c.closePath();
    c.fillStyle = '#3d5249'; c.fill(); c.save(); c.clip();
    c.strokeStyle = 'rgba(163,184,176,0.55)'; c.lineWidth = 2; c.beginPath();
    for (let x = -HL; x <= HL + 40; x += 13) { c.moveTo(x, -12); c.lineTo(x - 40, 34); } c.stroke(); c.restore();
    c.strokeStyle = '#d7e3de'; c.lineWidth = 3.5; c.lineJoin = 'round'; c.beginPath();
    pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke();
    c.restore();
  }

  const sgd = S => Object.assign({}, SEG, { idx: S.rough ? 1 : 0, col: C_IN, label: T('表面', 'Surface'), opts: [T('平滑鏡面', 'Smooth'), T('粗糙表面', 'Rough')] });
  const deg = v => Math.round(v) + '°';

  function draw(c, S) {
    const g = geo(S);
    if (!S.rough) {
      c.save(); c.translate(O.x, O.y); c.rotate(g.b); mirror(c, -HL, HL, 0); c.restore();
      normal(c, OV, g.n, 150);
      angArc(c, OV, g.n, mul(g.d, -1), 52, C_AI); angArc(c, OV, g.n, g.r, 60, C_AR);
      seg(c, g.L, OV, C_IN, 3.5, 0.5);
      seg(c, OV, add(OV, mul(g.r, clipLen(OV, g.r, 340))), C_OUT, 3.5, 0.55);
      wedgeNum(c, OV, g.n, mul(g.d, -1), deg(g.ai), C_AI, 70, 150);
      wedgeNum(c, OV, g.n, g.r, deg(g.ar), C_AR, 70, 150);
      W5.glow(c, O.x, O.y, 18, COL.white, 0.6);
    } else {
      roughSurf(c, g);
      g.facets.forEach(f => {
        normal(c, f.F, f.n, 58, 2.2);
        seg(c, sub(f.F, mul(g.d, S.R)), f.F, C_IN, 2.6, 0.5);
        seg(c, f.F, add(f.F, mul(f.r, clipLen(f.F, f.r, 230))), C_OUT, 2.6, 0.55, true);
        angArc(c, f.F, f.n, mul(g.d, -1), 22, C_AI, 2.5); angArc(c, f.F, f.n, f.r, 22, C_AR, 2.5);
      });
    }
    laser(c, sub(g.L, mul(g.d, -0)), g.d);
    /* 讀數 */
    c.save(); c.fillStyle = 'rgba(11,26,21,0.88)'; W5.rr(c, 16, 14, 236, S.rough ? 76 : 112, 12); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.3)'; c.stroke(); c.restore();
    if (!S.rough) {
      UI.lab(c, T('入射角 ', 'Incidence ') + deg(g.ai), 32, 38, C_AI, 24, 'left');
      UI.lab(c, T('反射角 ', 'Reflection ') + deg(g.ar), 32, 72, C_AR, 24, 'left');
      UI.lab(c, T('鏡子傾斜 ', 'Mirror tilt ') + deg(S.beta), 32, 106, C_DIM, 22, 'left');
    } else {
      UI.lab(c, T('每一小面法線不同', 'Each facet tilts'), 32, 38, C_DIM, 22, 'left');
      UI.lab(c, T('→ 光射向四面八方', '→ light scatters'), 32, 70, C_OUT, 22, 'left');
    }
    /* 把手：鏡子右端（轉動）、雷射筆尾端 */
    const MH = add(OV, mul(g.t, HD)), LH = add(g.L, mul(g.d, -86));
    UI.handle(c, MH.x, MH.y, '#c9d6d0', null, null, S.drag && S.drag.what === 'mir', S.hover === 'mir', 'ud');
    UI.lab(c, T('轉鏡子', 'Turn mirror'), MH.x + 30, MH.y + (g.t.y > 0.3 ? -40 : 44), '#c9d6d0', 22, 'center');
    UI.handle(c, LH.x, LH.y, C_IN, null, null, S.drag && S.drag.what === 'las', S.hover === 'las', 'lrud');
    if (g.d.y > 0.2 && LH.y <= 60) { const lr = LH.x < 800; UI.lab(c, T('雷射筆', 'Laser'), LH.x + (lr ? 40 : -40), LH.y, C_IN, 22, lr ? 'left' : 'right'); }
    else UI.lab(c, T('雷射筆', 'Laser'), Math.max(60, Math.min(900, LH.x)), g.d.y > 0.2 ? LH.y - 40 : LH.y + 44, C_IN, 22);
    UI.segs(c, sgd(S));
  }

  /* ═════ 指標 ═════ */
  function setBeta(S, b) { S.beta = Math.round(clamp(b, Math.max(-BMAX, S.phi - AIMAX), Math.min(BMAX, S.phi + AIMAX))); }
  function setLaser(S, x, y) {
    const v = sub(V(x, y), OV);
    let ph = Math.atan2(v.x, -v.y) / DEG;
    S.phi = Math.round(clamp(ph, Math.max(-PHMAX, S.beta - AIMAX), Math.min(PHMAX, S.beta + AIMAX)));
    S.R = Math.round(clamp(len(v), RMIN, RMAX));
  }
  function hit(S, x, y) {
    const si = UI.segHit(sgd(S), x, y); if (si >= 0) return { what: 'surf', idx: si };
    const g = geo(S), P = V(x, y);
    const MH = add(OV, mul(g.t, HD)), LH = add(g.L, mul(g.d, -86));
    const cands = [['mir', len(sub(P, MH))], ['las', len(sub(P, LH))]].filter(q => q[1] <= UI.HIT).sort((a, b) => a[1] - b[1]);
    if (cands.length) return { what: cands[0][0], off: sub(P, cands[0][0] === 'las' ? g.L : OV) };
    /* 雷射本體（沿筆身 0～70 px 內） */
    const w = sub(P, g.L), along = -dot(w, g.d), perp = Math.abs(cross(w, g.d));
    if (along > -20 && along < 90 && perp < 26) return { what: 'las', off: w };
    /* 鏡子本體（離中心 40 px 以外才轉） */
    const lt = dot(sub(P, OV), g.t), ln = Math.abs(dot(sub(P, OV), g.n));
    if (Math.abs(lt) > 40 && Math.abs(lt) <= HL + 20 && ln < 30) return { what: 'mir' };
    return null;
  }
  function move(S, d, x, y) {
    const before = [S.beta, S.phi, S.R, S.rough].join();
    if (d.what === 'surf') { const i = UI.segHit(sgd(S), x, SEG.y); if (i >= 0) S.rough = i === 1; }
    else if (d.what === 'mir') { const v = sub(V(x, y), OV); let a = Math.atan2(v.y, v.x) / DEG; if (v.x < 0) a = wrap(a + 180); setBeta(S, a); }
    else if (d.what === 'las') setLaser(S, x - d.off.x, y - d.off.y);
    return [S.beta, S.phi, S.R, S.rough].join() !== before;
  }
  const pointer = (S, type, x, y, e) => UI.pointer(S, type, x, y, e, hit, move);

  function result(S) {
    const g = geo(S);
    if (S.rough) {
      return `<div>${T('粗糙表面：每一小面都遵守<b class="lw-c">入射角</b>＝<b class="lw-ok">反射角</b>，但各面的法線方向不同。', 'Rough surface: every facet obeys <b class="lw-c">incidence</b> = <b class="lw-ok">reflection</b>, but the normals point different ways.')}</div>`
        + `<div><span class="lw-p">${T('平行光打上去 → 反射光射向四面八方（漫反射）', 'Parallel light → scattered in all directions (diffuse reflection)')}</span></div>`
        + `<div>${T('換回「平滑鏡面」比一比：反射光只往一個方向。', 'Switch back to "Smooth": the light goes one way only.')}</div>`;
    }
    const l1 = T(`<span class="lw-c">入射角 <b>${deg(g.ai)}</b></span>＝<span class="lw-ok">反射角 <b>${deg(g.ar)}</b></span>（都從白色虛線法線量起）`,
      `<span class="lw-c">Incidence <b>${deg(g.ai)}</b></span> = <span class="lw-ok">reflection <b>${deg(g.ar)}</b></span> (both measured from the dashed normal)`);
    let l2;
    if (S.last === 'mir' && S.m0 != null && S.beta !== S.m0) {
      const db = S.beta - S.m0, dp = wrap(g.psi - S.p0);
      l2 = T(`鏡子剛才轉了 <b>${Math.abs(db)}°</b>，反射光轉了 <b class="lw-p">${Math.round(Math.abs(dp))}°</b>（鏡子轉 θ，反射光轉 2θ）`,
        `The mirror turned <b>${Math.abs(db)}°</b>, the reflected ray turned <b class="lw-p">${Math.round(Math.abs(dp))}°</b> (mirror θ → ray 2θ)`);
    } else l2 = T('鏡子轉 θ，反射光轉 2θ：拖鏡子右端的把手試試。', 'Turn the mirror by θ and the reflected ray turns 2θ: try the handle at its right end.');
    let l3;
    if (S.last === 'las' && S.a0 != null && Math.round(S.a0) !== Math.round(g.ai))
      l3 = T(`雷射越斜（離法線越遠），入射角越大，反射角也一樣大（剛才：${deg(S.a0)} → ${deg(g.ai)}）`, `The more slanted the laser, the bigger both angles (${deg(S.a0)} → ${deg(g.ai)})`);
    else if (S.last === 'las') l3 = T('雷射越斜（離法線越遠），入射角越大，反射角也一樣大', 'The more slanted the laser, the bigger both angles');
    else if (S.last === 'mir') l3 = T('雷射不動、只轉鏡子：入射角、反射角一起變，永遠相等', 'Laser fixed, mirror turned: both angles change together and stay equal');
    else if (S.last === 'surf') l3 = T('平滑鏡面：法線只有一個方向，反射光只往一邊走', 'Smooth mirror: one normal, so the light goes one way');
    else l3 = '<span class="lw-y">' + T('拖拖看：雷射筆、鏡子的把手，再切換表面', 'Try dragging the laser and the mirror handle, then switch the surface') + '</span>';
    return `<div>${l1}</div><div>${l2}</div><div>${l3}</div>`;
  }

  const fresh = () => Object.assign({ drag: null, hover: null, last: null, m0: null, p0: null, a0: null }, INIT);
  const api = make({
    key: 'reflect', tab: 'reflect',
    titleZh: '動手做：轉鏡子、移雷射', titleEn: 'Try it: turn the mirror, move the laser',
    subZh: '拖雷射筆改變射向，拖鏡子右端的把手轉動鏡子，看入射角、反射角怎麼變；也可以換成粗糙表面。',
    subEn: 'Drag the laser to change its aim and the handle at the mirror\'s right end to turn it. Watch both angles; try the rough surface too.',
    tipZh: '想想看：鏡子轉 10°，反射光會轉幾度？', tipEn: 'Think: if the mirror turns 10°, how far does the reflected ray turn?',
    init() { const S = fresh(); S.onStart = (s) => { const g = geo(s); s.m0 = s.beta; s.p0 = g.psi; s.a0 = g.ai; }; return S; }, touchNone: true,
    controls(S) { return [{ kind: 'buttons', items: [{ id: 'reset', zh: '↺ 重設', en: '↺ Reset', on() { Object.assign(S, fresh()); } }] }]; },
    pointer, step() { return false; }, draw, result,
    snapshot(S) { const g = geo(S); return { beta: S.beta, phi: S.phi, R: S.R, rough: S.rough, ai: +g.ai.toFixed(2), ar: +g.ar.toFixed(2), psi: +g.psi.toFixed(2), last: S.last }; }
  });
  document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });

  function check() {
    const S = api.S, keep = Object.assign({}, S), out = [];
    const ok = (name, c, d) => out.push({ name, ok: !!c, detail: d == null ? '' : String(d) });
    const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
    try {
      let worst = 0;
      for (let b = -40; b <= 40; b += 5) for (let p = -85; p <= 85; p += 5) {
        if (Math.abs(p - b) > AIMAX) continue;
        Object.assign(S, { beta: b, phi: p }); const g = geo(S);
        worst = Math.max(worst, Math.abs(g.ai - g.ar), Math.abs(g.ai - Math.abs(p - b)));
      }
      ok('所有角度：入射角＝反射角＝|雷射角−鏡角|（誤差 < 0.001°）', worst < 1e-3, worst);
      Object.assign(S, INIT); let g0 = geo(S);
      ok('初始：入射角 40°＝反射角 40°', near(g0.ai, 40) && near(g0.ar, 40));
      ok('反射光在法線另一側', cross(g0.n, mul(g0.d, -1)) * cross(g0.n, g0.r) < 0);
      let rotOk = true;
      [[0, 10], [0, -15], [-20, 20], [5, 35]].forEach(q => {
        Object.assign(S, { phi: -40, beta: q[0] }); const a = geo(S).psi; S.beta = q[1]; const b2 = geo(S).psi;
        if (!near(Math.abs(wrap(b2 - a)), 2 * Math.abs(q[1] - q[0]), 1e-6)) rotOk = false;
      });
      ok('鏡子轉 θ → 反射光轉 2θ', rotOk);
      Object.assign(S, INIT, { last: 'mir', m0: 0, p0: geo(Object.assign({}, S, { beta: 0 })).psi }); S.beta = 10;
      const t = result(S).replace(/<[^>]+>/g, '');
      ok('結果框：轉 10°、反射光 20°、角度一致', /10°/.test(t) && /20°/.test(t) && t.indexOf(deg(geo(S).ai)) >= 0, t);
      S.rough = true; const gr = geo(S);
      ok('粗糙：每一小面入射角＝反射角', gr.facets.every(f => near(f.ai, f.ar, 1e-6)));
      const dirs = gr.facets.map(f => Math.atan2(f.r.y, f.r.x) / DEG);
      ok('粗糙：反射光方向散開 > 40°', Math.max(...dirs) - Math.min(...dirs) > 40, dirs.map(Math.round));
      ok('平滑：只有一個反射方向', new Set([0, 1, 2].map(() => geo(Object.assign({}, S, { rough: false })).psi.toFixed(6))).size === 1);
      Object.assign(S, INIT); setBeta(S, 99); ok('鏡子傾角夾在 40°', S.beta === 40); setBeta(S, -99); ok('鏡子傾角夾在 −40°', S.beta === -40);
      Object.assign(S, INIT, { beta: 40 }); setLaser(S, 50, 400); ok('雷射不能跑到鏡子背面（入射角 ≤ 82°）', Math.abs(S.phi - S.beta) <= AIMAX && geo(S).ai <= AIMAX + 1e-9, S.phi);
      setLaser(S, O.x, O.y - 999); ok('雷射距離夾在 280', S.R === RMAX);
      Object.assign(S, INIT);
      ok('亂拖 400 次仍守住限制', UI.fuzz(S, 400, pointer, s => Math.abs(s.beta) <= BMAX && Math.abs(s.phi) <= PHMAX && Math.abs(s.phi - s.beta) <= AIMAX && s.R >= RMIN && s.R <= RMAX) === 0);
    } catch (e) { ok('例外', false, e && e.message); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null });
    try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  }
  window.OB1ReflectLab = { check, S: api.S, geo: () => geo(api.S) };
})();
