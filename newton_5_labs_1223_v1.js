/* newton_5_labs_1223_v1.js ｜ 舊版 newton_5 的互動（力臂拖拉、選力臂、施力轉向、圓球拖曳、蹺蹺板實驗室、隨堂題附圖）原樣搬移；
   畫法、座標與物理沿用，只把分頁判斷改成子頁判斷。 */
let rafT2, rafT4;
const labOn = k => currentSub === ({ spin: 'spin', solve: 'weights' })[k] && !document.hidden;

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
    }

    function roundRectPath(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function fillWrapCenter(ctx, text, cx, y, maxWidth, lineHeight) {
      const prevAlign = ctx.textAlign;
      ctx.textAlign = 'center';
      const done = () => { ctx.textAlign = prevAlign; };
      if (ctx.measureText(text).width <= maxWidth) { ctx.fillText(text, cx, y); done(); return; }
      const tokens = []; let buf = '';
      for (const ch of text) {
        if (ch === ' ') { if (buf) { tokens.push(buf); buf = ''; } tokens.push(' '); }
        else if (ch.charCodeAt(0) < 128) { buf += ch; }
        else { if (buf) { tokens.push(buf); buf = ''; } tokens.push(ch); }
      }
      if (buf) tokens.push(buf);
      const lines = []; let line = '';
      tokens.forEach(t => {
        const test = line + t;
        if (ctx.measureText(test).width > maxWidth && line.trim()) { lines.push(line); line = (t === ' ' ? '' : t); }
        else line = test;
      });
      if (line.trim()) lines.push(line);
      lines.forEach((l, i) => ctx.fillText(l.trim(), cx, y + i * lineHeight));
      done();
    }

    // 直角記號：在點 p 上，沿 u、v 兩個單位方向畫一個小方角
    function rightAngleMark(ctx, px, py, ux, uy, vx, vy, size, color) {
      ctx.save();
      ctx.strokeStyle = color; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px + ux * size, py + uy * size);
      ctx.lineTo(px + ux * size + vx * size, py + uy * size + vy * size);
      ctx.lineTo(px + vx * size, py + vy * size);
      ctx.stroke();
      ctx.restore();
    }

    // 把標籤沿線段的垂直方向推開，並選「遠離某個中心」的那一側
    function offsetChip(ax, ay, bx, by, cx, cy, dist) {
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      let dx = bx - ax, dy = by - ay;
      const L = Math.hypot(dx, dy) || 1;
      let nx = -dy / L, ny = dx / L;
      if ((mx + nx * dist - cx) ** 2 + (my + ny * dist - cy) ** 2 <
          (mx - nx * dist - cx) ** 2 + (my - ny * dist - cy) ** 2) { nx = -nx; ny = -ny; }
      return { x: mx + nx * dist, y: my + ny * dist };
    }

    // 把畫布座標換算成 CSS 像素座標（iPad 縮放後仍正確）
    function canvasPos(canvas, e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (canvas.width / r.width),
        y: (e.clientY - r.top) * (canvas.height / r.height)
      };
    }

    // ============================================================
    const canvas1 = document.getElementById('canvas-tab1');
    const ctx1 = canvas1.getContext('2d');
    const PIV1 = { x: 210, y: 215 };
    const BAR_LEN = 400, PX_PER_M = 200, F_FIX = 10;   // 施力固定 10 kgw
    let t1 = { pos: 300, ang: 90, focus: false };

    function toggleFocus1() {
      t1.focus = !t1.focus;
      const b = document.getElementById('btn-focus1');
      b.classList.toggle('btn-green', t1.focus);
      b.classList.toggle('btn-yellow', !t1.focus);
      drawTab1();
    }
    function perp1() {
      t1.ang = 90;
      document.getElementById('rng-ang1').value = 90;
      sync1(); drawTab1();
    }
    document.getElementById('rng-pos1').addEventListener('input', e => { t1.pos = +e.target.value; sync1(); drawTab1(); });
    document.getElementById('rng-ang1').addEventListener('input', e => { t1.ang = +e.target.value; sync1(); drawTab1(); });

    function t1Geom() {
      const th = t1.ang * Math.PI / 180;
      const A = { x: PIV1.x + t1.pos, y: PIV1.y };
      const u = { x: Math.cos(th), y: -Math.sin(th) };        // 施力方向（螢幕 y 向下）
      const d = Math.abs(t1.pos * Math.sin(th));              // 力臂（像素）
      const t = -t1.pos * u.x;                                 // (P−A)·u
      const F = { x: A.x + u.x * t, y: A.y + u.y * t };        // 垂足
      return { A, u, d, F };
    }

    function sync1() {
      const g = t1Geom();
      const rM = t1.pos / PX_PER_M, dM = g.d / PX_PER_M;
      document.getElementById('val-pos1').textContent = rM.toFixed(2) + ' m';
      document.getElementById('val-ang1').textContent = t1.ang + '°';
      document.getElementById('t1r').textContent = rM.toFixed(2) + ' m';
      const dEl = document.getElementById('t1d');
      dEl.textContent = dM.toFixed(2) + ' m';
      dEl.style.color = dM < 0.02 ? '#ff66b2' : (Math.abs(dM - rM) < 0.005 ? '#33cc99' : '#ffe066');
      document.getElementById('t1t').textContent = (F_FIX * dM).toFixed(2) + ' kgw·m';

      const msg = document.getElementById('t1msg');
      if (g.d < 4) {
        msg.className = 'result-box ng';
        msg.innerHTML = tr(
          `施力線正好<b>通過支點</b>，力臂 <b>d = 0</b>，所以力矩也是 <b>0</b>。<br>這時候不管施力多大，木棒都不會轉——這就是「力很大卻轉不動」的原因。`,
          `The line of action passes <b>through the pivot</b>, so <b>d = 0</b> and the torque is <b>0</b>.<br>No matter how hard you push, nothing turns - this is the "big force, no rotation" case.`);
      } else if (Math.abs(t1.ang - 90) < 3) {
        msg.className = 'result-box ok';
        msg.innerHTML = tr(
          `施力<b>垂直於木棒</b>，這是唯一「力臂 ＝ 支點到手的距離」的情況，兩條線完全重疊。<br>此時力臂最長，同樣的施力可以產生<b>最大的力矩</b>。`,
          `The force is <b>perpendicular to the bar</b> - the one and only case where the lever arm equals the pivot-to-hand distance, so the two segments coincide.<br>The lever arm is at its longest, giving the <b>largest torque</b> for that force.`);
      } else {
        msg.className = 'result-box';
        msg.innerHTML = tr(
          `施力點在距支點 <b>${rM.toFixed(2)} m</b> 處，但力臂只有 <b>${dM.toFixed(2)} m</b>——<b>兩者並不相等</b>。<br>力臂是從支點畫到<b>施力線</b>的垂直距離，不是畫到你的手。`,
          `Your hand is <b>${rM.toFixed(2)} m</b> from the pivot, but the lever arm is only <b>${dM.toFixed(2)} m</b> - <b>they are not the same</b>.<br>The lever arm runs from the pivot perpendicular to the <b>line of action</b>, not to your hand.`);
      }
    }

    function drawTab1() {
      const ctx = ctx1, W = canvas1.width, H = canvas1.height;
      ctx.clearRect(0, 0, W, H);
      const g = t1Geom();

      // 施力線（無限延伸，虛線）
      if (g.d >= 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(77,210,255,0.75)'; ctx.lineWidth = 2.5; ctx.setLineDash([10, 8]);
        const L = 1400;
        ctx.beginPath();
        ctx.moveTo(g.A.x - g.u.x * L, g.A.y - g.u.y * L);
        ctx.lineTo(g.A.x + g.u.x * L, g.A.y + g.u.y * L);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 木棒
      ctx.save();
      ctx.fillStyle = '#8a5a34'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      roundRectPath(ctx, PIV1.x, PIV1.y - 9, BAR_LEN, 18, 5);
      ctx.fill(); ctx.stroke();
      ctx.restore();

      // 支點到施力點 r：畫在木棒「上方」且刻意畫暗，強調它「不是」力臂
      if (!t1.focus) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(PIV1.x, PIV1.y - 44); ctx.lineTo(g.A.x, PIV1.y - 44); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(PIV1.x, PIV1.y - 10); ctx.lineTo(PIV1.x, PIV1.y - 50); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(g.A.x, PIV1.y - 10); ctx.lineTo(g.A.x, PIV1.y - 50); ctx.stroke();
        ctx.restore();
        chipLabel(ctx, (PIV1.x + g.A.x) / 2, PIV1.y - 72, tr('支點到施力點（不是力臂）', 'pivot to hand (not the lever arm)'), 'rgba(255,255,255,0.62)');
      }

      // 力臂 d（亮色實線 + 直角記號）
      if (g.d >= 4) {
        ctx.save();
        ctx.strokeStyle = '#ff8040'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(PIV1.x, PIV1.y); ctx.lineTo(g.F.x, g.F.y); ctx.stroke();
        ctx.restore();
        const dx = (g.F.x - PIV1.x) / g.d, dy = (g.F.y - PIV1.y) / g.d;
        rightAngleMark(ctx, g.F.x, g.F.y, -dx, -dy, -g.u.x, -g.u.y, 16, '#ff8040');
        // 標籤沿著力臂的垂直方向外推，避免壓到木棒與其他標籤
        const off = 34, nx = -dy, ny = dx;
        chipLabel(ctx, (PIV1.x + g.F.x) / 2 + nx * off, (PIV1.y + g.F.y) / 2 + ny * off,
          tr('力臂 d', 'lever arm d'), '#ff8040');
      }

      // 施力箭頭
      drawChalkArrow(ctx, g.A.x, g.A.y, g.A.x + g.u.x * 150, g.A.y + g.u.y * 150, '#33cc99', '', 6);
      chipLabel(ctx, g.A.x + g.u.x * 190, g.A.y + g.u.y * 190, tr('施力 F = 10 kgw', 'force F = 10 kgw'), '#33cc99');

      // 支點
      ctx.save();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(PIV1.x, PIV1.y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.font = 'bold 20px "Noto Sans TC"'; ctx.textAlign = 'right'; ctx.fillStyle = '#ffe066';
      ctx.fillText(tr('支點', 'pivot'), PIV1.x - 22, PIV1.y + 7);
      ctx.restore();

      if (!t1.focus) {
        ctx.save();
        ctx.font = 'bold 20px "Noto Sans TC"'; ctx.fillStyle = 'rgba(77,210,255,0.9)'; ctx.textAlign = 'left';
        ctx.fillText(tr('－ － － 施力線（沿施力方向，往兩邊都要無限延長）', '- - - line of action (extended infinitely BOTH ways)'), 24, 414);
        ctx.restore();
      }
      ctx.textAlign = 'left';
    }

    // ── 實戰測驗：三選一找力臂 ──────────────────────────────
    const canvasArm = document.getElementById('canvas-arm');
    const ctxA = canvasArm.getContext('2d');
    const AP = { x: 300, y: 140 };                 // 支點
    const AH = { x: 620, y: 140 };                 // 施力點（右端）
    const A_ANG = 38 * Math.PI / 180;
    const AU = { x: Math.cos(A_ANG), y: -Math.sin(A_ANG) };
    let armPick = null;

    function armFoot() {
      const t = (AP.x - AH.x) * AU.x + (AP.y - AH.y) * AU.y;
      return { x: AH.x + AU.x * t, y: AH.y + AU.y * t };
    }
    function pickArm(c) { armPick = c; syncArm(); drawArm(); }
    function syncArm() {
      const box = document.getElementById('armResult');
      if (!armPick) { box.className = 'result-box'; box.innerHTML = tr('👉 先想一想，再按上面的按鈕作答。', '👉 Think first, then pick an answer above.'); return; }
      if (armPick === 'B') {
        box.className = 'result-box ok';
        box.innerHTML = tr(
          '✅ <b>答對了。</b>力臂是<b>從支點出發、垂直落在施力線上</b>的那一段，圖上有直角記號的就是它。',
          '✅ <b>Correct.</b> The lever arm runs <b>from the pivot, perpendicular onto the line of action</b> - the segment with the right-angle mark.');
      } else if (armPick === 'A') {
        box.className = 'result-box ng';
        box.innerHTML = tr(
          '❌ <b>這是最常見的錯。</b>A 是「支點到手」的距離，只有在施力<b>垂直於木棒</b>時才會剛好等於力臂。本題的施力是斜的，所以 A 比真正的力臂長。<br>正確答案是 <b>B</b>。',
          '❌ <b>The classic mistake.</b> A is the pivot-to-hand distance, which equals the lever arm only when the force is <b>perpendicular to the bar</b>. Here the pull is at an angle, so A is longer than the real lever arm.<br>The answer is <b>B</b>.');
      } else {
        box.className = 'result-box ng';
        box.innerHTML = tr(
          '❌ C 是<b>施力線本身</b>，不是力臂。施力線只是第一步——還要從支點對它作垂直線，那條才是力臂。<br>正確答案是 <b>B</b>。',
          '❌ C is the <b>line of action</b> itself, not the lever arm. The line of action is only step one; the lever arm is the perpendicular dropped onto it from the pivot.<br>The answer is <b>B</b>.');
      }
    }

    function drawArm() {
      const ctx = ctxA, W = canvasArm.width, H = canvasArm.height;
      ctx.clearRect(0, 0, W, H);
      const F = armFoot();

      // 施力線
      ctx.save();
      ctx.strokeStyle = armPick === 'C' ? '#4dd2ff' : 'rgba(77,210,255,0.5)';
      ctx.lineWidth = armPick === 'C' ? 7 : 2.5; ctx.setLineDash(armPick === 'C' ? [] : [10, 8]);
      ctx.beginPath();
      ctx.moveTo(AH.x - AU.x * 300, AH.y - AU.y * 300);
      ctx.lineTo(AH.x + AU.x * 190, AH.y + AU.y * 190);
      ctx.stroke(); ctx.setLineDash([]); ctx.restore();

      // 木棒
      ctx.save();
      ctx.fillStyle = '#8a5a34'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      roundRectPath(ctx, AP.x, AP.y - 9, AH.x - AP.x, 18, 5);
      ctx.fill(); ctx.stroke(); ctx.restore();

      // A：支點到手（畫在木棒上方，不與力臂搶位置）
      ctx.save();
      ctx.strokeStyle = armPick === 'A' ? '#ffe066' : 'rgba(255,224,102,0.5)';
      ctx.lineWidth = armPick === 'A' ? 8 : 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(AP.x, AP.y - 44); ctx.lineTo(AH.x, AP.y - 44); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,224,102,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(AP.x, AP.y - 12); ctx.lineTo(AP.x, AP.y - 50); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(AH.x, AP.y - 12); ctx.lineTo(AH.x, AP.y - 50); ctx.stroke();
      ctx.restore();
      chipLabel(ctx, (AP.x + AH.x) / 2, AP.y - 72, 'A', '#ffe066');

      // B：力臂（正解）
      ctx.save();
      ctx.strokeStyle = armPick === 'B' ? '#ff8040' : 'rgba(255,128,64,0.55)';
      ctx.lineWidth = armPick === 'B' ? 8 : 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(AP.x, AP.y); ctx.lineTo(F.x, F.y); ctx.stroke(); ctx.restore();
      const dd = Math.hypot(F.x - AP.x, F.y - AP.y);
      rightAngleMark(ctx, F.x, F.y, -(F.x - AP.x) / dd, -(F.y - AP.y) / dd, -AU.x, -AU.y, 15, '#ff8040');
      const bc = offsetChip(AP.x, AP.y, F.x, F.y, AH.x, AH.y, 40);
      chipLabel(ctx, bc.x, bc.y, 'B', '#ff8040');
      chipLabel(ctx, AH.x + AU.x * 118 + 40, AH.y + AU.y * 118, 'C', '#4dd2ff');

      // 施力箭頭與支點
      drawChalkArrow(ctx, AH.x, AH.y, AH.x + AU.x * 118, AH.y + AU.y * 118, '#33cc99', '', 6);
      ctx.save();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(AP.x, AP.y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.font = 'bold 20px "Noto Sans TC"'; ctx.textAlign = 'right'; ctx.fillStyle = '#ffe066';
      ctx.fillText(tr('支點', 'pivot'), AP.x - 22, AP.y + 7);
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // ============================================================
    // TAB 2：力矩的方向
    //   螢幕上「右端往上」＝ 逆時針；「右端往下」＝ 順時針。
    //   ctx.rotate 正值在螢幕上是順時針，所以順時針用正的 rot。
    // ============================================================
    const canvas2 = document.getElementById('canvas-tab2');
    const ctx2 = canvas2.getContext('2d');
    const PIV2 = { x: 500, y: 230 }, BAR2 = 300;
    const T2CASES = {
      LD: { at: -200, dir: 1, cw: false, zh: '左側向下壓', en: 'push down on the left' },
      RD: { at: 200, dir: 1, cw: true, zh: '右側向下壓', en: 'push down on the right' },
      LU: { at: -200, dir: -1, cw: true, zh: '左側向上抬', en: 'lift the left side' },
      RU: { at: 200, dir: -1, cw: false, zh: '右側向上抬', en: 'lift the right side' },
      P: { at: 0, dir: 1, cw: null, zh: '直接壓在支點上', en: 'push right on the pivot' }
    };
    let t2 = { mode: null, rot: 0, target: 0, wob: 0 };

    function applyTorque(m) {
      t2.mode = m;
      if (!m) { t2.target = 0; t2.wob = 0; }
      else if (m === 'P') { t2.target = 0; t2.wob = 1; }
      else { t2.target = (T2CASES[m].cw ? 1 : -1) * 0.30; t2.wob = 0; }
      sync2();
    }
    function sync2() {
      const el = document.getElementById('t2dir'), msg = document.getElementById('t2msg');
      const c = t2.mode ? T2CASES[t2.mode] : null;
      if (!c) {
        el.textContent = tr('尚未施力', 'no force yet'); el.style.color = '#d1ded9';
        msg.className = 'result-box';
        msg.innerHTML = tr('👉 按上面任一個按鈕，在木棒上施力，觀察它往哪個方向轉。', '👉 Press any button above to apply a force and watch which way it turns.');
        return;
      }
      if (c.cw === null) {
        el.textContent = tr('不會轉', 'no rotation'); el.style.color = '#ff66b2';
        msg.className = 'result-box ng';
        msg.innerHTML = tr(
          '力直接施在<b>支點</b>上，施力線通過支點，<b>力臂 d = 0</b>，所以力矩 <b>τ = F × 0 = 0</b>。<br>木棒只會被往下壓，完全不會轉——這是「有施力但沒有轉動效果」的標準例子。',
          'The force acts right at the <b>pivot</b>, so its line of action passes through it: <b>d = 0</b> and <b>τ = F × 0 = 0</b>.<br>The bar is simply pressed down and never turns - the textbook case of a force with no turning effect.');
        return;
      }
      el.textContent = c.cw ? tr('順時針', 'clockwise') : tr('逆時針', 'anticlockwise');
      el.style.color = c.cw ? '#ff8040' : '#4dd2ff';
      const side = c.at < 0 ? tr('左', 'left') : tr('右', 'right');
      const dirw = c.dir > 0 ? tr('向下', 'downward') : tr('向上', 'upward');
      msg.className = 'result-box';
      msg.innerHTML = tr(
        `在支點的<b>${side}側</b>施加一個<b>${dirw}</b>的力 ➔ 木棒<b style="color:${c.cw ? '#ff8040' : '#4dd2ff'}">${c.cw ? '順時針' : '逆時針'}</b>轉。<br>把施力換到<b>另一側</b>，或把方向<b>反過來</b>，轉向都會相反；<b>兩個一起換，轉向不變</b>。`,
        `A <b>${dirw}</b> force on the <b>${side}</b> of the pivot turns the bar <b style="color:${c.cw ? '#ff8040' : '#4dd2ff'}">${c.cw ? 'clockwise' : 'anticlockwise'}</b>.<br>Move it to the <b>other side</b>, or flip the <b>direction</b>, and the spin reverses; do <b>both</b> and it stays the same.`);
    }

    let lastT2 = null;
    function animateTab2(now) {
      now = now || performance.now();
      const dt = lastT2 ? Math.min((now - lastT2) / 1000, 0.05) : 1 / 60;
      lastT2 = now;
      t2.rot += (t2.target - t2.rot) * Math.min(1, dt * 5);
      if (t2.wob > 0) { t2.wob = Math.max(0, t2.wob - dt * 2.2); }

      const ctx = ctx2, W = canvas2.width, H = canvas2.height;
      ctx.clearRect(0, 0, W, H);
      const c = t2.mode ? T2CASES[t2.mode] : null;
      const press = t2.wob > 0 ? Math.sin(t2.wob * 26) * 3 * t2.wob : 0;

      // 支柱
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.moveTo(PIV2.x - 34, PIV2.y + 120); ctx.lineTo(PIV2.x, PIV2.y + 10);
      ctx.lineTo(PIV2.x + 34, PIV2.y + 120); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();

      // 木棒（繞支點旋轉）
      ctx.save();
      ctx.translate(PIV2.x, PIV2.y + press); ctx.rotate(t2.rot);
      ctx.fillStyle = '#8a5a34'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      roundRectPath(ctx, -BAR2, -10, BAR2 * 2, 20, 6);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        if (!i) continue;
        ctx.beginPath(); ctx.moveTo(i * 100, -10); ctx.lineTo(i * 100, 10); ctx.stroke();
      }
      // 施力箭頭跟著木棒一起轉
      if (c) {
        const ay = c.dir > 0 ? -100 : 100;
        drawChalkArrow(ctx, c.at, ay, c.at, c.dir > 0 ? -12 : 12, '#33cc99', '', 7);
      }
      ctx.restore();

      // 旋轉方向弧線
      if (c && c.cw !== null) {
        ctx.save();
        ctx.strokeStyle = c.cw ? '#ff8040' : '#4dd2ff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        const R = 132, a0 = -Math.PI * 0.72, a1 = -Math.PI * 0.28;
        ctx.beginPath(); ctx.arc(PIV2.x, PIV2.y, R, a0, a1); ctx.stroke();
        const tip = c.cw ? a1 : a0, sgn = c.cw ? 1 : -1;
        const tx = PIV2.x + Math.cos(tip) * R, ty = PIV2.y + Math.sin(tip) * R;
        const tang = tip + sgn * Math.PI / 2;
        ctx.fillStyle = c.cw ? '#ff8040' : '#4dd2ff';
        ctx.beginPath();
        ctx.moveTo(tx + Math.cos(tang) * 18, ty + Math.sin(tang) * 18);
        ctx.lineTo(tx + Math.cos(tang + 2.5) * 15, ty + Math.sin(tang + 2.5) * 15);
        ctx.lineTo(tx + Math.cos(tang - 2.5) * 15, ty + Math.sin(tang - 2.5) * 15);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        chipLabel(ctx, PIV2.x, PIV2.y - 176, c.cw ? tr('順時針', 'clockwise') : tr('逆時針', 'anticlockwise'), c.cw ? '#ff8040' : '#4dd2ff');
      }

      // 支點
      ctx.save();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(PIV2.x, PIV2.y + press, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
      chipLabel(ctx, PIV2.x, PIV2.y + 150, tr('支點', 'pivot'), '#ffe066');

      if (c && c.cw === null) {
        ctx.save();
        ctx.font = 'bold 21px "Noto Sans TC"'; ctx.fillStyle = '#ff66b2';
        fillWrapCenter(ctx, tr('力臂 d = 0 ➔ 力矩 = 0 ➔ 壓得再用力也不會轉', 'lever arm d = 0 → torque = 0 → no turning, however hard you press'), 500, 372, 820, 26);
        ctx.restore();
      }
      ctx.textAlign = 'left';

      if (labOn('spin')) rafT2 = requestAnimationFrame(animateTab2);
    }

    // ============================================================
    // TAB 3：圓球上階梯
    //   幾何：R = 110、階高 44，(88, 66, 110) 剛好是整數直角三角形。
    //   任一施力點 A 的最佳方向是「垂直於 支點→A」，此時力臂 = |A − 支點|，
    //   所以力臂的最大值就是通過支點的直徑 2R。
    // ============================================================
    const canvas3 = document.getElementById('canvas-tab3');
    const ctx3 = canvas3.getContext('2d');
    const GY = 400, STEP_X = 520, STEP_H = 44;
    const PIVB = { x: STEP_X, y: GY - STEP_H };
    const BALL = { x: 432, y: GY - 110, r: 110 };
    const OPP = { x: 2 * BALL.x - PIVB.x, y: 2 * BALL.y - PIVB.y };   // 支點的正對面
    const TAU_NEED = 20 * 88;                                          // 20 kgw × 水平 88 px
    let t3 = { mode: 3, ang: null, drag: false };

    function t3State() {
      // 回傳施力點 A、施力方向 u、力臂 d
      if (t3.mode === 1) {
        const u = { x: (PIVB.x - OPP.x), y: (PIVB.y - OPP.y) };
        const L = Math.hypot(u.x, u.y);
        return { A: OPP, u: { x: u.x / L, y: u.y / L }, d: 0, label: 'F₁' };
      }
      if (t3.mode === 2) {
        const A = { x: BALL.x - BALL.r, y: BALL.y };
        return { A, u: { x: 1, y: 0 }, d: Math.abs(PIVB.y - A.y), label: 'F₂' };
      }
      if (t3.mode === 4) {
        const A = { x: BALL.x, y: BALL.y - BALL.r };
        return { A, u: { x: 1, y: 0 }, d: Math.abs(PIVB.y - A.y), label: 'F₄' };
      }
      // mode 3 或自由拖曳：施力點在球面上，方向自動取最佳（垂直於 支點→A）
      const a = (t3.ang === null) ? Math.atan2(OPP.y - BALL.y, OPP.x - BALL.x) : t3.ang;
      const A = { x: BALL.x + Math.cos(a) * BALL.r, y: BALL.y + Math.sin(a) * BALL.r };
      const rx = A.x - PIVB.x, ry = A.y - PIVB.y;
      const d = Math.hypot(rx, ry);
      // 順時針（球往右翻上階梯）需要 r × F > 0：取 u = (−ry, rx)/d 或其反向
      let u = { x: -ry / (d || 1), y: rx / (d || 1) };
      if (rx * u.y - ry * u.x < 0) u = { x: -u.x, y: -u.y };
      return { A, u, d, label: t3.ang === null ? 'F₃' : tr('自由施力', 'your push') };
    }

    function pickPush(m) { t3.mode = m; t3.ang = null; sync3(); drawTab3(); }

    (function initDrag3() {
      const onMove = e => {
        if (!t3.drag) return;
        const p = canvasPos(canvas3, e);
        t3.mode = 0;
        t3.ang = Math.atan2(p.y - BALL.y, p.x - BALL.x);
        sync3(); drawTab3(); e.preventDefault();
      };
      canvas3.addEventListener('pointerdown', e => {
        const p = canvasPos(canvas3, e);
        if (Math.hypot(p.x - BALL.x, p.y - BALL.y) > BALL.r + 60) return;
        t3.drag = true; canvas3.setPointerCapture?.(e.pointerId); onMove(e);
      });
      canvas3.addEventListener('pointermove', onMove);
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev =>
        canvas3.addEventListener(ev, () => { t3.drag = false; }));
    })();

    function sync3() {
      const s = t3State();
      const dR = s.d / BALL.r;                       // 以 R 為單位
      document.getElementById('t3d').textContent = dR.toFixed(2) + ' R';
      document.getElementById('t3max').textContent = '2.00 R';
      const fEl = document.getElementById('t3f');
      if (s.d < 1) { fEl.textContent = tr('推不動', 'never'); fEl.style.color = '#ff66b2'; }
      else { fEl.textContent = (TAU_NEED / s.d).toFixed(1) + ' kgw'; fEl.style.color = s.d > BALL.r * 1.97 ? '#33cc99' : '#ffe066'; }

      const msg = document.getElementById('t3msg');
      if (s.d < 1) {
        msg.className = 'result-box ng';
        msg.innerHTML = tr(
          '💥 <b>施力線正好通過支點</b>，力臂 <b>d = 0</b>，力矩也是 <b>0</b>。<br>不管用多大的力朝著尖角推，球都<b>絕對跨不過去</b>。這一題最愛考這個陷阱。',
          '💥 <b>The line of action passes through the pivot</b>: <b>d = 0</b>, so the torque is <b>0</b>.<br>However hard you shove at the corner, the ball will <b>never</b> get over. This is the trap the exam loves.');
      } else if (s.d > BALL.r * 1.97) {
        msg.className = 'result-box ok';
        msg.innerHTML = tr(
          `✅ <b>這就是最省力的推法。</b>施力點在支點的<b>正對面</b>，方向<b>垂直於通過支點的直徑</b>，力臂達到最大值 <b>2R</b>。<br>需要的施力只剩 <b>${(TAU_NEED / s.d).toFixed(1)} kgw</b>——比水平推球心省了將近七成。`,
          `✅ <b>This is the cheapest push.</b> Applied at the point <b>opposite the corner</b>, <b>perpendicular to the diameter through the pivot</b>, the lever arm reaches its maximum of <b>2R</b>.<br>The force needed drops to <b>${(TAU_NEED / s.d).toFixed(1)} kgw</b> - about 70% less than pushing horizontally at the centre.`);
      } else {
        msg.className = 'result-box';
        msg.innerHTML = tr(
          `目前力臂 <b>${dR.toFixed(2)} R</b>，還沒到上限 <b>2R</b>，所以需要 <b>${(TAU_NEED / s.d).toFixed(1)} kgw</b> 才推得動。<br>💡 試著把施力點拖到<b>離支點最遠</b>的那一點——那裡的力臂最長。`,
          `The lever arm is <b>${dR.toFixed(2)} R</b>, short of the <b>2R</b> limit, so you need <b>${(TAU_NEED / s.d).toFixed(1)} kgw</b>.<br>💡 Drag the push point to the spot <b>farthest from the pivot</b> - that is where the lever arm is longest.`);
      }
    }

    function drawTab3() {
      const ctx = ctx3, W = canvas3.width, H = canvas3.height;
      ctx.clearRect(0, 0, W, H);
      const s = t3State();

      // 地面與階梯
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(40, GY); ctx.lineTo(STEP_X, GY); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(STEP_X, GY - STEP_H, 420, STEP_H + 4);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(STEP_X, GY); ctx.lineTo(STEP_X, GY - STEP_H); ctx.lineTo(960, GY - STEP_H);
      ctx.stroke();
      ctx.restore();

      // 球
      ctx.save();
      const gg = ctx.createRadialGradient(BALL.x - 34, BALL.y - 38, 14, BALL.x, BALL.y, BALL.r);
      gg.addColorStop(0, '#9fd8ee'); gg.addColorStop(0.65, '#3f7f9c'); gg.addColorStop(1, '#1c3f52');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(BALL.x, BALL.y, BALL.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();

      // 施力線（虛線，無限延長）
      ctx.save();
      ctx.strokeStyle = 'rgba(77,210,255,0.72)'; ctx.lineWidth = 2.5; ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(s.A.x - s.u.x * 900, s.A.y - s.u.y * 900);
      ctx.lineTo(s.A.x + s.u.x * 900, s.A.y + s.u.y * 900);
      ctx.stroke(); ctx.setLineDash([]); ctx.restore();

      // 力臂：支點 ➔ 施力線的垂足
      if (s.d >= 1) {
        const t = (PIVB.x - s.A.x) * s.u.x + (PIVB.y - s.A.y) * s.u.y;
        const Fp = { x: s.A.x + s.u.x * t, y: s.A.y + s.u.y * t };
        ctx.save();
        ctx.strokeStyle = '#ff8040'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(PIVB.x, PIVB.y); ctx.lineTo(Fp.x, Fp.y); ctx.stroke();
        ctx.restore();
        const dl = Math.hypot(Fp.x - PIVB.x, Fp.y - PIVB.y) || 1;
        rightAngleMark(ctx, Fp.x, Fp.y, -(Fp.x - PIVB.x) / dl, -(Fp.y - PIVB.y) / dl, -s.u.x, -s.u.y, 15, '#ff8040');
        const dc = offsetChip(PIVB.x, PIVB.y, Fp.x, Fp.y, BALL.x, BALL.y, 40);
        chipLabel(ctx, dc.x, dc.y, tr('力臂 d', 'lever arm d'), '#ff8040');
      }

      // 通過支點的直徑＝力臂的上限。畫在力臂「之上」，
      // 這樣當 d 達到 2R 時，橘色力臂會剛好落在黃色虛線上，一眼看出頂到天花板了。
      ctx.save();
      ctx.strokeStyle = 'rgba(255,224,102,0.8)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(PIVB.x, PIVB.y); ctx.lineTo(OPP.x, OPP.y); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();

      // 施力箭頭
      drawChalkArrow(ctx, s.A.x, s.A.y, s.A.x + s.u.x * 130, s.A.y + s.u.y * 130, '#33cc99', '', 7);
      const fc = offsetChip(s.A.x, s.A.y, s.A.x + s.u.x * 130, s.A.y + s.u.y * 130, BALL.x, BALL.y, 46);
      chipLabel(ctx, fc.x, fc.y, s.label, '#33cc99');

      // 支點
      ctx.save();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(PIVB.x, PIVB.y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
      chipLabel(ctx, PIVB.x + 158, PIVB.y + 46, tr('支點（階梯尖角）', 'pivot (step corner)'), '#ffe066');

      // 底部提示
      ctx.save();
      ctx.font = 'bold 20px "Noto Sans TC"';
      ctx.fillStyle = 'rgba(255,224,102,0.85)';
      fillWrapCenter(ctx, tr('－ － － 黃色虛線＝通過支點的直徑，長度 2R，這是力臂的上限',
        '- - - the yellow dashed diameter through the pivot has length 2R: the ceiling for the lever arm'), 500, 442, 900, 24);
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // ============================================================
    // TAB 4：蹺蹺板實驗室
    //   槽位 ±1..±4，每格 90 px；砝碼 5/10/15/20 kgw。
    //   力矩以「kgw × 格」計算，左右相等即平衡。
    // ============================================================
    const canvas4 = document.getElementById('canvas-tab4');
    const ctx4 = canvas4.getContext('2d');
    const FUL = { x: 500, y: 300 }, UNIT = 90, HALF = 400;
    const WSTEP = [0, 5, 10, 15, 20];
    let t4 = {
      slots: {},            // { 槽位: kgw }
      fixed: null,          // 挑戰題預先放好的砝碼 { slot, kg }
      myst: null,           // 神秘物體 { slot, kg }
      supported: true, supAlpha: 1,
      tilt: 0, target: 0,
      scale: 'mark',
      mode: 'free',
      taskNo: 0
    };

    const TASKS = [
      { slot: -3, kg: 10 }, { slot: 2, kg: 15 }, { slot: -1, kg: 20 },
      { slot: 4, kg: 5 }, { slot: -2, kg: 10 }
    ];
    const MYSTS = [
      { slot: -1, kg: 30 }, { slot: 3, kg: 10 }, { slot: -1, kg: 40 }, { slot: 4, kg: 5 }
    ];

    function setScale(s) {
      t4.scale = s;
      ['none', 'mark', 'ruler'].forEach(k => document.getElementById('sc-' + k).classList.toggle('active', k === s));
    }
    function setMode(m) {
      t4.mode = m;
      ['free', 'task', 'myst'].forEach(k => document.getElementById('mode-' + (k === 'myst' ? 'myst' : k)).classList.toggle('active', k === m));
      document.getElementById('taskbar').style.display = m === 'task' ? 'flex' : 'none';
      document.getElementById('mystbar').style.display = m === 'myst' ? 'flex' : 'none';
      t4.slots = {}; t4.fixed = null; t4.myst = null;
      t4.supported = true; t4.tilt = 0; t4.target = 0;
      if (m === 'task') { t4.taskNo = 0; loadTask(); }
      if (m === 'myst') newMystery();
      sync4();
    }
    function loadTask() {
      const t = TASKS[t4.taskNo % TASKS.length];
      t4.fixed = { slot: t.slot, kg: t.kg };
      t4.slots = {}; t4.supported = true; t4.tilt = 0; t4.target = 0;
      sync4();
    }
    function nextTask() { t4.taskNo++; loadTask(); }
    function newMystery() {
      const m = MYSTS[Math.floor(Math.random() * MYSTS.length)];
      t4.myst = { slot: m.slot, kg: m.kg };
      t4.slots = {}; t4.supported = true; t4.tilt = 0; t4.target = 0;
      const inp = document.getElementById('mystInput'); if (inp) inp.value = '';
      sync4();
    }
    function clearPlank() { t4.slots = {}; t4.supported = true; t4.tilt = 0; t4.target = 0; sync4(); }

    function torques() {
      let L = 0, R = 0;
      const add = (slot, kg) => { if (slot < 0) L += kg * (-slot); else R += kg * slot; };
      Object.entries(t4.slots).forEach(([s, kg]) => add(+s, kg));
      if (t4.fixed) add(t4.fixed.slot, t4.fixed.kg);
      if (t4.myst) add(t4.myst.slot, t4.myst.kg);
      return { L, R };
    }

    function toggleSupports() {
      t4.supported = !t4.supported;
      const b = document.getElementById('btn-release');
      b.innerHTML = t4.supported
        ? tr('🔓 放開支撐架', '🔓 Release the supports')
        : tr('🔒 裝回支撐架', '🔒 Put the supports back');
      b.setAttribute('data-zh', t4.supported ? '🔓 放開支撐架' : '🔒 裝回支撐架');
      b.setAttribute('data-en', t4.supported ? '🔓 Release the supports' : '🔒 Put the supports back');
      if (t4.supported) t4.target = 0;
      else {
        const { L, R } = torques();
        t4.target = Math.abs(L - R) < 0.001 ? 0 : (R > L ? 0.22 : -0.22);
      }
      sync4();
    }

    function sync4() {
      const { L, R } = torques();
      document.getElementById('t4l').textContent = L.toFixed(0);
      document.getElementById('t4r').textContent = R.toFixed(0);
      const st = document.getElementById('t4s'), msg = document.getElementById('t4msg');
      const bal = Math.abs(L - R) < 0.001;
      if (t4.supported) {
        st.textContent = tr('支撐架頂著', 'held by supports'); st.style.color = '#d1ded9';
      } else if (bal) {
        st.textContent = tr('平衡 ✔', 'balanced ✔'); st.style.color = '#33cc99';
      } else {
        st.textContent = (R > L ? tr('右邊沉下去', 'tips right') : tr('左邊沉下去', 'tips left')); st.style.color = '#ff66b2';
      }

      if (t4.mode === 'task') {
        msg.className = 'result-box';
        msg.innerHTML = tr(
          `<b>挑戰 ${(t4.taskNo % TASKS.length) + 1} / ${TASKS.length}：</b>畫面上已經放好一個砝碼。請在<b>另一側</b>放上砝碼，讓木板放開支撐架之後保持水平，然後按「檢查」。`,
          `<b>Challenge ${(t4.taskNo % TASKS.length) + 1} of ${TASKS.length}:</b> one weight is already placed. Put weights on the <b>other side</b> so the plank stays level once the supports are released, then press Check.`);
      } else if (t4.mode === 'myst') {
        msg.className = 'result-box';
        msg.innerHTML = tr(
          '❓ 灰色的<b>神秘物體</b>質量未知。請用已知的砝碼把木板調到平衡，再用 <b>力矩相等</b> 反推它有多重。',
          '❓ The grey <b>mystery block</b> has an unknown mass. Balance the plank with the known weights, then work back from <b>equal torques</b> to find it.');
      } else if (!t4.supported) {
        msg.className = bal ? 'result-box ok' : 'result-box ng';
        msg.innerHTML = bal
          ? tr(`✅ <b>平衡了。</b>逆時針力矩 <b>${L}</b> ＝ 順時針力矩 <b>${R}</b>，合力矩為零，所以木板停在水平。`,
               `✅ <b>Balanced.</b> Anticlockwise <b>${L}</b> equals clockwise <b>${R}</b>: the net torque is zero, so the plank stays level.`)
          : tr(`❌ 兩邊力矩不相等（<b>${L}</b> ⇄ <b>${R}</b>），合力矩不為零，木板往<b>${R > L ? '右' : '左'}</b>倒。<br>💡 想讓它平衡，可以<b>加重量</b>，也可以<b>把砝碼往外移</b>——力臂變長，效果一樣。`,
               `❌ The torques differ (<b>${L}</b> vs <b>${R}</b>), so the net torque is not zero and it tips <b>${R > L ? 'right' : 'left'}</b>.<br>💡 To balance it you can <b>add mass</b> or <b>slide a weight outward</b> - a longer lever arm does the same job.`);
      } else {
        msg.className = 'result-box';
        msg.innerHTML = tr(
          '👉 點木板上的格子放砝碼（再點會換重量，點到最後會拿走）。擺好之後，<b>先猜猜看會不會平衡</b>，再按「放開支撐架」。',
          '👉 Tap a slot on the plank to drop a weight (tap again to change it, once more to remove). When you are set, <b>predict what will happen</b>, then release the supports.');
      }
    }

    function checkTask() {
      const { L, R } = torques();
      const msg = document.getElementById('t4msg');
      const placed = Object.values(t4.slots).some(v => v > 0);
      if (!placed) {
        msg.className = 'result-box ng';
        msg.innerHTML = tr('先放上至少一個砝碼再檢查。', 'Place at least one weight first.');
        return;
      }
      if (Math.abs(L - R) < 0.001) {
        msg.className = 'result-box ok';
        msg.innerHTML = tr(
          `✅ <b>答對了。</b>兩邊力矩都是 <b>${L}</b>（kgw × 格），合力矩為零。<br>按「放開支撐架」親眼確認，再按「下一題」。`,
          `✅ <b>Correct.</b> Both sides give <b>${L}</b> (kgw × slots), so the net torque is zero.<br>Release the supports to see it, then move on.`);
        if (t4.supported) toggleSupports();
      } else {
        msg.className = 'result-box ng';
        msg.innerHTML = tr(
          `❌ 還沒平衡：左 <b>${L}</b>、右 <b>${R}</b>。<br>💡 力矩 ＝ <b>重量 × 距支點的格數</b>。差多少，就從這兩個數字去湊。`,
          `❌ Not balanced yet: left <b>${L}</b>, right <b>${R}</b>.<br>💡 Torque = <b>weight × slots from the pivot</b>. Close the gap using those two numbers.`);
      }
    }

    function checkMystery() {
      const inp = document.getElementById('mystInput');
      const guess = parseFloat(inp.value);
      const msg = document.getElementById('t4msg');
      const { L, R } = torques();
      if (!isFinite(guess)) {
        msg.className = 'result-box ng';
        msg.innerHTML = tr('請先填入你算出的質量。', 'Type the mass you worked out first.');
        return;
      }
      if (Math.abs(L - R) > 0.001) {
        msg.className = 'result-box ng';
        msg.innerHTML = tr(
          `⚠️ 木板還沒平衡（左 <b>${L}</b>、右 <b>${R}</b>）。<b>先把它調到平衡</b>，力矩相等的式子才成立，反推出來的質量才會對。`,
          `⚠️ The plank is not balanced yet (left <b>${L}</b>, right <b>${R}</b>). <b>Balance it first</b> - the equal-torque equation only holds then.`);
        return;
      }
      const m = t4.myst;
      const known = Math.abs(m.slot) * m.kg;
      if (Math.abs(guess - m.kg) < 0.51) {
        msg.className = 'result-box ok';
        msg.innerHTML = tr(
          `✅ <b>正確，神秘物體是 ${m.kg} kgw。</b><br>它在第 <b>${Math.abs(m.slot)}</b> 格，力矩 ＝ ${m.kg} × ${Math.abs(m.slot)} ＝ <b>${known}</b>，剛好等於你在另一側湊出來的力矩。<br>💬 這就是天平量質量的原理：<b>用已知的力矩去反推未知的重量</b>。`,
          `✅ <b>Correct - the mystery block is ${m.kg} kgw.</b><br>It sits at slot <b>${Math.abs(m.slot)}</b>, giving ${m.kg} × ${Math.abs(m.slot)} = <b>${known}</b>, matching the torque you built on the other side.<br>💬 That is exactly how a balance weighs things: <b>work back from a known torque</b>.`);
      } else {
        msg.className = 'result-box ng';
        msg.innerHTML = tr(
          `❌ 再算一次。木板已經平衡，所以：<b>神秘物體的重量 × ${Math.abs(m.slot)} 格 ＝ 另一側的力矩 ${m.slot < 0 ? R : L}</b>。<br>把這個式子解開就是答案。`,
          `❌ Try again. The plank is balanced, so <b>mystery weight × ${Math.abs(m.slot)} slots = ${m.slot < 0 ? R : L}</b>, the torque on the other side. Solve that.`);
      }
    }

    // 點擊槽位：0 ➔ 5 ➔ 10 ➔ 15 ➔ 20 ➔ 0
    canvas4.addEventListener('pointerdown', e => {
      if (!t4.supported) return;
      const p = canvasPos(canvas4, e);
      if (Math.abs(p.y - (FUL.y - 46)) > 78) return;
      for (let s = -4; s <= 4; s++) {
        if (!s) continue;
        if (t4.fixed && t4.fixed.slot === s) continue;
        if (t4.myst && t4.myst.slot === s) continue;
        const sx = FUL.x + s * UNIT;
        if (Math.abs(p.x - sx) < UNIT / 2 - 4) {
          const cur = t4.slots[s] || 0;
          const nxt = WSTEP[(WSTEP.indexOf(cur) + 1) % WSTEP.length];
          if (nxt === 0) delete t4.slots[s]; else t4.slots[s] = nxt;
          sync4();
          return;
        }
      }
    });

    function drawBrick(ctx, x, yBase, kg, grey) {
      const w = 58, h = 16 + kg * 1.6;
      ctx.save();
      ctx.fillStyle = grey ? '#7d8b94' : '#c0563c';
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
      roundRectPath(ctx, x - w / 2, yBase - h, w, h, 4);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px "JetBrains Mono"'; ctx.textAlign = 'center';
      ctx.fillText(grey ? '?' : String(kg), x, yBase - h / 2 + 6);
      ctx.restore();
    }

    let lastT4 = null;
    function animateTab4(now) {
      now = now || performance.now();
      const dt = lastT4 ? Math.min((now - lastT4) / 1000, 0.05) : 1 / 60;
      lastT4 = now;
      t4.tilt += (t4.target - t4.tilt) * Math.min(1, dt * 4.5);

      const ctx = ctx4, W = canvas4.width, H = canvas4.height;
      ctx.clearRect(0, 0, W, H);

      // 地面
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(40, 400); ctx.lineTo(960, 400); ctx.stroke();
      ctx.restore();

      // 支撐架（放開後淡出；平衡時也一樣要消失，否則看不出「已經放開」）
      t4.supAlpha += ((t4.supported ? 1 : 0) - t4.supAlpha) * Math.min(1, dt * 6);
      if (t4.supAlpha > 0.02) {
        ctx.save(); ctx.globalAlpha = t4.supAlpha;
        [-300, 300].forEach(dx => {
          ctx.fillStyle = 'rgba(180,190,200,0.55)'; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.5;
          roundRectPath(ctx, FUL.x + dx - 17, FUL.y - 4, 34, 404 - FUL.y + 4, 4);
          ctx.fill(); ctx.stroke();
        });
        ctx.restore();
      }

      // 三角支點
      ctx.save();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.moveTo(FUL.x - 34, 400); ctx.lineTo(FUL.x, FUL.y + 4); ctx.lineTo(FUL.x + 34, 400);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();

      // 木板（含砝碼與刻度）
      ctx.save();
      ctx.translate(FUL.x, FUL.y); ctx.rotate(t4.tilt);
      ctx.fillStyle = '#8a5a34'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      roundRectPath(ctx, -HALF, -9, HALF * 2, 18, 5);
      ctx.fill(); ctx.stroke();

      if (t4.scale !== 'none') {
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
        for (let s = -4; s <= 4; s++) {
          if (!s) continue;
          const x = s * UNIT;
          ctx.beginPath(); ctx.moveTo(x, -9); ctx.lineTo(x, 9); ctx.stroke();
        }
        if (t4.scale === 'ruler') {
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.font = 'bold 20px "JetBrains Mono"'; ctx.textAlign = 'center';
          for (let s = -4; s <= 4; s++) {
            if (!s) continue;
            ctx.fillText(String(Math.abs(s)), s * UNIT, 32);
          }
        }
      }

      // 砝碼
      Object.entries(t4.slots).forEach(([s, kg]) => drawBrick(ctx, +s * UNIT, -9, kg, false));
      if (t4.fixed) drawBrick(ctx, t4.fixed.slot * UNIT, -9, t4.fixed.kg, false);
      if (t4.myst) drawBrick(ctx, t4.myst.slot * UNIT, -9, t4.myst.kg, true);
      ctx.restore();

      // 水平參考線
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(80, FUL.y); ctx.lineTo(920, FUL.y); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();

      if (labOn('solve')) rafT4 = requestAnimationFrame(animateTab4);
    }

    // ============================================================
    // TAB 5：段考挑戰
    // ============================================================
    const quizData = {
      1: {
        ans: 'B',
        zh: '力臂 ＝ <b>支點到施力點的距離 × sin(夾角)</b> ＝ 2 × sin30° ＝ <b>1 公尺</b>。<br>手雖然在 2 公尺處，但施力是斜的，施力線離支點只有 1 公尺。<br>只有在施力<b>垂直於木棒（90°）</b>時，力臂才會等於 2 公尺。',
        en: 'Lever arm = <b>distance to the hand × sin(angle)</b> = 2 × sin30° = <b>1 m</b>.<br>The hand is 2 m out, but the pull is at an angle, so the line of action passes just 1 m from the pivot.<br>Only a force <b>perpendicular to the bar (90°)</b> would give a 2 m lever arm.'
      },
      2: {
        ans: 'A',
        zh: '推在門軸附近，<b>力臂本來就很短</b>；如果方向又正對著門軸，<b>施力線通過支點，力臂 d = 0</b>，力矩 τ = F × 0 = 0。<br>這時候力再大也沒有轉動效果。<br>💬 門把裝在離門軸最遠的地方，正是為了把力臂拉到最長。',
        en: 'Close to the hinge the <b>lever arm is already tiny</b>; aim straight at the hinge and the <b>line of action passes through the pivot, so d = 0</b> and τ = F × 0 = 0.<br>No force, however large, produces any turning.<br>💬 Handles sit at the far edge of the door precisely to make the lever arm as long as possible.'
      },
      3: {
        ans: 'D',
        zh: '轉動平衡：順時針力矩 ＝ 逆時針力矩<br><b>60 × 2 ＝ F × 5</b><br>120 ＝ 5F　➔　<b>F ＝ 24 kgw</b><br>💬 妹妹只有媽媽的 40%，卻壓得住——因為她坐得遠，<b>力臂長了 2.5 倍</b>。',
        en: 'Rotational balance: clockwise = anticlockwise<br><b>60 × 2 = F × 5</b><br>120 = 5F　➔　<b>F = 24 kgw</b><br>💬 She is only 40% of Mum&rsquo;s weight yet holds her up, because she sits further out - her <b>lever arm is 2.5× longer</b>.'
      },
      4: {
        ans: 'B',
        zh: '靜力平衡要<b>同時</b>滿足兩個條件：<br>① <b>合力 ＝ 0</b>（不會被推走）　② <b>合力矩 ＝ 0</b>（不會轉起來）<br>只有合力為零，物體仍可能<b>原地打轉</b>；只有合力矩為零，物體仍可能<b>整個被推走</b>。缺一不可。',
        en: 'Static equilibrium needs <b>both</b> conditions at once:<br>① <b>net force = 0</b> (it is not pushed anywhere)　② <b>net torque = 0</b> (it does not spin)<br>Zero net force alone still allows <b>spinning on the spot</b>; zero net torque alone still allows the whole object to be <b>shoved sideways</b>.'
      },
      5: {
        ans: 'C',
        zh: '支點是<b>階梯的尖角</b>。施力點必須在球面上，所以力臂最長不會超過<b>支點到球面最遠一點</b>的距離——也就是通過支點的<b>直徑 2R</b>。<br>因此把力施在<b>尖角的正對面</b>、方向<b>垂直於那條直徑</b>時，力臂 ＝ 2R 最長，需要的力最小。<br>⚠️ (A) 朝著尖角推，施力線通過支點，<b>力臂 = 0，永遠推不上去</b>。',
        en: 'The pivot is the <b>corner of the step</b>. The push lands on the ball&rsquo;s surface, so the lever arm can never beat the distance from the pivot to the <b>farthest point of the ball</b> - the <b>diameter 2R</b> through the pivot.<br>Pushing at the point <b>opposite the corner</b>, <b>perpendicular to that diameter</b>, gives the maximum arm 2R and the smallest force.<br>⚠️ (A) aims through the pivot: <b>d = 0, and the ball never goes over</b>.'
      }
    };


    // ============================================================
    // 段考題目的示意圖（每題一張，答完之後再把關鍵那條線畫上去）
    // ============================================================
    function qctx(n) {
      const c = document.getElementById('qc' + n);
      if (!c) return null;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, c.width, c.height);
      return ctx;
    }
    function pivotDot(ctx, x, y, label) {
      ctx.save();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
      if (label) chipLabel(ctx, x, y - 34, label, '#ffe066', 894);
    }
    function bar(ctx, x0, y0, x1, y1, th) {
      ctx.save();
      ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
      ctx.fillStyle = '#8a5a34'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      roundRectPath(ctx, 0, -th / 2, Math.hypot(x1 - x0, y1 - y0), th, 5);
      ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // 帶端點的尺寸標註線
    function dimLine(ctx, x0, y0, x1, y1, text, color) {
      ctx.save();
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      const nx = -(y1 - y0), ny = (x1 - x0), L = Math.hypot(nx, ny) || 1;
      [[x0, y0], [x1, y1]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.moveTo(px + nx / L * 8, py + ny / L * 8);
        ctx.lineTo(px - nx / L * 8, py - ny / L * 8);
        ctx.stroke();
      });
      ctx.restore();
      chipLabel(ctx, (x0 + x1) / 2, (y0 + y1) / 2, text, color, 894);
    }

    // Q1：木棒左端支點，右端斜拉 30°
    const Q1 = { P: { x: 200, y: 110 }, LEN: 320, PXM: 160, TH: 30 * Math.PI / 180 };
    function drawQ1() {
      const ctx = qctx(1); if (!ctx) return;
      const P = Q1.P, A = { x: P.x + Q1.LEN, y: P.y };
      const u = { x: Math.cos(Q1.TH), y: -Math.sin(Q1.TH) };
      bar(ctx, P.x, P.y, A.x, A.y, 18);
      dimLine(ctx, P.x, P.y - 52, A.x, P.y - 52, tr('2 公尺', '2 m'), 'rgba(255,255,255,0.62)');
      // 施力與夾角
      drawChalkArrow(ctx, A.x, A.y, A.x + u.x * 150, A.y + u.y * 150, '#33cc99', '', 6);
      chipLabel(ctx, A.x + u.x * 178, A.y + u.y * 178, tr('施力 F', 'force F'), '#33cc99', 894);
      ctx.save();
      ctx.strokeStyle = '#4dd2ff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(A.x, A.y, 58, -Q1.TH, 0); ctx.stroke();
      ctx.restore();
      chipLabel(ctx, A.x + 96, A.y - 24, '30°', '#4dd2ff', 894);
      pivotDot(ctx, P.x, P.y, tr('支點', 'pivot'));
      // 答完才揭曉力臂
      if (quizPicked[1]) {
        const t = (P.x - A.x) * u.x + (P.y - A.y) * u.y;
        const F = { x: A.x + u.x * t, y: A.y + u.y * t };
        ctx.save();
        ctx.strokeStyle = 'rgba(77,210,255,0.6)'; ctx.lineWidth = 2; ctx.setLineDash([9, 7]);
        ctx.beginPath();
        ctx.moveTo(A.x - u.x * 420, A.y - u.y * 420); ctx.lineTo(A.x + u.x * 220, A.y + u.y * 220);
        ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = '#ff8040'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(F.x, F.y); ctx.stroke();
        ctx.restore();
        const dl = Math.hypot(F.x - P.x, F.y - P.y);
        rightAngleMark(ctx, F.x, F.y, -(F.x - P.x) / dl, -(F.y - P.y) / dl, -u.x, -u.y, 14, '#ff8040');
        const c = offsetChip(P.x, P.y, F.x, F.y, A.x, A.y, 38);
        chipLabel(ctx, c.x, c.y, tr('力臂 d = 2 × sin30° = 1 公尺', 'lever arm = 2 × sin30° = 1 m'), '#ff8040', 894);
      }
      ctx.textAlign = 'left';
    }

    // Q2：門的俯視圖，三種推法
    function drawQ2() {
      const ctx = qctx(2); if (!ctx) return;
      const H = { x: 250, y: 55 }, B = { x: 250, y: 245 };
      ctx.save();
      ctx.fillStyle = 'rgba(138,90,52,0.9)'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      roundRectPath(ctx, H.x - 11, H.y, 22, B.y - H.y, 5);
      ctx.fill(); ctx.stroke(); ctx.restore();
      chipLabel(ctx, H.x + 190, B.y + 34, tr('門（從上往下看）', 'the door, seen from above'), 'rgba(255,255,255,0.6)', 894);

      // A：手就在門軸旁邊，而且方向正對著門軸 ➔ 施力線通過支點
      drawChalkArrow(ctx, H.x, H.y + 62, H.x, H.y + 20, '#ff66b2', '', 6);
      ctx.save();
      ctx.fillStyle = '#ff66b2';
      ctx.beginPath(); ctx.arc(H.x - 2, H.y + 62, 9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      chipLabel(ctx, H.x - 96, H.y + 62, 'A', '#ff66b2', 894);
      // C：門中央，垂直門面
      drawChalkArrow(ctx, H.x + 14, 150, H.x + 150, 150, '#ffe066', '', 6);
      chipLabel(ctx, H.x + 196, 150, 'C', '#ffe066', 894);
      // D：靠近門軸處，垂直門面（力臂很短但不為零）
      drawChalkArrow(ctx, H.x + 14, 100, H.x + 150, 100, '#4dd2ff', '', 6);
      chipLabel(ctx, H.x + 196, 100, 'D', '#4dd2ff', 894);
      // B：門把，垂直門面
      drawChalkArrow(ctx, H.x + 14, 222, H.x + 150, 222, '#33cc99', '', 6);
      chipLabel(ctx, H.x + 196, 222, 'B', '#33cc99', 894);
      ctx.save();
      ctx.fillStyle = '#33cc99';
      ctx.beginPath(); ctx.arc(H.x - 2, 222, 9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      chipLabel(ctx, H.x - 92, 222, tr('門把', 'handle'), '#33cc99', 894);
      pivotDot(ctx, H.x, H.y, tr('門軸（支點）', 'hinge = pivot'));
      ctx.textAlign = 'left';
    }

    // Q3：蹺蹺板
    function drawQ3() {
      const ctx = qctx(3); if (!ctx) return;
      const FX = 400, FY = 130, PXM = 50;
      bar(ctx, FX - 160, FY, FX + 310, FY, 18);
      ctx.save();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.moveTo(FX - 30, FY + 86); ctx.lineTo(FX, FY + 6); ctx.lineTo(FX + 30, FY + 86);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
      const seat = (x, w, txt, col) => {
        ctx.save();
        ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
        roundRectPath(ctx, x - 34, FY - 9 - 44, 68, 44, 6);
        ctx.fill(); ctx.stroke(); ctx.restore();
        chipLabel(ctx, x, FY - 76, txt, col, 894);
      };
      seat(FX - 100, 68, tr('媽媽 60 kgw', 'Mum 60 kgw'), '#ff8040');
      seat(FX + 250, 68, tr('妹妹 ? kgw', 'sister ? kgw'), '#33cc99');
      dimLine(ctx, FX, FY + 118, FX - 100, FY + 118, tr('2 公尺', '2 m'), '#ff8040');
      dimLine(ctx, FX, FY + 118, FX + 250, FY + 118, tr('5 公尺', '5 m'), '#33cc99');
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2; ctx.setLineDash([7, 7]);
      ctx.beginPath(); ctx.moveTo(FX, FY); ctx.lineTo(FX, FY + 128); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
      ctx.textAlign = 'left';
    }

    // Q4：兩個條件缺一不可
    function drawQ4() {
      const ctx = qctx(4); if (!ctx) return;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(450, 24); ctx.lineTo(450, 226); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
      const block = (cx, cy) => {
        ctx.save();
        ctx.fillStyle = 'rgba(138,90,52,0.9)'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        roundRectPath(ctx, cx - 78, cy - 30, 156, 60, 8);
        ctx.fill(); ctx.stroke(); ctx.restore();
      };
      // 左：合力為零，但會轉（力偶）
      block(225, 130);
      drawChalkArrow(ctx, 147, 100, 147 + 110, 100, '#33cc99', '', 6);
      drawChalkArrow(ctx, 303, 160, 303 - 110, 160, '#33cc99', '', 6);
      chipLabel(ctx, 225, 44, tr('合力 ＝ 0，但是它會轉', 'net force = 0, but it spins'), '#ff66b2', 894);
      chipLabel(ctx, 225, 216, tr('➔ 還不算靜止', '➔ not at rest'), '#ff66b2', 894);
      // 右：合力矩為零，但會被推走
      block(675, 130);
      drawChalkArrow(ctx, 597, 100, 597 + 110, 100, '#33cc99', '', 6);
      drawChalkArrow(ctx, 597, 160, 597 + 110, 160, '#33cc99', '', 6);
      chipLabel(ctx, 675, 44, tr('合力矩 ＝ 0，但是它會被推走', 'net torque = 0, but it slides away'), '#ff66b2', 894);
      chipLabel(ctx, 675, 216, tr('➔ 也不算靜止', '➔ also not at rest'), '#ff66b2', 894);
      ctx.textAlign = 'left';
    }

    // Q5：圓球上階梯，四種推法
    const Q5 = { C: { x: 420, y: 150 }, R: 70, SH: 28 };
    function drawQ5() {
      const ctx = qctx(5); if (!ctx) return;
      const C = Q5.C, R = Q5.R, GY = C.y + R, SX = C.x + 56;
      const COR = { x: SX, y: GY - Q5.SH }, OPP = { x: 2 * C.x - SX, y: 2 * C.y - COR.y };
      // 地面與階梯
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(70, GY); ctx.lineTo(SX, GY); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(SX, GY - Q5.SH, 340, Q5.SH + 3);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.moveTo(SX, GY); ctx.lineTo(SX, GY - Q5.SH); ctx.lineTo(SX + 340, GY - Q5.SH); ctx.stroke();
      ctx.restore();
      // 球
      ctx.save();
      const gg = ctx.createRadialGradient(C.x - 22, C.y - 24, 9, C.x, C.y, R);
      gg.addColorStop(0, '#9fd8ee'); gg.addColorStop(0.65, '#3f7f9c'); gg.addColorStop(1, '#1c3f52');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(C.x, C.y, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();

      // C：支點正對面，垂直於直徑（正解）
      const dx = OPP.x - COR.x, dy = OPP.y - COR.y, dL = Math.hypot(dx, dy);
      let uC = { x: -dy / dL, y: dx / dL };
      if (dx * uC.y - dy * uC.x < 0) uC = { x: -uC.x, y: -uC.y };
      drawChalkArrow(ctx, OPP.x, OPP.y, OPP.x + uC.x * 88, OPP.y + uC.y * 88, '#33cc99', '', 6);
      const cc = offsetChip(OPP.x, OPP.y, OPP.x + uC.x * 88, OPP.y + uC.y * 88, C.x, C.y, 42);
      chipLabel(ctx, cc.x, cc.y, 'C', '#33cc99', 894);

      // A：從球頂朝著支點推（施力線通過支點）
      const aT = { x: C.x, y: C.y - R };
      const aL = Math.hypot(COR.x - aT.x, COR.y - aT.y);
      const uA = { x: (COR.x - aT.x) / aL, y: (COR.y - aT.y) / aL };
      drawChalkArrow(ctx, aT.x, aT.y, aT.x + uA.x * 78, aT.y + uA.y * 78, '#ff66b2', '', 6);
      chipLabel(ctx, aT.x + 34, aT.y - 30, 'A', '#ff66b2', 894);

      // B：球心高度水平推
      drawChalkArrow(ctx, C.x - R, C.y, C.x - R + 82, C.y, '#ffe066', '', 6);
      chipLabel(ctx, C.x - R - 44, C.y, 'B', '#ffe066', 894);

      // D：球的左下方，水平向前推
      const dP = { x: C.x - R * 0.937, y: C.y + R * 0.35 };
      drawChalkArrow(ctx, dP.x - 82, dP.y, dP.x, dP.y, '#4dd2ff', '', 6);
      chipLabel(ctx, dP.x - 112, dP.y, 'D', '#4dd2ff', 894);

      pivotDot(ctx, COR.x, COR.y);
      chipLabel(ctx, COR.x + 168, COR.y + 48, tr('支點（階梯尖角）', 'pivot = step corner'), '#ffe066', 894);

      // 答完才畫出「通過支點的直徑 2R」，說明放在最底下不擋圖
      if (quizPicked[5]) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,224,102,0.85)'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]);
        ctx.beginPath(); ctx.moveTo(COR.x, COR.y); ctx.lineTo(OPP.x, OPP.y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = 'bold 20px "Noto Sans TC"'; ctx.fillStyle = '#ffe066';
        fillWrapCenter(ctx, tr('－ － － 通過支點的直徑 ＝ 2R ＝ 力臂的上限，所以 C 最省力',
          '- - - the diameter through the pivot = 2R = the ceiling for the lever arm, so C is cheapest'), 450, 284, 840, 24);
        ctx.restore();
      }
      ctx.textAlign = 'left';
    }

    function drawQuizFigs() { drawQ1(); drawQ2(); drawQ3(); drawQ4(); drawQ5(); }

    let quizPicked = {};
    function checkQuiz(n, pick) { quizPicked[n] = pick; renderQuizResult(n); drawQuizFigs(); }
    function renderQuizResult(n) {
      const pick = quizPicked[n]; if (!pick) return;
      const d = quizData[n], box = document.getElementById(`res-${n}`);
      if (!box || !d) return;
      const ok = pick === d.ans;
      box.className = 'quiz-result ' + (ok ? 'ok' : 'ng');
      const head = ok ? tr('✅ 答對了！', '✅ Correct!')
                      : tr(`❌ 再想一下——正確答案是 (${d.ans})。`, `❌ Not quite - the answer is (${d.ans}).`);
      box.innerHTML = `<b>${head}</b><br>${tr(d.zh, d.en)}`;
    }
    function refreshQuizResults() { Object.keys(quizPicked).forEach(n => renderQuizResult(parseInt(n))); }

    // ============================================================
    // 初始化
    // ============================================================
    
function n5LabDraw() {
  cancelAnimationFrame(rafT2); cancelAnimationFrame(rafT4);
  if (currentSub === 'arm') { drawTab1(); drawArm(); }
  else if (currentSub === 'spin') { lastT2 = null; animateTab2(performance.now()); }
  else if (currentSub === 'longest') drawTab3();
  else if (currentSub === 'weights') { lastT4 = null; animateTab4(performance.now()); }
}
function n5Relang() { sync1(); syncArm(); sync2(); sync3(); sync4(); refreshQuizResults(); drawQuizFigs(); n5LabDraw(); }
document.addEventListener('langchange', n5Relang);
document.addEventListener('visibilitychange', () => { if (!document.hidden) n5LabDraw(); });
sync1(); syncArm(); sync2(); sync3(); sync4(); drawQuizFigs(); n5LabDraw();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(n5Relang);
