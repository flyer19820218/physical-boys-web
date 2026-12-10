/* ==================================================================
   conc4_lab_co2_1210_v1.js ｜ concerntration_4 tab3「動手做：辨認三瓶未知氣體」
   依賴：work_5_kit（W5）、chem3_common（C3）、chem3_labkit（C3Lab.make）、chem_glass25d（ChemGlass，可缺）；
        滴管 assets/chem_dropper_1207_v1.js（ChemDropper）頁面沒載入時由本檔自己補載（不改 html）。key=co2、tab=tab3。
   集氣瓶畫成廣口瓶（輪廓同 ChemGlass.wideJar，本檔自畫以便分前後層）；線香畫法抄自 conc4_co2_1210_v1.js。
   為什麼要有這座（AGENTS 3.5）：上方動畫是「已知是 CO₂，照步驟檢驗一次」；這裡瓶子是未知的，
     學生自己選瓶、選檢驗工具、讀結果、下判斷，對答案時檢查「證據夠不夠」。真正的選擇點：
       ① 要對哪一瓶做哪一種檢驗（點燃的線香／澄清石灰水／藍色石蕊試紙＋加水振盪）
       ② 自己判斷每一瓶是氧氣、二氧化碳還是氮氣
     重點：線香只分得出氧氣；CO₂ 和 N₂ 都讓線香熄滅，要再用石灰水（或石蕊試紙）。沒有足以區分的證據就猜，
     對答案時即使猜對也提醒「證據不夠」。證據是否足夠＝在「三瓶各一種」的前提下，和紀錄相符的分配方式是否只剩一種。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（兩列，縮小放最下）。
   老師講解：window.C4Co2Lab = { reset(), demo(), busy() }；demo() 依正確推理自動做一輪到對答案（約 25 秒）：
     三瓶都用線香 → 熄滅的其中一瓶用石灰水 → 依結果判斷三瓶 → 對答案。
     動畫時間都由 labkit 迴圈的 rAF dt 累加（暫停時引擎攔住 rAF，進度不跳）；Math.random 只在重置／換一組時用來分配氣體。
   【示意／簡化】
     ① 三瓶各裝一種（氧氣、二氧化碳、氮氣），氣體無色，三瓶畫得一模一樣；瓶內淡色只為看出「有氣體」。
     ② 澄清石灰水、水都用滴管滴入，滴數與液量畫多一點才看得見；石灰水、水都無色，畫成淡藍。
     ③ 每瓶氣體都假設夠做每一種檢驗；畫面只留這瓶「最近一次」加液體的結果（再做另一種液體檢驗時，視為另取一瓶同樣的氣體）。
     ④ 線香伸入後再取出、蓋回玻璃片；氧氣中燒得更旺，CO₂、N₂ 中熄滅冒煙。振盪＝整瓶左右搖幾下。
     ⑤ 不畫手：玻璃片、滴管、線香、試紙直接移動。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const G = window.ChemGlass || null;
  const Tz = C3Lab.T, lerp = W5.lerp, ease = W5.ease, seg = W5.seg, clamp01 = W5.clamp01, hash = W5.hash, TAU = Math.PI * 2;
  const E = (u, a, b) => ease(seg(u, a, b));
  const WHITE = '#f6f3ea', YEL = '#ffe066', TEAL = '#4dd2ff', CORAL = '#ff8040', DIM = '#a3b8b0', GOOD = '#33cc99';
  const PINK = '#f472b6', GREEN = '#4ade80', LBLUE = '#7fb2ff', LRED = '#ff7a7a';
  const MINF = 22;

  /* 滴管共用畫法：頁面沒載入就補載（不改 html） */
  if (!window.ChemDropper && !document.querySelector('script[src*="chem_dropper_1207_v1"]')) {
    const s = document.createElement('script'); s.src = 'assets/chem_dropper_1207_v1.js?v=20261207-a'; s.defer = true; document.head.appendChild(s);
  }

  /* ══════════════ 文字（≥22px） ══════════════ */
  function TX(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return 0;
    const sz = maxW ? Math.max(MINF, C3.fitSize(c, str, maxW, size || 22, MINF, mono)) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const w = W5.label(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return w;
  }
  function PL(c, a, str, x, y, col, size, align, maxW) {
    if (a <= 0.02 || !str) return null;
    const sz = maxW ? Math.max(MINF, C3.fitSize(c, str, maxW - 28, size || 22, MINF, false)) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const r = W5.pill(c, str, x, y, col, sz, align || 'center', false);
    c.restore(); return r;
  }

  /* ══════════════ 小工具 ══════════════ */
  const EDGE = 'rgba(214,240,250,0.92)';
  function ell(c, x, y, rx, ry, a0, a1) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, a0 == null ? 0 : a0, a1 == null ? TAU : a1); }
  function cylGrad(c, x0, x1, base, al) {
    if (G && G.cylGrad) return G.cylGrad(c, x0, x1, base, al);
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, 'rgba(' + base + ',' + al * 1.25 + ')'); g.addColorStop(0.32, 'rgba(255,255,255,' + al * 0.9 + ')'); g.addColorStop(1, 'rgba(' + base + ',' + al * 1.35 + ')');
    return g;
  }
  function shadow(c, x, y, w, a) {
    if (G && G.shadow) { G.shadow(c, x, y, w, a); return; }
    c.save(); c.fillStyle = 'rgba(0,10,6,' + 0.3 * a + ')'; ell(c, x, y, w / 2, 7); c.fill(); c.restore();
  }
  function bubble(c, x, y, r, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(240,250,255,0.18)'; c.strokeStyle = 'rgba(242,250,255,0.9)'; c.lineWidth = 1.3;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.restore();
  }

  /* ══════════════ 集氣瓶＝廣口瓶（正放在桌上） ══════════════ */
  const BENCH = 430;
  const JW = 84, JH = 170, JRY = JW * 0.13, JCY = BENCH - JH / 2 - JRY;   /* 瓶口 y = JCY − JH/2 ≈ 249 */
  const MOUTH = JCY - JH / 2, INBASE = JCY + JH / 2 - 4;                  /* 瓶內底 y */
  const JX = [92, 234, 376];
  const JAR_GAS = '215,232,238', JAR_GA = [0.12, 0.06];
  /* ══════════════ 廣口瓶（集氣用）：輪廓與 ChemGlass.wideJar 完全相同（2026-12-10 老師指正：排水集氣法用廣口瓶） ══════════════
     wideJar 本身不能倒置、不能分前後兩層，所以照它的同一組 path 在這裡畫（不改 ChemGlass）：
       ry＝0.13w、瓶頸半寬 nr＝0.32w、瓶頸下緣 top＋max(18, 0.13h)、肩膀 top＋max(46, 0.3h)、外翻瓶唇 nr＋5、唇高 7。
     (x, y)＝瓶身中心（瓶口橢圓中心與瓶底橢圓中心的中點）；ang＝0 倒立（瓶口朝下）、ang＝π 正立。
     o.w／o.h 瓶寬、總高；o.water 0～1 從瓶口算起被水佔的長度比例；o.fromBase 正立時水從瓶底往上；o.cover 氣體段加深；
     o.gas 'r,g,b' 氣體淡色；o.plate 0～1 玻璃片（沿瓶口平移 o.plateOff）；o.part 'back'｜'front'｜省略＝全畫；o.shadow 桌面陰影 */
  function wjGeo(w, h) {
    const hh = h / 2, ry = w * 0.13, nr = w * 0.32, nry = ry * nr / (w / 2), top = -hh, bot = hh;
    return { w, h, hh, ry, nr, nry, top, bot, neckBot: top + Math.max(18, h * 0.13), shY: top + Math.max(46, h * 0.3), lr: nr + 5, lry: nry * (nr + 5) / nr };
  }
  /* 正立座標（瓶口 top 在上）高度 yy 處的內半寬 */
  function wjHalf(g, yy) {
    if (yy <= g.neckBot) return g.nr;
    if (yy >= g.shY) return g.w / 2;
    return g.nr + (g.w / 2 - g.nr) * Math.sin((yy - g.neckBot) / (g.shY - g.neckBot) * Math.PI / 2);
  }
  /* 畫面上高度 sy 處（瓶身中心 cy，倒立或正立）的外半寬：給繞瓶外的氣泡、標示用 */
  function wjHalfAt(cy, sy, inverted, w, h) { const g = wjGeo(w || JW, h || JH); return wjHalf(g, inverted ? cy - sy : sy - cy); }
  function wjSide(c, g) {
    const x0 = -g.w / 2, x1 = g.w / 2, nr = g.nr, nb = g.neckBot, sh = g.shY;
    c.beginPath(); c.moveTo(-nr, g.top);
    c.lineTo(-nr, nb); c.bezierCurveTo(-nr - 4, nb + (sh - nb) * 0.45, x0, nb + (sh - nb) * 0.35, x0, sh);
    c.lineTo(x0, g.bot); c.ellipse(0, g.bot, g.w / 2, g.ry, 0, Math.PI, 0, true); c.lineTo(x1, sh);
    c.bezierCurveTo(x1, nb + (sh - nb) * 0.35, nr + 4, nb + (sh - nb) * 0.45, nr, nb);
    c.lineTo(nr, g.top); c.ellipse(0, g.top, nr, g.nry, 0, 0, Math.PI, true); c.closePath();
  }
  function jar(c, x, y, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const g = wjGeo(o.w || JW, o.h || JH), part = o.part || 'all', hw = g.w / 2, wall = 5, nb = g.neckBot, sh = g.shY;
    if (o.shadow && part !== 'front') shadow(c, x, BENCH, g.w * 1.3, o.shadow);
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang + Math.PI); c.lineJoin = 'round'; c.lineCap = 'round';
    if (part !== 'front') {
      c.fillStyle = cylGrad(c, -hw, hw, '160,210,225', 0.2); wjSide(c, g); c.fill();
      c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.6; ell(c, 0, g.top, g.nr, g.nry, Math.PI, TAU); c.stroke();
      c.strokeStyle = 'rgba(200,235,248,0.22)'; c.lineWidth = 1.4; ell(c, 0, sh, hw - 2, g.ry, Math.PI, TAU); c.stroke();
      const wl = clamp01(o.water || 0), lo = g.top - g.lry - 4, hi = g.bot + g.ry + 2;
      let w0, w1;                                   /* 水佔的範圍（正立座標） */
      if (o.fromBase) { w1 = hi; w0 = wl >= 0.995 ? lo : g.bot - 4 - wl * (g.h - 8); }
      else { w0 = lo; w1 = wl >= 0.995 ? hi : g.top + wl * (g.h - 6); }
      c.save(); wjSide(c, g); c.clip();
      if (wl < 1) {
        const g0 = o.fromBase ? lo : w1, g1 = o.fromBase ? w0 : hi;
        if (o.cover) { c.fillStyle = 'rgba(16,44,38,0.6)'; c.fillRect(-hw - 2, g0, g.w + 4, g1 - g0); }
        const gas = o.gas || JAR_GAS;
        if (gas) {
          const gg = c.createLinearGradient(0, g.bot, 0, g.top);
          gg.addColorStop(0, 'rgba(' + gas + ',' + JAR_GA[0] + ')'); gg.addColorStop(1, 'rgba(' + gas + ',' + JAR_GA[1] + ')');
          c.fillStyle = gg;
        } else c.fillStyle = 'rgba(225,240,245,0.07)';
        c.fillRect(-hw - 2, g0, g.w + 4, g1 - g0);
      }
      if (wl > 0.002) {
        const wg = c.createLinearGradient(-hw, 0, hw, 0);
        wg.addColorStop(0, 'rgba(60,200,240,0.62)'); wg.addColorStop(0.3, 'rgba(85,233,255,0.4)'); wg.addColorStop(0.65, 'rgba(60,200,240,0.46)'); wg.addColorStop(1, 'rgba(10,130,190,0.66)');
        c.fillStyle = wg; c.fillRect(-hw - 2, w0, g.w + 4, w1 - w0);
      }
      c.restore();
      if (wl > 0.01 && wl < 0.99) {
        const sy = o.fromBase ? w0 : w1, rx = wjHalf(g, sy) - 3, ry = Math.max(2, rx * 0.15);
        c.fillStyle = 'rgba(140,235,255,0.32)'; ell(c, 0, sy, rx, ry); c.fill();
        c.strokeStyle = 'rgba(200,250,255,0.85)'; c.lineWidth = 1.6; ell(c, 0, sy, rx, ry, 0, Math.PI); c.stroke();
      }
    }
    if (part !== 'back') {
      const x0 = -hw, x1 = hw, nr = g.nr;
      c.strokeStyle = EDGE; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-nr, g.top); c.lineTo(-nr, nb); c.bezierCurveTo(-nr - 4, nb + (sh - nb) * 0.45, x0, nb + (sh - nb) * 0.35, x0, sh);
      c.lineTo(x0, g.bot); c.ellipse(0, g.bot, hw, g.ry, 0, Math.PI, 0, true); c.lineTo(x1, sh);
      c.bezierCurveTo(x1, nb + (sh - nb) * 0.35, nr + 4, nb + (sh - nb) * 0.45, nr, nb); c.lineTo(nr, g.top); c.stroke();
      c.strokeStyle = 'rgba(214,240,250,0.35)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(x0 + wall, sh + 4); c.lineTo(x0 + wall, g.bot - 4); c.moveTo(x1 - wall, sh + 4); c.lineTo(x1 - wall, g.bot - 4);
      c.moveTo(-nr + 4, g.top + 10); c.lineTo(-nr + 4, nb); c.moveTo(nr - 4, g.top + 10); c.lineTo(nr - 4, nb); c.stroke();
      c.strokeStyle = 'rgba(214,240,250,0.4)'; c.lineWidth = 1.4; ell(c, 0, nb + 1, nr + 1, g.nry, 0, Math.PI); c.stroke();
      const hl = c.createLinearGradient(0, sh, 0, g.bot);
      hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.12, 'rgba(255,255,255,0.42)'); hl.addColorStop(0.9, 'rgba(255,255,255,0.28)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = hl; c.fillRect(x0 + g.w * 0.12, sh, Math.max(3, g.w * 0.045), g.bot - sh - 6);
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x1 - g.w * 0.16, sh + 8, Math.max(2, g.w * 0.025), g.bot - sh - 22);
      c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(-nr * 0.7, g.top + 10, 3, nb - g.top - 8);
      c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-nr - 2, nb + 6); c.quadraticCurveTo(x0 + 8, nb + (sh - nb) * 0.4, x0 + 10, sh + 6); c.stroke();
      const lr = g.lr, lry = g.lry, lh = 7;
      c.fillStyle = 'rgba(215,240,250,0.32)';
      c.beginPath(); c.moveTo(-lr, g.top); c.lineTo(-lr, g.top + lh); c.ellipse(0, g.top + lh, lr, lry, 0, Math.PI, 0, true); c.lineTo(lr, g.top); c.ellipse(0, g.top, lr, lry, 0, 0, Math.PI, false); c.closePath(); c.fill();
      c.strokeStyle = EDGE; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(-lr, g.top); c.lineTo(-lr, g.top + lh); c.ellipse(0, g.top + lh, lr, lry, 0, Math.PI, 0, true); c.lineTo(lr, g.top); c.stroke();
      ell(c, 0, g.top, lr, lry); c.stroke();
      c.strokeStyle = 'rgba(225,240,245,0.5)'; c.lineWidth = 1.4; ell(c, 0, g.top, nr - 1, g.nry * 0.92); c.stroke();
    }
    c.restore();
    /* 玻璃片：整片蓋住瓶口（外翻瓶唇）橢圓，前後緣都超出瓶唇 */
    const pa = clamp01(o.plate == null ? 0 : o.plate);
    if (part !== 'back' && pa > 0.02) {
      const mx = x - Math.sin(ang) * (g.hh + 2), my = y + Math.cos(ang) * (g.hh + 2), a2 = ang < Math.PI / 2 ? ang : ang - Math.PI;
      const off = o.plateOff || 0, pw = 2 * g.lr + 22, y0 = -g.lry - 6, y1 = g.lry + 6, sk = 7;
      c.save(); c.globalAlpha *= a * pa; c.translate(mx, my); c.rotate(a2); c.translate(off, 0);
      c.fillStyle = 'rgba(205,238,250,0.32)'; c.strokeStyle = 'rgba(225,245,252,0.95)'; c.lineWidth = 1.7;
      c.beginPath(); c.moveTo(-pw / 2 + sk, y0); c.lineTo(pw / 2 + sk, y0); c.lineTo(pw / 2 - sk, y1); c.lineTo(-pw / 2 - sk, y1); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(205,238,250,0.55)'; c.fillRect(-pw / 2 - sk, y1, pw, 4.5);
      c.strokeStyle = 'rgba(225,245,252,0.8)'; c.lineWidth = 1; c.strokeRect(-pw / 2 - sk, y1, pw, 4.5);
      c.restore();
    }
  }

  /* 瓶底液體（石灰水或水）：lvl 0～1，milky 0～1 */
  const LIQH = 30;
  function liquid(c, x, lvl, milky, t) {
    if (lvl <= 0.01) return;
    const hw = JW / 2 - 3, sy = INBASE - LIQH * lvl;
    c.save();
    c.beginPath(); c.moveTo(x - hw, sy); c.lineTo(x - hw, INBASE); c.ellipse(x, INBASE, hw, JRY - 3, 0, Math.PI, 0, true); c.lineTo(x + hw, sy); c.closePath();
    c.fillStyle = 'rgba(150,210,240,0.42)'; c.fill();
    if (milky > 0.01) {
      c.fillStyle = 'rgba(238,238,228,' + (0.82 * milky) + ')'; c.fill();
      c.save(); c.clip();
      c.fillStyle = 'rgba(255,255,250,' + (0.9 * milky) + ')';
      for (let i = 0; i < 18; i++) {
        const px = x - hw + 4 + hash(i * 3.1 + x) * (2 * hw - 8), py = sy + 3 + ((hash(i * 7.7) + t * 0.04 * (1 + i % 3)) % 1) * (INBASE - sy + 4);
        c.beginPath(); c.arc(px, py, 1.3 + (i % 3) * 0.5, 0, TAU); c.fill();
      }
      c.restore();
    }
    const ry = 6;
    c.fillStyle = milky > 0.5 ? 'rgba(245,245,236,0.55)' : 'rgba(170,225,245,0.35)'; ell(c, x, sy, hw, ry); c.fill();
    c.strokeStyle = 'rgba(225,246,255,0.8)'; c.lineWidth = 1.5; ell(c, x, sy, hw, ry, 0, Math.PI); c.stroke();
    c.restore();
  }
  /* 藍色石蕊試紙：下端 yb，長 110；red 0～1 由下往上吸 */
  function strip(c, x, yb, red, a) {
    if (a <= 0.02) return;
    const len = 110, yt = yb - len, rTop = lerp(yb, yb - 62, red);
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = '#3b82f6'; c.fillRect(x - 7, yt, 14, len);
    if (red > 0.01) { c.fillStyle = C3.mixHex('#3b82f6', '#ef4444', clamp01(red * 1.5)); c.fillRect(x - 7, rTop, 14, yb - rTop); }
    c.strokeStyle = 'rgba(246,243,234,0.75)'; c.lineWidth = 1.4; c.strokeRect(x - 7, yt, 14, len);
    c.restore();
  }
  /* 線香（抄自 conc4_co2） */
  function splint(c, x, y, ang, len, t, ember, bright, a) {
    if (a <= 0.02) return;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'round';
    c.strokeStyle = '#3a2614'; c.lineWidth = 8; c.beginPath(); c.moveTo(x + ux * 6, y + uy * 6); c.lineTo(x + ux * len, y + uy * len); c.stroke();
    c.strokeStyle = '#b07a45'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + ux * 8, y + uy * 8); c.lineTo(x + ux * len, y + uy * len); c.stroke();
    c.strokeStyle = 'rgba(255,225,180,0.45)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + ux * 10 - uy * 1.5, y + uy * 10 + ux * 1.5); c.lineTo(x + ux * len - uy * 1.5, y + uy * len + ux * 1.5); c.stroke();
    c.strokeStyle = '#4a4440'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + ux * 14, y + uy * 14); c.stroke();
    if (ember > 0.02) {
      const fl = 0.85 + 0.15 * Math.sin(t * 9 + x);
      W5.glow(c, x, y, 16 + 6 * fl, '#ff4d2a', 0.55 * ember);
      c.fillStyle = W5.mix('#5a1a10', '#ff5a2a', ember * fl); c.beginPath(); c.arc(x, y, 4.2, 0, TAU); c.fill();
    }
    if (bright > 0.02) {
      W5.glow(c, x, y - 10, 70 * bright, '#fff2b0', 0.75 * bright);
      W5.glow(c, x, y, 26 * bright, '#ffffff', 0.9 * bright);
      C3.flame(c, x, y + 4, 54 * bright, t, { a: Math.min(1, bright), w: 18 * bright, seed: 3 });
      c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill();
    }
    c.restore();
  }

  /* ══════════════ 模型 ══════════════ */
  const GASES = ['o2', 'co2', 'n2'];
  const GNAME = { o2: ['氧氣', 'O₂'], co2: ['二氧化碳', 'CO₂'], n2: ['氮氣', 'N₂'] };
  const GCOL = { o2: GREEN, co2: PINK, n2: TEAL };
  const TESTS = ['splint', 'lime', 'litmus'];
  const LET = ['A', 'B', 'C'];
  const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(p => p.map(i => GASES[i]));
  const obsOf = (g, k) => k === 'splint' ? (g === 'o2' ? 'up' : 'out') : k === 'lime' ? (g === 'co2' ? 'milky' : 'clear') : (g === 'co2' ? 'red' : 'blue');
  const ACT_D = { splint: 5.0, lime: 6.0, litmus: 7.2 };
  const REC_AT = { splint: 2.5, lime: 5.3, litmus: 6.6 };

  function shuffle() {
    const a = GASES.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function init() {
    return {
      gas: shuffle(), sel: 0,
      rec: [0, 1, 2].map(() => ({ splint: null, lime: null, litmus: null })),
      vis: [0, 1, 2].map(() => ({ liq: null, milky: 0, strip: null })),
      guess: [null, null, null], checked: false,
      act: null, msg: { k: 'start' }, t: 0, demo: null
    };
  }
  function consistent(S) {
    return PERMS.filter(p => [0, 1, 2].every(i => TESTS.every(k => S.rec[i][k] == null || obsOf(p[i], k) === S.rec[i][k])));
  }
  function cands(S, i, cons) { const set = []; (cons || consistent(S)).forEach(p => { if (set.indexOf(p[i]) < 0) set.push(p[i]); }); return set; }
  /* 只看這一瓶自己的紀錄能不能確定 */
  function ownCands(S, i) { return GASES.filter(g => TESTS.every(k => S.rec[i][k] == null || obsOf(g, k) === S.rec[i][k])); }

  function can(S, k, i) {
    if (S.act) return false;
    if (TESTS.indexOf(k) >= 0) return S.sel != null && S.rec[S.sel][k] == null;
    if (k === 'guess') return S.sel != null;
    if (k === 'check') return S.guess.every(g => g != null) && !S.checked;
    return true;
  }
  function start(S, k) {
    if (!can(S, k)) return false;
    const i = S.sel;
    S.act = { k, jar: i, t: 0, d: ACT_D[k], rec: false };
    const v = S.vis[i];
    if (k === 'lime') { v.liq = 'lime'; v.milky = 0; v.strip = null; }
    if (k === 'litmus') { v.liq = 'water'; v.milky = 0; v.strip = null; }
    S.checked = false;
    S.msg = { k: 'doing', jar: i, test: k };
    return true;
  }
  function actTick(S, a) {
    if (!a.rec && a.t >= REC_AT[a.k]) {
      a.rec = true;
      const r = obsOf(S.gas[a.jar], a.k);
      S.rec[a.jar][a.k] = r;
      S.msg = { k: 'obs', jar: a.jar, test: a.k, res: r };
    }
  }
  function finish(S, a) {
    actTick(S, Object.assign(a, { t: Math.max(a.t, REC_AT[a.k]) }));
    const v = S.vis[a.jar], co2 = S.gas[a.jar] === 'co2';
    if (a.k === 'lime') v.milky = co2 ? 1 : 0;
    if (a.k === 'litmus') v.strip = co2 ? 'red' : 'blue';
    S.act = null;
  }
  function select(S, i) { S.sel = i; }
  function setGuess(S, g) {
    if (S.sel == null) return;
    S.guess[S.sel] = g; S.checked = false;
    S.msg = { k: 'guess', jar: S.sel, g };
  }
  function check(S) {
    if (!can(S, 'check')) return;
    S.checked = true; S.msg = { k: 'check' };
  }
  function user(S, fn) { S.demo = null; fn(); }

  /* ── 自動示範：依正確推理 ── */
  function demoPlan() {
    const P = [];
    [0, 1, 2].forEach(i => { P.push({ w: 0.5, f: S => select(S, i) }); P.push({ w: 0.3, f: S => start(S, 'splint') }); });
    P.push({ w: 0.6, f: S => { const outs = [0, 1, 2].filter(i => S.rec[i].splint === 'out'); select(S, outs[0]); } });
    P.push({ w: 0.3, f: S => start(S, 'lime') });
    const conclude = S => {
      const up = [0, 1, 2].find(i => S.rec[i].splint === 'up'), outs = [0, 1, 2].filter(i => S.rec[i].splint === 'out');
      const tested = outs.find(i => S.rec[i].lime != null), other = outs.find(i => i !== tested);
      const milky = S.rec[tested].lime === 'milky';
      const g = []; g[up] = 'o2'; g[tested] = milky ? 'co2' : 'n2'; g[other] = milky ? 'n2' : 'co2';
      return g;
    };
    [0, 1, 2].forEach(i => { P.push({ w: 0.7, f: S => select(S, i) }); P.push({ w: 0.45, f: S => setGuess(S, conclude(S)[i]) }); });
    P.push({ w: 0.8, f: S => check(S) });
    P.push({ w: 3.0, f: null });
    return P;
  }
  function demoTick(S, dt) {
    const D = S.demo; if (!D || S.act) return;
    const it = D.plan[D.i];
    if (!it) { S.demo = null; return; }
    D.w += dt;
    if (D.w < it.w) return;
    D.w = 0; D.i++;
    if (it.f) it.f(S);
    if (D.i >= D.plan.length) S.demo = null;
  }

  /* ══════════════ 文字訊息 ══════════════ */
  const gN = g => Tz(GNAME[g][0], GNAME[g][1]);
  const jN = i => Tz(LET[i] + ' 瓶', 'Jar ' + LET[i]);
  const RES = {
    splint: { up: ['線香燒得更旺', 'The splint burns brighter'], out: ['線香熄滅', 'The splint goes out'] },
    lime: { milky: ['石灰水變白色混濁', 'The limewater turns milky'], clear: ['石灰水仍然澄清', 'The limewater stays clear'] },
    litmus: { red: ['藍色石蕊試紙變紅', 'The blue litmus turns red'], blue: ['石蕊試紙仍是藍色', 'The litmus stays blue'] }
  };
  const WHY = {
    up: ['燒得更旺＝氧氣有助燃性 → 這瓶是氧氣。', 'Burning brighter means it supports burning → oxygen.'],
    out: ['熄滅＝不助燃；但二氧化碳、氮氣都會讓線香熄滅，只看線香分不出來。', 'It does not support burning — but CO₂ and N₂ both put it out, so this alone cannot tell them apart.'],
    milky: ['二氧化碳使澄清石灰水變白色混濁 → 這瓶是二氧化碳。', 'CO₂ turns clear limewater milky → this jar is carbon dioxide.'],
    clear: ['石灰水沒變 → 不是二氧化碳（可能是氧氣或氮氣）。', 'No change → not CO₂ (it could be O₂ or N₂).'],
    red: ['二氧化碳溶於水呈微酸性，使藍色石蕊試紙變紅 → 這瓶是二氧化碳。', 'CO₂ dissolves into a weak acid and turns blue litmus red → CO₂.'],
    blue: ['試紙沒變紅 → 不是二氧化碳（氧氣、氮氣都不會讓它變紅）。', 'No red → not CO₂ (O₂ and N₂ do not turn it red).']
  };
  const DOING = {
    splint: ['移開玻璃片，點燃的線香伸進瓶裡……', 'Sliding the plate off, putting in a lit splint…'],
    lime: ['滴入澄清石灰水，蓋好玻璃片振盪……', 'Adding limewater, covering, shaking…'],
    litmus: ['滴入少量水，蓋好振盪，再放入藍色石蕊試紙……', 'Adding a little water, shaking, then dipping blue litmus…']
  };
  function checkInfo(S) {
    const cons = consistent(S);
    const rows = [0, 1, 2].map(i => {
      const cs = cands(S, i, cons);
      return { i, ok: S.guess[i] === S.gas[i], det: cs.length === 1, cs, own: ownCands(S, i).length === 1 };
    });
    const allOk = rows.every(r => r.ok), allDet = rows.every(r => r.det), nWrong = rows.filter(r => !r.ok).length;
    const dup = S.guess.some((g, i) => S.guess.indexOf(g) !== i);
    let head, cls, why;
    const noTest = S.rec.every(r => TESTS.every(k => r[k] == null));
    const cnUndet = rows.some(r => !r.det && r.cs.indexOf('co2') >= 0 && r.cs.indexOf('n2') >= 0 && S.rec[r.i].splint === 'out');
    if (allOk && allDet) {
      head = ['三瓶全對，證據也充足！', 'All three right, with enough evidence!']; cls = 'ok';
      why = ['線香分出氧氣；熄滅的兩瓶再用石灰水（或石蕊）分出二氧化碳，剩下的是氮氣。', 'Splint finds O₂; limewater (or litmus) finds CO₂ among the other two; the last is N₂.'];
    } else {
      if (allOk) { head = ['三瓶都對，但標「?」的是猜的：證據不夠！', 'All right, but the ones marked "?" were guesses: not enough evidence!']; cls = 'y'; }
      else { head = [`有 ${nWrong} 瓶判斷錯了（表中標 ✗）`, `${nWrong} jar${nWrong > 1 ? 's are' : ' is'} wrong (marked ✗)`]; cls = 'bad'; }
      if (noTest) why = ['一瓶都沒檢驗就猜，猜對也只是運氣。先做檢驗，看到現象再判斷。', 'No jar was tested — a right guess is just luck. Test first, then decide.'];
      else if (rows.some(r => !r.ok && r.det)) {
        const w = rows.filter(r => !r.ok && r.det);
        why = ['紀錄其實已經能判斷：' + w.map(r => LET[r.i] + ' 瓶是' + GNAME[r.cs[0]][0]).join('、') + '。再對照一次右邊的檢驗紀錄。',
          'Your record already shows ' + w.map(r => 'jar ' + LET[r.i] + ' is ' + GNAME[r.cs[0]][1]).join(', ') + ' — check the table again.'];
      }
      else if (cnUndet) why = ['只用線香分不出二氧化碳和氮氣（都會熄滅），必須再用澄清石灰水或石蕊試紙。', 'A splint cannot tell CO₂ from N₂ (both put it out): use limewater or litmus too.'];
      else if (!allDet) why = ['石灰水、石蕊試紙只認得出二氧化碳；氧氣和氮氣要用點燃的線香分辨。', 'Limewater and litmus only pick out CO₂; a lit splint tells O₂ from N₂.'];
      else why = ['你的紀錄其實已經能判斷了：再對照一次右邊的檢驗紀錄。', 'Your record was already enough — check the table again.'];
      if (dup) why = [why[0] + '（三瓶各是一種，不會重複）', why[1] + ' (Each jar is a different gas.)'];
    }
    return [head[0], head[1], '', why, cls];
  }
  /* 回傳 [標題zh, 標題en, 第二行（已翻譯，可空）, [說明zh,說明en], 類別] */
  function info(S) {
    const m = S.msg;
    if (m.k === 'check' && S.checked) return checkInfo(S);
    if (m.k === 'doing') return [jN(m.jar) + '：' + DOING[m.test][0], jN(m.jar) + ': ' + DOING[m.test][1], '', ['', ''], ''];
    if (m.k === 'obs') {
      const r = RES[m.test][m.res];
      return [jN(m.jar) + '：' + r[0], jN(m.jar) + ': ' + r[1], '', WHY[m.res], m.res === 'out' || m.res === 'clear' || m.res === 'blue' ? 'y' : 'ok'];
    }
    if (m.k === 'guess') {
      const left = S.guess.filter(g => g == null).length;
      return ['你判斷 ' + LET[m.jar] + ' 瓶是' + GNAME[m.g][0], 'You chose ' + GNAME[m.g][1] + ' for jar ' + LET[m.jar], '',
        left ? [`還有 ${left} 瓶沒判斷。`, `${left} jar${left > 1 ? 's' : ''} still to decide.`] : ['三瓶都判斷好了，按「對答案」；想多做檢驗也可以。', 'All three chosen: press "Check" (or test more first).'], 'y'];
    }
    return ['先選一瓶，再選一種檢驗工具', 'Pick a jar, then pick a test', '',
      ['三瓶無色氣體：氧氣、二氧化碳、氮氣各一瓶。先找證據，再判斷每瓶是什麼。', 'One jar each of O₂, CO₂ and N₂, all colorless. Find evidence, then decide.'], ''];
  }

  /* 右側紀錄表的位置（實驗台建立時就會畫，要先定義） */
  const TB = { x: 470, y: 40, w: 474, hh: 48, rh: 70, cols: [60, 106, 112, 98, 98] };
  const rowY = i => TB.y + 44 + TB.hh + TB.rh * i + TB.rh / 2;

  /* ══════════════ 實驗台 ══════════════ */
  const api = C3Lab.make({
    key: 'co2', tab: 'tab3',
    titleZh: '動手做：辨認三瓶未知氣體', titleEn: 'Hands-on: Identify Three Unknown Gases',
    subZh: '桌上三瓶無色氣體，分別是氧氣、二氧化碳、氮氣（各一瓶，看不出差別）。自己選瓶、選檢驗工具，找到證據再判斷，最後對答案。',
    subEn: 'Three jars of colorless gas: one each of oxygen, carbon dioxide and nitrogen (they look the same). Choose a jar and a test, find evidence, decide, then check.',
    tipZh: '點瓶子或按 A／B／C 選瓶；結果記在右邊的表，三瓶都判斷好再按「對答案」。',
    tipEn: 'Tap a jar (or A/B/C); results go into the table. Decide all three, then "Check".',
    init,
    controls(S) {
      const jarBtn = i => ({ id: 'jar' + LET[i], zh: LET[i] + ' 瓶', en: 'Jar ' + LET[i], on: () => user(S, () => select(S, i)), active: () => S.sel === i });
      const test = (id, zh, en) => ({ id, zh, en, cls: 'teal', on: () => user(S, () => start(S, id)), disabled: () => !can(S, id) });
      const gb = g => ({ id: 'g_' + g, zh: '是' + GNAME[g][0], en: 'It is ' + GNAME[g][1], on: () => user(S, () => setGuess(S, g)),
        active: () => S.sel != null && S.guess[S.sel] === g, disabled: () => !can(S, 'guess') });
      return [
        { kind: 'buttons', items: [jarBtn(0), jarBtn(1), jarBtn(2),
          test('splint', '點燃的線香', 'Lit splint'), test('lime', '澄清石灰水', 'Limewater'), test('litmus', '藍色石蕊試紙', 'Blue litmus')] },
        { kind: 'buttons', items: [gb('o2'), gb('co2'), gb('n2'),
          { id: 'check', zh: '對答案', en: 'Check', cls: 'green', on: () => user(S, () => check(S)), disabled: () => !can(S, 'check') },
          { id: 'reset', zh: '換一組', en: 'New set', cls: 'coral', on: () => { Object.assign(S, init()); } }] }
      ];
    },
    pointer(S, type, x, y) {
      if (type !== 'down') return false;
      for (let i = 0; i < 3; i++) {
        if (Math.abs(x - JX[i]) < 62 && y > 200 && y < 480) { user(S, () => select(S, i)); return true; }
        if (x > TB.x && x < TB.x + TB.w && Math.abs(y - rowY(i)) < TB.rh / 2) { user(S, () => select(S, i)); return true; }
      }
      return false;
    },
    step(S, dt) {
      if (S.demo) dt *= 1.15;
      S.t += dt;
      if (S.act) { S.act.t += dt; actTick(S, S.act); if (S.act.t >= S.act.d) finish(S, S.act); }
      demoTick(S, dt);
      return true;
    },
    result(S) {
      const r = info(S), cls = r[4] === 'bad' ? 'lw-bad' : r[4] === 'ok' ? 'lw-ok' : 'lw-y';
      let h = `<div class="lw-big ${cls}">${Tz(r[0], r[1])}</div>`;
      if (r[2]) h += `<div class="lw-c">${r[2]}</div>`;
      const w = Tz(r[3][0], r[3][1]);
      if (w) h += `<div>${w}</div>`;
      return h;
    },
    snapshot(S) {
      return { gas: S.gas.slice(), sel: S.sel, rec: JSON.parse(JSON.stringify(S.rec)), guess: S.guess.slice(), checked: S.checked,
        act: S.act ? S.act.k + '@' + S.act.jar : null, msg: S.msg.k, demo: !!S.demo, t: +S.t.toFixed(2),
        determined: [0, 1, 2].map(i => cands(S, i).length === 1) };
    },
    draw(c, S) { drawLab(c, S); }
  });

  /* ══════════════ 畫面 ══════════════ */
  function plateState(a) {
    /* 回傳 k：0＝蓋著、1＝移開 */
    const t = a.t, K = (t0, t1, t2, t3) => E(t, t0, t1) * (1 - E(t, t2, t3));
    if (a.k === 'splint') return K(0, 0.6, 4.3, 5.0);
    if (a.k === 'lime') return K(0, 0.5, 3.3, 3.8);
    return Math.max(K(0, 0.5, 3.3, 3.8), K(4.9, 5.3, 6.7, 7.2));
  }
  function drawJar(c, S, i) {
    const x = JX[i], v = S.vis[i], a = S.act && S.act.jar === i ? S.act : null, t = S.t, co2 = S.gas[i] === 'co2';
    let pk = 0, sh = 0, lvl = v.liq ? 1 : 0, milky = v.milky, stripY = v.strip ? INBASE + 2 : null, red = v.strip === 'red' ? 1 : 0;
    if (a) {
      pk = plateState(a);
      if (a.k !== 'splint') {
        let landed = 0; for (let j = 0; j < 4; j++) if (a.t >= 0.9 + j * 0.55 + 0.55 * ChemDropperSplash()) landed++;
        lvl = landed / 4;
        const p = seg(a.t, 3.8, 4.9); sh = 0.085 * Math.sin(p * TAU * 3) * Math.sin(p * Math.PI);
        milky = a.k === 'lime' && co2 ? ease(seg(a.t, 4.1, 5.4)) : 0;
        if (a.k === 'litmus') { const d = E(a.t, 5.2, 6.0); stripY = a.t >= 5.2 ? lerp(MOUTH - 50, INBASE + 2, d) : null; red = co2 ? ease(seg(a.t, 6.0, 6.7)) : 0; }
      }
    }
    const selA = S.sel === i ? 1 : 0;
    if (selA) { c.save(); W5.glow(c, x, BENCH + 4, 80, '#ffe066', 0.28); c.restore(); }
    c.save();
    if (sh) { c.translate(x, BENCH); c.rotate(sh); c.translate(-x, -BENCH); }
    jar(c, x, JCY, Math.PI, { part: 'back', shadow: 0.9 });
    liquid(c, x, lvl, milky, t);
    if (stripY != null) strip(c, x + 8, stripY, red, 1);
    if (a && a.k === 'splint') drawSplint(c, S, i, a);
    jar(c, x, JCY, Math.PI, { part: 'front', plate: 1 - pk, plateOff: 80 * pk });
    c.restore();
    if (a && a.k !== 'splint') drawDropper(c, x, a, lvl);
    /* 瓶名 */
    const lbl = jN(i);
    if (selA) PL(c, 1, lbl, x, 462, YEL, 22, 'center', 130); else TX(c, 1, lbl, x, 462, DIM, 22, 'center', false, 130);
    if (S.checked) {
      const g = S.gas[i];
      PL(c, 1, Tz(GNAME[g][0], GNAME[g][1]), x, 214, GCOL[g], 22, 'center', 140);
    }
  }
  function ChemDropperSplash() { return window.ChemDropper ? ChemDropper.SPLASH : 0.72; }
  function drawDropper(c, x, a, lvl) {
    const t = a.t, inA = E(t, 0.3, 0.8), outA = E(t, 3.1, 3.5), al = inA * (1 - outA);
    if (al <= 0.02) return;
    const tipY = lerp(176, 226, E(t, 0.3, 0.9)) - 40 * outA;
    const col = a.k === 'lime' ? 'rgba(185,225,240,0.9)' : 'rgba(160,215,255,0.9)';
    const D = window.ChemDropper;
    let q = -1, used = 0;
    for (let j = 0; j < 4; j++) { const qq = seg(t, 0.9 + j * 0.55, 0.9 + (j + 1) * 0.55); if (qq > 0 && qq < 1) q = qq; if (qq >= 1) used++; }
    const surf = INBASE - LIQH * lvl;
    if (D) {
      D.draw(c, { x, y: tipY, scale: 1.3, fill: 0.85 - used * 0.17 - (q > 0 ? 0.17 * Math.min(1, q / D.SPLASH) : 0), col, squeeze: q > 0 ? D.squeezeAt(q) : 0, alpha: al });
      if (q > 0) D.drip(c, { x, tipY, surfY: surf, q, col, r: 4.6 });
    } else if (q > 0 && q < 0.72) {
      c.save(); c.fillStyle = col; c.beginPath(); c.arc(x, lerp(tipY, surf, q / 0.72), 4.5, 0, TAU); c.fill(); c.restore();
    }
    const right = x > 300;                            /* C 瓶右邊是紀錄表：標籤改放左邊 */
    TX(c, al, a.k === 'lime' ? Tz('澄清石灰水', 'Limewater') : Tz('水', 'Water'), right ? x - 26 : x + 26, tipY - 96, a.k === 'lime' ? TEAL : WHITE, 22, right ? 'right' : 'left', false, 150);
  }
  function drawSplint(c, S, i, a) {
    const t = a.t, x = JX[i], o2 = S.gas[i] === 'o2';
    const ang = -Math.PI / 2 - 0.14, tipX = x - 6, tipY = 336;
    const ins = E(t, 0.4, 1.8), out = E(t, 3.4, 4.3);
    const back = (1 - ins) * 170 + out * 190;
    const ox = tipX + Math.cos(ang) * back, oy = tipY + Math.sin(ang) * back;
    const react = seg(t, 1.8, 2.5);
    const bright = o2 ? lerp(0.5, 1.05, ease(react)) : 0.5 * (1 - ease(react));
    const al = E(t, 0.2, 0.6) * (1 - E(t, 4.0, 4.4));
    splint(c, ox, oy, ang, 190, S.t, o2 ? 0 : 0.6 * (1 - ease(react)), bright, al);
    if (!o2 && react > 0.3) C3.smoke(c, ox + 2, oy - 6, S.t, { a: al * seg(t, 1.9, 2.4), n: 8, h: 84, spread: 12, r: 5 });
    if (o2 && react > 0) { c.save(); c.globalAlpha *= 0.35 * react * al; W5.glow(c, tipX, tipY - 20, 90, '#fff2b0', 0.5); c.restore(); }
  }
  function drawTable(c, S) {
    const x0 = TB.x, y0 = TB.y, cols = TB.cols;
    const h = 44 + TB.hh + TB.rh * 3 + 8;
    C3.panel(c, x0, y0, TB.w, h, { bg: 'rgba(11,26,21,0.9)', col: 'rgba(246,243,234,0.3)', r: 14 });
    TX(c, 1, Tz('檢驗紀錄', 'Test record'), x0 + TB.w / 2, y0 + 24, YEL, 24, 'center', false, TB.w - 20);
    const cx = []; let acc = x0; cols.forEach(w => { cx.push(acc + w / 2); acc += w; });
    const hy = y0 + 44 + TB.hh / 2;
    const heads = [['瓶', 'Jar'], ['線香', 'Splint'], ['石灰水', 'Limewater'], ['石蕊', 'Litmus'], ['你的判斷', 'Your call']];
    heads.forEach((hd, k) => TX(c, 1, Tz(hd[0], hd[1]), cx[k], hy, TEAL, 22, 'center', false, cols[k] - 6));
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.25)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x0 + 10, y0 + 44 + TB.hh); c.lineTo(x0 + TB.w - 10, y0 + 44 + TB.hh); c.stroke();
    for (let i = 1; i < 3; i++) { const yy = y0 + 44 + TB.hh + TB.rh * i; c.beginPath(); c.moveTo(x0 + 10, yy); c.lineTo(x0 + TB.w - 10, yy); c.stroke(); }
    c.restore();
    const CELL = {
      splint: { up: [['更旺', 'Brighter'], YEL], out: [['熄滅', 'Out'], CORAL] },
      lime: { milky: [['變混濁', 'Milky'], WHITE], clear: [['不變', 'Clear'], DIM] },
      litmus: { red: [['變紅', 'Red'], LRED], blue: [['不變', 'Blue'], LBLUE] }
    };
    const cons = S.checked ? consistent(S) : null;
    for (let i = 0; i < 3; i++) {
      const y = rowY(i);
      if (S.sel === i) { c.save(); c.fillStyle = 'rgba(255,224,102,0.10)'; W5.rr(c, x0 + 6, y - TB.rh / 2 + 3, TB.w - 12, TB.rh - 6, 8); c.fill(); c.restore(); }
      let mark = '';
      if (S.checked) { const ok = S.guess[i] === S.gas[i], det = cands(S, i, cons).length === 1; mark = !ok ? ' ✗' : det ? ' ✓' : ' ?'; }
      const mc = !S.checked ? WHITE : S.guess[i] !== S.gas[i] ? CORAL : mark === ' ?' ? YEL : GOOD;
      TX(c, 1, LET[i] + mark, cx[0], y, mc, 24, 'center', false, cols[0] - 4);
      TESTS.forEach((k, j) => {
        const r = S.rec[i][k];
        if (r == null) TX(c, 1, '—', cx[j + 1], y, 'rgba(163,184,176,0.6)', 22, 'center');
        else { const cl = CELL[k][r]; TX(c, 1, Tz(cl[0][0], cl[0][1]), cx[j + 1], y, cl[1], 22, 'center', false, cols[j + 1] - 8); }
      });
      const g = S.guess[i];
      if (g) TX(c, 1, Tz(GNAME[g][0], GNAME[g][1]), cx[4], y, S.checked ? mc : GCOL[g], 22, 'center', false, cols[4] - 6);
      else TX(c, 1, '—', cx[4], y, 'rgba(163,184,176,0.6)', 22, 'center');
    }
    TX(c, 1, Tz('三瓶：氧氣、二氧化碳、氮氣各一瓶', 'One jar each: O₂, CO₂, N₂'), x0 + TB.w / 2, y0 + h + 28, DIM, 22, 'center', false, TB.w);
  }
  function drawLab(c, S) {
    C3.backdrop(c, { bench: BENCH });
    for (let i = 0; i < 3; i++) if (!(S.act && S.act.jar === i)) drawJar(c, S, i);
    if (S.act) drawJar(c, S, S.act.jar);                 /* 正在做的那瓶畫在最上層 */
    if (S.sel != null && !S.act && !S.checked) {
      const x = JX[S.sel];
      c.save(); c.fillStyle = YEL; c.beginPath(); c.moveTo(x - 12, 206); c.lineTo(x + 12, 206); c.lineTo(x, 224); c.closePath(); c.fill(); c.restore();
    }
    drawTable(c, S);
    const r = info(S);
    const col = r[4] === 'bad' ? CORAL : r[4] === 'ok' ? GOOD : YEL;
    PL(c, 1, Tz(r[0], r[1]), 480, 506, col, 22, 'center', 920);
  }

  /* 頁面通用 canvas 樣式（max-width:750px、邊框、外距）會把實驗台畫布縮小，這裡只對 #lab-co2 還原 */
  if (!document.getElementById('lab-co2-fix-css')) {
    const st = document.createElement('style'); st.id = 'lab-co2-fix-css';
    st.textContent = '#lab-co2 canvas{max-width:none;margin:0;border:0;border-radius:0;box-shadow:none;background:#0d201a}#lab-co2 .result-box .lw-c{font-weight:700}';
    document.head.appendChild(st);
  }

  /* ── 匯出給老師講解 ── */
  window.C4Co2Lab = {
    reset() { Object.assign(api.S, init()); api.request(); },
    demo() { Object.assign(api.S, init()); api.S.demo = { i: 0, w: 0, plan: demoPlan() }; api.request(); },
    busy() { return !!api.S.demo; }
  };

  /* ── 頁面接線：只在 tab3 啟動；切語言重畫；放在隨堂練習之前 ── */
  function onTab() { const t = document.getElementById('tab3'); return !!(t && t.classList.contains('active')); }
  function sync() { if (onTab()) api.activate(); else api.deactivate(); }
  function place() {
    const tab = document.getElementById('tab3'), d = document.getElementById('lab-co2');
    if (!tab || !d) return;
    const q = tab.querySelector(':scope > .quiz-block');
    if (q) { if (d.nextElementSibling !== q) tab.insertBefore(d, q); }
    else if (d.parentElement !== tab || tab.lastElementChild !== d) tab.appendChild(d);
  }
  function wire() {
    const sw = window.switchTab;
    if (typeof sw === 'function' && !sw.__co2Lab) {
      const g = function () { const r = sw.apply(this, arguments); try { sync(); place(); } catch (_) {} return r; };
      g.__co2Lab = true; Object.keys(sw).forEach(k => { g[k] = sw[k]; }); window.switchTab = g;
    }
    const sl = window.setLang;
    if (typeof sl === 'function' && !sl.__co2Lab) {
      const g = function () { const r = sl.apply(this, arguments); try { api.relang(); } catch (_) {} return r; };
      g.__co2Lab = true; window.setLang = g;
    }
    place(); sync();
  }
  if (document.readyState === 'complete') wire(); else window.addEventListener('load', wire);
  window.addEventListener('load', () => { setTimeout(place, 400); setTimeout(place, 1500); });
})();
