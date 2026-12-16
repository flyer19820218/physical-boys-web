/* ==================================================================
   optics_basic_3_hyper_1216_v1.js ｜ 光學三 分頁 4「為什麼爺爺要把書拿遠才看得清楚？」（遠視與凸透鏡）
   5 步：1 正常眼看遠　2 正常眼看近（水晶體變厚）　3 遠視眼看近（調不夠厚）　4 戴凸透鏡矯正　5 眼球太短也一樣
   依賴：W5 → M3 → OB3（optics_basic_3_common：eyeScene、eyeBundle、solveGlass…）→ 本檔
   註冊：W5.register('ob3_hyper', { canvas:'cvs-ob3_hyper', ... })；步驟鈕 btn-ob3_hyper-1～5
   ------------------------------------------------------------------
   物理（近軸光線傳遞，全部由 OB3 計算；畫面沒有手寫的焦點位置）：
     眼睛：水晶體＝一片薄凸透鏡（x＝EX＝590，焦距 fe）；視網膜在 EX＋Len（Len＝210）；眼鏡在水晶體前 80 px（x＝510）。
     遠處光源＝平行光；書本在水晶體前 340 px（x＝250）。
     正常眼看近：1/fe＝1/340＋1/210 → fe≈129.8（比看遠的 210 短＝水晶體變厚）。
     遠視眼：水晶體最多只能調到 fe＝160 → 看近物的焦點在視網膜後面（EX＋302）。
     矯正：OB3.solveGlass 用二分法求出讓焦點剛好落在視網膜上的鏡片焦距（凸透鏡，f>0）；第 4 步鏡片光焦度由 0 漸增到解，焦點隨之前移。
     第 5 步：眼球太短（Len 210→170），水晶體仍是正常眼看近的 fe≈129.8，焦點同樣跑到視網膜後面；再用同一種凸透鏡矯正。
     視網膜光點：光斑半徑＝邊緣光線打在視網膜上離主軸的距離（< 2.5 px 算清楚）。
   顏色：入射黃、折射珊瑚、焦點青、視網膜粉紅；清楚＝綠、模糊＝珊瑚。不畫人、不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OB3) return;
  const COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin, withA = M3.withA;
  const AY = OB3.AY, C = OB3.C, top = OB3.top, rich = OB3.rich, isEn = OB3.isEn;
  const STEPS = [14, 16, 16, 16, 17];
  const EX = 590, LEN = 210, GX = EX - 80, BOOKX = 250;
  const FE_FAR = 210, FE_NEAR = 1 / (1 / (EX - BOOKX) + 1 / LEN), FE_HYP = 160;
  const NEAR = { x: BOOKX }, FAR = { par: true, x0: 60 };
  const E0 = OB3.eyeGeom(EX, LEN);
  const GLASS0 = OB3.solveGlass(E0, NEAR, FE_HYP, GX);                  /* 遠視眼＋書本：要的凸透鏡焦距 */
  const E_SHORT = OB3.eyeGeom(EX, 170);
  const GLASS1 = OB3.solveGlass(E_SHORT, NEAR, FE_NEAR, GX);            /* 眼球太短 */
  const grow = (s, n, a, b) => M3.grow(s, n, a, b);

  function book(c, a, x) {
    withA(c, a, () => {
      c.save(); c.fillStyle = '#efe6d2'; c.strokeStyle = '#b9a98a'; c.lineWidth = 2; W5.rr(c, x - 24, AY - 32, 48, 64, 4); c.fill(); c.stroke();
      c.strokeStyle = '#8a7a5a'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - 14, AY - 18 + i * 12); c.lineTo(x + 14, AY - 18 + i * 12); c.stroke(); }
      c.restore();
      W5.glow(c, x + 30, AY, 36, COL.yellow, 0.35);
    });
    T(c, a, L('書上的字', 'Text on the page'), x, AY + 58, COL.white, 22);
  }
  function farLabel(c, a) {
    T(c, a, L('遠處來的光（平行）', 'Light from far away (parallel)'), 30, 116, C.ray, 22, 'left');
    withA(c, a, () => W5.arrow(c, 34, 140, 110, 140, C.ray, 3, 11));
  }
  const glassTag = (c, a, txt) => T(c, a, txt, GX - 55, AY - 100, C.out, 22);

  /* ═══════════ 第 1 步 ═══════════ */
  function step1(c, s) {
    const g = grow(s, 1, 1.0, 6.0);
    OB3.eyeScene(c, { E: E0, src: FAR, fe: FE_FAR, g, labelA: fin(s, 1, 0.6, 0.5), spotA: fin(s, 1, 6.0, 0.5), focusA: fin(s, 1, 5.6, 0.5) });
    farLabel(c, fin(s, 1, 0.8, 0.5));
    T(c, fin(s, 1, 7.4, 0.5), L('水晶體像一片凸透鏡', 'The eye lens is a convex lens'), 330, 400, COL.white, 24);
    T(c, fin(s, 1, 9.0, 0.5), L('平行光剛好會聚在視網膜上', 'Parallel light is focused right on the retina'), 330, 440, C.real, 22);
    top(c, 0.3 + 0.7 * s.k, '正常眼：看遠處', 'Normal eye: looking far');
    rich(c, fin(s, 1, 10.6, 0.6), isEn()
      ? [['Focus lands ', COL.white], ['exactly on the retina', C.real], [' → clear', COL.white]]
      : [['焦點', COL.white], ['剛好落在視網膜', C.real], ['上 → 看得清楚', COL.white]], 480, 505, COL.yellow);
  }
  /* ═══════════ 第 2 步 ═══════════ */
  function step2(c, s) {
    const k = ease(clamp01((s.u - 3.2) / 6.0)), fe = lerp(FE_FAR, FE_NEAR, k);
    book(c, fin(s, 2, 0.3, 0.5), BOOKX);
    OB3.eyeScene(c, { E: E0, src: NEAR, fe, g: grow(s, 2, 0.8, 2.8), labelA: 1, spotA: fin(s, 2, 0.8, 0.5), focusA: 1 });
    T(c, fin(s, 2, 3.2, 0.5), L('看近：水晶體變厚，焦距變短', 'Near object: lens gets thicker, focal length shorter'), 330, 400, C.out, 24);
    T(c, fin(s, 2, 9.4, 0.5), L('焦點被拉回視網膜上', 'The focus is pulled back onto the retina'), 330, 440, C.real, 22);
    top(c, 0.3 + 0.7 * s.k, '正常眼：看近處', 'Normal eye: looking near');
    rich(c, fin(s, 2, 11.0, 0.6), isEn()
      ? [['Looking near: the lens ', COL.white], ['thickens', C.out], [' to keep the image sharp', COL.white]]
      : [['看近：水晶體', COL.white], ['變厚', C.out], ['，像才清楚', COL.white]], 480, 505, COL.yellow);
  }
  /* ═══════════ 第 3 步 ═══════════ */
  function step3(c, s) {
    const k = ease(clamp01((s.u - 2.8) / 5.0)), fe = lerp(FE_FAR, FE_HYP, k);
    book(c, 1, BOOKX);
    OB3.eyeScene(c, { E: E0, src: NEAR, fe, g: 1, labelA: 1, spotA: 1, focusA: 1 });
    T(c, fin(s, 3, 3.0, 0.5), L('遠視眼：水晶體再用力也調不夠厚', 'Hyperopia: the lens cannot get thick enough'), 330, 400, C.out, 24);
    T(c, fin(s, 3, 9.0, 0.5), L('焦點落在視網膜後面 → 看近模糊', 'Focus falls behind the retina → blurry up close'), 330, 440, COL.coral, 22);
    top(c, 0.3 + 0.7 * s.k, '遠視眼：看近處', 'Hyperopia: looking near');
    rich(c, fin(s, 3, 11.4, 0.6), isEn()
      ? [['Focus ', COL.white], ['behind', COL.coral], [' the retina → blurry', COL.white]]
      : [['焦點在視網膜', COL.white], ['後面', COL.coral], ['（遠視）→ 看近物模糊', COL.white]], 480, 505, COL.yellow);
  }
  /* ═══════════ 第 4 步 ═══════════ */
  function step4(c, s) {
    const k = ease(clamp01((s.u - 2.2) / 7.0)), fg = k < 0.005 ? Infinity : GLASS0 / k;
    book(c, 1, BOOKX);
    OB3.eyeScene(c, { E: E0, src: NEAR, fe: FE_HYP, glass: { x: GX, f: fg, a: fin(s, 4, 0.4, 0.6) }, g: 1, labelA: 1, spotA: 1, focusA: 1 });
    glassTag(c, fin(s, 4, 0.8, 0.5), L('凸透鏡（眼鏡）', 'Convex lens (glasses)'));
    T(c, fin(s, 4, 3.0, 0.5), L('凸透鏡先把光線會聚一點', 'The convex lens pre-converges the light'), 330, 400, C.out, 24);
    T(c, fin(s, 4, 9.6, 0.5), L('焦點往前移，剛好落在視網膜上', 'The focus moves forward onto the retina'), 330, 440, C.real, 22);
    top(c, 0.3 + 0.7 * s.k, '戴上凸透鏡矯正', 'Corrected with a convex lens');
    rich(c, fin(s, 4, 11.8, 0.6), isEn()
      ? [['Hyperopia → ', COL.white], ['convex lens', C.out], [': focus moves forward onto the retina', COL.white]]
      : [['遠視 → 戴', COL.white], ['凸透鏡', C.out], ['，焦點前移到視網膜', COL.white]], 480, 505, COL.yellow);
  }
  /* ═══════════ 第 5 步 ═══════════ */
  function step5(c, s) {
    const kLen = ease(clamp01((s.u - 1.4) / 3.2)), Len = lerp(LEN, 170, kLen), E = OB3.eyeGeom(EX, Len);
    const kg = ease(clamp01((s.u - 8.0) / 6.0)), fg = kg < 0.005 ? Infinity : GLASS1 / kg;
    book(c, 1, BOOKX);
    OB3.eyeScene(c, { E, src: NEAR, fe: FE_NEAR, glass: { x: GX, f: fg, a: fin(s, 5, 7.6, 0.6) }, g: 1, labelA: 1, spotA: 1, focusA: 1 });
    glassTag(c, fin(s, 5, 8.0, 0.5), L('凸透鏡（眼鏡）', 'Convex lens (glasses)'));
    T(c, fin(s, 5, 4.6, 0.5), L('眼球太短，水晶體正常也聚不到視網膜上', 'An eyeball that is too short has the same problem'), 330, 400, COL.coral, 24);
    T(c, fin(s, 5, 12.4, 0.5), L('一樣戴凸透鏡就能矯正（老花眼也是）', 'The same convex lens fixes it (and presbyopia too)'), 330, 440, C.real, 22);
    top(c, 0.3 + 0.7 * s.k, '眼球太短也是遠視', 'A too-short eyeball is hyperopia too');
    rich(c, fin(s, 5, 14.0, 0.6), isEn()
      ? [['Too weak a lens ', COL.white], ['or', COL.white], [' too short an eye → ', COL.white], ['convex lens', C.out]]
      : [['水晶體太弱', COL.white], ['或', COL.white], ['眼球太短', COL.white], ['：都戴', COL.white], ['凸透鏡', C.out]], 480, 505, COL.yellow);
  }

  W5.register('ob3_hyper', {
    canvas: 'cvs-ob3_hyper', steps: STEPS,
    draw(c, s) { [null, step1, step2, step3, step4, step5][s.n](c, s); }
  });
  window.OB3Hyper = { EX, LEN, GX, BOOKX, FE_FAR, FE_NEAR, FE_HYP, GLASS0, GLASS1 };
})();
