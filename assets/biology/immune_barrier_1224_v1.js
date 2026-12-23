/* Human defense tab 1 · intact skin, a local break, airway mucosa. Redrawn 2026-12-24.
 * Same states and the same 10 s cycle as the 2026-10-14 picture; only the drawing changed.
 */
(function (root) {
'use strict';
const K = root.ImmuneKit; if (!K) return;
const { P, C, clamp, mix, mod, smooth, rng, fade, wash, area, stroke } = K;
const BOX = [20, 56, 920, 468], [X0, Y0, BW, BH] = BOX, X1 = X0 + BW, Y1 = Y0 + BH;
const progress = (s, t) => s.observe === 'contact' ? .5 : s.observe === 'outcome' ? 1 : (t % 10) / 10;

// ── skin ───────────────────────────────────────────────────────────────────
const top = x => 196 + Math.sin(x * .011 + .6) * 4 + Math.sin(x * .037) * 1.5, base = x => 356 + Math.sin(x * .043 + 1) * 13 + Math.sin(x * .1) * 4;
const GX = 480, jag = (y, k) => Math.sin(y * .11 + k) * 3.4 + Math.sin(y * .31 + k * 2) * 1.8;
const GAP = { y0: 174, y1: 372, l: y => GX - mix(62, 36, clamp((y - 180) / 180)) + jag(y, 1), r: y => GX + mix(62, 36, clamp((y - 180) / 180)) + jag(y, 4) };
const VES = { x0: X0, x1: X1, wall: 7, top: x => 452 + Math.sin(x * .008) * 6, bot: x => 497 + Math.sin(x * .008) * 6 };
function skinStill(c, wound) {
  K.paintAir(c, BOX, 200); K.paintDermis(c, X0, X1, x => base(x) - 4, Y1); if (wound) { c.save(); c.clip(K.gapPath(GAP)); K.paintDermis(c, 400, 560, () => 330, 380, 9); c.restore(); K.paintGap(c, GAP, 196, 230, 356); }
  K.paintSkin(c, { x0: X0, x1: X1, top, base, corn: 38, gap: wound ? GAP : null }); if (wound) edges(c);
  K.paintVessel(c, VES);
}
function edges(c) { for (const [f, s] of [[GAP.l, 1], [GAP.r, -1]]) { const pts = []; for (let i = 0; i <= 26; i++) { const y = mix(GAP.y0 + 2, GAP.y1 - 6, i / 26); pts.push([f(y), y]); } stroke(c, pts, '#7c1f2a', 8); stroke(c, pts, '#dc565c', 5); stroke(c, pts.map(([x, y]) => [x - s * 1.4, y]), 'rgba(255,206,190,.85)', 1.4); } }
// Bacteria drifting in the air or resting on the surface. They never cross the skin.
function outsiders(c, t) {
  const b = (i, k) => Math.sin(t * k + i * 2.1);
  K.rod(c, 214 + b(1, .5) * 12, 122 + b(2, .8) * 6, 46, t, { rot: .25 + b(3, .4) * .15 }); K.rod(c, 752 + b(4, .45) * 14, 142 + b(5, .7) * 6, 42, t + 3, { rot: -.35 + b(6, .5) * .2 });
  K.group(c, 'cocci_cluster', 300, 172 + b(7, .9) * 1.2, 46, b(8, .3) * .06); K.group(c, 'cocci_chain', 688 + b(9, .4) * 3, 166, 62, 1.42 + b(9, .5) * .04); K.spiral(c, 372 + Math.sin(t * .4) * 26, 92 + b(10, 1.1) * 4, 74, .12 + b(11, .8) * .08);
}
function skinScene(c, s, t, p) {
  const wound = s.scenario === 'wound', auto = s.observe === 'auto';
  K.layer(c, wound ? 'skinWound' : 'skinWhole', BOX, q => skinStill(q, wound));
  for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(242,236,217,.2)'; c.beginPath(); c.arc(X0 + mod(i * 131 + t * 9, BW), 74 + (i * 37) % 84, 1.8, 0, K.TAU); c.fill(); }
  K.train(c, VES, { r: 21, p: 58, X: t * 34 }, t);
  outsiders(c, t);
  // a resident white cell in the tissue; it reaches toward the entry point once something is inside
  const alert = wound ? smooth((p - .72) / .2) : 0; K.whiteCell(c, mix(716, 672, alert), 404, 29, t, { kind: 'kidney', seed: 2, rot: Math.PI, lead: alert * .5, nrot: .1 });
  // the example microbe
  let x = GX, y, rot; const show = auto ? smooth(p / .05) * smooth((1 - p) / .04) : 1;
  if (wound) { const q = smooth(p); y = mix(96, 410, q); rot = mix(.2, Math.PI / 2 - .12, smooth((y - 120) / 70)); if (y > 372) rot = mix(rot, .35, smooth((y - 372) / 38)); x = GX + Math.sin(y * .035 + 1) * 9; for (const [d, dx, l] of [[.13, -16, 34], [.22, 17, 30]]) { const yy = mix(96, 400, smooth((p - d) / (1 - d))), out = smooth((yy - 366) / 34), up = smooth((yy - 110) / 60); fade(c, show, () => K.rod(c, GX + dx * mix(2.6, 1, up) * (1 + out * 2.2) + Math.sin(yy * .05 + d * 20) * 5, yy, l, t + d * 30, { rot: mix(.7, Math.PI / 2, up) + out * dx * -.05 + Math.sin(t * 1.3 + d * 9) * .18 })); } }
  else { const touch = top(x) - 17; if (p < .5) y = mix(96, touch, smooth(p * 2)); else { const q = (p - .5) * 2; y = touch - 26 * Math.abs(Math.sin(q * Math.PI * 1.5)) * (1 - q); x = GX + 34 * smooth(q); } rot = mix(.5, .04, smooth(p * 2)); if (p > .44 && p < .72) { const a = 1 - Math.abs(p - .58) / .14; fade(c, a, () => { c.strokeStyle = C.yellow; c.lineWidth = 3; for (const k of [0, 1]) { c.beginPath(); c.ellipse(GX, top(GX) - 3, 34 + k * 18 + (p - .44) * 60, 5 + k * 3, 0, Math.PI, K.TAU); c.stroke(); } }); } }
  fade(c, show, () => K.rod(c, x, y + Math.sin(t * 2) * 1.4, 58, t, { rot: rot + Math.sin(t * 1.6) * .05 }));
}

// ── airway ─────────────────────────────────────────────────────────────────
const MAP = [20, 56, 270, 468], Z = [312, 56, 628, 468], ZX0 = Z[0], ZX1 = Z[0] + Z[2], AIRWAY = 'respiration_ai_1019/airway_section.png', S = 462 / 1031, OX = -46, SPOT = [440, 690, 64, 64];
const mapXY = (x, y) => [MAP[0] + OX + x * S, MAP[1] + 6 + y * S];
const EPI = 330, FOOT = 438, foot = x => FOOT + Math.sin(x * .021) * 5, mucTop = (x, f) => 212 + Math.sin((x + f) * .021) * 6 + Math.sin((x + f) * .049 + 1) * 3, mucLow = (x, f) => 268 + Math.sin((x + f) * .03 + 2) * 3;
const COLS = K.once('airCols', () => { const rand = rng(61), out = []; let x = ZX0 - 8, i = 0; while (x < ZX1 + 10) { const goblet = i % 5 === 3, w = goblet ? 46 : 40 + rand() * 8; out.push({ a: x, b: x + w, goblet, ny: goblet ? 418 : [372, 392, 380][i % 3] + rand() * 6 }); x += w; i++; } return out; });
function airStill(c) {
  c.fillStyle = wash(c, [[0, '#17403a'], [1, '#2b6357']], 0, Y0, 0, 280); c.fillRect(ZX0, Y0, Z[2], 230);
  c.fillStyle = wash(c, [[0, '#4f9a94'], [1, '#79b8a8']], 0, 262, 0, EPI); c.fillRect(ZX0, 262, Z[2], EPI - 252);
  K.paintDermis(c, ZX0, ZX1, x => foot(x) - 6, Y1, 44); c.fillStyle = wash(c, [[0, '#8c4650'], [1, '#6b3440']], 0, EPI, 0, FOOT); c.fillRect(ZX0, EPI + 8, Z[2], FOOT - EPI - 8); const rand = rng(9);
  COLS.forEach((q, i) => { const tp = () => EPI + (q.goblet ? -3 : 0);
    // small basal cells fill the space between the feet of the tall cells
    K.cell(c, [[q.a + 1, tp() + 6], [q.a + 8, tp()], [(q.a + q.b) / 2, tp() - 1.5], [q.b - 8, tp()], [q.b - 1, tp() + 6], [q.b - 1, 384], [q.b - (q.goblet ? 12 : 5), foot(q.b) - 5], [(q.a + q.b) / 2, foot((q.a + q.b) / 2) - 1], [q.a + (q.goblet ? 12 : 5), foot(q.a) - 5], [q.a + 1, 384]], q.goblet ? { light: '#e3f3d2', mid: '#a9cfa0', dark: '#4e7a5e', edge: '#33513f', rim: '#e8f6da', wall: 1.3, gloss: .18, inside: k => { for (let n = 0; n < 26; n++) { const x = q.a + 8 + rand() * (q.b - q.a - 16), y = 336 + rand() * 56, r = 4 + rand() * 3, g = k.createRadialGradient(x - r * .3, y - r * .3, .5, x, y, r); g.addColorStop(0, '#fbfff0'); g.addColorStop(1, '#9fd6b2'); k.fillStyle = g; k.beginPath(); k.arc(x, y, r, 0, K.TAU); k.fill(); k.strokeStyle = 'rgba(64,120,92,.5)'; k.lineWidth = .8; k.stroke(); } K.nucleus(k, (q.a + q.b) / 2, q.ny, 9, 7); } } : { light: '#fbd3c2', mid: '#e09a8c', dark: '#8c4650', edge: '#5c2b33', rim: '#ffe2d6', wall: 1.3, gloss: .16, inside: (k, x, y, w, h) => { K.speckle(k, q.a, EPI, w, h, 26, ['rgba(255,238,220,.4)', 'rgba(106,36,48,.25)'], rand, 1.2); for (let n = 0; n < 7; n++) { k.fillStyle = 'rgba(214,112,72,.55)'; k.beginPath(); k.ellipse(q.a + 8 + rand() * (w - 16), 340 + rand() * 18, 4, 1.7, rand() * 3, 0, K.TAU); k.fill(); } K.nucleus(k, (q.a + q.b) / 2, q.ny, 9.5, 13); } }); });
  c.strokeStyle = '#f6d9c2'; c.lineWidth = 3; c.beginPath(); for (let x = ZX0; x <= ZX1; x += 6) x > ZX0 ? c.lineTo(x, foot(x)) : c.moveTo(x, foot(x)); c.stroke();
  K.paintVessel(c, AV);
}
const AV = { x0: ZX0, x1: ZX1, wall: 5.5, size: 84, top: x => 467 + Math.sin(x * .013) * 4, bot: x => 502 + Math.sin(x * .013) * 4 };
// Each hair whips fast and straight toward the throat, then bends low on the way back; neighbours follow in a wave.
function cilia(c, t) {
  const p = new Path2D(); for (const q of COLS) { if (q.goblet) continue; const n = 8; for (let i = 0; i < n; i++) { const bx = q.a + 4 + (q.b - q.a - 8) * (i + .5) / n, u = mod(t * 1.35 - bx * .0027); let a, bend; if (u < .32) { a = mix(.52, -.62, smooth(u / .32)); bend = -.12; } else { const v = (u - .32) / .68; a = mix(-.62, .52, smooth(v)); bend = Math.sin(v * Math.PI) * .95; } const L = 60, m = a - bend * .15, tipA = a - bend, x1 = bx + Math.sin(m) * L * .55, y1 = EPI - Math.cos(m) * L * .55; p.moveTo(bx, EPI + 1); p.quadraticCurveTo(x1, y1, x1 + Math.sin(tipA) * L * .5, y1 - Math.cos(tipA) * L * .5); } }
  c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(92,44,48,.9)'; c.lineWidth = 4.4; c.stroke(p); c.strokeStyle = '#ffe9d4'; c.lineWidth = 2.4; c.stroke(p); c.restore();
}
function mucosaScene(c, s, t, p) {
  const auto = s.observe === 'auto', f = auto ? t * 58 : p * 580 + t * 1.5;
  // where the picture comes from
  c.fillStyle = '#17332a'; c.beginPath(); c.roundRect(...MAP, 14); c.fill();
  const im = K.pic(AIRWAY); K.clipBox(c, MAP, 14, () => { if (im) c.drawImage(im, MAP[0] + OX, MAP[1] + 6, 900 * S, 1031 * S); });
  // cleared material travels up the windpipe to the throat
  const way = [[474, 830], [470, 740], [462, 622], [448, 540], [456, 470], [470, 400]].map(q => mapXY(...q)); for (let i = 0; i < 6; i++) { const u = mod(t * .1 + i / 6) * (way.length - 1), k = Math.floor(u), g = u - k, a = way[k], b = way[k + 1]; fade(c, smooth(u / .4) * smooth((way.length - 1 - u) / .5), () => { c.fillStyle = '#c9f7e2'; c.strokeStyle = '#1d6b52'; c.lineWidth = 1.5; c.beginPath(); c.arc(mix(a[0], b[0], g), mix(a[1], b[1], g), 4.6, 0, K.TAU); c.fill(); c.stroke(); }); }
  const sp = [...mapXY(SPOT[0], SPOT[1]), SPOT[2] * S, SPOT[3] * S]; K.border(c, MAP); K.dashed(c, sp); K.connect(c, sp, Z);
  K.clipBox(c, Z, 12, () => {
    K.layer(c, 'airway', Z, airStill); K.train(c, AV, { r: 16, p: 45, X: t * 28 }, t); cilia(c, t);
    // mucus blanket carried on the tips of the hairs
    const M = area(x => mucTop(x, f), x => mucLow(x, f), ZX0, ZX1, 8); c.fillStyle = wash(c, [[0, 'rgba(226,255,232,.82)'], [.35, 'rgba(150,222,178,.72)'], [1, 'rgba(82,164,132,.62)']], 0, 204, 0, 272); c.fill(M);
    c.save(); c.clip(M); for (let i = 0; i < 26; i++) { const x = ZX1 + 40 - mod(i * 71 + f, Z[2] + 80), y = 222 + (i * 23) % 42; c.strokeStyle = i % 3 ? 'rgba(255,255,255,.34)' : 'rgba(40,110,84,.28)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 16, y - 6, x + 30, y + 6, x + 52, y - 1); c.stroke(); if (i % 2) { c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x + 20, y + 8, 2 + i % 3, 0, K.TAU); c.fill(); } } c.restore();
    c.strokeStyle = 'rgba(244,255,246,.95)'; c.lineWidth = 2.4; c.beginPath(); for (let x = ZX0; x <= ZX1; x += 8) x > ZX0 ? c.lineTo(x, mucTop(x, f)) : c.moveTo(x, mucTop(x, f)); c.stroke();
    // dust and microbes stuck in the mucus all move with it
    for (let i = 0; i < 7; i++) { const x = ZX1 + 30 - mod(i * 101 + 40 + f, Z[2] + 60), y = 232 + (i * 17) % 28, r = 4 + i % 3 * 1.6; c.fillStyle = ['#8f7a5e', '#6e6558', '#a78f69'][i % 3]; c.strokeStyle = '#3b3226'; c.lineWidth = 1.2; c.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * K.TAU + i, q = r * (.75 + .35 * Math.sin(k * 5 + i)); k ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); }
    for (const [d, l, y] of [[250, 34, 236], [455, 30, 252]]) K.rod(c, ZX1 + 40 - mod(d + f, Z[2] + 80), y, l, t * .4 + d, { rot: .4 + d + Math.sin(t + d) * .1, tail: 0 });
    // free particles in the air settle onto the sticky surface
    for (let i = 0; i < 5; i++) { const u = mod(t * .16 + i * .37), x = ZX1 - 60 - i * 118 - u * 70, y = mix(66, 216, u * u); fade(c, smooth(u / .1) * smooth((1 - u) / .08), () => { c.fillStyle = '#c9b48a'; c.beginPath(); c.arc(x, y, 3.2, 0, K.TAU); c.fill(); }); }
    const gx = mix(ZX1 - 60, ZX0 + 60, p); fade(c, auto ? smooth(p / .05) * smooth((1 - p) / .04) : 1, () => { K.rod(c, gx, 240 + Math.sin(t * 2) * 1.5, 54, t * .5, { rot: Math.sin(t * .9) * .12 + .1 }); c.fillStyle = 'rgba(190,244,208,.34)'; c.beginPath(); c.ellipse(gx, 243, 38, 16, 0, 0, K.TAU); c.fill(); });
  });
  K.border(c, Z, 12, C.yellow, 2.5);
}
root.ImmuneArt.barrier = function (c, s, t, D) {
  const m = s.scenario === 'mucosa', w = s.scenario === 'wound', p = progress(s, t);
  K.page(c, { intact: P('完整皮膚', 'Intact skin'), wound: P('局部破損', 'A local break'), mucosa: P('呼吸道黏膜', 'Airway mucosa') }[s.scenario], P('剖面放大示意，非實際比例', 'Enlarged model, not to scale'));
  if (m) {
    mucosaScene(c, s, t, p);
    K.pill(c, P('咽部', 'Throat'), 214, 210, C.cyan, { lim: [26, 284], to: mapXY(472, 404) });
    K.pill(c, P('向咽部移動', 'Toward the throat'), 420, 80, C.cyan); K.arrow(c, 408, 98, 340, 98, C.cyan, 5);
    K.pill(c, P('黏液', 'Mucus'), 926, 150, C.green, { align: 'right', to: [872, 236] }); K.pill(c, P('纖毛', 'Cilia'), 926, 350, '#ffe9d4', { align: 'right', to: [872, 300] }); K.pill(c, P('組織側', 'Tissue side'), 326, 474, C.skin);
    K.foot(c, P('黏住 → 隨黏液移走；纖毛不把目標打碎', 'Trap → carry away in mucus; cilia do not smash the target'));
  } else {
    K.clipBox(c, BOX, 14, () => skinScene(c, s, t, p)); K.border(c, BOX);
    K.pill(c, P('外界', 'Outside'), 34, 68, C.chalk); K.pill(c, P('組織內', 'In tissue'), 34, 392, C.skin);
    if (w) K.pill(c, P('局部缺口', 'Local opening'), 590, 72, C.orange, { to: [532, 196] }); else K.pill(c, P('緊密的細胞層', 'Closely packed layers'), 926, 72, C.yellow, { align: 'right', to: [872, 262] });
    K.foot(c, P('青綠色＝病原體；最外層扁平而緊密，下面還有好幾層皮膚細胞', 'Teal = microbes. A flat, tight outer layer, then several rows of skin cells'));
  }
  D.status(m ? P('黏液帶著顆粒向咽部移動', 'Mucus carries particles toward the throat') : w ? P('路徑只通過局部缺口', 'Entry is through the local break') : P('目標停在本示範的完整皮膚外側', 'This example stays outside intact skin'));
};
}(window));
