/* hs_phy_35 分頁 5：壓力與熔點、熱的傳播（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, clamp, phase, lerp, rgba, fitText, line, vec, box, circ} = P35;
  const {ease, mix} = W5, TAU = Math.PI * 2, STOP = 0.85;
  const ICE = '#cfeaf5', WATER = '#2f8fe0', COLD = '#2f7fd6', HOT = '#ff5a3c';
  const ph = (p, a, z) => ease(phase(p, a, z));

  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 46, 28, w, 700);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }

  /* ---------- 步驟 1～3：壓板、雪花、放大圈 ---------- */
  const CX = 215, R = 28, ROWS = [4, 5, 6, 5], BASE = 392;
  function flake(c, x, z, a) {
    c.save();
    c.translate(x, z); c.rotate(a);
    c.strokeStyle = ICE; c.lineWidth = 2.6; c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const C = Math.cos(i * TAU / 6), S = Math.sin(i * TAU / 6);
      const pt = (r, t) => [r * C - t * S, r * S + t * C];
      c.moveTo(0, 0); c.lineTo(...pt(R, 0));
      [[12, 6], [19, 6]].forEach(([r, t]) => { c.moveTo(...pt(r + 5, t)); c.lineTo(...pt(r, 0)); c.lineTo(...pt(r + 5, -t)); });
    }
    c.stroke(); c.restore();
  }
  /* q：壓緊程度；lift：上壓板拿開的距離；f：施力箭頭 */
  function press(c, q, lift, f, bond) {
    const sx = lerp(57, 45, q), sz = lerp(49, 35, q), pos = [];
    ROWS.forEach((n, i) => {
      for (let j = 0; j < n; j++) {
        const h = W5.hash(i * 7 + j);
        pos.push([CX + (j - (n - 1) / 2) * sx, BASE - 25 - (3 - i) * sz, q * (h - 0.5) * 0.9, i, j]);
      }
    });
    const top = BASE - 50 - 3 * sz - lift;
    pos.forEach(([x, z, a]) => flake(c, x, z, a));
    fade(c, bond, () => pos.forEach(([x, z, , i, j]) => {     /* 冰橋把相鄰雪花連起來 */
      const jt = (X, Z) => { c.beginPath(); c.arc(X, Z, 4.5, 0, TAU); c.fillStyle = w; c.fill(); };
      if (j < ROWS[i] - 1) jt(x + sx / 2, z);
      if (i < 3) [-1, 1].forEach(s => { if (Math.abs(x + s * sx / 2 - CX) <= (ROWS[i + 1] - 1) / 2 * sx + 1) jt(x + s * sx / 4, z + sz / 2); });
    }));
    box(c, 45, top - 18, 340, 18, d, '#4a635a', 5);
    box(c, 45, BASE, 340, 18, d, '#4a635a', 5);
    fade(c, f, () => {
      [125, 305].forEach(x => {
        vec(c, x, top - 66, x, top - 21, o, 6);
        vec(c, x, BASE + 62, x, BASE + 21, o, 6);
      });
      fitText(c, 'F', CX, top - 42, 26, o, 60);
    });
    return [CX + sx / 2, BASE - 25 - sz];          /* 被放大的接觸點 */
  }

  const ZX = 590, ZZ = 250, ZR = 142;
  /* gap：兩尖端的距離；m：融化量；ice：水結成冰的比例；hot：壓力強度 */
  function zoom(c, at, {gap = 0, m = 0, ice = 0, hot = 0, F = 0}) {
    const [ax, az] = at;
    circ(c, ax, az, 13, y, 2.5);
    line(c, ax + 4, az - 13, ZX - 50, ZZ - Math.sqrt(ZR * ZR - 2500), rgba(y, 0.45), 1.8);
    line(c, ax + 4, az + 13, ZX - 50, ZZ + Math.sqrt(ZR * ZR - 2500), rgba(y, 0.45), 1.8);
    c.save();
    c.beginPath(); c.arc(ZX, ZZ, ZR, 0, TAU); c.fillStyle = '#12302a'; c.fill(); c.clip();
    const half = lerp(9, 27, m), cut = lerp(0, 13, m);     /* 尖端融掉後變平 */
    const sink = 9 * m;                                    /* 融化後兩塊冰靠近一點 */
    if (m > 0.02) {                                        /* 接觸處的水／冰橋（先畫，冰蓋在上面） */
      const H = 26 * m, W = half + (72 - half) * Math.max(0, H - cut + sink) / (75 - cut);
      c.beginPath();
      c.moveTo(ZX - W, ZZ - H); c.quadraticCurveTo(ZX - W + 7 * m, ZZ, ZX - W, ZZ + H);
      c.lineTo(ZX + W, ZZ + H); c.quadraticCurveTo(ZX + W - 7 * m, ZZ, ZX + W, ZZ - H); c.closePath();
      c.fillStyle = mix(WATER, '#ffffff', ice); c.fill();
      c.strokeStyle = mix('#8fd0ff', '#ffffff', ice); c.lineWidth = 2; c.stroke();
    }
    [-1, 1].forEach(s => {
      const Y = v => ZZ + s * (gap / 2 + cut - sink + v);
      c.beginPath();
      c.moveTo(ZX - half, Y(0)); c.lineTo(ZX + half, Y(0));
      c.lineTo(ZX + 72, Y(75 - cut)); c.lineTo(ZX + 72, Y(170)); c.lineTo(ZX - 72, Y(170)); c.lineTo(ZX - 72, Y(75 - cut));
      c.closePath();
      const gr = c.createLinearGradient(ZX - 72, 0, ZX + 72, 0);
      gr.addColorStop(0, '#8fbfd3'); gr.addColorStop(0.45, '#e2f4fa'); gr.addColorStop(1, '#7fb0c6');
      c.fillStyle = gr; c.fill();
      c.strokeStyle = w; c.lineWidth = 2; c.stroke();
      line(c, ZX - half * 0.4, Y(6), ZX - 26, Y(78), rgba('#4b8aa3', 0.55), 2);
      line(c, ZX + half * 0.4, Y(6), ZX + 26, Y(78), rgba('#4b8aa3', 0.55), 2);
      line(c, ZX - 26, Y(78), ZX - 26, Y(170), rgba('#4b8aa3', 0.55), 2);
      line(c, ZX + 26, Y(78), ZX + 26, Y(170), rgba('#4b8aa3', 0.55), 2);
    });
    if (hot > 0) W5.glow(c, ZX, ZZ, 60, o, 0.55 * hot);
    fade(c, F, () => { vec(c, ZX, ZZ - 122, ZX, ZZ - 48, '#d9480f', 8); vec(c, ZX, ZZ + 122, ZX, ZZ + 48, '#d9480f', 8); });
    c.restore();
    circ(c, ZX, ZZ, ZR, y, 3);
  }
  const cap = (c, a, zh, en, col) => fade(c, a, () => fitText(c, tr(zh, en), ZX, 426, 24, col, 330));

  /* 溫度尺：熔點記號會上下移，冰溫不動（位移為誇大示意） */
  const T0 = 170, TI = 252, TL = 325;
  function scale(c, mz) {
    const X = 805;
    line(c, X, 390, X, 122, d, 3); vec(c, X, 132, X, 112, d, 3);
    fitText(c, tr('溫度', 'Temp.'), X, 92, 22, d, 130);
    line(c, X - 8, T0, X + 8, T0, w, 3);
    fitText(c, '0°C', X - 14, T0, 22, w, 60, 'right');
    line(c, X - 40, TI, X + 14, TI, b, 4);
    fitText(c, tr('冰溫', 'Ice temp.'), X + 24, TI, 24, b, 122, 'left');
    c.beginPath(); c.moveTo(X + 3, mz); c.lineTo(X + 18, mz - 9); c.lineTo(X + 18, mz + 9); c.closePath();
    c.fillStyle = y; c.fill();
    if (Math.abs(mz - TI) > 24) fitText(c, tr('熔點', 'Melting pt'), X + 24, mz, 24, y, 124, 'left');
    fitText(c, tr('示意，未按比例', 'Not to scale'), 846, 426, 22, d, 170);
  }

  function s1(c, p) {
    const q = ph(p, 0.08, 0.6), hot = ph(p, 0.5, 0.78);
    const at = press(c, q, 0, 1, 0);
    zoom(c, at, {gap: lerp(44, 0, ph(p, 0.08, 0.46)), hot, F: ph(p, 0.4, 0.55)});
    cap(c, ph(p, 0.46, 0.6), '接觸面積 A 很小', 'Tiny contact area A', w);
    fitText(c, tr('壓力 P', 'Pressure P'), 845, 105, 24, o, 160);
    box(c, 822, 130, 46, 262, d, '#13352e', 10);
    const h = lerp(10, 226, hot);
    c.fillStyle = o; W5.rr(c, 828, 386 - h, 34, h, 6); c.fill();
    frameOf(c, tr('捏緊雪花：力集中在小小的尖端', 'Squeeze: the force lands on tiny tips'),
      tr('P = F / A：面積 A 越小，壓力 P 越大', 'P = F / A: a smaller area A gives a larger pressure P'), ph(p, 0.6, 0.76));
  }

  function s2(c, p) {
    const q = ph(p, 0.06, 0.55), mz = lerp(T0, TL, q), m = ph(p, 0.36, 0.84);
    const at = press(c, 1, 0, 1, 0);
    zoom(c, at, {m, hot: 1 - 0.75 * m, F: 1});
    cap(c, ph(p, 0.55, 0.7), '接觸處融出一點水', 'A little water forms', b);
    scale(c, mz);
    frameOf(c, tr('受壓時，冰的熔點略微下降', 'Under pressure, ice melts slightly below 0°C'),
      tr('水的體積比冰小，加壓有利融化；約 135 atm 才降 1°C', 'Water takes less space than ice; melting point drops 1°C per 135 atm'), ph(p, 0.5, 0.66));
  }

  function s3(c, p) {
    const r = ph(p, 0.06, 0.34), mz = lerp(TL, T0, r), ice = ph(p, 0.36, 0.7);
    const at = press(c, 1, 62 * r, 1 - ph(p, 0.02, 0.14), ice);
    zoom(c, at, {m: 1, ice, hot: 0.25 * (1 - r), F: 1 - ph(p, 0.02, 0.14)});
    cap(c, 1 - ph(p, 0.36, 0.44), '接觸處有一點水', 'A little water here', b);
    cap(c, ph(p, 0.52, 0.66), '水結成冰橋', 'Water becomes an ice bridge', w);
    scale(c, mz);
    frameOf(c, tr('放手：熔點回到 0°C，水又結冰', 'Release: back to 0°C, the water refreezes'),
      tr('冰橋把雪花黏成一團，這叫「復冰」', 'Ice bridges bind the flakes: this is regelation'), ph(p, 0.62, 0.78));
  }

  /* ---------- 步驟 4～5：水管 ---------- */
  const XL = 330, XR = 630, YT = 140, YB = 350, TW = 58;
  const V = YB - YT, HZ = XR - XL, LOOP = 2 * (V + HZ);
  /* 迴路座標：0 在右下角（熱源上方），往上、往左、往下、往右 */
  function pos(s) {
    s = ((s % LOOP) + LOOP) % LOOP;
    if (s < V) return [XR, YB - s];
    if (s < V + HZ) return [XR - (s - V), YT];
    if (s < 2 * V + HZ) return [XL, YT + s - V - HZ];
    return [XL + s - 2 * V - HZ, YB];
  }
  const tcol = T => mix(COLD, HOT, clamp(T));
  function tubeWall(c, pts, wd, col, capStyle) {
    c.save(); c.strokeStyle = col; c.lineWidth = wd; c.lineJoin = 'round'; c.lineCap = capStyle || 'butt';
    c.beginPath(); pts.forEach(q => c.lineTo(...q)); c.stroke(); c.restore();
  }
  const uPath = top => [[XL, top], [XL, YB], [XR, YB], [XR, top]];
  /* 依溫度上色的水：沿迴路座標分小段畫 */
  function water(c, from, to, T) {
    c.save(); c.lineWidth = TW - 8; c.lineCap = 'butt'; c.lineJoin = 'round';
    for (let s = from; s < to; s += 5) {
      const e = Math.min(to, s + 6), A = pos(s), B = pos(e);
      c.strokeStyle = tcol(T(s + 2.5));
      c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.stroke();
    }
    c.restore();
  }
  function corner(c, x, z, T) { c.beginPath(); c.arc(x, z, (TW - 8) / 2, 0, TAU); c.fillStyle = tcol(T); c.fill(); }
  function flame(c, x, z, u) {                              /* z：燈芯底端 */
    const f = Math.sin(u * 9) * 2.5, t = z - 66 + f;
    line(c, x, z, x, z - 18, w, 5);
    box(c, x - 26, z - 2, 52, 12, d, '#4a635a', 4, 2);
    [[17, 0, o, 0.9], [10, 24, y, 0.95]].forEach(([r, dh, col, a]) => {
      c.beginPath(); c.moveTo(x + f * 0.6, t + dh);
      c.bezierCurveTo(x + r * 0.5, t + dh + 16, x + r, z - 34, x + r, z - 10 - r);
      c.arc(x, z - 10 - r, r, 0, Math.PI);
      c.bezierCurveTo(x - r, z - 34, x - r * 0.5, t + dh + 16, x + f * 0.6, t + dh);
      c.closePath(); c.fillStyle = rgba(col, a); c.fill();
    });
    line(c, x, z - 2, x, z - 20, '#4a2c1a', 4);
  }
  function legend(c) {
    const gr = c.createLinearGradient(400, 0, 560, 0);
    gr.addColorStop(0, tcol(0)); gr.addColorStop(0.5, tcol(0.5)); gr.addColorStop(1, tcol(1));
    W5.rr(c, 400, 246, 160, 16, 8); c.fillStyle = gr; c.fill();
    fitText(c, tr('冷', 'Cold'), 400, 284, 22, d, 80, 'left');
    fitText(c, tr('熱', 'Hot'), 560, 284, 22, d, 80, 'right');
    fitText(c, tr('水溫', 'Water temp.'), 480, 224, 22, d, 200);
  }
  const speck = (c, x, z) => { c.beginPath(); c.arc(x, z, 4, 0, TAU); c.fillStyle = w; c.fill(); };
  const TOP = 102, LEVEL = 122;                             /* 管口、水面 */

  function openTube(c) {
    tubeWall(c, uPath(TOP), TW, rgba(w, 0.8));
    tubeWall(c, uPath(TOP - 2), TW - 6, '#12302a');
  }

  function s4(c, p, u) {
    const t = Math.min(p, STOP), h = ph(p, 0.08, 0.84), up = LEVEL - YT;     /* 水面比橫管座標高一點 */
    const front = V * 1.5 * h;
    /* 右臂由熱源往上變熱；底部只有靠近熱源的一小段微溫 */
    const TR = z => { const s = YB - z; return clamp((front - s) / 60) * lerp(0.72, 1, s / V); };
    const TBot = x => 0.72 * clamp(h * 1.6) * Math.exp(-Math.max(0, XR - x - 27) / 32);
    openTube(c);
    corner(c, XL, YB, 0.02); corner(c, XR, YB, TR(YB));
    c.lineWidth = TW - 8;
    for (let x = XL; x < XR; x += 4) { c.fillStyle = tcol(TBot(x) + 0.02); c.fillRect(x, YB - 25, 5, 50); }
    for (let z = LEVEL; z < YB; z += 4) {
      c.fillStyle = tcol(TR(z)); c.fillRect(XR - 25, z, 50, 5);
      c.fillStyle = tcol(0.02); c.fillRect(XL - 25, z, 50, 5);
    }
    corner(c, XR, YB, TR(YB));
    [XL, XR].forEach(x => line(c, x - 25, LEVEL, x + 25, LEVEL, w, 2.5));
    /* 右臂：熱水由中央上升，到頂後只能沿管壁慢慢回來（困在同一臂） */
    const run = 1.9 * Math.max(0, t - 0.08) / 0.77, a = 90, mid = (LEVEL + YB) / 2 + 2;
    for (let i = 0; i < 12; i++) {
      const v = (i / 12 + run) * TAU, sx = i % 2 ? 1 : -1;
      speck(c, XR + sx * (10 - 9 * Math.sin(v)), mid + a * Math.cos(v));
    }
    /* 左臂與底部：幾乎不動 */
    for (let i = 0; i < 9; i++) speck(c, XL + (i % 2 ? 9 : -9) + 1.5 * Math.sin(t * 9 + i), 146 + i * 23);
    for (let i = 0; i < 7; i++) speck(c, XL + 42 + i * 34 + 1.5 * Math.sin(t * 9 + i * 2), YB + (i % 2 ? 9 : -9));
    flame(c, XR, 446, Math.min(u, 7));
    /* 上方沒有通路 */
    line(c, XL + 40, YT, XR - 40, YT, rgba(d, 0.8), 2.5, true);
    fitText(c, tr('上方沒有通路', 'No path on top'), 480, 170, 24, w, 210);
    legend(c);
    fade(c, ph(p, 0.3, 0.45), () => {
      vec(c, 684, 320, 684, 205, o, 5);
      fitText(c, tr('熱水上升，', 'Hot water rises'), 704, 190, 24, o, 220, 'left');
      fitText(c, tr('停在右臂上方', 'and stays on top'), 704, 224, 24, o, 220, 'left');
    });
    fade(c, ph(p, 0.55, 0.7), () => fitText(c, tr('左臂幾乎沒變溫', 'Left arm stays cool'), 282, 245, 24, b, 235, 'right'));
    frameOf(c, tr('上方不通：熱水繞不過去', 'No top path: hot water cannot get across'),
      tr('沒有迴路，水無法繞圈，熱很難傳到左臂', 'No loop, no circulation: little heat reaches the left arm'), ph(p, 0.62, 0.78));
  }

  function s5(c, p, u) {
    const t = Math.min(p, STOP), j = ph(p, 0.02, 0.14), q = Math.max(0, (t - 0.16) / (STOP - 0.16));
    const move = LOOP * 1.75 * q * (0.35 + 0.65 * q);
    /* 熱水前緣隨水流前進；沿途散熱，所以離熱源越遠略低，但每圈都在升溫 */
    const T = s0 => {
      /* 轉角處溫度取平、回到熱源前一小段重新受熱，顏色才會平順 */
      if (s0 > LOOP - 75) return lerp(raw(LOOP - 75), raw(0), ease((s0 - LOOP + 75) / 48));
      let s = s0;
      [V, V + HZ, 2 * V + HZ].forEach(q0 => { const e = s0 - q0, A = Math.abs(e); if (A < 80) s = q0 + Math.sign(e) * Math.max(0, A - 28) * 80 / 52; });
      return raw(s);
    };
    const raw = s => {
      const a = clamp((move - s + 40) / 150) * lerp(0.95, 0.5, s / LOOP);
      const lap = clamp((move - LOOP - s + 60) / 200) * lerp(0.05, 0.22, s / LOOP);
      return a + lap;
    };
    const ends = [[XL, YT], [XR, YT]];
    if (j < 1) { openTube(c); }
    fade(c, j, () => {
      const dz = -26 * (1 - j);
      c.save(); c.translate(0, dz);
      const P = [[XL, YB], [XR, YB], [XR, YT], [XL, YT]];
      [[TW, w], [TW - 6, '#12302a']].forEach(([wd, col]) => {
        c.strokeStyle = col; c.lineWidth = wd; c.lineJoin = 'round'; c.beginPath();
        if (j < 1) { ends.forEach(e => c.lineTo(...e)); } else { P.forEach(e => c.lineTo(...e)); c.closePath(); }
        c.stroke();
      });
      c.restore();
      if (j >= 1) return;
      c.save(); c.translate(0, dz); line(c, XR, YT, XL, YT, tcol(0), TW - 8); c.restore();
    });
    if (j < 1) { water(c, 0, V, T); water(c, V + HZ, LOOP, T); } else water(c, 0, LOOP, T);
    corner(c, XR, YB, T(0)); corner(c, XL, YB, T(2 * V + HZ));
    if (j >= 1) { corner(c, XR, YT, T(V)); corner(c, XL, YT, T(V + HZ)); }
    for (let i = 0; i < 34; i++) {
      const s = i / 34 * LOOP + move, [x, z] = pos(s), e = (i % 3 - 1) * 11, m = ((s % LOOP) + LOOP) % LOOP;
      const vert = m < V || (m >= V + HZ && m < 2 * V + HZ);
      if (j < 1 && m >= V && m < V + HZ) continue;
      speck(c, x + (vert ? e : 0), z + (vert ? 0 : e));
    }
    flame(c, XR, 446, Math.min(u, 7));
    legend(c);
    const A = (a, f) => fade(c, ph(p, a, a + 0.1), f);
    A(0.2, () => { vec(c, 684, 310, 684, 200, o, 5); fitText(c, tr('熱水上升', 'Hot water rises'), 704, 255, 24, o, 220, 'left'); });
    A(0.36, () => vec(c, 540, 190, 420, 190, y, 5));
    A(0.5, () => { vec(c, 276, 200, 276, 310, b, 5); fitText(c, tr('流到左側下沉', 'Sinks on the left'), 256, 255, 24, b, 215, 'right'); });
    A(0.62, () => vec(c, 420, 400, 540, 400, b, 5));
    frameOf(c, tr('上方接通：水繞成一圈', 'Join the top: water flows round the loop'),
      tr('有迴路就能持續對流，左右兩邊都變溫', 'A closed loop keeps convection going: both sides warm up'), ph(p, 0.66, 0.8));
  }

  const S = [s1, s2, s3, s4, s5];
  P35.mount('press', (c, {n, p, u}) => S[n - 1](c, p, u), [7, 8, 8, 8, 9]);
})();
