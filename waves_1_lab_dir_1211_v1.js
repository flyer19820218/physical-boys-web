/* waves_1_lab_dir_1211_v1.js ｜ 動手做：換一個波向，自己判斷四個介質點下一刻往上還是往下 */
(function () {
  'use strict';
  if (!window.M4Lab) return;
  const { make, T, U, COL } = M4Lab;
  const X0 = 60, X1 = 900, LAM = 340, A = 105, Y0 = 290, K = 2 * Math.PI / LAM, NAMES = ['P', 'Q', 'R', 'S'];
  const yup = (x, S, shift) => A * Math.sin(K * (x - X0 - (shift || 0)) + S.phi);
  /* 波往右(+1)：cos<0 的點往上；往左(-1)：cos>0 的點往上 */
  const truth = (x, S) => (-S.dir * Math.cos(K * (x - X0) + S.phi)) > 0 ? 1 : -1;
  function deal(S) {
    for (let guard = 0; guard < 200; guard++) {
      S.dir = Math.random() < 0.5 ? 1 : -1; S.phi = Math.random() * Math.PI * 2;
      const pts = [160, 350, 560, 760].map(x => x + Math.round(Math.random() * 60 - 30));
      if (pts.every(x => Math.abs(Math.cos(K * (x - X0) + S.phi)) > 0.6) && new Set(pts.map(x => truth(x, S))).size === 2) { S.pts = pts; break; }
    }
    if (!S.pts) { S.phi = 0; S.dir = 1; S.pts = [145, 230, 400, 570]; }
    S.ans = [0, 0, 0, 0]; S.checked = false;
  }
  const right = S => S.pts.filter((x, i) => S.ans[i] === truth(x, S)).length;
  make({
    key: 'dir', tab: 'tab5',
    titleZh: '動手做：換你判斷', titleEn: 'Try it: your call',
    subZh: '先看波往哪邊傳，再點每個介質點，把箭頭切成往上或往下。', subEn: 'Check the wave direction, then tap each point to set its arrow up or down.',
    tipZh: '波的方向會換，不能背答案：先想像整個波形往前移一點點。', tipEn: 'The direction changes each time: picture the whole shape shifting a little.',
    init() { const S = {}; deal(S); return S; },
    controls(S) {
      return [{ kind: 'buttons', items: [
        { id: 'dirCheck', zh: '✔ 檢查答案', en: '✔ Check', on() { S.checked = true; }, disabled: () => S.checked || S.ans.indexOf(0) >= 0 },
        { id: 'dirNext', zh: '↻ 換一題', en: '↻ New problem', on() { S.pts = null; deal(S); } }
      ] }];
    },
    step() { return false; },
    draw(c, S) {
      const ax = S.dir > 0 ? [360, 600] : [600, 360];
      U.label(c, S.dir > 0 ? T('波往右傳', 'Wave moves right') : T('波往左傳', 'Wave moves left'), 480, 46, COL.yellow, 28);
      c.strokeStyle = c.fillStyle = COL.yellow; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(ax[0], 90); c.lineTo(ax[1] - 18 * S.dir, 90); c.stroke();
      c.beginPath(); c.moveTo(ax[1], 90); c.lineTo(ax[1] - 26 * S.dir, 74); c.lineTo(ax[1] - 26 * S.dir, 106); c.closePath(); c.fill();
      c.setLineDash([6, 7]); c.strokeStyle = 'rgba(246,243,234,.3)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X1, Y0); c.stroke(); c.setLineDash([]);
      const path = shift => { c.beginPath(); for (let x = X0; x <= X1; x += 3) { const y = Y0 - yup(x, S, shift); x === X0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); };
      c.strokeStyle = COL.white; c.lineWidth = 4; path(0);
      if (S.checked) { c.strokeStyle = COL.teal; c.lineWidth = 3; c.setLineDash([10, 8]); path(S.dir * 34); c.setLineDash([]); }
      S.pts.forEach((x, i) => {
        const y = Y0 - yup(x, S), d = S.ans[i], ok = d === truth(x, S);
        if (d) U.arrow(c, x, y, x, y - d * 70, S.checked ? (ok ? COL.green : COL.coral) : COL.yellow, 7);
        c.beginPath(); c.arc(x, y, 12, 0, Math.PI * 2); c.fillStyle = '#ff5a4d'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
        U.label(c, NAMES[i], x - 28, y, COL.white, 28);
        c.setLineDash([3, 6]); c.strokeStyle = 'rgba(246,243,234,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, 458); c.stroke(); c.setLineDash([]);
        U.pill(c, NAMES[i] + (d === 1 ? ' ↑' : d === -1 ? ' ↓' : ' ？') + (S.checked ? (ok ? ' ✓' : ' ✗') : ''), x, 482, S.checked ? (ok ? COL.green : COL.coral) : (d ? COL.yellow : COL.dim), 28);
      });
      if (S.checked) U.label(c, T('虛線＝下一刻的波形', 'Dashed = the wave a moment later'), 480, 524, COL.teal, 22);
    },
    pointer(S, type, x) {
      if (type !== 'down' || S.checked) return false;
      let best = -1, bd = 80;
      S.pts.forEach((p, i) => { if (Math.abs(p - x) < bd) { bd = Math.abs(p - x); best = i; } });
      if (best < 0) return false;
      S.ans[best] = S.ans[best] === 1 ? -1 : 1; return true;
    },
    result(S) {
      if (!S.checked) return '<div class="lw-big lw-y">' + T('已選 ' + S.ans.filter(a => a).length + '／4 個點', S.ans.filter(a => a).length + ' / 4 points set') + '</div>';
      const n = right(S);
      return n === 4 ? '<div class="lw-big lw-ok">' + T('4 個全對！', 'All 4 correct!') + '</div>'
        : '<div class="lw-big lw-bad">' + T('答對 ' + n + '／4。看虛線在紅點的上面還是下面。', n + ' / 4. Is the dashed line above or below each red point?') + '</div>';
    },
    snapshot: S => ({ dir: S.dir, ans: S.ans.slice(), checked: S.checked })
  });
})();
