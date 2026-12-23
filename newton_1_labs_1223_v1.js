/* newton_1 動手做（原頁面的四個互動：伽利略斜面、旋轉雨傘、車上拋球、公車水杯）。
   繪圖與物理沿用原版；改動：乘客換 March、由子頁控制啟停。 */
(function () {
  'use strict';
  let active = null, raf = 0;
  const marchImg = new Image(); marchImg.src = 'assets/characters/march/full_right.png';
    // --- 輔助畫粉筆箭頭（嚴禁黑色線條，一律使用 HEX 亮色，字體 >= 24px） ---
    function drawChalkArrow(ctx, x1, y1, x2, y2, color, text, lineWidth = 5) {
      const headlen = 16;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const angle = Math.atan2(dy, dx);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x2 - headlen * Math.cos(angle - Math.PI / 6), y2 - headlen * Math.sin(angle - Math.PI / 6));
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headlen * Math.cos(angle + Math.PI / 6), y2 - headlen * Math.sin(angle + Math.PI / 6));
      ctx.stroke();
      if (text) {
        ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
        ctx.fillText(text, (x1 + x2) / 2 - 30, (y1 + y2) / 2 - 16);
      }
      ctx.restore();
    }

    // 有底色的小標籤：避免兩個箭頭的文字疊在一起看不清楚
    function chipLabel(ctx, x, y, text, color) {
      ctx.save();
      ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
      const w = ctx.measureText(text).width + 20, h = 30;
      const bx = Math.max(6, Math.min(x - w / 2, 994 - w)), by = y - h / 2;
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

    // ============================================================
    // 🌐 共用輕量 3D 投影引擎（手寫 yaw/pitch 透視投影，無外部函式庫；
    //     風格比照 concerntration_1.html 的可拖曳相機手法）
    // ============================================================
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
      return { x: cam.cx + x1 * scale, y: cam.cy + y1 * scale, scale };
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
        // 只開放左右旋轉：上下拉會轉出仰視等不合適的角度，直接鎖死俯角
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

    function fillPoly3D(ctx, cam, pts, style) {
      ctx.save();
      ctx.beginPath();
      pts.forEach((p, i) => {
        const s = project3D(p[0], p[1], p[2], cam);
        if (i === 0) ctx.moveTo(s.x, s.y); else ctx.lineTo(s.x, s.y);
      });
      ctx.closePath();
      ctx.fillStyle = style;
      ctx.fill();
      ctx.restore();
    }

    // 置中文字自動換行（中文一般一行就夠，英文較長時自動拆成兩行，避免與右上角拖曳提示重疊）
    function fillWrapCenter(ctx, text, cx, y, maxWidth, lineHeight) {
      // 自己保證置中對齊：前面若有 chipLabel 動過 textAlign，這裡不會被影響
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      try {
        fillWrapCenterInner(ctx, text, cx, y, maxWidth, lineHeight);
      } finally { ctx.restore(); }
    }
    function fillWrapCenterInner(ctx, text, cx, y, maxWidth, lineHeight) {
      if (ctx.measureText(text).width <= maxWidth) { ctx.fillText(text, cx, y); return; }
      const words = text.split(' ');
      const lines = [];
      let cur = '';
      words.forEach(w => {
        const test = cur ? cur + ' ' + w : w;
        if (cur && ctx.measureText(test).width > maxWidth) { lines.push(cur); cur = w; }
        else cur = test;
      });
      if (cur) lines.push(cur);
      const startY = y - (lines.length - 1) * lineHeight * 0.5;
      lines.forEach((line, i) => ctx.fillText(line, cx, startY + i * lineHeight));
    }

    // ============================================================
    // TAB 2：伽利略斜面（3D 可拖曳視角 + dt 校正速度，不受螢幕更新率影響）
    // ============================================================
    const canvas2 = document.getElementById('canvas-tab2');
    const ctx2 = canvas2.getContext('2d');
    const rngAngle = document.getElementById('rng-angle');
    const valAngle = document.getElementById('val-angle');

    let ball2 = { x: 150, y: 70, state: 'idle' };
    let rightAngle = 30;
    const cam2 = { pivotX: 480, pivotY: 150, pivotZ: 0, yaw: -0.55, pitch: 0.5, dist: 900, focal: 980, cx: 500, cy: 250, auto: true, baseYaw: -0.55 };
    attachOrbit(canvas2, cam2, { minPitch: 0.12, maxPitch: 1.15 });

    if (rngAngle) {
      rngAngle.addEventListener('input', (e) => {
        rightAngle = parseInt(e.target.value);
        valAngle.textContent = `${rightAngle}°`;
        resetGalileo();
      });
    }

    function resetGalileo() { ball2 = { x: 150, y: 70, state: 'idle' }; }
    function startGalileo() { if (ball2.state === 'idle') ball2.state = 'down'; }

    function trackPoints2() {
      const leftTop = { x: 150, y: 70 };
      const leftBot = { x: 350, y: 250 };
      const rightBot = { x: 480, y: 250 };
      let rightTop;
      if (rightAngle > 0) {
        const rad = rightAngle * Math.PI / 180;
        const dx = (250 - 70) / Math.tan(rad);
        rightTop = { x: rightBot.x + dx, y: 70 };
      } else {
        rightTop = { x: 960, y: 250 };
      }
      return { leftTop, leftBot, rightBot, rightTop };
    }

    let lastT2 = null;
    function animateTab2(now) {
      now = now || performance.now();
      const dt = lastT2 ? Math.min((now - lastT2) / 1000, 0.05) : 0.016;
      lastT2 = now;
      if (cam2.auto) cam2.yaw = cam2.baseYaw + Math.sin(now * 0.00028) * 0.16;

      ctx2.clearRect(0, 0, canvas2.width, canvas2.height);
      const { leftTop, leftBot, rightBot, rightTop } = trackPoints2();
      const RAIL = 60;

      // 3D 溝槽地面：三段斜坡的立體地面，前緣淺、後緣深的漸層製造真實坡面光影
      [[leftTop, leftBot], [leftBot, rightBot], [rightBot, rightTop]].forEach(([a, b]) => {
        const fA = project3D(a.x, a.y, RAIL, cam2), fB = project3D(b.x, b.y, RAIL, cam2);
        const grad = ctx2.createLinearGradient(fA.x, fA.y, fB.x, fB.y);
        grad.addColorStop(0, 'rgba(52, 105, 88, 0.95)');
        grad.addColorStop(1, 'rgba(18, 42, 36, 0.95)');
        fillPoly3D(ctx2, cam2, [[a.x, a.y, RAIL], [b.x, b.y, RAIL], [b.x, b.y, -RAIL], [a.x, a.y, -RAIL]], grad);
      });

      // 枕木橫檔：每隔一段距離畫一條前後連接線，讓地面看起來像真正的軌道而不是一片平色
      function lerpPt(a, b, t) { return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }
      [[leftTop, leftBot], [leftBot, rightBot], [rightBot, rightTop]].forEach(([a, b]) => {
        for (let t = 0.15; t < 1; t += 0.22) {
          const p = lerpPt(a, b, t);
          const s1 = project3D(p.x, p.y, RAIL, cam2), s2 = project3D(p.x, p.y, -RAIL, cam2);
          ctx2.save();
          ctx2.strokeStyle = 'rgba(255,255,255,0.16)'; ctx2.lineWidth = 3;
          ctx2.beginPath(); ctx2.moveTo(s1.x, s1.y); ctx2.lineTo(s2.x, s2.y); ctx2.stroke();
          ctx2.restore();
        }
      });

      // 起始等高虛線
      ctx2.save();
      ctx2.strokeStyle = '#ffe066'; ctx2.lineWidth = 3; ctx2.setLineDash([10, 8]);
      const hL = project3D(100, 70, RAIL, cam2), hR = project3D(950, 70, RAIL, cam2);
      ctx2.beginPath(); ctx2.moveTo(hL.x, hL.y); ctx2.lineTo(hR.x, hR.y); ctx2.stroke();
      ctx2.setLineDash([]);
      ctx2.fillStyle = '#ffe066'; ctx2.font = 'bold 22px "JetBrains Mono"';
      ctx2.fillText(tr('起始等高線 h = const', 'Start height h = const'), hL.x + 10, hL.y - 10);
      ctx2.restore();

      // 前後兩條軌道邊線（前緣亮白、後緣暗，強化立體感）
      function drawRail(zVal, color, width) {
        ctx2.save();
        ctx2.strokeStyle = color; ctx2.lineWidth = width; ctx2.lineCap = 'round'; ctx2.lineJoin = 'round';
        ctx2.beginPath();
        [leftTop, leftBot, rightBot, rightTop].forEach((p, i) => {
          const s = project3D(p.x, p.y, zVal, cam2);
          if (i === 0) ctx2.moveTo(s.x, s.y); else ctx2.lineTo(s.x, s.y);
        });
        ctx2.stroke();
        ctx2.restore();
      }
      drawRail(-RAIL, '#7d8f89', 5);
      drawRail(RAIL, '#ffffff', 7);

      // 小球狀態機（保留原始判斷邏輯，僅改為 dt 校正速度，確保 60Hz／120Hz 螢幕速度一致）
      const speed = 260;
      if (ball2.state === 'down') {
        const dx = leftBot.x - leftTop.x, dy = leftBot.y - leftTop.y;
        const dist = Math.hypot(dx, dy);
        ball2.x += (dx / dist) * speed * dt;
        ball2.y += (dy / dist) * speed * dt;
        if (ball2.x >= leftBot.x) { ball2.x = leftBot.x; ball2.y = leftBot.y; ball2.state = 'flat'; }
      } else if (ball2.state === 'flat') {
        ball2.x += speed * dt;
        if (ball2.x >= rightBot.x) { ball2.x = rightBot.x; ball2.state = (rightAngle === 0) ? 'forever' : 'up'; }
      } else if (ball2.state === 'up') {
        const dx = rightTop.x - rightBot.x, dy = rightTop.y - rightBot.y;
        const dist = Math.hypot(dx, dy);
        ball2.x += (dx / dist) * speed * dt;
        ball2.y += (dy / dist) * speed * dt;
        if (ball2.y <= 70) { ball2.y = 70; ball2.state = 'done'; }
      } else if (ball2.state === 'forever') {
        ball2.x += speed * dt;
        if (ball2.x > 950) ball2.x = 350;
      }

      // 地面陰影
      const shadowP = project3D(ball2.x, ball2.y, 0, cam2);
      ctx2.save();
      ctx2.fillStyle = 'rgba(0,0,0,0.35)';
      ctx2.beginPath(); ctx2.ellipse(shadowP.x, shadowP.y, 20 * shadowP.scale, 7 * shadowP.scale, 0, 0, Math.PI * 2); ctx2.fill();
      ctx2.restore();

      // 小球本體（放射狀漸層製造立體球感）
      const ballP = project3D(ball2.x, ball2.y - 18, 0, cam2);
      const rr = Math.max(4, 17 * ballP.scale);
      const grad = ctx2.createRadialGradient(ballP.x - rr * 0.4, ballP.y - rr * 0.4, rr * 0.15, ballP.x, ballP.y, rr);
      grad.addColorStop(0, '#ffd9b3'); grad.addColorStop(0.55, '#ff8040'); grad.addColorStop(1, '#c65420');
      ctx2.save();
      ctx2.fillStyle = grad;
      ctx2.beginPath(); ctx2.arc(ballP.x, ballP.y, rr, 0, Math.PI * 2); ctx2.fill();
      ctx2.lineWidth = 2.5; ctx2.strokeStyle = '#ffffff'; ctx2.stroke();
      ctx2.restore();

      if (ball2.state !== 'idle' && ball2.state !== 'done') {
        let vx = 1, vy = 0;
        if (ball2.state === 'down') { vx = leftBot.x - leftTop.x; vy = leftBot.y - leftTop.y; }
        else if (ball2.state === 'up') { vx = rightTop.x - rightBot.x; vy = rightTop.y - rightBot.y; }
        const vlen = Math.hypot(vx, vy) || 1;
        const tip = project3D(ball2.x + (vx / vlen) * 55, ball2.y - 18 + (vy / vlen) * 55, 0, cam2);
        drawChalkArrow(ctx2, ballP.x, ballP.y, tip.x, tip.y, '#ffe066', '');
      }

      ctx2.font = 'bold 23px "Noto Sans TC"'; ctx2.textAlign = 'center';
      if (ball2.state === 'idle') {
        ctx2.fillStyle = '#ffffff';
        fillWrapCenter(ctx2, tr('👉 點擊「釋放小球」，拖曳畫面可 360° 觀察等高爬升', '👉 Tap "Release Ball" — drag to rotate the view 360°'), 500, 55, 620, 26);
      } else if (ball2.state === 'forever') {
        ctx2.fillStyle = '#ffe066';
        fillWrapCenter(ctx2, tr('🌟 阻力為零、右側放平：小球以等速度永遠運動！ v = const', '🌟 Zero resistance, flat right side: the ball moves forever at constant speed! v = const'), 500, 55, 620, 26);
      } else if (ball2.state === 'done') {
        ctx2.fillStyle = '#33cc99';
        fillWrapCenter(ctx2, tr('✔ 成功驗證：小球爬升回到原本的起始等高線 h！', '✔ Verified: the ball climbed back to its original starting height h!'), 500, 55, 620, 26);
      }
      ctx2.textAlign = 'left';

      if (active === 'galileo') raf = requestAnimationFrame(animateTab2);
    }

    // ============================================================
    // TAB 3：旋轉雨傘切線噴出（3D 可拖曳視角 + 重力拋物線水滴）
    // ============================================================
    const canvas3 = document.getElementById('canvas-tab3');
    const ctx3 = canvas3.getContext('2d');
    let umbrella = { angle: 0, speed: 1.6, state: 'slow', showVectors: true, _spawnAcc: 0 };
    let drops = [];
    // 傘面幾何以原點為中心，相機樞紐必須同樣放在原點（先前誤設為畫布座標 500,210，
    // 導致整把傘偏出畫面又被放大 2 倍，看不到切線飛出的物理）
    const cam3 = { pivotX: 0, pivotY: 0, pivotZ: 0, yaw: 0.35, pitch: 0.62, dist: 900, focal: 780, cx: 500, cy: 215, auto: true, baseYaw: 0.35 };
    attachOrbit(canvas3, cam3, { minPitch: 0.05, maxPitch: 1.45 });

    function resetUmbrella() { umbrella.angle = 0; umbrella.speed = 1.6; umbrella.state = 'slow'; drops = []; }
    function setUmbrellaState(st) { umbrella.state = st; umbrella.speed = (st === 'fast') ? 6.5 : 1.6; drops = []; syncModeBtns(); }
    function toggleVectors() { umbrella.showVectors = !umbrella.showVectors; syncModeBtns(); }
    // 讓「現在是哪個模式」在按鈕上看得出來
    function syncModeBtns() {
      const on = {
        'u-slow': umbrella.state === 'slow', 'u-fast': umbrella.state === 'fast', 'u-vec': umbrella.showVectors,
        't-constant': train4.state === 'constant', 't-accel': train4.state === 'accel', 't-brake': train4.state === 'brake'
      };
      document.querySelectorAll('button[data-mode]').forEach(b => b.classList.toggle('is-on', !!on[b.dataset.mode]));
    }

    const R3 = 150;
    function ribWorldPoint(a, rr) {
      const droop = 26 * Math.pow(rr / R3, 2); // 傘面自然下垂弧度
      return { x: Math.cos(a) * rr, y: droop, z: Math.sin(a) * rr };
    }

    let lastT3 = null;
    function animateTab3(now) {
      now = now || performance.now();
      const dt = lastT3 ? Math.min((now - lastT3) / 1000, 0.05) : 0.016;
      lastT3 = now;
      if (cam3.auto) cam3.yaw = cam3.baseYaw + Math.sin(now * 0.00022) * 0.22;

      ctx3.clearRect(0, 0, canvas3.width, canvas3.height);
      umbrella.angle += umbrella.speed * dt;

      // 傘柄：中央傘骨桿 + 下方 J 形握把（跟著傘一起在原點）
      (function drawUmbrellaHandle() {
        const topP = project3D(0, -34, 0, cam3);       // 傘頂尖端
        const c0 = project3D(0, 0, 0, cam3);           // 傘骨交會點
        const shaftEnd = project3D(0, 176, 0, cam3);   // 桿子下端
        ctx3.save();
        ctx3.strokeStyle = '#e8d9b0'; ctx3.lineWidth = 7; ctx3.lineCap = 'round';
        ctx3.beginPath(); ctx3.moveTo(topP.x, topP.y); ctx3.lineTo(shaftEnd.x, shaftEnd.y); ctx3.stroke();
        // J 形握把：用兩段圓弧點連成曲線，維持 3D 投影一致
        ctx3.strokeStyle = '#c9a15a'; ctx3.lineWidth = 9;
        ctx3.beginPath();
        for (let i = 0; i <= 16; i++) {
          const a = Math.PI * (i / 16);                 // 半圓
          const hx = -26 * (1 - Math.cos(a)) / 2 * 2;   // 往 -x 彎出去
          const hy = 176 + 26 * Math.sin(a);
          const hp = project3D(hx, hy, 0, cam3);
          if (i === 0) ctx3.moveTo(hp.x, hp.y); else ctx3.lineTo(hp.x, hp.y);
        }
        ctx3.stroke();
        // 傘尖
        ctx3.fillStyle = '#e8d9b0';
        ctx3.beginPath(); ctx3.arc(topP.x, topP.y, Math.max(3, 6 * topP.scale), 0, Math.PI * 2); ctx3.fill();
        ctx3.restore();
        void c0;
      })();

      // 傘面同心圓網格
      ctx3.save();
      ctx3.strokeStyle = 'rgba(77, 210, 255, 0.45)'; ctx3.lineWidth = 2.5;
      [0.34, 0.67, 1].forEach(f => {
        ctx3.beginPath();
        for (let i = 0; i <= 48; i++) {
          const a = umbrella.angle + (i / 48) * Math.PI * 2;
          const p = ribWorldPoint(a, R3 * f);
          const s = project3D(p.x, p.y, p.z, cam3);
          if (i === 0) ctx3.moveTo(s.x, s.y); else ctx3.lineTo(s.x, s.y);
        }
        ctx3.stroke();
      });
      ctx3.restore();

      // 8 根傘骨
      for (let i = 0; i < 8; i++) {
        const a = umbrella.angle + (i * Math.PI) / 4;
        const tip = ribWorldPoint(a, R3);
        const c0 = project3D(0, 0, 0, cam3), c1 = project3D(tip.x, tip.y, tip.z, cam3);
        ctx3.save();
        ctx3.strokeStyle = '#ffffff'; ctx3.lineWidth = 4; ctx3.lineCap = 'round';
        ctx3.beginPath(); ctx3.moveTo(c0.x, c0.y); ctx3.lineTo(c1.x, c1.y); ctx3.stroke();
        ctx3.restore();
      }
      const centerP = project3D(0, 0, 0, cam3);
      ctx3.save(); ctx3.fillStyle = '#ffe066';
      ctx3.beginPath(); ctx3.arc(centerP.x, centerP.y, Math.max(3, 9 * centerP.scale), 0, Math.PI * 2); ctx3.fill();
      ctx3.restore();

      // 依旋轉速度固定頻率噴出水滴（比隨機噴出更穩定、更好預測）
      if (umbrella.state === 'fast') {
        umbrella._spawnAcc += dt;
        if (umbrella._spawnAcc > 0.05) {
          umbrella._spawnAcc = 0;
          const boneAngle = umbrella.angle + (Math.floor(Math.random() * 8) * Math.PI / 4);
          const tip = ribWorldPoint(boneAngle, R3);
          const tangAngle = boneAngle + Math.PI / 2;
          const spd = 210;
          drops.push({ x: tip.x, y: tip.y, z: tip.z, vx: Math.cos(tangAngle) * spd, vy: -40, vz: Math.sin(tangAngle) * spd, life: 0, trail: [] });
        }
      }

      // 水滴：切線初速 + 重力拋物線（保留飛行軌跡，讓「直線切線飛出」看得見）
      const G = 340;
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy += G * dt;
        d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
        d.life += dt;
        d.trail.push({ x: d.x, y: d.y, z: d.z });
        if (d.trail.length > 26) d.trail.shift();
        // 軌跡線
        if (d.trail.length > 1) {
          ctx3.save();
          ctx3.strokeStyle = 'rgba(77, 210, 255, 0.45)'; ctx3.lineWidth = 2.5; ctx3.lineCap = 'round';
          ctx3.beginPath();
          d.trail.forEach((t, k) => {
            const sp = project3D(t.x, t.y, t.z, cam3);
            if (k === 0) ctx3.moveTo(sp.x, sp.y); else ctx3.lineTo(sp.x, sp.y);
          });
          ctx3.stroke();
          ctx3.restore();
        }
        // 水滴畫成流線形（水滴狀），長軸對齊當下的速度方向
        const s = project3D(d.x, d.y, d.z, cam3);
        const ahead = project3D(d.x + d.vx * 0.05, d.y + d.vy * 0.05, d.z + d.vz * 0.05, cam3);
        const ang = Math.atan2(ahead.y - s.y, ahead.x - s.x);
        const rr = Math.max(2.2, 6 * s.scale);
        ctx3.save();
        ctx3.translate(s.x, s.y); ctx3.rotate(ang);
        ctx3.beginPath();
        ctx3.moveTo(rr * 2.6, 0);                                  // 前端拉出的尖尾
        ctx3.quadraticCurveTo(rr * 0.7, -rr * 0.95, -rr * 0.35, -rr * 0.9);
        ctx3.arc(-rr * 0.35, 0, rr * 0.9, -Math.PI / 2, Math.PI / 2, true);
        ctx3.quadraticCurveTo(rr * 0.7, rr * 0.95, rr * 2.6, 0);
        ctx3.closePath();
        const g = ctx3.createLinearGradient(-rr, 0, rr * 2.6, 0);
        g.addColorStop(0, '#8fe6ff'); g.addColorStop(1, '#2ba0d2');
        ctx3.fillStyle = g; ctx3.fill();
        ctx3.lineWidth = 1.4; ctx3.strokeStyle = 'rgba(255,255,255,0.9)'; ctx3.stroke();
        ctx3.restore();
        if (d.life > 1.9 || Math.abs(d.x) > 900 || Math.abs(d.z) > 900) drops.splice(i, 1);
      }

      // 東側標示點與向量對比
      const eastTip = ribWorldPoint(umbrella.angle, R3);
      const eastP = project3D(eastTip.x, eastTip.y, eastTip.z, cam3);
      ctx3.save(); ctx3.fillStyle = '#ffe066';
      ctx3.beginPath(); ctx3.arc(eastP.x, eastP.y, Math.max(3, 10 * eastP.scale), 0, Math.PI * 2); ctx3.fill();
      ctx3.lineWidth = 2.5; ctx3.strokeStyle = '#ffffff'; ctx3.stroke();
      ctx3.restore();

      if (umbrella.showVectors) {
        const tangA = umbrella.angle + Math.PI / 2;
        // 切線延伸虛線：把「脫離後會走的那條直線」整條畫出來
        const far = { x: eastTip.x + Math.cos(tangA) * 330, y: eastTip.y, z: eastTip.z + Math.sin(tangA) * 330 };
        const fp = project3D(far.x, far.y, far.z, cam3);
        ctx3.save();
        ctx3.strokeStyle = 'rgba(51, 204, 153, 0.5)'; ctx3.lineWidth = 2.5; ctx3.setLineDash([12, 10]);
        ctx3.beginPath(); ctx3.moveTo(eastP.x, eastP.y); ctx3.lineTo(fp.x, fp.y); ctx3.stroke();
        ctx3.setLineDash([]); ctx3.restore();
        const tangTip = { x: eastTip.x + Math.cos(tangA) * 95, y: eastTip.y, z: eastTip.z + Math.sin(tangA) * 95 };
        const radTip = { x: eastTip.x + Math.cos(umbrella.angle) * 95, y: eastTip.y, z: eastTip.z + Math.sin(umbrella.angle) * 95 };
        const tp = project3D(tangTip.x, tangTip.y, tangTip.z, cam3);
        const rp = project3D(radTip.x, radTip.y, radTip.z, cam3);
        drawChalkArrow(ctx3, eastP.x, eastP.y, tp.x, tp.y, '#33cc99', '');
        drawChalkArrow(ctx3, eastP.x, eastP.y, rp.x, rp.y, '#ff8040', '');
        // 兩個標籤固定放在畫面左右下角，不再互相重疊
        chipLabel(ctx3, 175, 400, tr('✔ 正確：沿切線飛出', '✔ Correct: flies off along the tangent'), '#33cc99');
        chipLabel(ctx3, 175, 436, tr('✘ 迷思：沿半徑向外', '✘ Myth: flies straight outward'), '#ff8040');
        ctx3.save();
        ctx3.strokeStyle = '#ff8040'; ctx3.lineWidth = 4;
        const midx = (eastP.x + rp.x) / 2, midy = (eastP.y + rp.y) / 2;
        ctx3.beginPath(); ctx3.moveTo(midx - 14, midy - 14); ctx3.lineTo(midx + 14, midy + 14); ctx3.stroke();
        ctx3.beginPath(); ctx3.moveTo(midx + 14, midy - 14); ctx3.lineTo(midx - 14, midy + 14); ctx3.stroke();
        ctx3.restore();
      }

      ctx3.font = 'bold 22px "Noto Sans TC"'; ctx3.textAlign = 'center';
      if (umbrella.state === 'slow') {
        ctx3.fillStyle = '#ffffff';
        fillWrapCenter(ctx3, tr('☂️ 慢速旋轉中：附著力足夠提供向心力，水滴隨傘旋轉！拖曳可換角度看', '☂️ Slow spin: adhesion supplies enough centripetal force — drops spin with the umbrella! Drag to look around'), 500, 36, 620, 26);
      } else {
        ctx3.fillStyle = '#ffe066';
        fillWrapCenter(ctx3, tr('⚡ 高速旋轉：水滴因慣性沿【切線方向】飛出，再受重力落下！', '⚡ Fast spin: drops fly off along the tangent due to inertia, then fall under gravity!'), 500, 36, 620, 26);
      }
      ctx3.textAlign = 'left';

      if (active === 'umbrella') raf = requestAnimationFrame(animateTab3);
    }

    // ============================================================
    // TAB 4：車廂乘客與水杯（3D 立體車廂 + 緩動慣性水杯，可拖曳視角）
    // ============================================================
    const canvas4 = document.getElementById('canvas-tab4');
    const ctx4 = canvas4.getContext('2d');
    let train4 = { state: 'constant', offset: 0, speed: 220, tilt: 0, targetTilt: 0, wheelAngle: 0 };
    const cam4 = { pivotX: 500, pivotY: 195, pivotZ: 0, yaw: -0.34, pitch: 0.26, dist: 2100, focal: 1850, cx: 500, cy: 225, auto: true, baseYaw: -0.34 };
    attachOrbit(canvas4, cam4, { lockPitch: true });

    function setTrainState(st) {
      train4.state = st;
      if (st === 'constant') { train4.speed = 220; train4.targetTilt = 0; }
      else if (st === 'accel') { train4.speed = 420; train4.targetTilt = -26; }
      else if (st === 'brake') { train4.speed = 60; train4.targetTilt = 26; }
      syncModeBtns();
    }

    function rot2D(x, y, deg) {
      const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      return { x: x * c - y * s, y: x * s + y * c };
    }

    let lastT4 = null;
    function animateTab4(now) {
      now = now || performance.now();
      const dt = lastT4 ? Math.min((now - lastT4) / 1000, 0.05) : 0.016;
      lastT4 = now;
      if (cam4.auto) cam4.yaw = cam4.baseYaw + Math.sin(now * 0.00018) * 0.14;

      ctx4.clearRect(0, 0, canvas4.width, canvas4.height);
      train4.offset = (train4.offset + train4.speed * dt) % 60;
      // 緩動：身體與水面用彈簧式緩動逼近目標傾角，不再是瞬間跳到定值
      train4.tilt += (train4.targetTilt - train4.tilt) * Math.min(1, dt * 7);

      const tx = 160, ty = 70, tw = 680, th = 190, DEP = 95;
      const GY = 320;                       // 地面高度
      const cxBox = tx + tw / 2, cyBox = ty + th / 2;

      // 每個面、每個物件都算出真正的相機距離，再由遠到近依序畫
      // （先前是固定順序畫，所以鏡頭一轉過某個角度，前後就疊反了）
      const P = (x, y, z) => project3D(x, y, z, cam4);
      const depthOf = (x, y, z) => cam4.focal / P(x, y, z).scale;
      const poly = (pts, fill, stroke, lw) => {
        ctx4.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx4.moveTo(p.x, p.y) : ctx4.lineTo(p.x, p.y));
        ctx4.closePath();
        if (fill) { ctx4.fillStyle = fill; ctx4.fill(); }
        if (stroke) { ctx4.strokeStyle = stroke; ctx4.lineWidth = lw || 2; ctx4.stroke(); }
      };

      // ---------- 1. 地面（永遠最底層，鏡頭被限制在地面之上） ----------
      ctx4.save();
      poly([P(-260, GY, -300), P(1260, GY, -300), P(1260, GY, 300), P(-260, GY, 300)], 'rgba(12, 26, 22, 0.95)', null);
      ctx4.strokeStyle = 'rgba(255,255,255,0.85)'; ctx4.lineWidth = 4;
      ctx4.setLineDash([28, 32]); ctx4.lineDashOffset = -train4.offset;
      [-190, 190].forEach(z => {
        const a = P(-240, GY, z), b = P(1240, GY, z);
        ctx4.beginPath(); ctx4.moveTo(a.x, a.y); ctx4.lineTo(b.x, b.y); ctx4.stroke();
      });
      ctx4.setLineDash([]);
      ctx4.restore();

      // ---------- 2. 車廂六個面 ----------
      const faces = [
        { // 左側長邊（有車窗）
          key: 'sideNeg', c: [cxBox, cyBox, -DEP], n: [0, 0, -1], win: -DEP,
          p: [[tx, ty, -DEP], [tx + tw, ty, -DEP], [tx + tw, ty + th, -DEP], [tx, ty + th, -DEP]]
        },
        { // 右側長邊（有車窗）
          key: 'sidePos', c: [cxBox, cyBox, DEP], n: [0, 0, 1], win: DEP,
          p: [[tx, ty, DEP], [tx + tw, ty, DEP], [tx + tw, ty + th, DEP], [tx, ty + th, DEP]]
        },
        { // 車尾
          key: 'endBack', c: [tx, cyBox, 0], n: [-1, 0, 0],
          p: [[tx, ty, -DEP], [tx, ty, DEP], [tx, ty + th, DEP], [tx, ty + th, -DEP]]
        },
        { // 車頭
          key: 'endFront', c: [tx + tw, cyBox, 0], n: [1, 0, 0],
          p: [[tx + tw, ty, -DEP], [tx + tw, ty, DEP], [tx + tw, ty + th, DEP], [tx + tw, ty + th, -DEP]]
        },
        { // 地板（向外法線朝下，y 軸向下所以是 +1）
          key: 'floor', c: [cxBox, ty + th, 0], n: [0, 1, 0],
          p: [[tx, ty + th, -DEP], [tx + tw, ty + th, -DEP], [tx + tw, ty + th, DEP], [tx, ty + th, DEP]]
        },
        { // 車頂（向外法線朝上）
          key: 'roof', c: [cxBox, ty, 0], n: [0, -1, 0],
          p: [[tx, ty, -DEP], [tx + tw, ty, -DEP], [tx + tw, ty, DEP], [tx, ty, DEP]]
        }
      ];
      // 判斷正面／背面要看「向外法線是不是朝著相機」，
      // 不能用「離車體中心比較遠」來猜——地板和車頂用那個判斷一定會錯
      faces.forEach(f => {
        f.d = depthOf(f.c[0], f.c[1], f.c[2]);
        const e = 12;
        const dOut = depthOf(f.c[0] + f.n[0] * e, f.c[1] + f.n[1] * e, f.c[2] + f.n[2] * e);
        f.far = dOut > f.d;   // 法線往遠離相機的方向 → 這是背面（當實心背景牆）
      });

      function drawFace(f) {
        const pts = f.p.map(v => P(v[0], v[1], v[2]));
        if (f.far) {
          // 遠端的殼：實心，當作背景牆，這樣才看得到車內的人與杯子
          const fill = f.key === 'floor' ? 'rgba(23, 45, 38, 0.96)'
            : f.key === 'roof' ? 'rgba(18, 36, 31, 0.75)'
              : 'rgba(28, 61, 52, 0.88)';
          poly(pts, fill, 'rgba(255,255,255,0.75)', 3);
          if (f.win !== undefined) drawWindows(f.win, true);
        } else {
          // 靠近觀察者的殼：只留框線（玻璃感），才不會擋住車內
          poly(pts, null, 'rgba(255,255,255,0.92)', 4);
          if (f.win !== undefined) drawWindows(f.win, false);
        }
      }
      function drawWindows(z, solid) {
        const inset = z > 0 ? -4 : 4;
        [[tx + 40, tx + 310], [tx + 370, tx + 640]].forEach(([x1, x2]) => {
          const w = [P(x1, ty + 24, z + inset), P(x2, ty + 24, z + inset), P(x2, ty + 132, z + inset), P(x1, ty + 132, z + inset)];
          poly(w, solid ? 'rgba(10, 24, 20, 0.75)' : null, solid ? '#4dd2ff' : 'rgba(77, 210, 255, 0.55)', 3);
        });
      }

      // ---------- 3. 車內外的物件，各自算距離 ----------
      const items = [];

      // 四顆車輪（掛在車體外側，稍微外推避免和車壁共面）
      const WR = 30, wheelY = GY - WR, WZ = DEP + 8;
      train4.wheelAngle += (train4.speed / WR) * dt;
      [tx + 150, tx + tw - 150].forEach(wx => {
        [-WZ, WZ].forEach(wz => {
          items.push({
            d: depthOf(wx, wheelY, wz),
            f: () => {
              const ring = r => {
                const pts = [];
                for (let i = 0; i <= 28; i++) {
                  const a = (i / 28) * Math.PI * 2;
                  pts.push(P(wx + Math.cos(a) * r, wheelY + Math.sin(a) * r, wz));
                }
                return pts;
              };
              ctx4.save();
              poly(ring(WR), '#16241f', '#e8f2ee', 3.5);
              poly(ring(WR * 0.66), 'rgba(209, 222, 217, 0.28)', 'rgba(232, 242, 238, 0.9)', 2.5);
              ctx4.strokeStyle = 'rgba(232, 242, 238, 0.85)'; ctx4.lineWidth = 3; ctx4.lineCap = 'round';
              for (let k = 0; k < 8; k++) {
                const a = train4.wheelAngle + (k * Math.PI) / 4;
                const p1 = P(wx + Math.cos(a) * WR * 0.14, wheelY + Math.sin(a) * WR * 0.14, wz);
                const p2 = P(wx + Math.cos(a) * WR * 0.63, wheelY + Math.sin(a) * WR * 0.63, wz);
                ctx4.beginPath(); ctx4.moveTo(p1.x, p1.y); ctx4.lineTo(p2.x, p2.y); ctx4.stroke();
              }
              const hub = P(wx, wheelY, wz);
              ctx4.fillStyle = '#ffe066';
              ctx4.beginPath(); ctx4.arc(hub.x, hub.y, Math.max(2, WR * 0.17 * hub.scale), 0, Math.PI * 2); ctx4.fill();
              ctx4.restore();
            }
          });
        });
      });

      // 乘客（April），以腳底為樞紐隨慣性傾倒
      const px = tx + 170, py = ty + th, pz = 0;
      const hip = P(px, py, pz);
      items.push({
        d: depthOf(px, py - 80, pz),
        f: () => {
          // 扶手（固定垂直，不隨乘客傾斜）
          ctx4.save(); ctx4.strokeStyle = '#ffffff'; ctx4.lineWidth = 5;
          const hb = P(px + 25, ty + 14, pz), hb2 = P(px + 25, ty + 62, pz);
          ctx4.beginPath(); ctx4.moveTo(hb.x, hb.y); ctx4.lineTo(hb2.x, hb2.y); ctx4.stroke();
          ctx4.restore();

          // March：以腳底為樞紐隨慣性傾倒
          ctx4.save();
          const foot = P(px, py, pz), head = P(px, py - 178, pz), hh = foot.y - head.y;
          if (marchImg.complete && marchImg.naturalWidth) {
            const ww = marchImg.naturalWidth * hh / marchImg.naturalHeight;
            ctx4.translate(foot.x, foot.y); ctx4.rotate(train4.tilt * Math.PI / 180);
            ctx4.drawImage(marchImg, -ww / 2, -hh, ww, hh);
          }
          ctx4.restore();
        }
      });

      // 桌上的水杯
      const cx4 = tx + 515, cy4 = ty + 150, cz4 = 0;
      const cupR = 40, rimY = cy4 - 48, baseY = cy4 + 34;
      items.push({
        d: depthOf(cx4, cy4, cz4),
        f: () => {
          const ringPts = (y, r) => {
            const pts = [];
            for (let i = 0; i <= 24; i++) {
              const a = (i / 24) * Math.PI * 2;
              pts.push(P(cx4 + Math.cos(a) * r, y, cz4 + Math.sin(a) * r));
            }
            return pts;
          };
          const rim = ringPts(rimY, cupR), base = ringPts(baseY, cupR);
          ctx4.save(); ctx4.strokeStyle = '#ffffff'; ctx4.lineWidth = 4;
          ctx4.beginPath(); ctx4.moveTo(rim[0].x, rim[0].y); ctx4.lineTo(base[0].x, base[0].y); ctx4.stroke();
          ctx4.beginPath(); ctx4.moveTo(rim[12].x, rim[12].y); ctx4.lineTo(base[12].x, base[12].y); ctx4.stroke();
          ctx4.beginPath(); rim.forEach((p, i) => i === 0 ? ctx4.moveTo(p.x, p.y) : ctx4.lineTo(p.x, p.y)); ctx4.stroke();
          ctx4.restore();

          // 有體積的液柱：上緣＝隨慣性傾斜的水面，下緣＝杯底
          const waterY0 = rimY + 14, waterBaseY = baseY - 4, wR = cupR - 4;
          const wTop = [], wBot = [];
          for (let i = 0; i <= 24; i++) {
            const a = (i / 24) * Math.PI * 2;
            const lx = Math.cos(a) * wR, lz = Math.sin(a) * wR;
            const tiltOffset = -(train4.tilt * Math.PI / 180) * lx * 1.05;
            wTop.push(P(cx4 + lx, waterY0 + tiltOffset, cz4 + lz));
            wBot.push(P(cx4 + lx, waterBaseY, cz4 + lz));
          }
          ctx4.save();
          ctx4.fillStyle = '#2ba0d2';
          for (let i = 0; i < wTop.length - 1; i++) {
            ctx4.beginPath();
            ctx4.moveTo(wTop[i].x, wTop[i].y);
            ctx4.lineTo(wTop[i + 1].x, wTop[i + 1].y);
            ctx4.lineTo(wBot[i + 1].x, wBot[i + 1].y);
            ctx4.lineTo(wBot[i].x, wBot[i].y);
            ctx4.closePath(); ctx4.fill();
          }
          ctx4.beginPath();
          wTop.forEach((p, i) => i === 0 ? ctx4.moveTo(p.x, p.y) : ctx4.lineTo(p.x, p.y));
          ctx4.closePath();
          ctx4.fillStyle = 'rgba(125, 228, 255, 0.95)'; ctx4.fill();
          ctx4.strokeStyle = '#ffffff'; ctx4.lineWidth = 2; ctx4.stroke();
          ctx4.restore();
        }
      });

      // ---------- 4. 車殼與車內外物件放在同一份清單，一起由遠到近畫 ----------
      // （分成「先畫殼、再畫物件」是不夠的：遠側車輪比遠側車壁更遠，
      //   必須排在車壁之前畫，才會被車壁正確擋住，不會浮在車廂裡面）
      const all = faces.map(f => ({ d: f.d, f: () => drawFace(f) })).concat(items);
      all.sort((a, b) => b.d - a.d).forEach(it => it.f());

      // 慣性箭頭畫在「世界座標的行進軸」上，不是螢幕的左右，
      // 所以從任何角度轉過去，箭頭方向都跟水面、身體一致
      function drawWorldInertiaArrow(dir, color, label) {
        const y0 = py - 212;
        const a0 = P(px + dir * 34, y0, pz);
        const a1 = P(px + dir * 168, y0, pz);
        drawChalkArrow(ctx4, a0.x, a0.y, a1.x, a1.y, color, '');
        chipLabel(ctx4, (a0.x + a1.x) / 2, Math.min(a0.y, a1.y) - 30, label, color);
      }

      ctx4.font = 'bold 22px "Noto Sans TC"'; ctx4.textAlign = 'center';
      if (train4.state === 'constant') {
        ctx4.fillStyle = '#ffffff';
        fillWrapCenter(ctx4, tr('🚆 等速度行駛：合力為零，乘客直立、杯裡水面平靜水平！', '🚆 Constant velocity: net force is zero — the passenger stands upright and the water stays flat!'), 500, 30, 620, 26);
      } else if (train4.state === 'accel') {
        drawWorldInertiaArrow(-1, '#ff8040', tr('慣性向後', 'Inertia: backward'));
        ctx4.fillStyle = '#ffe066';
        fillWrapCenter(ctx4, tr('⚡ 突然起步向前：車身向前衝，身體與水面因慣性向後倒！', '⚡ Sudden start: the car lurches forward, body and water lean back from inertia!'), 500, 30, 620, 26);
      } else if (train4.state === 'brake') {
        drawWorldInertiaArrow(1, '#ffe066', tr('慣性向前', 'Inertia: forward'));
        ctx4.fillStyle = '#ff8040';
        fillWrapCenter(ctx4, tr('🛑 緊急煞車：車身停止，身體與水面因慣性向前衝潑！', '🛑 Emergency brake: the car stops, body and water surge forward from inertia!'), 500, 30, 620, 26);
      }
      ctx4.textAlign = 'left';

      if (active === 'brake') raf = requestAnimationFrame(animateTab4);
    }

    // 初始化啟動

    // ============================================================
    // 分頁 4：等速列車上拋小球（同一組物理，兩個參考座標）
    //   上格＝地面（車外）視角：鏡頭不動，火車跑過去 ➔ 球畫出拋物線
    //   下格＝車廂（April）視角：鏡頭跟著火車，窗外景物向左流 ➔ 球直上直下
    //   兩格用「同一個 t、同一組座標」推算，只差在減不減掉火車的位移。
    // ============================================================
    const canvasTW = document.getElementById('canvas-train');
    const ctxTW = canvasTW.getContext('2d');

    const G_TW = 600;            // 重力加速度（px/s²）
    const V0_TW = 270;           // 上拋初速（px/s）→ 飛行時間 0.9 s、最高點 61 px
    const ACC_TW = 300;          // 「突然加速」模式的加速度（px/s²）
    const CAR_W = 380, CAR_H = 132;
    const PANEL_H = 288, OB = 292;         // 下格的 y 位移
    const yGround = 262, yBody = 100, yFloor = 226;
    const APRIL_H = 100, HAND_DX = 96;     // April 在車廂內的位置與身高
    const yHand = yFloor - APRIL_H - 10;   // 出手點
    const TRAIN_X0 = 200;                  // 每次拋球，火車都從這裡出發
    const CAR_IN_X = 300;                  // 車內視角：車廂固定在這個 x

    const aprilImg = new Image();
    let aprilOK = false;
    aprilImg.onload = () => { aprilOK = true; };
    aprilImg.src = 'assets/characters/april/normal.png';

    const tw = {
      V: 120, mode: 'constant', trail: true,
      trainX: TRAIN_X0, trainV: 0, scroll: 0,
      flying: false, landed: false, t: 0,
      bx: 0, by: 0, bvx: 0, bvy: 0,
      trailOut: [], trailIn: [],
      relLand: null
    };

    function setTwMode(m) {
      tw.mode = m;
      document.getElementById('tw-const').classList.toggle('active', m === 'constant');
      document.getElementById('tw-accel').classList.toggle('active', m === 'accel');
      twReset(); twSync();
    }
    function twToggleTrail() {
      tw.trail = !tw.trail;
      document.getElementById('tw-trail').classList.toggle('active', tw.trail);
      if (!tw.trail) { tw.trailOut = []; tw.trailIn = []; }
    }
    function twReset() {
      tw.trainX = TRAIN_X0; tw.trainV = 0; tw.scroll = 0;
      tw.flying = false; tw.landed = false; tw.t = 0;
      tw.trailOut = []; tw.trailIn = []; tw.relLand = null;
    }
    function twThrow() {
      twReset();
      tw.trainV = tw.V;                 // 拋出瞬間，球已經跟著火車一起前進
      tw.bx = tw.trainX + HAND_DX;
      tw.by = yHand;
      tw.bvx = tw.trainV;               // ← 慣性：水平速度沿用火車的速度
      tw.bvy = -V0_TW;
      tw.flying = true;
      twSync();
    }
    const rngTW = document.getElementById('rng-tw');
    if (rngTW) rngTW.addEventListener('input', e => { tw.V = +e.target.value; twReset(); twSync(); });

    function twSync() {
      document.getElementById('val-tw').textContent = tw.V;
      document.getElementById('twV').textContent = Math.round(tw.trainV || tw.V);
      const vo = document.getElementById('twVo'), vi = document.getElementById('twVi');
      vo.textContent = tw.flying || tw.landed ? Math.round(tw.bvx) : Math.round(tw.V);
      vo.style.color = '#4dd2ff';
      const rel = (tw.flying || tw.landed) ? Math.round(tw.bvx - tw.trainV) : 0;
      vi.textContent = rel;
      vi.style.color = Math.abs(rel) < 1 ? '#33cc99' : '#ff66b2';

      const msg = document.getElementById('twMsg');
      if (!msg) return;
      if (tw.landed) {
        const d = Math.round(tw.relLand);
        if (Math.abs(d) < 6) {
          msg.className = 'result-box ok';
          msg.innerHTML = tr(
            `✅ <b>球剛好落回 April 手上。</b>球離手時就帶著火車的水平速度 <b>${Math.round(tw.V)}</b>，水平方向沒有力，慣性讓它一路保持——所以球和她的手在同一段時間前進了<b>一樣的距離</b>。<br>車外看是拋物線，車內看是直上直下，<b>兩個都是對的</b>。`,
            `✅ <b>It lands right back in April's hand.</b> The ball left her hand already carrying the train's horizontal speed of <b>${Math.round(tw.V)}</b>; nothing acts on it horizontally, so inertia keeps it there - ball and hand advance by <b>exactly the same distance</b>.<br>A parabola from outside, straight up and down from inside: <b>both are correct</b>.`);
        } else {
          msg.className = 'result-box ng';
          msg.innerHTML = tr(
            `❌ <b>球落在她後面約 ${Math.abs(d)} 個單位。</b>球一離手，水平速度就固定在 <b>${Math.round(tw.V)}</b> 不再改變；可是火車還在加速，越跑越快，<b>火車超過了球</b>。<br>這正好說明：要讓球落回手上，「<b>等速</b>」這兩個字是必要條件。`,
            `❌ <b>It lands about ${Math.abs(d)} units behind her.</b> The moment it left her hand the ball's horizontal speed froze at <b>${Math.round(tw.V)}</b>, but the train kept accelerating and <b>outran the ball</b>.<br>That is exactly why the words <b>constant velocity</b> are a necessary condition for it to come back to her hand.`);
        }
      } else if (tw.flying) {
        msg.className = 'result-box';
        msg.innerHTML = tr('🎯 注意看：上面那顆球和下面那顆球，<b>是同一顆</b>。', '🎯 Watch closely: the ball above and the ball below are <b>the same ball</b>.');
      } else if (tw.V === 0) {
        msg.className = 'result-box';
        msg.innerHTML = tr(
          '🚉 火車速度是 <b>0</b>，所以上下兩個畫面<b>長得一模一樣</b>。<br>把速度慢慢拉大，再按「垂直上拋」，看看兩邊什麼時候開始不一樣。',
          'The train speed is <b>0</b>, so the two views are <b>identical</b>.<br>Raise the speed, toss again, and watch where they start to differ.');
      } else {
        msg.className = 'result-box';
        msg.innerHTML = tr(
          '👉 先猜猜看：球會落回她手上，還是落在她後面？猜完再按「垂直上拋」。',
          '👉 Predict first: will the ball land back in her hand, or behind her? Then press toss.');
      }
    }

    // ── 場景元件 ─────────────────────────────────────────────
    function twWheel(ctx, x, y, r) {
      ctx.save();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 4 + tw.scroll * 0.02;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(a) * r * 0.8, y - Math.sin(a) * r * 0.8);
        ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function twApril(ctx, x, yFeet, h) {
      if (aprilOK) {
        const w = aprilImg.width * h / aprilImg.height;
        ctx.drawImage(aprilImg, x - w / 2, yFeet - h, w, h);
        return;
      }
      // 圖檔還沒載入時的備援：簡單棒棒人，動畫照跑不會開天窗
      ctx.save();
      ctx.strokeStyle = '#ffe066'; ctx.fillStyle = '#ffe066';
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      const head = h * 0.16;
      ctx.beginPath(); ctx.arc(x, yFeet - h + head, head, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, yFeet - h + head * 2); ctx.lineTo(x, yFeet - h * 0.42);
      ctx.moveTo(x, yFeet - h * 0.42); ctx.lineTo(x - h * 0.16, yFeet);
      ctx.moveTo(x, yFeet - h * 0.42); ctx.lineTo(x + h * 0.16, yFeet);
      ctx.moveTo(x, yFeet - h * 0.66); ctx.lineTo(x - h * 0.2, yFeet - h * 0.82);
      ctx.moveTo(x, yFeet - h * 0.66); ctx.lineTo(x + h * 0.2, yFeet - h * 0.82);
      ctx.stroke(); ctx.restore();
    }

    // 敞篷車廂：畫在 April「前面」的近側車板，球才能飛出車外被看見
    function twCarPanel(ctx, x) {
      ctx.save();
      ctx.fillStyle = 'rgba(20, 52, 44, 0.96)';
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, yFloor - 44, CAR_W, 58, 8); }
      else { ctx.beginPath(); ctx.rect(x, yFloor - 44, CAR_W, 58); }
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(77,210,255,0.8)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x + 18, yFloor - 16); ctx.lineTo(x + CAR_W - 18, yFloor - 16); ctx.stroke();
      // 兩端立柱，讓它看得出來是一節車廂而不是一塊板子
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      [x + 4, x + CAR_W - 22].forEach(px => {
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(px, yFloor - 92, 18, 50, 5); else ctx.rect(px, yFloor - 92, 18, 50);
        ctx.fill(); ctx.stroke();
      });
      ctx.restore();
      twWheel(ctx, x + 84, yGround - 16, 16);
      twWheel(ctx, x + CAR_W - 84, yGround - 16, 16);
    }

    function twScene(ctx, oy, trainScreenX, ballScreenX, ballY, trailPts, trailColor, label, labelColor, scrollBg) {
      ctx.save();
      ctx.translate(0, oy);
      ctx.beginPath(); ctx.rect(0, 0, 1000, PANEL_H); ctx.clip();

      // 遠景（車內視角時向左流動，車外視角時固定不動）
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 3;
      for (let k = -1; k < 7; k++) {
        const px = ((k * 190 - scrollBg) % 1330 + 1330) % 1330 - 160;
        ctx.beginPath(); ctx.moveTo(px, yGround - 74); ctx.lineTo(px, yGround); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px - 16, yGround - 74); ctx.lineTo(px + 16, yGround - 74); ctx.stroke();
      }
      // 地面
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, yGround); ctx.lineTo(1000, yGround); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3; ctx.setLineDash([26, 22]);
      ctx.lineDashOffset = scrollBg;
      ctx.beginPath(); ctx.moveTo(0, yGround + 16); ctx.lineTo(1000, yGround + 16); ctx.stroke();
      ctx.setLineDash([]); ctx.lineDashOffset = 0;

      twApril(ctx, trainScreenX + HAND_DX, yFloor, APRIL_H);
      twCarPanel(ctx, trainScreenX);

      // 軌跡
      if (tw.trail && trailPts.length > 1) {
        ctx.save();
        ctx.strokeStyle = trailColor; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.setLineDash([7, 8]);
        ctx.beginPath();
        trailPts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      }
      // 小球
      if (tw.flying || tw.landed) {
        ctx.save();
        const bg = ctx.createRadialGradient(ballScreenX - 4, ballY - 5, 2, ballScreenX, ballY, 11);
        bg.addColorStop(0, '#fff3b0'); bg.addColorStop(1, '#e0a300');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(ballScreenX, ballY, 11, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.restore();
      }
      chipLabel(ctx, 132, 26, label, labelColor);
      ctx.restore();
    }

    let lastTW = null, aniFrameTW;
    function animateTrainToss(now) {
      now = now || performance.now();
      const dt = lastTW ? Math.min((now - lastTW) / 1000, 0.04) : 1 / 60;
      lastTW = now;

      if (tw.flying) {
        tw.t += dt;
        if (tw.mode === 'accel') tw.trainV += ACC_TW * dt;      // 火車繼續加速，球不會
        tw.trainX += tw.trainV * dt;
        tw.scroll += tw.trainV * dt;
        tw.bx += tw.bvx * dt;                                    // 球的水平速度固定不變（慣性）
        tw.bvy += G_TW * dt;
        tw.by += tw.bvy * dt;
        if (tw.by >= yHand && tw.bvy > 0) {                      // 回到出手高度＝落地
          tw.by = yHand;
          tw.flying = false; tw.landed = true;
          tw.relLand = tw.bx - (tw.trainX + HAND_DX);
          twSync();
        } else if (tw.trail) {
          tw.trailOut.push({ x: tw.bx, y: tw.by });
          tw.trailIn.push({ x: CAR_IN_X + HAND_DX + (tw.bx - (tw.trainX + HAND_DX)), y: tw.by });
        }
      }

      const ctx = ctxTW;
      ctx.clearRect(0, 0, 1000, 580);

      const relX = (tw.flying || tw.landed) ? tw.bx - (tw.trainX + HAND_DX) : 0;
      // 上格：地面座標，鏡頭不動 ➔ 背景固定、火車跑
      twScene(ctx, 0, tw.trainX, tw.bx, tw.by, tw.trailOut, 'rgba(77,210,255,0.95)',
        tr('🧍 車外的人看到的', '🧍 what the observer outside sees'), '#4dd2ff', 0);
      // 下格：車廂座標，鏡頭跟著火車 ➔ 火車不動、背景往左流
      twScene(ctx, OB, CAR_IN_X, CAR_IN_X + HAND_DX + relX, tw.by, tw.trailIn, 'rgba(255,128,64,0.95)',
        tr('🚆 車內的 April 看到的', '🚆 what April sees inside'), '#ff8040', tw.scroll);

      // 分隔線
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(20, OB - 3); ctx.lineTo(980, OB - 3); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();

      if (active === 'toss') raf = requestAnimationFrame(animateTrainToss);
    }


  Object.assign(window, { startGalileo, resetGalileo, setUmbrellaState, toggleVectors, resetUmbrella, setTwMode, twThrow, twToggleTrail, setTrainState });
  window.N1Lab = {
    sync(sub) {
      cancelAnimationFrame(raf); raf = 0; active = sub;
      if (sub === 'galileo') { resetGalileo(); lastT2 = null; animateTab2(); }
      else if (sub === 'umbrella') { resetUmbrella(); lastT3 = null; animateTab3(); }
      else if (sub === 'toss') { lastTW = null; twSync(); animateTrainToss(); }
      else if (sub === 'brake') { setTrainState('constant'); train4.tilt = 0; lastT4 = null; animateTab4(); }
      syncModeBtns();
    }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (active) N1Lab.sync(active); });
})();
