/* ==================================================================
   newton_2_march_1231_v1.js ｜ March 與 April（window.N2M）：身體以 Canvas 繪製，手型使用 3D 關節模型的姿勢圖集
   依賴：無（放在 newton_2_common 之後、各動畫檔之前）。純函式：同樣的姿勢一定畫出同樣的畫面，不累積狀態、不開 RAF。

   N2M.draw(c, pose, mid)
     mid(c) 可省略：在「身體畫完、近側手臂還沒畫」時呼叫，用來畫夾在身體與近側手之間的東西（例：繩子）。
     圖層：遠側腿 → 遠側手臂 → 近側腿 → 身體 → 頭 → mid → 近側手臂。被手握住的東西先畫，再畫 March，手指就會包住它。

   座標：sc＝1 時全身高約 250 px；局部座標原點在 (x, y)，x 向右、y 向下（地面 y＝0，往上是負的），人面向右。
         最省事的用法是 x:0、y:地面高、sc:1，局部 x 就等於畫布 x。
   pose = {
     x, y, sc, flip          原點、比例、左右鏡射（面向左）
     rot, pivot:[x,y]        整個人繞 pivot 旋轉（失重漂浮用）
     hip:[x, y]              髖部中心（站直約 y＝-117）
     lean, curve             軀幹前傾角（弧度，＋往前）、上背再彎多少（＋駝背）
     head                    頭的俯仰（弧度，＋低頭；相對於畫面直立，不跟著軀幹轉）
     shN:[du,dw], shF:[…]    近側／遠側肩膀位移（du 沿脊椎 0..1、dw 往前 px），轉體、伸手送肩用
     footN, footF            腳：{x, a, lift} 踩地（x＝腳掌放平時的腳踝 x；a＞0 提腳跟、以前腳掌為支點；a＜0 翹腳尖、以腳跟為支點；lift 離地）
                             　 或 {at:[踝x,踝y], a} 懸空。膝蓋由 IK 決定，一律朝前彎（knee:-1 反向）
     handN, handF            手：{x, y, type, a, bar}，(x,y)＝掌心（握把中心），手肘由 IK 決定、朝後下（elbow:-1 反向；−1..1 之間＝手肘轉向觀眾，看起來變短）
                             　 type：'relax' 放鬆　'grip' 握繩（bar＝繩子方向，弧度，0 水平）　'wrap' 從側面看握住橫桿的端面（四指由上繞到前、拇指在下）
                             　       'palm' 掌推（x,y＝掌面）　'hold' 拿球（x,y＝掌心貼球處，r＝球半徑，手指會順著球面包）
                             　 a：手掌方向（grip 用 bar 代替；relax 不給就順著前臂）；手腕角度由手型決定，前臂會自己接上
     headTop:true            頭畫在近側手臂前面（手舉過頭時臉不會被手臂遮住）
     hem:0..1                襯衫下襬往上收（坐著時給 1，才看得到大腿）
     face:'calm'|'effort'|'smile' 睜眼笑|'happy' 瞇眼笑|'shout',  blink:0..1,  sweat:0..1,  gaze:[-1..1, -1..1],  shadow:false 不畫影子
   }
   N2M.gait(d, o)            走過 d px 時兩腳的 {n, f}（給 footN／footF，x 已含 d）。支撐期腳的 x 完全固定，不滑。
                             　 o { S 一個完整步幅（兩步）, beta 支撐比例, reach 落腳點在身體前方幾 px, phase, lift, strike 落地翹腳尖角, push 蹬地提腳跟角 }
   N2M.steps(d, P, o)        不等長的步伐（起跑、加速）：P＝依序的落腳點（兩腳輪流，遞增），身體走到 P−front 時落地、P＋back 時離地；o { front, back, lift }
   N2M.pitch(o)              投球：o { bx0 球心起點, y 球心高（負）, k 0..1 揮臂進度（球心 x＝bx0＋300k²）, f 0..1 出手後收勢, r 球半徑 }；球先畫、人後畫
   N2M.stand(x, t)           自然站姿（雙手放下；t 給秒數就有呼吸、眨眼）
   N2M.mix(p, q, k)          兩個姿勢內插（k 0..1；數字內插，文字過半換成 q 的）
   N2M.blink(t)              眨眼量
   N2M.SIZE                  各節長度
   ================================================================== */
