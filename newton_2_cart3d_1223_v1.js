/* newton_2 ｜ 3D 滑車加速度實驗（老師原有實驗，程式原樣搬出 newton_2.html，只加啟停與語言切換） */
let aniFrameLab = 0;
    function drawChalkArrow(ctx, x1, y1, x2, y2, color, text, lineWidth = 5) {
      const headlen = 16;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.strokeStyle = color; ctx.fillStyle = color;
      ctx.lineWidth = lineWidth; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.lineTo(x2 - headlen * Math.cos(angle - Math.PI / 6), y2 - headlen * Math.sin(angle - Math.PI / 6));
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headlen * Math.cos(angle + Math.PI / 6), y2 - headlen * Math.sin(angle + Math.PI / 6));
      ctx.stroke();
      if (text) {
        ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(text, (x1 + x2) / 2, (y1 + y2) / 2 - 16);
        ctx.textAlign = 'left';
      }
      ctx.restore();
    }

    function chipLabel(ctx, x, y, text, color, maxRight = 994) {
      ctx.save();
      ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
      const w = ctx.measureText(text).width + 20, h = 30;
      const bx = Math.max(6, Math.min(x - w / 2, maxRight - w)), by = y - h / 2;
      ctx.fillStyle = 'rgba(8, 24, 20, 0.85)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, by, w, h, 10); else ctx.rect(bx, by, w, h);
      ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + w / 2, by + h / 2 + 1);
      ctx.restore();
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    }

    // 長英文自動換行，避免壓到畫面上的固定元件
    function fillWrapCenter(ctx, text, cx, y, maxWidth, lineHeight) {
      const words = text.split(' ');
      const lines = []; let line = '';
      if (ctx.measureText(text).width <= maxWidth || words.length === 1) { ctx.fillText(text, cx, y); return; }
      words.forEach(w => {
        const test = line ? line + ' ' + w : w;
        if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
        else line = test;
      });
      if (line) lines.push(line);
      lines.forEach((l, i) => ctx.fillText(l, cx, y + i * lineHeight));
    }

    // 兩節手臂 IK：給肩膀與手的位置，算出手肘該彎在哪裡
    function armIK(sx, sy, hx, hy, L1, L2, bend) {
      const dx = hx - sx, dy = hy - sy;
      const raw = Math.hypot(dx, dy) || 0.001;
      const d = Math.min(raw, L1 + L2 - 0.01);
      const ux = dx / raw, uy = dy / raw;
      const a = (d * d + L1 * L1 - L2 * L2) / (2 * d);
      const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
      return { x: sx + ux * a - bend * uy * h, y: sy + uy * a + bend * ux * h };
    }

    // 輕量 3D 投影（手寫 yaw/pitch，無外部函式庫）
    function project3D(wx, wy, wz, cam) {
      const x = wx - cam.pivotX, y = wy - cam.pivotY, z = (wz || 0) - (cam.pivotZ || 0);
      const cosY = Math.cos(cam.yaw), sinY = Math.sin(cam.yaw);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const cosX = Math.cos(cam.pitch), sinX = Math.sin(cam.pitch);
      const y1 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      const depth = cam.dist + z2;
      const scale = cam.focal / Math.max(depth, 60);
      return { x: cam.cx + x1 * scale, y: cam.cy + y1 * scale, scale, depth };
    }

    function attachOrbit(canvas, cam, opts = {}) {
      let dragging = false, lastX = 0, lastY = 0;
      const getPos = e => {
        const r = canvas.getBoundingClientRect();
        const t = e.touches && e.touches[0];
        const clientX = t ? t.clientX : e.clientX;
        const clientY = t ? t.clientY : e.clientY;
        return { x: (clientX - r.left) * (canvas.width / r.width), y: (clientY - r.top) * (canvas.height / r.height) };
      };
      canvas.addEventListener('pointerdown', e => {
        dragging = true; cam.auto = false;
        const p = getPos(e); lastX = p.x; lastY = p.y;
        canvas.setPointerCapture?.(e.pointerId);
        e.preventDefault();
      });
      canvas.addEventListener('pointermove', e => {
        if (!dragging) return;
        const p = getPos(e);
        const dx = p.x - lastX, dy = p.y - lastY;
        cam.yaw += dx * 0.0055;
        if (opts.maxYaw !== undefined) cam.yaw = Math.max(-opts.maxYaw, Math.min(opts.maxYaw, cam.yaw));
        if (!opts.lockPitch) {
          const minP = opts.minPitch ?? -1.3, maxP = opts.maxPitch ?? 1.3;
          cam.pitch = Math.max(minP, Math.min(maxP, cam.pitch + dy * 0.0045));
        }
        lastX = p.x; lastY = p.y;
        e.preventDefault();
      });
      const endDrag = () => { dragging = false; };
      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);
      canvas.addEventListener('pointerleave', endDrag);
    }

    // ============================================================
    // 🧪 TAB 2：滑車加速度實驗（砝碼由車上移到定滑輪側，總質量不變）
    // ============================================================
    const MASS_EACH = 0.05;        // 每顆砝碼 50 g
    const N_MASSES = 5;            // 砝碼總數
    const CART_BODY = 0.25;        // 滑車本體 250 g
    const TOTAL_M = CART_BODY + N_MASSES * MASS_EACH;   // 系統總質量恆為 0.5 kg
    const G = 10;      // 為了讓學生好計算，本實驗取 g = 10 m/s²
    const RUN_M = 0.40;            // 每次可跑的距離（公尺）
    const PX_PER_M = 120 / RUN_M;  // 畫面上 120px 代表 0.40 m
    const TICK_HZ = 60;            // 打點計時器：每秒 60 點
    const GROUP = 5;               // 每 5 點取一段
    const T_GROUP = GROUP / TICK_HZ;   // = 1/12 秒

    const canvasLab = document.getElementById('canvas-lab');
    const ctxLab = canvasLab.getContext('2d');
    const canvasTape = document.getElementById('canvas-tape');
    const ctxTape = canvasTape.getContext('2d');
    const canvasGraph = document.getElementById('canvas-graph');
    const ctxGraph = canvasGraph.getContext('2d');

    const camLab = { pivotX: 400, pivotY: 250, pivotZ: 0, yaw: -0.18, pitch: 0.24, dist: 1600, focal: 1500, cx: 500, cy: 232 };
    attachOrbit(canvasLab, camLab, { lockPitch: true, maxYaw: 0.5 });

    const lab = { hang: 0, running: false, done: false, t: 0, s: 0, aTrue: 0, aMeas: 0, records: [] };

    const CART_X0 = 380, CART_W = 108, CART_H = 46, TABLE_Y = 190;
    const HOOK_Y = 165, PULLEY_C = { x: 728, y: 191 }, PULLEY_R = 26;
    const STRING_X = PULLEY_C.x + PULLEY_R, HANGER_Y0 = 236, HANGER_ROD = 86;

    function labForce() { return lab.hang * MASS_EACH * G; }

    function labSyncUI() {
      const F = labForce();
      document.getElementById('labHang').textContent = `${lab.hang} × 50 g`;
      document.getElementById('labForce').textContent = `${F.toFixed(2)} N`;
      document.getElementById('labMass').textContent = `${TOTAL_M.toFixed(2)} kg`;
      document.getElementById('labAcc').textContent = lab.done ? `${lab.aMeas.toFixed(2)} m/s²` : '—';
      document.getElementById('btnMoveDown').disabled = lab.running || lab.hang >= N_MASSES;
      document.getElementById('btnMoveUp').disabled = lab.running || lab.hang <= 0;
      document.getElementById('btnRelease').disabled = lab.running || lab.hang === 0;
      document.getElementById('btnRecord').disabled = !lab.done;
    }

    function labMoveMass(dir) {
      if (lab.running) return;
      const next = lab.hang + dir;
      if (next < 0 || next > N_MASSES) return;
      lab.hang = next;
      labReset(true);
    }

    function labReset(keepHang) {
      lab.running = false; lab.done = false; lab.t = 0; lab.s = 0;
      lab.aTrue = 0; lab.aMeas = 0;
      if (!keepHang) lab.hang = 0;
      labSyncUI(); drawTape();
    }

    function labRelease() {
      if (lab.running || lab.hang === 0) return;
      lab.aTrue = labForce() / TOTAL_M;
      // 真實實驗一定有誤差：±1.5% 的量測擾動，讓 a÷F 在同一個數字附近擺盪
      lab.aMeas = lab.aTrue * (1 + (Math.random() - 0.5) * 0.03);
      lab.running = true; lab.done = false; lab.t = 0; lab.s = 0;
      labSyncUI();
    }

    function labRecord() {
      if (!lab.done) return;
      const F = labForce();
      lab.records.push({ k: lab.hang, F, a: lab.aMeas, ratio: lab.aMeas / F });
      renderLabTable(); drawGraph(); updateLabResult();
    }

    function renderLabTable() {
      const body = document.getElementById('labRecordBody');
      if (!lab.records.length) {
        body.innerHTML = `<tr><td colspan="6" class="empty">${tr('尚未記錄；先掛上砝碼並放開滑車跑一次。', 'No records yet — hang a mass and release the cart first.')}</td></tr>`;
        return;
      }
      body.innerHTML = lab.records.map((r, i) =>
        `<tr><td>${i + 1}</td><td>${r.k} × 50 g</td><td>${r.F.toFixed(2)}</td><td>${TOTAL_M.toFixed(2)}</td><td>${r.a.toFixed(2)}</td><td>${r.ratio.toFixed(2)}</td></tr>`
      ).join('');
    }

    function labSlope() {
      // 通過原點的最佳直線：斜率 = Σ(F·a) / Σ(F²)
      let sfa = 0, sff = 0;
      lab.records.forEach(r => { sfa += r.F * r.a; sff += r.F * r.F; });
      return sff > 0 ? sfa / sff : 0;
    }

    function updateLabResult() {
      const el = document.getElementById('labResult');
      const n = lab.records.length;
      if (n === 0) {
        el.innerHTML = tr('提示：先想想看——如果把砝碼「額外加上去」而不是從車上移過去，總質量會跟著變大，那 a 與 F 還會是漂亮的正比嗎？',
          'Think first: if you ADDED masses instead of moving them across, the total mass would grow too. Would a still be neatly proportional to F?');
        return;
      }
      if (n < 3) {
        el.innerHTML = tr(`已記錄 <b>${n}</b> 筆。再換不同的砝碼數量多做幾次，湊滿 3 筆以上，右下方的 a–F 圖才看得出規律。`,
          `<b>${n}</b> trial(s) recorded. Change the number of hanging masses and run again — three or more points are needed before the a–F graph shows its pattern.`);
        return;
      }
      const slope = labSlope();
      const expect = 1 / TOTAL_M;
      el.innerHTML = tr(
        `已記錄 <b>${n}</b> 筆：a–F 圖是一條<b>通過原點的直線</b>，斜率 ≈ <b>${slope.toFixed(2)}</b>。而 1 ÷ 總質量 = 1 ÷ ${TOTAL_M.toFixed(2)} kg = <b>${expect.toFixed(2)}</b>——兩個數字幾乎一樣，這就證明了 <b>a = F ÷ m</b>，也就是 F = ma。`,
        `<b>${n}</b> trials recorded: the a–F graph is a <b>straight line through the origin</b> with slope ≈ <b>${slope.toFixed(2)}</b>. And 1 ÷ total mass = 1 ÷ ${TOTAL_M.toFixed(2)} kg = <b>${expect.toFixed(2)}</b> — practically the same number, which is exactly <b>a = F ÷ m</b>, i.e. F = ma.`
      );
    }

    // ---------- 實驗器材 3D 繪製 ----------
    function PL(x, y, z) { return project3D(x, y, z, camLab); }

    function poly3(ctx, pts, fill, stroke, lw) {
      ctx.beginPath();
      pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
    }

    // 一個立方體：六個面各自算距離，由遠到近畫，任何角度都不會疊反
    function box3D(ctx, x0, x1, y0, y1, z0, z1, faceFill, edge, lw) {
      const V = (x, y, z) => PL(x, y, z);
      const faces = [
        { c: [(x0 + x1) / 2, y0, 0], p: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], n: [0, -1, 0], shade: 1.16 },
        { c: [(x0 + x1) / 2, y1, 0], p: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], n: [0, 1, 0], shade: 0.6 },
        { c: [x0, (y0 + y1) / 2, 0], p: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], n: [-1, 0, 0], shade: 0.82 },
        { c: [x1, (y0 + y1) / 2, 0], p: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], n: [1, 0, 0], shade: 0.82 },
        { c: [(x0 + x1) / 2, (y0 + y1) / 2, z0], p: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], n: [0, 0, -1], shade: 1.0 },
        { c: [(x0 + x1) / 2, (y0 + y1) / 2, z1], p: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], n: [0, 0, 1], shade: 0.72 }
      ];
      faces.forEach(f => { f.d = PL(f.c[0], f.c[1], f.c[2]).depth; });
      faces.sort((a, b) => b.d - a.d);
      faces.forEach(f => poly3(ctx, f.p.map(v => V(v[0], v[1], v[2])), shadeColor(faceFill, f.shade), edge, lw || 2));
    }

    function shadeColor(hex, k) {
      const n = parseInt(hex.slice(1), 16);
      const r = Math.min(255, Math.round(((n >> 16) & 255) * k));
      const g = Math.min(255, Math.round(((n >> 8) & 255) * k));
      const b = Math.min(255, Math.round((n & 255) * k));
      return `rgb(${r},${g},${b})`;
    }

    let lastTLab = null;
    function animateLab(now) {
      now = now || performance.now();
      const dt = lastTLab ? Math.min((now - lastTLab) / 1000, 0.05) : 0.016;
      lastTLab = now;

      // 物理：等加速度 s = ½at²，跑滿 RUN_M 就停
      if (lab.running) {
        lab.t += dt;
        lab.s = 0.5 * lab.aMeas * lab.t * lab.t;
        if (lab.s >= RUN_M) { lab.s = RUN_M; lab.running = false; lab.done = true; labSyncUI(); drawTape(); }
      }

      const ctx = ctxLab;
      ctx.clearRect(0, 0, canvasLab.width, canvasLab.height);

      const move = lab.s * PX_PER_M;      // 滑車前進、砝碼同步下降的距離
      const cartX = CART_X0 + move;

      // 地板參考線
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 3;
      [-95, 95].forEach(z => {
        const a = PL(40, 470, z), b = PL(830, 470, z);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      });
      ctx.restore();

      // 桌腳
      box3D(ctx, 88, 108, 200, 470, -78, -58, '#4a3a28', 'rgba(255,255,255,0.5)');
      box3D(ctx, 656, 676, 200, 470, -78, -58, '#4a3a28', 'rgba(255,255,255,0.5)');
      // 桌面
      box3D(ctx, 60, 700, 190, 204, -95, 95, '#6b5740', 'rgba(255,255,255,0.72)', 2.5);

      // 打點計時器
      box3D(ctx, 60, 140, 132, 190, -42, 42, '#2f6f8f', 'rgba(255,255,255,0.8)', 2.5);
      const tk = PL(100, 128, 0);
      ctx.save();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(tk.x, tk.y, Math.max(3, 7 * tk.scale), 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 17px "Noto Sans TC"'; ctx.textAlign = 'center'; ctx.fillStyle = '#9fe8ff';
      const tl = PL(96, 300, 0);
      ctx.fillText(tr('打點計時器', 'Ticker timer'), tl.x, tl.y + 16);
      ctx.restore();

      // 紙帶：從計時器一路連到滑車後方，滑車跑愈遠、紙帶被拉得愈長
      const tapeY = 168;
      poly3(ctx, [PL(140, tapeY - 7, 0), PL(cartX, tapeY - 7, 0), PL(cartX, tapeY + 7, 0), PL(140, tapeY + 7, 0)],
        'rgba(245, 238, 214, 0.92)', 'rgba(255,255,255,0.65)', 1.5);
      // 紙帶上已打出的點
      ctx.save(); ctx.fillStyle = '#3a2f22';
      const dotsOnTape = lab.aMeas > 0 ? Math.floor(lab.t * TICK_HZ) : 0;
      for (let i = 0; i <= dotsOnTape; i++) {
        const si = 0.5 * lab.aMeas * Math.pow(i / TICK_HZ, 2);
        const dx = 140 + (lab.s - si) * PX_PER_M;
        if (dx < 142) continue;
        const p = PL(dx, tapeY, 0);
        ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.2, 2.6 * p.scale), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // 滑車本體＋車輪＋車上剩下的砝碼
      box3D(ctx, cartX, cartX + CART_W, TABLE_Y - CART_H, TABLE_Y - 22, -50, 50, '#c0563c', 'rgba(255,255,255,0.85)', 2.5);
      // 四顆輪子：畫法比照公車那組（外圈、內圈、八根輻條、黃色輪轂），純滾動不打滑
      const WR = 11, wheelY = TABLE_Y - WR;
      const wheelAngle = (lab.s * PX_PER_M) / WR;
      [cartX + 26, cartX + CART_W - 26].forEach(wx => {
        [-54, 54].forEach(wz => {
          const ring = r => {
            const pts = [];
            for (let i = 0; i <= 24; i++) {
              const ang = (i / 24) * Math.PI * 2;
              pts.push(PL(wx + Math.cos(ang) * r, wheelY + Math.sin(ang) * r, wz));
            }
            return pts;
          };
          ctx.save();
          poly3(ctx, ring(WR), '#16241f', '#e8f2ee', 3);
          poly3(ctx, ring(WR * 0.66), 'rgba(209, 222, 217, 0.28)', 'rgba(232, 242, 238, 0.9)', 2);
          ctx.strokeStyle = 'rgba(232, 242, 238, 0.85)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
          for (let n = 0; n < 8; n++) {
            const ang = wheelAngle + (n * Math.PI) / 4;
            const p1 = PL(wx + Math.cos(ang) * WR * 0.16, wheelY + Math.sin(ang) * WR * 0.16, wz);
            const p2 = PL(wx + Math.cos(ang) * WR * 0.62, wheelY + Math.sin(ang) * WR * 0.62, wz);
            ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
          }
          const hub = PL(wx, wheelY, wz);
          ctx.fillStyle = '#ffe066';
          ctx.beginPath(); ctx.arc(hub.x, hub.y, Math.max(1.6, WR * 0.2 * hub.scale), 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
      });
      // 還放在車上的砝碼（每顆 50 g）
      for (let i = 0; i < N_MASSES - lab.hang; i++) {
        const by = TABLE_Y - CART_H - 4 - i * 12;
        box3D(ctx, cartX + 30, cartX + 78, by - 11, by, -22, 22, '#8f9bb3', 'rgba(255,255,255,0.85)', 1.8);
      }

      // 定滑輪的固定夾與輪子
      box3D(ctx, 694, 712, 190, 262, -14, 14, '#8a8f98', 'rgba(255,255,255,0.7)', 2);
      const pc = PL(PULLEY_C.x, PULLEY_C.y, 0);
      ctx.save();
      ctx.fillStyle = '#d7dde6'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(pc.x, pc.y, PULLEY_R * pc.scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5c6b7a';
      ctx.beginPath(); ctx.arc(pc.x, pc.y, PULLEY_R * 0.34 * pc.scale, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 細繩：滑車 → 水平段 → 繞過定滑輪 → 垂直段 → 吊掛盤
      const hangerY = HANGER_Y0 + move;
      ctx.save();
      ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      const s1 = PL(cartX + CART_W, HOOK_Y, 0), s2 = PL(PULLEY_C.x, HOOK_Y, 0);
      ctx.beginPath(); ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y); ctx.stroke();
      const arcPts = [];
      for (let i = 0; i <= 12; i++) {
        const ang = -Math.PI / 2 + (i / 12) * (Math.PI / 2);
        arcPts.push(PL(PULLEY_C.x + Math.cos(ang) * PULLEY_R, PULLEY_C.y + Math.sin(ang) * PULLEY_R, 0));
      }
      ctx.beginPath(); arcPts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
      const v1 = PL(STRING_X, PULLEY_C.y, 0), v2 = PL(STRING_X, hangerY, 0);
      ctx.beginPath(); ctx.moveTo(v1.x, v1.y); ctx.lineTo(v2.x, v2.y); ctx.stroke();
      ctx.restore();

      // 砝碼掛勾：上方吊環＋中央細桿＋最下面的底盤，砝碼從底盤「往上」堆
      const rodTop = hangerY, rodBot = hangerY + HANGER_ROD, panBot = rodBot + 10;
      const ring = PL(STRING_X, rodTop + 5, 0);
      ctx.save();
      ctx.strokeStyle = '#e2e8ef'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(ring.x, ring.y, Math.max(3, 7 * ring.scale), 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      box3D(ctx, STRING_X - 4, STRING_X + 4, rodTop + 10, rodBot, -4, 4, '#c3ccd6', 'rgba(255,255,255,0.7)', 1.4);
      for (let i = 0; i < lab.hang; i++) {
        const top = rodBot - (i + 1) * 13;
        box3D(ctx, STRING_X - 26, STRING_X + 26, top, top + 12, -21, 21, '#8f9bb3', 'rgba(255,255,255,0.85)', 1.8);
      }
      box3D(ctx, STRING_X - 34, STRING_X + 34, rodBot, panBot, -26, 26, '#6f7885', 'rgba(255,255,255,0.85)', 2);

      // 力的標示
      if (lab.hang > 0) {
        const fp = PL(STRING_X, panBot + 4, 0);
        drawChalkArrow(ctx, fp.x, fp.y, fp.x, fp.y + 26, '#ff8040', '');
        const fl = PL(STRING_X, (rodTop + rodBot) / 2, 0);
        chipLabel(ctx, fl.x + 100, fl.y, `${tr('拉力', 'Pull')} F = ${labForce().toFixed(2)} N`, '#ff8040');
      }
      if (lab.running || lab.done) {
        const ap = PL(cartX + CART_W / 2, TABLE_Y - CART_H - 30, 0);
        drawChalkArrow(ctx, ap.x - 4, ap.y, ap.x + 74, ap.y, '#33cc99', '');
        chipLabel(ctx, ap.x + 36, ap.y - 26, `a = ${lab.aMeas.toFixed(2)} m/s²`, '#33cc99');
      }

      ctx.font = 'bold 20px "Noto Sans TC"'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
      if (!lab.running && !lab.done && lab.hang === 0) {
        fillWrapCenter(ctx, tr('👉 先按「移一顆砝碼到吊掛側」，把車上的砝碼移過去產生拉力', '👉 Press "Move One Mass to the Hanger" to create a pulling force'), 440, 500, 660, 26);
      } else if (!lab.running && !lab.done) {
        fillWrapCenter(ctx, tr('👉 按「放開滑車」，讓打點計時器把運動記錄在紙帶上', '👉 Press "Release the Cart" and let the timer record the motion on the tape'), 440, 500, 660, 26);
      } else if (lab.done) {
        ctx.fillStyle = '#33cc99';
        fillWrapCenter(ctx, tr('✔ 這一次跑完了！看下面的紙帶，再按「記錄」把 F 與 a 存進表格', '✔ Run complete! Read the tape below, then press Record to store F and a'), 440, 500, 660, 26);
      }
      ctx.textAlign = 'left';

      if (currentTab === 'tab2') aniFrameLab = requestAnimationFrame(animateLab);
    }

    // ---------- 紙帶（打點計時器輸出） ----------
    function drawTape() {
      const ctx = ctxTape, W = canvasTape.width, H = canvasTape.height;
      ctx.clearRect(0, 0, W, H);
      const x0 = 40, x1 = 960, tapeY = 96, tapeH = 62;

      ctx.save();
      ctx.fillStyle = 'rgba(245, 238, 214, 0.94)';
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x0, tapeY - tapeH / 2, x1 - x0, tapeH, 6); else ctx.rect(x0, tapeY - tapeH / 2, x1 - x0, tapeH);
      ctx.fill(); ctx.stroke();
      ctx.restore();

      ctx.font = 'bold 19px "Noto Sans TC"'; ctx.textAlign = 'left'; ctx.fillStyle = '#9fe8ff';
      ctx.fillText(tr('紙帶（每 1/60 秒打一點）', 'Ticker tape (one dot every 1/60 s)'), x0, 38);

      if (!lab.done || lab.aMeas <= 0) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#6b6455'; ctx.font = 'bold 21px "Noto Sans TC"';
        ctx.fillText(tr('（尚未有紀錄；放開滑車後，這裡會印出點）', '(No dots yet — release the cart and they will be printed here)'), (x0 + x1) / 2, tapeY + 7);
        ctx.textAlign = 'left';
        return;
      }

      const a = lab.aMeas;
      const tEnd = Math.sqrt(2 * RUN_M / a);
      const nDots = Math.floor(tEnd * TICK_HZ);
      const pxPerM = (x1 - x0 - 20) / RUN_M;

      // 打出來的點：前段密、後段疏
      ctx.save(); ctx.fillStyle = '#3a2f22';
      for (let i = 0; i <= nDots; i++) {
        const s = 0.5 * a * Math.pow(i / TICK_HZ, 2);
        const px = x0 + 10 + s * pxPerM;
        ctx.beginPath(); ctx.arc(px, tapeY, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // 每 5 點一段的分隔線
      ctx.save();
      ctx.strokeStyle = '#c0563c'; ctx.lineWidth = 2;
      const nGroup = Math.floor(nDots / GROUP);
      for (let gI = 0; gI <= nGroup; gI++) {
        const s = 0.5 * a * Math.pow(gI * GROUP / TICK_HZ, 2);
        const px = x0 + 10 + s * pxPerM;
        ctx.beginPath(); ctx.moveTo(px, tapeY - tapeH / 2); ctx.lineTo(px, tapeY + tapeH / 2); ctx.stroke();
      }
      ctx.restore();

      // 標出最後兩段的長度差 Δs
      if (nGroup >= 2) {
        const sOf = g => 0.5 * a * Math.pow(g * GROUP / TICK_HZ, 2);
        const gA = nGroup - 2, gB = nGroup - 1, gC = nGroup;
        const seg1 = sOf(gB) - sOf(gA), seg2 = sOf(gC) - sOf(gB);
        const ds = seg2 - seg1;
        const mid1 = x0 + 10 + (sOf(gA) + sOf(gB)) / 2 * pxPerM;
        const mid2 = x0 + 10 + (sOf(gB) + sOf(gC)) / 2 * pxPerM;
        ctx.font = 'bold 17px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#c0563c';
        ctx.fillText(`${(seg1 * 100).toFixed(1)} cm`, mid1, tapeY + tapeH / 2 + 24);
        ctx.fillText(`${(seg2 * 100).toFixed(1)} cm`, mid2, tapeY + tapeH / 2 + 24);
        ctx.textAlign = 'left'; ctx.font = 'bold 20px "Noto Sans TC"'; ctx.fillStyle = '#ffe066';
        ctx.fillText(
          tr(`每 5 點一段：T = 1/12 s ｜ Δs = ${(ds * 100).toFixed(2)} cm ｜ a = Δs ÷ T² = ${a.toFixed(2)} m/s²`,
             `Every 5 dots: T = 1/12 s | Δs = ${(ds * 100).toFixed(2)} cm | a = Δs ÷ T² = ${a.toFixed(2)} m/s²`),
          x0, 178);
      }
    }

    // ---------- a–F 關係圖 ----------
    function drawGraph() {
      const ctx = ctxGraph, W = canvasGraph.width, H = canvasGraph.height;
      ctx.clearRect(0, 0, W, H);
      const L = 96, R = W - 60, T = 54, B = H - 66;
      const Fmax = 2.7, Amax = 5.8;
      const gx = F => L + (F / Fmax) * (R - L);
      const gy = a => B - (a / Amax) * (B - T);

      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1;
      for (let f = 0.5; f <= Fmax; f += 0.5) { ctx.beginPath(); ctx.moveTo(gx(f), T); ctx.lineTo(gx(f), B); ctx.stroke(); }
      for (let a = 1; a <= Amax; a += 1) { ctx.beginPath(); ctx.moveTo(L, gy(a)); ctx.lineTo(R, gy(a)); ctx.stroke(); }
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(L, T - 10); ctx.lineTo(L, B); ctx.lineTo(R + 10, B); ctx.stroke();
      ctx.fillStyle = '#d1ded9'; ctx.font = 'bold 17px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      for (let f = 0.5; f <= Fmax; f += 0.5) ctx.fillText(f.toFixed(1), gx(f), B + 24);
      ctx.textAlign = 'right';
      for (let a = 1; a <= Amax; a += 1) ctx.fillText(a.toFixed(0), L - 12, gy(a) + 6);
      ctx.fillText('0', L - 12, B + 6);
      ctx.font = 'bold 20px "Noto Sans TC"'; ctx.fillStyle = '#4dd2ff'; ctx.textAlign = 'center';
      ctx.fillText(tr('拉力 F (N)', 'Force F (N)'), (L + R) / 2, B + 52);
      ctx.save();
      ctx.translate(30, (T + B) / 2); ctx.rotate(-Math.PI / 2);
      ctx.fillText(tr('加速度 a (m/s²)', 'Acceleration a (m/s²)'), 0, 0);
      ctx.restore();
      ctx.restore();

      ctx.font = 'bold 21px "Noto Sans TC"'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffe066';
      ctx.fillText(tr('a–F 關係圖（每記錄一次就多一個點）', 'a–F graph (one point per recorded trial)'), L, 32);

      if (lab.records.length >= 2) {
        const k = labSlope();
        const fEnd = Math.min(Fmax, 2.6);
        ctx.save();
        ctx.strokeStyle = 'rgba(51,204,153,0.85)'; ctx.lineWidth = 3; ctx.setLineDash([12, 8]);
        ctx.beginPath(); ctx.moveTo(gx(0), gy(0)); ctx.lineTo(gx(fEnd), gy(Math.min(Amax, k * fEnd))); ctx.stroke();
        ctx.restore();
        chipLabel(ctx, gx(fEnd * 0.62), gy(k * fEnd * 0.62) - 30,
          `${tr('斜率', 'slope')} ≈ ${k.toFixed(2)} = 1/m`, '#33cc99', W - 8);
      }

      lab.records.forEach(r => {
        const px = gx(r.F), py = gy(Math.min(Amax, r.a));
        ctx.save();
        ctx.fillStyle = '#ffe066'; ctx.strokeStyle = '#11261f'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      });

      if (!lab.records.length) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#9fb0a8'; ctx.font = 'bold 21px "Noto Sans TC"';
        fillWrapCenter(ctx, tr('（還沒有資料點；每按一次「記錄」，這裡就會多一個點）', '(No data points yet — each Record adds one point here)'), (L + R) / 2, (T + B) / 2, 520, 28);
        ctx.textAlign = 'left';
      }
    }

window.NewtonCart = {
  start() { this.stop(); lastTLab = null; animateLab(); drawTape(); drawGraph(); },
  stop() { if (aniFrameLab) cancelAnimationFrame(aniFrameLab); aniFrameLab = 0; },
  relang() { labSyncUI(); renderLabTable(); updateLabResult(); drawTape(); drawGraph(); }
};
labSyncUI();
