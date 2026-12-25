/* hs_chem_22：半反應法配平 Cu₂S + NO₃⁻（酸性）（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, TAU, clamp, ph, lerp, rgba, fade, fitText, line, vec, dot, ball, electron, box, chip, frame, mount} = C22;
  const WT = '#a9bcff', INK = '#0d201a', PY = [74, 266], PH = 184;
  /* 每種粒子：式子、顏色 */
  const F = {
    cu2s: ['Cu₂S', w], cu: ['Cu²⁺', w], so4: ['SO₄²⁻', w], no3: ['NO₃⁻', w], no: ['NO', w],
    h2o: ['H₂O', WT], h: ['H⁺', k], e: ['e⁻', b]
  };
  /* 項：[代號, 係數, 最終係數（決定寬度）, 出現量] */
  const T = (key, n = 1, N = n, a = 1) => ({key, n, N, a});
  const str = (t, n) => (n > 1 ? n : '') + F[t.key][0];
  const width = (c, s, size) => {
    c.save(); c.font = '700 ' + size + 'px "Noto Sans TC","JetBrains Mono",Arial,"Heiti TC",sans-serif';
    const v = c.measureText(s).width; c.restore(); return v;
  };
  const PLUS = 34, ARR = 74;
  /* 排一列式子（置中）；新的一項由 a 0→1 把位置撐開 */
  function lay(c, Ls, Rs, cz, size = 28, cx = 480) {
    const at = {}, plus = [];
    let x = 0, arrow;
    [Ls, Rs].forEach((side, i) => {
      side.forEach((t, j) => {
        if (j) { plus.push([x + PLUS * t.a / 2, t.a]); x += PLUS * t.a; }
        const wd = width(c, str(t, t.N), size) + 22;
        at[(i ? 'R' : 'L') + t.key] = {t, x: x + wd * t.a / 2, z: cz, wd, size};
        x += wd * t.a;
      });
      if (!i) { arrow = x; x += ARR; }
    });
    const off = cx - x / 2;
    Object.values(at).forEach(q => { q.x += off; });
    return {at, plus: plus.map(q => [q[0] + off, q[1]]), arrow: arrow + off, z: cz, size};
  }
  function tile(c, q, x = q.x, z = q.z, hot = 0) {
    const [, col] = F[q.t.key], a = q.t.a, ht = q.size + 16, wd = q.wd * Math.max(a, 0.2);
    fade(c, a, () => {
      box(c, x - wd / 2, z - ht / 2, wd, ht, hot > 0.05 ? y : rgba(col, 0.65), hot > 0.05 ? '#2c4a35' : '#1b443a', 8, hot > 0.05 ? 3.5 : 2);
      /* 還沒有積木落進來（0 顆）時，式子只留淡影 */
      if (a > 0.7) fade(c, q.t.n ? 1 : 0.3, () => fitText(c, str(q.t, q.t.n), x, z + 1, q.size, col, 300));
    });
  }
  function signs(c, L) {
    L.plus.forEach(([x, a]) => fade(c, a, () => fitText(c, '+', x, L.z, L.size, d, 40)));
    vec(c, L.arrow + 14, L.z, L.arrow + ARR - 14, L.z, w, 4);
  }
  function eq(c, L) { signs(c, L); Object.values(L.at).forEach(q => tile(c, q)); }

  /* 上（0）氧化、下（1）還原的面板 */
  const NAME = i => (i ? tr('還原', 'Reduction') : tr('氧化', 'Oxidation'));
  function panel(c, i) {
    const col = i ? g : o;
    box(c, 24, PY[i], 912, PH, rgba(col, 0.55), 'rgba(19,53,46,0.6)', 14, 2);
    chip(c, NAME(i), tr(74, 106), PY[i] + 25, col, 24);
  }
  /* 帳本：每格上方是項目，下方是「左＝右」。charge 格帶正負號 */
  const sg = v => (v > 0 ? '+' + v : v < 0 ? '−' + -v : '0');
  function ledger(c, z, cells, hot) {
    const W0 = tr(118, 118), wd = (880 - W0) / cells.length;
    fitText(c, tr('帳本', 'Tally'), 40 + W0 / 2, z + 18, 22, d, W0);
    fitText(c, tr('左 ｜ 右', 'L | R'), 40 + W0 / 2, z + 48, 22, d, W0);
    cells.forEach(([name, l, r], i) => {
      const x = 40 + W0 + wd * i, ok = l === r, col = ok ? g : o, ch = name === 'q', cx = x + wd / 2;
      box(c, x + 4, z, wd - 8, 66, hot === name ? y : rgba(d, 0.35), hot === name ? 'rgba(60,70,40,0.55)' : 'rgba(11,26,21,0.6)', 8, hot === name ? 3 : 1.5);
      fitText(c, ch ? tr('電荷', 'Charge') : name, cx, z + 18, 22, hot === name ? y : w, wd - 16);
      const f = ch ? sg : String, gp = wd < 135 ? 13 : 18, sz = wd < 135 ? 24 : 26;
      fitText(c, f(l), cx - gp, z + 48, sz, col, 60, 'right');
      fitText(c, ok ? '=' : '≠', cx, z + 48, sz, col, 30);
      fitText(c, f(r), cx + gp, z + 48, sz, col, 60, 'left');
    });
  }
  const LZ = i => PY[i] + 109, EZ = i => PY[i] + 74;

  /* 一顆一顆的小積木 */
  function unit(c, key, x, z) {
    if (key === 'e') return electron(c, x, z, 9);
    if (key === 'h') {
      dot(c, x, z, k, 9); line(c, x - 5, z, x + 5, z, INK, 2.5); line(c, x, z - 5, x, z + 5, INK, 2.5); return;
    }
    dot(c, x - 8, z + 6, w, 5); dot(c, x + 8, z + 6, w, 5); dot(c, x, z - 1, o, 8.5);
  }
  /* 一批 N 顆從 [t0, t1] 依序起飛；回傳已落進積木的顆數 */
  const DUR = 0.075;
  const qOf = (p, i, N, t0, t1) => ph(p, t0 + (t1 - t0 - DUR) * (N > 1 ? i / (N - 1) : 0), t0 + (t1 - t0 - DUR) * (N > 1 ? i / (N - 1) : 0) + DUR);
  const landed = (p, N, t0, t1) => { let s = 0; for (let i = 0; i < N; i++) if (qOf(p, i, N, t0, t1) >= 1) s++; return s; };
  function supply(c, p, u, key, N, t0, t1, left, z, q) {
    const gap = key === 'h2o' ? 30 : 22, x0 = left ? tr(150, 200) : 908 - (N - 1) * gap;
    /* 離目標近的先走，隊伍不互相穿越；從積木後方落進去 */
    const xs = Array.from({length: N}, (_, i) => x0 + i * gap).sort((A, B) => Math.abs(A - q.x) - Math.abs(B - q.x));
    fade(c, ph(p, t0 - 0.1, t0 - 0.03), () => xs.forEach((sx, i) => {
      const s = qOf(p, i, N, t0, t1), m = 1 - s, sz = z + (s ? 0 : 2 * Math.sin(u * 3 + sx * 0.03));
      if (s < 1) unit(c, key, m * m * sx + (1 - m * m) * q.x, m * m * sz + 2 * s * m * (z + 6) + s * s * q.z);
    }));
  }
  /* 有積木正在落進來時，那一格亮黃框 */
  const glowBox = (c, p, t0, t1, q) => { if (p > t0 + DUR && p < t1 + 0.02) box(c, q.x - q.wd / 2, q.z - q.size / 2 - 8, q.wd, q.size + 16, y, null, 8, 3); };
  /* 面板標題列的說明：補左邊時寫在右側，補右邊時寫在左側 */
  function note(c, i, left, s, a, max) {
    fade(c, a, () => left ? fitText(c, s, 910, PY[i] + 25, 24, y, max || 470, 'right')
      : fitText(c, s, tr(130, 196), PY[i] + 25, 24, y, max || 370, 'left'));
  }

  /* 1. 拆成兩半 */
  function s1(c, p) {
    const mv = ph(p, 0.32, 0.5), tw = ph(p, 0.52, 0.6), res = ph(p, 0.62, 0.7), two = tw > 0.5 ? 2 : 1;
    const A = lay(c, [T('cu2s'), T('no3')], [T('cu', 1, 2), T('so4'), T('no')], 235, 32);
    const O = lay(c, [T('cu2s')], [T('cu', two, 2), T('so4')], EZ(0), 30);
    const R = lay(c, [T('no3')], [T('no')], EZ(1), 30);
    fade(c, mv, () => { panel(c, 0); panel(c, 1); });
    fade(c, 1 - ph(p, 0.3, 0.36), () => {
      signs(c, A);
      fitText(c, tr('先標氧化數，看誰變了', 'Mark oxidation numbers: which ones change?'), 480, 145, 26, d, 860);
      fitText(c, tr('（酸性溶液，還沒配平）', '(acidic solution, not balanced yet)'), 480, 345, 24, d, 860);
    });
    fade(c, ph(p, 0.46, 0.54), () => { signs(c, O); signs(c, R); });
    const tag = {cu2s: ['Cu +1, S −2', w], cu: ['Cu +2', o], so4: ['S +6', o], no3: ['N +5', w], no: ['N +2', g]};
    [['Lcu2s', O], ['Rcu', O], ['Rso4', O], ['Lno3', R], ['Rno', R]].forEach(([q, L]) => {
      const s = A.at[q], e = L.at[q], x = lerp(s.x, e.x, mv), z = lerp(s.z, e.z, mv), K = tag[e.t.key];
      tile(c, {...e, size: lerp(32, 30, mv), wd: lerp(s.wd, e.wd, mv)}, x, z, q === 'Rcu' ? tw * (1 - ph(p, 0.62, 0.68)) : 0);
      fade(c, ph(p, 0.06, 0.14), () => fitText(c, K[0], x, z + 42, 24, K[1], 170));
    });
    note(c, 0, false, tr('Cu 有 2 個，所以寫 2Cu²⁺', 'Two Cu atoms, so write 2Cu²⁺'), tw, 640);
    fade(c, res, () => {
      chip(c, tr('Cu：+1 → +2，每個升 1', 'Cu: +1 → +2, up 1 each'), 270, PY[0] + 154, o, 24);
      chip(c, tr('S：−2 → +6，升 8', 'S: −2 → +6, up 8'), 670, PY[0] + 154, o, 24);
      chip(c, tr('N：+5 → +2，降 3', 'N: +5 → +2, down 3'), 480, PY[1] + 154, g, 24);
    });
    frame(c, tr('步驟 1：依氧化數拆成兩半', 'Step 1: split by oxidation number'),
      tr('升的歸氧化，降的歸還原', 'Up goes to oxidation; down goes to reduction'), ph(p, 0.7, 0.78));
  }

  /* 2～4 共用：上半先補、下半再補。ox / re＝[代號, 顆數] */
  const TO = [0.16, 0.46], TR = [0.6, 0.73];
  function fill(c, p, u, key, NO, NR, txt, title, foot, hot, after) {
    const st = {h2o: 2, h: 3, e: 4}[key];
    const no = landed(p, NO, ...TO), nr = landed(p, NR, ...TR), ao = ph(p, 0.05, 0.11), ar = ph(p, 0.5, 0.56);
    /* 目前各項的顆數（前面步驟補好的直接是滿的） */
    const val = (q, N, n) => { const s = {h2o: 2, h: 3, e: 4}[q]; return s < st ? N : s === st ? n : 0; };
    const oW = val('h2o', 4, no), oH = val('h', 8, no), oE = val('e', 10, no), rW = val('h2o', 2, nr), rH = val('h', 4, nr), rE = val('e', 3, nr);
    const add = (q, n, N, a) => { const s = {h2o: 2, h: 3, e: 4}[q]; return s > st ? [] : [T(q, n, N, s === st ? a : 1)]; };
    const O = lay(c, [T('cu2s'), ...add('h2o', oW, 4, ao)], [T('cu', 2), T('so4'), ...add('h', oH, 8, ao), ...add('e', oE, 10, ao)], EZ(0));
    const R = lay(c, [T('no3'), ...add('h', rH, 4, ar), ...add('e', rE, 3, ar)], [T('no'), ...add('h2o', rW, 2, ar)], EZ(1));
    panel(c, 0); panel(c, 1);
    ledger(c, LZ(0), [['Cu', 2, 2], ['S', 1, 1], ['O', oW, 4], ['H', 2 * oW, oH], ['q', 0, 4 - 2 + oH - oE]], hot);
    ledger(c, LZ(1), [['N', 1, 1], ['O', 3, 1 + rW], ['H', rH, 2 * rW], ['q', -1 + rH - rE, 0]], hot);
    const lo = key === 'h2o', lr = !lo;
    note(c, 0, lo, txt[0], ph(p, 0.04, 0.1)); note(c, 1, lr, txt[1], ph(p, 0.48, 0.54));
    supply(c, p, u, key, NO, ...TO, lo, PY[0] + 25, O.at[(lo ? 'L' : 'R') + key]);
    supply(c, p, u, key, NR, ...TR, lr, PY[1] + 25, R.at[(lr ? 'L' : 'R') + key]);
    eq(c, O); eq(c, R);
    glowBox(c, p, ...TO, O.at[(lo ? 'L' : 'R') + key]); glowBox(c, p, ...TR, R.at[(lr ? 'L' : 'R') + key]);
    if (after) {
      fade(c, ph(p, 0.47, 0.52), () => fitText(c, after[0], 910, PY[0] + 25, 24, w, 370, 'right'));
      fade(c, ph(p, 0.74, 0.79), () => fitText(c, after[1], tr(150, 200), PY[1] + 25, 24, w, 330, 'left'));
    }
    frame(c, title, foot, ph(p, 0.75, 0.82));
  }
  const s2 = (c, p, u) => fill(c, p, u, 'h2o', 4, 2,
    [tr('右邊有 4 個 O → 左邊補 4H₂O', '4 O on the right → add 4H₂O left'), tr('左邊多 2 個 O → 右邊補 2H₂O', 'Left has 2 extra O → add 2H₂O right')],
    tr('步驟 2：用 H₂O 補氧', 'Step 2: balance O with H₂O'), tr('O 平了，但 H 還沒平', 'O is balanced, but H is not yet'), 'O');
  const s3 = (c, p, u) => fill(c, p, u, 'h', 8, 4,
    [tr('左邊有 8 個 H → 補 8H⁺', '8 H on the left → add 8H⁺'), tr('右邊有 4 個 H → 左邊補 4H⁺', '4 H on the right → add 4H⁺ left')],
    tr('步驟 3：用 H⁺ 補氫', 'Step 3: balance H with H⁺'), tr('原子都平了，剩下電荷還沒平', 'All atoms are balanced; charge is not yet'), 'H');
  const s4 = (c, p, u) => fill(c, p, u, 'e', 10, 3,
    [tr('右邊是 +10 → 補 10e⁻', 'Right is +10 → add 10e⁻'), tr('左邊是 +3 → 左邊補 3e⁻', 'Left is +3 → add 3e⁻ left')],
    tr('步驟 4：用電子補電荷', 'Step 4: balance charge with electrons'), tr('氧化放出 10e⁻，還原吃進 3e⁻', 'Oxidation releases 10e⁻; reduction takes in 3e⁻'), 'q',
    [tr('Cu 升 2×1，S 升 8：共 10', 'Cu up 2×1, S up 8: total 10'), tr('N 降 3：剛好 3 顆', 'N drops by 3: match')]);

  /* 5. 合併 */
  function strike(c, x, X, z, q, h = 15) {
    if (q <= 0) return;
    line(c, x, z + h, lerp(x, X, q), lerp(z + h, z - h, q), INK, 6);
    line(c, x, z + h, lerp(x, X, q), lerp(z + h, z - h, q), y, 3);
  }
  function s5(c, p) {
    const m = ph(p, 0.05, 0.16), fo = m > 0.5 ? 3 : 1, fr = m > 0.5 ? 10 : 1, Z1 = 126, Z2 = 224, Z3 = 322, H1 = 82, H2 = 175; /* H1、H2：兩式上方的標籤列 */
    const ce = ph(p, 0.2, 0.28), cw = ph(p, 0.34, 0.42), ch = ph(p, 0.48, 0.56), dn = ph(p, 0.62, 0.74);
    const A = lay(c, [T('cu2s', fo, 3), T('h2o', 4 * fo, 12)], [T('cu', 2 * fo, 6), T('so4', fo, 3), T('h', 8 * fo, 24), T('e', 10 * fo, 30)], Z1, 26);
    const B = lay(c, [T('no3', fr, 10), T('h', 4 * fr, 40), T('e', 3 * fr, 30)], [T('no', fr, 10), T('h2o', 2 * fr, 20)], Z2, 26);
    chip(c, NAME(0), tr(74, 106), H1, o, 24);
    chip(c, NAME(1), tr(74, 106), H2, g, 24);
    fade(c, m, () => { chip(c, '×3', tr(150, 220), H1, y, 24); chip(c, '×10', tr(156, 226), H2, y, 24); });
    const on = (s, t) => ph(p, s - 0.03, s) * (1 - ph(p, t, t + 0.02));
    const hE = on(0.19, 0.3), hW = on(0.35, 0.44), hH = on(0.49, 0.58), hot = {e: hE, h2o: hW, h: hH};
    [A, B].forEach(L => {
      signs(c, L);
      Object.values(L.at).forEach(q => {
        const gone = L === A ? {e: ce, h2o: cw, h: ch}[q.t.key] : {e: ce}[q.t.key];
        fade(c, 1 - 0.4 * (gone || 0) * (1 - (hot[q.t.key] || 0)), () => tile(c, q, q.x, q.z, p < 0.18 ? m * (1 - ph(p, 0.15, 0.18)) : hot[q.t.key] || 0));
      });
    });
    const full = (q, s) => strike(c, q.x - q.wd / 2 + 4, q.x + q.wd / 2 - 4, q.z, s);
    full(A.at.Re, ce); full(B.at.Le, ce); full(A.at.Lh2o, cw); full(A.at.Rh, ch);
    /* 沒有全部消掉的：只劃掉係數，下方寫剩幾個 */
    [[B.at.Rh2o, cw, '20', '20 − 12 = 8', WT], [B.at.Lh, ch, '40', '40 − 24 = 16', k]].forEach(([q, s, n, t, col]) => {
      const x = q.x - q.wd / 2 + 7;
      strike(c, x, x + width(c, n, 26) + 7, q.z, s, 9);
      fade(c, ph(s, 0.7, 1), () => chip(c, t, q.x, 267, col, 24));
    });
    /* 正在做什麼 */
    const say = (s, a) => fade(c, a, () => fitText(c, s, 910, H2, 24, y, 600, 'right'));
    say(tr('上式乘 3、下式乘 10，電子都是 30e⁻', 'Top ×3, bottom ×10: both have 30e⁻'), ph(p, 0.04, 0.08) * (1 - ph(p, 0.15, 0.17)));
    say(tr('兩邊都有 30e⁻：全部消去', '30e⁻ on both sides: cancel all'), hE);
    say(tr('兩邊都有 12H₂O：消去 12 個', '12H₂O on both sides: cancel 12'), hW);
    say(tr('兩邊都有 24H⁺：消去 24 個', '24H⁺ on both sides: cancel 24'), hH);
    say(tr('剩下的加在一起', 'Add up what is left'), ph(p, 0.6, 0.63));
    /* 剩下的落到總反應式 */
    const S = lay(c, [T('cu2s', 3), T('no3', 10), T('h', 16)], [T('cu', 6), T('so4', 3), T('no', 10), T('h2o', 8)], Z3, 24);
    box(c, 16, 292, 928, 60, dn > 0 ? y : rgba(d, 0.35), dn > 0 ? 'rgba(60,70,40,0.45)' : null, 14, 2.5);
    fade(c, 1 - ph(p, 0.58, 0.61), () => fitText(c, tr('總反應式', 'Overall equation'), 480, Z3, 24, d, 600));
    fade(c, dn, () => signs(c, S));
    if (dn > 0) Object.entries(S.at).forEach(([id, q]) => {
      const s = (id === 'Lh' || id === 'Rh2o' ? B : A.at[id] ? A : B).at[id];
      fade(c, ph(dn, 0, 0.15), () => tile(c, q, lerp(s.x, q.x, dn), lerp(s.z, q.z, dn)));
    });
    /* 兩式合計：兩邊同時減去一樣的東西，所以一路都相等 */
    const xe = ce > 0.9, xw = cw > 0.9, xh = ch > 0.9;
    const nO = 4 * fo + 3 * fr - (xw ? 12 : 0), nH = 8 * fo + 4 * fr - (xw ? 24 : 0) - (xh ? 24 : 0), nq = (xe ? 30 : 0) - (xh ? 24 : 0);
    ledger(c, 374, [['Cu', 2 * fo, 2 * fo], ['S', fo, fo], ['N', fr, fr], ['O', nO, nO], ['H', nH, nH], ['q', nq, nq]], p > 0.74 ? 'q' : '');
    frame(c, tr('步驟 5：電子數相同，兩式相加', 'Step 5: match electrons, then add'),
      tr('原子、電荷兩邊都相等，配平完成', 'Atoms and charge match on both sides: balanced'), ph(p, 0.77, 0.84));
  }

  const S = [s1, s2, s3, s4, s5];
  mount('half', (c, {n, p, u}) => S[n - 1](c, p, u), [10, 11, 11, 11, 12]);
})();
