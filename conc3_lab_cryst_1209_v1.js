/* ==================================================================
   conc3_lab_cryst_1209_v1.js ｜ concerntration_3 tab4「結晶析出計算」動手做：拖曳水量，看降溫析出多少晶體
   依賴：work_5_kit（W5）、chem3_common（C3）、chem3_labkit（C3Lab.make）、assets/chem_glass25d_1207_v1.js（ChemGlass）、
        conc3_cryst_1209_v1.js（window.C3Cryst：晶體、杯底格位、加熱／冷卻板、冰塊，與上方動畫同一套畫法）、
        conc3_curve_1209_v1.js（window.C3Curve.curveVal：降溫途中的上限沿硝酸鉀曲線；沒有時直線內插）。key=cryst、tab=tab4。
   為什麼要有這座（AGENTS 3.5）：上方動畫只演 100 g、200 g 兩種水量；這裡學生自己挑任意水量（50～300 g，含 150、250 g
     這些動畫沒演的值），先看結果框的算式預測，再按「降溫到 20°C」看杯底長出多少晶體，可以來回比較降溫前後。
   情境固定：硝酸鉀飽和溶液由 60°C（110 g／100 g 水）降到 20°C（30 g／100 g 水），每 100 g 水析出 80 g。
   操作：水量滑桿畫在燒杯正下方、畫布內（cfg.pointer＋touchNone），每 50 g 一格；不放固定值快捷鈕。
     最下面一顆小操作鈕「降溫到 20°C／回到 60°C」（AGENTS 3.5：操作鈕縮小放最下面）。
   版面：h2 → 小標 → 畫布 → 結果框（推導：(110 g − 30 g)／100 g 水 × 水量 ＝ 80／100 × 水量 ＝ 析出 X g）→ 說明小字 → 操作鈕。
     畫布左＝加熱／冷卻板上的燒杯（中心 x 300、寬 250、高 300），水位隨水量；溫度計在杯內右側；水面右邊寫「x g 水」；
       降溫時杯底的橘紅晶體堆隨「超過上限的量」一顆一顆長高（每 5 g 一顆，300 g 水＝48 顆）。
     畫布右＝面板（600～945）：水量大字、水溫、60°C 溶得下、20°C 溶得下、現在杯底晶體（g 與顆數）。
   【示意／簡化（黃區）】① 1 顆晶體＝5 g；② 降溫只花約 3.5 秒，冷卻用藍光＋冰塊示意；③ 降溫途中的上限沿 tab3 曲線內插，
     所以晶體是一邊降溫一邊長出來（上方動畫第 2 步為了教學先不畫晶體）；④ 回到 60°C 時晶體依同樣的上限溶回去；⑤ 無任何隨機。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined' || typeof ChemGlass === 'undefined' || !window.C3Cryst) return;
  const Tz = C3Lab.T, lerp = W5.lerp, clamp01 = W5.clamp01, ease = W5.ease, TAU = Math.PI * 2;
  const K = window.C3Cryst;
  const TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea', RED = '#ff4d4d';
  const MINF = 22;
  const HOT = K.HOT, COLD = K.COLD, DIFF = K.DIFF, GPC = K.GPC;
  function T(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return 0;
    const sz = maxW ? Math.max(MINF, C3.fitSize(c, str, maxW, size || 22, MINF, mono)) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const w = W5.label(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return w;
  }
  function Pl(c, a, str, x, y, col, size, align, mono) {
    if (a <= 0.02 || !str) return null;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const r = W5.pill(c, str, x, y, col, size || 22, align || 'center', mono);
    c.restore(); return r;
  }

  /* ── 版面 ── */
  const BX = 300, BW = 250, BH = 300, BY = 426;
  const RY = BW * 0.13, BOT = BY - RY, TOP = BOT - BH;
  const LV_PER_G = 0.84 / 300;
  const surfOf = w => BOT - 4 - (BH - 14) * LV_PER_G * w;
  const SL = { x0: 110, x1: 520, y: 488, r: 17, min: 50, max: 300, step: 50 };
  const slX = w => SL.x0 + (w - SL.min) / (SL.max - SL.min) * (SL.x1 - SL.x0);
  const slW = x => Math.max(SL.min, Math.min(SL.max, SL.min + Math.round((x - SL.x0) / (SL.x1 - SL.x0) * 5) * SL.step));
  const PX = 600, PW = 345, PCX = PX + PW / 2;
  const PILE = K.pileSlots([8, 7, 7, 6, 6, 5, 4, 3, 2], 14, 10.5);   /* 窄而高：水量越多，晶體堆越高 */
  const limAt = Tc => (window.C3Curve && window.C3Curve.curveVal) ? window.C3Curve.curveVal('kno3', Tc) : lerp(COLD, HOT, (Tc - 20) / 40);
  const fmtG = v => (Math.round(v * 10) / 10).toString();

  function init() { return { W: 100, shownW: 100, cold: false, k: 0, drag: false }; }
  /* 目前畫面上的水溫、杯底晶體（g） */
  const tempOf = S => 60 - 40 * ease(S.k);
  const crystG = (S, w) => Math.max(0, HOT - limAt(tempOf(S))) * (w == null ? S.shownW : w) / 100;
  const finalX = w => DIFF * w / 100;

  C3Lab.make({
    key: 'cryst', tab: 'tab4',
    titleZh: '動手做：改水量，看降溫析出多少晶體', titleEn: 'Hands-on: Change the Water, Watch the Crystals',
    subZh: '硝酸鉀飽和溶液由 60°C 降到 20°C。拖曳燒杯下方的水量滑桿，先看結果框算出會析出幾克，再按「降溫到 20°C」看杯底長出多少晶體。',
    subEn: 'A saturated KNO₃ solution cools from 60 °C to 20 °C. Drag the water slider under the beaker, read the predicted crystals in the result box, then press "Cool to 20 °C" to watch them form.',
    tipZh: '拖曳燒杯下方的水量滑桿（50～300 g，每 50 g 一格），也可以點滑桿上的位置。硝酸鉀溶解度：60°C 110 g、20°C 30 g（每 100 g 水）；1 顆晶體 ≈ 5 g；燒杯下的紅光、藍光與冰塊只是加熱、冷卻的示意。',
    tipEn: 'Drag the water slider under the beaker (50–300 g, in 50 g steps), or tap the slider. KNO₃ solubility: 110 g at 60 °C, 30 g at 20 °C (per 100 g water); 1 grain ≈ 5 g. The red/blue glow and ice under the beaker only sketch heating and cooling.',
    init,
    touchNone: true,
    controls(S) {
      return [{ kind: 'buttons', items: [
        S.cold ? { id: 'warm', zh: '回到 60°C', en: 'Back to 60 °C', cls: 'coral', on() { S.cold = false; } }
               : { id: 'cool', zh: '降溫到 20°C', en: 'Cool to 20 °C', cls: 'teal', on() { S.cold = true; } }
      ] }];
    },
    pointer(S, type, x, y) {
      if (type === 'down') {
        const onSlider = Math.abs(y - SL.y) <= 34 && x >= SL.x0 - 34 && x <= SL.x1 + 34;
        if (!onSlider) return false;
        S.drag = true; S.W = slW(x); return;
      }
      if (type === 'move') { if (!S.drag) return false; S.W = slW(x); return; }
      if (!S.drag) return false;
      S.drag = false;
    },
    step(S, dt) {
      let moving = false;
      const d = S.W - S.shownW;
      if (Math.abs(d) < 0.3) S.shownW = S.W;
      else { S.shownW += Math.sign(d) * Math.min(Math.abs(d), Math.max(Math.abs(d) * Math.min(1, dt * 8), 120 * dt)); moving = true; }
      const tk = S.cold ? 1 : 0;
      if (S.k !== tk) { S.k = tk > S.k ? Math.min(1, S.k + dt / 3.5) : Math.max(0, S.k - dt / 3.5); moving = true; }
      return moving || S.drag;
    },
    result(S) {
      const w = S.W, x = finalX(w), done = S.cold && S.k >= 1;
      const fr = (n, d, nc, dc) => `<span class="fraction"><span class="num" style="color:${nc}">${n}</span><span class="den" style="color:${dc}">${d}</span></span>`;
      const head = `<div class="lw-big">${Tz('水量', 'Water')} <span style="color:${GREEN}">${w} g</span>${Tz('，由 60°C 降到 20°C：', ', cooled from 60 °C to 20 °C:')}</div>`;
      const row = `<div class="cr-row"><span>＝</span>${fr('( 110 g − 30 g )', Tz('100 g 水', '100 g water'), WHITE, TEAL)}` +
        `<span>× <b style="color:${GREEN}">${w} g</b></span><span>＝</span>${fr('80', '100', YEL, TEAL)}` +
        `<span>× <b style="color:${GREEN}">${w}</b></span><span>＝</span>` +
        `<span class="lw-big" style="color:${CORAL}">${done ? Tz('析出', 'crystals') : Tz('會析出', 'will form')} ${fmtG(x)} g</span></div>`;
      const tail = `<div>${Tz('水量變 2 倍，析出也變 2 倍', 'Double the water, double the crystals')}` +
        `${Tz('（每 100 g 水析出 80 g）。', ' (80 g for every 100 g of water).')}` +
        (S.cold ? '' : ` <span style="color:${TEAL}">${Tz('按「降溫到 20°C」看看杯底。', 'Press "Cool to 20 °C" to check.')}</span>`) + `</div>`;
      return head + row + tail;
    },
    snapshot(S) { return { W: S.W, shownW: Math.round(S.shownW), cold: S.cold, k: +S.k.toFixed(2), T: Math.round(tempOf(S)), crystals_g: Math.round(crystG(S)), predict_g: finalX(S.W) }; },
    draw(c, S) { drawLab(c, S); }
  });

  /* ── 畫面 ── */
  function drawLab(c, S) {
    C3.backdrop(c, {});
    const t = 0, Tc = tempOf(S), kc = ease(S.k), w = S.shownW;
    const surf = surfOf(w), lv = LV_PER_G * w;
    K.plate(c, { x: BX, y: BY, w: BW + 130, bw: BW, hot: 1 - kc, cold: kc, t, label: false });
    K.icePair(c, BX, BY, BX - BW / 2, BX + BW / 2, BW + 130, kc);
    /* 溫度計 */
    const tx = BX + BW * 0.34, topY = TOP - 40, bulbY = BOT - 24;
    C3.thermo(c, tx, topY, bulbY - topY + 16, { frac: Tc / 100, col: Tc > 40 ? RED : C3.mixHex(TEAL, RED, clamp01((Tc - 20) / 20)) });
    const cg = crystG(S), n = Math.min(PILE.length, cg / GPC);
    ChemGlass.beaker(c, {
      x: BX, y: BY, w: BW, h: BH, level: lv, col: kc > 0.5 ? '140,205,240' : '175,208,236', colA: 0.4, t,
      inner: cc => {
        for (let j = 0; j < PILE.length; j++) {
          const sc = clamp01(n - j); if (sc <= 0.03) break;
          K.xtal(cc, BX + PILE[j].x, BOT + PILE[j].y, sc, j + 500, 1, 12);
        }
      }
    });
    W5.pill(c, Math.round(Tc) + '°C', tx, topY - 24, Tc > 40 ? CORAL : TEAL, 26, 'center', true);
    /* 水面標示 */
    c.save(); c.setLineDash([5, 4]); c.strokeStyle = 'rgba(51,204,153,0.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(BX + BW / 2 + 4, surf); c.lineTo(BX + BW / 2 + 24, surf); c.stroke(); c.restore();
    T(c, 1, Math.round(w) + Tz(' g 水', ' g water'), BX + BW / 2 + 30, surf, GREEN, 22, 'left', false, 160);
    drawPanel(c, S, cg);
    drawSlider(c, S);
  }

  function drawPanel(c, S, cg) {
    C3.panel(c, PX, 22, PW, 496, { bg: 'rgba(11,26,21,0.9)' });
    T(c, 1, Tz('題目給的水量', 'Water in the problem'), PCX, 52, DIM, 22, 'center', false, PW - 30);
    T(c, 1, S.W + ' g', PCX, 96, GREEN, 44, 'center', true);
    const Tc = Math.round(tempOf(S));
    const rows = [
      [Tz('60°C 溶得下', 'Holds at 60 °C'), fmtG(HOT * S.W / 100) + ' g', CORAL],
      [Tz('20°C 溶得下', 'Holds at 20 °C'), fmtG(COLD * S.W / 100) + ' g', TEAL]
    ];
    rows.forEach((r, i) => {
      const y = 152 + i * 44;
      T(c, 1, r[0], PX + 22, y, r[2], 22, 'left', false, 190);
      T(c, 1, r[1], PX + PW - 22, y, r[2], 26, 'right', true);
    });
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(PX + 18, 224); c.lineTo(PX + PW - 18, 224); c.stroke(); c.restore();
    T(c, 1, Tz('現在水溫', 'Water now'), PX + 22, 258, WHITE, 22, 'left', false, 190);
    T(c, 1, Tc + '°C', PX + PW - 22, 258, Tc > 40 ? CORAL : TEAL, 26, 'right', true);
    T(c, 1, Tz('杯底晶體', 'Crystals'), PX + 22, 302, WHITE, 22, 'left', false, 190);
    const shown = Math.round(cg / GPC) * GPC;
    T(c, 1, shown + ' g', PX + PW - 22, 302, CORAL, 30, 'right', true);
    T(c, 1, Tz('（', '(') + Math.round(cg / GPC) + Tz(' 顆，1 顆 ≈ 5 g）', ' grains, 1 ≈ 5 g)'), PX + PW - 22, 340, DIM, 22, 'right', false, PW - 40);
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(PX + 18, 372); c.lineTo(PX + PW - 18, 372); c.stroke(); c.restore();
    /* 狀態 */
    const st = S.k <= 0.001 ? [Tz('60°C：全部溶解', '60 °C: all dissolved'), CORAL]
      : S.cold && S.k >= 1 ? [Tz('20°C：析出 ', '20 °C: ') + fmtG(finalX(S.W)) + Tz(' g', ' g of crystals'), YEL]
      : S.cold ? [Tz('降溫中，晶體長出來…', 'Cooling, crystals forming…'), TEAL]
      : [Tz('回溫中，晶體溶回去…', 'Warming, crystals dissolving…'), CORAL];
    Pl(c, 1, st[0], PCX, 410, st[1], 22, 'center');
    T(c, 1, Tz('每 100 g 水析出 80 g', '80 g per 100 g of water'), PCX, 466, DIM, 22, 'center', false, PW - 30);
  }

  function drawSlider(c, S) {
    const xT = slX(S.W), xs = slX(S.shownW);
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(SL.x0, SL.y); c.lineTo(SL.x1, SL.y); c.stroke();
    c.strokeStyle = GREEN; c.beginPath(); c.moveTo(SL.x0, SL.y); c.lineTo(xs, SL.y); c.stroke();
    c.fillStyle = 'rgba(246,243,234,0.6)';
    for (let v = SL.min; v <= SL.max; v += SL.step) c.fillRect(slX(v) - 1, SL.y + 13, 2, 8);
    c.restore();
    for (let v = SL.min; v <= SL.max; v += SL.step) T(c, 1, String(v), slX(v), SL.y + 36, v === S.W ? GREEN : DIM, 22, 'center', true);
    T(c, 1, Tz('水量', 'Water'), SL.x0 - 30, SL.y, WHITE, 22, 'right', false, 70);
    T(c, 1, 'g', SL.x1 + 34, SL.y + 36, DIM, 22, 'left', true);
    W5.glow(c, xT, SL.y, 28, GREEN, S.drag ? 0.75 : 0.4);
    c.fillStyle = GREEN; c.strokeStyle = '#0b1a15'; c.lineWidth = 4; c.beginPath(); c.arc(xT, SL.y, SL.r, 0, TAU); c.fill(); c.stroke();
  }

  /* ── 頁面接線：只在 tab4 啟動；切語言重畫；放在 tab4 最下面（隨堂練習之前） ── */
  const api = window.W5Lab && window.W5Lab.cryst;
  function onTab4() { const t = document.getElementById('tab4'); return !!(t && t.classList.contains('active')); }
  function sync() { if (!api) return; if (onTab4()) api.activate(); else api.deactivate(); }
  function place() {
    const tab = document.getElementById('tab4'), d = document.getElementById('lab-cryst');
    if (!tab || !d) return;
    const q = tab.querySelector(':scope > .quiz-block');
    if (q) { if (d.nextElementSibling !== q) tab.insertBefore(d, q); }
    else if (d.parentElement !== tab || tab.lastElementChild !== d) tab.appendChild(d);
  }
  function wire() {
    const sw = window.switchTab;
    if (typeof sw === 'function' && !sw.__crystLab) {
      const g = function () { const r = sw.apply(this, arguments); try { sync(); place(); } catch (_) {} return r; };
      g.__crystLab = true; Object.keys(sw).forEach(k => { g[k] = sw[k]; }); window.switchTab = g;
    }
    const sl = window.setLang;
    if (typeof sl === 'function' && !sl.__crystLab) {
      const g = function () { const r = sl.apply(this, arguments); try { if (api) api.relang(); } catch (_) {} return r; };
      g.__crystLab = true; window.setLang = g;
    }
    place(); sync();
  }
  if (document.readyState === 'complete') wire(); else window.addEventListener('load', wire);
  window.addEventListener('load', () => { setTimeout(place, 400); setTimeout(place, 1500); });
})();
