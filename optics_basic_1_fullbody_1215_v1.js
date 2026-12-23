/* ==================================================================
   optics_basic_1_fullbody_1215_v1.js ｜ 光學一 分頁 5「照全身，鏡子要多長？」
   5 步：1 看見全身　2 頭頂與腳底的光　3 鏡長＝身高的一半　4 退後也一樣　5 三面鏡
   依賴：W5（work_5_kit）→ M3（mechanics_3_common：L、T、P、fin、withA）→ AnimBar（anim_progress_bar）→ 本檔
   註冊：W5.register('ob1_fullbody', { canvas:'cvs-ob1_fullbody', ... })；步驟鈕 btn-ob1_fullbody-1～5
   ------------------------------------------------------------------
   第 1～4 步＝側視圖：平面鏡掛在牆上 x＝MX（反光面朝左，右側斜線＝背面），法線 n＝(−1, 0)。
     人＝角色「瑪爾斯」全身側視圖（assets/characters/march/full_right_web_1216_v1.png，老師自製），面向鏡子；
       眼睛、頭頂高度、腳底（鞋底）在同一條鉛直線 x＝xb 上（圖以眼睛對齊 xb；側視時頭髮最高點在眼睛後方約 9 cm，
       用一條「頭頂高度」虛線把頭髮最高點連到 xb 上的頭頂點）。
     比例尺固定 K＝2 px＝1 cm（水平、鉛直都一樣）：身高 160 cm、眼睛離地 142 cm（瑪爾斯的眼睛在頭頂下約 10.9%）。
   物理（精確，不目測）：
     像＝鏡面對稱點（x' ＝ 2·MX − x，高度不變）。
     反射點＝「眼睛」與「頭頂（或腳底）的像」連線和鏡面的交點；
       再用反射公式 r＝d − 2(d·n)n 從頭頂（腳底）射到反射點的光算出反射光，檢查它真的打到眼睛（< 1 px），
       入射角＝反射角也由向量內積算出來。第 2～4 步每一個站位都檢查，超過 1 px 就 console.warn。
     第 3 步：上緣＝(142＋160)/2＝151 cm、下緣＝(142＋0)/2＝71 cm、鏡長 80 cm＝身高一半（畫面長度 160 px）。
       （2026-12-16 改用瑪爾斯：眼高 150 → 142，上下緣 155／75 → 151／71；全部由 HH、HE 推導。）
     第 4 步：人站在離鏡 50、100、150 cm，反射點與鏡子上下緣算出來都在同一高度（與距離無關）。
     第 5 步＝俯視圖：U 型三面鏡（左、中、右），像＝球對每面鏡的鏡面對稱點（只畫一次反射的像）；
       像的移動方向由對稱點的位移算出：平行於鏡面的分量同方向、垂直鏡面的分量反方向。
     window.OB1Fullbody.check() 匯出上面的數值給測試用。
   顏色語意（全程固定，與同課反射、平面鏡動畫一致）：
     入射光＝黃 #ffe066、反射光＝珊瑚 #ff8040、法線＝白色虛線；
     「像」相關（像、像距、反向延長線、眼睛到像的連線、看得到的部分）＝綠 #33cc99；
     虛像＝綠色虛線輪廓＋半透明填色；物（人、球）與物距＝白；看不到的部分、說明＝淡灰 #a3b8b0；
     重點數字（鏡長 80 cm、一半）＝黃。眼睛＝白色眼形＋青色光圈 #4dd2ff（只為了一眼找到眼睛）。
   頂端 0～30 px 留給 AnimBar 進度線。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));

  /* ── 時間 ── */
  const STEPS = [11, 14, 16, 15, 17];
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));
  const STARTS = OFF.slice(0, -1), TOTAL = OFF[OFF.length - 1];

  /* ── 顏色語意 ── */
  const C_IN = COL.yellow, C_OUT = COL.coral, C_NRM = COL.white, C_IMG = COL.green, C_OBJ = COL.white,
    C_DIM = COL.dim, C_EYE = COL.teal, C_KEY = COL.yellow;

  /* ── 版面 ── */
  const TOP_Y = 56, BOT_Y = 508;
  const K = 2;                                   /* 比例尺：2 px＝1 cm */
  const FLOOR = 452, MX = 480, WALL_TOP = 118;   /* 地面、鏡面（反光面）x、牆的上緣 */
  const HH = 160, HE = 142;                      /* 身高、眼睛高度（cm）；瑪爾斯的眼睛在頭頂下約 10.9% */
  const TOPC = (HH + HE) / 2, BOTC = HE / 2;     /* 鏡子上緣 151、下緣 71（cm） */
  const cmS = v => String(Math.round(v * 10) / 10);
  const hY = h => FLOOR - h * K;                 /* 高度 cm → 畫面 y */
  const D0 = 100;                                /* 第 1～3 步：人離鏡 100 cm */
  const XB0 = MX - D0 * K, XI0 = MX + D0 * K;    /* 人 280、像 680 */
  const SPD = 320;                               /* 光線前緣速度 px/s（只是動畫速度） */
  const LAB_X = MX + 56;                         /* 鏡子右側數字標籤 */

  /* ═══════════ 向量 ═══════════ */
  const V = (x, y) => ({ x, y });
  const add = (a, b) => V(a.x + b.x, a.y + b.y), sub = (a, b) => V(a.x - b.x, a.y - b.y), mul = (a, k) => V(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const reflect = (d, n) => sub(d, mul(n, 2 * dot(d, n)));                      /* r＝d − 2(d·n)n */
  const N_M = V(-1, 0);                                                          /* 牆上平面鏡的法線（朝左） */
  const mirrorPt = (p, mx) => V(2 * mx - p.x, p.y);                              /* 鏡面對稱點 */
  /* 對任意鏡面（過 m0、單位法線 n）求對稱點 */
  const reflPt = (p, m0, n) => sub(p, mul(n, 2 * dot(sub(p, m0), n)));
  const angDeg = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * 180 / Math.PI;

  /* 一個站位（人在 xb）的全部幾何：反射點由「眼睛—像」連線求，再用反射公式驗算 */
  function rig(xb) {
    const E = V(xb, hY(HE)), H = V(xb, hY(HH)), F = V(xb, FLOOR);
    const ray = S => {
      const Si = mirrorPt(S, MX), t = (MX - E.x) / (Si.x - E.x);
      const M = V(MX, E.y + t * (Si.y - E.y));                                   /* 眼睛—像 連線 ∩ 鏡面 */
      const d = unit(sub(M, S)), r = reflect(d, N_M);                            /* 反射公式 */
      const s = (E.x - M.x) / r.x, hit = add(M, mul(r, s));                       /* 反射光走到眼睛那條鉛直線 */
      return { S, Si, M, d, r, hit, err: len(sub(hit, E)), ai: angDeg(mul(d, -1), N_M), ar: angDeg(r, N_M) };
    };
    return { xb, E, H, F, top: ray(H), bot: ray(F) };
  }
  const R0 = rig(XB0);

  /* ═══════════ 載入時自我檢查 ═══════════ */
  const CHECK = { scale: K, rigs: {}, warn: [] };
  [50, 100, 150].forEach(d => {
    const g = rig(MX - d * K);
    CHECK.rigs[d] = {
      topCm: (FLOOR - g.top.M.y) / K, botCm: (FLOOR - g.bot.M.y) / K, lenCm: (g.bot.M.y - g.top.M.y) / K,
      hitErrPx: [g.top.err, g.bot.err], angTop: [g.top.ai, g.top.ar], angBot: [g.bot.ai, g.bot.ar]
    };
    if (g.top.err >= 1 || g.bot.err >= 1) CHECK.warn.push('反射光沒打到眼睛 d=' + d);
    if (Math.abs(g.top.M.y - R0.top.M.y) >= 1 || Math.abs(g.bot.M.y - R0.bot.M.y) >= 1) CHECK.warn.push('反射點隨距離移動 d=' + d);
  });
  if (Math.abs(CHECK.rigs[100].topCm - TOPC) > 0.01 || Math.abs(CHECK.rigs[100].botCm - BOTC) > 0.01) CHECK.warn.push('上下緣不是 ' + TOPC + '／' + BOTC + ' cm');
  CHECK.HH = HH; CHECK.HE = HE; CHECK.topC = TOPC; CHECK.botC = BOTC;
  if (Math.abs(CHECK.rigs[100].lenCm - HH / 2) > 0.01) CHECK.warn.push('鏡長不是身高一半');

  /* ═══════════ 小工具 ═══════════ */
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  /* 光束（與同課反射動畫同款）：segs＝[{p0,p1,col,arrow,lw}]，D＝光線前緣走了多遠 */
  function beam(c, segs, D, a) {
    if (a <= 0.02) return;
    let acc = 0;
    segs.forEach((sg, i) => {
      const v = sub(sg.p1, sg.p0), L0 = len(v), u = mul(v, 1 / L0);
      const show = Math.max(0, Math.min(L0, D - acc));
      if (show > 0.5) {
        const q = add(sg.p0, mul(u, show));
        c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineWidth = sg.lw || 3.5;
        c.strokeStyle = sg.col; c.beginPath(); c.moveTo(sg.p0.x, sg.p0.y); c.lineTo(q.x, q.y); c.stroke();
        const at = (sg.arrow == null ? 0.5 : sg.arrow) * L0;
        if (show > at + 12) head(c, add(sg.p0, mul(u, at)), u, sg.col, 10);
        c.restore();
        if (show < L0 - 0.5) {
          W5.glow(c, q.x, q.y, 20, sg.col, 0.9 * a);
          M3.withA(c, a, () => { c.beginPath(); c.arc(q.x, q.y, 3.6, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
        }
      }
      if (i < segs.length - 1) {
        const e = D - acc - L0;
        if (e > 0 && e < 110) W5.glow(c, sg.p1.x, sg.p1.y, 26, COL.white, 0.75 * (1 - e / 110) * a);
      }
      acc += L0;
    });
  }
  const pathLen = segs => segs.reduce((s, sg) => s + len(sub(sg.p1, sg.p0)), 0);
  /* 光束建立後，沿路徑前進的亮點（純函式） */
  function pulses(c, segs, u, a, gap) {
    if (a <= 0.02) return;
    gap = gap || 150;
    const Ls = segs.map(sg => len(sub(sg.p1, sg.p0))), tot = Ls.reduce((p, q) => p + q, 0);
    for (let pos = ((u * 170) % gap + gap) % gap; pos < tot; pos += gap) {
      let acc = 0;
      for (let i = 0; i < segs.length; i++) {
        if (pos < acc + Ls[i]) {
          const sg = segs[i], p = add(sg.p0, mul(sub(sg.p1, sg.p0), (pos - acc) / Ls[i]));
          W5.glow(c, p.x, p.y, 13, sg.col, 0.75 * a);
          M3.withA(c, a, () => { c.beginPath(); c.arc(p.x, p.y, 3, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
          break;
        }
        acc += Ls[i];
      }
    }
  }
  function dashLine(c, p0, p1, col, a, f, lw, dash) {
    if (a <= 0.02 || f <= 0) return;
    const q = add(p0, mul(sub(p1, p0), Math.min(1, f)));
    c.save(); c.globalAlpha *= a; c.setLineDash(dash || [9, 7]); c.strokeStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'butt';
    c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(q.x, q.y); c.stroke(); c.restore();
  }
  function dot0(c, p, col, a, r, ring) {
    if (a <= 0.02) return;
    W5.glow(c, p.x, p.y, 26, col, 0.45 * a);
    M3.withA(c, a, () => {
      c.beginPath(); c.arc(p.x, p.y, r || 6, 0, TAU); c.fillStyle = col; c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(13,32,26,0.85)'; c.stroke();
      if (ring > 0.02) { c.save(); c.globalAlpha *= ring; c.beginPath(); c.arc(p.x, p.y, 12 + 6 * ring, 0, TAU); c.lineWidth = 2.5; c.strokeStyle = col; c.stroke(); c.restore(); }
    });
  }
  /* 等長記號：在線段中點畫 n 條短斜槓 */
  function ticks(c, p0, p1, n, col, a) {
    if (a <= 0.02) return;
    const u = unit(sub(p1, p0)), nn = V(-u.y, u.x), m = mul(add(p0, p1), 0.5);
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i < n; i++) {
        const q = add(m, mul(u, (i - (n - 1) / 2) * 7));
        c.moveTo(q.x - nn.x * 9, q.y - nn.y * 9); c.lineTo(q.x + nn.x * 9, q.y + nn.y * 9);
      }
      c.stroke(); c.restore();
    });
  }
  /* 水平尺寸線（中間留空寫字）：x0→x1、高 y */
  function dimH(c, x0, x1, y, col, a, str) {
    if (a <= 0.02) return;
    const lo = Math.min(x0, x1), hi = Math.max(x0, x1), m = (lo + hi) / 2, gw = W5.tw(c, str, 22) / 2 + 10;
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = col; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(lo, y - 9); c.lineTo(lo, y + 9); c.moveTo(hi, y - 9); c.lineTo(hi, y + 9); c.stroke(); c.restore();
      if (m - gw - lo > 14) { W5.arrow(c, m - gw, y, lo + 1, y, col, 2.5, 10); W5.arrow(c, m + gw, y, hi - 1, y, col, 2.5, 10); }
    });
    T(c, a, str, m, y, col, 22);
  }
  /* 鉛直尺寸線：y0→y1、在 x */
  function dimV(c, x, y0, y1, col, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = col; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x - 9, y0); c.lineTo(x + 9, y0); c.moveTo(x - 9, y1); c.lineTo(x + 9, y1); c.stroke(); c.restore();
      const m = (y0 + y1) / 2;
      W5.arrow(c, x, m, x, y0 + 1, col, 2.5, 10); W5.arrow(c, x, m, x, y1 - 1, col, 2.5, 10);
    });
  }
  /* 多色字卡（與同課其他動畫同款） */
  function rich(c, a, segs, x, y, border, size) {
    if (a <= 0.02) return null;
    size = size || 24;
    c.save(); c.globalAlpha *= a; c.font = W5.font(size);
    const ws = segs.map(s => c.measureText(s[0]).width), tw = ws.reduce((p, q) => p + q, 0);
    const w = tw + 28, h = size + 16, x0 = x - w / 2;
    W5.glow(c, x, y, 200, border, 0.10);
    c.fillStyle = 'rgba(11,26,21,0.90)'; W5.rr(c, x0, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = border; c.stroke();
    c.textAlign = 'left'; c.textBaseline = 'middle';
    let xx = x - tw / 2;
    segs.forEach((s, i) => { c.fillStyle = s[1]; c.fillText(s[0], xx, y); xx += ws[i]; });
    c.restore();
    if (W5.debug) W5.boxes.push({ str: segs.map(s => s[0]).join(''), x0, y0: y - h / 2, x1: x0 + w, y1: y + h / 2, size });
    return { x: x0, y: y - h / 2, w, h };
  }
  const isEn = () => L('zh', 'en') === 'en';
  const top = (c, a, zh, en) => P(c, a, L(zh, en), 480, TOP_Y, COL.white, 24);

  /* ═══════════ 場景物件（側視） ═══════════ */
  /* 牆（淡色長條，讓鏡子有地方掛） */
  function wall(c, a) {
    M3.withA(c, a, () => {
      c.save(); c.fillStyle = 'rgba(163,184,176,0.07)'; c.fillRect(MX, WALL_TOP, 30, FLOOR - WALL_TOP);
      c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.setLineDash([4, 6]);
      c.beginPath(); c.moveTo(MX + 30, WALL_TOP); c.lineTo(MX + 30, FLOOR); c.stroke(); c.restore();
    });
  }
  /* 平面鏡（同平面鏡動畫）：左緣亮線＝反光面，右側薄玻璃＋鍍層＋斜線背面 */
  function mirror(c, x, y0, y1, a, glowK) {
    if (y1 - y0 < 1) return;
    M3.withA(c, a, () => {
      c.save();
      c.fillStyle = 'rgba(160,205,215,0.30)'; c.fillRect(x, y0, 9, y1 - y0);
      c.fillStyle = '#5d7068'; c.fillRect(x + 9, y0, 4, y1 - y0);
      c.beginPath(); c.rect(x + 13, y0, 16, y1 - y0); c.clip();
      c.strokeStyle = C_DIM; c.lineWidth = 2; c.beginPath();
      for (let y = y0 - 16; y <= y1 + 16; y += 13) { c.moveTo(x + 13, y); c.lineTo(x + 29, y + 16); }
      c.stroke(); c.restore();
      c.save(); c.strokeStyle = '#eaf6f8'; c.lineWidth = 4; c.lineCap = 'round';
      c.shadowColor = 'rgba(234,246,248,0.6)'; c.shadowBlur = 8 + 10 * (glowK || 0);
      c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); c.restore();
    });
  }
  /* 鏡子用不到的部分：淡灰虛線框 */
  function ghostMirror(c, x, y0, y1, a) {
    if (y1 - y0 < 1 || a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); c.setLineDash([6, 5]); c.strokeStyle = C_DIM; c.lineWidth = 2;
      c.strokeRect(x, y0, 13, y1 - y0); c.restore();
    });
  }
  function floor(c, x0, x1, a) {
    M3.withA(c, a, () => {
      c.save(); c.fillStyle = 'rgba(163,184,176,0.10)'; c.fillRect(x0, FLOOR, x1 - x0, 12);
      c.strokeStyle = C_DIM; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, FLOOR); c.lineTo(x1, FLOOR); c.stroke(); c.restore();
    });
  }

  /* 人＝瑪爾斯全身側視圖。x＝眼睛所在的鉛直線（＝rig 的 xb）；頭頂（頭髮最高點）在 hY(HH)、鞋底在 FLOOR。
     o＝{ sx：面向（1＝朝右、−1＝朝左，水平翻轉）, mode：'real'｜'virt'｜'ghost'｜'dim', lit：眼睛光暈 0..1 } */
  const FIG = { src: 'assets/characters/march/full_right_web_1216_v1.png', w: 138, h: 700, eyeX: 106.0, crownX: 66 };
  const FK = HH * K / FIG.h;                                  /* 圖 px → 畫布 px：頭頂到鞋底＝160 cm */
  const FIG_IMG = new Image(); FIG_IMG.src = FIG.src;
  const TINT = {};                                            /* 綠色（虛像）、灰色（看不到的部分）疊色版，載入後做一次 */
  function tinted(key, col, k) {
    if (TINT[key]) return TINT[key];
    if (!FIG_IMG.complete || !FIG_IMG.naturalWidth) return null;
    const cv = document.createElement('canvas'); cv.width = FIG.w; cv.height = FIG.h;
    const x = cv.getContext('2d'); x.drawImage(FIG_IMG, 0, 0, FIG.w, FIG.h);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = W5.rgba(col, k); x.fillRect(0, 0, FIG.w, FIG.h);
    return (TINT[key] = cv);
  }
  function figDraw(c, im, x, sx) {
    const w = FIG.w * FK, h = FIG.h * FK, top = FLOOR - h;
    if (sx > 0) c.drawImage(im, x - FIG.eyeX * FK, top, w, h);
    else { c.save(); c.translate(x + FIG.eyeX * FK, top); c.scale(-1, 1); c.drawImage(im, 0, 0, w, h); c.restore(); }
  }
  /* 頭髮最高點（畫布 x）：側視時在眼睛後方 */
  const crownX = (x, sx) => x - sx * (FIG.eyeX - FIG.crownX) * FK;
  function eyeGlow(c, x, y, virt, lit) {
    W5.glow(c, x, y, virt ? 16 : 22, virt ? C_IMG : C_EYE, virt ? 0.5 : 0.35 + 0.4 * (lit || 0));
    c.save(); c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fillStyle = virt ? C_IMG : C_EYE; c.fill(); c.restore();
  }
  function person(c, x, a, o) {
    if (a <= 0.02) return;
    o = o || {};
    const sx = o.sx || 1, mode = o.mode || 'real';
    let im = FIG_IMG.complete && FIG_IMG.naturalWidth ? FIG_IMG : null, al = 1;
    if (mode === 'virt') { im = tinted('virt', C_IMG, 0.45); al = 0.5; }
    else if (mode === 'dim') { im = tinted('dim', '#a3b8b0', 0.6); al = 0.2; }
    else if (mode === 'ghost') al = 0.25;
    if (!im) return;
    c.save(); c.globalAlpha *= a * al; figDraw(c, im, x, sx); c.restore();
    if (mode === 'real' || mode === 'virt') M3.withA(c, a, () => eyeGlow(c, x, hY(HE), mode === 'virt', o.lit));
  }
  /* 頭頂高度虛線：頭髮最高點 → xb 上的頭頂點（hY(HH)），讓光線起點對到頭頂 */
  function crownGuide(c, x, sx, col, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); c.setLineDash([4, 4]); c.strokeStyle = col; c.lineWidth = 2;
      c.beginPath(); c.moveTo(crownX(x, sx) - sx * 10, hY(HH)); c.lineTo(x + sx * 6, hY(HH)); c.stroke(); c.restore();
    });
  }
  /* 像：只有 [h0,h1]（cm）這一段看得到（綠），其餘淡灰 */
  function imageBand(c, x, a, h0, h1) {
    if (a <= 0.02) return;
    person(c, x, a, { sx: -1, mode: 'dim' });
    const y0 = hY(Math.min(HH + 4, h1)), y1 = hY(Math.max(-6, h0));
    if (y1 - y0 < 0.5) return;
    c.save(); c.beginPath(); c.rect(x - 90, y0, 180, y1 - y0); c.clip();
    person(c, x, a, { sx: -1, mode: 'virt' });
    c.restore();
  }

  /* 光路（頭頂或腳底 → 反射點 → 眼睛） */
  const rayPath = ry => [{ p0: ry.S, p1: ry.M, col: C_IN, arrow: 0.5 }, { p0: ry.M, p1: ry.hit, col: C_OUT, arrow: 0.55 }];
  /* 入射角、反射角的小弧（在反射點左邊，夾著法線） */
  function angleArcs(c, ry, a) {
    if (a <= 0.02) return;
    const M = ry.M, base = Math.PI;                                      /* 法線方向（朝左）＝角度 π */
    const aIn = Math.atan2(ry.S.y - M.y, ry.S.x - M.x), aOut = Math.atan2(ry.r.y, ry.r.x);
    M3.withA(c, a, () => {
      c.save(); c.lineWidth = 3;
      c.strokeStyle = C_IN; c.beginPath(); c.arc(M.x, M.y, 40, Math.min(base, aIn < 0 ? aIn + TAU : aIn), Math.max(base, aIn < 0 ? aIn + TAU : aIn)); c.stroke();
      c.strokeStyle = C_OUT; c.beginPath(); c.arc(M.x, M.y, 48, Math.min(base, aOut < 0 ? aOut + TAU : aOut), Math.max(base, aOut < 0 ? aOut + TAU : aOut)); c.stroke();
      c.restore();
    });
  }

  /* ═══════════ 第 1 步：看見全身 ═══════════ */
  /* 短鏡（下緣、上緣 cm）→ 剛好夠長的鏡子；短鏡只看得到身體 110～154 cm 那一段 */
  const M1_A = [(110 + HE) / 2, (154 + HE) / 2], M1_B = [BOTC, TOPC];
  function step1(c, s) {
    const u = s.u, a0 = fin(s, 1, 0.1, 0.5);
    const g = ease(seg(u, 4.0, 7.4));
    const mb = lerp(M1_A[0], M1_B[0], g), mt = lerp(M1_A[1], M1_B[1], g);
    const yT = hY(mt), yB = hY(mb), E = R0.E;
    /* 看得到的高度範圍：鏡面上 [mb, mt] 反射進眼睛的光，來自身體 [2mb−HE, 2mt−HE] */
    const v0 = Math.max(0, 2 * mb - HE), v1 = Math.min(HH, 2 * mt - HE);
    wall(c, a0); floor(c, 30, MX, a0);
    /* 視線範圍：眼睛→鏡子上下緣（淡灰），鏡後延長到像（綠） */
    const xI = XI0, aV = fin(s, 1, 1.2, 0.6);
    const ext = y => E.y + (y - E.y) * (xI - E.x) / (MX - E.x);
    M3.withA(c, aV, () => {
      c.save(); c.fillStyle = 'rgba(51,204,153,0.08)'; c.beginPath();
      c.moveTo(MX, yT); c.lineTo(xI, ext(yT)); c.lineTo(xI, ext(yB)); c.lineTo(MX, yB); c.closePath(); c.fill(); c.restore();
    });
    dashLine(c, E, V(MX, yT), C_DIM, aV, ease(seg(u, 1.2, 1.9)), 2.2, [6, 6]);
    dashLine(c, E, V(MX, yB), C_DIM, aV, ease(seg(u, 1.2, 1.9)), 2.2, [6, 6]);
    dashLine(c, V(MX, yT), V(xI, ext(yT)), C_IMG, aV, ease(seg(u, 1.9, 2.5)), 2.2, [6, 6]);
    dashLine(c, V(MX, yB), V(xI, ext(yB)), C_IMG, aV, ease(seg(u, 1.9, 2.5)), 2.2, [6, 6]);
    mirror(c, MX, yT, yB, a0, 0.5 * Math.sin(Math.PI * g));
    /* 鏡中的像：看得到的部分＝綠、看不到＝淡灰 */
    const aI = fin(s, 1, 2.2, 0.6);
    imageBand(c, xI, aI, v0, v1);
    person(c, XB0, a0, { sx: 1, lit: 0.5 + 0.5 * Math.sin(u * 4) });
    /* 像旁邊的刻度條：綠＝看得到、淡灰＝看不到 */
    const bx = xI + 64, aB = fin(s, 1, 2.8, 0.5);
    M3.withA(c, aB, () => {
      c.save(); c.lineCap = 'butt'; c.lineWidth = 8;
      c.strokeStyle = 'rgba(163,184,176,0.45)'; c.beginPath(); c.moveTo(bx, hY(HH)); c.lineTo(bx, FLOOR); c.stroke();
      c.strokeStyle = C_IMG; c.beginPath(); c.moveTo(bx, hY(v1)); c.lineTo(bx, hY(v0)); c.stroke(); c.restore();
    });
    T(c, aB * (1 - fin(s, 1, 7.4, 0.3)), L('看得到', 'Seen'), bx + 16, (hY(v1) + hY(v0)) / 2, C_IMG, 22, 'left');
    T(c, aB * (1 - ease(seg(u, 4.6, 5.4))), L('看不到', 'Not seen'), bx + 16, (hY(v0) + FLOOR) / 2, C_DIM, 22, 'left');
    T(c, aB * (1 - ease(seg(u, 4.2, 4.8))), L('頭頂看不到', 'Top of head not seen'), xI, 104, C_DIM, 22);
    T(c, fin(s, 1, 7.4, 0.5), L('看得到全身', 'Whole body seen'), bx + 16, (hY(HH) + FLOOR) / 2, C_IMG, 22, 'left');
    T(c, a0, L('眼睛', 'Eye'), XB0 - 56, E.y, C_EYE, 22, 'right');
    T(c, a0, L('平面鏡', 'Plane mirror'), MX, 98, COL.white, 22);
    T(c, aI, L('鏡中的像', 'Image'), xI, 474, C_IMG, 22);
    T(c, a0, L('人', 'Person'), XB0, 474, C_OBJ, 22);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 1, 3.6, 0.4)), '鏡子太短，只看得到身體的一部分', 'A short mirror shows only part of you');
    top(c, fin(s, 1, 4.0, 0.5) * (1 - fin(s, 1, 7.4, 0.4)), '把鏡子往上、往下加長……', 'Make the mirror longer, up and down…');
    top(c, fin(s, 1, 7.8, 0.5), '剛好看到頭頂和腳底', 'Now you just see from head to toe');
    rich(c, fin(s, 1, 8.6, 0.6), isEn()
      ? [['Only a long enough mirror shows the ', COL.white], ['whole image', C_IMG]]
      : [['鏡子要夠長，才看得到', COL.white], ['完整的像', C_IMG]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 2 步：頭頂與腳底的光 ═══════════ */
  const TALL = [24, 166];                          /* 一開始的大鏡子（cm） */
  function step2(c, s) {
    const u = s.u, a0 = fin(s, 2, 0.1, 0.5), A = R0.top, B = R0.bot;
    wall(c, a0); floor(c, 30, MX, a0);
    /* 鏡子：8 秒後，兩個反射點以外的部分淡成虛線框（用不到） */
    const f = ease(seg(u, 8.2, 9.4));
    const yTt = hY(TALL[1]), yTb = hY(TALL[0]);
    mirror(c, MX, yTt, A.M.y, a0 * (1 - f));
    mirror(c, MX, B.M.y, yTb, a0 * (1 - f));
    ghostMirror(c, MX, yTt, A.M.y, f);
    ghostMirror(c, MX, B.M.y, yTb, f);
    mirror(c, MX, A.M.y, B.M.y, a0, f * (0.6 + 0.4 * Math.sin(u * 4)));
    /* 法線（白色虛線） */
    dashLine(c, A.M, add(A.M, mul(N_M, 70)), C_NRM, fin(s, 2, 2.6, 0.4), 1, 2.2, [7, 6]);
    dashLine(c, B.M, add(B.M, mul(N_M, 70)), C_NRM, fin(s, 2, 5.6, 0.4), 1, 2.2, [7, 6]);
    angleArcs(c, B, fin(s, 2, 6.0, 0.5));
    /* 光線 */
    const T1 = 1.0, T2 = 4.0, P1 = rayPath(A), P2 = rayPath(B);
    beam(c, P1, (u - T1) * SPD, 1);
    beam(c, P2, (u - T2) * SPD, 1);
    const e1 = T1 + pathLen(P1) / SPD, e2 = T2 + pathLen(P2) / SPD;
    if (u > e1) pulses(c, P1, u - e1, fin(s, 2, e1, 0.4), 130);
    if (u > e2) pulses(c, P2, u - e2, fin(s, 2, e2, 0.4), 130);
    person(c, XB0, a0, { sx: 1, lit: Math.max(fin(s, 2, e1, 0.3), 0) * (0.7 + 0.3 * Math.sin(u * 5)) });
    /* 頭頂、腳底（發光點）與反射點 */
    crownGuide(c, XB0, 1, C_IN, fin(s, 2, 0.6, 0.4));
    dot0(c, R0.H, C_IN, fin(s, 2, 0.6, 0.4), 5, 0);
    dot0(c, R0.F, C_IN, fin(s, 2, 3.6, 0.4), 5, 0);
    const aR1 = fin(s, 2, 2.6, 0.4), aR2 = fin(s, 2, 5.6, 0.4);
    dot0(c, A.M, COL.white, aR1, 6, Math.sin(Math.PI * seg(u, 2.6, 3.6)));
    dot0(c, B.M, COL.white, aR2, 6, Math.sin(Math.PI * seg(u, 5.6, 6.6)));
    T(c, aR1, L('反射點', 'Reflection point'), MX + 44, A.M.y, COL.white, 22, 'left');
    T(c, aR2, L('反射點', 'Reflection point'), MX + 44, B.M.y, COL.white, 22, 'left');
    /* 「只要這一段」括號 */
    const aBr = fin(s, 2, 9.4, 0.5);
    dimV(c, MX + 44 + (isEn() ? 196 : 92), A.M.y + 0, B.M.y, C_KEY, aBr);
    T(c, aBr, L('只要這一段', 'Only this part'), MX + 44 + (isEn() ? 196 : 92) + 18, (A.M.y + B.M.y) / 2, C_KEY, 22, 'left');
    T(c, f, L('用不到', 'Not needed'), MX + 44, (yTb + B.M.y) / 2 + 20, C_DIM, 22, 'left');
    T(c, a0, L('頭頂', 'Top of head'), XB0, 108, C_IN, 22);
    T(c, fin(s, 2, 3.6, 0.4), L('腳底', 'Feet'), XB0 - 40, FLOOR - 16, C_IN, 22, 'right');
    T(c, a0, L('眼睛', 'Eye'), XB0 - 56, R0.E.y, C_EYE, 22, 'right');
    T(c, a0, L('平面鏡', 'Plane mirror'), MX, 98, COL.white, 22);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 2, 3.6, 0.4)), '頭頂發出的光，反射後進入眼睛', 'Light from the top of the head reflects into the eye');
    top(c, fin(s, 2, 4.0, 0.5) * (1 - fin(s, 2, 7.6, 0.4)), '腳底的光也一樣：入射角＝反射角', 'Light from the feet too: angle in = angle out');
    top(c, fin(s, 2, 8.0, 0.5), '兩個反射點以外的鏡子，都用不到', 'The mirror outside the two points is not needed');
    rich(c, fin(s, 2, 10.4, 0.6), isEn()
      ? [['The mirror only needs to cover the ', COL.white], ['two reflection points', C_KEY]]
      : [['鏡子只要涵蓋這', COL.white], ['兩個反射點', C_KEY], ['就夠了', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 3 步：鏡長＝身高的一半 ═══════════ */
  function ruler(c, a) {
    if (a <= 0.02) return;
    const x = 72;
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = C_DIM; c.lineWidth = 2; c.beginPath();
      c.moveTo(x, FLOOR); c.lineTo(x, hY(HH));
      for (let h = 0; h <= HH; h += 10) { const w = h % 50 === 0 ? 12 : 6; c.moveTo(x, hY(h)); c.lineTo(x + w, hY(h)); }
      c.stroke(); c.restore();
    });
    [0, 50, 100, 150].forEach(h => T(c, a, String(h), x - 8, hY(h), C_DIM, 22, 'right', true));
    T(c, a, 'cm', x + 4, hY(HH) - 24, C_DIM, 22, 'center', true);
  }
  /* 頭部放大圖（只放大高度差，每 cm 5 px）：頭頂 160、上緣 151、眼睛 142，兩段一樣長 */
  function inset(c, a) {
    if (a <= 0.02) return;
    const x = 752, y = h => 104 + (HH - h) * 5;
    M3.withA(c, a, () => {
      c.save(); c.fillStyle = 'rgba(11,26,21,0.85)'; W5.rr(c, 724, 84, 222, 136, 12); c.fill();
      c.setLineDash([6, 5]); c.strokeStyle = C_DIM; c.lineWidth = 2; c.stroke(); c.restore();
      c.save(); c.strokeStyle = COL.white; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y(HH)); c.lineTo(x, y(HE)); c.stroke();
      [[HH, COL.white], [TOPC, COL.white], [HE, C_EYE]].forEach(q => { c.strokeStyle = q[1]; c.beginPath(); c.moveTo(x - 10, y(q[0])); c.lineTo(x + 10, y(q[0])); c.stroke(); });
      c.restore();
    });
    ticks(c, V(x, y(HH)), V(x, y(TOPC)), 1, COL.white, a);
    ticks(c, V(x, y(TOPC)), V(x, y(HE)), 1, COL.white, a);
    T(c, a, L('頭頂 ' + cmS(HH), 'Head ' + cmS(HH)), x + 22, y(HH), COL.white, 22, 'left');
    T(c, a, L('上緣 ' + cmS(TOPC), 'Top ' + cmS(TOPC)), x + 22, y(TOPC), COL.white, 22, 'left');
    T(c, a, L('眼睛 ' + cmS(HE), 'Eye ' + cmS(HE)), x + 22, y(HE), C_EYE, 22, 'left');
  }
  function step3(c, s) {
    const u = s.u, a0 = fin(s, 3, 0.1, 0.5), A = R0.top, B = R0.bot, E = R0.E;
    wall(c, a0); floor(c, 100, MX, a0);
    ruler(c, fin(s, 3, 0.8, 0.5));
    mirror(c, MX, A.M.y, B.M.y, a0);
    person(c, XI0, fin(s, 3, 0.6, 0.6), { sx: -1, mode: 'virt' });
    /* 人與像的距離（同一比例尺） */
    const aD = fin(s, 3, 1.6, 0.5);
    dimH(c, XB0, MX, 472, C_OBJ, aD, '100 cm');
    dimH(c, MX, XI0, 472, C_IMG, aD, '100 cm');
    /* 頭頂：光線＋眼睛到「頭頂的像」的連線 */
    const P1 = rayPath(A), P2 = rayPath(B);
    beam(c, P1, (u - 3.4) * SPD, 1);
    dashLine(c, A.M, A.Si, C_IMG, 1, ease(seg(u, 4.2, 5.0)), 2.5, [9, 7]);
    ticks(c, E, A.M, 1, COL.white, fin(s, 3, 5.0, 0.4));
    ticks(c, A.M, A.Si, 1, COL.white, fin(s, 3, 5.0, 0.4));
    /* 腳底 */
    beam(c, P2, (u - 6.8) * SPD, 1);
    dashLine(c, B.M, B.Si, C_IMG, 1, ease(seg(u, 7.9, 8.8)), 2.5, [9, 7]);
    ticks(c, E, B.M, 2, COL.white, fin(s, 3, 8.8, 0.4));
    ticks(c, B.M, B.Si, 2, COL.white, fin(s, 3, 8.8, 0.4));
    person(c, XB0, a0, { sx: 1 });
    crownGuide(c, XB0, 1, C_OBJ, fin(s, 3, 0.8, 0.5));
    dot0(c, A.Si, C_IMG, fin(s, 3, 5.0, 0.4), 5, 0);
    dot0(c, B.Si, C_IMG, fin(s, 3, 8.8, 0.4), 5, 0);
    dot0(c, A.M, COL.white, fin(s, 3, 5.0, 0.4), 6, Math.sin(Math.PI * seg(u, 5.0, 6.0)));
    dot0(c, B.M, COL.white, fin(s, 3, 8.8, 0.4), 6, Math.sin(Math.PI * seg(u, 8.8, 9.8)));
    /* 數字（cm） */
    T(c, fin(s, 3, 0.8, 0.5), L('頭頂 160 cm', 'Head 160 cm'), XB0, 108, C_OBJ, 22);
    T(c, fin(s, 3, 0.8, 0.5), L('眼睛 ' + cmS(HE) + ' cm', 'Eye ' + cmS(HE) + ' cm'), XB0 - 56, E.y, C_EYE, 22, 'right');
    T(c, fin(s, 3, 0.8, 0.5), L('腳底 0 cm', 'Feet 0 cm'), XB0 - 40, FLOOR - 16, C_OBJ, 22, 'right');
    const aTop = fin(s, 3, 5.4, 0.5), aBot = fin(s, 3, 9.2, 0.5);
    M3.withA(c, aTop, () => { c.save(); c.strokeStyle = C_DIM; c.lineWidth = 2; c.beginPath(); c.moveTo(MX + 6, A.M.y); c.lineTo(MX + 38, A.M.y - 18); c.stroke(); c.restore(); });
    T(c, aTop, cmS(TOPC) + ' cm', MX + 42, A.M.y - 26, COL.white, 22, 'left', true);
    T(c, aBot, cmS(BOTC) + ' cm', LAB_X, B.M.y, COL.white, 22, 'left', true);
    inset(c, fin(s, 3, 5.4, 0.5));
    const aLen = fin(s, 3, 10.4, 0.5);
    dimV(c, MX + 40, A.M.y, B.M.y, C_KEY, aLen);
    T(c, aLen, L('鏡長 80 cm', 'Mirror 80 cm'), LAB_X, (A.M.y + B.M.y) / 2, C_KEY, 22, 'left');
    T(c, fin(s, 3, 0.6, 0.6), L('像（虛像）', 'Image (virtual)'), XI0 + 56, hY(90), C_IMG, 22, 'left');
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 3, 3.2, 0.4)), '像距＝物距：鏡子在人和像的正中間', 'Image distance = object distance: the mirror is halfway');
    top(c, fin(s, 3, 3.6, 0.5) * (1 - fin(s, 3, 6.6, 0.4)), '頭頂：交點在眼睛和頭頂的正中間 → ' + cmS(TOPC) + ' cm', 'Head: the crossing is halfway between eye and head → ' + cmS(TOPC) + ' cm');
    top(c, fin(s, 3, 7.0, 0.5) * (1 - fin(s, 3, 10.2, 0.4)), '腳底：交點在眼睛和腳底的正中間 → ' + cmS(BOTC) + ' cm', 'Feet: the crossing is halfway between eye and feet → ' + cmS(BOTC) + ' cm');
    top(c, fin(s, 3, 10.6, 0.5), '鏡長＝' + cmS(TOPC) + ' − ' + cmS(BOTC) + '＝' + cmS(TOPC - BOTC) + ' cm', 'Mirror length = ' + cmS(TOPC) + ' − ' + cmS(BOTC) + ' = ' + cmS(TOPC - BOTC) + ' cm');
    rich(c, fin(s, 3, 12.0, 0.6), isEn()
      ? [['80 cm is ', COL.white], ['half', C_KEY], [' of the 160 cm height', COL.white]]
      : [['鏡長 80 cm＝身高 160 cm 的', COL.white], ['一半', C_KEY]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 4 步：退後也一樣 ═══════════ */
  const H4 = [[0, 3.4, 50], [4.6, 7.8, 100], [9.0, 99, 150]];      /* [開始, 結束, 離鏡 cm] */
  function track(u, holds) {
    for (let i = 0; i < holds.length; i++) {
      if (u < holds[i][1]) {
        if (i === 0 || u >= holds[i][0]) return holds[i][2];
        return lerp(holds[i - 1][2], holds[i][2], ease(seg(u, holds[i - 1][1], holds[i][0])));
      }
    }
    return holds[holds.length - 1][2];
  }
  function step4(c, s) {
    const u = s.u, a0 = fin(s, 4, 0.1, 0.5), d = track(u, H4), g = rig(MX - d * K);
    wall(c, a0); floor(c, 30, MX, a0);
    mirror(c, MX, R0.top.M.y, R0.bot.M.y, a0);
    /* 之前的站位：淡淡的疊影＋光路 */
    H4.forEach((h, i) => {
      if (i === H4.length - 1) return;
      const ag = fin(s, 4, h[1], 0.5) * 0.9;
      if (ag <= 0.02) return;
      const gg = rig(MX - h[2] * K);
      person(c, gg.xb, ag, { sx: 1, mode: 'ghost' });
      [gg.top, gg.bot].forEach(ry => beam(c, rayPath(ry).map(q => Object.assign({}, q, { lw: 2, arrow: 2 })), Infinity, 0.35 * ag));
    });
    const P1 = rayPath(g.top), P2 = rayPath(g.bot);
    beam(c, P1, (u - 0.6) * SPD, 1);
    beam(c, P2, (u - 0.6) * SPD, 1);
    const e = 0.6 + pathLen(P2) / SPD;
    if (u > e) { pulses(c, P1, u - e, fin(s, 4, e, 0.4), 130); pulses(c, P2, u - e, fin(s, 4, e, 0.4), 130); }
    person(c, g.xb, 1, { sx: 1 });
    crownGuide(c, g.xb, 1, C_OBJ, a0);
    /* 反射點：每到一個新站位就閃一下 */
    const flash = Math.max(Math.sin(Math.PI * seg(u, 4.6, 5.6)), Math.sin(Math.PI * seg(u, 9.0, 10.0)), Math.sin(Math.PI * seg(u, 1.6, 2.6)));
    dot0(c, g.top.M, COL.white, fin(s, 4, 1.6, 0.4), 6, flash);
    dot0(c, g.bot.M, COL.white, fin(s, 4, 1.6, 0.4), 6, flash);
    /* 鏡子右側：上下緣、鏡長（數字不變） */
    const aN = fin(s, 4, 0.4, 0.5);
    T(c, aN, L('上緣 ' + cmS(TOPC) + ' cm', 'Top ' + cmS(TOPC) + ' cm'), LAB_X, R0.top.M.y, COL.white, 22, 'left');
    T(c, aN, L('下緣 ' + cmS(BOTC) + ' cm', 'Bottom ' + cmS(BOTC) + ' cm'), LAB_X, R0.bot.M.y, COL.white, 22, 'left');
    dimV(c, MX + 40, R0.top.M.y, R0.bot.M.y, C_KEY, aN);
    T(c, aN, L('鏡長 80 cm', 'Mirror 80 cm'), LAB_X, (R0.top.M.y + R0.bot.M.y) / 2, C_KEY, 22, 'left');
    T(c, fin(s, 4, 5.2, 0.5), L('反射點沒動', 'Points did not move'), LAB_X, R0.bot.M.y + 44, COL.white, 22, 'left');
    /* 站的距離 */
    dimH(c, g.xb, MX, 472, C_OBJ, a0, Math.round(d) + ' cm');
    T(c, a0, L('頭頂 160 cm', 'Head 160 cm'), g.xb, 108, C_OBJ, 22);
    T(c, a0, L('眼睛 ' + cmS(HE) + ' cm', 'Eye ' + cmS(HE) + ' cm'), g.xb - 52, g.E.y, C_EYE, 22, 'right');
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 4, 3.6, 0.4)), '站遠一點，鏡子可以短一點嗎？', 'Stand farther back: can the mirror be shorter?');
    top(c, fin(s, 4, 4.0, 0.5) * (1 - fin(s, 4, 8.8, 0.4)), '退到 100 cm：反射點還在原處', 'Back to 100 cm: same reflection points');
    top(c, fin(s, 4, 9.2, 0.5) * (1 - fin(s, 4, 11.8, 0.4)), '退到 150 cm：反射點還是沒動', 'Back to 150 cm: still the same points');
    top(c, fin(s, 4, 12.2, 0.5), '以為「站遠，鏡子可以更短」？這是錯的', '“Stand back and a shorter mirror works”? Wrong!');
    rich(c, fin(s, 4, 11.0, 0.6), isEn()
      ? [['Mirror length ', COL.white], ['does not depend', C_KEY], [' on how far you stand', COL.white]]
      : [['所需鏡長', COL.white], ['與站多遠無關', C_KEY], ['，只跟眼睛高度有關', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 5 步：U 型三面鏡（俯視圖） ═══════════ */
  const U5 = { lx: 360, rx: 600, my: 220, by: 430 };
  const MIR5 = [
    { key: 'L', m0: V(U5.lx, U5.my), n: V(1, 0) },       /* 左鏡：反光面朝右 */
    { key: 'C', m0: V(U5.lx, U5.my), n: V(0, 1) },       /* 中鏡：反光面朝下（朝開口） */
    { key: 'R', m0: V(U5.rx, U5.my), n: V(-1, 0) }       /* 右鏡：反光面朝左 */
  ];
  const BALL0 = V(430, 330), BALL1 = V(520, 330), BALL2 = V(520, 260);   /* 先平行中鏡往右，再垂直往中鏡靠近 */
  const imgs = p => MIR5.map(m => reflPt(p, m.m0, m.n));
  /* 自我檢查：每個像到鏡面的距離＝球到鏡面的距離；位移方向 */
  (function () {
    const mv = (p0, p1) => {
      const dB = sub(p1, p0), I0 = imgs(p0), I1 = imgs(p1);
      return MIR5.map((m, i) => {
        const dI = sub(I1[i], I0[i]), along = V(-m.n.y, m.n.x);
        return { mirror: m.key, ball: dB, img: dI, alongSame: Math.sign(dot(dI, along)) === Math.sign(dot(dB, along)) || Math.abs(dot(dB, along)) < 1e-9,
          normalOpp: Math.abs(dot(dB, m.n)) < 1e-9 || Math.sign(dot(dI, m.n)) === -Math.sign(dot(dB, m.n)) };
      });
    };
    CHECK.step5 = { start: imgs(BALL0), afterA: imgs(BALL1), afterB: imgs(BALL2), moveA: mv(BALL0, BALL1), moveB: mv(BALL1, BALL2) };
    [BALL0, BALL1, BALL2].forEach(p => imgs(p).forEach((I, i) => {
      const m = MIR5[i], db = dot(sub(p, m.m0), m.n), di = dot(sub(I, m.m0), m.n);
      if (Math.abs(db + di) > 1e-6) CHECK.warn.push('三面鏡像距≠物距 ' + m.key);
    }));
    CHECK.step5.moveA.concat(CHECK.step5.moveB).forEach(r => { if (!r.alongSame || !r.normalOpp) CHECK.warn.push('三面鏡像的移動方向錯 ' + r.mirror); });
  })();
  function mirrorSeg(c, p0, p1, n, a) {
    M3.withA(c, a, () => {
      const t = unit(sub(p1, p0)), b = mul(n, -1);                     /* b＝背面方向 */
      c.save();
      c.fillStyle = 'rgba(160,205,215,0.30)';
      c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.lineTo(p1.x + b.x * 9, p1.y + b.y * 9); c.lineTo(p0.x + b.x * 9, p0.y + b.y * 9); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(p0.x + b.x * 9, p0.y + b.y * 9); c.lineTo(p1.x + b.x * 9, p1.y + b.y * 9); c.lineTo(p1.x + b.x * 25, p1.y + b.y * 25); c.lineTo(p0.x + b.x * 25, p0.y + b.y * 25); c.closePath(); c.clip();
      c.strokeStyle = C_DIM; c.lineWidth = 2; c.beginPath();
      const Lm = len(sub(p1, p0));
      for (let k = -20; k <= Lm + 20; k += 13) {
        const q = add(p0, mul(t, k));
        c.moveTo(q.x + b.x * 9, q.y + b.y * 9); c.lineTo(q.x + b.x * 25 + t.x * 16, q.y + b.y * 25 + t.y * 16);
      }
      c.stroke(); c.restore();
      c.save(); c.strokeStyle = '#eaf6f8'; c.lineWidth = 4; c.lineCap = 'round'; c.shadowColor = 'rgba(234,246,248,0.6)'; c.shadowBlur = 8;
      c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); c.restore();
    });
  }
  const BR = 20;
  function ballReal(c, p, a) { M3.withA(c, a, () => { W5.ball(c, p.x, p.y, BR, '#f6f3ea'); c.lineWidth = 2; c.strokeStyle = COL.white; c.beginPath(); c.arc(p.x, p.y, BR, 0, TAU); c.stroke(); }); }
  function ballVirt(c, p, a, ghost) {
    M3.withA(c, a, () => {
      c.save(); c.beginPath(); c.arc(p.x, p.y, BR, 0, TAU);
      c.fillStyle = ghost ? 'rgba(51,204,153,0.06)' : 'rgba(51,204,153,0.24)'; c.fill();
      c.setLineDash([6, 5]); c.lineWidth = 2.5; c.strokeStyle = ghost ? 'rgba(51,204,153,0.5)' : C_IMG; c.stroke(); c.restore();
    });
  }
  function ballGhost(c, p, a) {
    M3.withA(c, a, () => { c.save(); c.beginPath(); c.arc(p.x, p.y, BR, 0, TAU); c.setLineDash([5, 5]); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.5)'; c.stroke(); c.restore(); });
  }
  /* 移動箭頭：從 p0 到 p1，往旁邊偏 off（垂直於移動方向） */
  function moveArrow(c, p0, p1, off, col, a) {
    if (a <= 0.02 || len(sub(p1, p0)) < 2) return null;
    const q0 = add(p0, off), q1 = add(p1, off), u = unit(sub(q1, q0));
    M3.withA(c, a, () => W5.arrow(c, q0.x - u.x * 6, q0.y - u.y * 6, q1.x + u.x * 6, q1.y + u.y * 6, col, 4, 14));
    return mul(add(q0, q1), 0.5);
  }
  function step5(c, s) {
    const u = s.u, a0 = fin(s, 5, 0.1, 0.5);
    const fA = ease(seg(u, 4.4, 6.4)), fB = ease(seg(u, 9.6, 11.4));
    const ball = add(add(BALL0, mul(sub(BALL1, BALL0), fA)), mul(sub(BALL2, BALL1), fB));
    const I = imgs(ball), I0 = imgs(BALL0), I1 = imgs(BALL1), I2 = imgs(BALL2);
    /* 鏡子 */
    mirrorSeg(c, V(U5.lx, U5.my), V(U5.rx, U5.my), V(0, 1), a0);
    mirrorSeg(c, V(U5.lx, U5.my), V(U5.lx, U5.by), V(1, 0), a0);
    mirrorSeg(c, V(U5.rx, U5.my), V(U5.rx, U5.by), V(-1, 0), a0);
    /* 物—像連線（垂直鏡面，鏡前白、鏡後綠） */
    const TI = [1.8, 1.0, 2.6];
    MIR5.forEach((m, i) => {
      const foot = sub(ball, mul(m.n, dot(sub(ball, m.m0), m.n)));
      const aL = fin(s, 5, TI[i], 0.5) * 0.75;
      dashLine(c, ball, foot, C_OBJ, aL, ease(seg(u, TI[i], TI[i] + 0.4)), 2, [6, 6]);
      dashLine(c, foot, I[i], C_IMG, aL, ease(seg(u, TI[i] + 0.3, TI[i] + 0.8)), 2, [6, 6]);
    });
    /* 第一段（平行中鏡往右）：起點疊影＋箭頭 */
    const gA = fin(s, 5, 4.4, 0.3) * (1 - fin(s, 5, 9.0, 0.5)), arA = fin(s, 5, 6.6, 0.5) * (1 - fin(s, 5, 9.0, 0.5));
    ballGhost(c, BALL0, gA); I0.forEach(p => ballVirt(c, p, gA, true));
    /* 第二段（往中鏡靠近）：起點疊影＋箭頭 */
    const gB = fin(s, 5, 9.6, 0.3), arB = fin(s, 5, 11.6, 0.5);
    ballGhost(c, BALL1, gB); I1.forEach(p => ballVirt(c, p, gB, true));
    /* 像與球 */
    I.forEach((p, i) => ballVirt(c, p, fin(s, 5, TI[i] + 0.6, 0.5), false));
    ballReal(c, ball, a0);
    /* 移動箭頭與「同方向／反方向」 */
    const same = L('同方向', 'Same way'), opp = L('反方向', 'Opposite');
    /* 第一段：球往右；中鏡的像往右（同）、左右鏡的像往左（反） */
    moveArrow(c, BALL0, BALL1, V(0, -40), C_OBJ, arA);
    const cA = moveArrow(c, I0[1], I1[1], V(0, 40), C_IMG, arA);
    const lA = moveArrow(c, I0[0], I1[0], V(0, 40), C_IMG, arA);
    const rA = moveArrow(c, I0[2], I1[2], V(0, 40), C_IMG, arA);
    if (cA) T(c, arA, same, cA.x, cA.y + 26, C_KEY, 22);
    if (lA) T(c, arA, opp, lA.x, lA.y + 26, C_KEY, 22);
    if (rA) T(c, arA, opp, rA.x, rA.y + 26, C_KEY, 22);
    /* 第二段：球往上（靠近中鏡）；中鏡的像往下（反，也靠近鏡面）、左右鏡的像往上（同） */
    moveArrow(c, BALL1, BALL2, V(38, 0), C_OBJ, arB);
    const cB = moveArrow(c, I1[1], I2[1], V(38, 0), C_IMG, arB);
    const lB = moveArrow(c, I1[0], I2[0], V(-38, 0), C_IMG, arB);
    const rB = moveArrow(c, I1[2], I2[2], V(38, 0), C_IMG, arB);
    if (cB) T(c, arB, opp, cB.x + 18, cB.y, C_KEY, 22, 'left');
    if (lB) T(c, arB, same, lB.x - 18, lB.y, C_KEY, 22, 'right');
    if (rB) T(c, arB, same, rB.x + 18, rB.y, C_KEY, 22, 'left');
    /* 標籤 */
    T(c, a0, L('左鏡', 'Left'), U5.lx, U5.by + 26, COL.white, 22);
    T(c, a0, L('右鏡', 'Right'), U5.rx, U5.by + 26, COL.white, 22);
    T(c, a0, L('中鏡', 'Back'), U5.lx - 30, U5.my - 14, COL.white, 22, 'right');
    T(c, a0, L('球', 'Ball'), ball.x, ball.y + 36, C_OBJ, 22);
    const aLab = fin(s, 5, 2.8, 0.5) * (1 - fin(s, 5, 4.4, 0.3));
    T(c, aLab, L('中鏡的像', 'Back image'), I[1].x + 32, I[1].y, C_IMG, 22, 'left');
    T(c, aLab, L('左鏡的像', 'Left image'), I[0].x + 22, I[0].y - 36, C_IMG, 22, 'right');
    T(c, aLab, L('右鏡的像', 'Right image'), I[2].x - 22, I[2].y - 36, C_IMG, 22, 'left');
    T(c, a0, L('俯視圖', 'Top view'), 30, 112, C_DIM, 22, 'left');
    T(c, fin(s, 5, 3.2, 0.5), L('只畫一次反射的像', 'One-bounce images only'), 30, 144, C_DIM, 22, 'left');
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 5, 4.0, 0.4)), 'U 型三面鏡：中間的球有三個像', 'U-shaped mirrors: the ball has three images');
    top(c, fin(s, 5, 4.4, 0.5) * (1 - fin(s, 5, 9.2, 0.4)), '球沿著中鏡往右移（平行中鏡）', 'Ball moves right, parallel to the back mirror');
    top(c, fin(s, 5, 9.6, 0.5), '球往中鏡靠近（垂直中鏡）', 'Ball moves toward the back mirror');
    rich(c, fin(s, 5, 13.4, 0.6), isEn()
      ? [['Along a mirror: image moves the ', COL.white], ['same way', C_KEY], ['; toward it: the ', COL.white], ['opposite way', C_KEY]]
      : [['平行鏡面移動，像', COL.white], ['同方向', C_KEY], ['；垂直鏡面移動，像', COL.white], ['反方向', C_KEY]], 480, BOT_Y, COL.yellow);
  }

  if (CHECK.warn.length) console.warn('ob1_fullbody 自我檢查：', CHECK.warn, CHECK);

  /* 檢查用（不影響畫面） */
  window.OB1Fullbody = { reflect, rig, FIG, FK, crownX, check: () => JSON.parse(JSON.stringify(CHECK)) };

  W5.register('ob1_fullbody', {
    canvas: 'cvs-ob1_fullbody',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else if (s.n === 4) step4(c, s);
      else step5(c, s);
      if (window.AnimBar) window.AnimBar.draw(c, W5.W, STARTS, TOTAL, s.t);
    }
  });
})();
