/* ==================================================================
   optics_basic_1_lab_shadow_1215_v1.js ｜ 光學一 分頁「影子」（id=shadow）下方的動手做：拖光源、擋板、屏幕，調光源大小
   依賴：W5（work_5_kit）→ M3（mechanics_3_common，可省）→ M4Lab（organics_1_labkit_1127_v1.js）→ 本檔
   註冊：M4Lab.make({ key:'shadow', tab:'shadow' }) → 桌台 #lab-shadow、畫布 #shadowLabCanvas、window.W5Lab.shadow
   測試：window.OB1ShadowLab = { check(), S }
   ------------------------------------------------------------------
   【規格】
   側視圖（960×540，光軸水平 y＝CY），比例 10 px＝1 cm，三個物體都對光軸對稱、只能沿 x 移動（整數 cm 對齊）：
     光源（左）：發光面，半徑 a＝0～3 cm（每 0.1 cm 一格；0＝點光源），初始 1.5 cm；
     擋板（中）：灰色不透明板，半徑 b＝4 cm（高 8 cm），固定；
     屏幕（右）：直立白板，高 34 cm（y＝SY0～SY1）。
     位置（cm，畫面 x＝X0＋cm×10）：光源 0～，屏幕 ～72；擋板永遠在中間，兩邊至少隔 4 cm（不能穿過）；
     初始：光源 5、擋板 25、屏幕 65 → 擋板距光源 20 cm、屏幕距光源 60 cm。
   物理（和上方動畫 optics_basic_1_shadow_1215_v1.js 第 3～4 步同一套，函式複製過來，不改原檔）：
     k＝(x−SX)/(OX−SX)、m＝k−1；本影邊界 |y−CY|＝b·k − a·m（外切線 S1→B1、S2→B2，青）；
     半影外緣 |y−CY|＝b·k ＋ a·m（交叉線 S2→B1、S1→B2，珊瑚）；
     被擋比例＝兩圓重疊面積 ÷ πa²（點光源：b·k − |y−CY| 加 1 px 反鋸齒）。
     空間明暗、屏幕亮度、邊界線、數值都由 blocked()／umbraHalf()／penHalf() 算 → 三者一致。
     點光源：本影高＝8 cm × (屏幕距光源) ÷ (擋板距光源)。
   操作：拖物體本體，或拖下方把手（圓環＋左右小箭頭＋名稱，觸控半徑 44）；圖正下方的畫布內滑桿調「光源大小」；
     操作列只有一顆「↺ 重設」。觸控拖曳不捲頁（touchNone）；一次只抓一個物體，其他手指忽略。
   結果框（三行）：① 距離 → 本影高（點光源附公式）／本影高＋半影寬 ② 光源大小的判斷 ③ 最近一次拖的物體的關係句（含剛才的變化）。
   顏色語意：光＝黃 #ffe066、本影＝青 #4dd2ff、半影＝珊瑚 #ff8040。畫布內文字 ≥ 22px；無 #000。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || typeof W5 === 'undefined') return;
  const { make, T, COL } = M4Lab;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), clamp01 = v => clamp(v, 0, 1);
  const C_UMB = COL.teal, C_PEN = COL.coral, C_LIT = COL.yellow, C_DIM = COL.dim;

  /* ── 版面 ── */
  const PX = 10, X0 = 50, CMIN = 0, CMAX = 72, GAP = 4;     /* 10 px＝1 cm；x＝X0＋cm×10 */
  const CY = 248, SY0 = 78, SY1 = 418, SCW = 14;            /* 屏幕上下緣（高 34 cm） */
  const B_CM = 4, B = B_CM * PX, AMAX = 3;                   /* 擋板半徑 4 cm；光源半徑上限 3 cm */
  const HY = 446, HR = 15, HIT = 44, NAME_Y = 482;           /* 把手 */
  const DIM1 = 22, DIM2 = 56;                                /* 上方距離標示 */
  const SL = { x0: 270, x1: 630, y: 516, r: 16 };            /* 光源大小滑桿（畫布內） */
  const SCR_CM = (SY1 - SY0) / PX;
  const xOf = cm => X0 + cm * PX;
  const INIT = { sx: 5, ox: 25, sc: 65, a: 1.5 };

  /* ═════ 幾何（複製自 optics_basic_1_shadow_1215_v1.js） ═════ */
  function overlap(r1, r2, d) {
    if (d >= r1 + r2) return 0;
    if (d <= Math.abs(r1 - r2)) { const r = Math.min(r1, r2); return Math.PI * r * r; }
    const c1 = clamp((d * d + r1 * r1 - r2 * r2) / (2 * d * r1), -1, 1);
    const c2 = clamp((d * d + r2 * r2 - r1 * r1) / (2 * d * r2), -1, 1);
    const k = (-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2);
    return r1 * r1 * Math.acos(c1) + r2 * r2 * Math.acos(c2) - 0.5 * Math.sqrt(Math.max(0, k));
  }
  function blocked(g, x, y) {
    if (x <= g.OX) return 0;
    const k = (x - g.SX) / (g.OX - g.SX), m = k - 1, off = Math.abs(y - g.CY);
    if (g.a < 0.5) return clamp01(g.b * k - off + 0.5);
    if (off <= g.b * k - g.a * m) return 1;                   /* 同一條公式的快速路徑：光源整個被蓋住 */
    if (off >= g.b * k + g.a * m) return 0;                   /* 完全沒蓋到 */
    return overlap(g.a, g.b * k / m, off / m) / (Math.PI * g.a * g.a);
  }
  const umbraHalf = (g, x) => { const k = (x - g.SX) / (g.OX - g.SX); return g.b * k - g.a * (k - 1); };
  const penHalf = (g, x) => { const k = (x - g.SX) / (g.OX - g.SX); return g.b * k + g.a * (k - 1); };
  const lineY = (x0, y0, x1, y1, x) => y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  const geo = S => ({ SX: xOf(S.sx), OX: xOf(S.ox), SCX: xOf(S.sc), CY, a: S.a * PX, b: B });
  /* 屏幕上的數值（cm） */
  function meas(S) {
    const g = geo(S), hu = umbraHalf(g, g.SCX), hp = penHalf(g, g.SCX);
    return { X: S.ox - S.sx, Y: S.sc - S.sx, umb: 2 * hu / PX, pen: (hp - hu) / PX, out: 2 * hp / PX, point: S.a < 0.05 };
  }
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);

  /* ═════ 位置限制（拖曳與 check 共用） ═════ */
  function place(S, what, cm) {
    cm = Math.round(cm);
    if (what === 'sx') S.sx = clamp(cm, CMIN, S.ox - GAP);
    else if (what === 'ox') S.ox = clamp(cm, S.sx + GAP, S.sc - GAP);
    else if (what === 'sc') S.sc = clamp(cm, S.ox + GAP, CMAX);
  }
  function setA(S, v) { v = Math.round(clamp(v, 0, AMAX) * 10) / 10; S.a = v < 0.1 ? 0 : v; }

  /* ═════ 明暗場（擋板到屏幕之間，逐像素；幾何沒變就用快取） ═════ */
  let FC = null, FX = null, FKEY = '';
  function field(c, g) {
    const x0 = Math.floor(g.OX), w = Math.ceil(g.SCX - x0), h = SY1 - SY0;
    if (w <= 0) return;
    const key = [g.SX, g.OX, g.SCX, g.a.toFixed(2)].join('|');
    if (!FC) { FC = document.createElement('canvas'); FC.width = 960; FC.height = 540; FX = FC.getContext('2d'); }
    if (key !== FKEY) {
      FKEY = key;
      const img = FX.createImageData(w, h), D = img.data;
      for (let i = 0; i < w; i++) {
        const x = x0 + i + 0.5; if (x <= g.OX) continue;
        for (let j = 0; j < h; j++) {
          const f = blocked(g, x, SY0 + j + 0.5); if (f <= 0) continue;
          const p = (j * w + i) * 4; D[p] = 6; D[p + 1] = 15; D[p + 2] = 12; D[p + 3] = Math.round(f * 0.9 * 255);
        }
      }
      FX.clearRect(0, 0, 960, 540); FX.putImageData(img, 0, 0);
    }
    c.drawImage(FC, 0, 0, w, h, x0, SY0, w, h);
  }

  /* ═════ 物件（畫法同上方動畫） ═════ */
  function airGlow(c, sx, scx) {
    const g = c.createRadialGradient(sx, CY, 0, sx, CY, Math.max(120, scx - sx + 60));
    g.addColorStop(0, W5.rgba(C_LIT, 0.22)); g.addColorStop(0.45, W5.rgba(C_LIT, 0.08)); g.addColorStop(1, W5.rgba(C_LIT, 0));
    c.save(); c.fillStyle = g; c.fillRect(0, 0, 960, 540); c.restore();
  }
  function source(c, a, sx) {
    W5.glow(c, sx, CY, 48 + a * 1.3, C_LIT, 0.55);
    c.save();
    if (a < 0.5) {
      c.beginPath(); c.arc(sx, CY, 8, 0, TAU); c.fillStyle = '#fffbe6'; c.fill();
      c.lineWidth = 2.5; c.strokeStyle = C_LIT; c.stroke();
    } else {
      const h = Math.max(2 * a, 6), gr = c.createLinearGradient(sx - 12, 0, sx, 0);
      gr.addColorStop(0, '#ffe066'); gr.addColorStop(1, '#fffbe6');
      W5.rr(c, sx - 12, CY - h / 2, 12, h, Math.min(6, h / 2)); c.fillStyle = gr; c.fill();
      c.lineWidth = 2; c.strokeStyle = '#fff4c4'; c.stroke();
    }
    c.restore();
  }
  function plate(c, ox) {
    c.save(); W5.rr(c, ox - 5, CY - B, 10, 2 * B, 4); c.fillStyle = '#8ea39a'; c.fill();
    c.lineWidth = 2; c.strokeStyle = '#f6f3ea'; c.stroke(); c.restore();
  }
  function screen(c, g) {
    const x = g.SCX;
    c.save();
    for (let y = SY0; y < SY1; y += 2) {
      const v = 1 - blocked(g, x + 0.5, y + 1);
      c.fillStyle = W5.mix('#22332d', '#fff2b8', v); c.fillRect(x, y, SCW, 2);
    }
    W5.rr(c, x, SY0, SCW, SY1 - SY0, 3); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.6)'; c.stroke();
    c.restore();
  }
  function ray(c, x0, y0, x1, y1, col, lw, arrowAt) {
    const len = Math.hypot(x1 - x0, y1 - y0); if (len < 1) return;
    c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    if (arrowAt && len > arrowAt + 12) {
      const ux = (x1 - x0) / len, uy = (y1 - y0) / len, hx = x0 + ux * arrowAt, hy = y0 + uy * arrowAt, s = 9;
      c.beginPath(); c.moveTo(hx + ux * s, hy + uy * s);
      c.lineTo(hx - ux * s * 0.6 - uy * s * 0.7, hy - uy * s * 0.6 + ux * s * 0.7);
      c.lineTo(hx - ux * s * 0.6 + uy * s * 0.7, hy - uy * s * 0.6 - ux * s * 0.7);
      c.closePath(); c.fill();
    }
    c.restore();
  }
  /* 邊界線：點光源＝兩條擦過擋板上下緣的黃光線（第 4 步）；擴展光源＝外切（青，本影）＋交叉（珊瑚，半影）（第 3 步） */
  function bounds(c, g) {
    const y = (sy, by) => lineY(g.SX, sy, g.OX, by, g.SCX);
    if (g.a < 0.5) {
      [-1, 1].forEach(sg => ray(c, g.SX, CY, g.SCX, y(CY, CY + sg * g.b), C_LIT, 3, Math.min(110, (g.OX - g.SX) * 0.6)));
      return;
    }
    const S1 = CY - g.a, S2 = CY + g.a, B1 = CY - g.b, B2 = CY + g.b;
    ray(c, g.SX, S2, g.SCX, y(S2, B1), C_PEN, 2.5); ray(c, g.SX, S1, g.SCX, y(S1, B2), C_PEN, 2.5);
    ray(c, g.SX, S1, g.SCX, y(S1, B1), C_UMB, 2.5); ray(c, g.SX, S2, g.SCX, y(S2, B2), C_UMB, 2.5);
  }
  function brace(c, x, y0, y1, col) {
    y0 = Math.max(y0, SY0); y1 = Math.min(y1, SY1); if (y1 - y0 < 4) return;
    c.save(); c.strokeStyle = col; c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - 7, y0 + 2); c.lineTo(x, y0 + 2); c.lineTo(x, y1 - 2); c.lineTo(x - 7, y1 - 2); c.stroke(); c.restore();
  }
  function dimArrow(c, x0, x1, y, col) {
    W5.arrow(c, (x0 + x1) / 2, y, x1, y, col, 2.5, 11); W5.arrow(c, (x0 + x1) / 2, y, x0, y, col, 2.5, 11);
    c.save(); c.strokeStyle = col; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x0, y - 9); c.lineTo(x0, y + 9); c.moveTo(x1, y - 9); c.lineTo(x1, y + 9); c.stroke(); c.restore();
  }
  const lab = (c, s, x, y, col, size, align, mono) => W5.label(c, s, x, y, col || COL.white, size || 22, align || 'center', mono);
  function dimLabel(c, s, x0, x1, y) {
    const w = W5.tw(c, s, 22) + 16, xm = clamp((x0 + x1) / 2, w / 2 + 6, 954 - w / 2);
    c.save(); c.fillStyle = COL.bg; c.fillRect(xm - w / 2, y - 14, w, 28); c.restore();   /* 字底下遮住箭頭線 */
    lab(c, s, xm, y, COL.white, 22);
  }

  /* 把手：圓環＋左右小三角＋名稱 */
  function tri(c, x, y, dir, col) {
    c.beginPath(); c.moveTo(x + dir * 8, y); c.lineTo(x - dir * 4, y - 8); c.lineTo(x - dir * 4, y + 8); c.closePath();
    c.fillStyle = col; c.fill();
  }
  function handles(c, S) {
    const g = geo(S), hx = [g.SX, g.OX, g.SCX + SCW / 2], keys = ['sx', 'ox', 'sc'];
    const tops = [CY + Math.max(g.a, 10) + 4, CY + B + 4, SY1 + 2];
    const cols = [C_LIT, '#c9d6d0', COL.white];
    const names = [T('光源', 'Source'), T('擋板', 'Obstacle'), T('屏幕', 'Screen')];
    /* 名稱位置：太近就左右推開 */
    const nw = names.map(s => W5.tw(c, s, 22)), nx = hx.slice();
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 2; i++) {
      const need = (nw[i] + nw[i + 1]) / 2 + 12;
      if (nx[i + 1] - nx[i] < need) { const m = (nx[i] + nx[i + 1]) / 2; nx[i] = m - need / 2; nx[i + 1] = m + need / 2; }
    }
    const sh = Math.max(0, nw[0] / 2 + 6 - nx[0]); for (let i = 0; i < 3; i++) nx[i] += sh;
    keys.forEach((k, i) => {
      const x = hx[i], on = S.drag && S.drag.what === k, hov = S.hover === k, col = cols[i];
      c.save(); c.setLineDash([4, 6]); c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x, tops[i]); c.lineTo(x, HY - HR); c.stroke(); c.restore();
      if (on || hov) W5.glow(c, x, HY, 40, col, on ? 0.55 : 0.3);
      c.save(); c.beginPath(); c.arc(x, HY, HR, 0, TAU); c.fillStyle = on ? W5.rgba(col, 0.55) : 'rgba(11,26,21,0.85)'; c.fill();
      c.lineWidth = 4; c.strokeStyle = col; c.stroke(); c.restore();
      const left = i === 0 || hx[i] - hx[i - 1] > 64, right = i === 2 || hx[i + 1] - hx[i] > 64;
      if (left) tri(c, x - HR - 14, HY, -1, col);
      if (right) tri(c, x + HR + 14, HY, 1, col);
      lab(c, names[i], nx[i], NAME_Y, col, 22);
    });
  }
  function slider(c, S) {
    const sx = v => SL.x0 + (SL.x1 - SL.x0) * v / AMAX, x = sx(S.a);
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(SL.x0, SL.y); c.lineTo(SL.x1, SL.y); c.stroke();
    c.strokeStyle = C_LIT; c.beginPath(); c.moveTo(SL.x0, SL.y); c.lineTo(x, SL.y); c.stroke();
    c.fillStyle = 'rgba(246,243,234,0.55)'; for (let v = 0; v <= AMAX; v++) c.fillRect(sx(v) - 1, SL.y - 18, 2, 8);
    c.restore();
    lab(c, T('光源大小', 'Source size'), SL.x0 - 26, SL.y, C_DIM, 22, 'right');
    lab(c, S.a < 0.05 ? T('點光源', 'Point source') : T('半徑 ' + S.a.toFixed(1) + ' cm', 'radius ' + S.a.toFixed(1) + ' cm'), SL.x1 + 26, SL.y, C_LIT, 22, 'left');
    const on = S.drag && S.drag.what === 'a';
    W5.glow(c, x, SL.y, 30, C_LIT, on ? 0.7 : 0.35);
    c.save(); c.fillStyle = C_LIT; c.strokeStyle = '#0b1a15'; c.lineWidth = 4;
    c.beginPath(); c.arc(x, SL.y, SL.r, 0, TAU); c.fill(); c.stroke(); c.restore();
  }

  function draw(c, S) {
    const g = geo(S), M = meas(S), hu = umbraHalf(g, g.SCX), hp = penHalf(g, g.SCX);
    airGlow(c, g.SX, g.SCX);
    field(c, g);
    c.save(); c.beginPath(); c.rect(0, SY0 - 4, 960, SY1 - SY0 + 8); c.clip(); bounds(c, g); c.restore();
    plate(c, g.OX);
    screen(c, g);
    source(c, g.a, g.SX);
    /* 擋板高 8 cm */
    const right8 = g.OX + 70 < g.SCX;
    lab(c, '8 cm', right8 ? g.OX + 12 : g.OX - 12, CY - B - 16, COL.white, 22, right8 ? 'left' : 'right', true);
    /* 距離 */
    dimArrow(c, g.SX, g.SCX, DIM1, C_DIM);
    dimLabel(c, T('光源→屏幕 ', 'Source→screen ') + M.Y + ' cm', g.SX, g.SCX, DIM1);
    dimArrow(c, g.SX, g.OX, DIM2, C_DIM);
    dimLabel(c, T('光源→擋板 ', 'Source→obstacle ') + M.X + ' cm', g.SX, g.OX, DIM2);
    /* 屏幕右側：括號與數值 */
    const BRX = g.SCX + SCW + 10, COLX = BRX + 14;
    brace(c, BRX, CY - hu, CY + hu, C_UMB);
    lab(c, T('本影高', 'Umbra'), COLX, CY - 16, C_UMB, 24, 'left');
    lab(c, f1(M.umb) + ' cm', COLX, CY + 16, C_UMB, 22, 'left', true);
    if (M.umb > SCR_CM + 0.05) lab(c, T('超出屏幕', 'Off screen'), COLX, CY + 48, C_PEN, 22, 'left');
    if (!M.point && hp - hu > 1) {
      brace(c, BRX, CY - hp, CY - hu, C_PEN); brace(c, BRX, CY + hu, CY + hp, C_PEN);
      const ym = clamp(CY - (hu + hp) / 2, SY0 + 10, CY - 76);
      lab(c, T('半影寬', 'Penumbra'), COLX, ym - 16, C_PEN, 24, 'left');
      lab(c, f1(M.pen) + ' cm', COLX, ym + 16, C_PEN, 22, 'left', true);
    }
    const lowTop = CY + hp;
    if (SY1 - lowTop > 44 && SY1 - lowTop > 0) {
      brace(c, BRX, lowTop, SY1, C_LIT);
      lab(c, T('全亮', 'Lit'), COLX, Math.max((lowTop + SY1) / 2, CY + (M.out > SCR_CM ? 80 : 64)), C_LIT, 24, 'left');
    }
    handles(c, S);
    slider(c, S);
  }

  /* ═════ 指標 ═════ */
  function hitTest(S, x, y) {
    if (Math.abs(y - SL.y) <= 26 && x >= SL.x0 - 30 && x <= SL.x1 + 30) return { what: 'a' };
    const g = geo(S), hx = { sx: g.SX, ox: g.OX, sc: g.SCX + SCW / 2 };
    let best = null, bd = 1e9;
    Object.keys(hx).forEach(k => { const d = Math.hypot(x - hx[k], y - HY); if (d <= HIT && d < bd) { bd = d; best = k; } });
    if (best) return { what: best, off: x - hx[best] };
    const body = {
      sx: Math.abs(x - g.SX) <= 32 && Math.abs(y - CY) <= Math.max(g.a, 8) + 32,
      ox: Math.abs(x - g.OX) <= 28 && Math.abs(y - CY) <= B + 24,
      sc: x >= g.SCX - 24 && x <= g.SCX + SCW + 24 && y >= SY0 - 12 && y <= SY1 + 12
    };
    Object.keys(body).forEach(k => { if (!body[k]) return; const d = Math.abs(x - hx[k]); if (d < bd) { bd = d; best = k; } });
    return best ? { what: best, off: x - hx[best] } : null;
  }
  function pointer(S, type, x, y, e) {
    const id = e && e.pointerId;
    if (type === 'down') {
      if (S.drag && e && e.isPrimary === false) return false;   /* 已經有一隻手指在拖：第二隻手指忽略 */
      S.drag = null;                                             /* 主要指標按下＝之前的拖曳一定已結束（防止卡住） */
      const h = hitTest(S, x, y); if (!h) return false;
      S.from = h.what === 'a' ? meas(S).pen : meas(S).umb;      /* 這次拖曳開始時的值（結果框第 3 行顯示變化） */
      S.drag = { id, what: h.what, off: h.off || 0 };
      S.last = h.what;
      move(S, x); return true;
    }
    if (type === 'move') {
      if (!S.drag) {
        const h = hitTest(S, x, y), hv = h ? h.what : null;
        if (e && e.target && e.target.style) e.target.style.cursor = hv ? (hv === 'a' ? 'pointer' : 'grab') : 'default';
        if (hv === S.hover) return false; S.hover = hv; return true;
      }
      if (S.drag.id !== id) return false;
      return move(S, x);
    }
    if (S.drag && (S.drag.id === id || type === 'up' && id == null)) { S.drag = null; return true; }
    return false;
  }
  function move(S, x) {
    const before = [S.sx, S.ox, S.sc, S.a].join();
    const d = S.drag; if (!d) return false;
    if (d.what === 'a') setA(S, (x - SL.x0) / (SL.x1 - SL.x0) * AMAX);
    else {
      const px = x - d.off - (d.what === 'sc' ? SCW / 2 : 0);
      place(S, d.what, (px - X0) / PX);
    }
    return [S.sx, S.ox, S.sc, S.a].join() !== before;
  }

  /* ═════ 結果框 ═════ */
  function result(S) {
    const M = meas(S), over = M.out > SCR_CM + 0.05;
    const ov = over ? '<span class="lw-p">' + T('（影子超出屏幕）', ' (shadow off screen)') + '</span>' : '';
    const l1 = M.point
      ? T(`擋板離光源 <b>${M.X} cm</b>、屏幕離光源 <b>${M.Y} cm</b> → 本影高 <b class="lw-c">${f1(M.umb)} cm</b>（＝擋板高 8 cm × ${M.Y} ÷ ${M.X}）`,
          `Obstacle <b>${M.X} cm</b>, screen <b>${M.Y} cm</b> from the source → umbra <b class="lw-c">${f1(M.umb)} cm</b> (= 8 cm × ${M.Y} ÷ ${M.X})`)
      : T(`擋板離光源 <b>${M.X} cm</b>、屏幕離光源 <b>${M.Y} cm</b> → 本影高 <b class="lw-c">${f1(M.umb)} cm</b>，每圈半影寬 <b class="lw-p">${f1(M.pen)} cm</b>`,
          `Obstacle <b>${M.X} cm</b>, screen <b>${M.Y} cm</b> from the source → umbra <b class="lw-c">${f1(M.umb)} cm</b>, penumbra ring <b class="lw-p">${f1(M.pen)} cm</b>`);
    const l2 = M.point
      ? '<span class="lw-c">' + T('點光源：只有本影，邊緣清楚。', 'Point source: umbra only, sharp edge.') + '</span>'
      : T(`光源越大，<span class="lw-p">半影越寬、邊緣越糊</span>（現在光源半徑 ${S.a.toFixed(1)} cm）。`,
          `Bigger source → <span class="lw-p">wider penumbra, blurrier edge</span> (radius now ${S.a.toFixed(1)} cm).`);
    let l3;
    const chg = (from, to, zh, en) => from == null || Math.abs(from - to) < 0.05 ? '' : T(`（剛才：${zh} ${f1(from)} → ${f1(to)} cm）`, ` (${en} ${f1(from)} → ${f1(to)} cm)`);
    if (S.last === 'ox') l3 = T('擋板靠近光源，影子變大；遠離光源，影子變小', 'Obstacle nearer the source → bigger shadow; farther → smaller') + chg(S.from, M.umb, '本影', 'umbra');
    else if (S.last === 'sc') l3 = T('屏幕離擋板越遠，影子越大', 'Screen farther from the obstacle → bigger shadow') + chg(S.from, M.umb, '本影', 'umbra');
    else if (S.last === 'sx') l3 = T('光源靠近擋板，影子變大；遠離擋板，影子變小', 'Source nearer the obstacle → bigger shadow; farther → smaller') + chg(S.from, M.umb, '本影', 'umbra');
    else if (S.last === 'a') l3 = (S.from != null && M.pen < S.from - 0.05 ? T('光源變小：本影變大、半影變窄', 'Smaller source: bigger umbra, narrower penumbra') : T('光源變大：本影變小、半影變寬', 'Bigger source: smaller umbra, wider penumbra')) + chg(S.from, M.pen, '半影寬', 'penumbra');
    else l3 = '<span class="lw-y">' + T('拖拖看：光源、擋板、屏幕，還有光源大小', 'Try dragging the source, obstacle and screen, and the source-size slider') + '</span>';
    return `<div>${l1}${ov}</div><div>${l2}</div><div>${l3}</div>`;
  }

  function init() { return Object.assign({ drag: null, hover: null, last: null, from: null }, INIT); }
  function reset(S) { Object.assign(S, INIT, { drag: null, hover: null, last: null, from: null }); }

  const api = make({
    key: 'shadow', tab: 'shadow',
    titleZh: '動手做：拖動光源、擋板、屏幕', titleEn: 'Try it: move the source, obstacle and screen',
    subZh: '拖三個物體（或下面的圓環把手），再拉圖下方的「光源大小」，看影子的大小和邊緣怎麼變。',
    subEn: 'Drag the three objects (or the ring handles below them) and the "Source size" slider under the picture. Watch how the shadow\'s size and edge change.',
    tipZh: '想想看：怎麼做，影子變得又大又糊？', tipEn: 'Think: how can you make the shadow both big and blurry?',
    init, touchNone: true,
    controls(S) { return [{ kind: 'buttons', items: [{ id: 'reset', zh: '↺ 重設', en: '↺ Reset', on() { reset(S); } }] }]; },
    pointer, step() { return false; }, draw, result,
    snapshot(S) { const M = meas(S); return { sx: S.sx, ox: S.ox, sc: S.sc, a: S.a, umb: +M.umb.toFixed(2), pen: +M.pen.toFixed(2), last: S.last }; }
  });
  document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });

  /* ═════ 自我檢驗 ═════ */
  function check() {
    const S = api.S, keep = Object.assign({}, S), out = [];
    const ok = (name, cond, detail) => out.push({ name, ok: !!cond, detail: detail == null ? '' : String(detail) });
    const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
    try {
      /* 1. 點光源，光源到屏幕 60：擋板 30 → 15 cm，影子 2 → 4 倍 */
      Object.assign(S, { sx: 5, ox: 35, sc: 65, a: 0 });
      const m30 = meas(S); S.ox = 20; const m15 = meas(S);
      ok('擋板 30 cm：本影 16 cm（2 倍）', near(m30.umb, 16), m30.umb);
      ok('擋板 15 cm：本影 32 cm（4 倍）', near(m15.umb, 32), m15.umb);
      ok('點光源公式 8×Y÷X', [10, 15, 20, 24, 30, 40].every(X => { S.ox = 5 + X; return near(meas(S).umb, 8 * 60 / X); }));
      ok('點光源：半影寬 0', near(meas(S).pen, 0));
      /* 2. 邊界線（外切／交叉連線）＝ umbraHalf／penHalf ＝ blocked 的 1／0 交界 */
      Object.assign(S, { sx: 5, ox: 25, sc: 65, a: 1.5 });
      let g = geo(S);
      const yU = lineY(g.SX, CY - g.a, g.OX, CY - g.b, g.SCX), yP = lineY(g.SX, CY + g.a, g.OX, CY - g.b, g.SCX);
      ok('外切線落點＝本影邊界', near(CY - yU, umbraHalf(g, g.SCX), 1e-6), [CY - yU, umbraHalf(g, g.SCX)]);
      ok('交叉線落點＝半影外緣', near(CY - yP, penHalf(g, g.SCX), 1e-6), [CY - yP, penHalf(g, g.SCX)]);
      const hu = umbraHalf(g, g.SCX), hp = penHalf(g, g.SCX);
      ok('本影內全暗、半影內部分、外面全亮',
        blocked(g, g.SCX, CY - hu + 0.5) === 1 && blocked(g, g.SCX, CY - hu - 1) < 1 && blocked(g, g.SCX, CY - hu - 1) > 0.9
        && blocked(g, g.SCX, CY - hp + 1) > 0 && blocked(g, g.SCX, CY - hp + 1) < 0.1 && blocked(g, g.SCX, CY - hp - 0.5) === 0);
      const fm = blocked(g, g.SCX, CY - (hu + hp) / 2);
      ok('半影中段被擋約一半（0.35～0.65）', fm > 0.35 && fm < 0.65, fm);
      ok('初始值 本影 18、半影每圈 6、整個影子 30 cm', near(meas(S).umb, 18) && near(meas(S).pen, 6) && near(meas(S).out, 30), [meas(S).umb, meas(S).pen, meas(S).out]);
      let mono = true, prev = -1;
      for (let off = 0; off <= hp + 3; off += 0.5) { const v = 1 - blocked(g, g.SCX, CY - off); if (v < prev - 1e-9) mono = false; prev = v; }
      ok('屏幕亮度由中心往外只增不減', mono);
      /* 快速路徑與兩圓公式一致 */
      let maxErr = 0;
      for (let off = 0; off < hp + 5; off += 0.37) {
        const k = (g.SCX - g.SX) / (g.OX - g.SX), m = k - 1;
        const ref = overlap(g.a, g.b * k / m, off / m) / (Math.PI * g.a * g.a);
        maxErr = Math.max(maxErr, Math.abs(ref - blocked(g, g.SCX, CY + off)));
      }
      ok('快速路徑＝重疊面積公式', maxErr < 1e-9, maxErr);
      /* 3. 關係句方向 */
      const sz = () => meas(S);
      const dirTest = (set1, set2) => { Object.assign(S, { sx: 5, ox: 25, sc: 65, a: 1.5 }, set1); const A = sz(); Object.assign(S, set2); const Bm = sz(); return [A, Bm]; };
      let r = dirTest({ ox: 30 }, { ox: 20 });
      ok('擋板靠近光源 → 本影、半影外緣都變大', r[1].umb > r[0].umb && r[1].out > r[0].out);
      r = dirTest({ sc: 50 }, { sc: 70 });
      ok('屏幕離擋板越遠 → 影子越大', r[1].umb > r[0].umb && r[1].out > r[0].out);
      r = dirTest({ sx: 5 }, { sx: 12 });
      ok('光源靠近擋板 → 影子變大', r[1].umb > r[0].umb && r[1].out > r[0].out);
      r = dirTest({ a: 0.5 }, { a: 2.5 });
      ok('光源變大 → 本影變小、半影變寬', r[1].umb < r[0].umb && r[1].pen > r[0].pen);
      /* 4. 位置限制 */
      Object.assign(S, { sx: 5, ox: 25, sc: 65 });
      place(S, 'ox', 999); ok('擋板拖不過屏幕（隔 4 cm）', S.ox === 61, S.ox);
      place(S, 'ox', -99); ok('擋板拖不過光源（隔 4 cm）', S.ox === 9, S.ox);
      place(S, 'sx', 999); ok('光源拖不過擋板', S.sx === 5, S.sx);
      place(S, 'sx', -50); ok('光源夾在左邊界', S.sx === CMIN, S.sx);
      place(S, 'sc', 999); ok('屏幕夾在右邊界', S.sc === CMAX, S.sc);
      place(S, 'sc', -99); ok('屏幕拖不過擋板', S.sc === S.ox + GAP, S.sc);
      setA(S, 9); ok('光源半徑上限 3 cm', S.a === AMAX); setA(S, 0.04); ok('半徑 0 → 點光源', S.a === 0);
      /* 5. 結果框文字與數值一致 */
      Object.assign(S, { sx: 5, ox: 20, sc: 65, a: 0, last: null, from: null });
      const txt = result(S).replace(/<[^>]+>/g, '');
      ok('結果框：本影 32.0 cm 與公式', /32\.0 cm/.test(txt) && /(8 cm × 60 ÷ 15)/.test(txt) && (/點光源/.test(txt) || /Point source/.test(txt)), txt);
      Object.assign(S, { a: 1.5 });
      const txt2 = result(S).replace(/<[^>]+>/g, '');
      ok('結果框：擴展光源顯示半影', /半影寬|penumbra/.test(txt2) && /光源越大|bigger the source/.test(txt2), txt2);
      /* 6. 亂拖（模擬事件）不出錯、仍在範圍內 */
      Object.assign(S, INIT, { drag: null, last: null, from: null });
      let bad = 0;
      for (let i = 0; i < 400; i++) {
        const x = Math.random() * 1400 - 200, y = Math.random() * 700 - 80, id = i % 3;
        pointer(S, ['down', 'move', 'move', 'up'][i % 4], x, y, { pointerId: id });
        if (!(S.sx >= CMIN && S.ox - S.sx >= GAP && S.sc - S.ox >= GAP && S.sc <= CMAX && S.a >= 0 && S.a <= AMAX)) bad++;
      }
      ok('亂拖 400 次仍守住限制', bad === 0, bad);
    } catch (e) { ok('例外', false, e && e.message); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null });
    try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  }

  window.OB1ShadowLab = { check, S: api.S, meas: () => meas(api.S), hitTest: (x, y) => hitTest(api.S, x, y) };
})();
