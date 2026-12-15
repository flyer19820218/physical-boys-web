/* ==================================================================
   waves_5_lab_doppler_1214_v1.js ｜ 動手做：都卜勒效應與超音速馬赫錐實驗台（掛於 tab5）
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.WH) return;
  const { make, T, U, COL } = M4Lab;

  const V = 340;
  const BOX = { x: 34, y: 18, w: 600, h: 286 }, RBOX = { x: 648, y: 18, w: 278, h: 286 };
  const BAR = [
    { key: 'vs', y: 348, min: -170, max: 680, step: 34, zh: '波源速度 v_S', en: 'Source v_S', fmt: v => (v > 0 ? '+' : '') + v + ' m/s', col: COL.coral },
    { key: 'vo', y: 416, min: -170, max: 170, step: 34, zh: '觀察者速度 v_O', en: 'Observer v_O', fmt: v => (v > 0 ? '+' : '') + v + ' m/s', col: COL.teal },
    { key: 'f0', y: 484, min: 300, max: 800, step: 50, zh: '原發聲頻率 f₀', en: 'Source freq f₀', fmt: v => v + ' Hz', col: COL.yellow }
  ];
  const X0 = 304, X1 = 716;

  function setBar(S, b, x) {
    const f = U.clamp((x - X0) / (X1 - X0), 0, 1);
    S[b.key] = +(b.min + Math.round(f * (b.max - b.min) / b.step) * b.step).toFixed(0);
  }

  function hFrac(n, d) {
    return '<span class="fraction"><span>' + n + '</span><span>' + d + '</span></span>';
  }

  make({
    key: 'doppler', tab: 'tab5',
    titleZh: '動手做：都卜勒頻率偏移與超音速馬赫錐實驗台',
    titleEn: 'Try it: Doppler frequency shift & supersonic Mach-cone bench',
    subZh: '空氣聲速 v＝340 m/s（正號＝互相接近，負號＝遠離；v_S＞340 m/s 即突破音障產生馬赫錐）。',
    subEn: 'Sound speed v = 340 m/s (+ = approaching, − = receding; v_S > 340 m/s breaks the sound barrier).',
    tipZh: '挑戰：把波源推上「2.0 馬赫（v_S ＝ +680 m/s）」，觀察半頂角 θ ＝ 30° 的超音速馬赫錐！',
    tipEn: 'Challenge: push the source to Mach 2.0 (v_S = +680 m/s) to form a 30° supersonic Mach cone!',
    touchNone: true,
    init() { return { vs: 170, vo: 0, f0: 500, drag: null }; },
    controls() { return []; },
    step() { return false; },
    draw(c, S) {
      const cy = BOX.y + BOX.h / 2 + 6;
      const mach = S.vs / V;

      c.save();
      W5.rr(c, BOX.x, BOX.y, BOX.w, BOX.h, 12); c.clip();
      c.fillStyle = '#0b1e19'; c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);

      if (S.vs < V) {
        const xSrc = 250, xObs = 546, baseR = 22;
        for (let k = 1; k <= 6; k++) {
          const r = k * baseR;
          const xc = xSrc - mach * r;
          c.strokeStyle = 'rgba(77,210,255,0.68)'; c.lineWidth = 2.1;
          c.beginPath(); c.arc(xc, cy, r, 0, Math.PI * 2); c.stroke();
        }
        W5.ball(c, xSrc, cy, 8, COL.coral);
        U.label(c, S.vs === 0 ? T('波源靜止', 'Source still') : (S.vs > 0 ? 'v_S →' : '← v_S'), xSrc, cy + 28, COL.coral, 19);

        c.strokeStyle = COL.teal; c.lineWidth = 2.8;
        c.beginPath(); c.arc(xObs, cy, 11, 0, Math.PI * 2); c.stroke();
        W5.ball(c, xObs, cy, 4.5, COL.teal);
        U.label(c, S.vo === 0 ? T('觀察者靜止', 'Obs still') : (S.vo > 0 ? '← v_O' : 'v_O →'), xObs, cy + 28, COL.teal, 19);

        const lamFront = (V - S.vs) / S.f0;
        U.label(c, T('前方空氣波長 λ′ = ', 'Forward λ\' = ') + lamFront.toFixed(2) + ' m', BOX.x + BOX.w / 2, BOX.y + 24, COL.yellow, 19.5);
      } else if (S.vs === V) {
        const xNose = 472;
        for (let k = 1; k <= 18; k++) {
          const r = k * 8.5;
          c.strokeStyle = 'rgba(77, 210, 255, 0.44)'; c.lineWidth = 1.7;
          c.beginPath(); c.arc(xNose - r, cy, r, 0, Math.PI * 2); c.stroke();
        }
        c.strokeStyle = 'rgba(255, 110, 48, 0.34)'; c.lineWidth = 14;
        c.beginPath(); c.moveTo(xNose, BOX.y + 34); c.lineTo(xNose, BOX.y + BOX.h - 22); c.stroke();
        c.strokeStyle = COL.yellow; c.lineWidth = 3.2;
        c.beginPath(); c.moveTo(xNose, BOX.y + 34); c.lineTo(xNose, BOX.y + BOX.h - 22); c.stroke();
        W5.ball(c, xNose, cy, 8, COL.yellow);
        U.label(c, T('1.0 馬赫音障：所有波前全重疊在鼻尖聚成高壓音障牆！', 'Mach 1.0 Sound Barrier: all crests pile up right at the nose!'), BOX.x + BOX.w / 2, BOX.y + 22, COL.coral, 18.5);
      } else {
        const xNose = 554, sinTh = 1 / mach, cosTh = Math.sqrt(1 - sinTh * sinTh);
        const thDeg = (Math.asin(sinTh) * 180 / Math.PI).toFixed(1);
        const tanUp = [], tanDn = [];
        for (let k = 1; k <= 24; k++) {
          const dt = k * 9.5;
          const r = dt, xc = xNose - mach * dt;
          if (xc + r < BOX.x - 10) continue;
          c.strokeStyle = 'rgba(77,210,255,0.44)'; c.lineWidth = 1.7;
          c.beginPath(); c.arc(xc, cy, r, 0, Math.PI * 2); c.stroke();
          const D = mach * dt;
          const xt = xNose - D * cosTh * cosTh;
          if (xt > BOX.x && xt < xNose) {
            tanUp.push([xt, cy - D * cosTh * sinTh]);
            tanDn.push([xt, cy + D * cosTh * sinTh]);
          }
        }
        [-1, 1].forEach(sgn => {
          const xe = xNose - 520 * cosTh, ye = cy + sgn * 520 * sinTh;
          c.strokeStyle = 'rgba(255, 100, 48, 0.30)'; c.lineWidth = 13;
          c.beginPath(); c.moveTo(xNose, cy); c.lineTo(xe, ye); c.stroke();
          c.strokeStyle = 'rgba(255, 176, 72, 0.78)'; c.lineWidth = 5.5;
          c.beginPath(); c.moveTo(xNose, cy); c.lineTo(xe, ye); c.stroke();
          c.strokeStyle = '#fff5b8'; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(xNose, cy); c.lineTo(xe, ye); c.stroke();
        });
        c.fillStyle = '#ffe875';
        tanUp.forEach(p => { c.beginPath(); c.arc(p[0], p[1], 2.7, 0, Math.PI * 2); c.fill(); });
        tanDn.forEach(p => { c.beginPath(); c.arc(p[0], p[1], 2.7, 0, Math.PI * 2); c.fill(); });
        W5.ball(c, xNose, cy, 7.5, COL.yellow);
        c.fillStyle = 'rgba(9, 24, 19, 0.84)';
        c.fillRect(BOX.x, BOX.y, BOX.w, 36);
        c.fillRect(BOX.x, BOX.y + BOX.h - 32, BOX.w, 32);
        U.label(c, T('超音速 ', 'Supersonic ') + mach.toFixed(1) + T(' 馬赫｜多圈波前重疊成 ', ' Mach | Stacked shock cone θ = ') + thDeg + T('° 震波牆', '°'), BOX.x + BOX.w / 2, BOX.y + 20, COL.yellow, 18.5);
        U.label(c, T('亮點＝各圈聲波切齊相加的能量重疊區', 'Bright dots = constructive wave-energy pile-up'), BOX.x + BOX.w / 2, BOX.y + BOX.h - 15, COL.coral, 17.5);
      }
      c.restore();

      c.save();
      c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.34)';
      W5.rr(c, BOX.x, BOX.y, BOX.w, BOX.h, 12); c.stroke();
      c.fillStyle = 'rgba(11,26,21,0.82)';
      W5.rr(c, RBOX.x, RBOX.y, RBOX.w, RBOX.h, 12); c.fill(); c.stroke();
      c.restore();

      /* 右側即時數值面板（直式分式） */
      const rx = RBOX.x + RBOX.w / 2;
      WH.eq(c, 1, ['M = ', { f: ['|v_S|', 'v'] }, ' = ' + Math.abs(mach).toFixed(1)], rx, 56, COL.white, 19.5, { maxW: 254 });
      if (S.vs < V) {
        const fRec = S.f0 * (V + S.vo) / (V - S.vs);
        const ratio = fRec / S.f0;
        U.pill(c, 'f′ = ' + Math.round(fRec) + ' Hz', rx, 124, ratio > 1.01 ? COL.green : (ratio < 0.99 ? COL.coral : COL.teal), 23);
        WH.eq(c, 1, [{ f: ['f′', 'f₀'] }, ' = ' + ratio.toFixed(2) + '×'], rx, 186, COL.yellow, 20.5, { maxW: 250 });
        const pitchTxt = ratio > 1.01 ? T('音調升高（偏尖）', 'Higher pitch') : (ratio < 0.99 ? T('音調降低（低沉）', 'Lower pitch') : T('音調不變（f′ = f₀）', 'Unchanged pitch'));
        U.label(c, pitchTxt, rx, 246, COL.white, 20);
      } else if (S.vs === V) {
        U.pill(c, T('音障 M = 1.0', 'Sonic Barrier'), rx, 136, COL.coral, 22);
        U.label(c, 'λ′ = 0 ,  f′ → ∞', rx, 206, COL.yellow, 21, 'center', true);
      } else {
        const thDeg = (Math.asin(1 / mach) * 180 / Math.PI).toFixed(1);
        U.pill(c, 'θ = ' + thDeg + '°', rx, 124, COL.green, 23);
        WH.eq(c, 1, ['sin θ = ', { f: ['1', 'M'] }, ' = ' + (1 / mach).toFixed(2)], rx, 188, COL.yellow, 19.5, { maxW: 254 });
        U.label(c, T('震波圓錐音爆！', 'Shock-cone sonic boom!'), rx, 248, COL.coral, 20);
      }

      BAR.forEach(b => {
        const kx = X0 + (X1 - X0) * (S[b.key] - b.min) / (b.max - b.min);
        U.label(c, T(b.zh, b.en), 42, b.y, COL.white, 22, 'left');
        c.save(); c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(246,243,234,0.25)';
        c.beginPath(); c.moveTo(X0, b.y); c.lineTo(X1, b.y); c.stroke();
        c.strokeStyle = b.col; c.beginPath(); c.moveTo(X0, b.y); c.lineTo(kx, b.y); c.stroke();
        c.beginPath(); c.arc(kx, b.y, 20, 0, Math.PI * 2); c.fillStyle = b.col; c.fill();
        c.lineWidth = 3.5; c.strokeStyle = '#ffffff'; c.stroke(); c.restore();
        U.label(c, b.fmt(S[b.key]), 922, b.y, b.col, 22, 'right', true);
      });
    },
    pointer(S, type, x, y) {
      if (type === 'up') { S.drag = null; return false; }
      if (type === 'down') {
        const b = BAR.find(q => Math.abs(y - q.y) < 34 && x > X0 - 38 && x < X1 + 38);
        if (!b) return false;
        S.drag = b; setBar(S, b, x); return true;
      }
      if (S.drag) { setBar(S, S.drag, x); return true; }
      return false;
    },
    result(S) {
      if (S.vs === 680) {
        return '<div class="lw-big lw-ok">' +
          T('挑戰成功！v_S = 680 m/s = 2.0 馬赫，sin θ = ', 'Challenge cleared! v_S = 680 m/s = Mach 2.0 gives sin θ = ') +
          hFrac('340', '680') + ' = ' + hFrac('1', '2') +
          T(' ⇒ 馬赫錐半頂角 θ = 30.0° ✔', ' ⇒ Mach half-angle θ = 30.0° ✔') +
          '</div><div>' +
          T('也試試看比較「v_S = +170, v_O = 0（2.00 倍頻）」與「v_S = 0, v_O = +170（1.50 倍頻）」的不對稱差異！',
            'Also compare v_S = +170, v_O = 0 (2.00× f₀) vs. v_S = 0, v_O = +170 (1.50× f₀)!') +
          '</div>';
      }
      if (S.vs < V) {
        const fRec = S.f0 * (V + S.vo) / (V - S.vs);
        const numStr = '340 ' + (S.vo >= 0 ? '+ ' + S.vo : '− ' + (-S.vo));
        const denStr = '340 ' + (S.vs >= 0 ? '− ' + S.vs : '+ ' + (-S.vs));
        return '<div class="lw-big lw-c">f′ = ' + S.f0 + ' × ' + hFrac(numStr, denStr) + ' = ' + Math.round(fRec) + ' Hz</div><div>' +
          T('試試把 v_S 設為 +170、v_O 設為 −170（兩者同向同速一前一後運動），觀察分子分母相等時頻率變回 f₀！',
            'Try setting v_S = +170 and v_O = −170 (same direction, equal speed) to see f\' return to f₀!') +
          '</div>';
      }
      const mach = S.vs / V;
      return '<div class="lw-big lw-c">' + T('超音速飛行 M = ', 'Supersonic M = ') + hFrac(S.vs, '340') + ' = ' + mach.toFixed(1) + '</div><div>' +
        T('把波源繼續往右拉到 +680 m/s（2.0 馬赫），完成 θ = 30° 馬赫錐挑戰！',
          'Drag v_S all the way to +680 m/s (Mach 2.0) to hit exact θ = 30°!') +
        '</div>';
    },
    snapshot: S => ({ vs: S.vs, vo: S.vo, f0: S.f0 })
  });
})();