(function (root) {
  'use strict';
  const M = root.N2M = {};
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, PI = Math.PI;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = k => { k = cl(k, 0, 1); return k * k * (3 - 2 * k); };
  const Z = M.SIZE = { H: 250, thigh: 54, shin: 53, upper: 37, fore: 34, palm: 10, torso: 78, ankle: 12, ball: 13, heel: 9.5 };
  const LW = 2.1;
  const K = {
    out: '#0e141b', skin: '#fbcba0', skinS: '#eba878', hair: '#2a2c32', hairH: '#565a64',
    shirt: '#2b4c8c', shirtS: '#1e3769', shirtF: '#223e75', tee: '#7b7f86', teeS: '#61656c',
    jean: '#4a7ba6', jeanS: '#38628a', jeanF: '#3a658c', jeanFS: '#2d5273', shoe: '#30343d', shoeF: '#262a32', sole: '#f1f1ec', soleF: '#c9cbc7', skinF: '#eab588'
  };

  /* ── 幾何 ── */
  /* 兩段式 IK：a→b，s＝+1 關節在行進方向左手側（膝朝前）、−1（肘朝後）。太遠就把兩段等比例拉長一點點，端點一定到位 */
  function ik(ax, ay, bx, by, l1, l2, s) {
    let dx = bx - ax, dy = by - ay, d = hyp(dx, dy) || 0.01; const m = (l1 + l2) * 0.998;
    if (d > m) { const k = d / m; l1 *= k; l2 *= k; }
    const lo = Math.abs(l1 - l2) + 0.5, e = Math.max(d, lo);
    const u = (l1 * l1 - l2 * l2 + e * e) / (2 * e), h = Math.sqrt(Math.max(0, l1 * l1 - u * u)) * s;
    dx /= d; dy /= d;
    return [ax + dx * u + dy * h, ay + dy * u - dx * h];
  }
  /* 沿 p0→p1→p2 的平滑管狀輪廓；r＝關節轉彎半徑，wf(k) 半寬 [前側, 後側]，k 0..1 沿長度；end＝只取前面多少 px */
  function tube(p0, p1, p2, r, wf, end) {
    const L1 = hyp(p1[0] - p0[0], p1[1] - p0[1]) || 0.01, L2 = hyp(p2[0] - p1[0], p2[1] - p1[1]) || 0.01;
    const d1 = [(p1[0] - p0[0]) / L1, (p1[1] - p0[1]) / L1], d2 = [(p2[0] - p1[0]) / L2, (p2[1] - p1[1]) / L2];
    const tot = end || L1 + L2, N = 20, A = [], B = [], C = [], D = [];
    r = Math.min(r, L1 * 0.8, L2 * 0.8);
    for (let i = 0; i <= N; i++) {
      const s = tot * i / N; let x, y, tx, ty;
      if (s <= L1 - r) { x = p0[0] + d1[0] * s; y = p0[1] + d1[1] * s; tx = d1[0]; ty = d1[1]; }
      else if (s >= L1 + r) { const q = s - L1; x = p1[0] + d2[0] * q; y = p1[1] + d2[1] * q; tx = d2[0]; ty = d2[1]; }
      else {
        const k = (s - L1 + r) / (2 * r), a = (1 - k) * (1 - k), b = 2 * k * (1 - k), e = k * k;
        x = a * (p1[0] - d1[0] * r) + b * p1[0] + e * (p1[0] + d2[0] * r); y = a * (p1[1] - d1[1] * r) + b * p1[1] + e * (p1[1] + d2[1] * r);
        tx = (1 - k) * d1[0] + k * d2[0]; ty = (1 - k) * d1[1] + k * d2[1]; const h = hyp(tx, ty) || 1; tx /= h; ty /= h;
      }
      const w = wf(i / N);
      A.push([x + ty * w[0], y - tx * w[0]]); B.push([x - ty * w[1], y + tx * w[1]]); C.push([x, y]); D.push([tx, ty]);
    }
    return { A, B, C, D, N };
  }
  const cap = (c, x0, y0, x1, y1) => { c.moveTo(x0, y0); c.lineTo(x1, y1); };
  function poly(c, pts, close) { pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (close) c.closePath(); }
  /* 通過各邊中點的平滑封閉曲線 */
  function blob(c, p) {
    const n = p.length; c.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2);
    for (let i = 0; i < n; i++) { const q = p[(i + 1) % n]; c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + q[0]) / 2, (p[i][1] + q[1]) / 2); }
    c.closePath();
  }
  const outline = (c, w) => { c.strokeStyle = K.out; c.lineWidth = w || LW * 2; c.stroke(); };
  /* 管子某一側的陰影帶：從邊緣到內側 k */
  function band(c, t, k, i0, i1, col) {
    c.fillStyle = col; c.beginPath();
    for (let i = i0; i <= i1; i++) (i === i0 ? c.moveTo(t.B[i][0], t.B[i][1]) : c.lineTo(t.B[i][0], t.B[i][1]));
    for (let i = i1; i >= i0; i--) { const e = k * Math.min(1, (i - i0) / 3 + 0.15); c.lineTo(t.B[i][0] + (t.C[i][0] - t.B[i][0]) * e, t.B[i][1] + (t.C[i][1] - t.B[i][1]) * e); }
    c.closePath(); c.fill();
  }

  /* ── 腳 ── */
  function ankle(f) {
    if (f.at) return f.at;
    const a = f.a || 0, px = a > 0 ? Z.ball : -Z.heel, rx = -px, ry = -Z.ankle;
    return [f.x + px + rx * cos(a) - ry * sin(a), rx * sin(a) + ry * cos(a) - (f.lift || 0)];
  }
  function shoe(c, f, an, far) {
    const a = f.a || 0, tb = f.at ? 0 : Math.max(0, a) * cl(1 - (f.lift || 0) / 7, 0, 1);
    c.save(); c.translate(an[0], an[1]); c.rotate(a);
    const ct = cos(-tb), st = sin(-tb);
    /* 前腳掌（x＞13）往回折，讓腳尖貼地 */
    const q = (x, y) => { if (x <= Z.ball) return [x, y]; const u = x - Z.ball, v = y - 12; return [Z.ball + u * ct - v * st, 12 + u * st + v * ct]; };
    const up = [[-8.5, -8], [-10.5, 2], [-10.5, 10], [0, 11], [13, 11], [22, 11], [25, 6.5], [20, 1.6], [13.5, 0.6], [8, -4], [6, -9]].map(p => q(p[0], p[1]));
    const so = [[-10.6, 7.6], [2, 8.2], [13, 8.2], [24.6, 7.2], [25, 10], [23, 12], [13, 12], [0, 12], [-10, 12]].map(p => q(p[0], p[1]));
    c.beginPath(); blob(c, up); poly(c, so, true); outline(c);
    c.fillStyle = far ? K.shoeF : K.shoe; c.beginPath(); blob(c, up); c.fill();
    c.fillStyle = far ? K.soleF : K.sole; c.beginPath(); poly(c, so, true); c.fill();
    c.strokeStyle = K.out; c.lineWidth = 1; c.beginPath(); poly(c, so.slice(0, 4)); c.stroke();
    c.strokeStyle = far ? '#8b9098' : '#c5c9cf'; c.lineWidth = 1.1; c.beginPath();
    [[7, -2.6, 10.6, -4], [10, -0.4, 13, -2]].forEach(l => { const p = q(l[0], l[1] + 1.4), r = q(l[2], l[3] + 1.4); cap(c, p[0], p[1], r[0], r[1]); }); c.stroke();
    c.restore();
  }
  function leg(c, h, f, far) {
    const an = ankle(f), kn = ik(h[0], h[1], an[0], an[1], Z.thigh, Z.shin, f.knee || 1);
    shoe(c, f, an, far);
    const wf = k => { const e = k < 0.5 ? sm(k * 2) : 1; const w = 13.6 - 4.6 * e - 0.9 * Math.max(0, k * 2 - 1); return [w + (Math.abs(k - 0.5) < 0.08 ? 0.5 : 0), w]; };
    const t = tube(h, kn, an, 13, wf), base = far ? K.jeanF : K.jean, sh = far ? K.jeanFS : K.jeanS;
    const path = () => { c.beginPath(); poly(c, t.A.concat(t.B.slice().reverse()), true); };
    path(); c.moveTo(h[0] + 13.6, h[1]); c.arc(h[0], h[1], 13.6, 0, TAU); outline(c);
    c.fillStyle = base; path(); c.fill(); c.beginPath(); c.arc(h[0], h[1], 13.6, 0, TAU); c.fill();
    band(c, t, 0.62, 0, t.N, sh);
    /* 膝後摺線、褲管反摺線 */
    const bend = cl((PI - Math.acos(cl((Math.pow(Z.thigh, 2) + Math.pow(Z.shin, 2) - Math.pow(hyp(an[0] - h[0], an[1] - h[1]), 2)) / (2 * Z.thigh * Z.shin), -1, 1))) / 0.9, 0.15, 1);
    c.strokeStyle = sh; c.lineWidth = 1.5; c.beginPath();
    [[9, 0.5, 10, -0.7 * bend], [11, 0.6, 11, -0.55 * bend], [18, 0.85, 17, -0.1]].forEach(l => {
      const m = (i, w) => { const e = w > 0 ? t.A[i] : t.B[i], k = Math.abs(w); return [t.C[i][0] + (e[0] - t.C[i][0]) * k, t.C[i][1] + (e[1] - t.C[i][1]) * k]; };
      const p = m(l[0], l[1]), r = m(l[2], l[3]); cap(c, p[0], p[1], r[0], r[1]);
    });
    c.stroke();
    c.strokeStyle = K.out; c.globalAlpha *= 0.45; c.lineWidth = 0.9; c.beginPath(); cap(c, t.A[19][0], t.A[19][1], t.B[19][0], t.B[19][1]); c.stroke(); c.globalAlpha /= 0.45;
  }

  /* ── 手 ──
     每種手型＝一條封閉的平滑輪廓（第三個數 1＝尖角），內部只有指縫線、虎口線、指尖陰影與淡指甲。
     座標是放大描的（k＝縮成 px 的倍率）；+x 朝手指方向，w＝手腕中心。relax、grip 依 March 原圖的手描出比例。 */
  const HAND = (() => {
    /* 垂手：原圖座標（往下是指尖）→ 局部（+x 指尖、−y 拇指側） */
    const D = a => a.map(p => [p[1] - 200, 290 - p[0], p[2]]), N = a => a.map(p => [p[0] - 905, p[1] - 195, p[2]]), F = a => a.map(p => [p[0] - 1650, p[1] - 190, p[2]]);
    const Q = (t, g, k) => [180 - (180 + g) * cos(t), -(180 + g) * sin(t), k];   /* 球面上的點：t 從正後方往上的角度，g 離球面多遠 */
    return {
      relax: { k: 0.0385, w: [0, 0],
        o: D([[182, 190, 1], [172, 250], [146, 320], [140, 420], [150, 540], [158, 640], [172, 702], [198, 742], [222, 742], [230, 730, 1], [240, 778], [262, 808], [284, 802], [294, 788, 1], [303, 816], [322, 830], [343, 818], [354, 788, 1], [370, 806], [390, 803], [412, 772], [434, 706], [446, 640], [451, 592, 1], [462, 616], [481, 614], [489, 588], [494, 490], [488, 380], [468, 324], [430, 262], [402, 215], [396, 190, 1]]),
        l: [D([[210, 520], [220, 610], [229, 732]]), D([[291, 534], [295, 660], [294, 790]]), D([[379, 520], [369, 640], [354, 790]]), D([[451, 372], [462, 470], [452, 594]])],
        s: [D([[130, 634], [180, 646], [222, 640], [258, 668], [292, 664], [325, 682], [362, 666], [400, 660], [450, 640], [450, 850], [130, 850]])],
        n: [D([[250, 772], [264, 762], [280, 770]]), D([[306, 790], [323, 780], [340, 788]]), D([[368, 770], [386, 760], [400, 766]])] },
      /* 近側手握繩：看到手背，拇指壓在繩上、四指往下繞過去只露出指節 */
      grip: { k: 0.077, w: [-118, 58],
        o: N([[782, 206, 1], [806, 190], [846, 158], [900, 142], [946, 154], [976, 178], [1006, 208], [1018, 236], [1006, 260], [984, 266, 1], [997, 282], [988, 302], [960, 307, 1], [969, 324], [952, 341], [924, 342, 1], [902, 358], [852, 349], [810, 322], [782, 306, 1]]),
        l: [N([[898, 176], [932, 172], [984, 196]]), N([[942, 252], [962, 262], [986, 266]]), N([[922, 294], [940, 304], [962, 307]]), N([[892, 328], [906, 338], [926, 342]])],
        s: [N([[782, 290], [850, 322], [905, 322], [940, 290], [985, 240], [1030, 240], [1030, 380], [782, 380]])], n: [] },
      /* 遠側手握繩：看到手指那一面，四指並排扣住繩子、拇指從上面壓回來 */
      gripF: { k: 0.077, w: [-128, -46],
        o: F([[1548, 100, 1], [1580, 96], [1624, 78], [1676, 78], [1708, 100], [1719, 136], [1746, 160], [1766, 196], [1758, 232], [1734, 252], [1720, 252, 1], [1712, 270], [1690, 278], [1674, 268, 1], [1662, 286], [1638, 292], [1622, 278, 1], [1604, 292], [1572, 280], [1536, 246], [1514, 200], [1500, 190, 1]]),
        l: [F([[1628, 162], [1640, 214], [1622, 280]]), F([[1672, 168], [1690, 214], [1674, 270]]), F([[1712, 146], [1733, 196], [1720, 254]]), F([[1660, 106], [1644, 136], [1654, 166], [1684, 158], [1718, 136]]), F([[1636, 160], [1596, 172], [1572, 196], [1574, 244]])],
        s: [F([[1540, 236], [1600, 252], [1680, 244], [1770, 215], [1770, 310], [1540, 310]])], n: [] },
      /* 握推車橫桿（看到桿的端面）：手背在上，四指由上繞到前面、指尖扣回，拇指由下方扣住；中間的洞看得到握把 */
      wrap: { k: 0.1, w: [-104, 2],
        o: [[-112, -40, 1], [-86, -58], [-56, -96], [-14, -126], [36, -134], [80, -112], [106, -66], [113, -10], [100, 34], [74, 48], [60, 42, 1], [70, 62], [62, 84], [30, 98], [-20, 98], [-62, 76], [-88, 52], [-112, 44, 1]],
        h: [[-28, -34], [-10, -76], [18, -80], [42, -50], [46, 0], [37, 36], [8, 50], [-19, 38], [-30, 4]],
        l: [[[14, -126], [62, -98], [86, -44], [80, 22]], [[-74, 22], [-44, 54], [4, 62]], [[80, 22], [74, 36], [58, 42]]],
        s: [[[-112, 26], [-60, 52], [-10, 78], [80, 60], [80, 120], [-112, 120]], [[96, -70], [92, -10], [70, 30], [70, 60], [130, 60], [130, -70]]], n: [] },
      /* 掌推：掌根與手指貼在 x＝0 的面上，指尖朝上，拇指從掌根斜向分開 */
      palm: { k: 0.108, w: [-92, 4],
        o: [[-104, -36, 1], [-94, -42], [-98, -60], [-112, -78], [-122, -98], [-114, -112], [-100, -106], [-86, -84], [-78, -76, 1], [-82, -104], [-82, -134], [-72, -147], [-61, -137], [-59, -120, 1], [-61, -148], [-52, -165], [-41, -158], [-38, -128, 1], [-38, -146], [-29, -156], [-19, -147], [-17, -112, 1], [-16, -120], [-8, -127], [0, -118], [1, -80], [2, -30], [3, 14], [0, 42], [-18, 56], [-56, 54], [-86, 45], [-104, 44, 1]],
        l: [[[-57, -68], [-60, -96], [-59, -122]], [[-37, -64], [-39, -96], [-38, -130]], [[-17, -58], [-18, -84], [-17, -114]], [[-60, -14], [-70, -44], [-79, -76]]],
        s: [[[-110, 28], [-60, 36], [-24, 30], [-12, 0], [-10, -56], [-6, -130], [10, -130], [10, 70], [-110, 70]]], n: [[[-76, -134], [-71, -127], [-65, -134]], [[-55, -152], [-49, -145], [-43, -152]], [[-33, -143], [-28, -137], [-23, -143]]] },
      /* 握棒球（球半徑 180、球心 (180,0)）：食指中指併攏扣在球的上後方，無名指小指彎起收在側邊，拇指在球下方 */
      hold: { k: 0.1, w: [-104, 0],
        o: [[-112, -42, 1], [-78, -50], [-40, -76], Q(0.42, 32), Q(0.7, 30), Q(1, 27), Q(1.24, 20), Q(1.35, 2), Q(1.27, -15), Q(1.19, -20, 1), Q(1.31, -27), Q(1.38, -43), Q(1.26, -60), Q(0.9, -64), Q(0.62, -60, 1), [112, -54], [127, -30], [112, -6, 1], [121, 6], [116, 31], [94, 43], [66, 46, 1], Q(-0.52, -22), Q(-0.76, -25), Q(-1, -23), Q(-1.13, -3), Q(-1.03, 20), Q(-0.74, 30), Q(-0.44, 33), [-52, 66], [-112, 44, 1]],
        l: [[Q(0.42, -14), Q(0.8, -17), Q(1.2, -20)], [[40, -50], [62, -62], Q(0.62, -60)], [[70, -14], [92, -12], [113, -6]], [[-26, 26], [16, 44], [66, 46]]],
        s: [[[-112, 26], [-40, 44], [0, 74], [50, 104], [104, 146], [120, 200], [-112, 200]], [[84, -4], [100, 0], [135, -8], [135, 60], [60, 60], [70, 34]], [Q(1.12, 50), Q(1.12, -80), Q(1.6, -80), Q(1.6, 50)]], n: [[Q(1.2, 13), Q(1.26, 1), Q(1.2, -11)], [Q(1.24, -31), Q(1.3, -43), Q(1.22, -54)]] }
    };
  })();
  /* 平滑封閉曲線：Catmull-Rom 轉三次 bezier；尖角點不取切線 */
  function smooth(c, P, open) {
    const n = P.length, T = i => { const p = P[i]; if (p[2]) return [0, 0]; const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; if (open && (i === 0 || i === n - 1)) { const q = P[i ? i - 1 : 1], g = i ? 1 : -1; return [(p[0] - q[0]) * g / 4, (p[1] - q[1]) * g / 4]; } return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
    c.moveTo(P[0][0], P[0][1]);
    for (let i = 0; i < (open ? n - 1 : n); i++) { const j = (i + 1) % n, t = T(i), v = T(j), p = P[i], q = P[j]; c.bezierCurveTo(p[0] + t[0], p[1] + t[1], q[0] - v[0], q[1] - v[1], q[0], q[1]); }
    if (!open) c.closePath();
  }
  /* 有粗細的墨線：起點尖、末端粗 w（局部單位） */
  function ink(c, P, w) {
    const n = P.length, A = [], B = [];
    P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], L = hyp(b[0] - a[0], b[1] - a[1]) || 1, q = w * (0.22 + 0.78 * i / (n - 1)) / 2, nx = -(b[1] - a[1]) / L * q, ny = (b[0] - a[0]) / L * q; A.push([p[0] + nx, p[1] + ny]); B.unshift([p[0] - nx, p[1] - ny]); });
    A[0][2] = A[n - 1][2] = B[0][2] = B[n - 1][2] = 1; c.beginPath(); smooth(c, A.concat(B)); c.fill();
  }
  const glyph = (h, far) => HAND[h.type === 'grip' ? (far ? 'gripF' : 'grip') : (h.type || 'relax')];
  function drawForeHand(c, e, h, far) {
    const col = far ? K.skinF : K.skin, sh = far ? '#d59f74' : K.skinS, wx = h.wx, wy = h.wy, G = glyph(h, far), k = G.k;
    const L = hyp(wx - e[0], wy - e[1]) || 1, ux = (wx - e[0]) / L, uy = (wy - e[1]) / L, nx = uy, ny = -ux, v = [wx - ux * 0.6, wy - uy * 0.6], m = [e[0] * 0.6 + wx * 0.4, e[1] * 0.6 + wy * 0.4];
    const arm = () => { c.beginPath(); poly(c, [[e[0] + nx * 6, e[1] + ny * 6], [m[0] + nx * 5.8, m[1] + ny * 5.8], [v[0] + nx * 3.9, v[1] + ny * 3.9], [v[0] - nx * 3.9, v[1] - ny * 3.9], [m[0] - nx * 5.6, m[1] - ny * 5.6], [e[0] - nx * 6, e[1] - ny * 6]], true); };
    const frame = fn => { c.save(); c.translate(wx, wy); c.rotate(h.ga); c.scale(k, k); c.translate(-G.w[0], -G.w[1]); fn(); c.restore(); };
    c.lineJoin = 'round'; c.lineCap = 'round';
    arm(); outline(c, LW * 1.4); c.beginPath(); c.arc(wx, wy, 3.9, 0, TAU); outline(c, LW * 1.4);   /* 手腕轉角也描到，外框不斷線 */
    frame(() => { c.beginPath(); smooth(c, G.o); outline(c, LW * 1.35 / k); });
    c.fillStyle = col; arm(); c.fill(); c.beginPath(); c.arc(wx, wy, 3.9, 0, TAU); c.fill();
    if (!far) { c.fillStyle = sh; c.globalAlpha *= 0.75; c.beginPath(); poly(c, [[e[0] - nx * 6, e[1] - ny * 6], [m[0] - nx * 5.6, m[1] - ny * 5.6], [v[0] - nx * 3.9, v[1] - ny * 3.9], [m[0] - nx * 3.2, m[1] - ny * 3.2], [e[0] - nx * 2, e[1] - ny * 2]], true); c.fill(); c.globalAlpha /= 0.75; }
    frame(() => {
      c.fillStyle = col; c.beginPath(); smooth(c, G.o); if (G.h) smooth(c, G.h); c.fill('evenodd');
      c.save(); c.beginPath(); smooth(c, G.o); if (G.h) smooth(c, G.h); c.clip('evenodd');
      c.fillStyle = sh; c.globalAlpha *= 0.62; G.s.forEach(s => { c.beginPath(); smooth(c, s); c.fill(); }); c.globalAlpha /= 0.62;
      c.strokeStyle = '#c9824f'; c.lineWidth = 0.38 / k; G.n.forEach(s => { c.beginPath(); c.moveTo(s[0][0], s[0][1]); c.quadraticCurveTo(2 * s[1][0] - (s[0][0] + s[2][0]) / 2, 2 * s[1][1] - (s[0][1] + s[2][1]) / 2, s[2][0], s[2][1]); c.stroke(); }); c.restore();
      c.fillStyle = K.out; G.l.forEach(l => ink(c, l, 0.85 / k));
      if (G.h) { c.beginPath(); smooth(c, G.h); c.strokeStyle = K.out; c.lineWidth = 1 / k; c.stroke(); }
    });
  }
  // Contact points use the unscaled coordinates of the articulated hand, in cm.
  // The target belongs to the prop. Solve the wrist from that point before the elbow.
  const contacts = new Image();
  contacts.src = 'assets/newton_2_march_1231/contact.webp';
  function contactWrist(h) {
    const {cel,angle,size,at} = h.contact, [u,v] = at;
    const scale=size||1.68, cs=cos(angle), sn=sin(angle);
    return {
      wx:h.x-scale*(u*cs-v*sn), wy:h.y-scale*(u*sn+v*cs),
      ga:angle, r:scale, advance:cel
    };
  }
  M.palm = function(x,y,angle,round=false,far=false) {
    return {x,y,type:'palm',a:angle,contact: {
      cel:round?(far?21:17):(far?22:16),angle:-PI/2+angle,
      size:far?1.57:1.64,at: [5.5,round?(far?2.65:2.86):(far?2.65:2.91)]
    }};
  };
  M.loose = function(x,y,angle,far=false) {
    return {x,y,type:'relax',a:angle,contact:{cel:far?23:15,angle,size:1.64,at:[5,0]}};
  };
  // The head and hair share a pivot. The trailing ponytail lags the head turn.
  function pony(c,angle){
    c.save();c.translate(47,251);c.rotate(angle||0);
    const draw=(path,col,stroke,w)=>{
      const p=new Path2D(path);c.fillStyle=col;c.fill(p);
      if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
    };
    draw('M36 -37C-58 -162 -278 -126 -326 44Q-289 15 -258 14C-349 111 -229 236 -395 280Q-279 328 -197 262Q-158 238 -133 188Q-122 247 -176 280C-40 256 0 103 -2 42Z','#342726',K.out,31);
    draw('M-16 -17Q-151 -81 -247 42C-197 8 -145 10 -131 30Q-181 -8 -241 148Q-220 32 -257 50Q-223 -55 -122 -64Z','#675050');
    draw('M-25 42Q-29 166 -128 226L-99 151Q-190 248 -275 269Q-185 249 -168 96Q-145 172 -25 42Z','#231a1e');
    draw('M-39 -32Q-76 4 -55 60Q-38 91 -6 79Q-25 16 16 -3Z','#f4a351',K.out,14);
    c.restore();
  }
  function aprilHair(c){
    const p=new Path2D('M47 426 C-26 321 3 130 154 48 Q317 -50 496 42 C627 82 699 242 616 429 Q592 300 515 210 Q444 303 288 328 Q313 314 338 277 Q238 320 180 363 L165 496 Q136 421 47 426 Z');
    c.lineWidth=36;c.strokeStyle=K.out;c.stroke(p);c.fillStyle='#372a29';c.fill(p);
    c.fillStyle='#493532';
    c.fill(new Path2D('M39 278Q109 25 353 48Q479 58 511 141Q311 90 162 253Q172 186 208 151Q98 207 39 278'));
    c.fillStyle='#725654';
    c.fill(new Path2D('M115 150Q250 13 431 93Q232 60 135 180L122 185Z M526 91Q624 153 612 265Q590 174 511 142Z'));
    c.lineWidth=12;c.strokeStyle='#251c20';
    c.stroke(new Path2D('M127 304Q169 229 255 189 M296 273Q430 212 463 148 M543 227Q601 303 599 374'));
    c.strokeStyle=K.out;
  }

  // Glove-free pitch, baked from the articulated right hand. The wrist is the pivot.
  // The first nineteen frames share the actual sphere centre with the lesson.
  const atlas = new Image();
  atlas.src = 'assets/newton_2_march_1231/pitch.webp?v=20261231-e';
  const contact=[[9.35,6.151559],[9.766667,6.601741],[10.183333,6.888597],[10.6,7.083534],[11.133333,7.349498],[11.666667,7.517492],[12.2,7.608656],[12.75,7.644752],[13.3,7.618501],[13.85,7.535028],[14.4,7.397693],[14.95,7.208685],[15.5,6.969332],[16,6.67967],[16.5,6.348751],[17,5.976038],[17.416667,5.579183],[17.833333,5.151271],[18.25,4.690974]];
  function pitchWrist(h,S){
    const {effort:k,follow:f,bx,by}=h.pitch;
    const cel=Math.round(cl((k-.886)/.114,0,1)*18);
    const advance=f?18+Math.round(6*sm(f/.15)+8*sm((f-.12)/.52)):cel;
    const line=key([[0,-2.08],[.52,-2.03],[.74,-1.94],[.86,-1.64],[.93,-1.09],[1,-.51]],k);
    const [a,b]=contact[cel],ang=line-Math.atan2(b,a);
    const r=h.pitch.radius/3.75;
    const wx=bx-r*(a*cos(ang)-b*sin(ang)),wy=by-r*(a*sin(ang)+b*cos(ang));
    if(!f)return {wx,wy,ga:ang,r,advance};
    const theta=Math.atan2(wy-S[1],wx-S[0]);
    const t=sm(f),turn=sm(f/.46);
    // Ease the hand under the free ball before completing the wrist snap.
    const sweep=f-.042*(1-Math.exp(-f/.09))*(1-sm(f/.49));
    const a0=theta+(1.39-theta)*(1-(1-cl(sweep/.59,0,1))**1.52)+.21*t;
    const reach=hyp(wy-S[1],wx-S[0])*(1-turn)+(67+3.55*Math.sin(Math.min(1,f/.54)*PI))*turn;
    const palm=key([[0,ang],[.085,-.4],[.175,.21],[.29,.9],[.55,1.48],[.75,1.52],[1,1.34]],f);
    return {wx:S[0]+reach*cos(a0),wy:S[1]+reach*sin(a0),ga:palm,r,advance};
  }
  function pitchHand(c,e,h,far){
    const {wx,wy,r,ga,advance}=h,dx=wx-e[0],dy=wy-e[1],len=hyp(dx,dy)||1;
    const nx=dy/len,ny=-dx/len;
    const q=(k,d)=>[e[0]+k*dx+nx*d,e[1]+k*dy+ny*d];
    const end=(x,y)=>[wx+r*(x*cos(ga)-y*sin(ga)),wy+r*(x*sin(ga)+y*cos(ga))];
    const skin=far?'#efb98e':K.skin;
    const left=h.contact?q(1,3.95):end(1.2,-2.1),right=h.contact?q(1,-3.95):end(1.2,2.14);
    c.save();c.lineJoin='round';c.lineCap='round';
    c.beginPath();c.arc(wx,wy,3.92,0,TAU);c.lineWidth=1.55;c.strokeStyle=K.out;c.stroke();c.fillStyle=skin;c.fill();
    c.beginPath();c.moveTo(...q(0,6));c.bezierCurveTo(...q(.45,6.4),...q(.75,4.1),...left);
    c.lineTo(...right);c.bezierCurveTo(...q(.74,-4.25),...q(.38,-6.4),...q(0,-6));c.closePath();
    c.lineWidth=1.65;c.strokeStyle=K.out;c.stroke();c.fillStyle=skin;c.fill();
    c.beginPath();c.moveTo(...q(0,-2));c.quadraticCurveTo(...q(.36,-4.2),...q(.88,-3.75));c.quadraticCurveTo(...q(.38,-6.45),...q(0,-5.84));c.closePath();c.fillStyle=far?'#d08e66':K.skinS;c.fill();
    c.beginPath();c.arc(wx,wy,3.9,0,TAU);c.fillStyle=skin;c.fill();
    c.translate(wx,wy);c.rotate(ga);c.scale(r,r);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    const cols=h.contact?5:6;
    c.drawImage(h.contact?contacts:atlas,(advance%cols)*336,Math.floor(advance/cols)*280+(far&&h.contact?1400:0),336,280,-4,-8,24,20);
    c.restore();
  }

  function arm(c, S, h0, far) {
    const h = Object.assign({}, h0), pb = h.elbow == null ? -1 : -h.elbow, ty = h.type || 'relax', G = glyph(h, far); let e;
    const touch=h.contact && contacts.complete && (contacts.naturalWidth||contacts.width);
    const special=(h.pitch || h.offHand)&&atlas.complete&&(atlas.naturalWidth||atlas.width);
    if(touch){
      Object.assign(h,contactWrist(h));
      e=ik(S[0],S[1],h.wx,h.wy,Z.upper,Z.fore,pb);
    }else if(special&&h.pitch){
      Object.assign(h,pitchWrist(h,S));
      e=ik(S[0],S[1],h.wx,h.wy,Z.upper,Z.fore,pb);
    }else if (ty === 'relax' && h.a == null) {
      e = ik(S[0], S[1], h.x, h.y, Z.upper, Z.fore + Z.palm, pb);
      h.ga = Math.atan2(h.y - e[1], h.x - e[0]); h.wx = h.x - cos(h.ga) * Z.palm; h.wy = h.y - sin(h.ga) * Z.palm;
    } else {
      h.ga = ty === 'grip' ? (h.bar || 0) : (h.a || 0);
      const ox = ty === 'relax' ? -Z.palm : G.w[0] * G.k, oy = ty === 'relax' ? 0 : G.w[1] * G.k;
      h.wx = h.x + cos(h.ga) * ox - sin(h.ga) * oy; h.wy = h.y + sin(h.ga) * ox + cos(h.ga) * oy;
      e = ik(S[0], S[1], h.wx, h.wy, Z.upper, Z.fore, pb);
    }
    if(touch || special){
      if(far&&!touch){h.r=1.73;h.advance=33;h.ga+=.06}
      pitchHand(c,e,h,far)
    }else drawForeHand(c, e, h, far);
    /* 袖子：肩 → 肘 → 前臂前段，一條連續的管子；肩頭不描邊，和襯衫接成一片 */
    const W = [h.wx, h.wy], t = tube(S, e, W, 9, k => { const w = 10.4 - 2.3 * sm(k * 1.3); return [w, w]; }, hyp(e[0] - S[0], e[1] - S[1]) + 5);
    const base = far ? K.shirtF : K.shirt;
    const body = () => { c.beginPath(); poly(c, t.A.concat(t.B.slice().reverse()), true); };
    if (far) { body(); outline(c); }
    c.fillStyle = base; body(); c.fill(); c.beginPath(); c.arc(S[0], S[1], far ? 10.4 : 11, 0, TAU); c.fill();
    band(c, t, 0.6, far ? 0 : 3, t.N, K.shirtS);
    if (!far) { c.strokeStyle = K.out; c.lineWidth = LW; c.lineCap = 'round'; c.beginPath(); poly(c, t.A.slice(3)); poly(c, t.B.slice(4)); c.stroke(); }
    /* 肘部摺線 */
    c.strokeStyle = K.shirtS; c.lineWidth = 1.4; c.beginPath();
    [[12, 0.8, 11, 0], [14, 0.75, 14, -0.1]].forEach(l => { const A = t.A[l[0]], C1 = t.C[l[0]], C2 = t.C[l[2]]; cap(c, C1[0] + (A[0] - C1[0]) * l[1], C1[1] + (A[1] - C1[1]) * l[1], C2[0], C2[1]); }); c.stroke();
    /* 捲起的袖口 */
    const n = t.N, p = t.C[n], d = t.D[n]; c.save(); c.translate(p[0], p[1]); c.rotate(Math.atan2(d[1], d[0]));
    c.beginPath(); blob(c, [[-4, -9.2], [3.6, -8.8], [4.6, 0], [3.6, 8.8], [-4, 9.2], [-3.4, 0]]); outline(c, LW * 1.8); c.fillStyle = base; c.fill();
    c.strokeStyle = K.shirtS; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0.6, -7); c.quadraticCurveTo(1.8, 0, 0.6, 7); c.stroke(); c.restore();
    return e;
  }

  /* ── 頭：以 750 單位高的座標畫，再縮到約 46 px ── */
  function head(c, x, y, ang, o) {
    const k = 0.0625, f = o.face || 'calm', bl = o.blink || 0, gz = o.gaze || [0, 0], eff = f === 'effort' || f === 'shout';
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, k); c.translate(-315, -665);
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = K.out;
    const face = () => { c.moveTo(150, 330); c.lineTo(165, 590); c.bezierCurveTo(215, 700, 330, 740, 420, 738); c.bezierCurveTo(530, 725, 598, 620, 602, 540); c.lineTo(610, 330); c.lineTo(500, 180); c.lineTo(230, 200); c.closePath(); };
    const ear = () => { c.moveTo(150, 455); c.bezierCurveTo(95, 415, 45, 440, 48, 500); c.bezierCurveTo(52, 570, 110, 610, 175, 582); c.closePath(); };
    const hair = () => {
      c.moveTo(62, 455); c.bezierCurveTo(15, 390, -8, 290, 22, 205); c.bezierCurveTo(70, 80, 210, 5, 340, 8); c.bezierCurveTo(430, 10, 505, 45, 540, 92);
      c.bezierCurveTo(610, 115, 665, 200, 656, 290); c.bezierCurveTo(652, 340, 632, 375, 612, 396); c.bezierCurveTo(604, 330, 580, 270, 540, 215);
      c.bezierCurveTo(505, 275, 455, 312, 398, 322); c.lineTo(436, 232); c.bezierCurveTo(390, 290, 325, 332, 254, 338); c.lineTo(282, 268); c.bezierCurveTo(250, 315, 215, 345, 188, 366);
      c.bezierCurveTo(178, 410, 180, 460, 172, 505); c.lineTo(142, 450); c.bezierCurveTo(115, 432, 85, 430, 62, 455); c.closePath();
    };
    if (o.april) pony(c,o.tail);
    c.lineWidth = 62; c.beginPath(); face(); ear(); if(!o.april)hair(); c.stroke();
    c.fillStyle = K.skin; c.beginPath(); face(); c.fill(); 
    c.fillStyle = K.skinS; c.globalAlpha *= 0.55; c.beginPath(); c.moveTo(165, 590); c.bezierCurveTo(215, 700, 330, 740, 420, 738); c.bezierCurveTo(330, 700, 240, 650, 215, 520); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(185, 370); c.lineTo(260, 345); c.lineTo(405, 330); c.lineTo(540, 225); c.lineTo(600, 330); c.lineTo(540, 262); c.lineTo(410, 365); c.lineTo(262, 372); c.lineTo(188, 400); c.fill(); c.globalAlpha /= 0.55;
    c.fillStyle = K.skin; c.beginPath(); ear(); c.fill(); c.lineWidth = 15; c.beginPath(); c.moveTo(150, 455); c.bezierCurveTo(95, 415, 45, 440, 48, 500); c.bezierCurveTo(52, 570, 110, 610, 172, 582); c.stroke();
    c.lineWidth = 12; c.beginPath(); c.moveTo(84, 486); c.bezierCurveTo(110, 460, 135, 485, 136, 520); c.moveTo(134, 510); c.bezierCurveTo(100, 505, 105, 545, 134, 552); c.stroke();
    if(o.april)aprilHair(c);else {
    c.fillStyle = K.hair; c.beginPath(); hair(); c.fill(); c.lineWidth = 14; c.stroke();
    c.strokeStyle = K.hairH; c.lineWidth = 26; c.beginPath(); c.moveTo(150, 135); c.bezierCurveTo(220, 72, 320, 58, 405, 80); c.stroke();
    c.lineWidth = 12; c.beginPath(); c.moveTo(95, 330); c.bezierCurveTo(75, 280, 85, 215, 115, 180); c.stroke(); c.strokeStyle = K.out;
    }
    if(o.april){
      c.fillStyle='#f8a37f';for(const x of [292,554]){c.beginPath();c.ellipse(x,550,38,19,-.08,0,TAU);c.fill()}
      c.fillStyle='#fac279';c.beginPath();c.arc(132,564,15,0,TAU);c.fill();c.strokeStyle=K.out;c.lineWidth=8;c.stroke();
    }
    /* 眼 */
    const E = [[348, 468, 1], [540, 466, 0.86]];
    E.forEach((e, i) => {
      if (f === 'happy' || bl > 0.75 || (f === 'shout')) {
        c.lineWidth = 19; c.beginPath(); const d = f === 'happy' ? -1 : (f === 'shout' ? -1 : 1);
        c.moveTo(e[0] - 44 * e[2], e[1] + 6 - d * 4); c.quadraticCurveTo(e[0], e[1] + 6 + d * 38, e[0] + 44 * e[2], e[1] + 6 - d * 4); c.stroke(); return;
      }
      const op = (1 - bl) * (eff ? 0.72 : 1);
      c.save(); c.beginPath(); c.ellipse(e[0], e[1], 54 * e[2], 44 * op, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.clip();
      c.fillStyle = '#17191f'; c.beginPath(); c.ellipse(e[0] + 8 + gz[0] * 14, e[1] + gz[1] * 12, 33 * e[2], 41, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(e[0] + 19 + gz[0] * 14, e[1] - 15 * op + gz[1] * 12, 11, 0, TAU); c.fill(); c.restore();
      c.lineWidth = 17; c.beginPath(); c.ellipse(e[0], e[1], 56 * e[2], 44 * op, 0, PI * 1.08, PI * 1.92); c.stroke();
    });
    /* 眉 */
    c.lineWidth = 25; c.beginPath();
    if (eff) { c.moveTo(272, 352); c.quadraticCurveTo(345, 350, 408, 396); c.moveTo(498, 394); c.quadraticCurveTo(530, 355, 590, 346); }
    else if (f === 'happy' || f === 'smile') { c.moveTo(278, 366); c.quadraticCurveTo(335, 334, 396, 362); c.moveTo(505, 360); c.quadraticCurveTo(545, 334, 586, 356); }
    else { c.moveTo(278, 368); c.quadraticCurveTo(340, 350, 400, 378); c.moveTo(503, 378); c.quadraticCurveTo(545, 354, 588, 362); }
    c.stroke();
    /* 黑框眼鏡 */
    c.lineWidth = 21; c.beginPath(); c.moveTo(140, 440); c.lineTo(245, 432);
    const box = (x0, y0, x1, y1, r) => { c.moveTo(x0 + r, y0); c.lineTo(x1 - r, y0); c.quadraticCurveTo(x1, y0, x1, y0 + r); c.lineTo(x1 - r * 0.4, y1 - r); c.quadraticCurveTo(x1 - r * 0.6, y1, x1 - r * 1.6, y1); c.lineTo(x0 + r * 1.6, y1); c.quadraticCurveTo(x0 + r * 0.5, y1, x0 + r * 0.4, y1 - r); c.lineTo(x0, y0 + r); c.quadraticCurveTo(x0, y0, x0 + r, y0); };
    box(242, 404, 430, 534, 30); box(480, 404, 636, 534, 28); c.moveTo(430, 440); c.quadraticCurveTo(455, 428, 480, 440); c.stroke();
    c.save();c.strokeStyle='rgba(230,253,255,.45)';c.lineWidth=12;c.beginPath();c.moveTo(278,424);c.lineTo(263,462);c.moveTo(515,425);c.lineTo(505,451);c.stroke();c.restore();
    /* 鼻、嘴 */
    c.lineWidth = 14; c.beginPath(); c.moveTo(466, 518); c.lineTo(488, 552); c.lineTo(466, 572); c.stroke();
    if (eff) {
      c.beginPath(); c.moveTo(372, 622); c.quadraticCurveTo(440, 606, 510, 604); c.quadraticCurveTo(526, 628, 508, 656); c.quadraticCurveTo(440, 660, 388, 680); c.quadraticCurveTo(360, 655, 372, 622); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 15; c.stroke();
      c.lineWidth = 9; c.beginPath(); c.moveTo(372, 650); c.quadraticCurveTo(440, 634, 514, 630); c.stroke();
    } else if (f === 'happy' || f === 'smile') {
      c.beginPath(); c.moveTo(372, 606); c.quadraticCurveTo(445, 634, 520, 598); c.quadraticCurveTo(508, 676, 446, 680); c.quadraticCurveTo(388, 676, 372, 606); c.closePath(); c.fillStyle = '#c4534d'; c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(380, 610); c.quadraticCurveTo(445, 634, 514, 604); c.lineTo(508, 624); c.quadraticCurveTo(445, 650, 390, 632); c.fill();
      c.lineWidth = 14; c.beginPath(); c.moveTo(372, 606); c.quadraticCurveTo(445, 634, 520, 598); c.quadraticCurveTo(508, 676, 446, 680); c.quadraticCurveTo(388, 676, 372, 606); c.stroke();
    } else { c.lineWidth = 16; c.beginPath(); c.moveTo(390, 626); c.quadraticCurveTo(440, 646, 490, 618); c.stroke(); }
    if (o.sweat > 0.02) {
      c.globalAlpha *= o.sweat; c.fillStyle = '#6fd0f2'; c.strokeStyle = '#1d6f96'; c.lineWidth = 9;
      [[212, 560, 1.15], [565, 300, 0.85]].forEach(d => { c.beginPath(); c.moveTo(d[0], d[1] - 44 * d[2]); c.bezierCurveTo(d[0] + 34 * d[2], d[1] + 6, d[0] + 22 * d[2], d[1] + 34 * d[2], d[0], d[1] + 34 * d[2]); c.bezierCurveTo(d[0] - 22 * d[2], d[1] + 34 * d[2], d[0] - 34 * d[2], d[1] + 6, d[0], d[1] - 44 * d[2]); c.fill(); c.stroke(); });
    }
    c.restore();
  }

  /* ── 整個人 ── */
  M.draw = function (c, p, mid) {
    const sc = p.sc || 1, H = p.hip, lean = p.lean || 0, cv = p.curve || 0;
    c.save(); c.translate(p.x || 0, p.y || 0); c.scale(p.flip ? -sc : sc, sc);
    if (p.shadow !== false && !p.footN.at) {
      const a = p.footN.x, b = p.footF.x; c.fillStyle = 'rgba(5,16,12,0.42)'; c.beginPath(); c.ellipse((a + b) / 2 + 7, 2, Math.abs(a - b) / 2 + 26, 5, 0, 0, TAU); c.fill();
    }
    if (p.rot) { const v = p.pivot || H; c.translate(v[0], v[1]); c.rotate(p.rot); c.translate(-v[0], -v[1]); }
    c.lineJoin = 'round'; c.lineCap = 'round';
    /* 脊椎：下段角度 lean−curve/2、上段 lean＋curve/2 的二次曲線；T(u,w) 沿脊椎 u、往前 w */
    const a0 = lean - cv * 0.5, a1 = lean + cv * 0.5, h2 = Z.torso / 2;
    const m = [H[0] + sin(a0) * h2, H[1] - cos(a0) * h2], n = [m[0] + sin(a1) * h2, m[1] - cos(a1) * h2];
    const T = (u, w) => {
      const v = 1 - u, x = v * v * H[0] + 2 * u * v * m[0] + u * u * n[0], y = v * v * H[1] + 2 * u * v * m[1] + u * u * n[1], a = a0 + (a1 - a0) * cl(u, 0, 1);
      return [x + cos(a) * w, y + sin(a) * w];
    };
    const sN = p.shN || [0, 0], sF = p.shF || [0, 0], SN = T(0.85 + sN[0], -11.3 + sN[1]), SF = T(0.86 + sF[0], 11 + sF[1]);
    leg(c, T(0, 4), p.footF, true);
    arm(c, SF, p.handF, true);
    c.beginPath(); const pel = [T(0.12, -16), T(-0.1, -17), T(-0.2, -8), T(-0.17, 6), T(-0.08, 17), T(0.12, 16)]; blob(c, pel); outline(c); c.fillStyle = K.jean; c.fill();
    leg(c, T(0, -3), p.footN, false);

    /* 脖子 */
    const hb = T(1.08, 3.5), nk = [T(0.93, -6), [hb[0] - 6.5, hb[1] - 6], [hb[0] + 8, hb[1] - 5], T(0.93, 10)];
    c.beginPath(); poly(c, nk, true); outline(c); c.fillStyle = K.skinS; c.fill();
    /* 襯衫＋T 恤：整片輪廓一次描邊（含近側肩頭），裡面再分色 */
    const hm = 0.24 * (p.hem || 0), back = [T(1.0, -7), T(0.94, -13), T(0.8, -18.5), T(0.6, -19), T(0.3, -17), T(0.08 + hm * 0.5, -18), T(-0.15 + hm, -20)];
    const front = [T(-0.12 + hm, 19), T(0.08 + hm * 0.6, 17.5), T(0.3, 17), T(0.6, 19.5), T(0.8, 19), T(0.93, 15), T(1.0, 9)];
    const curve = (pts, first) => { first ? c.moveTo(pts[0][0], pts[0][1]) : c.lineTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); const e = pts[pts.length - 1]; c.lineTo(e[0], e[1]); };
    const shape = () => { c.beginPath(); curve(back, true); const q = T(-0.19 + hm, 0); c.quadraticCurveTo(q[0], q[1], front[0][0], front[0][1]); curve(front); c.closePath(); };
    const knob = () => { c.moveTo(SN[0] + 10.4, SN[1]); c.arc(SN[0], SN[1], 10.4, 0, TAU); };
    shape(); knob(); outline(c);
    c.fillStyle = K.tee; shape(); c.fill();
    /* 原子 */
    const at = T(0.56, 8.2); c.save(); shape(); c.clip();
    c.fillStyle = K.teeS; c.beginPath(); poly(c, [T(0.98, -2), T(0.6, -4), T(-0.2, -4), T(-0.2, 2), T(0.5, 0.5), T(0.9, 2)], true); c.fill();
    c.translate(at[0], at[1]); c.rotate(lean); c.strokeStyle = '#fff'; c.lineWidth = 1.15; c.scale(0.86, 1);
    for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 0, 9.4, 3.6, PI / 2 + i * PI / 3, 0, TAU); c.stroke(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 1.9, 0, TAU); c.fill(); c.restore();
    /* 遠側衣襟、近側衣襟 */
    c.save(); shape(); knob(); c.clip('nonzero');
    c.beginPath(); poly(c, [T(1.04, 7), T(0.9, 13.5), T(0.6, 17), T(0.25, 14.6), T(-0.22, 15.5), T(-0.25, 30), T(1.04, 30)], true); c.fillStyle = K.shirtF; c.fill(); c.strokeStyle = K.out; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); poly(c, [T(1.06, 0), T(0.9, 1), T(0.74, 0.4), T(0.6, -1.8), T(0.25, -3), T(-0.3, -1), T(-0.3, -40), T(1.06, -40)], true); c.fillStyle = K.shirt; c.fill(); c.stroke();
    c.fillStyle = K.shirtS; c.beginPath(); poly(c, [T(0.75, -26), T(0.75, -17), T(0.45, -12), T(0.2, -12.5), T(-0.2, -14), T(-0.25, -26)], true); c.fill();
    c.strokeStyle = K.shirtS; c.lineWidth = 1.5; c.beginPath(); [[0.36, -4, 0.24, -11], [0.18, -4.5, 0.1, -10], [0.02, -4, -0.06, -8]].forEach(l => { const a = T(l[0], l[1]), b = T(l[2], l[3]); cap(c, a[0], a[1], b[0], b[1]); }); c.stroke(); c.restore();
    /* T 恤領口、襯衫領 */
    const g0 = T(0.98, -3), g1 = T(0.88, 4), g2 = T(0.98, 9); c.beginPath(); c.moveTo(g0[0], g0[1]); c.quadraticCurveTo(g1[0], g1[1], g2[0], g2[1]); const g3 = T(1.06, 8), g4 = T(1.06, -3); c.lineTo(g3[0], g3[1]); c.lineTo(g4[0], g4[1]); c.fillStyle = K.skinS; c.fill(); c.strokeStyle = K.out; c.lineWidth = 1.3; c.beginPath(); c.moveTo(g0[0], g0[1]); c.quadraticCurveTo(g1[0], g1[1], g2[0], g2[1]); c.stroke();
    c.lineWidth = 1.7;
    c.beginPath(); poly(c, [T(1.05, 8), T(0.98, 13), T(0.86, 13.6), T(0.95, 7.6)], true); c.fillStyle = K.shirtF; c.fill(); c.stroke();
    c.beginPath(); poly(c, [T(1.08, -8), T(1.06, -3), T(0.96, -0.5), T(0.85, -0.6), T(0.9, -8), T(0.98, -11)], true); c.fillStyle = K.shirt; c.fill(); c.stroke();
    if (p.headTop) arm(c, SN, p.handN, false);
    head(c, hb[0] + 0.5, hb[1], p.head || 0, p);
    if (mid) { c.save(); mid(c); c.restore(); }
    if (!p.headTop) arm(c, SN, p.handN, false);
    c.restore();
  };

  /* ── 步態 ── */
  M.gait = function (d, o) {
    o = o || {}; const S = o.S || 124, B = o.beta || 0.62, R = o.reach == null ? 30 : o.reach, ph = o.phase || 0, up = o.lift == null ? 9 : o.lift, st = o.strike == null ? 0.28 : o.strike, pu = o.push == null ? 0.6 : o.push;
    const one = f => {
      const q = d / S + f, n = Math.floor(q + 1e-9), k = Math.max(0, q - n), F = (n - f) * S + R;
      if (k < B) {   /* 支撐：腳跟著地 → 放平 → 提腳跟；x 固定 */
        const s = k / B; return { x: F, a: s < 0.16 ? -st * (1 - sm(s / 0.16)) : pu * Math.pow(sm((s - 0.55) / 0.45), 1.2), lift: 0 };
      }
      const w = (k - B) / (1 - B);
      return { x: F + S * sm(w), a: w < 0.6 ? pu * (1 - sm(w / 0.6)) : -st * sm((w - 0.6) / 0.4), lift: up * Math.pow(sin(PI * Math.pow(w, 0.85)), 1.0) };
    };
    return { n: one(ph), f: one(ph + 0.5) };
  };

  M.steps = function (d, P, o) {
    o = o || {}; const fr = o.front == null ? 30 : o.front, bk = o.back == null ? 60 : o.back, out = [];
    for (let f = 0; f < 2; f++) {
      let j = f; while (j + 2 < P.length && d >= P[j + 2] - fr) j += 2;
      const e = P[j] + bk;
      if (d <= e || j + 2 >= P.length) {
        const k = (d - P[j] + fr) / (fr + bk); out.push({ x: P[j], a: k < 0.18 && j > 1 ? -0.16 * (1 - sm(k / 0.18)) : 0.62 * sm((k - 0.45) / 0.55), lift: 0 });
      } else {
        const L = P[j + 2] - P[j], w = (d - e) / (P[j + 2] - fr - e);
        out.push({ x: P[j] + L * sm(w), a: w < 0.7 ? 0.62 + 0.5 * sin(PI * w / 0.7) * cl((L - 120) / 200, 0, 1) - 0.62 * sm(w / 0.7) : -0.16 * sm((w - 0.7) / 0.3), lift: ((o.lift || 8) + 0.08 * L) * sin(PI * Math.pow(w, 0.8)) });
      }
    }
    return { n: out[0], f: out[1] };
  };
  /* 關鍵值平滑內插（單調三次）：K＝[[k, 值], …] */
  function key(K, k) {
    const n = K.length; if (k <= K[0][0]) return K[0][1]; if (k >= K[n - 1][0]) return K[n - 1][1];
    let i = 0; while (k > K[i + 1][0]) i++;
    const sl = q => (K[q + 1][1] - K[q][1]) / (K[q + 1][0] - K[q][0]), m = q => { if (q === 0 || q === n - 1) return 0; const a = sl(q - 1), b = sl(q); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const w = K[i + 1][0] - K[i][0], t = (k - K[i][0]) / w, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * w * m(i) + (3 * t2 - 2 * t3) * K[i + 1][1] + (t3 - t2) * w * m(i + 1);
  }
  /* 高壓投球（近側手，球走 300 px、高度固定在跨步時的頭頂上方）：球在頭後上方舉起 → 近側腳墊步 → 遠側腳跨大步、重心壓低
     → 轉體、手肘領先、球從頭頂上方越過 → 前上方出手 → 手臂斜向下收到對側。球要在 N2M.draw 之前畫，手指才會扣在球上。 */
  M.pitch = function (o) {
    const k = cl(o.k, 0, 1), f = cl(o.f || 0, 0, 1), r = o.r || 7.28, B = o.bx0, bx = B + 300 * k * k;
    const hx = B + key([[0, 86], [0.2, 100], [0.4, 129], [0.6, 168], [0.72, 190], [0.85, 206], [1, 215]], k), hy = -key([[0, 112], [0.2, 109], [0.4, 100], [0.6, 87], [0.72, 84], [1, 85]], k);
    const l = key([[0, -0.12], [0.5, -0.1], [0.7, 0.06], [0.85, 0.2], [1, 0.34]], k), a = key([[0, -2.3], [0.6, -2.4], [0.74, -2.2], [0.85, -1.65], [1, -0.7]], k), tn = sm((k - 0.6) / 0.36);
    const n0 = B + 72, n1 = B + 132, f0 = B + 102, f1 = B + 261, v = cl((k - 0.06) / 0.34, 0, 1), w = cl((k - 0.4) / 0.33, 0, 1);
    const p = { x: 0, y: 0, headTop: true, hip: [hx, hy], lean: l, curve: 0.04 + 0.16 * tn, head: 0.03 + 0.07 * tn,
      footN: { x: n0 + (n1 - n0) * sm(v), a: v < 1 ? 0.25 * sin(PI * v) : 0.75 * sm((k - 0.56) / 0.4), lift: 8 * sin(PI * v) },
      footF: { x: f0 + (f1 - f0) * sm(w), a: w < 0.6 ? 0.35 * sin(PI * w / 0.6) : -0.24 * sm((w - 0.6) / 0.3) * (1 - sm((k - 0.73) / 0.06)), lift: 37 * sin(PI * Math.pow(w, 0.76)) },
      shN: [0.07, -8 + 23 * tn], shF: [0, 3 - 16 * tn],
      handN: { x: bx - r * cos(a), y: o.y - r * sin(a), type: 'hold', a, elbow: key([[0, -1], [0.5, -1], [0.8, 0.6], [1, 1]], k) },
      handF: { x: hx + key([[0, 70], [0.6, 74], [0.75, 60], [0.9, 34], [1, 26]], k), y: hy - key([[0, 60], [0.6, 60], [0.75, 52], [0.9, 38], [1, 32]], k), type: 'relax' },
      face: k > 0.35 ? 'effort' : 'calm', gaze: [0.35, 0], blink: 0, sweat: 0 };
    if (f > 0) {   /* 收勢：手臂往前下方甩、跨過身體，後腳跟上，站起來目送球 */
      const e = sm(f), sh = (h, L, w1) => [h[0] + Z.torso * 0.92 * sin(L) + w1 * cos(L), h[1] - Z.torso * 0.92 * cos(L) + w1 * sin(L)];
      const A = sh(p.hip, l, 3.7), th0 = Math.atan2(p.handN.y - A[1], p.handN.x - A[0]), R0 = hyp(p.handN.y - A[1], p.handN.x - A[0]);
      const th = key([[0, th0], [0.3, 0.75], [0.5, 1.3], [1, 1.62]], f), R = key([[0, R0], [0.22, 50], [0.36, 50], [0.6, 72], [1, 78]], f);
      p.hip = [hx + 14 * e, hy - 16 * e]; p.lean = l + 0.2 * sin(PI * Math.min(1, f / 0.8)) - 0.29 * e; p.curve = 0.2 - 0.08 * e; p.shN = [0.07 - 0.07 * e, 15 - 15 * e]; p.shF = [0, -13 + 11 * e];
      const C = sh(p.hip, p.lean, 3.7 - 12 * e);
      p.handN = { x: C[0] + R * cos(th), y: C[1] + R * sin(th), type: 'relax' }; p.headTop = th < 0;
      p.handF = { x: p.hip[0] + 26 - 8 * e, y: p.hip[1] - 32 + 40 * e, type: 'relax' };
      const q = cl((f - 0.2) / 0.65, 0, 1); p.footN = { x: n1 + (f1 - 34 - n1) * sm(q), a: 0.75 * (1 - sm(q * 1.1)), lift: 9 * sin(PI * q) };
      p.head = 0.1 - 0.08 * e; p.face = f < 0.35 ? 'effort' : 'calm';
    }
    // The elbow leads the wrist. Keep the face behind the line of release.
    const coil=sm((k-.75)/.245)*(1-sm(f/.47));
    p.hip[0]-=10*coil;
    p.handF.x-=10*coil;
    p.shN[0]+=.084*coil;
    p.shN[1]+=5*coil;
    p.headTop=true;
    // Turn from the hips, brace on the stride leg and fold the free arm at the ribs.
    const stride=sm((k-.36)/.38), recover=sm((f-.29)/.64);
    const counter=sin(PI*stride);
    p.shF[1]+=3.5*counter;
    p.shN[1]-=3.2*counter;
    p.handF.x+=8*counter-7*recover;
    p.handF.y-=14*counter+6.2*sin(PI*f);
    p.head+=.043*counter+.086*sin(PI*cl(f/.72,0,1))-.065*recover;
    p.gaze=[.47+.48*stride,-.06-.42*sm(f/.22)+.17*recover];
    p.blink=sin(PI*cl((f-.52)/.085,0,1));
    p.sweat=.35*sm((k-.68)/.23)*(1-sm(f/.65));
    if(f>.42&&f<.98)p.face='calm';
    p.handN.pitch={effort:k,follow:f,bx,by:o.y,radius:r};
    p.handF.offHand=true;
    return p;
  };

  M._arm = arm;   /* 單獨檢查手型用 */
  M.blink = t => { const k = ((t + 1.4) % 3.1) / 0.16; return k < 1 ? sin(PI * k) : 0; };
  M.stand = function (x, t) {
    const b = t == null ? 0 : sin(t * 1.9), y = -118.2 - b * 0.35;
    return { x: 0, y: 0, hip: [x, y], lean: 0.015 + b * 0.004, curve: 0.05, head: 0.02, footN: { x: x - 5, a: 0, lift: 0 }, footF: { x: x + 6, a: 0, lift: 0 },
      handN: { x: x - 7 + b * 0.3, y: y + 11 - b * 0.7, type: 'relax' }, handF: { x: x + 17 + b * 0.3, y: y + 9 - b * 0.7, type: 'relax' }, face: 'calm', blink: t == null ? 0 : M.blink(t), sweat: 0 };
  };
  M.mix = function mix(p, q, k) {
    if (k <= 0) return p; if (k >= 1) return q;
    if (typeof p === 'number' && typeof q === 'number') return p + (q - p) * k;
    if (Array.isArray(p) && Array.isArray(q)) return p.map((v, i) => mix(v, q[i], k));
    if (p && q && typeof p === 'object' && typeof q === 'object') { const r = {}; Object.keys(Object.assign({}, p, q)).forEach(i => { r[i] = i in p && i in q ? mix(p[i], q[i], k) : (k < 0.5 ? p[i] : q[i]); if (r[i] === undefined) delete r[i]; }); return r; }
    return k < 0.5 ? p : q;
  };
})(window);

