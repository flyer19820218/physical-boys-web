/* ==================================================================
   biology_intro｜共用骨架與器材畫法（2027-01-01）  window.BioIntro
   ・一頁只有一條 requestAnimationFrame：探究動畫、學生實驗台、池塘疊加動畫都登記在這裡。
     看不到的畫布（分頁隱藏、捲出畫面、document.hidden、封面還沒點掉）不會跑；沒有東西在動就停。
   ・畫布大小用 CSS；內部座標固定（寬版／手機窄版兩種），解析度依螢幕像素決定。
   ・器材：錐形瓶（水平液面、泡沫、氣泡）、氣球（癟垂 → 立起 → 鼓起）、藥匙、材料罐、時鐘。
   步驟觀念參考 work_5_kit_1103_v1.js（draw 是純函式），沒有改動該檔。
   ================================================================== */
(function (root) {
  'use strict';
  const doc = root.document, TAU = Math.PI * 2;
  const COL = { bg: '#0d201a', white: '#f6f3ea', dim: '#b6c9bf', yellow: '#fde047', teal: '#55e9ff', coral: '#ff8f5a', green: '#4ade80' };
  const isEn = () => (doc.documentElement.lang || '').toLowerCase().startsWith('en');
  const tr = (zh, en) => (isEn() ? en : zh);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ───────── 單一迴圈 ───────── */
  const stages = [];
  let raf = 0, last = 0;
  const covered = () => { const i = doc.getElementById('introScreen'); return !!i && !i.hidden; };
  const live = s => s.seen && !covered() && s.canvas.clientWidth > 0;
  function loop(now) {
    raf = 0;
    if (doc.hidden) { last = 0; return; }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    let more = false;
    for (const s of stages) if (live(s) && s.awake) { s.awake = paint(s, dt) === true; more = more || s.awake; }
    if (more) raf = root.requestAnimationFrame(loop); else last = 0;
  }
  function kick() { if (!raf && !doc.hidden) raf = root.requestAnimationFrame(loop); }
  function paint(s, dt) {
    const c = s.ctx;
    c.setTransform(s.k, 0, 0, s.k, 0, 0); c.globalAlpha = 1;
    return s.frame(c, dt, s);
  }
  function fit(s) {
    const css = s.canvas.clientWidth; if (!css) return;
    const z = s.size(css), px = s.canvas.getBoundingClientRect().width * (root.devicePixelRatio || 1);
    const k = clamp(Math.round(px / z.W * 8) / 8, 0.5, z.max || 2);
    const w = Math.round(z.W * k), h = Math.round(z.H * k);
    if (s.canvas.width !== w || s.canvas.height !== h || s.W !== z.W) {
      s.canvas.width = w; s.canvas.height = h; s.W = z.W; s.H = z.H; s.k = k; s.css = css; s.ver++;
      s.canvas.style.aspectRatio = z.W + ' / ' + z.H;
    }
    s.css = css; wake(s);
  }
  function wake(s) { s.awake = true; kick(); }
  function stage(o) {
    const s = Object.assign({ ver: 0, seen: false, awake: true, W: 960, H: 540, k: 1, css: 960 }, o);
    s.ctx = o.canvas.getContext('2d'); s.wake = () => wake(s);
    stages.push(s);
    new root.ResizeObserver(() => fit(s)).observe(o.canvas);
    new root.IntersectionObserver(es => { s.seen = es[es.length - 1].isIntersecting; if (s.seen) { fit(s); wake(s); } }, { threshold: 0.12 }).observe(o.canvas);
    return s;
  }
  const wakeAll = () => { stages.forEach(s => { s.awake = true; }); kick(); };
  doc.addEventListener('visibilitychange', () => { last = 0; if (!doc.hidden) wakeAll(); });
  const cover = doc.getElementById('introScreen');
  if (cover) new root.MutationObserver(wakeAll).observe(cover, { attributes: true, attributeFilter: ['hidden'] });
  const langCbs = [];
  new root.MutationObserver(() => { stages.forEach(s => s.ver++); langCbs.forEach(f => f()); wakeAll(); }).observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => { stages.forEach(s => s.ver++); wakeAll(); });

  /* 圖片 */
  const imgs = {};
  function img(src) {
    let i = imgs[src];
    if (!i) { i = imgs[src] = new root.Image(); i.onload = () => { stages.forEach(s => s.ver++); wakeAll(); }; i.src = src; }
    return i.complete && i.naturalWidth ? i : null;
  }
  /* 靜態層快取：同一張畫布的大小、語言沒變就不重畫 */
  function layer(s, key, draw) {
    const L = s.layers || (s.layers = {}); let e = L[key];
    if (!e) e = L[key] = { cv: doc.createElement('canvas'), ver: -1 };
    if (e.ver !== s.ver) {
      e.cv.width = s.canvas.width; e.cv.height = s.canvas.height; e.ver = s.ver;
      const c = e.cv.getContext('2d'); c.setTransform(s.k, 0, 0, s.k, 0, 0); draw(c);
    }
    return e.cv;
  }
  function blit(c, s, cv) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(cv, 0, 0); c.restore(); }

  /* ───────── 文字 ───────── */
  const font = z => '700 ' + z + 'px "Noto Sans TC","JetBrains Mono",sans-serif';
  function text(c, str, x, y, col, z, al) {
    c.save(); c.font = font(z || 24); c.textAlign = al || 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(11,26,21,0.85)'; c.strokeText(str, x, y);
    c.fillStyle = col || COL.white; c.fillText(str, x, y); c.restore();
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  /* 說明牌：標題＋一到兩行 */
  function card(c, x, y, w, title, lines, col, a, z) {
    if (a <= 0.01) return; z = z || 22;
    const h = 24 + (title ? z + 12 : 0) + lines.length * (z + 8);
    c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(11,26,21,0.88)'; rr(c, x - w / 2, y, w, h, 12); c.fill();
    c.lineWidth = 2.5; c.strokeStyle = col; c.stroke();
    let yy = y + 12;
    if (title) { text(c, title, x, yy + (z + 4) / 2, col, z + 3); yy += z + 12; }
    lines.forEach(l => { let f = z; c.font = font(f); while (f > 18 && c.measureText(l).width > w - 20) c.font = font(--f); text(c, l, x, yy + z / 2 + 2, COL.white, f); yy += z + 8; });
    c.restore(); return h;
  }

  /* ───────── 桌面 ───────── */
  function bench(c, W, H, y) {
    const g = c.createLinearGradient(0, 0, 0, y); g.addColorStop(0, '#12302a'); g.addColorStop(1, '#1b4238');
    c.fillStyle = g; c.fillRect(0, 0, W, y);
    const v = c.createRadialGradient(W / 2, y * 0.42, 20, W / 2, y * 0.42, W * 0.6); v.addColorStop(0, 'rgba(150,225,205,0.16)'); v.addColorStop(1, 'rgba(150,225,205,0)');
    c.fillStyle = v; c.fillRect(0, 0, W, y);
    const b = c.createLinearGradient(0, y, 0, H); b.addColorStop(0, '#7a5736'); b.addColorStop(0.12, '#64452a'); b.addColorStop(1, '#37261a');
    c.fillStyle = b; c.fillRect(0, y, W, H - y);
    c.fillStyle = 'rgba(255,226,180,0.28)'; c.fillRect(0, y, W, 2);
    c.strokeStyle = 'rgba(38,24,14,0.32)'; c.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) { const yy = y + 9 + i * i * 4 + i * 6; if (yy > H) break; c.beginPath(); for (let x = 0; x <= W; x += 40) c[x ? 'lineTo' : 'moveTo'](x, yy + Math.sin(x * 0.012 + i * 1.7) * 2.4); c.stroke(); }
  }
  const shadow = (c, x, y, w) => {
    c.save(); c.translate(x, y); c.scale(1, 0.2);
    const g = c.createRadialGradient(0, 0, w * 0.1, 0, 0, w); g.addColorStop(0, 'rgba(12,16,10,0.55)'); g.addColorStop(1, 'rgba(12,16,10,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore();
  };

  /* ───────── 錐形瓶（原點＝瓶口中心；s＝1 時高約 243） ───────── */
  const FB = 228, RY = 15;
  const hw = y => (y <= 56 ? 27 : y <= 84 ? 27 + 0.46 * (y - 56) * (y - 56) / 56 : 27 + 0.46 * (y - 70));
  /* 液量（份）→ 液面高度：依瓶身截面積積分，瓶子越往上越窄，同樣一份水升得越多 */
  const LV = (() => { const a = [0]; let v = 0; for (let y = FB; y > 60; y--) { v += Math.pow(hw(y) - 4, 2); a.push(v); } return a; })();
  function surfY(vol) { const want = vol * LV[36]; let i = 0; while (i < LV.length - 1 && LV[i] < want) i++; return FB - i; }

  const gcache = new WeakMap();
  function grads(c) {
    let g = gcache.get(c); if (g) return g; g = {};
    g.glass = c.createLinearGradient(-100, 0, 100, 0);
    [[0, 0.30], [0.12, 0.10], [0.24, 0.20], [0.34, 0.05], [0.7, 0.05], [0.9, 0.14], [1, 0.30]].forEach(p => g.glass.addColorStop(p[0], 'rgba(190,232,240,' + p[1] + ')'));
    g.shade = c.createLinearGradient(-96, 0, 96, 0);
    [[0, 'rgba(20,30,24,0.34)'], [0.22, 'rgba(255,255,255,0.16)'], [0.4, 'rgba(255,255,255,0)'], [0.72, 'rgba(20,30,24,0.05)'], [1, 'rgba(20,30,24,0.42)']].forEach(p => g.shade.addColorStop(p[0], p[1]));
    g.steel = c.createLinearGradient(0, -10, 0, 12); g.steel.addColorStop(0, '#f3f6f6'); g.steel.addColorStop(0.5, '#aab6b8'); g.steel.addColorStop(1, '#6d7a7c');
    gcache.set(c, g); return g;
  }
  function outline(c) {
    c.beginPath(); c.moveTo(-27, 0);
    for (let y = 56; y <= 84; y += 7) c.lineTo(-hw(y), y);
    c.lineTo(-hw(FB), FB); c.ellipse(0, FB, hw(FB), RY, 0, Math.PI, 0, true);
    for (let y = 84; y >= 56; y -= 7) c.lineTo(hw(y), y);
    c.lineTo(27, 0);
  }
  const rgba = (a, al) => 'rgba(' + (a[0] | 0) + ',' + (a[1] | 0) + ',' + (a[2] | 0) + ',' + al + ')';
  const PCOL = { sugar: [246, 248, 250], flour: [240, 228, 200], yeast: [196, 156, 104] };

  /* f = { vol 份, rgb, a 不透明度, dry:[{k,h}], sed 0~1 瓶底未溶糖粒, gas 0~1 冒泡, foam 0~1, t, seed, balloon:null|{g,dy,sway,side}, ghost } */
  function flask(c, x, y, s, f) {
    const G = grads(c), t = f.t || 0;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    if (!f.ghost) shadow(c, 6, FB + 8, 125);
    outline(c); c.fillStyle = G.glass; c.fill();
    c.strokeStyle = 'rgba(205,240,246,0.45)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 27, 5.5, 0, Math.PI, TAU); c.stroke();
    /* 乾粉：先加的在下面 */
    if (f.dry && f.dry.length) {
      let top = 0; f.dry.forEach(d => { top += d.h; }); let acc = top;
      for (let i = f.dry.length - 1; i >= 0; i--) {
        const d = f.dry[i], H = acc, w = 46 + H * 1.5;
        c.fillStyle = rgba(PCOL[d.k], (f.dryA == null ? 1 : f.dryA));
        c.beginPath(); c.moveTo(-w, FB + 3); c.bezierCurveTo(-w * 0.6, FB - H * 0.5, -w * 0.3, FB - H, 0, FB - H); c.bezierCurveTo(w * 0.3, FB - H, w * 0.6, FB - H * 0.5, w, FB + 3); c.ellipse(0, FB + 3, w, 8, 0, 0, Math.PI); c.fill();
        acc -= d.h;
      }
    }
    let Ly = FB;
    if (f.vol > 0.01) {
      Ly = surfY(f.vol); const rx = hw(Ly) - 4, ry = rx * 0.145, rb = hw(FB) - 4;
      c.beginPath(); c.moveTo(-rx, Ly); for (let yy = Math.ceil(Ly / 7) * 7; yy < FB; yy += 7) c.lineTo(-(hw(yy) - 4), yy);
      c.lineTo(-rb, FB); c.ellipse(0, FB, rb, RY - 2.5, 0, Math.PI, 0, true);
      for (let yy = Math.floor(FB / 7) * 7; yy > Ly; yy -= 7) c.lineTo(hw(yy) - 4, yy);
      c.lineTo(rx, Ly); c.ellipse(0, Ly, rx, ry, 0, 0, Math.PI);
      c.fillStyle = rgba(f.rgb, f.a); c.fill(); c.fillStyle = G.shade; c.fill();
      if (f.sed > 0.02) { c.fillStyle = rgba([255, 255, 255], 0.85 * f.sed); for (let i = 0; i < 46; i++) { const q = hash(i + 5) * TAU, r = Math.sqrt(hash(i + 60)) * 62; c.beginPath(); c.arc(Math.cos(q) * r, FB + 3 + Math.sin(q) * r * 0.12 - hash(i) * 3, 1.7, 0, TAU); c.fill(); } }
      /* 氣泡：從液體裡冒出來，往上升到液面 */
      if (f.gas > 0.02) {
        const n = Math.round(30 * f.gas); c.lineWidth = 1.3;
        for (let i = 0; i < n; i++) {
          const sp = 0.32 + hash(i + 9) * 0.3, p = (t * sp + hash(i + 33)) % 1, y0 = lerp(Ly + 12, FB + 4, 0.35 + 0.65 * hash(i + 77)), yy = lerp(y0, Ly + 2, p);
          const bx = (hash(i + 2) * 2 - 1) * (hw(Ly) - 12) * 0.95 + Math.sin(t * 3 + i) * 1.6, r = (1.8 + 2.8 * hash(i + 4)) * (0.6 + 0.4 * p);
          c.fillStyle = 'rgba(255,252,240,0.34)'; c.strokeStyle = 'rgba(255,255,250,0.82)'; c.beginPath(); c.arc(bx, yy, r, 0, TAU); c.fill(); c.stroke();
        }
      }
      c.fillStyle = rgba(f.rgb.map(v => Math.min(255, v + 16)), Math.min(1, f.a + 0.12)); c.beginPath(); c.ellipse(0, Ly, rx, ry, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.4; c.stroke();
      if (f.foam > 0.02) {
        const n = 62; c.lineWidth = 1;
        for (let i = 0; i < n; i++) {
          if (hash(i + 210) > f.foam * 1.25) continue;
          const q = hash(i + 120) * TAU, rr0 = Math.sqrt(hash(i + 160)) * (rx - 5), fx = Math.cos(q) * rr0, fy = Ly + Math.sin(q) * rr0 * 0.145 - hash(i + 180) * 13 * f.foam;
          const pop = 0.8 + 0.2 * Math.sin(t * (1 + hash(i)) * 2 + i), r = (3 + 4.6 * hash(i + 140)) * pop;
          c.fillStyle = 'rgba(250,243,222,0.72)'; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(fx, fy, r, 0, TAU); c.fill(); c.stroke();
        }
      }
    }
    if (f.inside) f.inside(c, Ly);
    /* 玻璃前壁、瓶唇、反光 */
    outline(c); c.strokeStyle = 'rgba(214,244,250,0.92)'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-hw(112) + 15, 112); c.lineTo(-hw(196) + 16, 196); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-17, 14); c.lineTo(-17, 54); c.stroke();
    c.beginPath(); c.moveTo(hw(150) - 10, 150); c.lineTo(hw(214) - 10, 214); c.stroke();
    c.strokeStyle = 'rgba(225,248,252,0.95)'; c.lineWidth = 4.5; c.beginPath(); c.ellipse(0, 0, 29, 6, 0, 0, Math.PI); c.stroke();
    if (f.balloon) { c.translate(0, f.balloon.dy || 0); balloon(c, f.balloon); }
    c.restore();
    return { y: y + Ly * s, top: y, bottom: y + (FB + RY) * s };
  }

  /* 氣球：原點＝瓶口中心。g 0＝癟、垂在瓶口旁；0.3 左右立起來；1＝鼓起 */
  function balloon(c, b) {
    const g = clamp(b.g || 0, 0, 1), side = b.side || 1, n = 30, at = i => { const q = i / n; return 0.55 * q + 0.45 * Math.sin(q * Math.PI / 2); };
    const len = lerp(132, 160, ease(g)), th = lerp(2.85, 0, ease(g / 0.3)) + (b.sway || 0);
    const fat = ease((g - 0.06) / 0.94), L = [], R = [];
    let x = 0, y = -5;
    for (let i = 0; i <= n; i++) {
      const s = at(i), ph = th * ease(s / 0.4) * side;
      let wl = 16 + 6 * Math.sin(Math.PI * clamp((s - 0.12) / 0.88, 0, 1)); if (s > 0.84) wl *= Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.84) / 0.16, 2)));
      const u = clamp((s - 0.1) / 0.9, 0, 1), v = Math.pow(u, 0.86);
      let wi = 62 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * v - 1, 2))); if (s < 0.35) wi = Math.max(wi, 16 * (1 - Math.max(0, s - 0.12) * 4));
      const w = lerp(wl, wi, fat), nx = Math.cos(ph), ny = Math.sin(ph);
      L.push([x - nx * w, y - ny * w]); R.push([x + nx * w, y + ny * w]);
      if (i < n) { const ds = (at(i + 1) - s) * len; x += Math.sin(ph) * ds; y -= Math.cos(ph) * ds; }
    }
    const pts = L.concat(R.reverse());
    c.beginPath(); c.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
    for (let i = 1; i <= pts.length; i++) { const p = pts[i % pts.length], q = pts[(i + 1) % pts.length]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    c.closePath();
    const m = L[Math.round(n * 0.55)], k = pts[pts.length - 1 - Math.round(n * 0.55)], cx = (m[0] + k[0]) / 2, cy = (m[1] + k[1]) / 2, rad = lerp(46, 92, fat);
    const gr = c.createRadialGradient(cx - rad * 0.3, cy - rad * 0.36, rad * 0.05, cx, cy, rad);
    gr.addColorStop(0, 'rgba(255,214,188,' + lerp(1, 0.93, fat) + ')'); gr.addColorStop(0.35, 'rgba(250,132,92,' + lerp(1, 0.9, fat) + ')'); gr.addColorStop(1, 'rgba(188,62,44,' + lerp(1, 0.94, fat) + ')');
    c.fillStyle = gr; c.fill(); c.strokeStyle = 'rgba(140,42,30,0.75)'; c.lineWidth = 1.8; c.stroke();
    if (fat < 0.5) { c.strokeStyle = 'rgba(150,48,34,' + 0.55 * (1 - fat * 2) + ')'; c.lineWidth = 2; c.beginPath(); for (let i = 7; i < n - 3; i++) { const a = L[i], d = pts[pts.length - 1 - i], px = lerp(a[0], d[0], 0.6), py = lerp(a[1], d[1], 0.6); c[i === 7 ? 'moveTo' : 'lineTo'](px, py); } c.stroke(); }
    if (fat > 0.2) { c.strokeStyle = 'rgba(255,255,255,' + 0.62 * fat + ')'; c.lineWidth = 7; c.beginPath(); c.arc(cx, cy, rad * 0.5, Math.PI * 1.08, Math.PI * 1.38); c.stroke(); }
    /* 套在瓶口的頸圈 */
    c.fillStyle = '#cf5038'; c.beginPath(); c.moveTo(-18, -13); c.lineTo(-31, -2); c.lineTo(-31, 19); c.ellipse(0, 19, 31, 6, 0, Math.PI, 0, true); c.lineTo(31, -2); c.lineTo(18, -13); c.closePath(); c.fill();
    c.strokeStyle = '#f59a7c'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 19, 31, 6, 0, 0, Math.PI); c.stroke();
    c.strokeStyle = 'rgba(255,214,190,0.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-24, -1); c.lineTo(-24, 17); c.stroke();
  }

  /* 藥匙：原點＝匙尖；ang>0 順時針（匙尖朝右下），full＝剩下的粉 */
  function spoon(c, x, y, ang, k, full, s) {
    const G = grads(c);
    c.save(); c.translate(x, y); c.scale(s || 1, s || 1); c.rotate(ang); c.lineCap = 'round';
    c.strokeStyle = '#8f9c9e'; c.lineWidth = 8; c.beginPath(); c.moveTo(-58, -3); c.lineTo(-128, -10); c.stroke();
    c.strokeStyle = '#e4ebeb'; c.lineWidth = 3; c.beginPath(); c.moveTo(-58, -5); c.lineTo(-128, -12); c.stroke();
    if (full > 0.02) { const h = 20 * Math.sqrt(full), o = (1 - full) * 14; c.fillStyle = rgba(PCOL[k], 1); c.beginPath(); c.moveTo(-60 + o, -2); c.quadraticCurveTo(-46 + o * 0.6, -h, -30, -h * 0.96); c.quadraticCurveTo(-14, -h * 0.8, -2, -1); c.closePath(); c.fill(); c.strokeStyle = 'rgba(90,70,40,0.25)'; c.lineWidth = 1; c.stroke(); }
    c.fillStyle = G.steel; c.beginPath(); c.moveTo(-64, -3); c.quadraticCurveTo(-32, 20, 0, -1); c.quadraticCurveTo(-32, 3, -64, -3); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-64, -3); c.quadraticCurveTo(-32, 3, 0, -1); c.stroke();
    c.restore();
  }
  /* 粉粒垂直落下：從匙尖 (x,y0) 到 y1；p＝0~1 倒的進度 */
  function powder(c, x, y0, y1, k, p, t, s) {
    if (p <= 0 || p >= 1) return; const a = Math.min(1, p * 6, (1 - p) * 6);
    c.fillStyle = rgba(PCOL[k], 0.95 * a);
    for (let i = 0; i < 44; i++) { const q = (t * 1.7 + hash(i + 7)) % 1, yy = lerp(y0, y1, q * q * 0.6 + q * 0.4); c.beginPath(); c.arc(x + (hash(i + 19) * 2 - 1) * (4 + 5 * q) * s, yy, (1.3 + hash(i) * 1.5) * s, 0, TAU); c.fill(); }
  }
  /* 材料罐（矮玻璃罐）：(x,y)＝罐底中心 */
  function jar(c, x, y, s, k) {
    c.save(); c.translate(x, y); c.scale(s, s); shadow(c, 4, 0, 52);
    c.fillStyle = 'rgba(190,232,240,0.16)'; rr(c, -36, -66, 72, 68, 9); c.fill();
    c.fillStyle = rgba(PCOL[k], 1); c.beginPath(); c.moveTo(-32, -40); c.quadraticCurveTo(-8, -54, 14, -46); c.quadraticCurveTo(28, -42, 32, -38); c.lineTo(32, -6); c.quadraticCurveTo(32, 0, 26, 0); c.lineTo(-26, 0); c.quadraticCurveTo(-32, 0, -32, -6); c.closePath(); c.fill();
    const g = c.createLinearGradient(-34, 0, 34, 0); g.addColorStop(0, 'rgba(60,40,20,0.3)'); g.addColorStop(0.3, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(60,40,20,0.34)'); c.fillStyle = g; c.fill();
    if (k !== 'flour') for (let i = 0; i < 90; i++) { const px = (hash(i + 1) * 2 - 1) * 29, py = -4 - hash(i + 50) * 36; c.fillStyle = k === 'sugar' ? (i % 2 ? 'rgba(255,255,255,0.95)' : 'rgba(150,170,185,0.55)') : (i % 2 ? 'rgba(232,200,150,0.9)' : 'rgba(120,84,46,0.65)'); c.fillRect(px, py, 2.2, 2.2); }
    c.strokeStyle = 'rgba(214,244,250,0.9)'; c.lineWidth = 2.5; rr(c, -36, -66, 72, 68, 9); c.stroke();
    c.lineWidth = 5; c.beginPath(); c.ellipse(0, -66, 33, 6, 0, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-27, -54); c.lineTo(-27, -14); c.stroke();
    c.restore();
  }
  const WATER = 'rgba(150,208,236,0.62)';
  function waterBeaker(c, x, y, s) {     /* (x,y)＝杯底中心 */
    c.save(); c.translate(x, y); c.scale(s, s); shadow(c, 4, 0, 48);
    c.fillStyle = 'rgba(200,235,250,0.10)'; c.fillRect(-30, -72, 60, 70);
    c.fillStyle = WATER; c.beginPath(); c.moveTo(-28, -50); c.lineTo(-27, -4); c.ellipse(0, -4, 27, 5, 0, Math.PI, 0, true); c.lineTo(28, -50); c.closePath(); c.fill();
    c.fillStyle = 'rgba(214,240,250,0.75)'; c.beginPath(); c.ellipse(0, -50, 28, 5, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(225,245,255,0.9)'; c.lineWidth = 2.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-30, -72); c.lineTo(-28, -4); c.ellipse(0, -4, 28, 5.5, 0, Math.PI, 0, true); c.lineTo(30, -68); c.lineTo(36, -74); c.stroke();
    c.beginPath(); c.ellipse(0, -72, 30, 5, 0, 0, TAU); c.stroke();
    c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(12, -16 - i * 12); c.lineTo(23, -16 - i * 12); c.stroke(); }
    c.restore();
  }
  /* 沿玻璃棒倒水進錐形瓶（共用倒液 ChemPour，AGENTS 3.2）。p 0~1 整段動作；from＝拿過來的位置；回傳倒出進度 0~1 */
  const POUR = { a: 0.24, b: 0.78 };
  function pourWater(c, x, y, s, surface, p, from, t) {
    const app = p < POUR.a ? p / POUR.a : p > POUR.b ? (1 - p) / (1 - POUR.b) : 1, pr = seg(p, POUR.a, POUR.b);
    const rod = { tx: x + 25 * s, ty: y - 118 * s, bx: x - 27 * s, by: y + (FB + 2) * s };
    const back = p > POUR.b ? { x: x - 130 * s, y: y - 70 * s } : from;
    root.ChemPour.pourAlongRod(c, { rod, u: 0.245, kind: 'beaker', R: 30 * s, H: 70 * s, f0: 0.62, f1: 0.02, pour: pr, app, from: back, surfY: surface, col: WATER, t, rodA: Math.min(1, app * 3) });
    return pr;
  }
  /* 牆上的鐘：指針快轉＝時間快轉（不標數字） */
  function clock(c, x, y, r, turn, a) {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y);
    c.fillStyle = '#f2ecd9'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = '#a87b48'; c.lineWidth = r * 0.14; c.stroke();
    c.strokeStyle = '#3b4a44'; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const q = i * TAU / 12; c.lineWidth = i % 3 ? 1.6 : 3.4; c.beginPath(); c.moveTo(Math.sin(q) * r * 0.72, -Math.cos(q) * r * 0.72); c.lineTo(Math.sin(q) * r * 0.84, -Math.cos(q) * r * 0.84); c.stroke(); }
    const hand = (q, l, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(q) * l * r, -Math.cos(q) * l * r); c.stroke(); };
    hand(turn * TAU / 12, 0.44, r * 0.1); hand(turn * TAU, 0.66, r * 0.065);
    c.fillStyle = '#c85a3c'; c.beginPath(); c.arc(0, 0, r * 0.08, 0, TAU); c.fill(); c.restore();
  }
  /* 依配方決定混合液的顏色 */
  function mixColor(n) {
    const fl = n.flour, ye = n.yeast;
    if (fl) { const y = ye ? 1 : 0; return { rgb: [236 - 12 * y, 226 - 20 * y, 202 - 32 * y], a: fl > 1 ? 0.96 : 0.9 }; }
    if (ye) return { rgb: [206, 178, 134], a: 0.72 };
    return { rgb: [158, 212, 238], a: 0.4 };
  }

  root.BioIntro = { COL, TAU, tr, isEn, clamp, lerp, ease, seg, hash, stage, layer, blit, img, onLang: f => langCbs.push(f), font, text, rr, card, bench, shadow, flask, balloon, spoon, powder, jar, waterBeaker, pourWater, clock, mixColor, surfY, WATER, FLASK: { base: FB, h: FB + RY } };
})(window);
