/* ==================================================================
   optics_8_lab_bench_1212_v1.js ｜ 動手做：薄透鏡與環境介質光學實驗台（掛於 tab4）
   固定等雙凸透鏡（兩面曲率半徑 R ＝ 15 cm），三根畫布內滑桿（AGENTS 3.5）：
     物距 p（10～50 cm）、鏡片折射率 n_鏡（1.30～1.80）、環境折射率 n_介（1.00～1.75）
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OL) return;
  const { make, T, U, COL } = M4Lab;

  const BOX = { x: 34, y: 18, w: 600, h: 286 }, RBOX = { x: 648, y: 18, w: 278, h: 286 };
  const LX = 324, IY = 162, SC = 5.0, R_CM = 15, HO = 52;
  const BAR = [
    { key: 'p', y: 348, min: 10, max: 50, step: 1, zh: '物距 p', en: 'Object p', fmt: v => v.toFixed(0) + ' cm', col: COL.yellow },
    { key: 'nL', y: 416, min: 1.30, max: 1.80, step: 0.05, zh: '鏡片折射率 n_鏡', en: 'Lens n_L', fmt: v => v.toFixed(2), col: COL.teal },
    { key: 'nM', y: 484, min: 1.00, max: 1.75, step: 0.05, zh: '環境折射率 n_介', en: 'Medium n_M', fmt: v => v.toFixed(2), col: COL.green }
  ];
  const X0 = 304, X1 = 736;

  function setBar(S, b, x) {
    const f = U.clamp((x - X0) / (X1 - X0), 0, 1);
    S[b.key] = +(b.min + Math.round(f * (b.max - b.min) / b.step) * b.step).toFixed(2);
  }

  make({
    key: 'bench', tab: 'tab4',
    titleZh: '動手做：薄透鏡與環境介質光學實驗台',
    titleEn: 'Try it: thin-lens & ambient medium optical bench',
    subZh: '等雙凸透鏡（R ＝ 15 cm）：拖曳物距 p、鏡片 n_鏡 與環境 n_介，即時觀察焦距 f 與實／虛像變化。',
    subEn: 'Equiconvex lens (R = 15 cm): drag p, n_L, and n_M to test focal length f and real/virtual images.',
    tipZh: '挑戰：把環境折射率調得比鏡片還大（n_介 > n_鏡），讓雙凸透鏡反轉成發散鏡（f < 0）！',
    tipEn: 'Challenge: set medium index higher than lens index (n_M > n_L) so the biconvex lens diverges (f < 0)!',
    touchNone: true,
    init() { return { p: 30, nL: 1.50, nM: 1.00, drag: null }; },
    controls() { return []; },
    step() { return false; },
    draw(c, S) {
      const f = OL.lensmakerSym(R_CM, S.nL, S.nM);
      const g = OL.gauss(S.p, f);
      const xO = LX - S.p * SC, yTipO = IY - HO;

      /* 左側光學盒（背景色隨環境折射率 n_介 變化） */
      c.save();
      W5.rr(c, BOX.x, BOX.y, BOX.w, BOX.h, 12); c.clip();
      const medAlpha = 0.04 + (S.nM - 1) * 0.28;
      c.fillStyle = S.nM > S.nL + 1e-4
        ? 'rgba(255,170,64,' + Math.min(0.28, medAlpha).toFixed(3) + ')'
        : 'rgba(65,185,245,' + Math.min(0.28, medAlpha).toFixed(3) + ')';
      c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);

      OL.axis(c, BOX.x + 10, BOX.x + BOX.w - 10, IY);

      /* 鏡片：n_鏡 = n_介 時幾乎隱形 */
      const invisible = !isFinite(f) || Math.abs(f) > 1e5;
      OL.thinLens(c, LX, IY, 102, 'convex', {
        hw: 18,
        fill: invisible ? 'rgba(246,243,234,0.08)' : OL.C.lens,
        edge: invisible ? 'rgba(246,243,234,0.35)' : OL.C.lensEdge
      });

      /* 焦點標記（若在盒內） */
      if (!invisible) {
        const fx1 = LX - Math.abs(f) * SC, fx2 = LX + Math.abs(f) * SC;
        const fCol = f > 0 ? COL.teal : COL.coral;
        if (fx1 > BOX.x + 16 && fx1 < BOX.x + BOX.w - 16) OL.dot(c, fx1, IY, fCol, f > 0 ? 'F' : 'F\'', 22);
        if (fx2 > BOX.x + 16 && fx2 < BOX.x + BOX.w - 16) OL.dot(c, fx2, IY, fCol, f > 0 ? 'F\'' : 'F', 22);
      }

      /* 物體箭頭 O（當虛像與物體距離很近時稍微錯開標籤） */
      const closeVirt = !invisible && !g.inf && !g.real && Math.abs((LX + g.q * SC) - xO) < 48;
      OL.uprightArrow(c, xO, IY, HO, COL.yellow, { label: 'O', dx: closeVirt ? -12 : 0, dy: -2 });

      /* 兩條主光線：1. 平行主軸入射　2. 過鏡心直線前進 */
      OL.ray(c, xO, yTipO, LX, yTipO, { col: COL.yellow, lw: 3.4, mid: false });
      const slC = (IY - yTipO) / (LX - xO); /* 過鏡心斜率 > 0 */
      OL.ray(c, xO, yTipO, BOX.x + BOX.w, IY + slC * (BOX.x + BOX.w - LX), { col: COL.teal, lw: 3.2 });

      if (invisible) {
        /* n_鏡 = n_介：不偏折直行 */
        OL.ray(c, LX, yTipO, BOX.x + BOX.w, yTipO, { col: COL.yellow, lw: 3.4 });
      } else if (g.inf) {
        /* p = f：折射光與過鏡心光線平行射向無限遠 */
        OL.ray(c, LX, yTipO, BOX.x + BOX.w, yTipO + slC * (BOX.x + BOX.w - LX), { col: COL.yellow, lw: 3.4 });
      } else {
        const xI = LX + g.q * SC, hi = HO * g.m, yTipI = IY - hi;
        const slR = (yTipI - yTipO) / (xI - LX);
        OL.ray(c, LX, yTipO, BOX.x + BOX.w, yTipO + slR * (BOX.x + BOX.w - LX), { col: COL.yellow, lw: 3.4 });
        if (!g.real) {
          /* 虛像：向左畫虛線延伸交於 (xI, yTipI) */
          OL.ray(c, xI, yTipI, LX, yTipO, { col: COL.coral, lw: 2.2, dash: [6, 5], mid: false, a: 0.8 });
          OL.ray(c, xI, yTipI, LX, IY, { col: COL.teal, lw: 2.2, dash: [6, 5], mid: false, a: 0.8 });
        }
        if (xI > BOX.x + 14 && xI < BOX.x + BOX.w - 14 && Math.abs(hi) < 128) {
          OL.uprightArrow(c, xI, IY, hi, g.real ? COL.green : COL.coral, {
            dash: g.real ? null : [6, 4],
            label: g.real ? T('實像', 'Real') : T('虛像', 'Virt.'),
            dx: closeVirt ? 14 : 0,
            dy: hi >= 0 ? -2 : 4
          });
        }
      }

      U.label(c, 'R = 15 cm', BOX.x + 16, BOX.y + 28, COL.dim, 20, 'left', true);
      c.restore();

      c.save();
      c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.34)';
      W5.rr(c, BOX.x, BOX.y, BOX.w, BOX.h, 12); c.stroke();
      c.fillStyle = 'rgba(11,26,21,0.82)';
      W5.rr(c, RBOX.x, RBOX.y, RBOX.w, RBOX.h, 12); c.fill(); c.stroke();
      c.restore();

      /* 右側即時數值面板（pcx = 787） */
      const rx = RBOX.x + RBOX.w / 2;
      if (invisible) {
        U.pill(c, 'f = ∞', rx, 66, COL.white, 24, 'center', true);
        U.label(c, T('n_鏡 = n_介（不折光）', 'n_L = n_M (no bend)'), rx, 128, COL.yellow, 21);
        U.label(c, T('透鏡在介質中隱形！', 'Lens is invisible!'), rx, 180, COL.green, 21);
      } else {
        const fSign = f > 0 ? '+' : '';
        U.pill(c, 'f = ' + fSign + f.toFixed(1) + ' cm', rx, 64, f > 0 ? COL.teal : COL.coral, 23, 'center', true);
        U.label(c, f > 0 ? T('會聚透鏡 (f > 0)', 'Converging (f > 0)') : T('反轉發散！(f < 0)', 'Diverging! (f < 0)'),
          rx, 118, f > 0 ? COL.teal : COL.coral, 21);
        if (g.inf) {
          U.label(c, 'p = f → q = ∞', rx, 176, COL.yellow, 22, 'center', true);
          U.label(c, T('平行光射出不成像', 'Parallel exit rays'), rx, 228, COL.dim, 20);
        } else {
          const qSign = g.q > 0 ? '+' : '';
          U.label(c, 'q = ' + qSign + g.q.toFixed(1) + ' cm', rx, 174, g.real ? COL.green : COL.coral, 22, 'center', true);
          U.label(c, 'm = ' + (g.m > 0 ? '+' : '') + g.m.toFixed(2), rx, 218, COL.yellow, 22, 'center', true);
          const kind = g.real
            ? T('倒立實像 (q > 0)', 'Inverted real (q > 0)')
            : (g.m > 1 ? T('正立放大虛像', 'Upright mag. virtual') : T('正立縮小虛像', 'Upright dim. virtual'));
          U.label(c, kind, rx, 266, COL.white, 20);
        }
      }

      /* 三根畫布內滑桿 */
      BAR.forEach(b => {
        const kx = X0 + (X1 - X0) * (S[b.key] - b.min) / (b.max - b.min);
        U.label(c, T(b.zh, b.en), 42, b.y, COL.white, 22, 'left');
        c.save(); c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(246,243,234,0.25)';
        c.beginPath(); c.moveTo(X0, b.y); c.lineTo(X1, b.y); c.stroke();
        c.strokeStyle = b.col; c.beginPath(); c.moveTo(X0, b.y); c.lineTo(kx, b.y); c.stroke();
        c.beginPath(); c.arc(kx, b.y, 20, 0, Math.PI * 2); c.fillStyle = b.col; c.fill();
        c.lineWidth = 3.5; c.strokeStyle = '#ffffff'; c.stroke(); c.restore();
        U.label(c, b.fmt(S[b.key]), 918, b.y, b.col, 24, 'right', true);
      });
    },
    pointer(S, type, x, y) {
      if (type === 'up') { S.drag = null; return false; }
      if (type === 'down') {
        const b = BAR.find(q => Math.abs(y - q.y) < 34 && x > X0 - 38 && x < X1 + 38);
        if (!b) return false;
        S.drag = b; setBar(S, b, x); return true;
      }
      if (S.drag) { setBar(S, S.drag, x); return true; }
      return false;
    },
    result(S) {
      const f = OL.lensmakerSym(R_CM, S.nL, S.nM);
      const g = OL.gauss(S.p, f);
      if (S.nM > S.nL + 1e-4) {
        return '<div class="lw-big lw-ok">' +
          T('挑戰成功！n_介 > n_鏡 → 雙凸透鏡反轉成發散鏡（f = ' + f.toFixed(1) + ' cm < 0）✔',
            'Challenge cleared! n_M > n_L flips the biconvex lens to diverging (f = ' + f.toFixed(1) + ' cm < 0) ✔') +
          '</div><div>' +
          T('此時不論物距 p 多遠，都只會成正立縮小虛像（q = ' + g.q.toFixed(1) + ' cm，m = +' + g.m.toFixed(2) + '）。',
            'For any p, it now forms an upright diminished virtual image (q = ' + g.q.toFixed(1) + ' cm, m = +' + g.m.toFixed(2) + ').') +
          '</div>';
      }
      if (!isFinite(f) || Math.abs(f) > 1e5) {
        return '<div class="lw-big lw-c">' + T('n_鏡 = n_介：相對折射率 = 1，焦距 f = ∞（光線不偏折）', 'n_L = n_M: relative index = 1, focal length f = ∞ (no refraction)') + '</div><div>' +
          T('當玻璃折射率與周圍液體完全相同時，透鏡在液體中會像隱形一樣！', 'Matching the ambient refractive index makes a glass lens optically invisible!') + '</div>';
      }
      const qTxt = g.inf ? 'q = ∞' : ('q = ' + (g.q > 0 ? '+' : '') + g.q.toFixed(1) + ' cm，m = ' + (g.m > 0 ? '+' : '') + g.m.toFixed(2));
      return '<div class="lw-big lw-c">f = +' + f.toFixed(1) + ' cm　｜　' + qTxt + '</div><div>' +
        T('試試看：把 n_介 調到 1.35（接近水）觀察 f 變長；或調到比 n_鏡 更大觀察發散反轉！',
          'Try raising n_M toward n_L to stretch f, or above n_L to flip the lens into diverging!') + '</div>';
    },
    snapshot: S => ({ p: S.p, nL: S.nL, nM: S.nM })
  });
})();
