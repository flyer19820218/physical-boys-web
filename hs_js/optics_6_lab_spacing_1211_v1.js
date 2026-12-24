/* optics_6_lab_spacing_1211_v1.js ｜ 動手做：自己調波長、兩縫距離、屏幕距離，看亮帶間距 Δy＝λL/d */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OW) return;
  const { make, T, U, COL } = M4Lab;
  const SC = { x: 40, y: 60, w: 880, h: 150 }, PX_PER_MM = 13;   /* 屏幕畫面：中央在正中間，1 mm＝13 px（全寬約 68 mm） */
  // 最多兩位小數、至少一位（3.25、6.0），和上面的步驟動畫寫法一致
  const fmtDy = v => { const t = v.toFixed(2); return t.endsWith('0') ? t.slice(0, -1) : t; };
  const BAR = [
    { key: 'nm', y: 318, min: 400, max: 700, step: 10, zh: '波長 λ（顏色）', en: 'Wavelength λ', fmt: v => v.toFixed(0) + ' nm' },
    { key: 'd', y: 396, min: 0.10, max: 0.50, step: 0.05, zh: '兩縫距離 d', en: 'Slit gap d', fmt: v => v.toFixed(2) + ' mm' },
    { key: 'L', y: 474, min: 1.0, max: 3.0, step: 0.5, zh: '屏幕距離 L', en: 'Screen L', fmt: v => v.toFixed(1) + ' m' }
  ];
  const X0 = 300, X1 = 720;
  const spacingMM = S => OW.spacing(S.nm * 1e-9, S.L, S.d * 1e-3) * 1000;
  function set(S, b, x) {
    const f = U.clamp((x - X0) / (X1 - X0), 0, 1);
    S[b.key] = +(b.min + Math.round(f * (b.max - b.min) / b.step) * b.step).toFixed(3);
  }
  make({
    key: 'spacing', tab: 'tab4',
    titleZh: '動手做：把亮帶拉開', titleEn: 'Try it: spread the fringes',
    subZh: '拖三根桿子，看條紋怎麼變。一次只動一根，比較清楚。', subEn: 'Drag the three bars. Change one at a time.',
    tipZh: '挑戰：讓亮帶間距剛好是 6.0 mm。你找得到幾種組合？', tipEn: 'Challenge: make the spacing exactly 6.0 mm. How many ways can you find?',
    touchNone: true,
    init() { return { nm: 650, d: 0.30, L: 1.5, drag: null }; },
    controls() { return []; },
    step() { return false; },
    draw(c, S) {
      const dy = spacingMM(S), rgb = OW.lightRGB(S.nm), mid = SC.x + SC.w / 2;
      OW.fringes(c, { x: SC.x, y: SC.y, w: SC.w, h: SC.h, rgb, I: p => OW.doubleI(p / PX_PER_MM, dy) });
      U.label(c, T('屏幕正面', 'Screen, front view'), SC.x, 34, COL.dim, 22, 'left');
      U.pill(c, 'Δy = ' + fmtDy(dy) + ' mm', 640, 32, COL.yellow, 28, 'center', true);
      /* 中央兩條亮帶中心之間的尺寸線 */
      const x1 = mid + dy * PX_PER_MM, yy = SC.y + SC.h + 22;
      c.strokeStyle = COL.yellow; c.lineWidth = 4; c.beginPath();
      c.moveTo(mid, yy); c.lineTo(x1, yy); c.moveTo(mid, yy - 12); c.lineTo(mid, yy + 12); c.moveTo(x1, yy - 12); c.lineTo(x1, yy + 12); c.stroke();
      U.label(c, 'Δy', x1 + 30, yy, COL.yellow, 24, 'center', true);
      BAR.forEach(b => {
        const kx = X0 + (X1 - X0) * (S[b.key] - b.min) / (b.max - b.min), col = b.key === 'nm' ? 'rgb(' + rgb.join(',') + ')' : COL.teal;
        U.label(c, T(b.zh, b.en), 40, b.y, COL.white, 22, 'left');
        c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(246,243,234,.28)';
        c.beginPath(); c.moveTo(X0, b.y); c.lineTo(X1, b.y); c.stroke();
        c.strokeStyle = col; c.beginPath(); c.moveTo(X0, b.y); c.lineTo(kx, b.y); c.stroke();
        c.beginPath(); c.arc(kx, b.y, 22, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke();
        U.label(c, b.fmt(S[b.key]), 920, b.y, COL.yellow, 24, 'right', true);
      });
    },
    pointer(S, type, x, y) {
      if (type === 'up') { S.drag = null; return false; }
      if (type === 'down') { const b = BAR.find(q => Math.abs(y - q.y) < 36 && x > X0 - 40 && x < X1 + 40); if (!b) return false; S.drag = b; set(S, b, x); return true; }
      if (S.drag) { set(S, S.drag, x); return true; }
      return false;
    },
    result(S) {
      const dy = spacingMM(S), hit = Math.abs(dy - 6) < 0.05;
      return '<div class="lw-big ' + (hit ? 'lw-ok' : 'lw-c') + '">' + (hit ? T('剛好 6.0 mm！', 'Exactly 6.0 mm!') : 'Δy = λL ÷ d = ' + fmtDy(dy) + ' mm') + '</div><div>' +
        T('λ 或 L 變大，亮帶變開；d 變大，亮帶變密。', 'Larger λ or L spreads the fringes; larger d packs them closer.') + '</div>';
    },
    snapshot: S => ({ nm: S.nm, d: S.d, L: S.L })
  });
})();
