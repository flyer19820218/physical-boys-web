/* ==================================================================
   optics_9_rainbow_1213_v1.js ｜ optics_9 分頁 3「虹與霓的水滴色散光路」
   5 步：1 單顆水滴成虹　2 40°～42° 聚光角　3 高低水滴外紅內紫　4 兩次反射成霓　5 背對太陽圓錐
   依賴：W5 → M3 → ON（optics_9_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.ON) return;
  const COL = W5.COL, TAU = Math.PI * 2;
  const L = ON.L, T = M3.T, P = M3.P, fin = M3.fin, C = ON.C, PAN = ON.PAN;

  /* 球形雨滴 */
  function drawDrop(c, cx, cy, r) {
    c.save();
    const g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.08, cx, cy, r);
    g.addColorStop(0, 'rgba(155,232,255,0.34)');
    g.addColorStop(0.7, 'rgba(55,168,230,0.18)');
    g.addColorStop(1, 'rgba(77,210,255,0.38)');
    c.fillStyle = g;
    c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
    c.lineWidth = 2.8; c.strokeStyle = '#8ee4ff'; c.stroke();
    c.restore();
  }

  /* ═══════════ 第 1 步：單顆水滴成「虹」（上半部射入：2 次折射 ＋ 1 次部分內反射） ═══════════ */
  function step1(c, s) {
    ON.panels(c, true);
    const cx = 356, cy = 276, R = 122;
    drawDrop(c, cx, cy, R);

    /* 陽光由左上方水平射入水滴上半部 */
    const yIn = cy - 92, xIn = cx - Math.sqrt(R * R - 92 * 92);
    ON.ray(c, 48, yIn, xIn, yIn, { col: COL.white, lw: 4.8, pulse: s.u });
    T(c, 1, L('平行陽光', 'Sunlight'), 112, yIn - 24, COL.yellow, 21);

    /* 紅光（偏折較小）與紫光（偏折較大）在水滴內一次反射再射出：注意單顆水滴紅光在下方（42°）、紫光在上方（40°）！ */
    const pBackR = { x: cx + R * Math.cos(0.10), y: cy + R * Math.sin(0.10) };
    const pBackV = { x: cx + R * Math.cos(0.24), y: cy + R * Math.sin(0.24) };
    const pOutR = { x: cx + R * Math.cos(2.36), y: cy + R * Math.sin(2.36) };
    const pOutV = { x: cx + R * Math.cos(2.22), y: cy + R * Math.sin(2.22) };

    /* 部分透出後壁的淡虛線（破除全反射迷思！） */
    ON.ray(c, pBackR.x, pBackR.y, 588, pBackR.y + 38, { col: 'rgba(255,224,102,0.38)', lw: 2.4, dash: [5, 5], mid: false });
    T(c, 1, L('部分透出（非全反射！）', 'Partial leak (NOT TIR!)'), 492, pBackR.y + 66, COL.dim, 19.5);

    /* 紅光光路 */
    ON.ray(c, xIn, yIn, pBackR.x, pBackR.y, { col: C.red, lw: 3.4, mid: false });
    ON.ray(c, pBackR.x, pBackR.y, pOutR.x, pOutR.y, { col: C.red, lw: 3.4, mid: false });
    ON.ray(c, pOutR.x, pOutR.y, 68, pOutR.y + 138, { col: C.red, lw: 3.8, pulse: s.u });

    /* 紫光光路 */
    ON.ray(c, xIn, yIn, pBackV.x, pBackV.y, { col: C.violet, lw: 3.4, mid: false });
    ON.ray(c, pBackV.x, pBackV.y, pOutV.x, pOutV.y, { col: C.violet, lw: 3.4, mid: false });
    ON.ray(c, pOutV.x, pOutV.y, 68, pOutV.y + 104, { col: C.violet, lw: 3.8, pulse: s.u });

    T(c, 1, L('紫 40°', 'Violet 40°'), 112, pOutV.y + 62, C.violet, 21);
    T(c, 1, L('紅 42°（單滴紅在下！）', 'Red 42° (steeper down!)'), 186, pOutR.y + 136, C.red, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('主虹光路：陽光從水滴「上半部」射入，經歷「折射 → 後壁一次部分內反射 → 再折射」', 'Primary bow: sunlight enters upper drop, refracts, partially reflects once, and exits')],
      [4.0, 99, L('因 n_紫 ＞ n_紅，同一顆水滴射出的紅光偏下（42°）、紫光偏上（40°）——下一步看為何天上相反！', 'From ONE drop, red exits steeper down (42°) than violet (40°) — why does the sky flip it?'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('單顆水滴成「虹」', 'Single drop (primary)'), x, 96, COL.yellow, 23);
    T(c, fin(s, 1, 0.4, 0.5), L('上半部射入球形雨滴：', 'Enters upper half:'), x, 150, COL.white, 20);
    T(c, fin(s, 1, 1.1, 0.5), L('① 前壁折射＋色散', '1. Refracts & disperses'), x, 192, COL.teal, 20);
    T(c, fin(s, 1, 1.9, 0.5), L('② 後壁 1 次部分內反射', '2. One partial reflection'), x, 234, COL.yellow, 20);
    T(c, fin(s, 1, 2.7, 0.5), L('③ 前壁再折射射出', '3. Refracts out to air'), x, 276, COL.teal, 20);
    P(c, fin(s, 1, 3.7, 0.5), L('紅光夾 42°、紫光夾 40°', 'Red 42°, Violet 40°'), x, 348, COL.coral, 20);
    T(c, fin(s, 1, 4.6, 0.5), L('注意：後壁並非全反射！', 'NOT total reflection!'), x, 424, COL.green, 20);
  }

  /* ═══════════ 第 2 步：笛卡兒最小偏向聚光角（40°～42° 最亮） ═══════════ */
  function step2(c, s) {
    ON.panels(c, true);
    const cx = 368, cy = 266, R = 116;
    drawDrop(c, cx, cy, R);

    /* 多條不同入射高度的平行陽光 → 在 42° 附近形成最密集聚光束（笛卡兒焦散角） */
    [-26, -54, -78, -96, -106].forEach((dy, idx) => {
      const y0 = cy + dy, x0 = cx - Math.sqrt(Math.max(4, R * R - dy * dy));
      const isCaustic = idx === 3;
      ON.ray(c, 48, y0, x0, y0, { col: isCaustic ? COL.yellow : 'rgba(246,243,234,0.32)', lw: isCaustic ? 4 : 2, mid: false });
      const angOut = isCaustic ? 0.733 : (0.30 + idx * 0.14); /* 42° ≈ 0.733 rad */
      const pOut = { x: cx - R * 0.72, y: cy + R * 0.62 - (3 - idx) * 7 };
      ON.ray(c, pOut.x, pOut.y, pOut.x - Math.cos(angOut) * 210, pOut.y + Math.sin(angOut) * 210, {
        col: isCaustic ? C.red : 'rgba(255,92,92,0.28)', lw: isCaustic ? 4.4 : 2.0, pulse: isCaustic ? s.u : null
      });
    });

    /* 參考水平陽光虛線與 42° 夾角標示 */
    c.save(); c.strokeStyle = 'rgba(255,224,102,0.45)'; c.lineWidth = 2; c.setLineDash([6, 5]);
    c.beginPath(); c.moveTo(64, 338); c.lineTo(310, 338); c.stroke(); c.restore();
    c.save(); c.strokeStyle = C.red; c.lineWidth = 2.6;
    c.beginPath(); c.arc(284, 338, 62, Math.PI - 0.73, Math.PI, false); c.stroke(); c.restore();
    T(c, 1, '42°', 206, 366, C.red, 23, 'center', true);

    P(c, 1, L('光線在最大仰角 42°(紅)／40°(紫) 密集堆疊最亮！', 'Rays pile up brightly at 42° (red) & 40° (violet)!'), 316, 486, COL.yellow, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('陽光打在水滴不同高度都會射出，但笛卡兒算出光線會在「極值轉折角」附近密集堆疊', 'Sunlight hits all heights on a drop, but exiting rays bunch up densely at an extreme angle')],
      [4.0, 99, L('紅光聚在與入射陽光夾 42° 處最亮，紫光聚在 40° 處最亮，其餘角度太分散看不出顏色！', 'Red concentrates intensely at 42° and violet at 40° — creating a crisp coloured arc!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('為什麼只在 42° 發亮？', 'Why 40°–42° shines'), x, 96, COL.yellow, 22);
    T(c, fin(s, 2, 0.5, 0.5), L('不同高度入射平行光', 'Rays at various heights'), x, 154, COL.white, 20);
    T(c, fin(s, 2, 1.4, 0.5), L('在轉折極值角密集匯聚', 'Pile up at turning angle'), x, 200, COL.teal, 20);
    P(c, fin(s, 2, 2.4, 0.5), L('紅光聚光角 ≈ 42°', 'Red peak ≈ 42°'), x, 272, C.red, 22);
    P(c, fin(s, 2, 3.3, 0.5), L('紫光聚光角 ≈ 40°', 'Violet peak ≈ 40°'), x, 338, C.violet, 22);
    T(c, fin(s, 2, 4.4, 0.5), L('超過 42° 無一次反射光！', 'No primary light > 42°!'), x, 420, COL.dim, 20);
  }

  /* ═══════════ 第 3 步：高低兩顆水滴 → 天上主虹「外紅內紫」！ ═══════════ */
  function step3(c, s) {
    ON.panels(c, true);
    const ex = 112, ey = 452; /* 地面觀測者眼睛 */

    /* 地面與人眼 */
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.36)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(36, 476); c.lineTo(602, 476); c.stroke(); c.restore();
    W5.ball(c, ex, ey, 9, COL.teal);
    T(c, 1, L('人眼', 'Eye'), ex, ey - 24, COL.white, 20);

    /* 高處水滴 A (436, 158) ＆ 低處水滴 B (436, 254) */
    const dA = { x: 446, y: 158 }, dB = { x: 446, y: 262 };
    drawDrop(c, dA.x, dA.y, 30);
    drawDrop(c, dB.x, dB.y, 30);
    T(c, 1, L('高處雨滴', 'High drop'), dA.x + 82, dA.y, C.red, 20);
    T(c, 1, L('低處雨滴', 'Low drop'), dB.x + 82, dB.y, C.violet, 20);

    /* 入射水平陽光 */
    ON.ray(c, 48, dA.y - 16, dA.x - 24, dA.y - 16, { col: COL.yellow, lw: 3, pulse: s.u });
    ON.ray(c, 48, dB.y - 16, dB.x - 24, dB.y - 16, { col: COL.yellow, lw: 3, pulse: s.u });

    /* 高處水滴：42° 紅光剛好進眼睛，40° 紫光從頭頂飛過！ */
    ON.ray(c, dA.x - 24, dA.y + 12, ex + 8, ey - 4, { col: C.red, lw: 4.2, pulse: s.u });
    ON.ray(c, dA.x - 24, dA.y + 8, ex - 22, ey - 58, { col: C.violet, lw: 2.2, dash: [5, 5], mid: false, a: 0.65 });

    /* 低處水滴：40° 紫光剛好進眼睛，42° 紅光射到腳邊地面！ */
    ON.ray(c, dB.x - 24, dB.y + 8, ex + 8, ey - 2, { col: C.violet, lw: 4.2, pulse: s.u });
    ON.ray(c, dB.x - 24, dB.y + 12, ex + 74, 474, { col: C.red, lw: 2.2, dash: [5, 5], mid: false, a: 0.65 });

    T(c, 1, L('仰角 42° 看見紅光（上／外圈）', '42° up sees RED (outer)'), 264, 246, C.red, 20);
    T(c, 1, L('仰角 40° 看見紫光（下／內圈）', '40° up sees VIOLET (inner)'), 316, 384, C.violet, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('關鍵解謎：進到你眼睛的紅光與紫光，根本不是同一顆水滴射出來的！', 'Key insight: the red and violet reaching your eye come from DIFFERENT raindrops!')],
      [4.0, 99, L('高處 42° 水滴把紅光送進眼睛、低處 40° 水滴把紫光送進眼睛 → 天上的虹「外紅內紫」！', 'High 42° drops send red to your eye; low 40° drops send violet → primary bow is red outside!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('為什麼虹「外紅內紫」', 'Why red is on top'), x, 96, COL.yellow, 22);
    T(c, fin(s, 3, 0.5, 0.5), L('高處雨滴（仰角 42°）：', 'High drop (42° up):'), x, 154, C.red, 21);
    T(c, fin(s, 3, 1.0, 0.5), L('紅光進眼，紫光飛過頭頂', 'Red hits eye, violet high'), x, 192, COL.white, 20);
    T(c, fin(s, 3, 2.0, 0.5), L('低處雨滴（仰角 40°）：', 'Low drop (40° up):'), x, 254, C.violet, 21);
    T(c, fin(s, 3, 2.5, 0.5), L('紫光進眼，紅光落到腳邊', 'Violet hits eye; red low'), x, 292, COL.white, 20);
    P(c, fin(s, 3, 3.6, 0.5), L('主虹：外紅內紫', 'Primary: Red outer!'), x, 368, COL.yellow, 21);
    T(c, fin(s, 3, 4.6, 0.5), L('每個人看到不同組雨滴', 'Everyone sees own drops'), x, 444, COL.dim, 20);
  }

  /* ═══════════ 第 4 步：兩次內反射形成「霓」（下半射入，50°～53° 外紫內紅） ═══════════ */
  function step4(c, s) {
    ON.panels(c, true);
    const cx = 356, cy = 282, R = 122;
    drawDrop(c, cx, cy, R);

    /* 陽光由下半部射入 → 右下第 1 次反射 → 右上第 2 次反射 → 左上射出往左下進人眼！ */
    const yIn = cy + 94, xIn = cx - Math.sqrt(R * R - 94 * 94);
    ON.ray(c, 48, yIn, xIn, yIn, { col: COL.white, lw: 4.6, pulse: s.u });
    T(c, 1, L('下半部射入', 'Lower entry'), 120, yIn + 28, COL.yellow, 21);

    const b1 = { x: cx + R * Math.cos(0.48), y: cy + R * Math.sin(0.48) };
    const b2R = { x: cx + R * Math.cos(-0.82), y: cy + R * Math.sin(-0.82) };
    const b2V = { x: cx + R * Math.cos(-0.94), y: cy + R * Math.sin(-0.94) };
    const outR = { x: cx + R * Math.cos(-2.22), y: cy + R * Math.sin(-2.22) };
    const outV = { x: cx + R * Math.cos(-2.36), y: cy + R * Math.sin(-2.36) };

    /* 紅光（50°）與紫光（53°，在水滴內交叉翻轉！） */
    ON.ray(c, xIn, yIn, b1.x, b1.y, { col: COL.yellow, lw: 3.4, mid: false });
    ON.ray(c, b1.x, b1.y, b2R.x, b2R.y, { col: C.red, lw: 3.2, mid: false });
    ON.ray(c, b2R.x, b2R.y, outR.x, outR.y, { col: C.red, lw: 3.2, mid: false });
    ON.ray(c, outR.x, outR.y, 82, outR.y + 196, { col: C.red, lw: 3.6, pulse: s.u });

    ON.ray(c, b1.x, b1.y, b2V.x, b2V.y, { col: C.violet, lw: 3.2, mid: false });
    ON.ray(c, b2V.x, b2V.y, outV.x, outV.y, { col: C.violet, lw: 3.2, mid: false });
    ON.ray(c, outV.x, outV.y, 114, outV.y + 210, { col: C.violet, lw: 3.6, pulse: s.u });

    T(c, 1, L('① 第一次反射', '1st refl.'), b1.x + 68, b1.y + 12, COL.dim, 20);
    T(c, 1, L('② 第二次反射', '2nd refl.'), b2R.x + 68, b2R.y - 12, COL.dim, 20);
    T(c, 1, L('紅 50°', 'Red 50°'), 78, 344, C.red, 21);
    T(c, 1, L('紫 53°（外紫內紅！）', 'Violet 53° (outer!)'), 204, 456, C.violet, 21);

    ON.titles(c, s.u, [
      [-1, 3.8, L('副虹「霓」：陽光從水滴「下半部」射入，在水滴內經歷「兩次部分內反射」才射出', 'Secondary bow: sunlight enters the lower half and undergoes TWO internal reflections')],
      [4.0, 99, L('多反射一次讓色序交叉翻轉（紅 50°、紫 53° → 外紫內紅），且多漏光一次所以比虹暗！', 'The extra bounce reverses colour order (50° red, 53° violet → violet outside) and dims it!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('兩次反射形成「霓」', 'Secondary rainbow'), x, 96, COL.yellow, 23);
    T(c, fin(s, 4, 0.5, 0.5), L('陽光由水滴下半部進入', 'Enters lower half of drop'), x, 152, COL.white, 20);
    T(c, fin(s, 4, 1.3, 0.5), L('2 次折射 ＋ 2 次內反射', '2 refractions + 2 bounces'), x, 198, COL.teal, 20);
    T(c, fin(s, 4, 2.2, 0.5), L('視仰角 50°(紅)～53°(紫)', 'Angle 50° (R) to 53° (V)'), x, 250, COL.white, 20);
    P(c, fin(s, 4, 3.2, 0.5), L('霓：外紫內紅！', 'Secondary: Violet out!'), x, 322, C.violet, 21);
    T(c, fin(s, 4, 4.2, 0.5), L('位在主虹外圈，亮度較暗', 'Outside primary & fainter'), x, 398, COL.dim, 20);
  }

  /* ═══════════ 第 5 步：背對太陽 42°／51° 雙道圓弧與亞歷山大暗帶 ═══════════ */
  function step5(c, s) {
    ON.panels(c, true);
    const cx = 320, cy = 466;

    /* 兩道彩虹之間較暗的亞歷山大暗帶（42°～50°） */
    c.save();
    c.beginPath();
    c.arc(cx, cy, 294, Math.PI * 1.06, Math.PI * 1.94);
    c.arc(cx, cy, 226, Math.PI * 1.94, Math.PI * 1.06, true);
    c.closePath();
    c.fillStyle = 'rgba(5,12,9,0.52)'; c.fill();

    /* 主虹（內圈 r=196..224，外紅內紫，明亮） */
    [
      { r: 224, col: '#ff5252' }, { r: 217, col: '#ffa94d' }, { r: 210, col: '#ffe066' },
      { r: 203, col: '#33cc99' }, { r: 196, col: '#4dd2ff' }, { r: 189, col: '#c58aff' }
    ].forEach(b => {
      c.strokeStyle = b.col; c.lineWidth = 7;
      c.beginPath(); c.arc(cx, cy, b.r, Math.PI * 1.07, Math.PI * 1.93); c.stroke();
    });

    /* 副虹「霓」（外圈 r=296..326，外紫內紅，較淡 a=0.55） */
    c.globalAlpha = 0.56;
    [
      { r: 326, col: '#c58aff' }, { r: 320, col: '#4dd2ff' }, { r: 314, col: '#33cc99' },
      { r: 308, col: '#ffe066' }, { r: 302, col: '#ffa94d' }, { r: 296, col: '#ff5252' }
    ].forEach(b => {
      c.strokeStyle = b.col; c.lineWidth = 6;
      c.beginPath(); c.arc(cx, cy, b.r, Math.PI * 1.09, Math.PI * 1.91); c.stroke();
    });
    c.restore();

    /* 地平線 */
    c.save(); c.fillStyle = '#122b22'; c.fillRect(26, cy, 586, 46);
    c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(26, cy); c.lineTo(612, cy); c.stroke(); c.restore();

    T(c, 1, L('霓（50°～53° 外紫內紅、較暗）', 'Secondary (50°–53°, violet outer)'), cx, 114, C.violet, 20);
    T(c, 1, L('亞歷山大暗帶', 'Dark band'), cx, 206, COL.dim, 20);
    T(c, 1, L('虹（40°～42° 外紅內紫、較亮）', 'Primary (40°–42°, red outer)'), cx, 314, COL.yellow, 20);
    T(c, 1, L('觀測者背對太陽（反日點為圓心）', 'Observer faces away from Sun'), cx, 492, COL.green, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('看彩虹一定要「背對太陽」：所有與反日點夾 42° 的水滴在空中圍成一道半圓錐弧', 'Face AWAY from the Sun: all drops at 42° around the antisolar axis form a circular arc')],
      [4.0, 99, L('內圈亮虹（外紅內紫）、外圈淡霓（外紫內紅），兩道之間沒有一次反射光故特別暗！', 'Inner primary (red out) & outer secondary (violet out) bracket a dark sky band!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('虹與霓觀測全貌', 'Observing rainbows'), x, 96, COL.yellow, 23);
    T(c, fin(s, 5, 0.5, 0.5), L('必背條件：人背對太陽', 'Must face away from Sun'), x, 152, COL.green, 21);
    T(c, fin(s, 5, 1.3, 0.5), L('內圈主虹：40°～42°', 'Inner primary: 40°–42°'), x, 206, COL.yellow, 20);
    T(c, fin(s, 5, 1.8, 0.5), L('→ 外紅內紫（1 次反射）', '→ Red outer (1 bounce)'), x, 242, C.red, 20);
    T(c, fin(s, 5, 2.7, 0.5), L('外圈副虹：50°～53°', 'Outer secondary: 50°–53°'), x, 300, C.violet, 20);
    T(c, fin(s, 5, 3.2, 0.5), L('→ 外紫內紅（2 次反射）', '→ Violet out (2 bounces)'), x, 336, C.violet, 20);
    P(c, fin(s, 5, 4.2, 0.5), L('高空可看完整圓形虹！', 'Full circle from air!'), x, 416, COL.teal, 20);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('orainbow', {
    canvas: 'cvs-orainbow',
    steps: [9, 9, 10, 9, 9],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
