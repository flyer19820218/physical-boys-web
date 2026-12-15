/* ==================================================================
   optics_basic_1_shadow_1215_v1.js ｜ 光學一 分頁 1「為什麼影子的邊緣，有時清楚有時糊糊的？」
   5 步：1 光走直線　2 點光源（只有本影）　3 光源變大（半影）　4 擋板遠近　5 眼睛看影子
   依賴：W5（work_5_kit）→ M3（mechanics_3_common：L、T、P、fin）→ AnimBar（anim_progress_bar）→ 本檔
   註冊：W5.register('ob1_shadow', { canvas:'cvs-ob1_shadow', ... })；步驟鈕 btn-ob1_shadow-1～5
   ------------------------------------------------------------------
   側視圖（光軸水平，y＝CY），光源、擋板、屏幕都對光軸對稱：
     光源＝圓形發光面，半徑 a（a＝0 就是點光源），發光面在 x＝SX；
     擋板＝圓形不透明板，半徑 b，在 x＝OX；屏幕在 x＝SCX。
   物理（精確，不目測）：空間中一點 (x, y) 看光源時，被擋板擋住的那一塊，
     投影到光源平面上是一個圓：k＝(x−SX)/(OX−SX)、m＝k−1，
       圓心離光軸 d＝|y−CY|/m（在另一側），半徑 R＝b·k/m；
     被擋比例＝（光源圓與這個圓的重疊面積）÷ πa²（兩圓重疊公式）。
     → 本影邊界 |y−CY|＝b·k − a·m（光源同側兩端連線＝外切線，S1→B1、S2→B2）
       半影外緣 |y−CY|＝b·k ＋ a·m（交叉連線＝內切線，S2→B1、S1→B2）
     空間的明暗、屏幕的亮度條、第 5 步眼睛看到的「光源被遮多少」都用同一個函式算，
     所以邊界線、明暗交界、眼睛看到的畫面三者一定一致。
   第 4 步：點光源，光源到屏幕 60 cm（畫面 10 px＝1 cm），擋板高 8 cm；
     影子高＝8 cm ×（60 ÷ 擋板距離），擋板停在 15、20、30 cm → 4、3、2 倍。
   顏色語意（全程固定）：本影＝青 #4dd2ff、半影＝珊瑚 #ff8040、光（光線、全亮）＝黃 #ffe066。
   不畫人、不畫手：光源用發光點／發光面，擋板是灰色板，觀察者只畫一個眼睛圖示。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));
  const win = (u, a, b, f) => { f = f || 0.4; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };

  /* ── 時間 ── */
  const STEPS = [9, 8.5, 10, 13, 11.5];
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));
  const STARTS = OFF.slice(0, -1), TOTAL = OFF[OFF.length - 1];

  /* ── 顏色語意 ── */
  const C_UMB = COL.teal, C_PEN = COL.coral, C_LIT = COL.yellow, C_RAY = COL.yellow, C_DIM = COL.dim;

  /* ── 版面（第 1、2、3、5 步） ── */
  const SX = 150, OX = 456, SCX = 700, SCW = 14, CY = 270;
  const SY0 = 96, SY1 = 444;                 /* 屏幕上下緣 */
  const A_BIG = 56, B = 44;                  /* 擴展光源半徑、擋板半徑 */
  const KS = (SCX - SX) / (OX - SX);         /* 屏幕處的 k（≈1.797） */
  const TOP_Y = 56, BOT_Y = 508, NAME_Y = 470;
  const BRX = SCX + SCW + 10, COLX = BRX + 14; /* 屏幕右側：括號 x、標籤欄 x */

  /* ── 第 4 步版面 ── */
  const S4 = { SX: 150, SCX: 750, B: 40, PX: 10, LCM: 60 };   /* 10 px＝1 cm；光源到屏幕 60 cm；擋板高 8 cm */
  const X4 = cm => S4.SX + cm * S4.PX;

  /* ═══════════ 幾何（精確） ═══════════ */
  function overlap(r1, r2, d) {               /* 兩圓（半徑 r1、r2，圓心距 d）重疊面積 */
    if (d >= r1 + r2) return 0;
    if (d <= Math.abs(r1 - r2)) { const r = Math.min(r1, r2); return Math.PI * r * r; }
    const c1 = clamp(((d * d + r1 * r1 - r2 * r2) / (2 * d * r1)), -1, 1);
    const c2 = clamp(((d * d + r2 * r2 - r1 * r1) / (2 * d * r2)), -1, 1);
    const k = (-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2);
    return r1 * r1 * Math.acos(c1) + r2 * r2 * Math.acos(c2) - 0.5 * Math.sqrt(Math.max(0, k));
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  /* 點 (x,y) 看過去，光源被擋住的比例 0..1；g＝{SX,OX,CY,a,b} */
  function blocked(g, x, y) {
    if (x <= g.OX) return 0;
    const k = (x - g.SX) / (g.OX - g.SX), m = k - 1, off = Math.abs(y - g.CY);
    if (g.a < 0.5) return clamp01(g.b * k - off + 0.5);          /* 點光源：本影邊緣（含 1 px 反鋸齒） */
    const d = off / m, R = g.b * k / m;
    return overlap(g.a, R, d) / (Math.PI * g.a * g.a);
  }
  const umbraHalf = (g, x) => { const k = (x - g.SX) / (g.OX - g.SX); return g.b * k - g.a * (k - 1); };
  const penHalf = (g, x) => { const k = (x - g.SX) / (g.OX - g.SX); return g.b * k + g.a * (k - 1); };
  const lineY = (x0, y0, x1, y1, x) => y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  const G1 = a => ({ SX, OX, SCX, CY, a, b: B });

  /* ═══════════ 明暗場（擋板到屏幕之間，逐像素；同樣的幾何就沿用快取） ═══════════ */
  let FC = null, FX = null, FKEY = '';
  function field(c, g, alpha) {
    if (alpha <= 0.02) return;
    const x0 = Math.floor(g.OX), w = Math.ceil(g.SCX - x0), h = SY1 - SY0;
    const key = [g.SX, g.OX.toFixed(2), g.SCX, g.a.toFixed(3), g.b].join('|');
    if (!FC) { FC = document.createElement('canvas'); FC.width = 960; FC.height = 540; FX = FC.getContext('2d'); }
    if (key !== FKEY) {
      FKEY = key;
      const img = FX.createImageData(w, h), D = img.data;
      for (let i = 0; i < w; i++) {
        const x = x0 + i + 0.5;
        if (x <= g.OX) continue;
        for (let j = 0; j < h; j++) {
          const f = blocked(g, x, SY0 + j + 0.5);
          if (f <= 0) continue;
          const p = (j * w + i) * 4;
          D[p] = 6; D[p + 1] = 15; D[p + 2] = 12; D[p + 3] = Math.round(f * 0.9 * 255);
        }
      }
      FX.clearRect(0, 0, 960, 540); FX.putImageData(img, 0, 0);
    }
    c.save(); c.globalAlpha *= alpha; c.drawImage(FC, 0, 0, w, h, x0, SY0, w, h); c.restore();
  }

  /* ═══════════ 物件 ═══════════ */
  /* 光照亮的空氣：從光源發出的淡黃光暈，到屏幕附近淡到看不見 */
  function airGlow(c, sx, scx, a) {
    if (a <= 0.02) return;
    const g = c.createRadialGradient(sx, CY, 0, sx, CY, scx - sx + 60);
    g.addColorStop(0, W5.rgba(C_LIT, 0.22 * a)); g.addColorStop(0.45, W5.rgba(C_LIT, 0.08 * a)); g.addColorStop(1, W5.rgba(C_LIT, 0));
    c.save(); c.fillStyle = g; c.fillRect(0, 30, 960, 510); c.restore();
  }
  /* 光源：a≤8 畫成發光點；否則是發光面（側面看是一條直立發光板，發光面在 x＝sx） */
  function source(c, a, sx) {
    W5.glow(c, sx, CY, 48 + a * 1.3, C_LIT, 0.55);
    c.save();
    if (a <= 8) {
      c.beginPath(); c.arc(sx, CY, 8, 0, TAU); c.fillStyle = '#fffbe6'; c.fill();
      c.lineWidth = 2.5; c.strokeStyle = C_LIT; c.stroke();
    } else {
      const g = c.createLinearGradient(sx - 12, 0, sx, 0);
      g.addColorStop(0, '#ffe066'); g.addColorStop(1, '#fffbe6');
      W5.rr(c, sx - 12, CY - a, 12, 2 * a, 6); c.fillStyle = g; c.fill();
      c.lineWidth = 2; c.strokeStyle = '#fff4c4'; c.stroke();
    }
    c.restore();
  }
  function plate(c, ox, b) {
    c.save(); W5.rr(c, ox - 5, CY - b, 10, 2 * b, 4); c.fillStyle = '#8ea39a'; c.fill();
    c.lineWidth = 2; c.strokeStyle = '#f6f3ea'; c.stroke(); c.restore();
  }
  /* 屏幕：亮度＝看得到的光源比例（和明暗場同一個函式） */
  function screen(c, g, x, lit) {
    c.save();
    for (let y = SY0; y < SY1; y += 2) {
      const v = (1 - blocked(g, x + 0.5, y + 1)) * lit;
      c.fillStyle = W5.mix('#22332d', '#fff2b8', v); c.fillRect(x, y, SCW, 2);
    }
    W5.rr(c, x, SY0, SCW, SY1 - SY0, 3); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.6)'; c.stroke();
    c.restore();
  }
  /* 光線（直線＋行進方向的小箭頭） */
  function ray(c, x0, y0, x1, y1, col, a, lw, arrowAt) {
    if (a <= 0.02) return;
    const len = Math.hypot(x1 - x0, y1 - y0); if (len < 1) return;
    c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    const at = arrowAt == null ? 120 : arrowAt;
    if (len > at + 12) {
      const ux = (x1 - x0) / len, uy = (y1 - y0) / len, hx = x0 + ux * at, hy = y0 + uy * at, s = 9;
      c.beginPath(); c.moveTo(hx + ux * s, hy + uy * s);
      c.lineTo(hx - ux * s * 0.6 - uy * s * 0.7, hy - uy * s * 0.6 + ux * s * 0.7);
      c.lineTo(hx - ux * s * 0.6 + uy * s * 0.7, hy - uy * s * 0.6 - ux * s * 0.7);
      c.closePath(); c.fill();
    }
    c.restore();
  }
  /* 屏幕右側的括號（標出一段範圍） */
  function brace(c, x, y0, y1, col, a) {
    if (a <= 0.02 || y1 - y0 < 4) return;
    c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - 7, y0 + 2); c.lineTo(x, y0 + 2); c.lineTo(x, y1 - 2); c.lineTo(x - 7, y1 - 2); c.stroke(); c.restore();
  }
  /* 雙向距離箭頭 */
  function dimArrow(c, x0, x1, y, col, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      W5.arrow(c, (x0 + x1) / 2, y, x1, y, col, 2.5, 11); W5.arrow(c, (x0 + x1) / 2, y, x0, y, col, 2.5, 11);
      c.save(); c.strokeStyle = col; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x0, y - 9); c.lineTo(x0, y + 9); c.moveTo(x1, y - 9); c.lineTo(x1, y + 9); c.stroke(); c.restore();
    });
  }
  /* 眼睛圖示（看向左邊） */
  function eye(c, x, y, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    c.beginPath(); c.moveTo(x - 17, y); c.quadraticCurveTo(x, y - 15, x + 17, y); c.quadraticCurveTo(x, y + 15, x - 17, y); c.closePath();
    c.fillStyle = '#f6f3ea'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = COL.white; c.stroke();
    c.beginPath(); c.arc(x - 5, y, 6.5, 0, TAU); c.fillStyle = '#2f7f9a'; c.fill();
    c.beginPath(); c.arc(x - 6, y, 3, 0, TAU); c.fillStyle = '#0b1a15'; c.fill();
    c.beginPath(); c.arc(x - 3.5, y - 2.5, 1.6, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
    c.restore();
  }
  /* 下方名稱列 */
  function names(c, a, list) { list.forEach(n => T(c, a * (n[3] == null ? 1 : n[3]), n[0], n[1], NAME_Y, n[2] || C_DIM, 22)); }

  /* 多色字卡（關鍵名詞上色）：segs＝[[字, 顏色], ...] */
  function rich(c, a, segs, x, y, border, size, glow) {
    if (a <= 0.02) return null;
    size = size || 24;
    c.save(); c.globalAlpha *= a; c.font = W5.font(size);
    const ws = segs.map(s => c.measureText(s[0]).width), tw = ws.reduce((p, q) => p + q, 0);
    const w = tw + 28, h = size + 16, x0 = x - w / 2;
    if (glow !== false) W5.glow(c, x, y, 200, border, 0.10);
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

  /* 第 1 步的光線：瞄準屏幕上離光軸 off 的點（避開擋板邊緣附近，擋住／通過都看得清楚） */
  const RAYS = [-160, -128, -96, -64, -32, 0, 32, 64, 96, 128, 160];
  function rayEnd(off) {
    const yAtPlate = CY + off / KS;
    if (Math.abs(yAtPlate - CY) <= B) return { x: OX - 5, y: lineY(SX, CY, SCX, CY + off, OX - 5), hit: true };
    return { x: SCX, y: CY + off, hit: false };
  }

  /* 擴展光源的四條邊界線：同側（外切）→ 本影邊界，交叉（內切）→ 半影外緣 */
  function boundLines(c, g, a, aPen) {
    const y = (sy, by) => lineY(SX, sy, OX, by, SCX);
    const S1 = CY - g.a, S2 = CY + g.a, B1 = CY - g.b, B2 = CY + g.b;
    ray(c, SX, S2, SCX, y(S2, B1), C_PEN, a * (aPen == null ? 1 : aPen), 2.5, 1e9);
    ray(c, SX, S1, SCX, y(S1, B2), C_PEN, a * (aPen == null ? 1 : aPen), 2.5, 1e9);
    ray(c, SX, S1, SCX, y(S1, B1), C_UMB, a, 2.5, 1e9);
    ray(c, SX, S2, SCX, y(S2, B2), C_UMB, a, 2.5, 1e9);
  }

  /* 屏幕右側分區標籤（第 2、3 步） */
  function zoneLabels(c, g, a, withSub) {
    const hu = umbraHalf(g, SCX), hp = penHalf(g, SCX);
    const sub = (str, y) => T(c, a * (withSub == null ? 1 : withSub), str, COLX, y, C_DIM, 22, 'left');
    brace(c, BRX, SY0, CY - hp, C_LIT, a);
    brace(c, BRX, CY + hp, SY1, C_LIT, a);
    T(c, a, L('全亮', 'Fully lit'), COLX, (SY0 + CY - hp) / 2, C_LIT, 24, 'left');
    T(c, a, L('全亮', 'Fully lit'), COLX, (CY + hp + SY1) / 2, C_LIT, 24, 'left');
    if (hp - hu > 4) {
      const ym = CY - (hu + hp) / 2;
      brace(c, BRX, CY - hp, CY - hu, C_PEN, a); brace(c, BRX, CY + hu, CY + hp, C_PEN, a);
      T(c, a, L('半影', 'Penumbra'), COLX, ym - 14, C_PEN, 26, 'left');
      sub(L('部分光被擋', 'Partly blocked'), ym + 16);
      T(c, a, L('半影', 'Penumbra'), COLX, CY + (hu + hp) / 2, C_PEN, 26, 'left');
    }
    brace(c, BRX, CY - hu, CY + hu, C_UMB, a);
    T(c, a, L('本影', 'Umbra'), COLX, CY - 14, C_UMB, 26, 'left');
    sub(L('完全沒光', 'No light'), CY + 16);
  }

  /* ═══════════ 第 1 步：光走直線 ═══════════ */
  function step1(c, s) {
    const u = s.u, g = G1(0);
    const D = (u - 0.6) * 300;                       /* 光線前緣離光源多遠（px） */
    airGlow(c, SX, SCX, fin(s, 1, 0.6, 1.4));
    field(c, g, fin(s, 1, 3.4, 0.8));
    RAYS.forEach(off => {
      const e = rayEnd(off), len = Math.hypot(e.x - SX, e.y - CY), f = clamp01(D / len);
      if (f > 0) ray(c, SX, CY, SX + (e.x - SX) * f, CY + (e.y - CY) * f, C_RAY, 0.9, 2.5, len * 0.55);
      if (e.hit && f >= 1) {                         /* 打到擋板：閃一下 */
        const fl = clamp01((D - len) / 60);
        W5.glow(c, e.x, e.y, 16, C_PEN, 0.8 * (1 - 0.6 * fl));
      }
    });
    plate(c, OX, B);
    screen(c, g, SCX, seg(D, 540, 700));
    source(c, 0, SX);
    names(c, fin(s, 1, 0.2, 0.5), [[L('光源', 'Source'), SX], [L('擋板', 'Obstacle'), OX], [L('屏幕', 'Screen'), SCX + SCW / 2]]);
    const aS = fin(s, 1, 4.4, 0.5), hS = B * KS;
    brace(c, BRX, CY - hS, CY + hS, COL.white, aS);
    T(c, aS, L('影子', 'Shadow'), COLX, CY - 14, COL.white, 26, 'left');
    T(c, aS, L('光照不到', 'No light'), COLX, CY + 16, C_DIM, 22, 'left');
    top(c, fin(s, 1, 0.2, 0.5), '光從光源出發，沿直線前進', 'Light leaves the source in straight lines');
    rich(c, fin(s, 1, 5.6, 0.6), [[L('光被擋住，後面照不到的地方就是影子', 'Blocked light leaves a dark area behind: the shadow'), COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 2 步：點光源 → 只有本影 ═══════════ */
  function step2(c, s) {
    const u = s.u, g = G1(0), hS = B * KS;
    airGlow(c, SX, SCX, 1);
    field(c, g, 1);
    RAYS.forEach(off => { const e = rayEnd(off); ray(c, SX, CY, e.x, e.y, C_RAY, 0.28, 2, 1e9); });
    /* 剛好擦過擋板上下緣的兩條光線 */
    const f = ease(seg(u, 0.6, 1.8));
    [-1, 1].forEach(sg => {
      const yE = CY + sg * hS;
      ray(c, SX, CY, lerp(SX, SCX, f), lerp(CY, yE, f), C_RAY, fin(s, 2, 0.6, 0.3), 3.5, 150);
    });
    plate(c, OX, B);
    screen(c, g, SCX, 1);
    source(c, 0, SX);
    names(c, 1, [[L('點光源', 'Point source'), SX], [L('擋板', 'Obstacle'), OX], [L('屏幕', 'Screen'), SCX + SCW / 2]]);
    zoneLabels(c, g, fin(s, 2, 2.2, 0.5), fin(s, 2, 2.8, 0.5));
    P(c, fin(s, 2, 3.6, 0.5), L('邊緣清楚', 'Sharp edge'), COLX + 80, CY - hS, COL.white, 22);
    top(c, 0.3 + 0.7 * s.k, '點光源：所有的光都從一個點射出', 'Point source: all light comes from one point');
    rich(c, fin(s, 2, 5.0, 0.6), [[L('點光源的影子只有', 'A point source casts only an '), COL.white], [L('本影', 'umbra'), C_UMB], [L('，邊緣清楚', ', with a sharp edge'), COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 3 步：光源變大 → 半影 ═══════════ */
  function step3(c, s) {
    const u = s.u, a = A_BIG * ease(seg(u, 0.8, 3.2)), g = G1(a);
    airGlow(c, SX, SCX, 1);
    field(c, g, 1);
    boundLines(c, g, fin(s, 3, 0.8, 0.5));
    plate(c, OX, B);
    screen(c, g, SCX, 1);
    source(c, a, SX);
    const xf = fin(s, 3, 0.9, 0.6);
    names(c, 1, [[L('點光源', 'Point source'), SX, C_DIM, 1 - xf], [L('擴展光源', 'Extended source'), SX, C_DIM, xf],
      [L('擋板', 'Obstacle'), OX], [L('屏幕', 'Screen'), SCX + SCW / 2]]);
    zoneLabels(c, g, fin(s, 3, 3.6, 0.5), fin(s, 3, 4.6, 0.5));
    top(c, 0.3 + 0.7 * s.k, '把光源換成一大片發光面', 'Now make the light source large');
    rich(c, fin(s, 3, 6.4, 0.6), isEn()
      ? [['A ', COL.white], ['penumbra', C_PEN], [' surrounds the ', COL.white], ['umbra', C_UMB], [': the edge blurs', COL.white]]
      : [['本影', C_UMB], ['外圍多了', COL.white], ['半影', C_PEN], ['，影子邊緣變模糊', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 4 步：擋板離光源遠近 ═══════════ */
  const HOLD = [[0.4, 3.6], [4.8, 7.6], [8.8, 99]];       /* 最後一個停點留到步驟結束 */          /* 三個停點的時間窗 */
  const DCM = [15, 20, 30];
  function dist4(u) {
    if (u < 3.6) return 15;
    if (u < 4.8) return lerp(15, 20, ease(seg(u, 3.6, 4.8)));
    if (u < 7.6) return 20;
    if (u < 8.8) return lerp(20, 30, ease(seg(u, 7.6, 8.8)));
    return 30;
  }
  function step4(c, s) {
    const u = s.u, D = dist4(u), ox = X4(D);
    const g = { SX: S4.SX, OX: ox, SCX: S4.SCX, CY, a: 0, b: S4.B };
    const hS = S4.B * S4.LCM / D;                               /* 影子半高（px） */
    airGlow(c, S4.SX, S4.SCX, 1);
    field(c, g, 1);
    [-1, 1].forEach(sg => ray(c, S4.SX, CY, S4.SCX, CY + sg * hS, C_RAY, 1, 3, 110));
    plate(c, ox, S4.B);
    screen(c, g, S4.SCX, 1);
    source(c, 0, S4.SX);
    names(c, 1, [[L('點光源', 'Point source'), S4.SX], [L('擋板', 'Obstacle'), ox], [L('屏幕', 'Screen'), S4.SCX + SCW / 2]]);
    /* 距離 */
    dimArrow(c, S4.SX, S4.SCX, 100, C_DIM, 1);
    P(c, 1, '60 cm', (S4.SX + S4.SCX) / 2, 100, COL.white, 22, 'center', true);
    dimArrow(c, S4.SX, ox, 438, C_DIM, 1);
    P(c, 1, Math.round(D) + ' cm', (S4.SX + ox) / 2, 438, COL.white, 22, 'center', true);
    T(c, 1, '8 cm', ox + 14, CY, COL.white, 22, 'left', true);
    /* 影子大小 */
    const bx = S4.SCX + SCW + 10;
    brace(c, bx, CY - hS, CY + hS, C_UMB, 1);
    T(c, 1, L('影子', 'Shadow'), bx + 14, CY - 16, C_UMB, 24, 'left');
    T(c, 1, Math.round(8 * S4.LCM / D) + ' cm', bx + 14, CY + 16, C_UMB, 22, 'left', true);
    /* 停點：倍數字卡＋右下角紀錄 */
    HOLD.forEach((h, i) => {
      const k = S4.LCM / DCM[i], aW = win(u, h[0], h[1], 0.4);
      rich(c, aW, [['60 ÷ ' + DCM[i] + ' = ' + k, COL.yellow], [L('，影子是擋板的 ', ': the shadow is '), COL.white], [L(k + ' 倍', k + ' × the obstacle'), C_UMB]], 480, BOT_Y, COL.yellow, 24, false);
      const aR = fin(s, 4, h[0] + 1.0, 0.5), cur = u < h[1] ? 1 : 0;
      T(c, aR, DCM[i] + ' cm → ' + L(k + ' 倍', k + '×'), bx + 14, 360 + i * 32, cur ? COL.yellow : C_DIM, 22, 'left', true);
    });
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 4, 9.6, 0.4)), '擋板往屏幕移，影子會怎樣變？', 'Move the obstacle toward the screen: what happens?');
    top(c, fin(s, 4, 10.0, 0.5), '擋板離光源越近，影子越大', 'The closer the obstacle is to the light, the bigger the shadow');
  }

  /* ═══════════ 第 5 步：眼睛看影子 ═══════════ */
  const EX = SCX - 20;                                           /* 眼睛 x（貼在屏幕前） */
  const EYES = [
    { y: CY - 150, row: 124, col: C_LIT, zh: ['全亮區', '全看見'], en: ['Lit area', 'All visible'] },
    { y: CY - 77, row: 262, col: C_PEN, zh: ['半影', '擋住一部分'], en: ['Penumbra', 'Part hidden'] },
    { y: CY, row: 400, col: C_UMB, zh: ['本影', '全被擋住'], en: ['Umbra', 'All hidden'] }
  ];
  const BOX = { x0: 722, x1: 956, h: 92, vw: 80 };
  /* 從眼睛的位置看回光源（光源平面上）：亮的光源圓＋被擋板蓋住的那一塊 */
  function view(c, e, a, g) {
    const cx = BOX.x0 + 8 + BOX.vw / 2, cy = e.row, sc = 0.34;
    const k = (EX - g.SX) / (g.OX - g.SX), m = k - 1;
    const oy = cy + (-(e.y - CY) / m) * sc, R = g.b * k / m * sc;
    M3.withA(c, a, () => {
      c.save();
      W5.rr(c, cx - BOX.vw / 2, cy - BOX.vw / 2, BOX.vw, BOX.vw, 10); c.fillStyle = '#0b1a15'; c.fill(); c.clip();
      W5.glow(c, cx, cy, g.a * sc * 2.0, C_LIT, 0.5);
      c.beginPath(); c.arc(cx, cy, g.a * sc, 0, TAU); c.fillStyle = '#fff2b8'; c.fill();
      c.beginPath(); c.arc(cx, oy, R, 0, TAU); c.fillStyle = '#5d7068'; c.fill();
      c.lineWidth = 2; c.strokeStyle = '#c9d6d0'; c.stroke();
      c.restore();
      W5.rr(c, cx - BOX.vw / 2, cy - BOX.vw / 2, BOX.vw, BOX.vw, 10); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.5)'; c.stroke();
    });
  }
  function sight(c, e, a, g) {
    if (a <= 0.02) return;
    [CY - g.a, CY + g.a].forEach(sy => {
      const yo = lineY(EX - 12, e.y, SX, sy, OX), hit = Math.abs(yo - CY) <= g.b;
      if (!hit) ray(c, SX, sy, EX - 14, e.y, C_RAY, a, 2.5, 1e9);
      else {
        M3.withA(c, a, () => {
          c.save(); c.setLineDash([3, 7]); c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(EX - 14, e.y); c.lineTo(SX, sy); c.stroke(); c.restore();
          c.save(); c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = C_PEN; c.beginPath();
          c.moveTo(OX - 16, yo - 7); c.lineTo(OX - 2, yo + 7); c.moveTo(OX - 2, yo - 7); c.lineTo(OX - 16, yo + 7); c.stroke(); c.restore();
        });
      }
    });
  }
  function step5(c, s) {
    const u = s.u, g = G1(A_BIG);
    airGlow(c, SX, SCX, 1);
    field(c, g, 1);
    boundLines(c, g, 0.4);
    plate(c, OX, B);
    screen(c, g, SCX, 1);
    source(c, A_BIG, SX);
    names(c, 1, [[L('擴展光源', 'Extended source'), SX], [L('擋板', 'Obstacle'), OX], [L('屏幕', 'Screen'), SCX + SCW / 2]]);
    EYES.forEach((e, i) => {
      const t0 = 0.6 + i * 2.5, aE = fin(s, 5, t0, 0.5);
      const aL = aE * (i === 2 ? 1 - 0.5 * fin(s, 5, 8.6, 0.5) : 1 - fin(s, 5, t0 + 2.5, 0.4));
      sight(c, e, aL, g);
      if (aE <= 0.02) return;
      M3.withA(c, aE, () => {                                    /* 連接線＋說明框 */
        c.save(); c.setLineDash([4, 6]); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(EX + 18, e.y); c.lineTo(BOX.x0, e.row); c.stroke(); c.restore();
        W5.rr(c, BOX.x0, e.row - BOX.h / 2, BOX.x1 - BOX.x0, BOX.h, 12);
        c.fillStyle = 'rgba(11,26,21,0.92)'; c.fill(); c.lineWidth = 2; c.strokeStyle = e.col; c.stroke();
      });
      view(c, e, aE, g);
      const tx = BOX.x0 + 8 + BOX.vw + 12;
      T(c, aE, L(e.zh[0], e.en[0]), tx, e.row - 16, e.col, 24, 'left');
      T(c, aE, L(e.zh[1], e.en[1]), tx, e.row + 16, COL.white, 22, 'left');
      eye(c, EX, e.y, aE);
    });
    top(c, 0.3 + 0.7 * s.k, '站在屏幕上，回頭看光源', 'Stand on the screen and look back at the light');
    rich(c, fin(s, 5, 8.6, 0.6), [[L('本影', 'Umbra'), C_UMB], [L('：光源全被擋住　', ': source fully hidden    '), COL.white],
      [L('半影', 'Penumbra'), C_PEN], [L('：只擋住一部分', ': partly hidden'), COL.white]], 480, BOT_Y, COL.yellow);
  }

  W5.register('ob1_shadow', {
    canvas: 'cvs-ob1_shadow',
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
