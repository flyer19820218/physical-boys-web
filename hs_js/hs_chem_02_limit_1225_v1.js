/* hs_chem_02 Animation: CaCl₂ + Na₂CO₃ → CaCO₃↓ + 2NaCl 限量試劑 (cvs-limit, 960 × 540) */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, dot, circ, box, beaker, mount} = window.C01;

  const PANEL = '#132f27';
  const ease = v => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };
  const trim = v => String(Number(v.toFixed(3)));

  function withAlpha(c, a, fn) {
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha *= clamp(a);
    fn();
    c.restore();
  }

  function frame(c, title, footer) {
    fitText(c, title, 480, 48, 30, w, 760);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fitText(c, footer, 480, 500, 26, y, 890);
  }

  /* ── 時間表：每份 0.01 mol 畫 5 個粒子（1 個＝0.002 mol） ── */
  const DOTS = 5, ADD0 = 0.04, ADD1 = 0.46;
  const arrive = i => 0.07 + i * 0.08;        /* 第 i 個 CO₃²⁻ 隨液滴進入液面 */
  const meet = i => 0.26 + i * 0.075;         /* 與 Ca²⁺ 結合 */
  const land = i => meet(i) + 0.17;           /* 沉到杯底 */
  const added = p => phase(p, ADD0, ADD1);

  /* 本步（第 n 份）已沉到杯底的份數 0..1；第 4 份沒有 Ca²⁺ 可以反應 */
  function settled(n, p) {
    if (n > 3) return 0;
    let v = 0;
    for (let i = 0; i < DOTS; i++) v += ease(phase(p, land(i) - 0.03, land(i) + 0.03));
    return v / DOTS;
  }

  /* ── 滴定管與燒杯 ── */
  const BX = 180, TIP = 274, BK = {x: 80, z: 290, wd: 250, ht: 162}, BOT = 452;
  const scaleY = ml => 100 + ml * 2.6;

  function burette(c, ml, open) {
    /* 鐵架與夾子 */
    line(c, 52, 84, 52, 452, rgba(d, 0.75), 6);
    line(c, 34, 453, 74, 453, rgba(d, 0.75), 6);
    line(c, 52, 228, 162, 228, rgba(d, 0.75), 5);
    /* 管內液體 */
    c.fillStyle = rgba(o, 0.34);
    c.fillRect(BX - 14, scaleY(ml), 28, 238 - scaleY(ml));
    c.fillRect(BX - 3, 238, 6, TIP - 240);
    line(c, BX - 14, scaleY(ml), BX + 14, scaleY(ml), o, 3);
    /* 玻璃管、尖口 */
    c.save();
    c.strokeStyle = rgba(w, 0.8);
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(BX - 16, 84);
    c.lineTo(BX - 16, 232);
    c.lineTo(BX - 5, 241);
    c.lineTo(BX - 3, TIP);
    c.moveTo(BX + 16, 84);
    c.lineTo(BX + 16, 232);
    c.lineTo(BX + 5, 241);
    c.lineTo(BX + 3, TIP);
    c.stroke();
    /* 活栓：打開時與管子平行 */
    c.translate(BX, 252);
    c.rotate(open * Math.PI / 2);
    W5.rr(c, -17, -5, 34, 10, 5);
    c.fillStyle = open > 0.5 ? g : d;
    c.fill();
    c.restore();
    for (let v = 0; v <= 40; v += 10) {
      line(c, BX - 16, scaleY(v), BX - 5, scaleY(v), w, 2);
      fitText(c, String(v), BX - 24, scaleY(v), 22, d, 40, 'right');
    }
  }

  const caSite = (k, i) => {
    const j = k + i * 3;                      /* 三份交錯分布，每次反應後仍均勻 */
    return [104 + j * 14.2, 0.12 + 0.76 * W5.hash(j * 3 + 2)];
  };

  function apparatus(c, n, p, u) {
    const q = added(p), ml = (n - 1 + q) * 10;
    const mass = Math.min(3, n - 1) + settled(n, p);
    const liqH = 74 + 1.3 * ml, top = BOT - liqH;
    const layer = 12 * mass, bed = BOT - 10 - layer;
    const at = (x, v, s) => [x + Math.sin(u * 1.5 + s) * 3, lerp(top + 24, bed - 10, v) + Math.cos(u * 1.2 + s * 2) * 2];

    beaker(c, BK.x, BK.z, BK.wd, BK.ht, liqH / BK.ht, d);

    /* 白色沉澱層：厚度與質量成正比 */
    if (layer > 0.2) {
      c.save();
      c.beginPath();
      c.moveTo(BK.x + 3, BK.z);
      c.lineTo(BK.x + 3, BOT - 13);
      c.ellipse(BK.x + BK.wd / 2, BOT - 13, BK.wd / 2 - 3, 21, 0, Math.PI, 0, true);
      c.lineTo(BK.x + BK.wd - 3, BK.z);
      c.clip();
      c.fillStyle = rgba(w, 0.72);
      c.beginPath();
      c.ellipse(BK.x + BK.wd / 2, bed + 4, BK.wd / 2, 7, 0, Math.PI, 0);
      c.lineTo(BK.x + BK.wd, 470);
      c.lineTo(BK.x, 470);
      c.fill();
      for (let i = 0; i < 90; i++) {
        const Z = 460 - W5.hash(i + 40) * 58;
        if (Z > bed + 4) dot(c, 86 + W5.hash(i * 5 + 9) * 238, Z, i % 2 ? '#d9e2dd' : w, 3);
      }
      c.restore();
    }

    /* 溶液裡的 Ca²⁺ 與 CO₃²⁻ */
    for (let k = 0; k < 4; k++) for (let i = 0; i < DOTS; i++) {
      const now = k === n - 1, past = k < n - 1;
      if (k < 3) {
        if (past) continue;
        const [sx, sv] = caSite(k, i), [X, Z] = at(sx, sv, k + i * 3);
        if (!now || p < meet(i)) dot(c, X, Z, b, 6.5);
        if (!now) continue;
        if (p < arrive(i)) continue;
        if (p < meet(i)) {
          const f = ease(phase(p, arrive(i), meet(i)));
          dot(c, lerp(BX, X + 9, f), lerp(top, Z, f), o, 6.5);
        } else if (p < land(i)) {
          const f = phase(p, meet(i), land(i));
          const fz = lerp(Z, bed + 2, f * f);
          circ(c, X + 4, Z, 8 + f * 16, rgba(y, 0.9 * (1 - f)), 2);
          dot(c, X, fz, w, 6.5);
          dot(c, X + 8, fz, w, 6.5);
        }
      } else if (now && p >= arrive(i)) {     /* 第 4 份：找不到 Ca²⁺，留在溶液中 */
        const f = ease(phase(p, arrive(i), arrive(i) + 0.22));
        const [X, Z] = at(112 + i * 46, 0.2 + 0.6 * W5.hash(i + 21), i * 2);
        dot(c, lerp(BX, X, f), lerp(top, Z, f), o, 6.5);
      }
    }

    /* 液滴：垂直落下，落到液面才起漣漪 */
    const N = 14, dq = p < ADD0 ? -1 : (p - ADD0) / (ADD1 - ADD0) * N;
    if (dq >= 0 && dq < N) {
      const f = dq % 1, fall = clamp(f / 0.75);
      if (f < 0.75) {
        const Z = lerp(TIP + 5, top - 3, fall * fall);
        dot(c, BX, Z, o, 4.5);
      }
      const r = f >= 0.75 ? (f - 0.75) / 0.25 : 0;
      if (r > 0) {
        c.beginPath();
        c.ellipse(BX, top, 8 + r * 34, 2 + r * 8, 0, 0, Math.PI * 2);
        c.strokeStyle = rgba(w, 0.8 * (1 - r));
        c.lineWidth = 2;
        c.stroke();
      }
    }
    burette(c, ml, clamp((p - 0.01) * 40) * (1 - clamp((p - ADD1) * 40)));

    fitText(c, '1 M Na₂CO₃', 322, 104, 26, o, 220);
    fitText(c, tr('已加入', 'Added'), 322, 146, 24, d, 200);
    fitText(c, Math.round(ml) + ' mL', 322, 182, 32, w, 200);
    fitText(c, '＝ ' + trim(Math.round(ml) / 1000) + ' mol', 322, 222, 27, y, 220);
    withAlpha(c, mass * 2, () => {
      fitText(c, 'CaCO₃', 392, 400, 24, w, 90);
      vec(c, 372, 416, 322, 437, w, 3);
    });
    return mass;
  }

  /* ── 右側帳本：同一直行的兩份 1：1 配對 ── */
  const colX = i => 612 + i * 88, ROW = {ca: 84, na: 156, pr: 254}, TW = 76, TH = 60;

  function slot(c, i, z, s = '', col = d) {
    c.save();
    c.setLineDash([6, 6]);
    box(c, colX(i) - TW / 2, z, TW, TH, rgba(col, 0.55), null, 10, 2);
    c.restore();
    if (s) fitText(c, s, colX(i), z + TH / 2, 22, col, TW - 6);
  }
  function token(c, x, z, col, v, unit, fill = 1) {
    box(c, x - TW / 2, z, TW, TH, col, PANEL, 10, 2.5);
    c.save();
    W5.rr(c, x - TW / 2, z, TW, TH, 10);
    c.clip();
    c.fillStyle = rgba(col, 0.36);
    c.fillRect(x - TW / 2, z + TH * (1 - fill), TW, TH * fill);
    c.restore();
    if (fill < 1) return;
    fitText(c, v, x, z + 19, 24, w, TW - 6);
    fitText(c, unit, x, z + 43, 22, w, TW - 6);
  }
  function rowName(c, z, name, ion, col) {
    fitText(c, name, 508, z + 17, 26, col, 112);
    if (!ion) return;
    dot(c, 472, z + 45, col, 6.5);
    fitText(c, ion, 486, z + 45, 22, d, 78, 'left');
  }

  function ledger(c, n, p, mass) {
    const used = tr('用掉', 'used'), q = added(p);
    rowName(c, ROW.ca, 'CaCl₂', 'Ca²⁺', b);
    rowName(c, ROW.na, 'Na₂CO₃', 'CO₃²⁻', o);
    rowName(c, ROW.pr, 'CaCO₃', '', w);
    fitText(c, tr('沉澱', 'solid'), 508, ROW.pr + 45, 22, d, 100);

    const join = ease(phase(p, 0.48, 0.58)), down = ease(phase(p, 0.58, 0.74));
    for (let i = 0; i < 4; i++) {
      const now = i === n - 1, past = i < n - 1, x = colX(i);
      if (i < 3) {
        slot(c, i, ROW.ca, past || (now && join > 0.95) ? used : '');
        slot(c, i, ROW.na, past || (now && down > 0.9) ? used : '');
        slot(c, i, ROW.pr);
        if (past) token(c, x, ROW.pr, w, '1.00', 'g');
        else if (!now) token(c, x, ROW.ca, b, '0.01', 'mol');
      } else {
        slot(c, i, ROW.na);
        if (now) {
          const a = phase(p, 0.5, 0.6);
          withAlpha(c, a, () => {
            slot(c, i, ROW.ca, tr('沒有了', 'none'), b);
            slot(c, i, ROW.pr, tr('不生成', 'none'), d);
          });
          token(c, x, ROW.na, o, '0.01', 'mol', q);
          withAlpha(c, a, () => box(c, x - TW / 2 - 5, ROW.na - 5, TW + 10, TH + 10, y, null, 13, 3));
        }
      }
    }
    if (n < 4) {                              /* 移動中的一對畫在最上層 */
      const x = colX(n - 1);
      if (down >= 1) token(c, x, ROW.pr, w, '1.00', 'g');
      else {
        const zn = lerp(ROW.na, ROW.pr, down);
        /* 兩格重疊時先收起下層文字，避免疊字 */
        if (q > 0) token(c, x, zn, o, join > 0 ? '' : '0.01', join > 0 ? '' : 'mol', q);
        if (join < 1) token(c, x, lerp(ROW.ca, ROW.na, join), b, '0.01', 'mol');
        else token(c, x, zn, down > 0.6 ? w : b, down > 0.6 ? '1.00' : '0.01', down > 0.6 ? 'g' : 'mol');
      }
      vec(c, 508, 222, 508, 248, d, 4);
    }

    /* 結果列 */
    const done = p > 0.76, flat = n === 4;
    box(c, 452, 332, 468, 118, done ? y : rgba(d, 0.5), '#1a3a30', 14, 3);
    fitText(c, tr('沉澱', 'Precipitate'), 550, 362, 24, d, 176);
    fitText(c, mass.toFixed(2) + ' g', 550, 408, 40, done ? y : w, 176);
    line(c, 648, 346, 648, 436, rgba(d, 0.4), 2);
    const ca = Math.max(0, 0.03 - mass * 0.01), na = clamp((n - 1 + q) * 0.01 - mass * 0.01, 0, 1);
    fitText(c, tr('溶液中剩下', 'Left in solution'), 784, 356, 23, d, 250);
    fitText(c, 'CaCl₂ ' + trim(ca) + ' mol', 784, 390, 25, done && n === 3 ? y : b, 250);
    fitText(c, 'Na₂CO₃ ' + trim(na) + ' mol', 784, 424, 25, done && (n === 3 || flat) ? y : o, 250);
  }

  /* ── 5 折線圖 ── */
  function graph(c, p) {
    const X0 = 104, Z0 = 392, SX = 104, SZ = 84;
    const X = m => X0 + m * SX, Z = m => Z0 - m * SZ;     /* m：0.01 mol 的倍數；g */
    const t = phase(p, 0.06, 0.78) * 4, before = Math.min(t, 3);
    c.fillStyle = rgba(o, 0.13);
    c.fillRect(X0, Z(3.3), before * SX, 3.3 * SZ);
    if (t > 3) {
      c.fillStyle = rgba(b, 0.16);
      c.fillRect(X(3), Z(3.3), (t - 3) * SX, 3.3 * SZ);
    }
    for (let i = 1; i <= 4; i++) {
      line(c, X(i), Z0, X(i), Z0 + 7, d, 2);
      if (i < 4) {
        line(c, X0, Z(i), X(4.2), Z(i), rgba(d, 0.2), 2);
        fitText(c, i + '.00', X0 - 10, Z(i), 22, d, 60, 'right');
      }
      fitText(c, '0.0' + i, X(i), Z0 + 20, 22, i === 3 && t >= 3 ? y : d, 80);
    }
    fitText(c, '0', X0 - 10, Z0 + 14, 22, d, 30, 'right');
    line(c, X0, Z0, X(4.4), Z0, w, 2.5);
    vec(c, X(4.2), Z0, X(4.45), Z0, w, 2.5);
    line(c, X0, Z0, X0, 108, w, 2.5);
    vec(c, X0, 124, X0, 106, w, 2.5);
    fitText(c, tr('CaCO₃ 沉澱 (g)', 'CaCO₃ solid (g)'), X0 + 14, 98, 24, w, 230, 'left');
    fitText(c, tr('加入的 Na₂CO₃ (mol)', 'Na₂CO₃ added (mol)'), X(2.1), Z0 + 48, 24, w, 380);

    /* 折線由移動的點描出 */
    line(c, X0, Z0, X(before), Z(before), y, 5);
    if (t > 3) line(c, X(3), Z(3), X(t), Z(3), y, 5);
    if (t >= 3) line(c, X(3), Z(3), X(3), Z0, y, 2.5, true);
    for (let i = 1; i <= 4; i++) if (t >= i) dot(c, X(i), Z(Math.min(i, 3)), w, 7);
    line(c, X(t), Z0, X(t), Z(before), rgba(w, 0.5), 2, true);
    dot(c, X(t), Z(before), y, 9);
    if (t >= 3) {
      const r = phase(p, 0.6, 0.72);
      circ(c, X(3), Z(3), lerp(30, 15, ease(r)), o, 3.5);
      withAlpha(c, r * 3, () => fitText(c, tr('轉折點', 'Turning point'), X(3), Z(3) - 29, 24, o, 180));
    }

    /* 右側判斷：目前所在區段亮起 */
    const L = [
      {on: t > 0, col: o, a: tr('轉折點之前', 'Before the turn'), m: tr('Na₂CO₃ 先用完', 'Na₂CO₃ runs out'), e: tr('限量試劑：Na₂CO₃', 'Limiting: Na₂CO₃')},
      {on: t >= 3, col: y, a: tr('轉折點 0.03 mol', 'Turn: 0.03 mol'), m: tr('兩者同時用完', 'Both run out'), e: tr('恰好完全反應', 'Exact reaction')},
      {on: t > 3.05, col: b, a: tr('轉折點之後', 'After the turn'), m: tr('CaCl₂ 先用完', 'CaCl₂ runs out'), e: tr('限量試劑：CaCl₂', 'Limiting: CaCl₂')}
    ];
    L.forEach((r, i) => {
      const z = 86 + i * 123;
      withAlpha(c, r.on ? 1 : 0.3, () => {
        box(c, 610, z, 310, 114, r.col, PANEL, 14, r.on ? 3 : 2);
        fitText(c, r.a, 765, z + 23, 23, r.col, 286);
        if (!r.on) return;
        fitText(c, r.m, 765, z + 56, 25, w, 286);
        fitText(c, r.e, 765, z + 90, 26, r.col, 286);
      });
    });
  }

  mount('limit', (c, {n, p, u}) => {
    const titles = [
      'CaCl₂ ＋ Na₂CO₃ → CaCO₃↓ ＋ 2NaCl',
      tr('再加一份：沉澱變成 2 倍', 'Add Another Portion: Twice the Solid'),
      tr('第三份：恰好完全反應', 'Third Portion: Exact Reaction'),
      tr('第四份：沉澱不再增加', 'Fourth Portion: No More Solid'),
      tr('看折線，找出限量試劑', 'Read the Graph: Find the Limiting Reagent')
    ];
    const footers = [
      tr('1 M × 0.010 L ＝ 0.01 mol，沉澱 0.01 × 100 ＝ 1.00 g', '1 M × 0.010 L = 0.01 mol; solid = 0.01 × 100 = 1.00 g'),
      tr('0.02 mol × 100 g/mol ＝ 2.00 g（Na⁺、Cl⁻ 沒有畫出）', '0.02 mol × 100 g/mol = 2.00 g (Na⁺ and Cl⁻ not drawn)'),
      tr('CaCl₂ 0.03 mol 和 Na₂CO₃ 0.03 mol 同時用完，沉澱 3.00 g', '0.03 mol CaCl₂ and 0.03 mol Na₂CO₃ both run out: 3.00 g'),
      tr('CaCl₂ 已用完，多加的 Na₂CO₃ 0.01 mol 只會剩下', 'CaCl₂ is used up, so the extra 0.01 mol Na₂CO₃ is left over'),
      tr('CaCl₂ 固定 0.03 mol，所以沉澱最多 3.00 g', 'CaCl₂ is fixed at 0.03 mol, so the solid stops at 3.00 g')
    ];
    frame(c, titles[n - 1], footers[n - 1]);
    if (n === 5) graph(c, p);
    else ledger(c, n, p, apparatus(c, n, p, u));
  }, [9, 8, 8, 9, 9]);
})();
