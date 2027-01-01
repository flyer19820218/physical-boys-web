/* ==================================================================
   work_4_person_0101_v1.js ｜ 本課唯一的人物：分頁四爬樓梯（window.W4.Person.climb）
   老師 2027-01-01：推、拉、提東西的人物全部拿掉，力用箭頭表示；爬樓梯保留。
   ================================================================== */
(function (W4) {
  'use strict';
  const { ss, lerp, cl } = W4, P = W4.Person = {};
  /* 雙手自然擺動：ph＝步伐相位（0 時近側腳在最前面） */
  function swing(p, ph, amp, up) {
    const H = p.hip, f = Math.cos(ph), y = H[1] + 9 - up;
    const one = (s, far) => N2M.loose(H[0] + 5 + s * amp + (far ? 4 : 0), y - (s > 0 ? 9 : 2) * Math.abs(s) * amp / 22, 1.36 - 0.42 * s * Math.min(1.5, amp / 22) - up * 0.02, far);
    p.handN = one(-f, false); p.handF = one(f, true); return p;
  }
  /* 不等高的落腳點：P＝依序的落腳 x（兩腳輪流），h(x)＝該處的地面高度；回傳 footN／footF */
  function feet(d, P, h, o) {
    const fr = o.front, bk = o.back, out = [];
    for (let f = 0; f < 2; f++) {
      let j = f; while (j + 2 < P.length && d >= P[j + 2] - fr) j += 2;
      const last = j + 2 >= P.length, land = last ? 1e9 : P[j + 2] - fr, e = Math.min(P[j] + bk, land - 34), h0 = h(P[j]);
      if (d <= e) { const k = cl((d - P[j] + fr) / (fr + bk)); out.push({ x: P[j], a: last ? 0 : 0.5 * ss((k - 0.55) / 0.45), lift: h0 }); continue; }
      const w = cl((d - e) / (land - e)), h1 = h(P[j + 2]);
      out.push({ x: lerp(P[j], P[j + 2], ss(w)), a: 0.5 * (1 - ss(w / 0.75)), lift: lerp(h0, h1, ss(w / 0.62)) + 9 * Math.sin(Math.PI * w) });
    }
    return out;
  }
  const draw = (c, p) => N2M.draw(c, p);

  /* 爬樓梯：腳一階一階踩在踏面上；t 越小跑得越用力 */
  P.climb = function (c, o) {
    const { X, GY, SC, RUN, RISE, N, prog, t, april } = o;
    const RL = RUN / SC, HL = RISE / SC, d = prog * N * RL, lv = x => Math.max(0, Math.min(N, Math.round(x / RL))) * HL, Pt = [-9, 9]; for (let k = 1; k <= N; k++) Pt.push(k * RL); Pt.push(N * RL + 16);
    const f = feet(d, Pt, lv, { front: 27, back: 36 }), go = Math.min(ss(d / 40), ss((N * RL - d) / 40)), q = d / RL, i = Math.floor(q), fast = cl((24 - t) / 12) * go;
    const y = (i + lerp(q - i, ss(q - i), 0.35)) * HL, ph = Math.PI * (d + 27) / RL, done = prog >= 1;
    const p = { x: X, y: GY, sc: SC, april, shadow: false, hip: [d + 3 * go, -y - lerp(117, 96, go)], lean: lerp(0.02, lerp(0.16, 0.32, fast), go), curve: 0.08, head: -0.03 * go, footN: f[0], footF: f[1], gaze: [0.4, -0.2 * go], tail: -0.1 - 0.25 * fast + 0.12 * Math.sin(ph) * go,
      face: done ? 'happy' : fast > 0.4 ? 'effort' : 'calm', sweat: done ? 0 : fast * cl(prog * 2), blink: N2M.blink(d / 260) };
    if (prog <= 0) { p.footN = { x: -9, a: 0, lift: 0 }; p.footF = { x: 9, a: 0, lift: 0 }; }
    swing(p, ph + Math.PI, 20 * go + 10 * fast, 26 * fast);
    if (go < 0.05) { p.handN = N2M.loose(p.hip[0] - 5, p.hip[1] + 11, 1.38); p.handF = N2M.loose(p.hip[0] + 17, p.hip[1] + 9, 1.34, true); }
    draw(c, p);
  };
})(window.W4);
