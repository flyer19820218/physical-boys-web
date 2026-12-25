/* hs_chem_16 Animation: 碘鐘，用變色時間量速率 (cvs-clock, 960 × 540)
   ① S₂O₈²⁻ ＋ 3I⁻ → 2SO₄²⁻ ＋ I₃⁻（慢） ② I₃⁻ ＋ 2S₂O₃²⁻ → 3I⁻ ＋ S₄O₆²⁻（快） ③ I₃⁻ ＋ 澱粉 → 藍黑色
   第 1～3 步是同一杯溶液的連續過程；粒子數與秒數都是示意，不是實驗數據 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, dot, ball, box, mount} = window.C01;

  const TAU = Math.PI * 2;
  const STEPS = [8, 9, 8, 9, 9];
  const HOLD = 0.84;
  const CLEAR = '#dfeee8', INK = '#1d2c7c', INK_TOP = '#4a60c4';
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
    fitText(c, title, 480, 48, 30, w, 900);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fitText(c, footer, 480, 500, 26, y, 890);
  }

  /* ── 粒子圖示：連在一起的球拆開或接上，就是反應 ── */
  const KIND = {
    S2O8: {col: o, at: [[-0.85, 0], [0.85, 0]]},
    SO4: {col: '#b9734f', at: [[0, 0]]},
    I: {col: b, at: [[0, 0]]},
    I3: {col: y, at: [[-1.6, 0], [0, 0], [1.6, 0]]},
    S2O3: {col: g, at: [[0, 0]]},
    S4O6: {col: '#4f8a72', at: [[-0.85, 0], [0.85, 0]]}
  };
  function icon(c, kind, x, z, r = 9) {
    const e = KIND[kind];
    e.at.forEach(([a, q]) => ball(c, x + a * r, z + q * r, r, e.col));
  }

  /* 澱粉：捲曲的長鏈 */
  function starch(c, x, z, q = 0) {
    c.save();
    c.beginPath();
    for (let i = 0; i <= 80; i++) {
      const a = i / 80 * TAU * 5;
      const X = x - 36 + i * 0.9 + Math.sin(a) * 7, Z = z - Math.cos(a) * 12;
      if (i) c.lineTo(X, Z);
      else c.moveTo(X, Z);
    }
    c.strokeStyle = q > 0 ? W5.mix(w, '#8fa2ff', q) : w;
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.stroke();
    c.restore();
  }

  /* 燒杯＋溶液；q ＝ 0 無色、1 藍黑色 */
  function vessel(c, x, z, wd, ht, fill, q, inner) {
    const ry = Math.max(7, wd * 0.05), top = z + ht * (1 - fill), bot = z + ht - ry, cx = x + wd / 2;
    c.save();
    c.beginPath();
    c.moveTo(x + 2, top);
    c.lineTo(x + 2, bot);
    c.ellipse(cx, bot, wd / 2 - 2, ry - 1, 0, Math.PI, 0, true);
    c.lineTo(x + wd - 2, top);
    c.closePath();
    c.fillStyle = rgba(CLEAR, 0.1);
    c.fill();
    c.fillStyle = rgba(INK, 0.95 * q);
    c.fill();
    c.beginPath();
    c.ellipse(cx, top, wd / 2 - 2, ry, 0, 0, TAU);
    c.fillStyle = rgba(CLEAR, 0.16);
    c.fill();
    c.fillStyle = rgba(INK_TOP, 0.9 * q);
    c.fill();
    c.strokeStyle = rgba(CLEAR, 0.6);
    c.lineWidth = 2;
    c.stroke();
    c.restore();
    if (inner) inner();
    c.save();
    c.strokeStyle = rgba(w, 0.78);
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(x, z);
    c.lineTo(x, bot);
    c.ellipse(cx, bot, wd / 2, ry, 0, Math.PI, 0, true);
    c.lineTo(x + wd, z);
    c.stroke();
    c.beginPath();
    c.ellipse(cx, z, wd / 2, ry, 0, 0, TAU);
    c.lineWidth = 2;
    c.stroke();
    c.restore();
  }

  function stopwatch(c, x, z, r, sec, lap, stopped) {
    const col = stopped ? y : w;
    box(c, x - 6, z - r - 13, 12, 13, col, '#284a3f', 3, 2);
    c.save();
    c.beginPath();
    c.arc(x, z, r, 0, TAU);
    c.fillStyle = '#0b1a15';
    c.fill();
    c.beginPath();
    c.moveTo(x, z);
    c.arc(x, z, r - 4, -Math.PI / 2, -Math.PI / 2 + TAU * sec / lap);
    c.closePath();
    c.fillStyle = rgba(col, 0.2);
    c.fill();
    c.beginPath();
    c.arc(x, z, r, 0, TAU);
    c.strokeStyle = col;
    c.lineWidth = 3;
    c.stroke();
    c.restore();
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      line(c, x + Math.cos(a) * (r - 8), z + Math.sin(a) * (r - 8), x + Math.cos(a) * (r - 3), z + Math.sin(a) * (r - 3), d, 2);
    }
    const a = -Math.PI / 2 + TAU * sec / lap;
    line(c, x, z, x + Math.cos(a) * (r - 13), z + Math.sin(a) * (r - 13), col, 3.5);
    dot(c, x, z, col, 4);
  }

  /* 反應式：每一項上方放對應的粒子圖示 */
  function equation(c, cx, z, terms, maxW) {
    c.save();
    let size = 26, gap = 10, wd;
    const wide = () => {
      c.font = '600 ' + size + 'px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
      wd = terms.map(t => Math.max(c.measureText(t.s).width, t.iw || 0));
      return wd.reduce((a, v) => a + v, 0) + gap * (terms.length - 1);
    };
    while (wide() > maxW && size > 22) size--;
    let X = cx - wide() / 2;
    c.restore();
    terms.forEach((t, i) => {
      const x = X + wd[i] / 2;
      fitText(c, t.s, x, z, size, t.col || w, 420);
      if (t.icon) t.icon(x, z - 38);
      X += wd[i] + gap;
    });
  }

  /* ── 第 1～3 步共用的一杯溶液 ──
     T 是示意時間：第 k 次反應①發生在 MAKE[k]，前 4 個 I₃⁻ 在 EAT 秒後被吃掉，第 5 個留下來 */
  const MAKE = [4.8, 9.6, 14.4, 19.2, 20.4], EAT = 1, BLUE = 21.4, END = 22.4;
  const RANGE = [[0, 5.3], [5.3, 16.8], [16.8, END]];
  const SEC = 40;
  const HUB = [270, 262], COIL = [250, 394];
  const slot = i => [84 + (i % 7) * 62, 190 + Math.floor(i / 7) * 64];

  const ENTS = (() => {
    const list = [];
    const add = (kind, s, birth = -9, from = null) => {
      const e = {kind, s, birth, from, death: 99, to: null};
      list.push(e);
      return e;
    };
    /* 28 格：中央兩格留給反應、底排中間三格留給澱粉，其餘 23 格放粒子 */
    const per = [0, 5, 14, 20, 22, 8], thio = [2, 4, 9, 11, 13, 16, 21, 26];
    const skip = new Set([10, 17, 23, 24, 25, ...per, ...thio]);
    const pool = {S2O8: per.map(s => add('S2O8', s)), S2O3: thio.map(s => add('S2O3', s)), I: []};
    for (let i = 0; i < 28; i++) if (!skip.has(i)) pool.I.push(add('I', i));
    const use = (kind, T, dx, dz) => {
      const e = pool[kind].shift();
      e.death = T;
      e.to = [HUB[0] + dx, HUB[1] + dz];
      return e.s;
    };
    MAKE.forEach((T, k) => {
      const a = use('S2O8', T, 0, -20);
      const i3 = [use('I', T, -15, 0), use('I', T, 0, 0), use('I', T, 15, 0)];
      add('SO4', a, T, [HUB[0] - 8, HUB[1] - 20]);
      add('SO4', i3[0], T, [HUB[0] + 8, HUB[1] - 20]);
      const tri = add('I3', -1, T, HUB);
      if (k === 4) return;
      const E = T + EAT;
      tri.death = E;
      const h = [use('S2O3', E, -8, 20), use('S2O3', E, 8, 20)];
      add('S4O6', h[0], E, [HUB[0], HUB[1] + 20]);
      [i3[1], i3[2], h[1]].forEach((s, j) => pool.I.push(add('I', s, E, [HUB[0] + (j - 1) * 15, HUB[1]])));
    });
    return list;
  })();

  function place(e, T) {
    if (e.kind === 'I3') {
      if (e.death < 99) return HUB;
      const q = ease((T - e.birth - 0.25) / (BLUE - e.birth - 0.3));
      return [lerp(HUB[0], COIL[0], q), lerp(HUB[1], COIL[1], q)];
    }
    const [sx, sz] = slot(e.s), f = W5.hash(e.s + 5) * TAU;
    let x = sx + Math.sin(T * 1.5 + f) * 9, z = sz + Math.cos(T * 1.2 + f * 2) * 8;
    if (e.from) {
      const q = ease((T - e.birth) / 1.1);
      x = lerp(e.from[0], x, q);
      z = lerp(e.from[1], z, q);
    }
    const lead = e.kind === 'S2O3' ? 0.45 : 1.7;
    if (e.to && T > e.death - lead) {
      const q = ease((T - e.death + lead) / lead);
      x = lerp(x, e.to[0], q);
      z = lerp(z, e.to[1], q);
    }
    return [x, z];
  }

  function mixture(c, n, T) {
    const blue = clamp((T - BLUE) / 0.2);
    vessel(c, 50, 108, 440, 342, 0.84, blue, () => {
      starch(c, COIL[0], COIL[1], blue);
      fitText(c, tr('澱粉', 'Starch'), 300, 394, 22, w, 80, 'left');
      ENTS.forEach(e => {
        if (e.kind === 'I3' || T < e.birth || T >= e.death) return;
        const [x, z] = place(e, T);
        const quiet = e.kind === 'SO4' || e.kind === 'S4O6' ? 0.65 : n === 1 && e.kind === 'S2O3' ? 0.3 : 1;
        withAlpha(c, quiet * (1 - 0.45 * blue), () => icon(c, e.kind, x, z));
      });
      ENTS.forEach(e => {
        if (e.kind !== 'I3' || T < e.birth || T >= e.death) return;
        const [x, z] = place(e, T);
        icon(c, 'I3', x, z);
      });
      MAKE.forEach((M, k) => [[M, y], [k < 4 ? M + EAT : 99, g]].forEach(([at, col]) => {
        const q = (T - at) / 0.5;
        if (q <= 0 || q >= 1) return;
        c.save();
        c.beginPath();
        c.arc(HUB[0], HUB[1], 22 + 34 * q, 0, TAU);
        c.strokeStyle = rgba(col, 1 - q);
        c.lineWidth = 4;
        c.stroke();
        c.restore();
      }));
    });
    return blue;
  }

  const kindIcon = (c, kind, count = 1, pitch = 21) => (x, z) => {
    for (let i = 0; i < count; i++) icon(c, kind, x + (i - (count - 1) / 2) * pitch, z, 8);
  };

  function stock(c, T, z) {
    const eaten = MAKE.slice(0, 4).filter(M => T >= M + EAT).length * 2, left = 8 - eaten;
    box(c, 520, z, 405, 96, left ? g : y, '#132f27', 12, 2.5);
    fitText(c, left ? tr('S₂O₃²⁻ 還剩 ' + left + ' 個', 'S₂O₃²⁻ left: ' + left) : tr('S₂O₃²⁻ 用完了', 'S₂O₃²⁻ used up'), 722, z + 26, 25, left ? g : y, 380);
    for (let i = 0; i < 8; i++) {
      const x = 568 + i * 44;
      if (i < left) ball(c, x, z + 66, 13, g);
      else {
        c.save();
        c.beginPath();
        c.arc(x, z + 66, 13, 0, TAU);
        c.setLineDash([4, 4]);
        c.strokeStyle = rgba(d, 0.6);
        c.lineWidth = 2;
        c.stroke();
        c.restore();
      }
    }
  }

  function solution(c, p, n) {
    const T = lerp(RANGE[n - 1][0], RANGE[n - 1][1], phase(p, 0, HOLD));
    const blue = mixture(c, n, T);
    const sec = Math.min(SEC, T / BLUE * SEC), stopped = sec >= SEC;
    stopwatch(c, 580, 152, 48, sec, 60, stopped);
    fitText(c, tr('計時 ', 'Time ') + Math.floor(sec + 1e-6) + ' s', 655, 132, 30, stopped ? y : w, 270, 'left');
    fitText(c, blue > 0.05 ? tr('溶液：藍黑色', 'Solution: blue-black') : tr('溶液：無色', 'Solution: colourless'), 655, 174, 25, blue > 0.05 ? '#9fb0ff' : d, 270, 'left');

    if (n === 1) {
      box(c, 520, 228, 405, 212, rgba(o, 0.8), '#132f27', 14, 2.5);
      fitText(c, tr('反應①（慢）', 'Reaction ① (slow)'), 722, 260, 26, o, 380);
      equation(c, 722, 350, [
        {s: 'S₂O₈²⁻', col: o, icon: kindIcon(c, 'S2O8')}, {s: '＋'}, {s: '3I⁻', col: b, icon: kindIcon(c, 'I', 3)}, {s: '→'},
        {s: '2SO₄²⁻', col: '#d99a78', icon: kindIcon(c, 'SO4', 2)}, {s: '＋'}, {s: 'I₃⁻', col: y, iw: 46, icon: kindIcon(c, 'I3')}
      ], 385);
      const got = T >= MAKE[0];
      fitText(c, got ? tr('做出 1 個 I₃⁻', 'One I₃⁻ has formed') : tr('還沒做出 I₃⁻', 'No I₃⁻ yet'), 722, 406, 26, got ? y : d, 380);
      return;
    }
    stock(c, T, 222);
    withAlpha(c, n === 2 ? 1 : 1 - (T - MAKE[3] - EAT) / 0.15, () => {
      box(c, 520, 332, 405, 114, rgba(g, 0.8), '#132f27', 14, 2.5);
      equation(c, 722, 416, [
        {s: 'I₃⁻', col: y, iw: 46, icon: kindIcon(c, 'I3')}, {s: '＋'}, {s: '2S₂O₃²⁻', col: g, icon: kindIcon(c, 'S2O3', 2)}, {s: '→'},
        {s: '3I⁻', col: b, icon: kindIcon(c, 'I', 3)}, {s: '＋'}, {s: 'S₄O₆²⁻', col: '#7fbfa4', icon: kindIcon(c, 'S4O6')}
      ], 392);
    });
    if (n === 3) withAlpha(c, ease((T - MAKE[4]) / 0.6), () => {
      box(c, 520, 332, 405, 114, '#8fa2ff', '#132f27', 14, 2.5);
      equation(c, 722, 416, [
        {s: 'I₃⁻', col: y, iw: 46, icon: kindIcon(c, 'I3')}, {s: '＋'}, {s: tr('澱粉', 'starch'), icon: (x, z) => starch(c, x, z)}, {s: '→'},
        {s: tr('藍黑色錯合物', 'blue-black'), col: '#9fb0ff', icon: (x, z) => {
          starch(c, x, z, 1);
          icon(c, 'I3', x, z, 7);
        }}
      ], 392);
    });
  }

  /* ── 4 量到的時間＝做出固定量 I₃⁻ 的時間 ── */
  function measured(c, p) {
    const q = phase(p, 0.06, 0.62), sec = q * SEC, made = Math.floor(q * 4 + 1e-6);
    const X0 = 530, Z0 = 410, LX = 370, U = 62, PX = 7.4;
    const zOf = k => Z0 - k * U;

    fitText(c, tr('S₂O₃²⁻：固定 8 個', 'S₂O₃²⁻: fixed at 8'), 222, 104, 25, g, 380);
    for (let k = 1; k <= 4; k++) {
      const z = zOf(k), on = made >= k;
      box(c, 50, z - 24, 340, 48, on ? rgba(y, 0.8) : rgba(d, 0.35), '#132f27', 10, 2);
      withAlpha(c, on ? 1 : 0.85, () => {
        ball(c, 86, z, 13, g);
        ball(c, 116, z, 13, g);
      });
      vec(c, 160, z, 222, z, on ? w : rgba(d, 0.4), 3);
      const f = ease((q * 4 - k + 0.35) / 0.35);
      withAlpha(c, f, () => {
        icon(c, 'I3', 276, z, 12);
        fitText(c, String(k), 352, z, 25, y, 40);
      });
      line(c, 394, z, X0, z, rgba(on ? y : d, on ? 0.4 : 0.2), 1.5, true);
    }
    fitText(c, tr('每 2 個吃掉 1 個 I₃⁻', 'Every 2 remove one I₃⁻'), 222, 412, 24, w, 380);

    /* 圖：I₃⁻ 總生成量對時間 */
    fitText(c, tr('I₃⁻ 總共做出的量', 'Total I₃⁻ made'), X0 - 6, 104, 24, w, 230, 'left');
    line(c, X0, Z0, X0 + LX, Z0, d, 2.5);
    vec(c, X0 + LX - 12, Z0, X0 + LX + 12, Z0, d, 2.5);
    vec(c, X0, 150, X0, 124, d, 2.5);
    line(c, X0, Z0, X0, 140, d, 2.5);
    fitText(c, tr('時間', 'Time'), X0 + LX + 12, 440, 23, d, 80, 'right');
    line(c, X0, zOf(4), X0 + LX, zOf(4), y, 2.5, true);
    fitText(c, tr('固定量', 'Fixed amount'), X0 + LX + 12, zOf(4) - 22, 23, y, 190, 'right');
    const ex = X0 + sec * PX, ez = zOf(q * 4);
    line(c, X0, Z0, ex, ez, y, 5);
    for (let k = 1; k <= made; k++) dot(c, X0 + k * 10 * PX, zOf(k), y, 7);
    dot(c, ex, ez, q >= 1 ? '#9fb0ff' : y, 9);
    const r = ease(phase(p, 0.62, 0.8));
    withAlpha(c, r, () => {
      line(c, X0 + SEC * PX, zOf(4) + 12, X0 + SEC * PX, lerp(zOf(4) + 12, Z0, r), '#9fb0ff', 3, true);
      vec(c, X0 + 6, Z0 - 20, lerp(X0 + 40, X0 + SEC * PX - 6, r), Z0 - 20, '#9fb0ff', 3);
      fitText(c, tr('斜率 ＝ 速率', 'Slope = rate'), X0 + 24, 212, 24, w, 150, 'left');
    });
    if (q >= 1) fitText(c, tr('變色 40 s', 'Colour: 40 s'), X0 + SEC * PX - 50, 440, 25, '#9fb0ff', 200);
    else fitText(c, Math.floor(sec + 1e-6) + ' s', Math.min(ex, 790), 440, 25, w, 100);
  }

  /* ── 5 量 ÷ 時間 ── */
  function compare(c, p) {
    const now = phase(p, 0.04, 0.62) * 84;   /* 多走一點，讓乙也變完色 */
    const r = phase(p, 0.62, HOLD);
    [
      {top: 84, name: tr('甲', 'A'), bags: 1, end: 40, col: b, a: ease(r / 0.4)},
      {top: 276, name: tr('乙', 'B'), bags: 2, end: 80, col: o, a: ease((r - 0.25) / 0.4)}
    ].forEach(e => {
      const sec = Math.min(now, e.end), done = now >= e.end, z = e.top;
      box(c, 35, z, 890, 174, rgba(e.col, 0.7), '#112a22', 14, 2.5);
      fitText(c, e.name, 66, z + 87, 32, e.col, 50);
      vessel(c, 100, z + 32, 118, 116, 0.68, clamp((now - e.end) / 2));
      const left = e.bags * 8 * (1 - sec / e.end);
      fitText(c, tr('S₂O₃²⁻ ' + e.bags + ' 份', 'S₂O₃²⁻: ' + e.bags + (e.bags > 1 ? ' portions' : ' portion')), 366, z + 28, 24, g, 240);
      for (let k = 0; k < e.bags; k++) {
        const bx = 366 - (e.bags * 116 - 8) / 2 + k * 116;
        box(c, bx, z + 56, 108, 92, rgba(g, 0.6), '#0f241d', 10, 2);
        for (let i = 0; i < 8; i++) {
          const id = k * 8 + i, x = bx + 18 + (i % 4) * 24, Z = z + 84 + Math.floor(i / 4) * 36;
          dot(c, x, Z, rgba(d, 0.18), 9);
          const f = clamp(left - id);
          if (f > 0) withAlpha(c, f * 1.5, () => ball(c, x, Z, 9 * Math.min(1, 0.4 + f), g));
        }
      }
      stopwatch(c, 560, z + 78, 42, sec, 80, done);
      fitText(c, Math.floor(sec + 1e-6) + ' s', 560, z + 148, 28, done ? y : w, 120);
      withAlpha(c, e.a, () => {
        fitText(c, tr('量 ÷ 時間', 'Amount ÷ time'), 776, z + 50, 24, w, 270);
        fitText(c, e.bags + ' ÷ ' + e.end + ' ＝ 0.025', 776, z + 100, 32, y, 270);
      });
    });
    const s = ease((r - 0.7) / 0.3);
    withAlpha(c, s, () => {
      box(c, 686, 242, 180, 50, y, '#3a3a20', 12, 3);
      fitText(c, tr('速率相同', 'Equal rates'), 776, 268, 26, y, 166);
    });
  }

  mount('clock', (c, {n, p}) => {
    const titles = [
      tr('反應①慢慢生出 I₃⁻', 'Reaction ① Slowly Makes I₃⁻'),
      tr('I₃⁻ 一出現，馬上被 S₂O₃²⁻ 吃掉', 'Each I₃⁻ Is Removed by S₂O₃²⁻ at Once'),
      tr('S₂O₃²⁻ 用完，溶液突然變色', 'S₂O₃²⁻ Runs Out: Sudden Colour'),
      tr('量到的是：做出固定量 I₃⁻ 要多久', 'What Was Timed: Making a Fixed Amount of I₃⁻'),
      tr('比快慢：看「量 ÷ 時間」（示意數據）', 'Comparing Runs: Amount ÷ Time (Made-up Data)')
    ];
    const footers = [
      tr('先看反應①：I₃⁻ 要等一段時間才出現（粒子數與秒數為示意）', 'Reaction ① takes time to give I₃⁻ (particles and times are symbolic)'),
      tr('反應②很快：每個 I₃⁻ 用掉 2 個 S₂O₃²⁻，溶液保持無色', 'Reaction ② is fast: each I₃⁻ uses 2 S₂O₃²⁻; no colour shows'),
      tr('下一個 I₃⁻ 沒人吃，遇到澱粉就變藍黑色，計時停止', 'The next I₃⁻ survives, meets starch and turns blue-black; timer stops'),
      tr('速率 ∝ S₂O₃²⁻ 的量 ÷ 變色時間', 'Rate ∝ amount of S₂O₃²⁻ ÷ colour-change time'),
      tr('時間不同，但量 ÷ 時間相同，所以甲、乙的速率相同', 'Times differ, but amount ÷ time is equal, so A and B have equal rates')
    ];
    frame(c, titles[n - 1], footers[n - 1]);
    if (n <= 3) solution(c, p, n);
    else (n === 4 ? measured : compare)(c, p);
  }, STEPS);
})();
