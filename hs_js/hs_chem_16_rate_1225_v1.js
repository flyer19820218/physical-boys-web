/* hs_chem_16 Animation: 反應速率＝濃度對時間的斜率 (cvs-rate, 960 × 540)
   2H₂O₂ → 2H₂O ＋ O₂，一級反應：[H₂O₂]₀ ＝ 1.00 M，半生期 40 s */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, dot, ball, box, beaker, mount} = window.C01;

  const HALF = 40;
  const conc = t => Math.pow(0.5, t / HALF);          /* [H₂O₂]，M */
  const oxy = t => (1 - conc(t)) / 2;                 /* 每公升溶液生成的 O₂，mol */
  const TANGENT = Math.LN2 / HALF * 0.5;              /* t ＝ 40 s 切線斜率的大小 0.00866 M/s */

  /* 圖的座標：1.00 M ＝ 265 px，1 s ＝ 3.9 px */
  const X0 = 100, Z0 = 405, KX = 3.9, KZ = 265;
  const X = t => X0 + t * KX, Z = m => Z0 - m * KZ;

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
    fitText(c, title, 480, 52, 30, w, 900);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fitText(c, footer, 480, 500, 26, y, 890);
  }

  function graph(c) {
    [[1, '1.00'], [0.5, '0.50'], [0.25, '0.25'], [0.125, '0.125']].forEach(([m, s]) => {
      line(c, X0, Z(m), 596, Z(m), rgba(d, 0.15), 1.5);
      fitText(c, s, 90, Z(m), 22, d, 64, 'right');
    });
    [0, 40, 80, 120].forEach(t => {
      line(c, X(t), Z0, X(t), Z0 + 7, d, 2);
      fitText(c, String(t), X(t), Z0 + 24, 22, d, 50);
    });
    vec(c, X0, Z0, 612, Z0, d, 2.5);
    vec(c, X0, Z0, X0, 88, d, 2.5);
    fitText(c, tr('濃度 (M)', 'Concentration (M)'), 114, 90, 22, d, 220, 'left');
    fitText(c, tr('時間 (s)', 'Time (s)'), 486, Z0 + 24, 22, d, 104);
  }

  function curve(c, f, t1, col, lw = 4) {
    if (t1 <= 0) return;
    c.save();
    c.beginPath();
    c.moveTo(X(0), Z(f(0)));
    for (let t = 1; t < t1; t++) c.lineTo(X(t), Z(f(t)));
    c.lineTo(X(t1), Z(f(t1)));
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.lineJoin = 'round';
    c.stroke();
    c.restore();
  }

  function o2(c, x, z) {
    dot(c, x - 7, z, o, 9);
    dot(c, x + 7, z, o, 9);
    dot(c, x - 10, z - 3, rgba(w, 0.6), 2.5);
    dot(c, x + 4, z - 3, rgba(w, 0.6), 2.5);
  }

  /* ── 1 誰在變：16 個 H₂O₂ 兩兩分解，和曲線同一個時鐘 ── */
  const SPOT = Array.from({length: 16}, (_, i) => [702 + (i % 4) * 46 + (Math.floor(i / 4) % 2) * 12, 268 + Math.floor(i / 4) * 32]);
  const ORDER = [2, 5, 0, 7, 3, 6, 1, 4];             /* 哪一對先分解（一對＝左右相鄰兩個） */
  function changing(c, p) {
    const T0 = 0.05, T1 = 0.76;
    const t = 120 * phase(p, T0, T1);
    graph(c);
    if (t > 0) line(c, X(t), Z0, X(t), Math.min(Z(conc(t)), Z(oxy(t))), rgba(w, 0.4), 2, true);
    curve(c, conc, t, b);
    curve(c, oxy, t, o);
    dot(c, X(t), Z(conc(t)), b, 8);
    dot(c, X(t), Z(oxy(t)), o, 8);
    dot(c, 338, 128, b, 7);
    fitText(c, tr('H₂O₂ 濃度', 'H₂O₂ concentration'), 356, 128, 24, b, 260, 'left');
    dot(c, 338, 164, o, 7);
    fitText(c, tr('O₂ 生成量', 'O₂ produced'), 356, 164, 24, o, 260, 'left');
    fitText(c, tr('（每公升溶液的莫耳數）', '(mol per L of solution)'), tr(346, 356), 196, 22, o, 262, 'left');

    beaker(c, 676, 206, 216, 184, 0.8, b);
    let left = 16, made = 0;
    ORDER.forEach((pair, k) => {
      const tk = HALF * Math.log2(16 / (15 - 2 * k)); /* 剩餘數與 16×(1/2)^(t/40) 同步 */
      const pk = tk > 120 ? Infinity : T0 + (T1 - T0) * tk / 120;   /* 換成這一步的進度；最後一對留到 120 s 之後 */
      const A = SPOT[pair * 2], B = SPOT[pair * 2 + 1];
      const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2;
      if (p < pk) {
        const m = ease((p - pk + 0.05) / 0.05);
        [A, B].forEach(([x, z], j) => {
          const wob = 1 - m, i = pair * 2 + j;
          ball(c, lerp(x, mx + (j ? 11 : -11), m) + Math.sin(t * 0.32 + i * 2.1) * 4 * wob, z + Math.cos(t * 0.27 + i * 1.3) * 4 * wob, 10, b);
        });
        return;
      }
      left -= 2;
      made++;
      const r = clamp((p - pk) / 0.13);
      const tx = 700 + k * 28;
      withAlpha(c, (1 - r) * 0.6, () => dot(c, mx, mz, y, 10 + r * 22));
      o2(c, lerp(mx, tx, ease(r)) + Math.sin(r * Math.PI * 3) * 6 * (1 - r), lerp(mz, 150 + (k % 2) * 26, r));
    });
    fitText(c, tr('冒出的 O₂', 'O₂ released'), 784, 112, 23, o, 280);
    fitText(c, tr('H₂O₂ ' + left + ' 個', 'H₂O₂: ' + left), 716, 416, 24, b, 150);
    fitText(c, tr('O₂ ' + made + ' 個', 'O₂: ' + made), 854, 416, 24, o, 130);
    fitText(c, tr('粒子為示意，水未畫出', 'Symbolic; water not drawn'), 784, 446, 22, d, 300);
  }

  /* ── 2 平均速率：0～40 s 的割線 ── */
  function average(c, p) {
    const run = ease(phase(p, 0.06, 0.26)), sec = ease(phase(p, 0.28, 0.42));
    const h = ease(phase(p, 0.42, 0.52)), v = ease(phase(p, 0.52, 0.64));
    graph(c);
    curve(c, conc, 120, rgba(b, 0.4), 3);
    curve(c, conc, 40 * run, b, 5);
    fitText(c, 'H₂O₂', 500, 318, 25, b, 100);
    if (sec > 0) line(c, X(0), Z(1), X(40 * sec), Z(1 - 0.5 * sec), y, 4);
    vec(c, X(0), Z(1), lerp(X(0), X(40), h), Z(1), g, 4);
    vec(c, X(40), Z(1), X(40), lerp(Z(1), Z(0.5), v), o, 4);
    withAlpha(c, h, () => fitText(c, 'Δt ＝ 40 s', X(20) + 4, 120, 24, g, 150));
    withAlpha(c, v, () => fitText(c, 'Δ[H₂O₂] ＝ −0.50 M', X(40) + 14, Z(0.76), 26, o, 320, 'left'));
    dot(c, X(0), Z(1), y, 8);
    dot(c, X(40 * run), Z(conc(40 * run)), y, 8);
    withAlpha(c, sec, () => fitText(c, tr('割線', 'Secant'), 142, 232, 24, y, 74));

    const q1 = ease(phase(p, 0.62, 0.7)), q2 = ease(phase(p, 0.7, 0.77)), q3 = ease(phase(p, 0.77, 0.84));
    box(c, 632, 100, 292, 340, rgba(d, 0.4), '#132f27', 14, 2);
    fitText(c, tr('H₂O₂ 的消耗速率', 'H₂O₂ consumption rate'), 778, 134, 25, w, 270);
    fitText(c, tr('＝ 割線斜率的大小', '= size of the secant slope'), 778, 172, 23, y, 272);
    withAlpha(c, q1, () => fitText(c, '0.50 M', lerp(560, 778, q1), 232, 30, o, 200));
    withAlpha(c, q2, () => {
      line(c, 778 - 80 * q2, 258, 778 + 80 * q2, 258, w, 3);
      fitText(c, '40 s', 778, 286, 30, g, 200);
    });
    withAlpha(c, q3, () => {
      box(c, 652, lerp(350, 338, q3), 252, 70, y, '#13352e', 12, 3);
      fitText(c, '0.0125 M/s', 778, lerp(385, 373, q3), 34, y, 230);
    });
  }

  /* ── 3 越來越慢：把每一段的下降量搬到右邊並排 ── */
  function slowing(c, p) {
    graph(c);
    curve(c, conc, 120, b, 4);
    box(c, 624, 88, 308, 360, rgba(d, 0.4), '#132f27', 14, 2);
    fitText(c, tr('每 40 s 的減少量', 'Drop in each 40 s'), 778, 114, 24, w, 290);
    line(c, 636, 306, 920, 306, d, 2);
    fitText(c, tr('平均速率 (M/s)', 'Average rate (M/s)'), 778, 378, 23, w, 290);
    const cols = [o, y, g];
    ['0.0125', '0.00625', '0.003125'].forEach((rate, i) => {
      const s = 0.03 + i * 0.27;
      const q = p0 => ease(phase(p, s + p0[0], s + p0[1]));
      const sec = q([0, 0.07]), drop = q([0.07, 0.13]), fly = q([0.13, 0.22]), txt = q([0.21, 0.27]);
      const ta = i * 40, tb = ta + 40, m0 = conc(ta), m1 = conc(tb), col = cols[i], cx = 674 + i * 101;
      if (sec > 0) {
        line(c, X(ta), Z(m0), lerp(X(ta), X(tb), sec), lerp(Z(m0), Z(m1), sec), col, 3.5);
        line(c, X(ta), Z(m0), lerp(X(ta), X(tb), sec), Z(m0), rgba(col, 0.6), 2, true);
        dot(c, X(ta), Z(m0), col, 6);
      }
      const H = (m0 - m1) * KZ;
      if (drop > 0) {
        c.fillStyle = rgba(col, 0.8);
        c.fillRect(X(tb) - 6, Z(m0), 12, H * drop);
      }
      if (fly > 0) {
        const bw = lerp(12, 48, fly);
        c.fillStyle = rgba(col, 0.85);
        c.fillRect(lerp(X(tb), cx, fly) - bw / 2, lerp(Z(m0), 305 - H, fly), bw, H);
      }
      withAlpha(c, txt, () => {
        fitText(c, ['0.50 M', '0.25 M', '0.125 M'][i], cx, 305 - H - 18, 23, col, 98);
        fitText(c, ta + '–' + tb + ' s', cx, 328, 22, d, 98);
        fitText(c, rate, cx, 416, 22, col, 98);
      });
      if (sec >= 1) dot(c, X(tb), Z(m1), col, 6);
    });
  }

  /* ── 4 瞬時速率：Δt 縮到 0，割線變成 t ＝ 40 s 的切線 ── */
  const KEYS = [[80, '0.00469'], [40, '0.00625'], [20, '0.00732'], [10, '0.00796'], [0, '0.00866']];
  function instant(c, p) {
    /* 每個 Δt 停一下，再滑到下一個 */
    const u = phase(p, 0.08, 0.64) * 4, i = Math.min(3, Math.floor(u));
    const dt = lerp(KEYS[i][0], KEYS[i + 1][0], ease((u - i - 0.35) / 0.65));
    const done = u >= 4;
    const slope = dt < 0.01 ? TANGENT : (0.5 - conc(40 + dt)) / dt;
    graph(c);
    curve(c, conc, 120, b, 4);
    const ln = t => 0.5 - slope * (t - 40);
    const end = Math.min(124, 40 + 0.5 / slope);
    const tri = ease(phase(p, 0.68, 0.83));
    if (tri > 0) {
      c.beginPath();
      c.moveTo(X(40), Z(0.5));
      c.lineTo(X(40), Z0);
      c.lineTo(X(end), Z0);
      c.closePath();
      c.fillStyle = rgba(y, 0.13 * tri);
      c.fill();
      line(c, X(40), Z(0.5), X(40), lerp(Z(0.5), Z0, clamp(tri * 2)), o, 4);
      line(c, X(40), Z0, lerp(X(40), X(end), clamp(tri * 2 - 1)), Z0, g, 5);
      withAlpha(c, tri, () => {
        fitText(c, '0.50 M', X(40) - 10, 316, 24, o, 100, 'right');
        fitText(c, '57.7 s', X(40) + 50, Z0 - 20, 24, g, 84);
      });
    }
    line(c, X(0), Z(ln(0)), X(end), Z(ln(end)), y, 4);
    if (!done) {
      line(c, X(40 + dt), Z(conc(40 + dt)), X(40 + dt), Z0, rgba(g, 0.55), 2, true);
      line(c, X(40), Z(0.5), X(40), Z0, rgba(g, 0.55), 2, true);
      dot(c, X(40 + dt), Z(conc(40 + dt)), g, 8);
    }
    dot(c, X(40), Z(0.5), w, 8);
    fitText(c, 't ＝ 40 s', X(40) + 12, Z(0.5) - 30, 24, w, 160, 'left');
    withAlpha(c, tri, () => {
      fitText(c, '0.50 M ÷ 57.7 s', 460, 152, 26, w, 270);
      fitText(c, '≈ 0.0087 M/s', 460, 190, 30, y, 270);
    });

    box(c, 632, 92, 292, 356, rgba(d, 0.4), '#132f27', 14, 2);
    fitText(c, 'Δt', 692, 120, 25, g, 100);
    fitText(c, tr('斜率大小 (M/s)', 'Slope size (M/s)'), 826, 120, 23, w, 180);
    line(c, 648, 142, 908, 142, rgba(d, 0.5), 2);
    KEYS.forEach(([v, s], k) => {
      const a = k === 4 ? ease(phase(u, 3.85, 4)) : ease(phase(u, k - 0.12, k + 0.12));
      const now = k === 4 ? done : !done && Math.round(u - 0.2) === k;
      const z = 176 + k * 56;
      withAlpha(c, a, () => {
        if (now) box(c, 644, z - 25, 268, 50, y, '#1d4338', 10, 2.5);
        fitText(c, v ? v + ' s' : tr('切線', 'Tangent'), 692, z, 25, k === 4 ? y : g, 88);
        fitText(c, s, 826, z, 27, k === 4 ? y : w, 160);
      });
    });
  }

  /* ── 5 係數換算：0.50 M 的長條切成兩半，和 O₂ 的 0.25 M 一樣高 ── */
  function coefficient(c, p) {
    const s1 = ease(phase(p, 0.04, 0.18)), fly = ease(phase(p, 0.2, 0.36)), r1 = ease(phase(p, 0.36, 0.44));
    const cut = ease(phase(p, 0.48, 0.62)), r2 = ease(phase(p, 0.62, 0.7)), fin = ease(phase(p, 0.74, 0.84));
    graph(c);
    curve(c, conc, 120, rgba(b, 0.45), 3);
    curve(c, oxy, 120, rgba(o, 0.45), 3);
    curve(c, conc, 40, b, 5);
    curve(c, oxy, 40, o, 5);
    line(c, X(0), Z(1), lerp(X(0), X(40), s1), lerp(Z(1), Z(0.5), s1), y, 3);
    line(c, X(0), Z(0), lerp(X(0), X(40), s1), lerp(Z(0), Z(0.25), s1), y, 3);
    line(c, X(0), Z(1), X(40), Z(1), rgba(d, 0.7), 2, true);
    c.fillStyle = rgba(b, 0.8);
    c.fillRect(X(40) - 6, Z(1), 12, 0.5 * KZ * s1);
    c.fillStyle = rgba(o, 0.85);
    c.fillRect(X(40) - 6, Z0 - 0.25 * KZ * s1, 12, 0.25 * KZ * s1);
    withAlpha(c, s1, () => {
      fitText(c, 'Δ[H₂O₂] ＝ −0.50 M', X(40) + 16, Z(0.8), 25, b, 330, 'left');
      fitText(c, 'Δ[O₂] ＝ ＋0.25 M', X(40) + 16, Z(0.06), 25, o, 250, 'left');
    });

    box(c, 632, 88, 292, 362, rgba(d, 0.4), '#132f27', 14, 2);
    line(c, 778, 100, 778, 376, rgba(d, 0.28), 2);
    fitText(c, 'H₂O₂', 705, 112, 25, b, 120);
    fitText(c, 'O₂', 851, 112, 25, o, 120);
    line(c, 646, 268, 910, 268, d, 2);
    const hh = 0.25 * KZ, base = 267;
    if (fly > 0) {
      const bw = lerp(12, 46, fly);
      const hx = lerp(X(40), 705, fly), hz = lerp(Z(1), base - 2 * hh, fly);
      /* 下半留在原位；上半切開後淡成虛框 */
      c.fillStyle = rgba(b, 0.85);
      c.fillRect(hx - bw / 2, hz + hh, bw, hh);
      c.fillStyle = rgba(b, 0.85 * (1 - 0.82 * cut));
      c.fillRect(hx - bw / 2, hz - 6 * cut, bw, hh);
      c.fillStyle = rgba(o, 0.88);
      c.fillRect(lerp(X(40), 851, fly) - bw / 2, lerp(Z0 - hh, base - hh, fly), bw, hh);
    }
    if (cut > 0) {
      line(c, 670, base - hh - 3, lerp(670, 740, clamp(cut * 2)), base - hh - 3, w, 3);
      line(c, 740, base - hh - 3, lerp(740, 874, clamp(cut * 2 - 1)), base - hh - 3, rgba(w, 0.8), 2, true);
    }
    withAlpha(c, r1, () => {
      fitText(c, '0.0125 M/s', 705, 292, 22, b, 138);
      fitText(c, '0.00625 M/s', 851, 292, 22, o, 140);
    });
    withAlpha(c, cut, () => {
      fitText(c, '÷ 2', 705, 326, 26, y, 100);
      fitText(c, '÷ 1', 851, 326, 26, y, 100);
    });
    withAlpha(c, r2, () => {
      fitText(c, '0.00625', 705, 360, 26, w, 136);
      fitText(c, '0.00625', 851, 360, 26, w, 136);
    });
    withAlpha(c, fin, () => {
      box(c, 648, lerp(400, 386, fin), 260, 52, y, '#1d4338', 12, 3);
      fitText(c, 'r ＝ 0.00625 M/s', 778, lerp(427, 413, fin), 28, y, 244);
    });
  }

  const SCENES = [changing, average, slowing, instant, coefficient];

  mount('rate', (c, {n, p}) => {
    const titles = [
      tr('誰在變：H₂O₂ 減少，O₂ 增加', 'What Changes: H₂O₂ Falls, O₂ Rises'),
      tr('平均速率：0～40 s 兩點連線的斜率', 'Average Rate: Slope of the Line from 0 to 40 s'),
      tr('同樣過 40 s，減少量一次比一次小', 'Equal 40 s Intervals, Smaller Drops Each Time'),
      tr('瞬時速率：Δt 越縮越小，割線變成切線', 'Instantaneous Rate: As Δt Shrinks, Secant Becomes Tangent'),
      tr('除以係數，兩種物質算出同一個速率', 'Divide by the Coefficients: One Reaction Rate')
    ];
    const footers = [
      tr('2H₂O₂ → 2H₂O ＋ O₂：每用掉 2 個 H₂O₂，生成 1 個 O₂', '2H₂O₂ → 2H₂O + O₂: every 2 H₂O₂ used give 1 O₂'),
      tr('平均速率 ＝ −Δ[H₂O₂] ÷ Δt ＝ 0.50 M ÷ 40 s ＝ 0.0125 M/s', 'Average rate = −Δ[H₂O₂] ÷ Δt = 0.50 M ÷ 40 s = 0.0125 M/s'),
      tr('H₂O₂ 濃度越低，曲線越平緩，速率越小', 'As [H₂O₂] falls, the curve flattens and the rate drops'),
      tr('t ＝ 40 s 時，H₂O₂ 的瞬時消耗速率約 0.0087 M/s', 'At t = 40 s, H₂O₂ is being used up at about 0.0087 M/s'),
      tr('r ＝ −(1/2)Δ[H₂O₂]/Δt ＝ Δ[O₂]/Δt（0～40 s 的平均）', 'r = −(1/2)Δ[H₂O₂]/Δt = Δ[O₂]/Δt  (average over 0–40 s)')
    ];
    frame(c, titles[n - 1], footers[n - 1]);
    SCENES[n - 1](c, p);
  }, [9, 8, 9, 9, 9]);
})();
