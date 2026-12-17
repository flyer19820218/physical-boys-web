/* ==================================================================
   optics_basic_4_rgb_1217_v1.js ｜ 光學四 分頁 2「三種色光，加起來變出所有顏色」（色光三原色、加法混色）
   5 步：1 三種光點　2 調亮度　3 兩色相加　4 三色全亮　5 調出橘色
   依賴：W5 → M3 → OB4（optics_basic_4_common，含 2026-12-17 追加的 addMix／rgbCss／matchPct）→ 本檔
   註冊：W5.register('ob4_rgb', { canvas:'cvs-ob4_rgb', ... })；步驟鈕 btn-ob4_rgb-1～5
   ------------------------------------------------------------------
   顏色全部由同一個模型算出來（不手塗）：一種色光＝[R,G,B]，各 0～255；
     加法混色 OB4.addMix＝各通道相加、超過 255 停在 255；畫在畫布上的顏色＝OB4.rgbCss(結果)（全不亮畫成黑板深色 #0b1a15，不用純黑）。
     第 3、4 步的聚光燈用純原色 OB4.PRIM 畫、globalCompositeOperation＝'lighter'（畫布像素真的相加）；重疊區的名字與數字由 OB4.addMix 算。
     第 1 步手機畫面是 32×56 格的「夕陽」像素圖（sunsetPx 決定每格的 [R,G,B]）；放大後每格的三條子像素亮度＝該格的三個通道。
     第 5 步：橘 (255,120,0)、粉紅 (255,150,200)、紫 (150,0,255)＝動手做的目標色 OB4.RGB_TARGETS；匹配度用 OB4.matchPct（舊版 optics_5 的規則）。
   文字標示色：紅 R、綠 G、藍 B 用 OB4.LAMP（粉筆色）；光本身用純原色。不畫人、不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OB4 || !OB4.addMix) return;
  const COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin, withA = M3.withA;
  const top = OB4.top, rich = OB4.rich, isEn = OB4.isEn, C = OB4.C;
  const PR = OB4.PRIM, MIX = OB4.addMix, css = OB4.rgbCss, txt = OB4.rgbText, LAMP = OB4.LAMP;
  const STEPS = [14, 15, 16, 14, 18];
  const seg = (u, a, b) => ease(clamp01((u - a) / (b - a)));
  const CH = [
    { k: 'R', zh: '紅', en: 'Red', prim: PR.R, lab: LAMP.R },
    { k: 'G', zh: '綠', en: 'Green', prim: PR.G, lab: LAMP.G },
    { k: 'B', zh: '藍', en: 'Blue', prim: PR.B, lab: LAMP.B }
  ];
  const hex = c => '#' + c.map(v => OB4.clip255(v).toString(16).padStart(2, '0')).join('');
  const lerpRGB = (a, b, t) => a.map((v, k) => OB4.clip255(lerp(v, b[k], t)));
  /* 固定寬度裡的字：量過再寫（最小 22px），縮過的記進 OB4._fitLog */
  function fitT(c, a, str, x, y, col, maxW, base, align, mono) {
    base = base || 22; const s = OB4.fit(str, maxW, base, 22, mono); if (s !== base) OB4._fitLog[str] = s;
    return T(c, a, str, x, y, col, s, align, mono);
  }

  /* ── 一個像素：三條直立子像素，亮度＝該通道；o.solid（0..1）＝蓋上整格混合色（遠看的樣子） ── */
  function pixel(c, x, y, w, h, rgb, o) {
    o = o || {};
    const gap = o.gap != null ? o.gap : Math.max(1.5, w * 0.06), sw = (w - gap * 4) / 3, rad = o.r != null ? o.r : Math.min(10, w * 0.12);
    const ls = OB4.lights(rgb[0], rgb[1], rgb[2]);
    c.save();
    c.fillStyle = C.deep; W5.rr(c, x, y, w, h, rad); c.fill();
    for (let k = 0; k < 3; k++) {
      const sx = x + gap + k * (sw + gap), v = rgb[k] / 255;
      c.fillStyle = css(ls[k]); W5.rr(c, sx, y + gap, sw, h - 2 * gap, Math.min(8, sw * 0.3)); c.fill();
      if (o.outline) { c.lineWidth = 2; c.strokeStyle = W5.rgba(CH[k].lab, 0.5); c.stroke(); }
    }
    if (o.glow) {
      c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) { const v = rgb[k] / 255; if (v > 0.02) W5.glow(c, x + gap + k * (sw + gap) + sw / 2, y + h / 2, Math.max(sw, h * 0.45) * 0.95, hex(CH[k].prim), 0.32 * v * o.glow); }
      c.globalCompositeOperation = 'source-over';
    }
    if (o.solid > 0.01) { c.globalAlpha *= o.solid; c.fillStyle = css(rgb); W5.rr(c, x, y, w, h, rad); c.fill(); }
    c.restore();
    return { sw, gap, cx: k => x + gap + k * (sw + gap) + sw / 2 };
  }
  /* 色塊（混合後看到的顏色） */
  function swatch(c, a, x, y, w, h, rgb, edge) {
    withA(c, a, () => {
      c.save(); if (OB4.luma(rgb) > 30) W5.glow(c, x + w / 2, y + h / 2, Math.max(w, h) * 0.85, hex(rgb), 0.22);
      c.fillStyle = css(rgb); W5.rr(c, x, y, w, h, 14); c.fill();
      c.lineWidth = 3; c.strokeStyle = edge || 'rgba(246,243,234,0.55)'; c.stroke(); c.restore();
    });
  }
  /* 亮度條：vals＝[r,g,b]；x0..x1 條長、ys 三列的 y；o.strip＝條下畫 0→255 漸層 */
  function bars(c, a, vals, x0, x1, ys, o) {
    o = o || {};
    withA(c, a, () => {
      CH.forEach((ch, k) => {
        const y = ys[k], v = OB4.clip255(vals[k]), w = (x1 - x0) * v / 255, on = o.only == null || o.only === k;
        c.save(); c.globalAlpha *= on ? 1 : 0.55;
        c.fillStyle = 'rgba(11,26,21,0.85)'; W5.rr(c, x0, y - 16, x1 - x0, 32, 10); c.fill();
        c.lineWidth = 2; c.strokeStyle = W5.rgba(ch.lab, 0.6); c.stroke();
        if (w > 1) { c.fillStyle = css(ch.prim); W5.rr(c, x0, y - 16, Math.max(w, 8), 32, 10); c.fill(); }
        if (o.strip) {
          const g = c.createLinearGradient(x0, 0, x1, 0);
          for (let i = 0; i <= 4; i++) g.addColorStop(i / 4, css(OB4.scaleRGB(ch.prim, i / 4)));
          c.fillStyle = g; c.fillRect(x0, y + 22, x1 - x0, 8);
        }
        c.restore();
        T(c, on ? 1 : 0.6, L(ch.zh + ' ' + ch.k, ch.en + ' ' + ch.k), x0 - 14, y, ch.lab, 22, 'right');
        T(c, on ? 1 : 0.6, String(v), x1 + 16, y, ch.lab, 24, 'left', true);
      });
    });
  }

  /* ═══════════ 第 1 步：三種光點 ═══════════ */
  const NX = 32, NY = 56, CELL = 6;
  const PH = { x: 80, y: 92, w: 220, h: 376, sx: 94, sy: 116 };          /* 手機外殼、螢幕左上角 */
  const lerp3 = (a, b, t) => a.map((v, k) => Math.round(lerp(v, b[k], clamp01(t))));
  /* 夕陽像素圖：第 i 欄、第 j 列 → [R,G,B]（確定性，不用亂數） */
  function sunsetPx(i, j) {
    const v = (j + 0.5) / NY, HOR = 0.62, sx = i + 0.5 - NX / 2, sy = j + 0.5 - NY * 0.5;
    if (v < HOR) {
      const t = v / HOR, d = Math.hypot(sx, sy);
      let col = t < 0.5 ? lerp3([46, 38, 120], [200, 80, 120], t / 0.5) : lerp3([200, 80, 120], [255, 150, 60], (t - 0.5) / 0.5);
      if (d < 6.5) col = [255, 225, 110];
      else if (d < 9.5) col = lerp3([255, 190, 90], col, (d - 6.5) / 3);
      return col;
    }
    const t = (v - HOR) / (1 - HOR), w = 5.5 * (1 - t * 0.6);
    let col = lerp3([40, 70, 130], [18, 38, 84], t);
    if (Math.abs(sx) < w && j % 2 === 0) col = lerp3([255, 170, 80], col, Math.abs(sx) / w * 0.6);
    return col;
  }
  let scrCv = null;
  function screenImg() {
    if (scrCv) return scrCv;
    scrCv = document.createElement('canvas'); scrCv.width = NX * CELL; scrCv.height = NY * CELL;
    const g = scrCv.getContext('2d');
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { g.fillStyle = css(sunsetPx(i, j)); g.fillRect(i * CELL, j * CELL, CELL, CELL); }
    return scrCv;
  }
  const BLK = { i0: 18, j0: 30, n: 6 }, PICK = { di: 0, dj: 0 };       /* 放大的 6×6 區塊（太陽右下緣＋海平面）；挑出太陽裡的一格 */
  const SMALL = { x: PH.sx + BLK.i0 * CELL, y: PH.sy + BLK.j0 * CELL, w: BLK.n * CELL };
  const ZB = { x: 494, y: 104, w: 312 };
  const BIG = { x: 440, y: 96, w: 420, h: 260 };
  const LENS = { x: SMALL.x + SMALL.w / 2, y: SMALL.y + SMALL.w / 2, r: 32 };
  const PICK_RGB = sunsetPx(BLK.i0 + PICK.di, BLK.j0 + PICK.dj);
  function phone(c, a) {
    withA(c, a, () => {
      c.save();
      c.fillStyle = '#26302c'; W5.rr(c, PH.x, PH.y, PH.w, PH.h, 30); c.fill();
      c.lineWidth = 3; c.strokeStyle = '#8aa59b'; c.stroke();
      c.imageSmoothingEnabled = false; c.drawImage(screenImg(), PH.sx, PH.sy);
      c.fillStyle = '#26302c'; W5.rr(c, PH.x + PH.w / 2 - 30, PH.y + 8, 60, 10, 5); c.fill();
      c.restore();
    });
  }
  function magnifier(c, a, x, y) {
    withA(c, a, () => {
      c.save(); c.beginPath(); c.arc(x, y, LENS.r, 0, TAU); c.clip();
      c.imageSmoothingEnabled = false;
      c.translate(x, y); c.scale(2, 2); c.translate(-x, -y); c.drawImage(screenImg(), PH.sx, PH.sy);
      c.restore();
      c.save(); c.lineCap = 'round';
      c.strokeStyle = '#6f877e'; c.lineWidth = 12; c.beginPath(); c.moveTo(x + LENS.r * 0.72, y + LENS.r * 0.72); c.lineTo(x + LENS.r * 2.1, y + LENS.r * 2.1); c.stroke();
      c.strokeStyle = '#d9e2dd'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, LENS.r, 0, TAU); c.stroke();
      c.restore();
    });
  }
  function step1(c, s) {
    const u = s.u;
    phone(c, fin(s, 1, 0, 0.7));
    const gM = seg(u, 1.0, 2.6), mx = lerp(360, LENS.x, gM), my = lerp(160, LENS.y, gM);
    const gZ = seg(u, 2.8, 4.6), gSplit = seg(u, 5.0, 6.6), gB = seg(u, 7.4, 9.2), aBlk = 1 - seg(u, 7.6, 8.6);
    magnifier(c, fin(s, 1, 0.8, 0.5), mx, my);
    /* 放大的區塊（從放大鏡裡長出來） */
    const R = { x: lerp(SMALL.x, ZB.x, gZ), y: lerp(SMALL.y, ZB.y, gZ), w: lerp(SMALL.w, ZB.w, gZ) };
    const aZ = fin(s, 1, 2.8, 0.4);
    if (aZ > 0.02 && aBlk > 0.02) {
      withA(c, aZ * aBlk * 0.6, () => {
        c.save(); c.strokeStyle = C.dim; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath();
        c.moveTo(mx, my - LENS.r); c.lineTo(R.x, R.y); c.moveTo(mx, my + LENS.r); c.lineTo(R.x, R.y + R.w); c.stroke(); c.restore();
      });
    }
    const cs = R.w / BLK.n;
    withA(c, aZ, () => {
      for (let dj = 0; dj < BLK.n; dj++) for (let di = 0; di < BLK.n; di++) {
        const isPick = di === PICK.di && dj === PICK.dj, a = isPick ? 1 : aBlk; if (a <= 0.02) continue;
        if (isPick && gB > 0) continue;
        withA(c, a, () => pixel(c, R.x + di * cs, R.y + dj * cs, cs - 1, cs - 1, sunsetPx(BLK.i0 + di, BLK.j0 + dj), { solid: 1 - gSplit, r: 2, gap: Math.max(1, cs * 0.07) }));
      }
      if (gSplit > 0.5 && gB <= 0) {                                    /* 標出要再放大的那一格 */
        withA(c, fin(s, 1, 6.8, 0.4) * aBlk + (gB > 0 ? 0 : 0), () => { c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 4; c.strokeRect(R.x + PICK.di * cs - 3, R.y + PICK.dj * cs - 3, cs + 5, cs + 5); c.restore(); });
      }
    });
    /* 區塊說明 */
    const capA = fin(s, 1, 4.6, 0.4) * (1 - fin(s, 1, 5.0, 0.4)), capB = fin(s, 1, 5.6, 0.5) * aBlk;
    fitT(c, capA, L('遠看：每一格（像素）是一個顏色', 'From afar: each square (pixel) is one color'), 650, 446, COL.white, 440);
    fitT(c, capB, L('再放大：每一格裡有紅、綠、藍三條', 'Closer: each pixel has red, green and blue strips'), 650, 446, COL.white, 440);
    /* 挑出的一格長成大像素 */
    if (gB > 0) {
      const x = lerp(ZB.x + PICK.di * cs, BIG.x, gB), y = lerp(ZB.y + PICK.dj * cs, BIG.y, gB), w = lerp(cs - 1, BIG.w, gB), h = lerp(cs - 1, BIG.h, gB);
      const pulse = 0.75 + 0.25 * Math.sin(Math.max(0, u - 9.2) * 2.4);
      const px = pixel(c, x, y, w, h, PICK_RGB, { gap: lerp(Math.max(1, cs * 0.07), 14, gB), outline: gB > 0.9, glow: seg(u, 8.8, 9.6) * pulse, r: lerp(2, 14, gB) });
      CH.forEach((ch, k) => {
        const a = fin(s, 1, 9.6 + k * 0.5, 0.5), cx = px.cx(k);
        T(c, a, L(ch.zh, ch.en), cx, BIG.y + BIG.h + 28, ch.lab, 26);
        T(c, a, L('子像素', 'subpixel'), cx, BIG.y + BIG.h + 58, COL.dim, 22);
      });
      P(c, fin(s, 1, 11.2, 0.5), L('會自己發光', 'They give off light'), BIG.x + BIG.w / 2, 456, COL.yellow, 24);
    }
    top(c, 0.3 + 0.7 * s.k, '用放大鏡看手機螢幕', 'A phone screen under a magnifier');
    rich(c, fin(s, 1, 12.0, 0.6), isEn()
      ? [['One pixel = ', COL.white], ['red, green and blue', COL.yellow], [' subpixels', COL.white]]
      : [['一個像素＝', COL.white], ['紅、綠、藍', COL.yellow], ['三個子像素', COL.white]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 2 步：調亮度 ═══════════ */
  const B2 = { px: 60, py: 120, pw: 240, ph: 270, x0: 440, x1: 690, ys: [180, 262, 344], sw: { x: 790, y: 150, w: 130, h: 170 } };
  /* 第 2 步每一刻的 [r,g,b]：紅亮起→熄；綠亮起→熄；藍亮起 */
  function vals2(u) {
    const up = (a, b) => 255 * seg(u, a, b), dn = (a, b) => 255 * (1 - seg(u, a, b));
    const r = u < 4.2 ? up(0.8, 3.6) : dn(4.2, 4.8), g = u < 8.4 ? up(5.0, 7.8) : dn(8.4, 9.0), b = up(9.2, 12.0);
    return [r, g, b].map(OB4.clip255);
  }
  function step2(c, s) {
    const u = s.u, v = vals2(u), mix = MIX.apply(null, OB4.lights(v[0], v[1], v[2]));
    const only = u < 4.8 ? 0 : u < 9.0 ? 1 : 2;
    withA(c, fin(s, 2, 0, 0.6), () => pixel(c, B2.px, B2.py, B2.pw, B2.ph, v, { gap: 10, outline: true, glow: 1 }));
    T(c, fin(s, 2, 0.3, 0.5), L('一個像素', 'One pixel'), B2.px + B2.pw / 2, B2.py + B2.ph + 30, COL.dim, 22);
    T(c, fin(s, 2, 0.3, 0.5), L('亮度', 'Brightness'), (B2.x0 + B2.x1) / 2, 116, COL.white, 24);
    T(c, fin(s, 2, 0.3, 0.5), '0', B2.x0, 146, COL.dim, 22, 'center', true);
    T(c, fin(s, 2, 0.3, 0.5), '255', B2.x1, 146, COL.dim, 22, 'center', true);
    bars(c, fin(s, 2, 0.2, 0.6), v, B2.x0, B2.x1, B2.ys, { strip: true, only });
    const S = B2.sw;
    swatch(c, fin(s, 2, 0.4, 0.6), S.x, S.y, S.w, S.h, mix);
    T(c, fin(s, 2, 0.4, 0.6), L('看到的顏色', 'Color seen'), S.x + S.w / 2, S.y + S.h + 28, COL.white, 22);
    T(c, fin(s, 2, 0.4, 0.6), txt(mix), S.x + S.w / 2, S.y + S.h + 60, COL.dim, 22, 'center', true);
    P(c, fin(s, 2, 1.0, 0.5), L('0＝不亮　255＝最亮', '0 = off   255 = brightest'), (B2.x0 + B2.x1) / 2 + 40, 430, COL.yellow, 22);
    top(c, 0.3 + 0.7 * s.k, '每個子像素都能調亮度', 'Each subpixel can be dimmed or brightened');
    rich(c, fin(s, 2, 12.6, 0.6), isEn()
      ? [['Each subpixel has ', COL.white], ['256 levels: 0～255', COL.yellow]]
      : [['每個子像素的亮度分成 ', COL.white], ['0～255', COL.yellow], [' 共 256 級', COL.white]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 3、4 步：牆上的三盞色光 ═══════════ */
  const WALL = { x: 30, y: 88, w: 530, h: 384 };
  const VO = { x: 295, y: 284 }, VR = 105, VD = 64;
  const SPOT = CH.map((ch, k) => { const ang = -Math.PI / 2 + k * TAU / 3; return { x: VO.x + Math.cos(ang) * VD, y: VO.y + Math.sin(ang) * VD, ang }; });
  /* 第 k 盞光的亮度 0..1 */
  function spot(c, k, a) {
    if (a <= 0.004) return;
    const p = SPOT[k], col = CH[k].prim;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a;
    const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, VR + 14);
    g.addColorStop(0, hex(col)); g.addColorStop(VR / (VR + 14) - 0.02, hex(col)); g.addColorStop(1, W5.rgba(hex(col), 0));
    c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, VR + 14, 0, TAU); c.fill();
    c.restore();
  }
  function wall(c, a) {
    withA(c, a, () => { c.save(); c.fillStyle = C.deep; W5.rr(c, WALL.x, WALL.y, WALL.w, WALL.h, 16); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.3)'; c.stroke(); c.restore(); });
  }
  /* 牆上的燈：ks＝每盞的亮度（0..1）；畫完後由 OB4.addMix 算各區的顏色 */
  function lights(c, ks) {
    c.save(); W5.rr(c, WALL.x, WALL.y, WALL.w, WALL.h, 16); c.clip();
    ks.forEach((a, k) => spot(c, k, a)); c.restore();
  }
  const outDir = (x, y) => { const d = Math.hypot(x - VO.x, y - VO.y) || 1; return { x: (x - VO.x) / d, y: (y - VO.y) / d }; };
  /* 兩盞燈 i、j 重疊區的標籤位置（只有兩盞重疊的那一塊） */
  function pairPt(i, j) { const m = { x: (SPOT[i].x + SPOT[j].x) / 2, y: (SPOT[i].y + SPOT[j].y) / 2 }, d = outDir(m.x, m.y); return { x: VO.x + d.x * 80, y: VO.y + d.y * 80 }; }
  function singlePt(k) { const d = outDir(SPOT[k].x, SPOT[k].y); return { x: VO.x + d.x * 128, y: VO.y + d.y * 128 }; }
  const PAIRS = [[0, 1], [0, 2], [1, 2]];
  const mixOf = ks => MIX.apply(null, ks.map((on, k) => (on ? CH[k].prim : null)));
  const nameOf = rgb => { const m = OB4.mixName(rgb); return m ? L(m.zh, m.en) : ''; };
  /* 右邊的一列：色塊＋「紅＋綠＝黃」＋數字 */
  function listRow(c, a, y, ks) {
    const rgb = mixOf(ks), names = ks.map((on, k) => (on ? L(CH[k].zh, CH[k].en) : null)).filter(Boolean);
    withA(c, a, () => {
      c.save(); c.fillStyle = css(rgb); W5.rr(c, 596, y - 20, 44, 44, 8); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.5)'; c.stroke(); c.restore();
      fitT(c, 1, names.join(isEn() ? ' + ' : '＋') + (isEn() ? ' = ' : '＝') + nameOf(rgb), 656, y - 6, COL.white, 290, 24, 'left');
      T(c, 1, txt(rgb), 656, y + 26, COL.dim, 22, 'left', true);
    });
  }
  /* 區域名稱：亮的顏色上用深色字，暗的（紅、藍）上用白字（luma 由同一個 addMix 結果算） */
  const regionLab = (c, a, str, p, rgb) => {
    if (OB4.luma(rgb) < 110) return T(c, a, str, p.x, p.y, COL.white, 24);
    if (a <= 0.02) return 0;
    c.save(); c.globalAlpha *= a; c.font = W5.font(24); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = C.deep; c.fillText(str, p.x, p.y); c.restore();
    const w = W5.tw(c, str, 24); if (W5.debug) W5.boxes.push({ str, x0: p.x - w / 2, y0: p.y - 14, x1: p.x + w / 2, y1: p.y + 14, size: 24 }); return w;
  };

  function step3(c, s) {
    const u = s.u;
    wall(c, fin(s, 3, 0, 0.6));
    /* 三組：紅綠 0.8～5.6、紅藍 5.8～10.6、綠藍 10.8～ */
    const W = [[0.8, 5.0], [5.8, 10.0], [10.8, 99]];
    const ks = [0, 0, 0];
    PAIRS.forEach((pr, n) => {
      const t0 = W[n][0], t1 = W[n][1];
      const kA = seg(u, t0, t0 + 0.8) * (1 - seg(u, t1, t1 + 0.6)), kB = seg(u, t0 + 0.8, t0 + 1.6) * (1 - seg(u, t1, t1 + 0.6));
      ks[pr[0]] = Math.max(ks[pr[0]], kA); ks[pr[1]] = Math.max(ks[pr[1]], kB);
    });
    lights(c, ks);
    PAIRS.forEach((pr, n) => {
      const t0 = W[n][0], t1 = W[n][1], on = [0, 1, 2].map(k => pr.indexOf(k) >= 0);
      const aL = fin(s, 3, t0 + 1.8, 0.4) * (1 - fin(s, 3, t1, 0.3));
      regionLab(c, aL, nameOf(mixOf(on)), pairPt(pr[0], pr[1]), mixOf(on));
      pr.forEach((k, m) => regionLab(c, fin(s, 3, t0 + 0.6 + m * 0.8, 0.4) * (1 - fin(s, 3, t1, 0.3)), L(CH[k].zh, CH[k].en), singlePt(k), CH[k].prim));
      listRow(c, fin(s, 3, t0 + 2.2, 0.5), 170 + n * 92, on);
    });
    P(c, fin(s, 3, 13.4, 0.5), L('重疊處更亮', 'Overlaps are brighter'), 770, 440, COL.yellow, 22);
    top(c, 0.3 + 0.7 * s.k, '兩種色光照在同一處', 'Two lights on the same spot');
    rich(c, fin(s, 3, 14.0, 0.6), isEn()
      ? [['Lights add up: ', COL.white], ['the more light, the brighter', COL.yellow]]
      : [['色光相加：', COL.white], ['光越加越亮', COL.yellow]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 4 步：三色全亮／全不亮 ═══════════ */
  function card(c, a, y, rgb, l1zh, l1en, l2zh, l2en) {
    withA(c, a, () => {
      swatch(c, 1, 600, y, 110, 96, rgb);
      fitT(c, 1, L(l1zh, l1en), 728, y + 26, COL.white, 210, 22, 'left');
      fitT(c, 1, L(l2zh, l2en), 728, y + 66, COL.yellow, 210, 26, 'left');
      T(c, 1, txt(rgb), 768, y + 124, COL.dim, 22, 'center', true);
    });
  }
  function step4(c, s) {
    const u = s.u;
    wall(c, fin(s, 4, 0, 0.5));
    const off = seg(u, 6.6, 7.4) * (1 - seg(u, 9.8, 10.6));
    const ks = [0, 1, 2].map(k => seg(u, 0.6 + k * 0.6, 1.2 + k * 0.6) * (1 - off));
    lights(c, ks);
    const aL = fin(s, 4, 2.8, 0.5) * (1 - fin(s, 4, 6.6, 0.3)) + fin(s, 4, 10.6, 0.4) * (u > 10 ? 1 : 0);
    const la = Math.min(1, aL);
    regionLab(c, la, nameOf(mixOf([1, 1, 1])), VO, mixOf([1, 1, 1]));
    PAIRS.forEach(pr => { const m = mixOf([0, 1, 2].map(k => pr.indexOf(k) >= 0)); regionLab(c, la, nameOf(m), pairPt(pr[0], pr[1]), m); });
    CH.forEach((ch, k) => regionLab(c, la, L(ch.zh, ch.en), singlePt(k), ch.prim));
    /* 全不亮 */
    const aOff = fin(s, 4, 7.4, 0.4) * (1 - fin(s, 4, 9.8, 0.3));
    T(c, aOff, L('三盞都關掉：沒有光', 'All three off: no light'), VO.x, VO.y - 18, COL.dim, 24);
    T(c, aOff, L('看起來是黑色', 'It looks black'), VO.x, VO.y + 20, COL.dim, 24);
    card(c, fin(s, 4, 3.4, 0.6), 110, mixOf([1, 1, 1]), '紅＋綠＋藍', 'Red + Green + Blue', '三色全亮＝白', 'All on = white');
    card(c, fin(s, 4, 7.8, 0.6), 290, OB4.addMix(), '三色都是 0', 'All three at 0', '全不亮＝黑', 'All off = black');
    top(c, 0.3 + 0.7 * s.k, '三種色光全亮，和全部不亮', 'All three on, and all three off');
    rich(c, fin(s, 4, 11.2, 0.6), isEn()
      ? [['Red + green + blue = ', COL.white], ['white', COL.yellow], ['; none = ', COL.white], ['black', C.dim]]
      : [['紅＋綠＋藍＝', COL.white], ['白', COL.yellow], ['；全不亮＝', COL.white], ['黑', C.dim]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 5 步：調出橘色（再兩個例子） ═══════════ */
  const TG = ['orange', 'pink', 'purple'].map(OB4.rgbTarget);
  /* 每一刻：目前的 [r,g,b] 與目標序號 */
  function vals5(u) {
    let v = [0, 0, 0];
    v = [255 * seg(u, 1.0, 2.6), TG[0].rgb[1] * seg(u, 3.0, 4.6), 0].map(OB4.clip255);
    if (u >= 7.0) v = lerpRGB(TG[0].rgb, TG[1].rgb, seg(u, 7.0, 9.0));
    if (u >= 10.6) v = lerpRGB(TG[1].rgb, TG[2].rgb, seg(u, 10.6, 12.6));
    const ti = u < 6.8 ? 0 : u < 10.4 ? 1 : 2;
    return { v, ti };
  }
  const B5 = { x0: 150, x1: 420, ys: [150, 222, 294], mx: 540, tx: 744, sy: 104, sw: 170, sh: 160 };
  function step5(c, s) {
    const u = s.u, st = vals5(u), v = st.v, tg = TG[st.ti], mix = MIX.apply(null, OB4.lights(v[0], v[1], v[2]));
    const pct = OB4.matchPct(mix, tg.rgb), a0 = fin(s, 5, 0, 0.6);
    bars(c, a0, v, B5.x0, B5.x1, B5.ys);
    swatch(c, a0, B5.mx, B5.sy, B5.sw, B5.sh, mix);
    fitT(c, a0, L('調出的顏色', 'Your mix'), B5.mx + B5.sw / 2, B5.sy + B5.sh + 26, COL.white, 190);
    const aT = a0 * (st.ti === 0 ? 1 : Math.min(fin(s, 5, 6.8, 0.4) * (st.ti === 1 ? 1 : 0) + fin(s, 5, 10.4, 0.4) * (st.ti === 2 ? 1 : 0), 1));
    swatch(c, aT, B5.tx, B5.sy, B5.sw, B5.sh, tg.rgb, COL.yellow);
    fitT(c, aT, L('目標：', 'Target: ') + L(tg.zh, tg.en), B5.tx + B5.sw / 2, B5.sy + B5.sh + 26, COL.yellow, 200);
    const ok = pct >= OB4.MATCH_OK;
    P(c, fin(s, 5, 1.0, 0.5), L('匹配度 ', 'Match ') + pct + '%' + (ok ? L('　一樣！', '  same!') : ''), (B5.mx + B5.tx + B5.sw) / 2, 330, ok ? COL.green : COL.white, 22);
    /* 下方三張例子卡：每調好一個就留下來 */
    const cards = [[5.2], [9.4], [13.0]];
    TG.forEach((t, n) => {
      const a = fin(s, 5, cards[n][0], 0.5), cx = 180 + n * 300, y = 410;
      withA(c, a, () => {
        c.save(); c.fillStyle = 'rgba(11,26,21,0.7)'; W5.rr(c, cx - 146, y - 38, 292, 76, 12); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.3)'; c.stroke(); c.restore();
        swatch(c, 1, cx - 136, y - 28, 56, 56, t.rgb);
        fitT(c, 1, L(t.zh, t.en), cx - 66, y - 14, COL.white, 200, 24, 'left');
        T(c, 1, txt(t.rgb), cx - 66, y + 18, COL.dim, 22, 'left', true);
      });
    });
    top(c, 0.3 + 0.7 * s.k, '調整紅、綠、藍的亮度，調出目標色', 'Set red, green and blue to match the target');
    rich(c, fin(s, 5, 14.4, 0.6), isEn()
      ? [['Different ratios', COL.yellow], [' → different colors', COL.white]]
      : [['比例不同', COL.yellow], [' → 顏色不同', COL.white]], 480, 505, COL.yellow);
  }

  W5.register('ob4_rgb', {
    canvas: 'cvs-ob4_rgb', steps: STEPS,
    draw(c, s) { [null, step1, step2, step3, step4, step5][s.n](c, s); }
  });
  window.OB4Rgb = { sunsetPx, PICK_RGB, vals2, vals5, mixOf, SPOT, VO, VR, pairPt, TG, STEPS };
})();
