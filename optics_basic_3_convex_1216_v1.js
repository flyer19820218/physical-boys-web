/* ==================================================================
   optics_basic_3_convex_1216_v1.js ｜ 光學三 分頁 2「同一片放大鏡，為什麼像會倒立、放大、甚至跑到鏡前？」（凸透鏡成像）
   5 步：1 三條光線找像（物在 3f）　2 物 3f → 2f　3 物 2f → 1.35f　4 物逼近焦點　5 物在 f 以內（放大鏡）
   依賴：W5 → M3 → OB3（optics_basic_3_common）→ 本檔
   註冊：W5.register('ob3_convex', { canvas:'cvs-ob3_convex', ... })；步驟鈕 btn-ob3_convex-1～5
   ------------------------------------------------------------------
   物理（OB3.thin、OB3.principal，不手寫像的位置）：f＝78 px；1/v＝1/f−1/u；m＝−v/u；三條特殊光線用 OB3.rayGeom 求。
     畫面上的 u、v、|m| 都是同一個公式算的數字（單位 f），畫在右上角；像的位置、大小、正倒、虛實與數字一致。
     光屏畫在像的位置（實像才有）；像跑出畫面（x>905）就不畫像和光屏，改寫「像跑到更遠的地方」。
     u＝f：R1、R2 折射後平行，R3 沒有交點（OB3.rayGeom 回 null），畫面上只有兩條平行光線。
   顏色：入射光黃、折射光珊瑚、焦點青、實像綠（實線）、虛像粉紅（虛線＋反向延長線）。蠟燭高 36 px（物的尖端是光線的出發點）。
   不畫人、不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OB3) return;
  const COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin, withA = M3.withA;
  const AY = OB3.AY, C = OB3.C, top = OB3.top, rich = OB3.rich, isEn = OB3.isEn;
  const STEPS = [15, 15, 15, 16, 15];
  const LX = 400, F = 78, H = 36, HL = 150, XMAX = 905;

  const fmt = v => (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, '');
  /* 物距 uf（單位 f）的成像性質 */
  function nature(uf) {
    const im = OB3.thin(uf, 1);
    if (im.inf) return { zh: '不成像（光線平行）', en: 'No image (rays parallel)', col: COL.white };
    if (!im.real) return { zh: '正立、放大的虛像', en: 'Upright, enlarged, virtual', col: C.virt };
    if (Math.abs(uf - 2) < 0.02) return { zh: '倒立、相等的實像', en: 'Inverted, same-size, real', col: C.real };
    return uf > 2 ? { zh: '倒立、縮小的實像', en: 'Inverted, smaller, real', col: C.real } : { zh: '倒立、放大的實像', en: 'Inverted, enlarged, real', col: C.real };
  }
  /* 舞台：蠟燭在 u（單位 f）；rays＝三條光線畫了幾成；imgA＝像的透明度 */
  function scene(c, s, uf, o) {
    o = o || {};
    const u = uf * F, xo = LX - u, im = OB3.thin(u, F), a = o.a == null ? 1 : o.a;
    OB3.axis(c, 0.5, 24, 936);
    OB3.lensShape(c, 1, LX, 'convex', HL, 15);
    OB3.focusMarks(c, 1, LX, F, { two: true });
    /* 光屏與像 */
    const xi = LX + im.v, off = !im.inf && im.real && xi > XMAX;
    if (!im.inf && im.real && !off && (o.imgA == null ? 1 : o.imgA) > 0.02) {
      const ia = o.imgA == null ? 1 : o.imgA;
      withA(c, ia, () => {
        c.save(); c.fillStyle = 'rgba(246,243,234,0.16)'; c.fillRect(xi - 4, AY - 150, 8, 300); c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2; c.strokeRect(xi - 4, AY - 150, 8, 300); c.restore();
        T(c, 1, L('光屏', 'Screen'), Math.min(xi, 905), AY + 166, COL.dim, 22);
      });
    }
    OB3.candle(c, 1, xo, H);
    const geo = OB3.principal(c, { LX, f: F, xo, H, hl: HL, xr: 936, gr: o.gr, which: o.which || [1, 2, 3], ext: o.ext, a });
    const ia = o.imgA == null ? 1 : o.imgA;
    if (!im.inf && !off) {
      if (im.real) OB3.candle(c, ia, xi, im.m * H, { col: C.real });
      else OB3.candle(c, ia, xi, im.m * H, { col: C.virt, dash: true });
    }
    /* u、v 距離 */
    withA(c, o.dist == null ? 1 : o.dist, () => {
      const y = AY + 70, dim = (x0, x1, txt, col) => {
        if (Math.abs(x1 - x0) < 14) return;
        W5.arrow(c, (x0 + x1) / 2, y, x1, y, col, 2.2, 9); W5.arrow(c, (x0 + x1) / 2, y, x0, y, col, 2.2, 9);
        W5.label(c, txt, (x0 + x1) / 2, y + 22, col, 22);
      };
      dim(xo, LX, 'u', C.ray);
      if (!im.inf && im.real && !off) dim(LX, xi, 'v', C.real);
    });
    return { im, xi, off };
  }
  /* 右上角讀數：u、v、|m| 與像的性質 */
  function readout(c, a, uf) {
    const im = OB3.thin(uf, 1), nt = nature(uf);
    const lines = im.inf
      ? ['u = ' + fmt(uf) + ' f', 'v = ∞']
      : ['u = ' + fmt(uf) + ' f', (im.real && im.v / F > 8) ? L('v 非常大', 'v very large') : 'v = ' + (im.real ? '' : '−') + fmt(Math.abs(im.v)) + ' f' + (im.real ? '' : L('（鏡前）', ' (front)')), '|m| = ' + fmt(Math.abs(im.m))];
    if (!im.inf && im.real && im.v / F > 8) lines.pop();
    const x = 936;
    M3.P(c, a, lines.join('   '), x, 108, COL.white, 22, 'right', true);
    M3.P(c, a, L(nt.zh, nt.en), x, 148, nt.col, 24, 'right');
  }

  /* ═══════════ 第 1 步：三條光線找像 ═══════════ */
  function step1(c, s) {
    const u = s.u, g = i => clamp01((u - (1.6 + i * 2.4)) / 2.0);
    const R = scene(c, s, 3, { gr: [g(0), g(1), g(2)], imgA: ease(clamp01((u - 9.0) / 1.2)), dist: fin(s, 1, 10.4, 0.5) });
    P(c, fin(s, 1, 1.8, 0.4), L('① 平行主軸 → 過焦點', '1  parallel → through F'), 30, 116, C.ray, 22, 'left');
    P(c, fin(s, 1, 4.2, 0.4), L('② 過中心 → 直進', '2  through centre → straight'), 30, 156, C.ray, 22, 'left');
    P(c, fin(s, 1, 6.6, 0.4), L('③ 過焦點 → 平行主軸', '3  through F → parallel'), 30, 196, C.ray, 22, 'left');
    readout(c, fin(s, 1, 10.0, 0.5), 3);
    top(c, 0.3 + 0.7 * s.k, '找像：三條特殊光線交在哪裡？', 'Finding the image: where do the 3 rays meet?');
    rich(c, fin(s, 1, 11.8, 0.6), isEn()
      ? [['The rays ', COL.white], ['meet at one point', C.real], [' — the image is there', COL.white]]
      : [['三條光線', COL.white], ['交在一點', C.real], ['，像就在那裡', COL.white]], 480, 505, COL.yellow);
    void R;
  }
  /* ═══════════ 第 2～5 步：物體移動，像跟著動 ═══════════ */
  function slide(s, n, a, b, t0, t1) { return lerp(a, b, M3.grow(s, n, t0, t1)); }
  function step2(c, s) {
    const uf = slide(s, 2, 3.4, 2, 1.8, 9.0);
    scene(c, s, uf, { dist: 1 });
    readout(c, fin(s, 2, 0.6, 0.5), uf);
    top(c, 0.3 + 0.7 * s.k, '物在 2f 以外：往 2f 走近', 'Object beyond 2f, moving toward 2f');
    rich(c, fin(s, 2, 10.0, 0.6), isEn()
      ? [['Object ', COL.white], ['2f', C.ray], [' → image ', COL.white], ['2f', C.real], [', same size', COL.white]]
      : [['物在', COL.white], ['2f', C.ray], ['，像也在', COL.white], ['2f', C.real], ['：倒立、相等', COL.white]], 480, 505, COL.yellow);
  }
  function step3(c, s) {
    const uf = slide(s, 3, 2, 1.35, 1.8, 9.0);
    const R = scene(c, s, uf, { dist: 1 });
    readout(c, fin(s, 3, 0.6, 0.5), uf);
    top(c, 0.3 + 0.7 * s.k, '物在 f 和 2f 之間：繼續靠近焦點', 'Object between f and 2f: closer to F');
    rich(c, fin(s, 3, 10.0, 0.6), isEn()
      ? [['Object nearer F → image ', COL.white], ['farther and bigger', C.real]]
      : [['物近像遠像變大：像跑到', COL.white], ['2f 以外', C.real], ['，而且更大', COL.white]], 480, 505, COL.yellow);
    void R;
  }
  function step4(c, s) {
    const uf = slide(s, 4, 1.35, 1.0, 1.8, 8.0), atF = s.n === 4 && s.u > 8.0;
    const R = scene(c, s, atF ? 1 : uf, { dist: 1, imgA: atF ? 0 : 1 });
    readout(c, fin(s, 4, 0.6, 0.5), atF ? 1 : uf);
    if (R.off || (!atF && uf < 1.16)) T(c, 1, L('像跑到更遠的地方 →', 'The image is far away →'), 700, 330, C.real, 24);
    T(c, fin(s, 4, 8.6, 0.5), L('折射後的光線平行，永遠不交會', 'After the lens the rays are parallel: they never meet'), 480, 440, COL.white, 22);
    top(c, 0.3 + 0.7 * s.k, '物逼近焦點：像一直跑遠', 'Object reaching F: the image runs away');
    rich(c, fin(s, 4, 10.8, 0.6), isEn()
      ? [['Object ', COL.white], ['at F', C.F], [': no image', COL.white]]
      : [['物在', COL.white], ['焦點上', C.F], ['：光線平行，', COL.white], ['不成像', COL.white]], 480, 505, COL.yellow);
  }
  function step5(c, s) {
    const uf = slide(s, 5, 0.9, 0.4, 1.8, 9.0);
    const R = scene(c, s, uf, { dist: 0, ext: M3.grow(s, 5, 0.6, 2.6) });
    readout(c, fin(s, 5, 0.6, 0.5), uf);
    /* 眼睛從鏡後看過去 */
    const ex = 880, ey = AY;
    withA(c, fin(s, 5, 2.4, 0.6), () => {
      c.save(); c.fillStyle = '#f6f3ea'; c.beginPath(); c.ellipse(ex, ey, 22, 14, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2a4a40'; c.beginPath(); c.arc(ex - 6, ey, 7, 0, Math.PI * 2); c.fill(); c.restore();
      T(c, 1, L('眼睛從鏡後看', 'Eye looks through the lens'), ex - 10, ey + 36, COL.dim, 22, 'right');
    });
    top(c, 0.3 + 0.7 * s.k, '物在 f 以內：放大鏡', 'Object inside f: a magnifying glass');
    rich(c, fin(s, 5, 10.2, 0.6), isEn()
      ? [['Inside F: rays spread; their ', COL.white], ['extensions', C.virt], [' meet → ', COL.white], ['upright, enlarged, virtual', C.virt]]
      : [['在 F 以內：光線散開，', COL.white], ['延長線', C.virt], ['才相交→', COL.white], ['正立放大虛像', C.virt]], 480, 505, COL.yellow);
    void R;
  }

  W5.register('ob3_convex', {
    canvas: 'cvs-ob3_convex', steps: STEPS,
    draw(c, s) { [null, step1, step2, step3, step4, step5][s.n](c, s); }
  });
  window.OB3Convex = { LX, F, H, nature };
})();
