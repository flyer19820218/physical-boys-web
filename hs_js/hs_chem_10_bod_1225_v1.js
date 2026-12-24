/* hs_chem_10 動畫 5：生化需氧量與吸收度（cvs-bod，960 × 540） */
(() => {
  'use strict';
  const {
    w, d, b, y, o, g, WATER,
    clamp, E, num, lerp, rgba, hash,
    txt, line, vec, dot, box, brace, fade, title, footer,
    beaker, pour, mount
  } = window.C10;

  const OX = '#ff8b7a', ORG = '#d9a45f', UV = '#c4a1ff', CREAM = '#fff0c9';
  const CLEAR = '150,205,225', RIVER = '176,160,112';

  /* ── 小圖示：氧分子、有機物、微生物 ── */
  function oxygen(c, x, z, ang, s = 1) {
    if (s < 0.06) return;
    const p = Math.cos(ang) * 4.6 * s, q = Math.sin(ang) * 4.6 * s;
    W5.ball(c, x - p, z - q, 6 * s, OX);
    W5.ball(c, x + p, z + q, 6 * s, OX);
  }
  function organic(c, x, z, s = 1) {
    if (s < 0.06) return;
    [[-7, 3, 7], [6, 5, 6.5], [1, -6, 7.5]].forEach(q => dot(c, x + q[0] * s, z + q[1] * s, ORG, q[2] * s));
  }
  function microbe(c, x, z, ang, t, s = 1) {
    c.save();
    c.translate(x, z); c.rotate(ang); c.scale(s, s);
    c.strokeStyle = g; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= 10; i++) c.lineTo(-15 - i * 1.9, Math.sin(i * 0.9 - t * 7) * 3.2);
    c.stroke();
    box(c, -16, -8, 32, 16, '#b9f5dc', g, 8, 2);
    dot(c, 5, 0, '#1b6b50', 3);
    c.restore();
  }

  /* 窄口瓶：v＝裝水比例 0..1，1＝滿到瓶塞底（BOD 瓶不留空氣） */
  function bottle(c, q) {
    if (!window.ChemGlass) return null;
    const top = q.y - q.w * 0.13 - q.h, nb = top + Math.max(18, q.h * 0.13), sh = top + Math.max(46, q.h * 0.3), bot = top + q.h;
    const v = clamp(q.v), zs = v < 0.86 ? lerp(bot, sh, v / 0.86) : lerp(sh, top + 13, (v - 0.86) / 0.14);
    const half = zs >= sh ? q.w / 2 : lerp(q.neck / 2, q.w / 2, W5.ease(clamp((zs - nb) / (sh - nb))));
    ChemGlass.wideJar(c, {
      x: q.x, y: q.y, w: q.w, h: q.h, neck: q.neck, level: 0, col: CLEAR, stopper: q.stopper || 0,
      inner(cc) {
        if (v > 0.002) {
          cc.fillStyle = 'rgba(' + (q.col || CLEAR) + ',0.4)';
          cc.fillRect(q.x - q.w / 2, zs, q.w, q.y - zs);
          cc.beginPath(); cc.ellipse(q.x, zs, half, half * 0.24, 0, 0, Math.PI * 2);
          cc.fillStyle = 'rgba(' + (q.col || CLEAR) + ',0.55)'; cc.fill();
        }
        if (q.inner) q.inner(cc, zs, bot);
      }
    });
    return {top, zs, bot, sh};
  }

  /* 1 ── 密封五天：微生物分解有機物，氧分子一個一個被用掉（一階衰減，19 → 9 顆） */
  const K = 0.35, KE = 1 - Math.exp(-K * 5), NO = 19, USED = 10;
  const used = day => (1 - Math.exp(-K * day)) / KE;                  /* 占五天總耗氧量的比例 */
  const eatAt = i => 1 - Math.log(1 - KE * (i + 0.8) / USED) / K;     /* 第 i 顆氧被用掉的秒數 */
  function step1(c, u, t) {
    title(c, tr('微生物分解有機物，會用掉水中的氧', 'Microbes use up oxygen as they break down organics'));
    const B = {x: 214, y: 456, w: 256, h: 304, neck: 130}, day = clamp(u - 1, 0, 5), f = used(day);
    const bug = i => {
      const cx = [142, 282, 158, 276][i], cz = [276, 264, 380, 372][i];
      return [cx + Math.sin(t * 0.8 + i * 1.7) * 13, cz + Math.cos(t * 0.65 + i * 2.3) * 9, Math.sin(t * 0.5 + i * 2) * 0.5];
    };
    bottle(c, {
      ...B, v: 1, stopper: 1,
      inner(cc) {
        for (let i = 0; i < 4; i++) {
          const [mx, mz] = bug(i);
          organic(cc, mx + 25, mz + 15, 1.25 * (1 - 0.6 * f));
          organic(cc, mx + 4, mz - 23, 1.15 * (1 - 0.7 * f));
        }
        for (let i = 0; i < NO; i++) {
          const r = i % 5, k = Math.floor(i / 5);
          let x = 118 + r * 47 + (k % 2) * 8 + (hash(i) - 0.5) * 16 + Math.sin(t * 1.1 + i) * 4;
          let z = 242 + k * 58 + (hash(i + 30) - 0.5) * 18 + Math.cos(t * 0.9 + i * 2) * 4, s = 1;
          const j = (i * 7) % NO;                                     /* 打散被用掉的順序 */
          if (j < USED) {
            const e = eatAt(j), q = E(u, e - 0.7, e), [mx, mz] = bug(j % 4);
            x = lerp(x, mx, q); z = lerp(z, mz, q); s = 1 - E(u, e - 0.15, e + 0.1);
          }
          oxygen(cc, x, z, hash(i + 9) * 3 + t * 0.6, s);
        }
        for (let i = 0; i < 4; i++) { const [mx, mz, a] = bug(i); microbe(cc, mx, mz, a, t + i); }
      }
    });

    const X = q => 470 + q * 74, Z = q => 350 - q * 196, B0 = 350;
    txt(c, tr('溶氧量', 'Dissolved oxygen'), 440, 108, 26, OX, {align: 'left', max: 240});
    txt(c, tr('第 ' + Math.floor(day + 1e-6) + ' 天', 'Day ' + Math.floor(day + 1e-6)), 900, 108, 34, y, {align: 'right'});
    line(c, X(0), 140, X(0), B0, w, 3); line(c, X(0), B0, X(5) + 30, B0, w, 3);
    for (let i = 0; i <= 5; i++) { line(c, X(i), B0, X(i), B0 + 7, w, 2.5); txt(c, String(i), X(i), B0 + 24, 22, d); }
    txt(c, tr('天', 'days'), X(5) + 24, B0 + 24, 22, d, {align: 'left', max: 70});
    const rem = q => 1 - used(q) * 4.8 / 9.05;
    c.save();
    c.beginPath(); c.moveTo(X(0), B0);
    for (let q = 0; q < day; q += 0.05) c.lineTo(X(q), Z(rem(q)));
    c.lineTo(X(day), Z(rem(day))); c.lineTo(X(day), B0); c.closePath();
    c.fillStyle = rgba(OX, 0.16); c.fill();
    c.beginPath();
    for (let q = 0; q < day; q += 0.05) c.lineTo(X(q), Z(rem(q)));
    c.lineTo(X(day), Z(rem(day)));
    c.strokeStyle = OX; c.lineWidth = 5; c.lineJoin = c.lineCap = 'round'; c.stroke();
    c.restore();
    dot(c, X(day), Z(rem(day)), y, 8);
    fade(c, E(u, 6.1, 6.6), () => {
      line(c, X(0), Z(1), X(5) + 14, Z(1), rgba(w, 0.6), 2, true);
      vec(c, X(5), Z(1) + 3, X(5), Z(rem(5)) - 11, y, 4);
      txt(c, tr('五天的耗氧量', 'O_2 used in 5 days'), X(5) - 16, Z(0.8), 26, y, {align: 'right', max: 260});
    });

    oxygen(c, 456, 424, 0.3, 1.3); txt(c, tr('氧分子', 'Oxygen'), 480, 424, 24, w, {align: 'left', max: 110});
    organic(c, 606, 424, 1.1); txt(c, tr('有機物', 'Organics'), 628, 424, 24, w, {align: 'left', max: 120});
    microbe(c, 782, 424, 0, t); txt(c, tr('微生物', 'Microbe'), 808, 424, 24, w, {align: 'left', max: 120});
    footer(c, tr('五天用掉的氧愈多 → 有機汙染愈多', 'More oxygen used in 5 days → more organic pollution'), E(u, 6.7, 7.2));
  }

  /* 2 ── 吸 15 mL 河水進水樣瓶，再把兩瓶都用稀釋水裝到 300 mL */
  function step2(c, u, t) {
    title(c, tr('水樣先稀釋，再多做一瓶空白', 'Dilute the sample, and prepare a blank'));
    const S = {x: 322, y: 428, w: 150, h: 206, neck: 92}, N = {...S, x: 602}, R = {x: 92, y: 428, w: 112, h: 104};
    const top = S.y - S.w * 0.13 - S.h, SP = window.ChemDropper ? ChemDropper.SPLASH : 0.72;
    const T0 = 1.9, DT = 0.42, ND = 3;
    let land = 0, out = 0, sq = 0, cur = -1;
    for (let i = 0; i < ND; i++) {
      const q = (u - T0 - i * DT) / DT;
      land += clamp((q - SP) / (1 - SP)) / ND; out += clamp(q / 0.4) / ND;
      if (q >= 0 && q < 1) { cur = q; sq = window.ChemDropper ? ChemDropper.squeezeAt(q) : 0; }
    }
    const app = u < 5 ? E(u, 3.5, 4.1) : 1 - E(u, 5.9, 6.3), flow = clamp((u - 4.1) / 1.7), shut = E(u, 6.2, 6.7);
    const vS = 0.05 * land + 0.95 * flow, vN = flow;

    const tk = E(flow, 0, 0.35), tint = RIVER.split(',').map((q, i) => Math.round(lerp(+q, +CLEAR.split(',')[i], tk))).join(',');

    /* 河水與吸量管 */
    const suck = E(u, 0.8, 1.2), lvR = 0.6 - 0.12 * suck;
    const pA = E(u, 0.1, 0.4) * (1 - E(u, 3.2, 3.5)), mv = E(u, 1.45, 1.85), dip = E(u, 0.4, 0.7) * (1 - E(u, 1.2, 1.45));
    const px = lerp(R.x, S.x, mv), pz = lerp(lerp(276, 384, dip), top + 18, mv);
    const pip = () => {
      if (window.ChemDropper) ChemDropper.draw(c, {x: px, y: pz, len: 74, hw: 6, marks: 10, fill: 0.85 * suck * (1 - out), squeeze: Math.max(sq * 0.8, u < 1.2 ? 0.8 * (1 - suck) : 0), col: 'rgba(190,165,100,0.85)', alpha: pA});
    };
    pip();
    beaker(c, {...R, level: lvR, col: RIVER, colA: 0.65, ticks: false, spout: false, inner(cc) {
      for (let i = 0; i < 12; i++) organic(cc, R.x - 39 + (i % 4) * 26, 376 + Math.floor(i / 4) * 17 + Math.sin(t + i) * 1.5, 0.52);
    }});
    txt(c, tr('河水', 'River'), R.x, 452, 24, ORG, {max: 130});

    [[S, vS], [N, vN]].forEach(([Q, v], j) => {
      if (app > 0.01) {
        const nb = top + 200;
        pour(c, {
          rod: {tx: Q.x - 48, ty: 166, bx: Q.x - 20, by: nb}, u: 0.06, R: 32, H: 78, f0: 0.66, f1: 0.03, pour: flow, app,
          from: {x: Q.x - 130, y: 112}, surfY: lerp(nb, top + 14, v), col: 'rgba(150,205,225,0.75)', t, rodA: app
        });
      }
      bottle(c, {
        ...Q, v, stopper: shut > 0 ? 0.14 + 0.86 * shut : 0, col: j ? CLEAR : tint,
        inner(cc, zs, bot) {
          if (!j && cur >= 0 && window.ChemDropper) ChemDropper.drip(cc, {x: Q.x, tipY: pz, surfY: zs, q: cur, col: '#c9ac68', r: 5});
          const n = j ? 0 : 3, room = Math.max(8, bot - Math.max(zs, top + 66) - 16);
          for (let i = 0; i < n; i++) {
            const a = clamp(land * n - i);
            organic(cc, Q.x - 46 + (i % 3) * 46 + Math.sin(t + i) * 3, bot - 6 - room * [0.2, 0.72, 0.34][i] + Math.cos(t * 0.9 + i) * 2, 0.62 * a);
          }
          const am = E(u, 5.4, 6);
          for (let i = 0; i < 2; i++) fade(cc, am, () => microbe(cc, Q.x - 26 + i * 54 + Math.sin(t * 0.8 + i) * 5, bot - 58 - i * 36, 0.3 - i * 0.7, t + i, 0.72));
        }
      });
    });
    txt(c, tr('稀釋水', 'Dilution water'), 176, 118, 24, WATER, {align: 'right', a: app, max: 160});
    txt(c, tr('水樣：15 ＋ 285 mL', 'Sample: 15 + 285 mL'), S.x, 452, 24, ORG, {max: 262, a: E(u, 5.9, 6.4)});
    txt(c, tr('空白：只有稀釋水', 'Blank: water only'), N.x, 452, 24, WATER, {max: 262, a: E(u, 5.9, 6.4)});

    /* 300 mL 分 20 格，河水只占 1 格 */
    const G = {x: 776, z: 172, s: 32}, gA = E(u, 2.8, 3.3);
    fade(c, gA, () => {
      txt(c, tr('每格 15 mL', '15 mL per cell'), 854, 138, 25, w, {max: 190});
      for (let i = 0; i < 20; i++) {
        const row = 3 - Math.floor(i / 5), x = G.x + (i % 5) * G.s, z = G.z + row * G.s;
        const on = i === 0 || flow * 19 >= i;
        box(c, x, z, G.s - 4, G.s - 4, rgba(w, 0.45), on ? (i ? rgba(WATER, 0.42) : ORG) : null, 5, 2);
      }
    });
    fade(c, E(u, 5.9, 6.4), () => {
      txt(c, '300 ÷ 15 = 20', 852, 340, 28, y, {max: 190});
      txt(c, tr('稀釋 20 倍', 'Diluted 20×'), 852, 380, 28, y, {max: 190});
    });
    footer(c, tr('稀釋：氧才不會用光；空白：量稀釋水自己的耗氧', 'Dilute so O_2 lasts; the blank shows what the water itself uses'), E(u, 6.7, 7.2));
  }

  /* 3 ── 兩組溶氧長條相減，扣空白，再乘 20 */
  function step3(c, u) {
    title(c, tr('先扣空白，再乘稀釋倍率', 'Subtract the blank, then multiply by the dilution'));
    const Z0 = 396, P = 24;
    txt(c, tr('溶氧 mg/L', 'Dissolved O_2 (mg/L)'), 54, 108, 25, OX, {align: 'left', max: 300});
    line(c, 50, Z0, 526, Z0, w, 3);
    [[96, 9.05, 4.25, 1.0, tr('水樣瓶', 'Sample'), ORG, o], [340, 9.05, 8.8, 2.6, tr('空白瓶', 'Blank'), WATER, b]].forEach(([x, a0, a5, s, name, col, lc]) => {
      const wd = 66, x2 = x + 92, up = E(u, s - 0.8, s - 0.2), fall = E(u, s, s + 1), v = lerp(a0, a5, fall), show = E(u, s - 0.3, s);
      box(c, x, Z0 - a0 * P * up, wd, a0 * P * up, null, OX, 4);
      txt(c, num(a0), x + wd / 2, Z0 - a0 * P - 20, 26, w, {a: up});
      txt(c, tr('第 0 天', 'Day 0'), x + wd / 2, Z0 + 22, 22, d, {a: up, max: 88});
      fade(c, show, () => {
        box(c, x2, Z0 - v * P, wd, v * P, null, rgba(OX, 0.62), 4);
        if (fall > 0.02) box(c, x2, Z0 - a0 * P, wd, (a0 - v) * P, null, lc, 3);
        line(c, x + wd, Z0 - a0 * P, x2 + wd, Z0 - a0 * P, rgba(w, 0.6), 2, true);
        txt(c, tr('第 5 天', 'Day 5'), x2 + wd / 2, Z0 + 22, 22, d, {max: 88});
      });
      txt(c, num(a5), x2 + wd / 2, Z0 - a5 * P + 24, 26, w, {a: E(u, s + 0.8, s + 1.1)});
      txt(c, '−' + num(a0 - a5), x2 + wd / 2, Z0 - a0 * P - 20, 26, lc, {a: E(u, s + 0.9, s + 1.2)});
      txt(c, name, x + 79, Z0 + 52, 25, col, {a: up, max: 200});
    });

    /* 右側：4.80 的耗氧條切掉 0.25，剩 4.55，再乘 20 */
    const X = 584, Q = 62, a1 = E(u, 3.9, 4.4), cut = E(u, 4.7, 5.3);
    fade(c, a1, () => {
      txt(c, tr('水樣瓶耗氧 4.80', 'Sample used 4.80'), X, 122, 26, o, {align: 'left', max: 320});
      box(c, X, 146, 4.55 * Q, 36, null, o, 4);
      box(c, X + 4.55 * Q + 2 + 14 * cut, 146, 0.25 * Q, 36, null, W5.mix(o, b, cut), 3);
    });
    txt(c, tr('扣掉空白 0.25', 'Minus blank 0.25'), X + 4.8 * Q + 16, 206, 25, b, {align: 'right', a: cut, max: 310});
    const a2 = E(u, 5.2, 5.7);
    fade(c, a2, () => {
      brace(c, X, X + 4.55 * Q, 236, 1, y);
      txt(c, '4.55 mg/L', X + 4.55 * Q / 2, 270, 30, y);
    });
    fade(c, E(u, 5.8, 6.3), () => {
      vec(c, X + 4.55 * Q / 2, 294, X + 4.55 * Q / 2, 346, w, 4);
      txt(c, '× 20', X + 4.55 * Q / 2 + 18, 318, 28, w, {align: 'left'});
    });
    fade(c, E(u, 6.2, 6.7), () => {
      box(c, X, 356, 4.55 * Q, 84, y, rgba(y, 0.1), 14, 3);
      txt(c, tr('原來的河水', 'Original river water'), X + 4.55 * Q / 2, 380, 24, w, {max: 260});
      txt(c, '91 mg/L', X + 4.55 * Q / 2, 414, 32, y);
    });
    footer(c, 'BOD = (4.80 − 0.25) × 20 = 91 mg/L', E(u, 6.7, 7.2));
  }

  /* 十束紫外光：stop[i]＝第 i 束停在哪一層（0 不停）；layers＝[左緣, 厚] */
  function beams(c, u, t, x0, x1, layers, stop, start) {
    const Z = i => 152 + i * 21, front = lerp(x0, x1, clamp((u - start) / 2));
    layers.forEach(([lx, lw, a]) => fade(c, a, () => box(c, lx, 132, lw, 230, CREAM, rgba(CREAM, 0.34), 7, 3)));
    for (let i = 0; i < 10; i++) {
      const hit = stop[i] ? layers[stop[i] - 1] : null, xe = hit ? hit[0] + hit[1] * 0.55 : x1, x = Math.min(front, xe);
      if (x <= x0 + 1) continue;
      c.save();
      c.beginPath();
      for (let q = x0; q <= x; q += 3) c.lineTo(q, Z(i) + Math.sin(q * 0.24 - t * 8) * 4);
      c.strokeStyle = UV; c.lineWidth = 3; c.lineCap = c.lineJoin = 'round'; c.stroke();
      c.restore();
      if (hit && front >= xe) dot(c, xe, Z(i), o, 6.5);
      if (!hit && front >= x1) vec(c, x1 - 2, Z(i), x1 + 14, Z(i), UV, 3);
    }
  }

  /* 4 ── 一層防曬乳：A = 0.15，T = 10^-0.15 = 0.708 */
  function step4(c, u, t) {
    title(c, tr('一層防曬乳，擋掉約三成紫外光', 'One layer of sunscreen blocks about 30% of the UV'));
    beams(c, u, t, 56, 520, [[270, 40, E(u, 0.1, 0.6)]], [0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 0.8);
    txt(c, tr('防曬乳 1 層', 'Sunscreen: 1 layer'), 290, 106, 25, CREAM, {a: E(u, 0.2, 0.7), max: 260});
    txt(c, tr('入射 I_0', 'Incident I_0'), 150, 392, 25, UV, {a: E(u, 1, 1.5), max: 190});
    txt(c, tr('透過 I', 'Transmitted I'), 440, 392, 25, UV, {a: E(u, 2.6, 3.1), max: 190});
    txt(c, tr('10 束', '10 rays'), 150, 426, 26, w, {a: E(u, 1, 1.5)});
    txt(c, tr('約 7 束', 'About 7 rays'), 440, 426, 26, w, {a: E(u, 2.6, 3.1), max: 190});

    const X = 604, W0 = 300, s = E(u, 3.2, 3.9);
    fade(c, s, () => {
      txt(c, tr('透光率 T = I ÷ I_0', 'Transmittance T = I ÷ I_0'), X, 130, 26, w, {align: 'left', max: 320});
      box(c, X, 156, W0 * 0.708 * s, 48, null, UV, 4);
      box(c, X + W0 * 0.708 + 3, 156, W0 * 0.292 - 3, 48, o, rgba(o, 0.2), 4, 2.5);
      txt(c, tr('透過約 70%', 'Pass ≈ 70%'), X + W0 * 0.354, 181, 25, '#1b2440', {max: 196});
      txt(c, '30%', X + W0 * 0.854, 181, 25, o, {max: 80});
      txt(c, tr('被擋掉', 'Blocked'), X + W0 * 0.854, 226, 24, o, {max: 120});
    });
    fade(c, E(u, 4.5, 5), () => txt(c, tr('吸收度 A = log(1/T)', 'Absorbance A = log(1/T)'), X, 280, 26, w, {align: 'left', max: 320}));
    fade(c, E(u, 5.1, 5.7), () => {
      box(c, X, 308, 150, 50, null, CREAM, 6);
      txt(c, 'A = 0.15', X + 75, 334, 27, '#3a2f12');
    });
    fade(c, E(u, 5.7, 6.2), () => txt(c, 'T = 10^{−0.15} ≈ 0.71', X, 396, 27, y, {align: 'left', max: 320}));
    footer(c, tr('A = 0.15 → T ≈ 70%，約擋掉 30%', 'A = 0.15 → T ≈ 70%, so about 30% is blocked'), E(u, 6.5, 7));
  }

  /* 5 ── 兩層：100 → 約 70 → 50；相加的是 A */
  function step5(c, u, t) {
    title(c, tr('厚度加倍：加倍的是 A，不是 30%', 'Double the thickness: A doubles, not the 30%'));
    const L1 = 180, L2 = 350, E2 = E(u, 0.4, 1);
    beams(c, u, t, 40, 520, [[L1, 40, 1], [L2, 40, E2]], [0, 2, 1, 0, 0, 1, 2, 0, 1, 0], 1);
    txt(c, tr('第 1 層', 'Layer 1'), L1 + 20, 106, 25, CREAM, {max: 150});
    txt(c, tr('第 2 層', 'Layer 2'), L2 + 20, 106, 25, CREAM, {a: E2, max: 150});
    [[108, '100%', 1.1], [285, tr('約 70%', '≈ 70%'), 2], [460, '50%', 2.9]].forEach(([x, s, a], i) => txt(c, s, x, 392, 30, i === 2 ? y : UV, {a: E(u, a, a + 0.5)}));
    [[192, 2.2], [381, 3.1]].forEach(([x, a]) => txt(c, '× 0.71', x, 426, 25, o, {a: E(u, a, a + 0.5)}));
    fade(c, E(u, 2.2, 2.7), () => vec(c, 158, 392, 226, 392, o, 3));
    fade(c, E(u, 3.1, 3.6), () => vec(c, 344, 392, 418, 392, o, 3));

    const X = 594, U = 150, j = E(u, 4.2, 4.8);
    fade(c, E(u, 3.7, 4.2), () => {
      txt(c, tr('吸收度可以相加', 'Absorbances add up'), X, 122, 26, w, {align: 'left', max: 330});
      box(c, X, 146, U, 48, null, CREAM, 6);
      txt(c, '0.15', X + U / 2, 171, 27, '#3a2f12');
    });
    fade(c, j, () => {
      const x = X + U + 4 + 40 * (1 - j);
      box(c, x, 146, U, 48, null, CREAM, 6);
      txt(c, '0.15', x + U / 2, 171, 27, '#3a2f12');
    });
    fade(c, E(u, 4.8, 5.3), () => txt(c, 'A = 0.30 = log 2', X, 226, 28, y, {align: 'left', max: 330}));
    fade(c, E(u, 5.3, 5.8), () => txt(c, '1/T = 2 → T = 50%', X, 268, 28, y, {align: 'left', max: 330}));
    const W0 = 304, r = E(u, 5.7, 6.4);
    fade(c, E(u, 5.6, 6), () => {
      txt(c, tr('擋掉的紫外光', 'UV blocked'), X, 318, 25, w, {align: 'left', max: 300});
      box(c, X, 340, W0, 46, rgba(w, 0.6), null, 5, 2.5);
      box(c, X, 340, W0 * 0.292 * r, 46, null, o, 4);
      box(c, X + W0 * 0.292 + 2, 340, Math.max(0, W0 * 0.208 * r - 2), 46, null, '#ffb27f', 4);
      txt(c, '30%', X + W0 * 0.146, 364, 24, '#3a1c0a', {a: r});
      txt(c, '20%', X + W0 * 0.396, 364, 24, '#3a1c0a', {a: r});
      txt(c, tr('共 50%', '50% total'), X + W0 * 0.75, 364, 25, y, {a: r, max: 138});
    });
    fade(c, E(u, 6.2, 6.7), () => txt(c, tr('第 2 層只擋剩下 70% 的三成', 'Layer 2: 30% of the 70% left'), X, 420, 23, w, {align: 'left', max: 344}));
    footer(c, tr('兩層擋 50%，不是 30% ＋ 30% = 60%', 'Two layers block 50%, not 30% + 30% = 60%'), E(u, 6.7, 7.2));
  }

  mount('bod', (c, {n, u, t}) => [step1, step2, step3, step4, step5][n - 1](c, u, t));
})();
