/* ==================================================================
   optics_basic_3_myopia_1216_v1.js ｜ 光學三 分頁 5「為什麼他看黑板像隔著一層霧？」（近視與凹透鏡）
   5 步：1 正常眼看遠　2 近視眼：水晶體太強，焦點在視網膜前　3 眼球太長也一樣　4 戴凹透鏡矯正　5 度數太弱／剛好／太強
   依賴：W5 → M3 → OB3（eyeScene、solveGlass…）→ 本檔；註冊 W5.register('ob3_myopia', {canvas:'cvs-ob3_myopia'})
   物理：與 hyper 檔相同的近軸眼睛模型；遠處＝平行光；近視眼 fe=150（<210）→ 焦點在視網膜前；
         眼鏡焦距由 OB3.solveGlass 二分法求得（凹透鏡，f<0）；第 5 步度數倍率 k：0.45（太弱）→1（剛好）→1.7（太強）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OB3) return;
  const COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin;
  const AY = OB3.AY, C = OB3.C, top = OB3.top, rich = OB3.rich, isEn = OB3.isEn;
  const STEPS = [13, 15, 16, 16, 18];
  const EX = 590, LEN = 210, GX = EX - 80, FAR = { par: true, x0: 60 };
  const FE_MYO = 150, E0 = OB3.eyeGeom(EX, LEN), E_LONG = OB3.eyeGeom(EX, 240);
  const G0 = OB3.solveGlass(E0, FAR, FE_MYO, GX), G1 = OB3.solveGlass(E_LONG, FAR, LEN, GX);
  const grow = (s, n, a, b) => M3.grow(s, n, a, b);
  const gf = (G, k) => k < 0.005 ? Infinity : G / k;
  const farLabel = (c, a) => { T(c, a, L('遠處來的光（平行）', 'Light from far away (parallel)'), 30, 116, C.ray, 22, 'left'); M3.withA(c, a, () => W5.arrow(c, 34, 140, 110, 140, C.ray, 3, 11)); };
  const tag = (c, a, t) => T(c, a, t, GX - 55, AY - 100, C.out, 22);

  function step1(c, s) {
    OB3.eyeScene(c, { E: E0, src: FAR, fe: LEN, g: grow(s, 1, 1.0, 6.0), labelA: fin(s, 1, 0.6, 0.5), spotA: fin(s, 1, 6.0, 0.5), focusA: fin(s, 1, 5.6, 0.5) });
    farLabel(c, fin(s, 1, 0.8, 0.5));
    T(c, fin(s, 1, 7.4, 0.5), L('正常眼看遠處，水晶體較薄', 'Normal eye, far object: thinner lens'), 330, 400, COL.white, 24);
    T(c, fin(s, 1, 9.0, 0.5), L('焦點剛好在視網膜上', 'Focus lands right on the retina'), 330, 440, C.real, 22);
    top(c, 0.3 + 0.7 * s.k, '正常眼：看遠處', 'Normal eye: looking far');
    rich(c, fin(s, 1, 10.4, 0.6), isEn() ? [['Normal: focus ', COL.white], ['on', C.real], [' the retina', COL.white]] : [['正常：焦點', COL.white], ['剛好在', C.real], ['視網膜上', COL.white]], 480, 505, COL.yellow);
  }
  function step2(c, s) {
    const fe = lerp(LEN, FE_MYO, ease(clamp01((s.u - 2.6) / 4.0)));
    OB3.eyeScene(c, { E: E0, src: FAR, fe, g: 1, labelA: 1, spotA: 1, focusA: 1 });
    farLabel(c, 1);
    T(c, fin(s, 2, 2.6, 0.5), L('近視眼：水晶體太凸，聚光太強', 'Myopia: the lens bends light too strongly'), 330, 400, C.out, 24);
    T(c, fin(s, 2, 8.6, 0.5), L('焦點落在視網膜前面 → 看遠模糊', 'Focus falls in front of the retina → far things blurry'), 330, 440, COL.coral, 22);
    top(c, 0.3 + 0.7 * s.k, '近視眼：看遠處', 'Myopia: looking far');
    rich(c, fin(s, 2, 10.8, 0.6), isEn() ? [['Focus ', COL.white], ['in front of', COL.coral], [' the retina → blurry', COL.white]] : [['焦點在視網膜', COL.white], ['前面', COL.coral], ['（近視）→ 看遠物模糊', COL.white]], 480, 505, COL.yellow);
  }
  function step3(c, s) {
    const Len = lerp(LEN, 240, ease(clamp01((s.u - 2.4) / 4.0))), E = OB3.eyeGeom(EX, Len);
    OB3.eyeScene(c, { E, src: FAR, fe: LEN, g: 1, labelA: 1, spotA: 1, focusA: 1 });
    farLabel(c, 1);
    T(c, fin(s, 3, 2.4, 0.5), L('眼球太長，水晶體正常也聚不到視網膜上', 'A too-long eyeball has the same problem'), 330, 400, COL.coral, 24);
    T(c, fin(s, 3, 9.4, 0.5), L('焦點一樣落在視網膜前面', 'Focus again lands in front of the retina'), 330, 440, COL.coral, 22);
    top(c, 0.3 + 0.7 * s.k, '眼球太長也是近視', 'A too-long eyeball is myopia too');
    rich(c, fin(s, 3, 11.8, 0.6), isEn() ? [['Too strong a lens ', COL.white], ['or', COL.white], [' too long an eye', COL.white]] : [['水晶體太強', COL.white], ['或', COL.white], ['眼球太長', COL.white], ['都會近視', COL.white]], 480, 505, COL.yellow);
  }
  function step4(c, s) {
    const ga = ease(clamp01((s.u - 2.2) / 3.5));                                   /* 戴上眼鏡的程度；鏡片度數固定 */
    OB3.eyeScene(c, { E: E0, src: FAR, fe: FE_MYO, glass: { x: GX, f: G0, a: ga }, g: 1, labelA: 1, spotA: 1, focusA: 1 });
    farLabel(c, 1); tag(c, ga, L('凹透鏡（眼鏡）', 'Concave lens (glasses)'));
    T(c, fin(s, 4, 4.0, 0.5), L('戴上凹透鏡，先讓光線發散一點', 'Put on a concave lens to spread the light first'), 330, 400, C.out, 24);
    T(c, fin(s, 4, 8.6, 0.5), L('焦點往後移，剛好落在視網膜上', 'The focus moves back onto the retina'), 330, 440, C.real, 22);
    top(c, 0.3 + 0.7 * s.k, '戴上凹透鏡矯正', 'Corrected with a concave lens');
    rich(c, fin(s, 4, 11.8, 0.6), isEn() ? [['Myopia → ', COL.white], ['concave lens', C.out], [': focus moves back onto the retina', COL.white]] : [['近視 → 戴', COL.white], ['凹透鏡', C.out], ['，焦點後移到視網膜', COL.white]], 480, 505, COL.yellow);
  }
  function step5(c, s) {
    /* 三片「不同度數」的眼鏡輪流換上：每一片鏡片自己的度數固定（太弱 0.45、剛好 1、太強 1.7 倍），不是同一片會變度數 */
    const u = s.u, KS = [0.45, 1, 1.7], T0 = [0.6, 6.0, 11.4];             /* 每片的「戴上」起點（秒） */
    const idx = u < T0[1] - 0.8 ? 0 : u < T0[2] - 0.8 ? 1 : 2, t0 = T0[idx];
    const ga = idx === 0 ? ease(clamp01((u - t0) / 1.4)) : ease(clamp01((u - t0) / 1.4)) * (u < t0 ? 0 : 1);
    const offA = idx < 2 ? 1 - ease(clamp01((u - (T0[idx + 1] - 0.8)) / 0.8)) : 1;   /* 換下一片前先拿掉 */
    const a = Math.min(ga, offA), k = KS[idx];
    const lab = k < 0.8 ? [L('這片度數太弱', 'This one is too weak'), COL.coral, L('焦點還在視網膜前面', 'Focus is still in front')]
      : k < 1.3 ? [L('這片度數剛好', 'This one is just right'), C.real, L('焦點剛好在視網膜上', 'Focus lands on the retina')]
      : [L('這片度數太強', 'This one is too strong'), COL.coral, L('焦點跑到視網膜後面', 'Focus goes behind the retina')];
    OB3.eyeScene(c, { E: E0, src: FAR, fe: FE_MYO, glass: { x: GX, f: G0 / k, a }, g: 1, labelA: 1, spotA: 1, focusA: 1 });
    farLabel(c, 1); tag(c, a, L('凹透鏡（眼鏡）', 'Concave lens (glasses)'));
    if (a > 0.7) { P(c, 1, lab[0], 330, 400, lab[1], 26); T(c, 1, lab[2], 330, 440, lab[1], 22); }
    T(c, fin(s, 5, 0.4, 0.5), L('換三片度數不同的眼鏡試試', 'Try three lenses of different power'), 250, 196, COL.dim, 22);
    top(c, 0.3 + 0.7 * s.k, '眼鏡度數要剛剛好', 'The glasses power must be just right');
    rich(c, fin(s, 5, 14.6, 0.6), isEn() ? [['Wrong power → still ', COL.white], ['blurry', COL.coral]] : [['度數不對 → 還是', COL.white], ['模糊', COL.coral]], 480, 505, COL.yellow);
  }
  W5.register('ob3_myopia', { canvas: 'cvs-ob3_myopia', steps: STEPS, draw(c, s) { [null, step1, step2, step3, step4, step5][s.n](c, s); } });
  window.OB3Myopia = { EX, LEN, GX, FE_MYO, G0, G1 };
})();
