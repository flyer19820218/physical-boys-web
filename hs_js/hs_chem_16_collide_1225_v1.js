/* hs_chem_16 Animation: 碰撞學說與接觸面積 (cvs-collide, 960 × 540)
   步驟 1～3 用同一個反應：CO ＋ NO₂ → CO₂ ＋ NO；步驟 4、5 用同一套方塊投影 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pink, clamp, phase, lerp, rgba, fitText, line, vec, dot, circ, ball, box, mount} = window.C01;

  const DUR = [9, 8, 8, 9, 9];
  const ease = v => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };

  function withAlpha(c, a, fn) {
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha *= clamp(a);
    fn();
    c.restore();
  }

  function frame(c, title, footer) {
    fitText(c, title, 480, 46, 30, w, 900);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fitText(c, footer, 480, 500, 26, y, 890);
  }

  /* ── 1 要先撞到 ──
     載入時先把整段運動算好（彈性碰撞、整數亂數，每台電腦結果相同），draw 只查表 */
  const BOX = {x: 40, z: 88, w: 560, h: 360}, R = 15, FAST = 200, DT = 1 / 120;
  const SIM = (() => {
    let seed = 330;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const P = [];
    for (let i = 0; i < 16; i++) {
      const sp = 60 + 120 * rnd(), ux = rnd() - 0.5, uz = rnd() - 0.5, m = Math.sqrt(ux * ux + uz * uz) || 1;
      P.push({x: BOX.x + 70 + (i % 4) * 140, z: BOX.z + 50 + Math.floor(i / 4) * 86, vx: ux / m * sp, vz: uz / m * sp, kind: (i + Math.floor(i / 4)) % 2});
    }
    const start = P.map(q => q.kind), frames = [], hits = [];
    const last = Math.ceil(DUR[0] * 0.75 / DT);
    for (let f = 0; f <= last; f++) {
      frames.push(P.map(q => [q.x, q.z]));
      P.forEach(q => {
        q.x += q.vx * DT;
        q.z += q.vz * DT;
        if (q.x < BOX.x + R) q.vx = Math.abs(q.vx);
        if (q.x > BOX.x + BOX.w - R) q.vx = -Math.abs(q.vx);
        if (q.z < BOX.z + R) q.vz = Math.abs(q.vz);
        if (q.z > BOX.z + BOX.h - R) q.vz = -Math.abs(q.vz);
      });
      for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) {
        const A = P[i], B = P[j], dx = B.x - A.x, dz = B.z - A.z, L = Math.sqrt(dx * dx + dz * dz);
        if (L >= 2 * R) continue;
        const nx = dx / L, nz = dz / L, vn = (A.vx - B.vx) * nx + (A.vz - B.vz) * nz;
        if (vn <= 0) continue;
        A.vx -= vn * nx; A.vz -= vn * nz;
        B.vx += vn * nx; B.vz += vn * nz;
        const facing = rnd() < 0.6;      /* 方向對不對：這一步只當作機率 */
        const react = A.kind + B.kind === 1 && A.kind < 2 && B.kind < 2 && vn > FAST && facing;
        if (react) A.kind = B.kind = 2;
        hits.push({f: f + 1, i, j, x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, react});
      }
    }
    return {start, frames, hits, last};
  })();

  function many(c, p) {
    const f = phase(p, 0.02, 0.77) * SIM.last, i0 = Math.floor(f), i1 = Math.min(SIM.last, i0 + 1);
    const kind = SIM.start.slice(), done = SIM.hits.filter(h => h.f <= f);
    done.forEach(h => { if (h.react) kind[h.i] = kind[h.j] = 2; });
    box(c, BOX.x, BOX.z, BOX.w, BOX.h, d, '#132f27', 12, 2.5);
    kind.forEach((q, i) => {
      const A = SIM.frames[i0][i], B = SIM.frames[i1][i];
      ball(c, lerp(A[0], B[0], f - i0), lerp(A[1], B[1], f - i0), R, [pink, b, g][q]);
    });
    /* 粒子停下後，最後幾圈波紋照常淡掉 */
    const rest = Math.max(0, p - 0.77) * DUR[0];
    c.save();
    c.beginPath();
    c.rect(BOX.x + 2, BOX.z + 2, BOX.w - 4, BOX.h - 4);
    c.clip();
    done.forEach(h => {
      const a = ((f - h.f) * DT + rest) / (h.react ? 0.6 : 0.35);
      if (a >= 1) return;
      withAlpha(c, 1 - a, () => {
        circ(c, h.x, h.z, h.react ? 24 + 30 * a : 20 + 14 * a, h.react ? y : w, h.react ? 6 : 2.5);
      });
    });
    c.restore();

    box(c, 624, 88, 300, 360, rgba(d, 0.4), '#132f27', 14, 2);
    [['CO', pink, 652], ['NO₂', b, 736]].forEach(([s, col, x]) => {
      dot(c, x, 116, col, 9);
      fitText(c, s, x + 16, 116, 23, col, 60, 'left');
    });
    dot(c, 652, 150, g, 9);
    fitText(c, tr('生成物 CO₂、NO', 'Products CO₂, NO'), 668, 150, 23, g, 246, 'left');
    line(c, 640, 174, 908, 174, rgba(d, 0.35), 2);
    fitText(c, tr('碰撞次數', 'Collisions'), 648, 204, 25, w, 170, 'left');
    fitText(c, String(done.length), 900, 204, 36, w, 80, 'right');
    fitText(c, tr('發生反應', 'Reactions'), 648, 246, 25, y, 170, 'left');
    fitText(c, String(done.filter(h => h.react).length), 900, 246, 36, y, 80, 'right');
    /* 每次碰撞留下一點，黃點＝有反應 */
    done.forEach((h, i) => dot(c, 660 + (i % 10) * 25.4, 286 + Math.floor(i / 10) * 25, h.react ? y : rgba(d, 0.5), h.react ? 10 : 7));
    fitText(c, tr('一點 ＝ 一次碰撞', '1 dot = 1 collision'), 774, 426, 22, d, 280);
  }

  /* ── 分子：C 灰、O 橘、N 青 ── */
  const ATOM = {C: [d, 25], O: [o, 28], N: [b, 26]};
  const BOND = 46;
  function molecule(c, list, s) {
    for (let i = 1; i < list.length; i++) line(c, list[0][1], list[0][2], list[i][1], list[i][2], w, 9 * s);
    list.slice().reverse().forEach(([el, x, z]) => ball(c, x, z, ATOM[el][1] * s, ATOM[el][0], el));
  }
  const DX = Math.cos(46 * Math.PI / 180) * BOND, DZ = Math.sin(46 * Math.PI / 180) * BOND;       /* O–N–O 夾角 134° */
  const HX = Math.cos(67 * Math.PI / 180) * BOND, HZ = Math.sin(67 * Math.PI / 180) * BOND;

  /* t：以「撞到的瞬間」為 0；兩分子各以 v 靠近。react＝O 轉移 */
  function rightWay(c, X, Z, s, t, v, react, HOLD) {
    const gap = 53 * s, B = BOND * s;
    if (t < 0 || !react) {
      const e = Math.abs(t) * v, C = X - e, T = X + gap + e, N = T + B;
      molecule(c, [['C', C, Z], ['O', C - B, Z]], s);
      molecule(c, [['N', N, Z], ['O', T, Z], ['O', N + DX * s, Z + DZ * s]], s);
      return;
    }
    const m = clamp(t / HOLD), e = Math.max(0, t - HOLD) * v;
    const C = X - e, T = C + lerp(gap, B, ease(m)), N = X + gap + B + 10 * s * ease(m) + e;
    if (m < 1) line(c, X, Z, N, Z, y, 5, true);
    molecule(c, [['N', N, Z], ['O', N + DX * s, Z + DZ * s]], s);
    molecule(c, [['C', C, Z], ['O', C - B, Z], ['O', T, Z]], s);
  }

  function wrongWay(c, X, Z, s, t, v) {
    const e = Math.abs(t) * v, O = X - e, N = X + 54 * s + e;
    molecule(c, [['C', O - BOND * s, Z], ['O', O, Z]], s);
    molecule(c, [['N', N, Z], ['O', N + HX * s, Z - HZ * s], ['O', N + HX * s, Z + HZ * s]], s);
  }

  function burst(c, x, z, t, col, T) {
    if (t < 0 || t >= T) return;
    withAlpha(c, 1 - t / T, () => circ(c, x, z, 34 + 46 * t / T, col, 5));
  }

  const LANES = [80, 270], LH = 178;

  /* ── 2 能量要夠：同樣方向，速度 1：2，碰撞能量 1：4 ── */
  function energy(c, p) {
    const u = Math.min(p, 0.84) * DUR[1];
    [{hit: 2.05, end: 3.5, v: 78, react: false, E: 0.4, col: d,
      s: tr('慢的碰撞', 'Slow collision'), r: tr('彈開，沒有反應', 'Bounce, no reaction')},
    {hit: 4.95, end: 6.6, v: 156, react: true, E: 1.6, col: g,
      s: tr('快的碰撞', 'Fast collision'), r: tr('反應：CO₂ ＋ NO', 'Reacts: CO₂ + NO')}].forEach((L, i) => {
      const top = LANES[i], Z = top + 108, X = 290, s = 0.86;
      const t0 = L.hit - 135 / L.v;                 /* 兩列都從同樣距離出發 */
      const t = clamp(u, t0, L.end) - L.hit;
      box(c, 40, top, 880, LH, rgba(i ? g : d, 0.5), '#132f27', 14, 2);
      withAlpha(c, i && u < t0 ? 0.45 : 1, () => {
        fitText(c, L.s, 60, top + 26, 25, i ? g : w, 300, 'left');
        rightWay(c, X, Z, s, t, L.react && t > 0 ? 88 : L.v, L.react, 0.32);
        if (t < 0 || !L.react) {
          const e = Math.abs(t) * L.v, len = L.v * 0.42, sg = t < 0 ? 1 : -1, zz = Z - 42;
          const xa = X - e - 20, xb = X + 85 + e;
          vec(c, xa - sg * len / 2, zz, xa + sg * len / 2, zz, y, 4);
          vec(c, xb + sg * len / 2, zz, xb - sg * len / 2, zz, y, 4);
        }
        burst(c, X + 22, Z, t, L.react ? y : w, 0.5);

        const q = ease(clamp((t + 0.25) / 0.5)), x = 672, zb = top + 56;
        fitText(c, tr('碰撞能量', 'Collision energy'), x, top + 28, 23, w, 230, 'left');
        box(c, x, zb, 224, 30, rgba(d, 0.7), '#0b1a15', 6, 2);
        if (q > 0) box(c, x + 2, zb + 3, 120 * L.E * q, 24, null, L.react ? y : o, 4);
        line(c, x + 120, zb - 8, x + 120, zb + 40, w, 3, true);
        fitText(c, tr('活化能', 'Activation energy'), x + 120, zb + 56, 22, w, 230);
        withAlpha(c, clamp((t - 0.35) / 0.4), () => fitText(c, L.r, x + 112, top + 150, 26, L.react ? g : o, 238));
      });
    });
  }

  /* ── 3 方向要對：兩列速度相同 ── */
  function facing(c, p) {
    const u = Math.min(p, 0.84) * DUR[2], v = 95;
    [{hit: 1.75, end: 3.1}, {hit: 4.75, end: 6.4}].forEach((L, i) => {
      const top = LANES[i], Z = top + 108, X = 300, t0 = L.hit - 1.4;
      const t = clamp(u, t0, L.end) - L.hit;
      box(c, 40, top, 880, LH, rgba(i ? g : o, 0.5), '#132f27', 14, 2);
      withAlpha(c, i && u < t0 ? 0.45 : 1, () => {
        fitText(c, i ? tr('方向對：CO 的 C 碰到 NO₂ 的 O', 'Right: C of CO meets an O of NO₂') : tr('方向不對：CO 的 O 碰到 NO₂ 的 N', 'Wrong: O of CO meets N of NO₂'),
          60, top + 24, 24, i ? g : o, 560, 'left');
        if (i) rightWay(c, X, Z, 0.88, t, v * (t > 0 ? 0.8 : 1), true, 0.5);
        else wrongWay(c, X, Z, 0.88, t, v);
        burst(c, X + 27, Z, t, i ? y : w, 0.5);
        line(c, 668, top + 20, 668, top + LH - 20, rgba(d, 0.35), 2);
        fitText(c, tr('碰撞能量足夠', 'Enough energy'), 794, top + 40, 23, w, 236);
        withAlpha(c, clamp((t - 0.45) / 0.4), () => {
          fitText(c, i ? 'CO₂ ＋ NO' : tr('彈開', 'Bounce'), 794, top + 92, 34, i ? g : o, 236);
          fitText(c, i ? tr('O 轉移到 C 上', 'O moves over to C') : tr('沒有反應', 'No reaction'), 794, top + 138, 24, w, 236);
        });
      });
    });
  }

  /* ── 方塊投影：平行投影，X 右、Y 上、Z 朝向觀眾；邊長 1 ── */
  const PITCH = 0.5, SP = Math.sin(PITCH), CP = Math.cos(PITCH);
  function camera(cx, cz, S, yaw) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const depth = ([X, Y, Z]) => Y * SP + (Z * cy - X * sy) * CP;
    const at = ([X, Y, Z]) => [cx + (X * cy + Z * sy) * S, cz - (Y * CP - (Z * cy - X * sy) * SP) * S];
    return {depth, at};
  }

  function poly(c, cam, pts, fill, stroke, lw) {
    c.beginPath();
    pts.forEach((q, i) => {
      const [X, Z] = cam.at(q);
      if (i) c.lineTo(X, Z); else c.moveTo(X, Z);
    });
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.lineJoin = 'round';
    c.stroke();
  }

  /* cuts：[{axis, at, slide 刀面推入 0..1, open 分開 0..1}]，at 是切面位置 −0.5..0.5 */
  function cutCube(c, cam, cuts, GAP) {
    const live = cuts.filter(q => q.slide >= 1), knife = cuts.find(q => q.slide > 0 && q.open < 1);
    const spans = [0, 1, 2].map(ax => {
      const cs = live.filter(q => q.axis === ax).sort((m, n) => m.at - n.at);
      const tot = cs.reduce((m, q) => m + q.open, 0), edge = [-0.5, ...cs.map(q => q.at), 0.5];
      let sh = -tot / 2;
      const list = [];
      for (let i = 0; i < edge.length - 1; i++) {
        if (i) sh += cs[i - 1].open;
        list.push({lo: edge[i], hi: edge[i + 1], off: sh * GAP, nl: i > 0, nh: i < edge.length - 2});
      }
      const unit = [0, 0, 0];
      unit[ax] = 1;
      return cam.depth(unit) > 0 ? list : list.reverse();     /* 由遠到近，巢狀走訪即正確遮擋 */
    });
    const A = knife ? knife.axis : 0, B = (A + 1) % 3, C = (A + 2) % 3;
    const plane = () => {
      const sp = spans[A].find(q => q.lo === knife.at) || null;
      const pos = sp ? knife.at + sp.off - GAP * knife.open / 2 : knife.at;
      const put = (m, n) => {
        const q = [0, 0, 0];
        q[A] = pos;
        q[B] = m;
        q[C] = n;
        const s = (1 - ease(knife.slide)) * 0.9;
        q[A === 1 ? 0 : 1] += s;
        return q;
      };
      withAlpha(c, clamp(knife.slide * 3) * (1 - knife.open), () =>
        poly(c, cam, [put(-0.68, -0.68), put(0.68, -0.68), put(0.68, 0.68), put(-0.68, 0.68)], rgba(w, 0.32), w, 2));
    };
    const piece = r => {
      for (let ax = 0; ax < 3; ax++) [-1, 1].forEach(sg => {
        const nv = [0, 0, 0];
        nv[ax] = sg;
        const dp = cam.depth(nv);
        if (dp <= 0.001) return;
        const m = (ax + 1) % 3, n = (ax + 2) % 3;
        const pts = [['lo', 'lo'], ['hi', 'lo'], ['hi', 'hi'], ['lo', 'hi']].map(([e, f]) => {
          const q = [0, 0, 0];
          q[ax] = (sg > 0 ? r[ax].hi : r[ax].lo) + r[ax].off;
          q[m] = r[m][e] + r[m].off;
          q[n] = r[n][f] + r[n].off;
          return q;
        });
        const fresh = sg > 0 ? r[ax].nh : r[ax].nl;
        const shade = ax === 1 ? 0.92 : 0.5 + 0.36 * dp;
        poly(c, cam, pts, W5.mix('#0d201a', fresh ? y : '#3f9fc4', shade), fresh ? '#fff6cf' : '#bfeaff', 2);
      });
    };
    let passed = false;
    spans[A].forEach(sa => {
      /* 刀面畫在它兩側的方塊之間；還沒切開時畫在整塊之前 */
      if (knife && !passed) {
        const u = [0, 0, 0];
        u[A] = 1;
        const beyond = cam.depth(u) > 0 ? sa.lo >= knife.at : sa.hi <= knife.at;
        if (beyond) {
          plane();
          passed = true;
        }
      }
      spans[B].forEach(sb => spans[C].forEach(sc => {
        const r = [];
        r[A] = sa;
        r[B] = sb;
        r[C] = sc;
        piece(r);
      }));
    });
    if (knife && !passed) plane();
  }

  function square(c, x, z, s, col, a = 1) {
    withAlpha(c, a, () => box(c, x - s / 2, z - s / 2, s, s, '#fff6cf', col, 4, 2));
  }

  /* ── 4 切出新面：三刀切成 8 塊，轉一圈看每一面 ── */
  function split(c, p) {
    const T = [0.05, 0.28, 0.51];
    const cuts = [0, 2, 1].map((axis, i) => ({axis, at: 0, slide: phase(p, T[i], T[i] + 0.08), open: ease(phase(p, T[i] + 0.08, T[i] + 0.16))}));
    const yaw = -0.62 + Math.PI * 2 * ease(phase(p, 0.03, 0.84));
    cutCube(c, camera(270, 248, 152, yaw), cuts, 0.26);
    const n = cuts.filter(q => q.open > 0.5).length;
    fitText(c, tr((1 << n) + ' 塊，總體積不變', (1 << n) + (n ? ' pieces' : ' piece') + ', same total volume'), 270, 438, 25, w, 440);

    box(c, 520, 84, 404, 364, rgba(d, 0.4), '#132f27', 14, 2);
    fitText(c, tr('原來的面：6', 'Original faces: 6'), 546, 114, 25, b, 350, 'left');
    for (let i = 0; i < 6; i++) square(c, 572 + i * 60, 160, 46, '#3f9fc4');
    let got = 0;
    for (let i = 0; i < 6; i++) {
      const kth = Math.floor(i / 2), q = phase(p, T[kth] + 0.12 + (i % 2) * 0.02, T[kth] + 0.2 + (i % 2) * 0.02), f = ease(q);
      box(c, 549 + i * 60, 231, 46, 46, rgba(y, 0.35), null, 4, 2);
      if (q >= 1) got++;
      if (q > 0) square(c, lerp(290, 572 + i * 60, f), lerp(260, 254, f), 46, y, q * 4);
    }
    fitText(c, tr('切出的新面：' + got, 'New faces: ' + got), 546, 208, 25, y, 350, 'left');
    fitText(c, tr('每切一刀，多 2 單位的面', 'Each cut adds 2 units of face'), 722, 306, 24, w, 370);
    line(c, 546, 332, 898, 332, rgba(d, 0.4), 2);
    fitText(c, tr('總表面積', 'Total surface area'), 722, 358, 24, w, 370);
    fitText(c, tr((6 + got) + ' 單位', (6 + got) + ' units'), 722, 408, 42, got === 6 ? y : w, 340);
  }

  /* ── 5 面積倍數：3 份、2 份、1 份 ── */
  function times(c, p) {
    const T = [0.04, 0.17, 0.32];
    const cuts = [[0, -1 / 6], [0, 1 / 6], [2, 0]].map(([axis, at], i) =>
      ({axis, at, slide: phase(p, T[i], T[i] + 0.06), open: ease(phase(p, T[i] + 0.06, T[i] + 0.12))}));
    const cam = camera(248, 252, 162, -0.62);
    cutCube(c, cam, cuts, 0.26);

    /* 三個方向的箭頭沿著方塊外側 */
    const ox = 0.5 + 0.26 * (cuts[0].open + cuts[1].open) / 2, oz = 0.5 + 0.13 * cuts[2].open;
    const rows = [
      {s: tr('長', 'Length'), col: o, part: 3, cut: 2, a: [-ox, -0.62, oz + 0.14], z: [ox, -0.62, oz + 0.14], dx: -26, dz: 26, t: 0.3},
      {s: tr('寬', 'Width'), col: g, part: 2, cut: 1, a: [ox + 0.14, -0.62, oz], z: [ox + 0.14, -0.62, -oz], dx: 38, dz: 24, t: 0.45},
      {s: tr('高', 'Height'), col: pink, part: 1, cut: 0, a: [-ox - 0.14, -0.5, oz], z: [-ox - 0.14, 0.5, oz], dx: -4, dz: 0, t: 0.52}
    ];
    rows.forEach((r, i) => {
      const A = cam.at(r.a), B = cam.at(r.z);
      vec(c, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, A[0], A[1], r.col, 3);
      vec(c, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, B[0], B[1], r.col, 3);
      if (i === 2) fitText(c, r.s, B[0], B[1] - 18, 24, r.col, 90);
      else fitText(c, r.s, (A[0] + B[0]) / 2 + r.dx, (A[1] + B[1]) / 2 + r.dz, 24, r.col, 90);
    });

    box(c, 500, 84, 424, 364, rgba(d, 0.4), '#132f27', 14, 2);
    [[tr('切成', 'Parts'), 628], [tr('刀數', 'Cuts'), 720], [tr('新面', 'New faces'), 846]].forEach(([s, x]) => fitText(c, s, x, 110, 23, d, 140));
    line(c, 516, 132, 908, 132, rgba(d, 0.4), 2);
    let got = 0;
    rows.forEach((r, i) => {
      const z = 160 + i * 50, show = ease(phase(p, r.t - 0.02, r.t + 0.05));
      fitText(c, r.s, 554, z, 25, r.col, 92);
      const n = i === 0 ? cuts.slice(0, 2).filter(q => q.open >= 1).length : i === 1 ? (cuts[2].open >= 1 ? 1 : 0) : 0;
      const live = i === 2 ? show : clamp(n);
      withAlpha(c, live, () => {
        fitText(c, tr((n + 1) + ' 份', String(n + 1)), 628, z, 27, w, 90);
        fitText(c, String(n), 720, z, 27, w, 60);
      });
      if (i === 2) withAlpha(c, live, () => fitText(c, '0', 846, z, 27, w, 60));
    });
    for (let i = 0; i < 6; i++) {
      const kth = Math.floor(i / 2), t = T[kth] + 0.08 + (i % 2) * 0.015, q = phase(p, t, t + 0.07), f = ease(q);
      const inRow = i < 4 ? i : i - 4, X = i < 4 ? 795 + inRow * 34 : 829 + inRow * 34;
      if (q >= 1) got++;
      if (q > 0) square(c, lerp(250, X, f), lerp(250, i < 4 ? 160 : 210, f), 27, y, q * 4);
    }
    line(c, 516, 290, 908, 290, rgba(d, 0.4), 2);
    const s1 = ease(phase(p, 0.56, 0.66)), s2 = ease(phase(p, 0.7, 0.82));
    withAlpha(c, s1, () => fitText(c, tr('原來 6 ＋ 新面 6 ＝ 12', 'Original 6 + new 6 = 12'), 712, 326, 28, w, 390));
    withAlpha(c, s2, () => {
      box(c, 560, lerp(374, 362, s2), 304, 66, y, '#1d4338', 12, 3);
      fitText(c, tr('12 ÷ 6 ＝ 2 倍', '12 ÷ 6 = 2 times'), 712, lerp(408, 396, s2), 34, y, 280);
    });
  }

  const SCENES = [many, energy, facing, split, times];

  mount('collide', (c, {n, p}) => {
    const titles = [
      tr('先要撞到：碰撞很多次，反應的很少', 'Particles Must Collide, but Few Collisions React'),
      tr('方向都對，只差在碰撞能量', 'Same Orientation, Different Collision Energy'),
      tr('能量都夠，只差在碰撞方向', 'Same Energy, Different Orientation'),
      tr('一個正立方體切三刀，變成 8 塊', 'Three Cuts Turn One Cube into 8'),
      tr('三個邊分別切成 3、2、1 份', 'Cut the Three Edges into 3, 2 and 1 Parts')
    ];
    const footers = [
      tr('大部分碰撞只是彈開，能發生反應的叫有效碰撞', 'Most collisions just bounce; those that react are effective'),
      tr('碰撞能量至少要達到活化能，才可能反應', 'A reaction needs at least the activation energy'),
      tr('CO ＋ NO₂ → CO₂ ＋ NO：C 要碰到 O，才能把 O 接過來', 'CO + NO₂ → CO₂ + NO: C must meet an O of NO₂'),
      tr('體積不變，總表面積從 6 單位變成 12 單位（1 單位 ＝ 原來的一面）', 'Volume unchanged; area goes from 6 to 12 units (1 unit = 1 original face)'),
      tr('一共切 3 刀，每刀多 2 個原來大小的面，總面積變成 2 倍', '3 cuts, each adding 2 full-size faces: the area doubles')
    ];
    frame(c, titles[n - 1], footers[n - 1]);
    SCENES[n - 1](c, p);
  }, DUR);
})();
