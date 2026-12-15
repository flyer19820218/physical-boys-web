/* ==================================================================
   optics_basic_1_labui_1216_v1.js ｜ 光學一「動手做」共用小工具（window.OB1UI）
   給 optics_basic_1_lab_{pinhole,reflect,plane,fullbody}_1216_v1.js 用（影子台 lab_shadow_1215 是獨立的，不依賴本檔）。
   依賴：W5（work_5_kit）、M4Lab（organics_1_labkit）。須在各 lab 檔之前載入。
   內容：
     OB1UI.dim(c, x0, x1, y, col, text)                    距離箭頭＋底色字（22px）
     OB1UI.handle(c, x, y, col, name, nameY, on, hov, sides) 圓環把手＋左右小三角＋名稱（觸控半徑 HIT＝44）
     OB1UI.slider(c, d)   d＝{x0,x1,y,min,max,v,col,label,val,on,ticks}   畫布內滑桿（圖正下方）
     OB1UI.sliderV(d, x)  依指標 x 算滑桿值（夾在 min..max、依 d.step 對齊）
     OB1UI.segs(c, d)     d＝{x0,y,w,h,opts:[字],idx,col,label}  分段按鈕（畫布內）；OB1UI.segHit(d,x,y)→索引或 −1
     OB1UI.pointer(S, type, x, y, e, hit, move)            拖曳管理：一次只抓一個（第二隻手指忽略；主要指標按下就清掉卡住的拖曳）
       hit(S,x,y) → {what, ...} 或 null；move(S, drag, x, y) → 有沒有改變（true／false）
       S.drag＝{id, what, ...}；S.hover＝目前指到的 what；S.last＝最後一次拖的 what
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M4Lab) return;
  const TAU = Math.PI * 2, COL = M4Lab.COL;
  const lab = (c, s, x, y, col, size, align, mono) => W5.label(c, s, x, y, col || COL.white, size || 22, align || 'center', mono);
  function dim(c, x0, x1, y, col, text) {
    if (Math.abs(x1 - x0) > 30) { W5.arrow(c, (x0 + x1) / 2, y, x1, y, col, 2.5, 11); W5.arrow(c, (x0 + x1) / 2, y, x0, y, col, 2.5, 11); }
    c.save(); c.strokeStyle = col; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x0, y - 9); c.lineTo(x0, y + 9); c.moveTo(x1, y - 9); c.lineTo(x1, y + 9); c.stroke(); c.restore();
    if (!text) return;
    const w = W5.tw(c, text, 22) + 16, xm = Math.max(w / 2 + 6, Math.min(954 - w / 2, (x0 + x1) / 2));
    c.save(); c.fillStyle = COL.bg; c.fillRect(xm - w / 2, y - 14, w, 28); c.restore();
    lab(c, text, xm, y, col, 22);
  }
  function tri(c, x, y, dir, col) {
    c.beginPath(); c.moveTo(x + dir * 8, y); c.lineTo(x - dir * 4, y - 8); c.lineTo(x - dir * 4, y + 8); c.closePath(); c.fillStyle = col; c.fill();
  }
  const HR = 15, HIT = 44;
  function handle(c, x, y, col, name, nameY, on, hov, sides) {
    if (on || hov) W5.glow(c, x, y, 40, col, on ? 0.55 : 0.3);
    c.save(); c.beginPath(); c.arc(x, y, HR, 0, TAU); c.fillStyle = on ? W5.rgba(col, 0.55) : 'rgba(11,26,21,0.85)'; c.fill();
    c.lineWidth = 4; c.strokeStyle = col; c.stroke(); c.restore();
    const sd = sides || 'lr';
    if (sd.indexOf('l') >= 0) tri(c, x - HR - 14, y, -1, col);
    if (sd.indexOf('r') >= 0) tri(c, x + HR + 14, y, 1, col);
    if (sd.indexOf('u') >= 0) { c.save(); c.translate(x, y - HR - 14); c.rotate(-Math.PI / 2); tri(c, 0, 0, 1, col); c.restore(); }
    if (sd.indexOf('d') >= 0) { c.save(); c.translate(x, y + HR + 14); c.rotate(Math.PI / 2); tri(c, 0, 0, 1, col); c.restore(); }
    if (name) lab(c, name, x, nameY == null ? y + 36 : nameY, col, 22);
  }
  function slider(c, d) {
    const t = (d.v - d.min) / (d.max - d.min), x = d.x0 + (d.x1 - d.x0) * t;
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(d.x0, d.y); c.lineTo(d.x1, d.y); c.stroke();
    c.strokeStyle = d.col; c.beginPath(); c.moveTo(d.x0, d.y); c.lineTo(x, d.y); c.stroke();
    c.fillStyle = 'rgba(246,243,234,0.55)'; (d.ticks || []).forEach(v => c.fillRect(d.x0 + (d.x1 - d.x0) * (v - d.min) / (d.max - d.min) - 1, d.y - 18, 2, 8));
    c.restore();
    if (d.label) lab(c, d.label, d.x0 - 26, d.y, COL.dim, 22, 'right');
    if (d.val) lab(c, d.val, d.x1 + 26, d.y, d.col, 22, 'left');
    W5.glow(c, x, d.y, 30, d.col, d.on ? 0.7 : 0.35);
    c.save(); c.fillStyle = d.col; c.strokeStyle = '#0b1a15'; c.lineWidth = 4; c.beginPath(); c.arc(x, d.y, 16, 0, TAU); c.fill(); c.stroke(); c.restore();
  }
  function sliderV(d, x) {
    let v = d.min + (x - d.x0) / (d.x1 - d.x0) * (d.max - d.min);
    v = Math.max(d.min, Math.min(d.max, v));
    if (d.step) v = Math.round(v / d.step) * d.step;
    return +v.toFixed(6);
  }
  const sliderHit = (d, x, y) => Math.abs(y - d.y) <= 26 && x >= d.x0 - 30 && x <= d.x1 + 30;
  function segs(c, d) {
    if (d.label) lab(c, d.label, d.x0 - 16, d.y, COL.dim, 22, 'right');
    d.opts.forEach((s, i) => {
      const x = d.x0 + i * (d.w + 8), on = i === d.idx;
      c.save(); W5.rr(c, x, d.y - d.h / 2, d.w, d.h, 10);
      c.fillStyle = on ? d.col : 'rgba(11,26,21,0.85)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = on ? d.col : 'rgba(246,243,234,0.5)'; c.stroke(); c.restore();
      if (on) { c.save(); c.font = W5.font(22); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#11261f'; c.fillText(s, x + d.w / 2, d.y); c.restore(); }
      else lab(c, s, x + d.w / 2, d.y, COL.white, 22);
    });
  }
  function segHit(d, x, y) {
    if (Math.abs(y - d.y) > Math.max(26, d.h / 2 + 6)) return -1;
    for (let i = 0; i < d.opts.length; i++) { const x0 = d.x0 + i * (d.w + 8); if (x >= x0 - 4 && x <= x0 + d.w + 4) return i; }
    return -1;
  }
  function pointer(S, type, x, y, e, hit, move) {
    const id = e && e.pointerId;
    if (type === 'down') {
      if (S.drag && e && e.isPrimary === false) return false;
      S.drag = null;
      const h = hit(S, x, y); if (!h) return false;
      S.drag = Object.assign({ id }, h);
      if (S.onStart) S.onStart(S, h.what);
      S.last = h.what;
      move(S, S.drag, x, y); return true;
    }
    if (type === 'move') {
      if (!S.drag) {
        const h = hit(S, x, y), hv = h ? h.what : null;
        if (e && e.target && e.target.style) e.target.style.cursor = hv ? 'grab' : 'default';
        if (hv === S.hover) return false; S.hover = hv; return true;
      }
      if (S.drag.id !== id) return false;
      return move(S, S.drag, x, y);
    }
    if (S.drag && (S.drag.id === id || id == null)) { S.drag = null; return true; }
    return false;
  }
  /* 亂拖測試（check 用）：n 次隨機 down/move/up，回傳每次之後 ok(S) 為假的次數 */
  function fuzz(S, n, ptr, ok) {
    let bad = 0;
    for (let i = 0; i < n; i++) {
      ptr(S, ['down', 'move', 'move', 'up'][i % 4], Math.random() * 1400 - 200, Math.random() * 700 - 80, { pointerId: i % 3, isPrimary: i % 3 === 0 });
      if (!ok(S)) bad++;
    }
    S.drag = null; return bad;
  }
  window.OB1UI = { lab, dim, handle, slider, sliderV, sliderHit, segs, segHit, pointer, fuzz, HIT, HR };
})();
