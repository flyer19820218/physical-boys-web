/* hs_chem_16 Animation: 活化能、溫度與催化劑 (cvs-catalyst, 960 × 540)
   動能分布用 Maxwell–Boltzmann 式算出（能量以低溫的 kT 為單位）；100 顆點＝100 個分子，
   過門檻的顆數由同一條分布算出：Ea＝4 → 5 個，升溫 1.4 倍 → 13 個，催化後 Ea＝2.4 → 19 個。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, dot, box, axes, mount} = window.C01;
  const TAU = Math.PI * 2;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };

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

  /* ── 動能分布 ── */
  const EA = 4, EC = 2.4, HOT = 1.4;
  const X0 = 90, Y0 = 420, UX = 82, UY = 600, EMAX = 9.4;
  const pdf = (e, T) => { const q = e / T; return 2 / Math.sqrt(Math.PI) * Math.sqrt(q) * Math.exp(-q) / T; };
  const px = e => X0 + e * UX, py = f => Y0 - f * UY;

  /* 100 個分子的能量＝分布的第 0.5、1.5…99.5 百分位；升溫時每個能量同乘 T */
  const Q = (() => {
    const out = [], h = 0.001;
    let sum = 0, e = 0;
    while (out.length < 100 && e < 20) {
      sum += pdf(e + h / 2, 1) * h;
      e += h;
      while (out.length < 100 && sum >= (out.length + 0.5) / 100) out.push(e);
    }
    return out;
  })();
  const above = (T, ea) => Q.filter(q => q * T >= ea).length;

  function curve(c, T, col, lw, upto = 1, dash = false) {
    c.save();
    c.beginPath();
    c.moveTo(px(0), py(0));
    for (let i = 1; i <= 240 * upto; i++) {
      const e = EMAX * (i / 240) ** 1.5;
      c.lineTo(px(e), py(pdf(e, T)));
    }
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.lineJoin = 'round';
    if (dash) c.setLineDash([7, 7]);
    c.stroke();
    c.restore();
  }

  function area(c, T, from, col) {
    c.beginPath();
    c.moveTo(px(from), Y0);
    for (let i = 0; i <= 120; i++) {
      const e = lerp(from, EMAX, i / 120);
      c.lineTo(px(e), py(pdf(e, T)));
    }
    c.lineTo(px(EMAX), Y0);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }

  /* fall：0～1 分子依序落到自己的能量位置；lit：門檻右邊亮起 */
  function molecules(c, T, ea, fall, lit) {
    Q.forEach((q, i) => {
      const u = (i * 0.618034) % 1, e = q * T;
      const f = clamp((fall * 1.35 - ((i * 37) % 100) / 100) / 0.35);
      if (f <= 0) return;
      const z = Math.min(Y0 - 7, py(pdf(e, T) * (0.08 + 0.82 * u)));
      const pass = e >= ea;
      withAlpha(c, f * 4, () => dot(c, px(e), lerp(100, z, f * f), pass && lit > 0.5 ? y : rgba(b, 0.75), pass ? 5.5 + 1.5 * lit : 5.5));
    });
  }

  /* dash＝原本的門檻：標籤改放線的右側，不擋住左移的新門檻 */
  function gate(c, ea, grow, col, label, labelZ, dash = false) {
    if (grow <= 0) return;
    line(c, px(ea), lerp(labelZ + 18, Y0, grow), px(ea), labelZ + 18, col, dash ? 2.5 : 4, dash);
    withAlpha(c, grow * 2, () => dash ? fitText(c, label, px(ea) + 10, labelZ + 18, 24, col, 138, 'left') : fitText(c, label, px(ea), labelZ, 24, col, 230));
  }

  const plotAxes = c => axes(c, X0, Y0, 815, 330, tr('分子動能', 'Kinetic energy'), tr('分子數', 'Number of molecules'));

  function counter(c, n, col, extra) {
    box(c, 570, 100, 340, extra ? 166 : 124, rgba(col, 0.8), '#132f27', 14, 2.5);
    fitText(c, tr('動能達到 Ea 的分子', 'Molecules with at least Ea'), 740, 132, 24, w, 316);
    fitText(c, tr('100 個中有 ' + n + ' 個', n + ' out of 100'), 740, 182, 34, col, 316);
    if (extra) fitText(c, extra, 740, 236, 23, d, 320);
  }

  /* ── 1 能量有高有低 ── */
  function spread(c, p) {
    const lit = ease(phase(p, 0.7, 0.8));
    plotAxes(c);
    withAlpha(c, lit, () => area(c, 1, EA, rgba(y, 0.38)));
    molecules(c, 1, EA, phase(p, 0.02, 0.44), lit);
    curve(c, 1, b, 4, phase(p, 0.44, 0.58));
    gate(c, EA, ease(phase(p, 0.59, 0.69)), o, tr('活化能 Ea', 'Activation energy Ea'), 112);
    withAlpha(c, lit, () => counter(c, above(1, EA), y));
  }

  /* ── 2 升溫 ── */
  function heat(c, p) {
    const q = ease(phase(p, 0.12, 0.74)), T = lerp(1, HOT, q);
    plotAxes(c);
    area(c, T, EA, rgba(y, 0.38));
    molecules(c, T, EA, 1, 1);
    curve(c, 1, rgba(b, 0.85), 2.5, 1, true);
    curve(c, T, W5.mix(b, o, q), 4);
    fitText(c, tr('低溫', 'Cooler'), 186, 146, 24, b, 110, 'left');
    withAlpha(c, phase(p, 0.66, 0.78), () => fitText(c, tr('高溫', 'Hotter'), 262, 252, 24, o, 110, 'left'));
    gate(c, EA, 1, o, tr('活化能 Ea', 'Activation energy Ea'), 112);
    counter(c, above(T, EA), y, tr('總面積不變：都是 100 個', 'Same area: 100 molecules'));
  }

  /* ── 4 門檻左移 ── */
  function lower(c, p) {
    const q = ease(phase(p, 0.14, 0.74)), ea = lerp(EA, EC, q);
    plotAxes(c);
    area(c, 1, ea, rgba(y, 0.38));
    molecules(c, 1, ea, 1, 1);
    curve(c, 1, b, 4);
    gate(c, EA, 1, o, tr('原本的 Ea', 'Original Ea'), 134, true);
    if (q > 0) {
      gate(c, ea, 1, g, tr('催化後的 Ea', 'Catalysed Ea'), 112);
      if (q > 0.3) vec(c, px(EA) - 8, 214, px(ea) + 8, 214, g, 3.5);
    }
    counter(c, above(1, ea), y, tr('溫度相同，曲線沒變', 'Curve unchanged (same T)'));
  }

  /* ── 3 能量圖：Ea 比例與第 1、4 步相同（4：2.4），1 單位＝50 px ── */
  const ZR = 332, U = 50, DH = -1.2;
  const lv = e => ZR - e * U;
  const knots = {
    plain: [[330, 0], [500, EA], [670, DH]],
    cat: [[330, 0], [435, EC], [505, 0.9], [570, 1.7], [670, DH]]
  };
  function path(k, x) {
    const K = knots[k];
    if (x <= K[0][0]) return K[0][1];
    for (let i = 1; i < K.length; i++) if (x <= K[i][0]) {
      const t = (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0]);
      return lerp(K[i - 1][1], K[i][1], ease(t));
    }
    return DH;
  }
  function track(c, k, col, upto) {
    if (upto <= 0) return;
    const end = lerp(110, 780, upto);
    c.save();
    c.beginPath();
    for (let x = 110; x <= end; x += 2) c.lineTo(x, lv(path(k, x)));
    c.strokeStyle = col;
    c.lineWidth = 4.5;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
    c.restore();
  }
  function span(c, x, z, Z, col) {
    const m = (z + Z) / 2;
    vec(c, x, m, x, z, col, 3.5);
    vec(c, x, m, x, Z, col, 3.5);
  }

  function diagram(c, p) {
    const a = phase(p, 0.02, 0.18), k = phase(p, 0.42, 0.54);
    const eaQ = ease(phase(p, 0.18, 0.24)), ecQ = ease(phase(p, 0.53, 0.59)), hQ = ease(phase(p, 0.76, 0.83));
    axes(c, 80, 420, 830, 325, tr('反應進程', 'Reaction progress'), tr('能量', 'Energy'));
    track(c, 'plain', o, a);
    track(c, 'cat', g, k);
    fitText(c, tr('反應物', 'Reactants'), 190, ZR + 30, 25, w, 180);
    withAlpha(c, phase(a, 0.8, 1), () => fitText(c, tr('生成物', 'Products'), 750, lv(DH) - 24, 25, w, 116));

    withAlpha(c, eaQ, () => {
      line(c, 150, lv(EA), 500, lv(EA), rgba(o, 0.7), 2, true);
      span(c, 160, ZR - 3, lv(EA) + 2, o);
      fitText(c, tr('原本的 Ea', 'Original Ea'), 176, lv(EA) + 26, 24, o, 170, 'left');
      fitText(c, tr('沒有催化劑', 'No catalyst'), 556, lv(EA) + 10, 24, o, 200, 'left');
    });
    withAlpha(c, ecQ, () => {
      line(c, 214, lv(EC), 435, lv(EC), rgba(g, 0.8), 2, true);
      span(c, 224, ZR - 3, lv(EC) + 2, g);
      fitText(c, tr('催化後 Ea', 'Catalysed Ea'), 238, lv(EC) + 28, 24, g, 146, 'left');
      fitText(c, tr('有催化劑', 'With catalyst'), 644, lv(1.7) + 8, 24, g, 200, 'left');
      vec(c, 638, lv(1.7) + 8, 596, lv(1.45), g, 2.5);
    });

    /* 同樣能量（3 單位）的碰撞：原路爬到一半退回，矮路過得去 */
    const E = 3;
    let bx = 290, bz;
    const top = (() => { let x = 330; while (path('plain', x) < E) x++; return x; })();
    const t1 = phase(p, 0.25, 0.4), t2 = ease(phase(p, 0.6, 0.76));
    if (t2 > 0) { bx = lerp(290, 678, t2); bz = lv(path('cat', bx)); }
    else { bx = lerp(290, top, Math.sin(Math.PI * t1)); bz = lv(path('plain', bx)); }
    withAlpha(c, phase(p, 0.18, 0.24), () => {
      dot(c, bx, bz - 13, y, 11);
      dot(c, bx - 4, bz - 17, 'rgba(255,255,255,0.75)', 3);
    });

    withAlpha(c, hQ, () => {
      line(c, 300, ZR, 860, ZR, rgba(w, 0.5), 2, true);
      line(c, 780, lv(DH), 860, lv(DH), rgba(w, 0.5), 2, true);
      span(c, 838, ZR + 2, lv(DH) - 2, w);
      fitText(c, tr('ΔH 不變', 'Same ΔH'), 850, ZR - 24, 25, y, 130);
    });
  }

  /* ── 5 完好皮膚與小傷口（剖面示意） ── */
  const SURF = 308, CORN = 32, BASE = 416, R = 22;
  const LIQ = 'rgba(150,215,250,0.62)';
  const CUT = {t: 27, b: 16, h: 45};
  function cutPath(c, x) {
    c.beginPath();
    c.moveTo(x - CUT.t, SURF - 2);
    c.lineTo(x - CUT.b - 1, SURF + CUT.h - 9);
    c.quadraticCurveTo(x - CUT.b + 1, SURF + CUT.h, x - CUT.b + 9, SURF + CUT.h);
    c.lineTo(x + CUT.b - 9, SURF + CUT.h);
    c.quadraticCurveTo(x + CUT.b - 1, SURF + CUT.h, x + CUT.b + 1, SURF + CUT.h - 9);
    c.lineTo(x + CUT.t, SURF - 2);
    c.closePath();
  }
  function enzyme(c, x, z, r = 9, a = 0) {
    c.save();
    c.translate(x, z);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r, 0.55, TAU - 0.55);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = '#0f4a38';
    c.lineWidth = 1.5;
    c.stroke();
    c.restore();
  }
  function skin(c, cx, cut) {
    const L = cx - 205, WD = 410;
    c.save();
    W5.rr(c, L, SURF, WD, BASE - SURF, 6);
    c.clip();
    c.fillStyle = '#86675a';
    c.fillRect(L, SURF, WD, BASE - SURF);
    c.fillStyle = '#d3b795';
    c.fillRect(L, SURF, WD, CORN);
    /* 角質層：扁平、一層層交錯 */
    c.strokeStyle = 'rgba(120,88,62,0.45)';
    c.lineWidth = 1.5;
    for (let r = 0; r < 3; r++) {
      const z = SURF + r * CORN / 3;
      c.beginPath();
      if (r) { c.moveTo(L + 140, z); c.lineTo(L + WD, z); }
      for (let x = L + 150 + (r % 2) * 22; x < L + WD; x += 44) { c.moveTo(x, z); c.lineTo(x, z + CORN / 3); }
      c.stroke();
    }
    if (cut) {
      cutPath(c, cx);
      c.fillStyle = '#0d201a';
      c.fill();
    }
    c.restore();
    [-176, -138, -100, -62, 62, 100, 138, 176].forEach((k, i) => enzyme(c, cx + k, SURF + CORN + 18 + (i % 2) * 5, 9, i * 1.3));
    if (cut) SITES.forEach(s => enzyme(c, cx + s.ex, s.ez, 9, s.a));
    else [-24, 14].forEach((k, i) => enzyme(c, cx + k, SURF + CORN + 20, 9, i + 0.6));
    fitText(c, tr('角質層', 'Outer layer'), L + 12, SURF + CORN / 2 + 1, 22, '#3a2a20', 126, 'left');
    enzyme(c, L + 24, BASE - 17, 9);
    fitText(c, tr('過氧化氫酶（酵素）', 'Catalase (enzyme)'), L + 42, BASE - 16, 22, w, 250, 'left');
  }
  /* 傷口壁上的酵素；(x, z) 為泡泡長出的位置 */
  const SITES = [
    {ex: -28, ez: SURF + 39, a: 0, x: -11, z: SURF + 34},
    {ex: 28, ez: SURF + 39, a: Math.PI, x: 11, z: SURF + 34},
    {ex: 0, ez: SURF + CUT.h + 10, a: -Math.PI / 2, x: 0, z: SURF + 38}
  ];
  const peroxide = (c, x, z) => { dot(c, x - 2.2, z, '#ffab7d', 2.3); dot(c, x + 2.2, z, '#ffab7d', 2.3); };

  /* 泡泡停在液面上堆成一小堆 */
  const FOAM = [[-14, 10, 10], [13, 10, 11], [-36, 9, 9], [36, 9, 9], [0, 28, 10], [-23, 26, 9], [23, 28, 9], [-10, 45, 8], [11, 46, 9]];

  function bubble(c, x, z, r) {
    c.beginPath();
    c.arc(x, z, r, 0, TAU);
    c.fillStyle = 'rgba(225,245,255,0.22)';
    c.fill();
    c.strokeStyle = '#e4f6ff';
    c.lineWidth = 2;
    c.stroke();
    dot(c, x - r * 0.35, z - r * 0.35, 'rgba(255,255,255,0.85)', r * 0.2);
  }

  function skins(c, p) {
    const D = window.ChemDropper, q = phase(p, 0.04, 0.34);
    const sp = ease(phase(p, 0.04 + 0.3 * D.SPLASH, 0.36));       /* 液滴碰到表面後才攤開／流入 */
    const react = phase(p, 0.36, 0.82), done = ease(phase(p, 0.7, 0.82));
    line(c, 480, 88, 480, 448, rgba(d, 0.28), 2);
    [250, 710].forEach((cx, side) => {
      const L = cx - 205;
      fitText(c, side ? tr('有小傷口', 'Small cut') : tr('完好的皮膚', 'Unbroken skin'), L, 100, 26, w, 182, 'left');
      skin(c, cx, side === 1);

      if (sp > 0) {
        c.save();
        if (side) {
          cutPath(c, cx);
          c.clip();
          c.fillStyle = LIQ;
          const top = SURF + CUT.h * (1 - sp);
          c.fillRect(cx - 40, top, 80, SURF + CUT.h - top);
        } else {
          c.beginPath();
          c.ellipse(cx, SURF, lerp(26, 92, sp), lerp(26, 12, sp), 0, Math.PI, TAU);
          c.closePath();
          c.fillStyle = LIQ;
          c.fill();
        }
        c.restore();
      }
      D.draw(c, {x: cx, y: 188, len: 34, scale: 1.2, fill: 0.62 - 0.25 * ease(q / 0.4), squeeze: D.squeezeAt(q), col: LIQ});
      if (q > 0 && q < D.SPLASH) D.drip(c, {q, x: cx, tipY: 188, surfY: side ? SURF + 8 : SURF, r: R, col: 'rgba(150,215,250,0.9)'});
      fitText(c, tr('雙氧水 H₂O₂', 'Peroxide H₂O₂'), cx + 30, 150, 23, '#ffb48c', 176, 'left');

      const molA = phase(sp, 0.7, 1);
      if (!side) {
        withAlpha(c, molA, () => { for (let i = 0; i < 10; i++) peroxide(c, cx - 67 + i * 15, SURF - 5 - (i % 2 && i > 1 && i < 8 ? 2.5 : 0)); });
        withAlpha(c, done, () => fitText(c, tr('角質層隔開，沒有明顯氣泡', 'Outer layer in the way: no bubbles seen'), cx, 438, 25, w, 420));
        return;
      }
      /* 每 2 個 H₂O₂ 在酵素上分解，長出一個 O₂ 泡泡，再上浮到液面 */
      FOAM.forEach((f, i) => {
        const s = SITES[i % 3], t = react * 11.2 - i;
        withAlpha(c, molA * (1 - phase(t, 0.35, 0.55)), () => [-1, 1].forEach(m => {
          const row = Math.floor(i / 3), hx = ((i % 3) - 1) * 14 * (1 - row * 0.12) + m * 3, hz = SURF + 9 + row * 11 + m * 2.7;
          const go = ease(phase(t, -0.3, 0.4));
          peroxide(c, cx + lerp(hx, s.x, go), lerp(hz, s.z, go));
        }));
        if (t <= 0.45) return;
        const grow = ease(phase(t, 0.45, 1)), up = ease(phase(t, 0.95, 2.1));
        const r = f[2] * lerp(0.55, 1, up) * grow;
        const x = lerp(s.x, f[0], up * up), z = lerp(s.z, SURF - f[1], up);
        bubble(c, cx + x, z, r);
      });
      withAlpha(c, done, () => {
        fitText(c, tr('氧氣 O₂ 泡泡', 'O₂ bubbles'), cx + 76, 238, 24, '#e4f6ff', 136, 'left');
        line(c, cx + 72, 244, cx + 38, 272, '#e4f6ff', 2);
        fitText(c, tr('酵素加速分解，馬上冒泡', 'Enzyme speeds it up: fizzing at once'), cx, 438, 25, y, 420);
      });
    });
  }

  const SCENES = [spread, heat, diagram, lower, skins];

  mount('catalyst', (c, {n, p}) => {
    const titles = [
      tr('同一溫度下，分子的動能有高有低', 'At One Temperature, Molecules Have a Spread of Energies'),
      tr('升溫：曲線變矮變寬，往右移', 'Heating: The Curve Flattens and Shifts Right'),
      tr('催化劑：換一條活化能較低的路', 'Catalyst: A Path with Lower Activation Energy'),
      tr('加催化劑：曲線不動，門檻左移', 'With a Catalyst: The Threshold Moves, Not the Curve'),
      tr('同一瓶雙氧水，滴在兩種地方', 'The Same Peroxide on Two Places')
    ];
    const footers = [
      tr('動能達到活化能的分子，碰撞時才可能反應（比例為示意）', 'Only molecules with at least Ea can react (fractions are illustrative)'),
      tr('溫度升高，能量達到 Ea 的分子比例明顯變大', 'At higher temperature a clearly larger fraction reaches Ea'),
      tr('反應物和生成物的能量都沒變，所以 ΔH 不變', 'Reactant and product energies are unchanged, so ΔH is unchanged'),
      tr('溫度不變，Ea 變小，過得了門檻的分子也變多', 'Same temperature, lower Ea: more molecules get over'),
      '2H₂O₂ → 2H₂O ＋ O₂'
    ];
    frame(c, titles[n - 1], footers[n - 1]);
    SCENES[n - 1](c, p);
  }, [9, 8, 9, 8, 9]);
})();
