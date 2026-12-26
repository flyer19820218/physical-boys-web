/* climate_ocean_8 ｜臺灣和世界的反應（n8tw，4 步）——全部是「傾向／機率」，長條只有高低、沒有數字（示意）
   ①聖嬰年冬天：臺灣偏暖機率較高，仍可能有寒流 ②隔年春雨偏多機率較高 ③颱風生成位置常偏東南、海上路程較長 ④世界：印尼、澳洲偏乾，秘魯沿岸豪雨
   海岸線：Natural Earth（公有領域）；颱風生成點與路徑是示意，不是某一年的實際資料 */
(function () {
  'use strict';
  const { ease, seg, lerp, hash, clamp01 } = W5, N = N8, TAU = Math.PI * 2, W = 960, H = 540;
  const EA = { x: 0, y: 0, w: 580, h: 540, lon0: 108, lon1: 137, lat0: 14, lat1: 38.2 };      /* 東亞近景 */
  const WP = { x: 0, y: 0, w: 960, h: 540, lon0: 106, lon1: 186, lat0: -3, lat1: 40 };       /* 西北太平洋 */
  const PC = { x: 0, y: 0, w: 960, h: 540, lon0: 90, lon1: 300, lat0: -58, lat1: 60 };       /* 太平洋兩岸 */

  function map(c, key, b, ea) { N.sea(c, b); c.drawImage(N.mapLand(key, b, ea), 0, 0); }
  /* 臺灣：放大強調（真實輪廓），tint 蓋一層顏色 */
  function taiwan(c, b, tint, a, t) {
    const p = N.xy(b, 121, 23.7); W5.glow(c, p[0], p[1], 88 + Math.sin(t * 2) * 5, tint, 0.55 * a);
    c.save(); c.beginPath(); N.ring(c, b, N.TWN, 1000); const g = c.createLinearGradient(p[0] - 16, p[1], p[0] + 18, p[1]); g.addColorStop(0, '#9fce7c'); g.addColorStop(0.55, '#4f8e52'); g.addColorStop(1, '#8dbf72'); c.fillStyle = g; c.fill(); c.globalAlpha = 0.6 * a; c.fillStyle = tint; c.fill(); c.globalAlpha = 1; c.strokeStyle = '#ffffff'; c.lineWidth = 2.2; c.stroke(); c.restore();
  }

  /* 機率圖：三根圓柱，從一樣高變成有高有低 */
  function odds(c, title, names, tgt, cols, k, hi, u) {
    const x0 = 604, y0 = 60, w = 340, h = 410, base = 404;
    c.save(); const g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, 'rgba(28,62,58,0.98)'); g.addColorStop(1, 'rgba(13,34,34,0.98)'); c.fillStyle = g; W5.rr(c, x0, y0, w, h, 18); c.fill(); c.strokeStyle = 'rgba(163,184,176,0.5)'; c.lineWidth = 2; c.stroke(); c.restore();
    N.txt(c, title[0], title[1], x0 + w / 2, y0 + 30, '#f6f3ea', 24); N.txt(c, '（示意）', '(schematic)', x0 + w / 2, y0 + 62, '#a3b8b0', 22);
    c.fillStyle = 'rgba(246,243,234,0.7)'; c.fillRect(x0 + 24, base, w - 48, 3);
    const mid = 118;
    names.forEach((nm, i) => {
      const x = x0 + 66 + i * 104, hh = lerp(mid, tgt[i], k), r = 31, col = cols[i], pulse = i === hi ? 0.5 + 0.5 * Math.sin(u * 3) : 0;
      if (i === hi && k > 0.3) W5.glow(c, x, base - hh * 0.6, 92, col, 0.3 * k + 0.12 * pulse);
      const g2 = c.createLinearGradient(x - r, 0, x + r, 0); g2.addColorStop(0, W5.mix(col, '#0b1a15', 0.35)); g2.addColorStop(0.35, W5.mix(col, '#ffffff', 0.35)); g2.addColorStop(1, W5.mix(col, '#0b1a15', 0.5));
      c.fillStyle = g2; c.beginPath(); c.ellipse(x, base, r, 8, 0, 0, Math.PI); c.lineTo(x - r, base - hh); c.lineTo(x + r, base - hh); c.closePath(); c.fill();
      c.fillStyle = W5.mix(col, '#ffffff', 0.45); c.beginPath(); c.ellipse(x, base - hh, r, 8, 0, 0, TAU); c.fill();
      N.txt(c, nm[0], nm[1], x, base + 34, i === hi ? '#ffe066' : '#f6f3ea', 22);
    });
    c.save(); c.setLineDash([7, 7]); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 20, base - mid); c.lineTo(x0 + w - 20, base - mid); c.stroke(); c.restore();
  }

  /* ── 颱風雲系：螺旋雨帶（北半球逆時針） ── */
  function ty() {
    return N.once('typhoon', 240, 240, c => {
      const im = c.createImageData(240, 240); for (let y = 0; y < 240; y++) for (let x = 0; x < 240; x++) {
        const dx = (x - 120) / 116, dy = (y - 120) / 116, r = Math.hypot(dx, dy); if (r > 1) continue; const a = Math.atan2(dy, dx), L = Math.log(r + 0.02);
        const arm = 0.5 + 0.5 * Math.cos(2 * (a - 1.9 * L)), n = N.fbm(Math.cos(a - 1.5 * L) * 3 + 9, Math.sin(a - 1.5 * L) * 3 + r * 7 + 9);
        let d = clamp01((1 - r) * 1.5) * lerp(arm, 1, clamp01(1.25 - r * 3.1)) * (0.55 + n * 0.95); d *= clamp01((r - 0.055) / 0.05); d = clamp01(d * 1.25);
        const s = 0.74 + 0.3 * n + 0.1 * (-dx * 0.5 - dy * 0.7) - 0.12 * (1 - arm) * clamp01(r * 2), o = (y * 240 + x) * 4; im.data[o] = 250 * s; im.data[o + 1] = 253 * s; im.data[o + 2] = Math.min(255, 262 * s); im.data[o + 3] = 255 * d;
      } c.putImageData(im, 0, 0);
    });
  }
  function typhoon(c, x, y, r, t, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); W5.glow(c, 0, 0, r * 1.2, '#0b2438', 0.35); c.rotate(-t * 1.5); c.drawImage(ty(), -r, -r, r * 2, r * 2); c.restore(); }
  /* 走過的路徑：虛線留下來 */
  function track(c, P, f, col, r0, r1, t, a) {
    if (a <= 0) return; const Q = N.curve(P), n = Math.max(1, Math.round(f * (Q.length - 1))), e = Q[n], s = Q[0];
    c.save(); c.globalAlpha *= a; [['rgba(8,26,40,0.6)', 9], [col, 5]].forEach(q => { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.lineCap = 'round'; c.setLineDash([2, 12]); c.beginPath(); Q.slice(0, n + 1).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }); c.setLineDash([]);
    c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(s[0], s[1], 13, 0, TAU); c.stroke(); W5.ball(c, s[0], s[1], 7, col); c.restore();
    typhoon(c, e[0], e[1], lerp(r0, r1, f), t, a);
  }

  /* ── 圓形小圖：乾裂的土地／大雨 ── */
  function medal(kind) {
    return N.once('medal' + kind, 130, 130, c => {
      c.save(); c.beginPath(); c.arc(65, 65, 56, 0, TAU); c.clip();
      if (kind === 'dry') {
        let g = c.createLinearGradient(0, 8, 0, 66); g.addColorStop(0, '#f0a544'); g.addColorStop(1, '#ffe3a0'); c.fillStyle = g; c.fillRect(0, 0, 130, 70); W5.glow(c, 86, 34, 36, '#fff6c8', 0.9); c.fillStyle = '#fff3b8'; c.beginPath(); c.arc(86, 34, 12, 0, TAU); c.fill();
        g = c.createLinearGradient(0, 60, 0, 124); g.addColorStop(0, '#c99255'); g.addColorStop(1, '#8a5630'); c.fillStyle = g; c.fillRect(0, 60, 130, 70);
        c.strokeStyle = '#4e2d18'; c.lineCap = 'round'; const row = [62, 72, 86, 104, 128]; for (let j = 0; j < 4; j++) { const m = 9 - j, wd = 130 / (m - 3); c.lineWidth = 1 + j * 0.8; c.beginPath(); for (let x = -10; x <= 140; x += 10) { const y = row[j + 1] + (hash(x + j * 50) - 0.5) * 6; x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); } for (let i = 0; i < m; i++) { const x = (i + 0.5 * (j % 2)) * wd + (hash(i * 3 + j) - 0.5) * 8; c.moveTo(x, row[j]); c.lineTo(x + (hash(i + j * 7) - 0.5) * 12, (row[j] + row[j + 1]) / 2); c.lineTo(x + (x - 65) * 0.12, row[j + 1]); } c.stroke(); }
        c.strokeStyle = '#5b3a22'; c.lineWidth = 3; c.beginPath(); c.moveTo(34, 76); c.lineTo(34, 40); c.moveTo(34, 56); c.lineTo(22, 42); c.moveTo(34, 50); c.lineTo(46, 36); c.stroke();
      } else {
        const g = c.createLinearGradient(0, 8, 0, 124); g.addColorStop(0, '#3e5a72'); g.addColorStop(1, '#7fa6b8'); c.fillStyle = g; c.fillRect(0, 0, 130, 130); c.fillStyle = '#4b6c52'; c.beginPath(); c.moveTo(40, 130); c.lineTo(100, 66); c.lineTo(130, 84); c.lineTo(130, 130); c.fill(); c.fillStyle = '#2f7ea6'; c.beginPath(); c.ellipse(52, 122, 66, 18, 0, 0, TAU); c.fill();
      }
      c.restore(); c.strokeStyle = kind === 'dry' ? '#ffcf8a' : '#8fe3ff'; c.lineWidth = 4; c.beginPath(); c.arc(65, 65, 56, 0, TAU); c.stroke();
    });
  }
  function badge(c, kind, x, y, k, t) {
    if (k <= 0) return; c.save(); c.translate(x, y); c.scale(lerp(0.4, 1, k), lerp(0.4, 1, k)); c.globalAlpha *= clamp01(k * 1.6); c.drawImage(medal(kind), -65, -65);
    if (kind === 'wet') { c.save(); c.beginPath(); c.arc(0, 0, 53, 0, TAU); c.clip(); N.rain(c, 0, 44, -16, 48, 1, t, 46); N.drawCloud(c, 'storm', 0, -8, 0.33, 1); c.restore(); }
    c.restore();
  }
  /* 陸地局部上色（只塗在陸地上） */
  function tintLand(c, key, b, blobs, col, a) {
    if (a <= 0) return; const L = N.once('t' + key + col, W, H, q => { q.drawImage(N.mapLand(key, b), 0, 0); q.globalCompositeOperation = 'source-in'; blobs.forEach((z, i) => { const p = N.xy(b, z[0], z[1]); if (!i) { q.fillStyle = 'rgba(255,255,255,0)'; } q.globalCompositeOperation = 'source-atop'; W5.glow(q, p[0], p[1], z[2], col, 1); W5.glow(q, p[0], p[1], z[2], col, 1); }); });
    c.save(); c.globalAlpha *= a; c.drawImage(L, 0, 0); c.restore();
  }

  W5.register('n8tw', {
    canvas: 'cvs-n8tw', steps: [9, 8, 9, 8],
    draw(c, s) {
      const n = s.n, u = s.u, t = s.t, A = (a, b) => ease(seg(u, a, b));
      const P = (b, l) => l.map(q => N.xy(b, q[0], q[1]));
      if (n <= 2) {
        map(c, 'ea', EA, true); const tw = N.xy(EA, 121, 23.7);
        if (n === 1) {
          const cold = u < 4.6 ? 0 : A(4.6, 7.4), back = A(8.2, 9.4);
          taiwan(c, EA, W5.COL.orange, A(1, 3.4), t);
          /* 平常的東北季風：細箭頭 */
          [[[126, 34], [124.4, 30], [122.6, 26.8]], [[130.5, 31.5], [128, 28], [125.2, 25]]].forEach(l => N.flow(c, P(EA, l), '#a9d8ea', 8, 1, t * 0.6, lerp(0.75, 0.4, A(1, 3.4))));
          /* 一次寒流：冷空氣團從北方南下 */
          if (cold > 0) { const p = N.curve(P(EA, [[114, 36.5], [116, 31.5], [118.5, 27.6]])), e = p[Math.round(cold * (p.length - 1))]; for (let i = 0; i < 5; i++) W5.glow(c, e[0] + Math.cos(i * 1.3 + t * 0.4) * 34, e[1] + Math.sin(i * 1.3 + t * 0.4) * 24, 74, '#5cc8ff', 0.42); N.flow(c, P(EA, [[114.6, 36], [116.4, 31.6], [119.6, 26.4]]), '#4dbcff', 18, cold, t); }
          N.txt(c, '臺灣', 'Taiwan', tw[0] + 34, tw[1] + 18, '#ffffff', 26, 'left');
          N.txt(c, '仍可能有寒流', 'Cold surges still occur', 166, 62, '#bfeaff', 24, 'left', A(6.4, 7.4));
          odds(c, ['冬天氣溫的機率', 'Winter temperature odds'], [['偏冷', 'Cool'], ['正常', 'Normal'], ['偏暖', 'Mild']], [58, 112, 184], ['#4dbcff', '#a3b8b0', '#ff9a4a'], A(1, 4), 2, u);
        } else {
          taiwan(c, EA, '#4dd2ff', A(2, 4.6), t);
          N.flow(c, P(EA, [[110, 16.6], [114.4, 18.6], [118.4, 21.8]]), '#ffb072', 18, A(0.4, 2.6), t); N.flow(c, P(EA, [[115, 15.4], [119, 17.6], [121.6, 20.6]]), '#ffb072', 13, A(0.8, 3), t, 0.9);
          const k = A(1.6, 4.4), rk = A(2.6, 5); [[116.2, 25.4, 0.5], [125, 26.4, 0.5], [120.8, 25.2, 0.68]].forEach((q, i) => { const p = N.xy(EA, q[0] - (1 - k) * 4, q[1] + (1 - k) * -1); N.rain(c, p[0], 88 * q[2], p[1] - 6, p[1] + 62 * (0.6 + q[2]), rk, t + i * 3, 60); N.drawCloud(c, 'storm', p[0], p[1], q[2] * lerp(0.5, 1, k), k * 0.95); });
          N.txt(c, '臺灣', 'Taiwan', tw[0] + 36, tw[1] + 30, '#ffffff', 26, 'left');
          N.txt(c, '暖濕空氣', 'Warm, moist air', 128, 398, '#ffd9b0', 24, 'center', A(1.6, 2.8));
          odds(c, ['隔年春雨的機率', 'Next spring’s rain odds'.replace('’', "'")], [['偏少', 'Dry'], ['正常', 'Normal'], ['偏多', 'Wet']], [62, 112, 180], ['#e0b46a', '#a3b8b0', '#4dbcff'], A(2.6, 5.4), 2, u);
        }
      }
      if (n === 3) {
        map(c, 'wp', WP); const tw = N.xy(WP, 121, 23.7);
        const w = N.xy(WP, 158, 9); W5.glow(c, w[0], w[1], 190, '#ff9a4a', 0.34 * A(3, 4.4));
        c.save(); c.setLineDash([10, 10]); c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2; const eq = N.xy(WP, 106, 0)[1]; c.beginPath(); c.moveTo(0, eq); c.lineTo(W, eq); c.stroke(); c.restore();
        taiwan(c, WP, '#ffe066', 0.5, t);
        const A1 = P(WP, [[137, 16], [130, 18], [123.4, 19.2], [117, 20.4]]), B1 = P(WP, [[158, 9], [149, 14.2], [141, 19.4], [134.8, 24.6], [134.4, 31]]);
        const f1 = A(0.6, 3), f2 = ease(seg(u, 3.4, 7.8));
        track(c, A1, f1, '#dfe9ee', 24, 40, t, u > 3.2 ? lerp(1, 0.72, A(3.2, 4)) : 1); if (u > 3.2) track(c, B1, f2, '#ffb04a', 24, 78, t, A(3.2, 3.8));
        N.txt(c, '臺灣', 'Taiwan', tw[0] + 24, tw[1] + 4, '#ffffff', 24, 'left');
        const a0 = A1[0], b0 = B1[0]; N.txt(c, '平常生成處', 'Usual birthplace', a0[0] + 24, a0[1] - 2, '#eef5f7', 24, 'left', A(0.2, 1) * (1 - A(3.4, 4.2))); N.txt(c, '平常', 'Usual', a0[0] - 24, a0[1] + 26, '#eef5f7', 24, 'right', A(4, 4.8));
        N.txt(c, '聖嬰年：偏東南', 'El Niño: farther SE', b0[0] + 26, b0[1] + 4, '#ffcf8a', 24, 'left', A(3.4, 4.4));
        N.txt(c, '路程較長，有機會增強', 'Longer trip, may strengthen', 480, 128 - 40, '#ffe066', 24, 'left', A(6.4, 7.8));
      }
      if (n === 4) {
        map(c, 'pc', PC); const eq = N.xy(PC, 0, 0)[1];
        /* 暖水與雨區往東移 */
        c.save(); const wk = A(0.3, 3.2); for (let i = 0; i < 9; i++) { const p = N.xy(PC, lerp(150 + i * 4, 178 + i * 11.4, wk), 0); c.save(); c.translate(p[0], p[1]); c.scale(1, 0.42); W5.glow(c, 0, 0, 92, '#ff7a3c', 0.42); c.restore(); } c.restore();
        c.drawImage(N.mapLand('pc', PC), 0, 0);
        tintLand(c, 'pc', PC, [[110, -1, 46], [122, -3, 46], [138, -5, 42], [134, -20, 66], [146, -26, 60]], '#d9822e', 0.85 * A(3, 5));
        c.save(); c.setLineDash([10, 10]); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, eq); c.lineTo(W, eq); c.stroke(); c.restore();
        const cp = N.xy(PC, lerp(122, 192, A(0.6, 4)), 6); N.rain(c, cp[0], 44, cp[1], cp[1] + 48, 0.8, t, 44); N.drawCloud(c, 'storm', cp[0], cp[1], 0.42, 0.97);
        const pe = N.xy(PC, 280, -6), kp = A(4, 5.4), kd = A(3.4, 4.8);
        const twp = N.xy(PC, 121, 23.7); c.beginPath(); N.ring(c, PC, N.TWN, 1000); c.fillStyle = '#ffe066'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); N.txt(c, '臺灣', 'Taiwan', twp[0] + 14, twp[1] - 2, '#ffe066', 22, 'left');
        c.save(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2.5; c.globalAlpha = kd; [[88, 398, N.xy(PC, 118, -5)], [306, 420, N.xy(PC, 146, -25)]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2][0], q[2][1]); c.stroke(); W5.ball(c, q[2][0], q[2][1], 6, '#ffb04a'); }); c.globalAlpha = kp; c.beginPath(); c.moveTo(748, 392); c.lineTo(pe[0], pe[1]); c.stroke(); W5.ball(c, pe[0], pe[1], 6, '#4dbcff'); c.restore();
        badge(c, 'dry', 76, 410, kd, t); badge(c, 'dry', 336, 410, kd, t); badge(c, 'wet', 740, 400, kp, t);
        N.txt(c, '印尼偏乾', 'Indonesia: dry', 14, 334, '#ffcf8a', 22, 'left', kd); N.txt(c, '澳洲偏乾', 'Australia: dry', 402, 420, '#ffcf8a', 22, 'left', kd); N.txt(c, '秘魯豪雨', 'Peru: heavy rain', 740, 322, '#bfeaff', 22, 'center', kp);
        N.txt(c, '赤道', 'Equator', 560, eq + 22, '#f6f3ea', 22);
      }
      N.cap(c, ['聖嬰年冬天偏暖的機會較大，不是一定', '春雨偏多的機會較大，不是一定', '颱風常在更東南的海上生成（示意圖）', '雨區搬家，各地旱澇跟著變（常見傾向）'][n - 1],
        ['A mild winter is more likely, not certain', 'A wet spring is more likely, not certain', 'Typhoons often form farther southeast (schematic)', 'Rain moves, so droughts and floods shift (tendency)'][n - 1], s.k);
    }
  });
})();
