/* ==================================================================
   optics_basic_4_vanish_1217_v1.js ｜ 光學四 分頁 4「顏色消失密室」（黑底、白字、紅愛心的卡片）
   5 步：1 白光下　2 紅光下　3 綠光下　4 藍光下　5 為什麼消失
   依賴：W5 → M3 → OB4（optics_basic_4_common，含 seen 與 2026-12-17 追加的 vanishCard）→ OB4Object（optics_basic_4_object：吊燈、分量箭頭、瑪爾斯）→ 本檔
   註冊：W5.register('ob4_vanish', { canvas:'cvs-ob4_vanish', ... })；步驟鈕 btn-ob4_vanish-1～5
   ------------------------------------------------------------------
   顏色全部由 OB4.vanishCard(燈光, 愛心色) 算（＝對白字、愛心、黑底各做一次 OB4.seen(燈光, 顏色, 'opaque')）：
     卡片上畫的字色、愛心色、右邊「眼睛看到」的色塊與名字、第 5 步表格，都是同一個結果；黑畫成 #0b1a15（不用純黑）。
     所以「消失」的愛心和黑底是同一個顏色——畫面上真的看不到，只在第 3、4 步用虛線標出它原本的位置。
   場景（第 1～4 步）：天花板吊燈（左上）→ 畫架上的卡片（中）→ 瑪爾斯的眼睛（左，瑪爾斯全身側視圖朝右、腳踩地板 y＝470）。
     光拆成 R、G、B 分量箭頭（標示色 OB4.LAMP），分別射向愛心與白字；被吸收的停在愛心上（小環）。
   人物只用瑪爾斯全身側視圖（借 OB4Object.figAt／drawFig，340px 高）；不畫手。
   動手做（optics_basic_4_labs 的 vanish）借用本檔匯出的 window.OB4Vanish（卡片、畫架、整段光路 scene）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OB4 || !OB4.vanishCard || !window.OB4Object) return;
  const COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin, withA = M3.withA;
  const top = OB4.top, rich = OB4.rich, isEn = OB4.isEn, V = OB4.V, C = OB4.C;
  const O = window.OB4Object, css = OB4.rgbCss, CHS = OB4.CHS, LAMP = OB4.LAMP, hex = O.hex;
  const STEPS = [14, 15, 16, 16, 16];
  const seg = (u, a, b) => ease(clamp01((u - a) / (b - a)));
  const lerpRGB = (a, b, t) => a.map((v, k) => Math.round(lerp(v, b[k], clamp01(t))));
  function fitT(c, a, str, x, y, col, maxW, base, align, mono) {
    base = base || 22; const s = OB4.fit(str, maxW, base, 22, mono); if (s !== base) OB4._fitLog[str] = s;
    return T(c, a, str, x, y, col, s, align, mono);
  }
  const LIGHT_NAME = { white: ['白光', 'White light'], red: ['紅光', 'Red light'], green: ['綠光', 'Green light'], blue: ['藍光', 'Blue light'] };
  const lightName = k => L(LIGHT_NAME[k][0], LIGHT_NAME[k][1]);
  /* 燈的顏色（白光畫米白；色光畫純原色相加） */
  const lampColOf = (light, vc) => light === 'white' ? C.white : hex(OB4.addMix.apply(null, CHS.map((ch, k) => (vc.text.inc[k] ? ch.prim : null))));
  /* 顏色名字（「紅色」／"red"） */
  const colName = s => L(s.name.zh + '色', s.name.en.toLowerCase());

  /* ═══════════ 卡片 ═══════════ */
  /* 愛心路徑：中心 (x,y)、半寬 s（尖端 y＋0.95s、上緣約 y−0.9s） */
  function heartPath(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y + 0.95 * s);
    c.bezierCurveTo(x - 0.35 * s, y + 0.62 * s, x - 1.05 * s, y + 0.2 * s, x - 1.0 * s, y - 0.35 * s);
    c.bezierCurveTo(x - 0.95 * s, y - 0.95 * s, x - 0.2 * s, y - 1.05 * s, x, y - 0.5 * s);
    c.bezierCurveTo(x + 0.2 * s, y - 1.05 * s, x + 0.95 * s, y - 0.95 * s, x + 1.0 * s, y - 0.35 * s);
    c.bezierCurveTo(x + 1.05 * s, y + 0.2 * s, x + 0.35 * s, y + 0.62 * s, x, y + 0.95 * s);
    c.closePath();
  }
  /* 卡片尺寸（sc＝1）：290×210；愛心中心 (0,−28)、半寬 48；LOVE 中心 (0,+62)、44px */
  const CD = { w: 290, h: 210, hy: -28, hs: 48, ty: 62, ts: 44 };
  const cardGeo = (cx, cy, sc) => ({ cx, cy, sc, x0: cx - CD.w * sc / 2, y0: cy - CD.h * sc / 2, w: CD.w * sc, h: CD.h * sc,
    heart: V(cx, cy + CD.hy * sc), hs: CD.hs * sc, text: V(cx, cy + CD.ty * sc), ts: CD.ts * sc });
  /* vc＝OB4.vanishCard 結果；o＝{lit 0..1（光還沒到＝0，全部畫成黑板深色）, ghost 0..1（愛心原位置虛線）, bar（太小時白字畫成四個色塊，不寫字）} */
  function card(c, a, G, vc, o) {
    o = o || {}; const lit = o.lit == null ? 1 : o.lit, sc = G.sc;
    const col = s => css(lerpRGB(s.rgb, [0, 0, 0], 1 - lit));
    withA(c, a, () => {
      c.save();
      c.fillStyle = col(vc.bg); W5.rr(c, G.x0, G.y0, G.w, G.h, 12 * sc); c.fill();
      c.lineWidth = Math.max(2, 4 * sc); c.strokeStyle = '#a3b8b0'; c.stroke();                       /* 卡片外框（灰綠色的卡紙邊） */
      c.lineWidth = Math.max(1, 1.5 * sc); c.strokeStyle = 'rgba(163,184,176,0.35)'; W5.rr(c, G.x0 + 8 * sc, G.y0 + 8 * sc, G.w - 16 * sc, G.h - 16 * sc, 8 * sc); c.stroke();
      heartPath(c, G.heart.x, G.heart.y, G.hs); c.fillStyle = col(vc.heart); c.fill();
      if (o.ghost > 0.02) { c.save(); c.globalAlpha *= o.ghost; heartPath(c, G.heart.x, G.heart.y, G.hs); c.setLineDash([7 * Math.max(sc, 0.5), 6 * Math.max(sc, 0.5)]); c.lineWidth = Math.max(1.5, 2.5 * sc); c.strokeStyle = 'rgba(246,243,234,0.7)'; c.stroke(); c.restore(); }
      c.restore();
      const tc = col(vc.text);
      if (o.bar) {
        c.save(); c.fillStyle = tc; const bw = 15 * sc, gap = 9 * sc, x0 = G.text.x - (4 * bw + 3 * gap) / 2;
        for (let i = 0; i < 4; i++) { W5.rr(c, x0 + i * (bw + gap), G.text.y - 15 * sc, bw, 30 * sc, 3 * sc); c.fill(); }
        c.restore();
      } else W5.label(c, 'LOVE', G.text.x, G.text.y, tc, Math.round(G.ts), 'center', true);
    });
  }
  /* 畫架：卡片下緣 G.y0＋G.h 架在橫板上，三支腳到地板 */
  function easel(c, a, G, floorY) {
    withA(c, a, () => {
      const yb = G.y0 + G.h, x0 = G.x0, x1 = G.x0 + G.w, cx = G.cx;
      c.save(); c.lineCap = 'round'; c.strokeStyle = '#8a6a4f'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(cx, G.y0 - 14); c.lineTo(cx, yb + 40); c.stroke();                       /* 中柱（卡片後面） */
      c.lineWidth = 8; c.beginPath(); c.moveTo(x0 + 40, yb); c.lineTo(x0 + 14, floorY); c.moveTo(x1 - 40, yb); c.lineTo(x1 - 14, floorY); c.stroke();
      c.restore();
    });
  }
  function easelFront(c, a, G) {                                    /* 托板＋夾子（壓在卡片前面） */
    withA(c, a, () => {
      const yb = G.y0 + G.h; c.save(); c.fillStyle = '#a07a5a'; c.strokeStyle = '#5e4634'; c.lineWidth = 2;
      W5.rr(c, G.x0 - 14, yb - 4, G.w + 28, 14, 4); c.fill(); c.stroke();
      W5.rr(c, G.cx - 16, G.y0 - 18, 32, 22, 4); c.fill(); c.stroke(); c.restore();
    });
  }

  /* ═══════════ 一整段光路：燈 → 愛心／白字 → 眼睛 ═══════════
     geo＝{ LP 燈罩, CEIL, G 卡片, H 愛心受光點, TX 白字受光點, EYE }；v＝這段的時間（秒；給 99 就是畫好的樣子）
     時間：0 燈亮　0.3～1.9 入射光走到卡片　2.0 被吸收的停下　2.1～3.6 反射光走到眼睛 */
  const TM = { in0: 0.3, in1: 1.9, ab: 2.0, out0: 2.1, out1: 3.6 };
  function scene(c, geo, v, t, light, heartCol, o) {
    o = o || {};
    const vc = OB4.vanishCard(light, heartCol), lampCol = lampColOf(light, vc);
    const fIn = seg(v, TM.in0, TM.in1), fOut = seg(v, TM.out0, TM.out1), lit = seg(v, TM.in1 - 0.2, TM.in1 + 0.3);
    easel(c, 1, geo.G, geo.FLOOR);
    card(c, 1, geo.G, vc, { lit, ghost: o.ghost || 0 });
    easelFront(c, 1, geo.G);
    const mouth = O.pendant(c, 1, geo.LP, V((geo.H.x + geo.TX.x) / 2, (geo.H.y + geo.TX.y) / 2), lampCol, 1, geo.CEIL);
    const sp = { sA: 4, sB: 9 };
    O.comps(c, vc.heart.inc, mouth, geo.H, fIn, t, sp);
    O.comps(c, vc.text.inc, mouth, geo.TX, fIn, t, sp);
    const aAb = seg(v, TM.ab, TM.ab + 0.3);
    CHS.forEach((ch, k) => { if (vc.heart.lost[k]) O.absorb(c, aAb, O.lane(mouth, geo.H, vc.heart.inc, k, sp.sA, sp.sB)[1], ch.lab, t); });
    O.comps(c, vc.heart.out, geo.H, geo.EYE, fOut, t, { sA: 9, sB: 4 });
    O.comps(c, vc.text.out, geo.TX, geo.EYE, fOut, t, { sA: 9, sB: 4 });
    /* 愛心沒有光反射：淡虛線＋叉 */
    const aN = seg(v, TM.out0 + 0.6, TM.out0 + 1.1);
    if (vc.heart.none && aN > 0.02) {
      withA(c, aN, () => { c.save(); c.strokeStyle = C.dim; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(geo.H.x, geo.H.y); c.lineTo(geo.EYE.x + 12, geo.EYE.y); c.stroke(); c.restore(); });
      const m = V(lerp(geo.H.x, geo.EYE.x, o.xAt == null ? 0.42 : o.xAt), lerp(geo.H.y, geo.EYE.y, o.xAt == null ? 0.42 : o.xAt));
      T(c, aN, '✕', m.x, m.y, COL.coral, 30);
    }
    const rgbEye = OB4.addMix(vc.text.rgb, vc.heart.rgb);
    O.eyeGlow(c, seg(v, TM.out1 - 0.2, TM.out1 + 0.3), geo.EYE, rgbEye);
    return { vc, mouth, lit, got: v >= TM.out1 };
  }

  /* 「眼睛看到」：三列（白字、愛心、黑底）＝色塊＋名字；x,y＝框左上 */
  const PW = 225;
  function partsPanel(c, a, x, y, vc, show) {
    withA(c, a, () => {
      c.save(); c.fillStyle = 'rgba(11,26,21,0.7)'; W5.rr(c, x, y, PW, 196, 14); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.3)'; c.stroke(); c.restore();
      T(c, 1, L('眼睛看到', 'The eye sees'), x + PW / 2, y + 26, COL.white, 22);
      const rows = [[vc.text, '白字', 'Text'], [vc.heart, '愛心', 'Heart'], [vc.bg, '黑底', 'Card']];
      rows.forEach((r, i) => {
        const yy = y + 76 + i * 46, aa = show == null ? 1 : show;
        c.save(); c.fillStyle = aa > 0.5 ? css(r[0].rgb) : css([0, 0, 0]); W5.rr(c, x + 16, yy - 15, 30, 30, 6); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.55)'; c.stroke(); c.restore();
        const gone = i === 1 && !vc.visible;
        fitT(c, 1, L(r[1] + '：', r[2] + ': ') + (aa > 0.5 ? colName(r[0]) : '?'), x + 58, yy, gone && aa > 0.5 ? COL.coral : COL.white, PW - 66, 22, 'left');
      });
    });
  }
  /* 小卡：「白光下原本的樣子」（x,y＝框左上） */
  function whiteInset(c, a, x, y, heartCol, w, h) {
    w = w || 230; h = h || 162;
    withA(c, a, () => {
      c.save(); c.fillStyle = 'rgba(11,26,21,0.75)'; W5.rr(c, x, y, w, h, 12); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.35)'; c.stroke(); c.restore();
      fitT(c, 1, L('白光下原本的樣子', 'In white light'), x + w / 2, y + 24, COL.white, w - 16, 22);
      const sc = Math.min((w - 40) / CD.w, (h - 60) / CD.h);
      card(c, 1, cardGeo(x + w / 2, y + 44 + CD.h * sc / 2 + (h - 60 - CD.h * sc) / 2, sc), OB4.vanishCard('white', heartCol || 'red'), {});
    });
  }

  /* ═══════════ 場景座標 ═══════════ */
  const FLOOR = 470, CEIL = 80;
  const MF = O.figAt(50, FLOOR, 340), EYE = MF.eye;                       /* 眼睛 ≈ (101.5, 166.9) */
  const G = cardGeo(560, 245, 1);                                          /* 卡片 415..705 × 140..350 */
  const GEO = { FLOOR, CEIL: CEIL - 2, LP: V(300, 112), G, H: V(G.heart.x - G.hs + 10, G.heart.y - 12), TX: V(G.text.x - 62, G.text.y), EYE };
  const PX = 722, PY = 120;                                                /* 「眼睛看到」框 */
  function floor(c, a) {
    withA(c, a, () => { c.save(); c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, FLOOR + 2); c.lineTo(940, FLOOR + 2); c.stroke(); c.restore(); });
  }
  const ABS = V(560, 412), LBL = V(186, 116);               /* 「愛心吸收…」、反射光說明的位置 */
  const IDEAL = () => L('理想化模型', 'Idealized model');

  /* 第 1～4 步共用：一盞燈 */
  function lampStep(c, s, n, light, t0) {
    const u = s.u, a0 = fin(s, n, 0, 0.6), v = u - t0;
    floor(c, a0); O.drawFig(c, MF, a0);
    const r = scene(c, GEO, v, u, light, 'red', { ghost: 0 });
    partsPanel(c, a0, PX, PY, r.vc, r.got ? 1 : 0);
    T(c, fin(s, n, 3, 0.5), IDEAL(), 945, 446, COL.dim, 22, 'right');
    return r;
  }

  /* ═══════════ 第 1 步：白光下 ═══════════ */
  function step1(c, s) {
    const r = lampStep(c, s, 1, 'white', 0.8);
    rich(c, fin(s, 1, 1.4, 0.5), isEn()
      ? [['White = ', COL.white], ['red', LAMP.R], [' + ', COL.white], ['green', LAMP.G], [' + ', COL.white], ['blue', LAMP.B]]
      : [['白光＝', COL.white], ['紅', LAMP.R], ['＋', COL.white], ['綠', LAMP.G], ['＋', COL.white], ['藍', LAMP.B]], 560, 104, COL.white, 22);
    P(c, fin(s, 1, 0.8 + TM.ab + 0.4, 0.5), L('愛心吸收綠、藍', 'Heart absorbs green, blue'), ABS.x, ABS.y, COL.white, 22);
    T(c, fin(s, 1, 0.8 + TM.out0 + 0.8, 0.5), L('愛心只反射紅光', 'Only red returns'), LBL.x, LBL.y, LAMP.R, 22);
    top(c, 0.3 + 0.7 * s.k, '白光下：黑底、白字、紅愛心', 'White light: black card, white text, red heart');
    rich(c, fin(s, 1, 8.4, 0.6), isEn()
      ? [['White light has ', COL.white], ['red', LAMP.R], [' → the heart reflects it into the eye: ', COL.white], ['visible', COL.yellow]]
      : [['白光裡有', COL.white], ['紅光', LAMP.R], ['→ 愛心把紅光反射進眼睛：', COL.white], ['看得見', COL.yellow]], 480, 505, COL.yellow);
    return r;
  }
  /* ═══════════ 第 2 步：紅光下 ═══════════ */
  function step2(c, s) {
    lampStep(c, s, 2, 'red', 0.8);
    T(c, fin(s, 2, 0.8 + TM.out0 + 0.8, 0.5), L('愛心照樣反射紅光', 'Red still returns'), LBL.x, LBL.y, LAMP.R, 22);
    P(c, fin(s, 2, 6.0, 0.5), L('白字也只剩紅光，變成紅字', 'The white text can only reflect red now'), 560, 104, COL.white, 22);
    P(c, fin(s, 2, 8.0, 0.5), L('愛心還在！', 'The heart is still there!'), 250, 400, COL.yellow, 22);
    top(c, 0.3 + 0.7 * s.k, '紅光下：愛心還看得見', 'Red light: the heart is still visible');
    rich(c, fin(s, 2, 10.0, 0.6), isEn()
      ? [['Red light still has ', COL.white], ['red', LAMP.R], [' for the heart to reflect → ', COL.white], ['visible', COL.yellow]]
      : [['紅光裡有', COL.white], ['紅光', LAMP.R], ['可以反射 → 愛心', COL.white], ['看得見', COL.yellow]], 480, 505, COL.yellow);
  }
  /* ═══════════ 第 3、4 步：綠光、藍光下（愛心消失） ═══════════ */
  function vanishStep(c, s, n, light) {
    const u = s.u, a0 = fin(s, n, 0, 0.6), v = u - 0.8;
    floor(c, a0); O.drawFig(c, MF, a0);
    const gh = fin(s, n, 8.6, 0.8);
    const r = scene(c, GEO, v, u, light, 'red', { ghost: gh });
    partsPanel(c, a0, PX, PY, r.vc, r.got ? 1 : 0);
        P(c, fin(s, n, 0.8 + TM.ab + 0.4, 0.5), L(light === 'green' ? '愛心吸收綠光' : '愛心吸收藍光', light === 'green' ? 'Heart absorbs green' : 'Heart absorbs blue'), ABS.x, ABS.y, COL.white, 22);
    T(c, fin(s, n, 0.8 + TM.out0 + 0.8, 0.5), L('沒有紅光可以反射', 'No red to return'), LBL.x, LBL.y, COL.dim, 22);
    /* 鉤子問句 → 答案 */
    const aQ = fin(s, n, 5.6, 0.5) * (1 - fin(s, n, 8.4, 0.3));
    P(c, aQ, n === 3 ? L('愛心在綠燈下不見了——是被藏起來了嗎？', 'The heart is gone under green light. Was it hidden?') : L('藍光下愛心又不見了', 'Under blue light the heart vanishes again'), 560, 104, COL.yellow, 22);
    P(c, fin(s, n, 8.6, 0.5), L('沒有！虛線處就是愛心，它沒有光可反射', 'No! It is still here, with no light to reflect'), 560, 104, COL.white, 22);
    T(c, fin(s, n, 6.2, 0.5), L('和黑底一樣暗', 'As dark as the card'), PX + PW / 2, PY + 222, COL.coral, 22);
    whiteInset(c, fin(s, n, 10.4, 0.6), 146, 300, 'red', 230, 150);
    if (n === 3) {
      top(c, 0.3 + 0.7 * s.k, '綠光下：愛心不見了！', 'Green light: the heart is gone!');
      rich(c, fin(s, 3, 12.6, 0.6), isEn()
        ? [['Green light has no ', COL.white], ['red', LAMP.R], [' → nothing to reflect: ', COL.white], ['as dark as the card', COL.yellow]]
        : [['綠光裡沒有', COL.white], ['紅光', LAMP.R], ['→ 愛心沒有光可反射，', COL.white], ['和黑底一樣暗', COL.yellow]], 480, 505, COL.yellow);
    } else {
      top(c, 0.3 + 0.7 * s.k, '藍光下：愛心也不見了', 'Blue light: the heart vanishes too');
      rich(c, fin(s, 4, 12.6, 0.6), isEn()
        ? [['Blue light has no ', COL.white], ['red', LAMP.R], [' either → the heart ', COL.white], ['blends into the black card', COL.yellow]]
        : [['藍光裡也沒有', COL.white], ['紅光', LAMP.R], ['→ 愛心又', COL.white], ['和黑底融在一起', COL.yellow]], 480, 505, COL.yellow);
    }
  }

  /* ═══════════ 第 5 步：為什麼消失（表格全部由 OB4.vanishCard 算） ═══════════ */
  const TB = { x0: 170, x1: 935, hy: 112, y0: 166, dy: 66, c1: 280, c2: 520, c3: 680, c4: 760 };
  const ROWS5 = ['white', 'red', 'green', 'blue'];
  function step5(c, s) {
    const a0 = fin(s, 5, 0, 0.6);
    floor(c, a0); O.drawFig(c, MF, a0);
    withA(c, a0, () => {
      T(c, 1, L('燈光', 'Light'), TB.c1, TB.hy, COL.dim, 22);
      T(c, 1, L('愛心反射？', 'Heart reflects?'), TB.c2, TB.hy, COL.dim, 22);
      T(c, 1, L('眼睛看到', 'The eye sees'), (TB.c3 + TB.x1) / 2, TB.hy, COL.dim, 22);
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.3)'; c.lineWidth = 2; c.beginPath(); c.moveTo(TB.x0, TB.hy + 22); c.lineTo(TB.x1, TB.hy + 22); c.stroke(); c.restore();
    });
    ROWS5.forEach((lk, i) => {
      const a = fin(s, 5, 0.8 + i * 1.4, 0.5), y = TB.y0 + i * TB.dy, vc = OB4.vanishCard(lk, 'red');
      withA(c, a, () => {
        c.save(); c.fillStyle = vc.visible ? 'rgba(11,26,21,0.6)' : 'rgba(255,128,64,0.10)'; W5.rr(c, TB.x0, y - 28, TB.x1 - TB.x0, 56, 12); c.fill();
        c.lineWidth = 2; c.strokeStyle = vc.visible ? 'rgba(246,243,234,0.25)' : W5.rgba(COL.coral, 0.7); c.stroke();
        /* 燈光：色點＋名字 */
        const lc = lampColOf(lk, vc); W5.glow(c, TB.c1 - 70, y, 22, lc, 0.6); c.fillStyle = lc; c.beginPath(); c.arc(TB.c1 - 70, y, 10, 0, TAU); c.fill(); c.restore();
        T(c, 1, lightName(lk), TB.c1 + 10, y, lk === 'white' ? COL.white : lc === '#ff0000' ? LAMP.R : lc === '#00ff00' ? LAMP.G : LAMP.B, 22);
        /* 愛心反射？ */
        const ref = vc.heart.out.some(x => x);
        T(c, 1, ref ? L('✓ 反射' + OB4.chNames(vc.heart.out, false) + '光', '✓ reflects ' + OB4.chNames(vc.heart.out, true)) : L('✕ 沒有紅光可反射', '✕ no red to reflect'), TB.c2, y, ref ? LAMP.R : COL.coral, 22);
        /* 看到：小卡（白字畫成色塊）＋看得見／消失 */
        card(c, 1, cardGeo(TB.c3, y, 0.22), vc, { bar: true });
        T(c, 1, vc.visible ? L('愛心看得見', 'Heart visible') : L('愛心消失了', 'Heart vanished'), TB.c4, y, vc.visible ? COL.yellow : COL.coral, 22, 'left');
      });
    });
    P(c, fin(s, 5, 7.2, 0.5), L('看得見紅愛心，光裡一定要有紅光', 'To see a red heart, the light must contain red'), 552, 440, COL.white, 22);
    top(c, 0.3 + 0.7 * s.k, '為什麼消失？看燈光裡有沒有紅光', 'Why does it vanish? Is there red in the light?');
    rich(c, fin(s, 5, 9.6, 0.6), isEn()
      ? [['The heart did not disappear: ', COL.white], ['no light could reflect from it into the eye', COL.yellow]]
      : [['物體不是消失，', COL.white], ['是沒有光可以反射進眼睛', COL.yellow]], 480, 505, COL.yellow);
  }

  W5.register('ob4_vanish', {
    canvas: 'cvs-ob4_vanish', steps: STEPS,
    draw(c, s) { O.figImg(); [null, step1, (c2, s2) => step2(c2, s2), (c2, s2) => vanishStep(c2, s2, 3, 'green'), (c2, s2) => vanishStep(c2, s2, 4, 'blue'), step5][s.n](c, s); }
  });
  window.OB4Vanish = { STEPS, CD, TM, heartPath, cardGeo, card, easel, easelFront, scene, partsPanel, whiteInset, lampColOf, lightName, colName, PW,
    geo: { FLOOR, CEIL, EYE, GEO, PX, PY, TB } };
})();
