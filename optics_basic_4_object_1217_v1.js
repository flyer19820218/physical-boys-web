/* ==================================================================
   optics_basic_4_object_1217_v1.js ｜ 光學四 分頁 3「物體的顏色」（不透明物體反射、透明濾片透射）
   5 步：1 物體不發光　2 白光照紅衣　3 綠光照紅衣　4 白衣與黑衣　5 濾光片
   依賴：W5 → M3 → OB4（optics_basic_4_common，含 2026-12-17 追加的 addMix／rgbCss 與 seen／CHS／LIGHT_OPTS／OBJ_OPTS）→ 本檔
   註冊：W5.register('ob4_object', { canvas:'cvs-ob4_object', ... })；步驟鈕 btn-ob4_object-1～5
   ------------------------------------------------------------------
   顏色全部由同一個理想模型算出來（不手塗）：OB4.seen(燈光, 物體, kind)
     進入眼睛的通道＝燈光有 AND 物體會反射（濾片：會透過）；其餘照到的通道被吸收（濾片：被擋住）。
     衣服被照亮後的顏色、「眼睛看到」色塊、名字（紅色／黑色…）都用同一個 seen 結果：OB4.rgbCss(seen.rgb)（全 0 畫成 #0b1a15，不用純黑）。
     光線拆成 R、G、B 三條「分量箭頭」：箭頭用標示色 OB4.LAMP（純藍 #0000ff 在黑板上看不清楚）；被照亮的顏色用純原色。
   場景（第 1～4 步）：天花板吊燈（左上）→ 衣架上的 T 恤（中）→ 瑪爾斯的眼睛（左，瑪爾斯全身側視圖朝右、腳踩地板 y＝470）。
   第 5 步：手電筒在右邊架上水平照向瑪爾斯的眼睛，中間立一片透明濾片。小字註明「理想化模型」。
   人物只用瑪爾斯全身側視圖 assets/characters/march/full_right_web_1216_v1.png（138×700，鞋底 y＝700、眼睛 (106,76)），等比例縮放、不翻轉；不畫手。
   動手做（optics_basic_4_labs 的 object）借用本檔匯出的 window.OB4Object（衣服、吊燈、濾片、分量箭頭、眼睛看到色塊、瑪爾斯）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OB4 || !OB4.seen) return;
  const COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin, withA = M3.withA;
  const top = OB4.top, rich = OB4.rich, isEn = OB4.isEn, V = OB4.V, C = OB4.C;
  const css = OB4.rgbCss, CHS = OB4.CHS, LAMP = OB4.LAMP;
  const STEPS = [14, 15, 15, 17, 16];
  const seg = (u, a, b) => ease(clamp01((u - a) / (b - a)));
  const add = (p, d, k) => V(p.x + d.x * k, p.y + d.y * k);
  const hex = c => '#' + c.map(v => OB4.clip255(v).toString(16).padStart(2, '0')).join('');
  const lerpRGB = (a, b, t) => a.map((v, k) => lerp(v, b[k], clamp01(t)));
  /* 固定寬度裡的字：量過再寫（最小 22px），縮過的記進 OB4._fitLog */
  function fitT(c, a, str, x, y, col, maxW, base, align, mono) {
    base = base || 22; const s = OB4.fit(str, maxW, base, 22, mono); if (s !== base) OB4._fitLog[str] = s;
    return T(c, a, str, x, y, col, s, align, mono);
  }

  /* ═══════════ 瑪爾斯（全身側視、朝右） ═══════════ */
  const FIG = { src: 'assets/characters/march/full_right_web_1216_v1.png', w: 138, h: 700, eyeX: 106, eyeY: 76 };
  let FIG_IMG = null;
  function figImg() {
    if (!FIG_IMG) { FIG_IMG = new Image(); FIG_IMG.src = FIG.src; }
    return FIG_IMG.complete && FIG_IMG.naturalWidth ? FIG_IMG : null;
  }
  const figLoad = () => new Promise(res => { const im = figImg(); if (im) return res(); FIG_IMG.addEventListener('load', () => res(), { once: true }); FIG_IMG.addEventListener('error', () => res(), { once: true }); });
  /* left＝圖左緣、foot＝鞋底 y、H＝身高（px） */
  const figAt = (left, foot, H) => { const k = H / FIG.h; return { left, foot, H, k, top: foot - H, w: FIG.w * k, eye: V(left + FIG.eyeX * k, foot - H + FIG.eyeY * k) }; };
  function drawFig(c, F, a) {
    const im = figImg(); if (!im || a <= 0.02) return;
    withA(c, a, () => {
      c.save(); c.globalAlpha *= 0.4; c.fillStyle = C.deep; c.beginPath(); c.ellipse(F.left + 66 * F.k, F.foot + 3, Math.max(18, 40 * F.k), 5, 0, 0, TAU); c.fill(); c.restore();
      c.drawImage(im, F.left, F.top, F.w, F.H);
    });
  }

  /* ═══════════ 器材 ═══════════ */
  /* 天花板吊燈：燈罩中心 P，燈罩朝 target；回傳出光口中心 */
  function pendant(c, a, P0, target, col, on, ceilY) {
    const d = OB4.norm(V(target.x - P0.x, target.y - P0.y)), ang = Math.atan2(d.y, d.x), mouth = add(P0, d, 24);
    withA(c, a, () => {
      c.save(); c.strokeStyle = '#6f877e'; c.lineWidth = 3; c.beginPath(); c.moveTo(P0.x, ceilY); c.lineTo(P0.x, P0.y - 6); c.stroke();
      c.fillStyle = '#6f877e'; W5.rr(c, P0.x - 16, ceilY - 6, 32, 8, 3); c.fill(); c.restore();
      if (on > 0.02) { c.save(); c.globalCompositeOperation = 'lighter'; W5.glow(c, mouth.x, mouth.y, 46, col, 0.5 * on); c.restore(); }
      c.save(); c.translate(P0.x, P0.y); c.rotate(ang);
      c.fillStyle = on > 0.5 ? col : '#4d5f58'; c.beginPath(); c.arc(16, 0, 10, 0, TAU); c.fill();       /* 燈泡 */
      const g = c.createLinearGradient(0, -22, 0, 22); g.addColorStop(0, '#d9e2dd'); g.addColorStop(1, '#6f877e');
      c.fillStyle = g; c.strokeStyle = '#33473f'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-12, -9); c.lineTo(24, -23); c.lineTo(24, -15); c.lineTo(0, -6); c.lineTo(0, 6); c.lineTo(24, 15); c.lineTo(24, 23); c.lineTo(-12, 9); c.closePath(); c.fill(); c.stroke();
      c.restore();
    });
    return mouth;
  }
  /* T 恤（掛在衣架上）：cx 中線、sy 肩線、sc 縮放；rgb＝被照亮後看起來的顏色；o＝{dark(0..1 看不見), hook(吊繩頂 y)} */
  const SHIRT = [[-24, -4], [-62, 4], [-104, 46], [-82, 76], [-62, 58], [-64, 186], [64, 186], [62, 58], [82, 76], [104, 46], [62, 4], [24, -4]];
  function shirt(c, a, cx, sy, sc, rgb, o) {
    o = o || {}; const dark = o.dark || 0;
    const p = (x, y) => [cx + x * sc, sy + y * sc];
    withA(c, a, () => {
      c.save();
      /* 吊繩＋衣架 */
      if (o.hook != null) { c.strokeStyle = '#6f877e'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, o.hook); c.lineTo(cx, sy - 36 * sc); c.stroke(); }
      c.strokeStyle = '#a3b8b0'; c.lineWidth = 3.5; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.arc(cx + 5 * sc, sy - 30 * sc, 6 * sc, Math.PI, Math.PI * 2.6); c.stroke();
      c.beginPath(); c.moveTo(cx, sy - 24 * sc); c.lineTo(cx, sy - 16 * sc); c.stroke();
      const path = () => { c.beginPath(); SHIRT.forEach((q, i) => { const r = p(q[0], q[1]); i ? c.lineTo(r[0], r[1]) : c.moveTo(r[0], r[1]); });
        const n0 = p(0, 22), n1 = p(-24, -4); c.quadraticCurveTo(n0[0], n0[1], n1[0], n1[1]); c.closePath(); };
      path();
      c.fillStyle = css(lerpRGB(rgb, [0, 0, 0], dark).map(Math.round)); c.fill();
      if (dark < 0.98) {                                   /* 光影：左上亮、右下暗 */
        c.save(); c.clip(); c.globalAlpha *= 1 - dark;
        const g = c.createLinearGradient(cx - 100 * sc, sy, cx + 100 * sc, sy + 190 * sc);
        g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(11,26,21,0.35)');
        c.fillStyle = g; c.fillRect(cx - 110 * sc, sy - 10 * sc, 220 * sc, 200 * sc);
        c.strokeStyle = 'rgba(11,26,21,0.35)'; c.lineWidth = 2; c.beginPath();
        let q = p(-30, 70); c.moveTo(q[0], q[1]); q = p(-36, 170); c.lineTo(q[0], q[1]); q = p(30, 90); c.moveTo(q[0], q[1]); q = p(38, 176); c.lineTo(q[0], q[1]); c.stroke();
        c.restore();
      }
      /* 衣架橫桿（壓在領口內） */
      c.strokeStyle = '#a3b8b0'; c.lineWidth = 3.5; c.beginPath(); let q = p(-56, 8); c.moveTo(q[0], q[1]); c.lineTo(cx, sy - 16 * sc); q = p(56, 8); c.lineTo(q[0], q[1]); c.stroke();
      path(); c.lineWidth = 2.5; c.setLineDash(dark > 0.5 ? [7, 7] : []); c.strokeStyle = dark > 0.5 ? 'rgba(163,184,176,0.45)' : 'rgba(246,243,234,0.5)'; c.stroke();
      c.restore();
    });
  }
  /* 透明濾片（立在架上）：中心 x、上下緣 y0..y1；rgb＝濾片本身（白光下透過的顏色） */
  function filterPane(c, a, x, y0, y1, rgb, floorY) {
    withA(c, a, () => {
      c.save(); c.strokeStyle = '#6f877e'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, floorY); c.stroke();
      c.fillStyle = '#6f877e'; W5.rr(c, x - 30, floorY - 6, 60, 8, 3); c.fill();
      c.fillStyle = W5.rgba(hex(rgb), 0.5); W5.rr(c, x - 11, y0, 22, y1 - y0, 4); c.fill();
      c.lineWidth = 3; c.strokeStyle = 'rgba(246,243,234,0.7)'; c.stroke();
      c.globalAlpha *= 0.6; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 5, y0 + 10); c.lineTo(x - 5, y0 + (y1 - y0) * 0.45); c.stroke();
      c.restore();
    });
  }
  /* 手電筒立在架上（出光口 x,y 朝左） */
  function lampStand(c, a, x, y, col, on, floorY) {
    withA(c, a, () => {
      c.save(); c.strokeStyle = '#6f877e'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 50, y + 12); c.lineTo(x + 50, floorY); c.stroke();
      c.fillStyle = '#6f877e'; W5.rr(c, x + 20, floorY - 6, 60, 8, 3); c.fill(); c.restore();
      OB4.lamp(c, x, y, 180, { col, on: on > 0.5 });
    });
  }

  /* ═══════════ 光：R、G、B 分量箭頭 ═══════════ */
  const perpOf = (A, B) => { const d = OB4.norm(V(B.x - A.x, B.y - A.y)); return V(-d.y, d.x); };
  /* 第 k 條分量的起點、終點（三條平行，間距 sA → sB） */
  /* 有的那幾條置中排開：k 在 chs 中的名次 − (條數−1)/2（三條全有＝−1、0、+1；只有一條＝0，放中間） */
  const laneIdx = (chs, k) => { let r = 0, n = 0; chs.forEach((v, j) => { if (v) { if (j < k) r++; n++; } }); return r - (n - 1) / 2; };
  const lane = (A, B, chs, k, sA, sB) => { const n = perpOf(A, B), i = laneIdx(chs, k); return [add(A, n, i * sA), add(B, n, i * sB)]; };
  function comp(c, A, B, col, frac, t, o) {
    o = o || {}; frac = clamp01(frac); if (frac <= 0.01) return;
    const tip = V(lerp(A.x, B.x, frac), lerp(A.y, B.y, frac)), len = Math.hypot(B.x - A.x, B.y - A.y) * frac;
    OB4.beam(c, [A, tip], col, { lw: o.lw || 4, glow: 3, a: o.a });
    /* 光點往前走（t 秒） */
    const sp = 46, off = ((t || 0) * 120) % sp, d = OB4.norm(V(B.x - A.x, B.y - A.y));
    c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.fillStyle = '#ffffff';
    for (let s = off; s < len - 16; s += sp) { const q = add(A, d, s); c.beginPath(); c.arc(q.x, q.y, 2.6, 0, TAU); c.fill(); }
    c.restore();
    if (o.head !== false && len > 20) { c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; W5.arrow(c, tip.x - d.x * 16, tip.y - d.y * 16, tip.x, tip.y, col, o.lw || 4, 14); c.restore(); }
  }
  /* chs＝[0/1 ×3]：畫有的那幾條 */
  function comps(c, chs, A, B, frac, t, o) {
    o = o || {};
    CHS.forEach((ch, k) => { if (!chs[k]) return; const q = lane(A, B, chs, k, o.sA == null ? 10 : o.sA, o.sB == null ? 10 : o.sB); comp(c, q[0], q[1], ch.lab, frac, t, o); });
  }
  /* 被吸收（擋住）的記號：光在 P 停下，一圈漸淡的小環 */
  function absorb(c, a, P0, col, t) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      const r = 7 + 5 * ((t * 1.5) % 1);
      c.save(); c.strokeStyle = col; c.lineWidth = 3; c.globalAlpha *= 1 - ((t * 1.5) % 1) * 0.7;
      c.beginPath(); c.arc(P0.x, P0.y, r, 0, TAU); c.stroke(); c.restore();
      c.save(); c.fillStyle = col; c.beginPath(); c.arc(P0.x, P0.y, 4.5, 0, TAU); c.fill(); c.restore();
    });
  }
  /* 「眼睛看到」色塊：x,y＝框左上；seen＝OB4.seen 結果（或 null＝還沒收到） */
  const PANEL_W = 215;
  function panel(c, a, x, y, seen, kind) {
    withA(c, a, () => {
      c.save(); c.fillStyle = 'rgba(11,26,21,0.7)'; W5.rr(c, x, y, PANEL_W, 190, 14); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.3)'; c.stroke(); c.restore();
      T(c, 1, L('眼睛看到', 'The eye sees'), x + PANEL_W / 2, y + 24, COL.white, 22);
      const sx = x + 25, sy = y + 44, sw = PANEL_W - 50, sh = 92, rgb = seen ? seen.rgb : [0, 0, 0];
      c.save(); if (seen && OB4.luma(rgb) > 30) W5.glow(c, sx + sw / 2, sy + sh / 2, sw * 0.7, hex(rgb), 0.22);
      c.fillStyle = css(rgb); W5.rr(c, sx, sy, sw, sh, 12); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(246,243,234,0.55)'; c.stroke(); c.restore();
      if (!seen) { T(c, 1, '?', sx + sw / 2, sy + sh / 2, COL.dim, 34); return; }
      const nm = seen.none ? L(kind === 'filter' ? '沒有光（暗）' : '黑色（沒有光）', kind === 'filter' ? 'No light (dark)' : 'Black (no light)') : L(seen.name.zh + '色', seen.name.en);
      fitT(c, 1, nm, x + PANEL_W / 2, y + 164, seen.none ? COL.dim : COL.yellow, PANEL_W - 20, 24);
    });
  }
  /* 小結卡（第 4 步）：色塊＋一句 */
  function chip(c, a, x, y, rgb, str, w) {
    withA(c, a, () => {
      c.save(); c.fillStyle = css(rgb); W5.rr(c, x, y - 15, 30, 30, 6); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.55)'; c.stroke(); c.restore();
      fitT(c, 1, str, x + 40, y, COL.white, (w || PANEL_W) - 40, 22, 'left');
    });
  }
  /* 眼睛收到光：眼睛發一圈對應顏色的光 */
  function eyeGlow(c, a, E, rgb) { if (a > 0.02 && OB4.luma(rgb) > 1) { c.save(); c.globalCompositeOperation = 'lighter'; W5.glow(c, E.x, E.y, 26, hex(rgb), 0.7 * a); c.restore(); } }

  /* ═══════════ 場景（第 1～4 步） ═══════════ */
  const FLOOR = 470, CEIL = 80;
  const MF = figAt(50, FLOOR, 340), EYE = MF.eye;                       /* 眼睛 ≈ (101.5, 166.9) */
  const LP = V(330, 116);                                              /* 吊燈燈罩 */
  const SH = { cx: 580, sy: 160, sc: 1 }, HIT = V(575, 250);           /* 衣服、光打到的點（胸口） */
  const PX = 725, PY = 104;                                            /* 「眼睛看到」框 */
  const MOUTH = add(LP, OB4.norm(V(HIT.x - LP.x, HIT.y - LP.y)), 24);
  function floor(c, a) {
    withA(c, a, () => { c.save(); c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, FLOOR + 2); c.lineTo(940, FLOOR + 2); c.stroke();
      c.restore(); });
  }
  /* 一個「燈 → 衣服 → 眼睛」的過程：local 時間 v；燈 light、衣服 obj；回傳 seen
     時間：0 燈亮　0.3～1.9 入射光走到衣服　2.0 被吸收的停下　2.1～3.6 反射光走到眼睛 */
  const TM = { in0: 0.3, in1: 1.9, ab: 2.0, out0: 2.1, out1: 3.6 };
  function process(c, v, t, light, obj, o) {
    o = o || {};
    const s = OB4.seen(light, obj), lc = hex(OB4.addMix.apply(null, CHS.map((ch, k) => (s.inc[k] ? ch.prim : null))));
    const lampCol = light === 'white' ? C.white : lc;
    const fIn = seg(v, TM.in0, TM.in1), fOut = seg(v, TM.out0, TM.out1), lit = seg(v, TM.in1 - 0.2, TM.in1 + 0.3);
    shirt(c, 1, SH.cx, SH.sy, SH.sc, s.rgb, { dark: 1 - lit, hook: CEIL - 2 });
    const mouth = pendant(c, 1, LP, HIT, lampCol, 1, CEIL - 2);
    if (o.single) comp(c, mouth, HIT, lampCol, fIn, t, { lw: 6 });
    else comps(c, s.inc, mouth, HIT, fIn, t);
    /* 被吸收的分量 */
    CHS.forEach((ch, k) => { if (s.lost[k]) absorb(c, seg(v, TM.ab, TM.ab + 0.3), lane(mouth, HIT, s.inc, k, 10, 10)[1], ch.lab, t); });
    /* 反射進眼睛 */
    comps(c, s.out, HIT, EYE, fOut, t, { sA: 10, sB: 4 });
    eyeGlow(c, seg(v, TM.out1 - 0.2, TM.out1 + 0.3), EYE, s.rgb);
    return { s, fIn, fOut, lit, got: v >= TM.out1 };
  }

  /* ═══════════ 第 1 步：物體不發光 ═══════════ */
  function step1(c, s) {
    const u = s.u, a0 = fin(s, 1, 0, 0.6), ON = 5.0, v = u - ON, on = seg(u, ON, ON + 0.3);
    floor(c, a0); drawFig(c, MF, a0);
    if (u < ON) {
      shirt(c, a0, SH.cx, SH.sy, SH.sc, [0, 0, 0], { dark: 1, hook: CEIL - 2 });
      pendant(c, a0, LP, HIT, C.white, 0, CEIL - 2);
      /* 沒有光：眼睛和衣服之間畫一條淡虛線，打叉 */
      const aQ = fin(s, 1, 1.4, 0.5) * (1 - fin(s, 1, ON - 0.4, 0.3));
      withA(c, aQ, () => { c.save(); c.strokeStyle = C.dim; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(HIT.x, HIT.y); c.lineTo(EYE.x + 12, EYE.y); c.stroke(); c.restore(); });
      T(c, aQ, '✕', (HIT.x + EYE.x) / 2, (HIT.y + EYE.y) / 2, COL.coral, 30);
      P(c, fin(s, 1, 0.6, 0.5) * (1 - fin(s, 1, ON - 0.4, 0.3)), L('燈關著', 'Lamp off'), LP.x + 84, LP.y - 18, COL.dim, 22);
      T(c, fin(s, 1, 1.0, 0.5) * (1 - fin(s, 1, ON - 0.4, 0.3)), L('衣服在這裡，卻看不見', 'The shirt is here, but unseen'), SH.cx, 392, COL.dim, 22);
      P(c, fin(s, 1, 2.2, 0.5) * (1 - fin(s, 1, ON - 0.4, 0.3)), L('沒有光進入眼睛 → 看不見', 'No light enters the eye → nothing seen'), 480, 440, COL.white, 22);
      panel(c, fin(s, 1, 1.8, 0.5), PX, PY, null);
    } else {
      const r = process(c, v, u, 'white', 'red', { single: true });
      panel(c, 1, PX, PY, r.got ? r.s : null);
      P(c, fin(s, 1, ON + 0.1, 0.4) * (1 - fin(s, 1, ON + 1.4, 0.4)), L('開燈', 'Lamp on'), LP.x + 84, LP.y - 18, COL.yellow, 22);
      P(c, fin(s, 1, ON + 1.9, 0.5), L('光源', 'Light source'), LP.x + 84, LP.y - 18, COL.yellow, 22);
      P(c, fin(s, 1, ON + 2.0, 0.5), L('物體（不發光）', 'Object (no light of its own)'), SH.cx, 392, COL.white, 22);
      P(c, fin(s, 1, ON + 3.6, 0.5), L('眼睛', 'Eye'), EYE.x + 74, EYE.y - 42, COL.teal, 22);
      T(c, fin(s, 1, ON + 2.4, 0.5), L('反射的光', 'Reflected light'), 330, 236, LAMP.R, 22);
    }
    /* 關燈時整個房間暗一層 */
    const dk = (1 - on) * a0;
    if (dk > 0.02) { c.save(); c.globalAlpha = 0.45 * dk; c.fillStyle = C.deep; c.fillRect(0, 80, 960, 400); c.restore(); }
    top(c, 0.3 + 0.7 * s.k, '不透明物體不會自己發光', 'Opaque objects give off no light of their own');
    rich(c, fin(s, 1, ON + 5.0, 0.6), isEn()
      ? [['We see an object when ', COL.white], ['its reflected light enters the eye', COL.yellow]]
      : [['看見物體＝', COL.white], ['物體反射的光進入眼睛', COL.yellow]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 2 步：白光照紅衣 ═══════════ */
  function step2(c, s) {
    const u = s.u, a0 = fin(s, 2, 0, 0.6), v = u - 0.8;
    floor(c, a0); drawFig(c, MF, a0);
    const r = process(c, v, u, 'white', 'red');
    panel(c, a0, PX, PY, r.got ? r.s : null);
    /* 白光＝紅＋綠＋藍（三條分量的標籤） */
    rich(c, fin(s, 2, 1.6, 0.5), isEn()
      ? [['White = ', COL.white], ['red', LAMP.R], [' + ', COL.white], ['green', LAMP.G], [' + ', COL.white], ['blue', LAMP.B]]
      : [['白光＝', COL.white], ['紅', LAMP.R], ['＋', COL.white], ['綠', LAMP.G], ['＋', COL.white], ['藍', LAMP.B]], 285, 296, COL.white, 22);
    /* 吸收、反射 */
    P(c, fin(s, 2, 0.8 + TM.ab + 0.3, 0.5), L('綠、藍被吸收', 'Green, blue absorbed'), SH.cx, 318, COL.white, 22);
    T(c, fin(s, 2, 0.8 + TM.out0 + 0.6, 0.5), L('只有紅光被反射', 'Only red is reflected'), 300, 238, LAMP.R, 22);
    top(c, 0.3 + 0.7 * s.k, '白光照紅衣：只有紅光被反射', 'White light on a red shirt: only red bounces back');
    rich(c, fin(s, 2, 8.6, 0.6), isEn()
      ? [['A red shirt reflects ', COL.white], ['red', LAMP.R], [' and absorbs ', COL.white], ['green and blue', COL.dim], [' → it looks red', COL.yellow]]
      : [['紅衣反射', COL.white], ['紅光', LAMP.R], ['、吸收', COL.white], ['綠光和藍光', COL.dim], ['→ 看到紅色', COL.yellow]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 3 步：綠光照紅衣 ═══════════ */
  function step3(c, s) {
    const u = s.u, a0 = fin(s, 3, 0, 0.6), v = u - 0.8;
    floor(c, a0); drawFig(c, MF, a0);
    const r = process(c, v, u, 'green', 'red');
    panel(c, a0, PX, PY, r.got ? r.s : null);
    T(c, fin(s, 3, 1.4, 0.5), L('只有綠光', 'Green light only'), 460, 100, LAMP.G, 22);
    P(c, fin(s, 3, 0.8 + TM.ab + 0.3, 0.5), L('綠光被吸收', 'Green absorbed'), SH.cx, 318, COL.white, 22);
    /* 沒有反射光：淡虛線＋叉 */
    const aN = fin(s, 3, 0.8 + TM.out0, 0.5);
    withA(c, aN, () => { c.save(); c.strokeStyle = C.dim; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(HIT.x, HIT.y); c.lineTo(EYE.x + 12, EYE.y); c.stroke(); c.restore(); });
    T(c, aN, '✕', (HIT.x + EYE.x) / 2, (HIT.y + EYE.y) / 2, COL.coral, 30);
    T(c, aN, L('沒有紅光可以反射', 'No red light to reflect'), 300, 238, COL.dim, 22);
    /* 小圖：白光下是紅色 */
    const aI = fin(s, 3, 6.4, 0.6), IX = 150, IY = 296;
    withA(c, aI, () => {
      c.save(); c.fillStyle = 'rgba(11,26,21,0.75)'; W5.rr(c, IX, IY, 230, 150, 12); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.35)'; c.stroke(); c.restore();
      shirt(c, 1, IX + 70, IY + 46, 0.42, OB4.seen('white', 'red').rgb, {});
      T(c, 1, L('白光下', 'In white'), IX + 160, IY + 54, COL.white, 22);
      T(c, 1, L('是紅色', 'it is red'), IX + 160, IY + 88, LAMP.R, 22);
      T(c, 1, L('同一件', 'Same shirt'), IX + 115, IY + 128, COL.dim, 22);
    });
    P(c, fin(s, 3, 8.2, 0.5), L('衣服看起來接近黑色', 'The shirt looks almost black'), SH.cx, 392, COL.white, 22);
    top(c, 0.3 + 0.7 * s.k, '綠光照紅衣：沒有紅光可以反射', 'Green light on a red shirt: no red to bounce back');
    rich(c, fin(s, 3, 10.0, 0.6), isEn()
      ? [['The shirt did not change; ', COL.white], ['the light on it did', COL.yellow]]
      : [['衣服沒有變色，', COL.white], ['是照到它的光變了', COL.yellow]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 4 步：白衣與黑衣 ═══════════ */
  const PH4 = [
    { t0: 0.6, light: 'blue', obj: 'white', zh: '藍光＋白衣 → 藍', en: 'blue + white → blue', oz: '白衣', oe: 'White shirt', lz: '藍光', le: 'Blue light' },
    { t0: 7.0, light: 'white', obj: 'black', zh: '白光＋黑衣 → 黑', en: 'white + black → black', oz: '黑衣', oe: 'Black shirt', lz: '白光', le: 'White light' },
    { t0: 11.6, light: 'red', obj: 'black', zh: '紅光＋黑衣 → 黑', en: 'red + black → black', oz: '黑衣', oe: 'Black shirt', lz: '紅光', le: 'Red light' }
  ];
  const CHIP = { x0: 160, dy: 46, y: 322, w: 300 };
  function step4(c, s) {
    const u = s.u, a0 = fin(s, 4, 0, 0.6);
    let i = 0; for (let k = 0; k < PH4.length; k++) if (u >= PH4[k].t0) i = k;
    const ph = PH4[i], v = u - ph.t0;
    floor(c, a0); drawFig(c, MF, a0);
    const r = process(c, v, u, ph.light, ph.obj);
    panel(c, a0, PX, PY, r.got ? r.s : null);
    T(c, fin(s, 4, ph.t0 + 0.2, 0.4), L(ph.lz, ph.le), 460, 100, ph.light === 'white' ? COL.white : LAMP[ph.light === 'red' ? 'R' : 'B'], 22);
    P(c, fin(s, 4, ph.t0 + 0.1, 0.4), L(ph.oz, ph.oe), SH.cx, 392, COL.white, 22);
    const aT = fin(s, 4, ph.t0 + TM.out0 + 0.4, 0.4);
    if (r.s.none) {
      withA(c, aT, () => { c.save(); c.strokeStyle = C.dim; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(HIT.x, HIT.y); c.lineTo(EYE.x + 12, EYE.y); c.stroke(); c.restore(); });
      T(c, aT, '✕', (HIT.x + EYE.x) / 2, (HIT.y + EYE.y) / 2, COL.coral, 30);
      P(c, fin(s, 4, ph.t0 + TM.ab + 0.3, 0.4), L('全部被吸收', 'All absorbed'), SH.cx, 318, COL.white, 22);
    } else T(c, aT, L('白衣把藍光反射回來', 'White reflects the blue'), 300, 238, LAMP.B, 22);
    /* 小結卡：每做完一個留下來 */
    PH4.forEach((p, k) => chip(c, fin(s, 4, p.t0 + TM.out1 + 0.4, 0.5), CHIP.x0, CHIP.y + k * CHIP.dy, OB4.seen(p.light, p.obj).rgb, L(p.zh, p.en), CHIP.w));
    top(c, 0.3 + 0.7 * s.k, '白衣反射所有色光，黑衣全部吸收', 'White reflects every color; black absorbs them all');
    rich(c, fin(s, 4, 15.6, 0.6), isEn()
      ? [['Color seen = ', COL.white], ['the part of the light the object reflects', COL.yellow]]
      : [['看到的顏色＝', COL.white], ['照到的光裡，物體能反射的那部分', COL.yellow]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 5 步：濾光片 ═══════════ */
  const F5 = { lx: 800, y: 167, fx: 450, fy0: 112, fy1: 222 };
  const PH5 = [{ t0: 0.6, light: 'white' }, { t0: 8.4, light: 'green' }];
  function step5(c, s) {
    const u = s.u, a0 = fin(s, 5, 0, 0.6);
    const i = u >= PH5[1].t0 ? 1 : 0, ph = PH5[i], v = u - ph.t0;
    const sn = OB4.seen(ph.light, 'red', 'filter');
    const lc = ph.light === 'white' ? C.white : LAMP.G;
    floor(c, a0); drawFig(c, MF, a0);
    lampStand(c, a0, F5.lx, F5.y, lc, 1, FLOOR);
    filterPane(c, a0, F5.fx, F5.fy0, F5.fy1, OB4.seen('white', 'red', 'filter').rgb, FLOOR);
    const A = V(F5.lx - 4, F5.y), B = V(F5.fx + 11, F5.y), Cc = V(F5.fx - 11, F5.y), E = V(EYE.x + 8, EYE.y);
    const fIn = seg(v, 0.3, 1.6), fOut = seg(v, 1.9, 3.2), t = u;
    /* 水平光：三條分量上下排開（lane 的法線朝上下） */
    comps(c, sn.inc, A, B, fIn, t, { sA: 11, sB: 11 });
    CHS.forEach((ch, k) => { if (sn.lost[k]) absorb(c, seg(v, 1.7, 2.0), lane(A, B, sn.inc, k, 11, 11)[1], ch.lab, t); });
    comps(c, sn.out, Cc, E, fOut, t, { sA: 11, sB: 4 });
    eyeGlow(c, seg(v, 3.0, 3.4), EYE, sn.rgb);
    panel(c, a0, 545, 262, v >= 3.2 ? sn : null, 'filter');
    P(c, fin(s, 5, 0.5, 0.5), L('紅色濾片（透明）', 'Red filter (clear)'), F5.fx, F5.fy1 + 30, LAMP.R, 22);
    T(c, fin(s, 5, ph.t0 + 0.3, 0.4) * (i === 0 ? 1 - fin(s, 5, PH5[1].t0 - 0.3, 0.3) : 1), L(i === 0 ? '白光' : '綠光', i === 0 ? 'White light' : 'Green light'), 640, F5.y - 42, lc, 22);
    if (i === 0) {
      const aP = fin(s, 5, ph.t0 + 2.0, 0.4) * (1 - fin(s, 5, PH5[1].t0 - 0.3, 0.3));
      T(c, aP, L('綠、藍被擋住', 'Green, blue blocked'), 640, F5.y + 46, COL.dim, 22);
      T(c, fin(s, 5, ph.t0 + 2.6, 0.4) * (1 - fin(s, 5, PH5[1].t0 - 0.3, 0.3)), L('只有紅光通過', 'Only red passes'), 280, F5.y - 42, LAMP.R, 22);
    } else {
      T(c, fin(s, 5, ph.t0 + 2.0, 0.4), L('綠光被擋住', 'Green blocked'), 640, F5.y + 46, COL.dim, 22);
      const aN = fin(s, 5, ph.t0 + 2.4, 0.4);
      withA(c, aN, () => { c.save(); c.strokeStyle = C.dim; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(Cc.x, Cc.y); c.lineTo(E.x + 6, E.y); c.stroke(); c.restore(); });
      T(c, aN, '✕', 280, F5.y, COL.coral, 30);
      T(c, aN, L('沒有光通過', 'No light gets through'), 280, F5.y - 42, COL.dim, 22);
    }
    T(c, fin(s, 5, 4.0, 0.6), L('理想化模型：真實的濾片和染料也會漏過少量別的色光', 'Idealized model: real filters and dyes let a little of other colors through'), 480, 94, COL.dim, 22);
    top(c, 0.3 + 0.7 * s.k, '透明濾片：只讓自己顏色的光通過', 'A color filter lets only its own color through');
    rich(c, fin(s, 5, 14.4, 0.6), isEn()
      ? [['A red filter passes only ', COL.white], ['red', LAMP.R], ['; with no red, nothing gets through', COL.white]]
      : [['紅色濾片只讓', COL.white], ['紅光', LAMP.R], ['通過；沒有紅光就全暗', COL.white]], 480, 505, COL.yellow);
  }

  W5.register('ob4_object', {
    canvas: 'cvs-ob4_object', steps: STEPS,
    draw(c, s) { figImg(); [null, step1, step2, step3, step4, step5][s.n](c, s); }
  });
  window.OB4Object = { STEPS, FIG, figImg, figLoad, figAt, drawFig, pendant, shirt, filterPane, lampStand, comp, comps, lane, absorb, panel, PANEL_W, eyeGlow, hex,
    geo: { FLOOR, CEIL, EYE, LP, SH, HIT, PX, PY, F5 } };
})();
