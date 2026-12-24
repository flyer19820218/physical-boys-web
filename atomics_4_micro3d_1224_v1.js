/* atomics_4 的兩個 3D 粒子畫面：分頁 2「同一個分子，四種化學式」（fm）、分頁 4「微觀玻璃箱」（mb）。
   按鈕、作答、說明文字仍在 atomics_4.html（fmSet／fmUI、mbPick／mbAnswer／mbUI）；這裡只負責畫面和拖曳轉動。
   做法：兩張畫布共用一個 WebGL renderer，畫好 3D 再貼到各自的 2D 畫布，文字用 2D 畫才清楚。
   長度單位是埃（Å）。鍵長、鍵角是真實值；球的半徑縮小、分子間的距離和快慢是示意。 */
import * as THREE from './assets/vendor/three/three.module.js';

const W = 960, H = 520;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, p) => a + (b - a) * p, ease = p => p * p * (3 - 2 * p), sstep = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1));
const COL = { white: '#f6f3ea', soft: '#cfdad5', yellow: '#ffe066', green: '#9de2b8', red: '#ff9a6b' };
let R = null, SH = null, dead = false, LS = 24;
const v1 = V3(), v2 = V3(), UP = V3(0, 1, 0), q1 = new THREE.Quaternion(), m1 = new THREE.Matrix4(), c1 = new THREE.Color();

/* ═════════ 共用：renderer、環境光、鏡頭 ═════════ */
function initGL() {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(1); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.05; r.setClearColor('#11261f', 0);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  r.domElement.addEventListener('webglcontextlost', e => e.preventDefault()); r.domElement.addEventListener('webglcontextrestored', () => VS.forEach(v => wake(v.id)));
  const es = new THREE.Scene(); es.background = new THREE.Color('#1b352c');
  const pan = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  pan('#fff3da', 7, -4, 8, 4, 6, 3); pan('#fff8ea', 4, 5, 5, 6, 2.2, 2.2); pan('#8fe9ff', 2.4, 8, 1, -3, 1.6, 7); pan('#fff6e0', 2, -8, 1, 2, 1.2, 6); pan('#bfeee0', 1.4, 0, 3, -9, 10, 1.4);
  const pm = new THREE.PMREMGenerator(r), env = pm.fromScene(es, 0.03).texture; pm.dispose();
  const bc = document.createElement('canvas'); bc.width = W; bc.height = H; const g = bc.getContext('2d'), G = g.createRadialGradient(430, 200, 30, 480, 260, 640); G.addColorStop(0, '#2c5c4b'); G.addColorStop(0.45, '#1d4034'); G.addColorStop(1, '#10231d'); g.fillStyle = G; g.fillRect(0, 0, W, H);
  const bg = new THREE.CanvasTexture(bc); bg.colorSpace = THREE.SRGBColorSpace;
  R = { r, w: 0, h: 0 }; SH = { env, bg, sph: new THREE.SphereGeometry(1, 40, 28), cyl: new THREE.CylinderGeometry(1, 1, 1, 20), ball: {} };
}
function stage(range) {
  const s = new THREE.Scene(); s.background = SH.bg; s.environment = SH.env; s.environmentIntensity = 0.7;
  const key = new THREE.DirectionalLight('#fff0d8', 2.3); key.position.set(-4, 11, 7); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -range, right: range, top: range, bottom: -range, near: 1, far: 30 }); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.03; key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight('#7fdcff', 1.1); rim.position.set(6, 4, -7); s.add(key, rim, new THREE.HemisphereLight('#cdeee2', '#2c3a30', 0.8)); return s;
}
const atomMat = () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 });
/* 原子（球）和鍵（每一根分兩半，各跟自己那一端的原子同色） */
class Balls {
  constructor(scene, na, nb) {
    this.a = new THREE.InstancedMesh(SH.sph, atomMat(), na); this.b = nb ? new THREE.InstancedMesh(SH.cyl, atomMat(), nb * 2) : null; this.na = na; this.nb = nb * 2;
    for (const m of [this.a, this.b]) if (m) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, c1.set('#ffffff')); scene.add(m); }
  }
  begin() { this.i = this.j = 0; }
  atom(p, r, col) { if (this.i < this.na) { this.a.setMatrixAt(this.i, m1.makeScale(r, r, r).setPosition(p)); this.a.setColorAt(this.i++, c1.set(col)); } }
  half(p, q, r, col) { const d = v1.copy(q).sub(p), l = d.length(); if (l < 1e-4 || r < 1e-3 || this.j >= this.nb) return; q1.setFromUnitVectors(UP, d.divideScalar(l)); this.b.setMatrixAt(this.j, m1.compose(v2.copy(p).add(q).multiplyScalar(0.5), q1, V3(r, l, r))); this.b.setColorAt(this.j++, c1.set(col)); }
  bond(p, q, r, ca, cb) { const m = p.clone().lerp(q, 0.5); this.half(p, m, r, ca); this.half(m, q, r, cb); }
  end() { this.a.count = this.i; this.a.instanceMatrix.needsUpdate = this.a.instanceColor.needsUpdate = true; if (this.b) { this.b.count = this.j; this.b.visible = this.j > 0; this.b.instanceMatrix.needsUpdate = this.b.instanceColor.needsUpdate = true; } }
}
/* 邊緣亮、中間透的殼：玻璃面和黃色光圈共用 */
function rimMat(col, a, base, pw, side, add) {
  return new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(col) }, a: { value: a } }, vertexShader: 'varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);f=1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
    fragmentShader: `uniform vec3 c;uniform float a;varying float f;void main(){gl_FragColor=vec4(c,a*(${base.toFixed(3)}+pow(f,${pw.toFixed(1)})));}`, transparent: true, depthWrite: false, side, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
}
/* 鏡頭：目標點落在畫布的 (cx, cy)，那個深度 1 單位＝S px */
const rig = o => Object.assign({ cam: new THREE.PerspectiveCamera(24, W / H, 1, 80), uy: 0, up: 0, home: 0 }, o);
function aim(g, yaw, pitch, S, cx, cy) {
  const d = H / (2 * Math.tan(g.cam.fov * Math.PI / 360) * S), y = yaw + g.uy, p = clamp(pitch + g.up, -0.35, 1.35);
  g.cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H); g.cam.position.set(Math.sin(y) * Math.cos(p) * d, Math.sin(p) * d, Math.cos(y) * Math.cos(p) * d); g.cam.lookAt(0, 0, 0); g.cam.updateMatrixWorld();
}
function toPx(p, cam) { v2.copy(p).project(cam); return { x: (v2.x + 1) / 2 * W, y: (1 - v2.y) / 2 * H, z: v2.z }; }
function blit(c, scene, cam) { R.r.setScissorTest(false); R.r.setViewport(0, 0, R.w, R.h); R.r.render(scene, cam); c.drawImage(R.r.domElement, 0, 0, R.w, R.h, 0, 0, W, H); }
/* 圖例的小球：用同一種材質渲染一次存起來，顏色和模型一致 */
function ball(c, x, y, r, col) {
  if (!SH.ball[col]) {
    const s = new THREE.Scene(); s.environment = SH.env; s.environmentIntensity = 0.7; const k = new THREE.DirectionalLight('#fff0d8', 2.3); k.position.set(-4, 11, 7); s.add(k, new THREE.HemisphereLight('#cdeee2', '#2c3a30', 0.8));
    const m = new THREE.Mesh(SH.sph, atomMat()); m.material.color.set(col); s.add(m); const cam = new THREE.OrthographicCamera(-1.04, 1.04, 1.04, -1.04, 0.1, 20); cam.position.z = 5;
    const n = 96, k2 = document.createElement('canvas'); k2.width = k2.height = n; R.r.setViewport(0, 0, n, n); R.r.setScissor(0, 0, n, n); R.r.setScissorTest(true); R.r.render(s, cam); R.r.setScissorTest(false); k2.getContext('2d').drawImage(R.r.domElement, 0, R.r.domElement.height - n, n, n, 0, 0, n, n); m.material.dispose(); SH.ball[col] = k2;
  }
  c.drawImage(SH.ball[col], x - r * 1.04, y - r * 1.04, r * 2.08, r * 2.08);
}
/* 2D 文字：深色底板，最小 22px；_ 表示下標 */
function label(c, s, x, y, col = COL.soft, align = 'center', max = 930, z = LS) {
  const need = kRichW(c, s, z); if (need > max) z = Math.max(22, Math.floor(z * max / need)); const w = kRichW(c, s, z);
  const l = clamp(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, 14, W - 14 - w); kPlateRich(c, s, l, y, z, col, 'left'); return { l, w, y, z };
}
/* 分段上色的大字化學式 */
function formula(c, parts, x, y, z) {
  const ws = parts.map(([s]) => kRichW(c, s, z)), w = ws.reduce((a, b) => a + b, 0); let l = x - w / 2;
  c.fillStyle = 'rgba(13,32,26,.86)'; e_rr(c, l - 14, y - z * 1.05, w + 28, z * 1.5, 9); c.fill(); parts.forEach(([s, col], i) => { kRich(c, s, l, y, z, col, 'left'); l += ws[i]; });
}

/* ═════════ 分頁 2：同一個分子，四種化學式 ═════════ */
const EC = { C: '#ff9a3c', H: '#f6f3ea', O: '#55e9ff' }, ER = { C: 0.36, O: 0.34, H: 0.27 }, S0 = 88, S1 = 60;
/* 葡萄糖：β-D-吡喃葡萄糖的椅形（鍵長、鍵角取一般值算出來的；O–H 的朝向是示意） */
const GA = [['C', 1.75, 0.13, 0.25], ['C', 1.08, 1.38, -0.32], ['C', -0.36, 1.44, 0.15], ['C', -1.07, 0.15, -0.23], ['C', -0.3, -1.03, 0.33], ['O', 1.03, -1.02, -0.17], ['H', 1.75, 0.19, 1.33], ['O', 3.08, 0.05, -0.23], ['H', 3.54, 0.86, 0.02], ['H', 1.11, 1.34, -1.41], ['O', 1.78, 2.53, 0.13], ['H', 1.29, 3.31, -0.17],
  ['H', -0.39, 1.57, 1.23], ['O', -1.01, 2.54, -0.48], ['H', -1.88, 2.63, -0.07], ['H', -1.12, 0.06, -1.32], ['O', -2.39, 0.16, 0.31], ['H', -2.86, -0.6, -0.04], ['H', -0.28, -0.97, 1.42], ['C', -0.98, -2.33, -0.08], ['O', -0.06, -3.4, 0.03], ['H', -0.55, -4.22, -0.12], ['H', -1.84, -2.51, 0.57], ['H', -1.32, -2.24, -1.11]];
const GB = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [0, 7], [7, 8], [1, 9], [1, 10], [10, 11], [2, 12], [2, 13], [13, 14], [3, 15], [3, 16], [16, 17], [4, 18], [4, 19], [19, 20], [20, 21], [19, 22], [19, 23]];
const fm = {
  id: 'fm', g: rig({}), key: '', t0: null, since: 0, sway: 0, m: 0, P: [],
  build() {
    this.scene = stage(5); this.b = new Balls(this.scene, 24, 24);
    this.halo = Array.from({ length: 9 }, () => { const o = new THREE.Mesh(SH.sph, rimMat(COL.yellow, 1, 0.03, 1.8, THREE.FrontSide, true)); o.visible = false; this.scene.add(o); return o; });
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.34 })); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true; this.scene.add(this.floor);
    this.gl = GA.map(([el, x, y, z]) => ({ el, p: V3(y + 0.45, z, x - 0.3) }));   // (x,y,z)→(y,z,x) 是純旋轉，D 型不會變成 L 型
    const n = { C: 0, H: 0, O: 0 }; this.gl.forEach(a => { const i = n[a.el]++, k = a.el === 'H' ? i >> 1 : i; a.k = k; a.to = V3((k - 2.5) * 2.35 + (a.el === 'C' ? -0.5 : a.el === 'O' ? 0.5 : i % 2 ? 0.5 : -0.5), a.el === 'H' ? -0.5 : 0.5, 0); });
  },
  update(dt) {
    const mode = FMS.mode, g = this.g;
    if (this.t0 !== FMS.t0) { if ((mode === 'ef') !== (this.mode === 'ef')) this.m = 0; this.t0 = FMS.t0; this.mode = mode; this.since = 0; g.home = 1; }
    this.since += dt; const flat = mode === 'sf'; this.m = clamp(this.m + (flat ? dt : -dt) / 1.3, 0, 1);
    const e = ease(this.m), s = this.since, B = this.b; let moving = true;
    if (g.home) { const k = Math.exp(-dt * 7); g.uy *= k; g.up *= k; if (Math.abs(g.uy) + Math.abs(g.up) < 0.002) { g.uy = g.up = 0; g.home = 0; } }
    B.begin(); this.halo.forEach(o => { o.visible = false; }); this.sway += dt;
    if (mode === 'ef') {
      const d = this.done = clamp((s - 2.4) / 2.6, 0, 1), k = sstep(0, 0.6, d); aim(g, Math.sin(Math.min(s, 2.4) * 0.65) * 0.55 * (1 - k), lerp(0.62, 0.12, k), S1, 480, lerp(238, 214, k));
      this.P = this.gl.map(a => { const q = ease(clamp(d * 1.35 - a.k / 6 * 0.35, 0, 1)), p = a.p.clone().lerp(a.to, q); p.z += Math.sin(q * Math.PI) * 0.9; return { el: a.el, p, r: lerp(ER[a.el] + 0.04, ER[a.el] + 0.09, q) }; });
      const br = 0.12 * (1 - sstep(0, 0.12, d)); GB.forEach(([i, j]) => B.bond(this.P[i].p, this.P[j].p, br, EC[this.P[i].el], EC[this.P[j].el])); this.floor.position.y = lerp(-2.5, -1.15, k); moving = d < 1 || g.home;
    } else {
      const M = FM.MOL[FMS.mol], calm = 1 - e; aim(g, Math.sin(this.sway * 0.6) * 0.6 * calm, 0.28 * calm, S0 - (LS - 24) * 1.3, 480, 226 + (LS - 24) * 2);
      this.P = M.atoms.map(([el, p, f]) => ({ el, p: V3(lerp(p[0], f[0], e), lerp(p[1], -f[1], e), lerp(p[2], 0, e)), r: ER[el] }));
      M.bonds.forEach(([i, j]) => B.bond(this.P[i].p, this.P[j].p, lerp(0.12, 0.06, e), e > 0.5 ? COL.white : EC[this.P[i].el], e > 0.5 ? COL.white : EC[this.P[j].el]));
      const ph = this.ph = s < 5.2 ? Math.floor(s / 1.3) : 3; let h = 0;
      this.P.forEach((a, i) => { if ((mode === 'mf' && a.el === 'CHO'[ph]) || (mode === 'rf' && M.group.includes(i))) { const o = this.halo[h++]; o.visible = true; o.position.copy(a.p); o.scale.setScalar(a.r * 1.34 + 0.02 * Math.sin(this.sway * 5)); } });
      this.floor.position.y = -1.9; moving = !flat || this.m < 1 || g.home;
    }
    this.floor.material.opacity = 0.34 * (1 - (mode === 'ef' ? 0 : e)); this.P.forEach(a => B.atom(a.p, a.r, EC[a.el])); B.end(); return !!moving;
  },
  draw(c) {
    const cam = this.g.cam, mode = FMS.mode, M = FM.MOL[FMS.mol]; blit(c, this.scene, cam);
    /* 元素符號寫在球上；被前面的球擋住就不寫 */
    const K = H / (2 * Math.tan(cam.fov * Math.PI / 360)), Q = this.P.map(a => { const d = cam.position.distanceTo(a.p); return Object.assign(toPx(a.p, cam), { el: a.el, d, r: a.r * K / d }); });
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0b1a15';
    Q.forEach(q => { if (Q.some(o => o !== q && o.d < q.d && Math.hypot(o.x - q.x, o.y - q.y) < o.r + 7)) return; c.font = `bold ${Math.max(22, Math.round(q.r * 1.05))}px "JetBrains Mono","Noto Sans TC",sans-serif`; c.fillText(q.el, q.x, q.y + 1); });
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const y1 = LS + 14, y2 = y1 + LS * 1.55, big = Math.max(40, LS * 1.35);
    if (mode === 'ef') {
      const d = this.done; label(c, tr('葡萄糖 C_6H_{12}O_6', 'Glucose, C_6H_{12}O_6'), 24, y1, COL.yellow, 'left');
      if (d < 0.05) { label(c, tr('一個分子裡：6 個 C、12 個 H、6 個 O', 'One molecule: 6 C, 12 H and 6 O'), 480, 492, COL.white); return; }
      label(c, tr('只是把原子分堆來數，分子沒有真的裂開', 'Sorting to count — the molecule does not really split'), 24, y2, COL.soft, 'left');
      if (d < 1) { label(c, tr('分成一樣的幾份……', 'Sorting into equal sets…'), 480, 400); return; }
      c.strokeStyle = 'rgba(255,224,102,.85)'; c.lineWidth = 2.5; c.setLineDash([7, 6]);
      for (let k = 0; k < 6; k++) { const q = Q.filter((_, i) => this.gl[i].k === k), x0 = Math.min(...q.map(o => o.x - o.r)) - 7, x1 = Math.max(...q.map(o => o.x + o.r)) + 7, t = Math.min(...q.map(o => o.y - o.r)) - 7, b = Math.max(...q.map(o => o.y + o.r)) + 7; e_rr(c, x0, t, x1 - x0, b - t, 12); c.stroke(); } c.setLineDash([]);
      label(c, tr('6 份都一樣：每份 1 個 C、2 個 H、1 個 O', 'Six identical sets: each has 1 C, 2 H and 1 O'), 480, 340, COL.white); label(c, 'C : H : O = 6 : 12 : 6 = 1 : 2 : 1', 480, 340 + LS * 1.8);
      formula(c, [[tr('實驗式 ', 'Empirical ') + 'CH_2O', COL.yellow]], 480, 484, big); return;
    }
    label(c, tr(...M.name), 24, y1, COL.yellow, 'left'); label(c, tr(...M.state), 24, y2, COL.soft, 'left');
    if (mode === 'mf') {
      label(c, tr('乙醇、甲醚：分子式一樣', 'Both molecules: same formula'), W - 24, y1, COL.soft, 'right', 520);
      const n = { C: 0, H: 0, O: 0 }, w = LS * 5.8; M.atoms.forEach(([el]) => n[el]++);
      ['C', 'H', 'O'].forEach((el, k) => { const x = 480 + (k - 1) * (w + 26), on = this.ph === k, h = LS * 1.8, y = 418 - (LS - 24) * 0.6; c.fillStyle = on ? 'rgba(96,88,42,.95)' : 'rgba(13,32,26,.86)'; e_rr(c, x - w / 2, y - h / 2, w, h, 11); c.fill(); c.strokeStyle = on ? COL.yellow : 'rgba(246,243,234,.35)'; c.lineWidth = 2; c.stroke();
        const r = LS * 0.68; ball(c, x - w / 2 + r + 9, y, r, EC[el]); c.fillStyle = '#0b1a15'; c.font = `bold ${LS}px "JetBrains Mono","Noto Sans TC",sans-serif`; c.textAlign = 'center'; c.fillText(el, x - w / 2 + r + 9, y + LS * 0.36); kRich(c, '× ' + (this.ph >= k ? n[el] : '?'), x - w / 2 + r * 2 + 22, y + LS * 0.36, LS, on ? COL.yellow : COL.white, 'left'); });
      if (this.ph === 3) formula(c, [[tr('分子式 ', 'Molecular ') + 'C_2H_6O', COL.yellow]], 480, 494, big); else label(c, tr('一個一個數……', 'Counting…'), 480, 492);
    } else if (mode === 'rf') {
      const G = M.group.map(i => Q[i]), x = G.reduce((s, q) => s + q.x, 0) / G.length, up = Math.min(...G.map(q => q.y - q.r * 1.3)), eth = FMS.mol === 'eth', yy = 138 + (LS - 24);
      const l = label(c, eth ? tr('–OH 原子團 → 醇類', '–OH group → an alcohol') : tr('中間夾一個 –O–：不是醇類', '–O– in the middle: not an alcohol'), eth ? Math.max(x + 60, 730) : x, yy, COL.yellow, 'center', 560); c.lineCap = 'round'; c.strokeStyle = COL.yellow; c.lineWidth = 2.5; if (up > l.y + LS * 0.6) { c.beginPath(); c.moveTo(clamp(x, l.l, l.l + l.w), l.y + LS * 0.45); c.lineTo(x, up); c.stroke(); }
      const lab = tr('示性式 ', 'Rational '); formula(c, eth ? [[lab + 'C_2H_5', COL.white], ['OH', COL.yellow]] : [[lab + 'CH_3', COL.white], ['O', COL.yellow], ['CH_3', COL.white]], 480, 470, big);
    } else if (this.m < 1) label(c, tr('把立體模型攤平……', 'Flattening the 3-D model…'), 480, 440, COL.yellow);
    else { label(c, tr('結構式：每一條短線代表兩個原子接在一起', 'Structural formula: each line joins two atoms'), 480, 430, COL.yellow); label(c, tr('只表示怎麼接；真正的分子是立體的，鍵角不是 90°', 'Joins only: real molecules are 3-D, and the angles are not 90°'), 480, 430 + LS * 1.8, COL.white); }
  }
};

/* ═════════ 分頁 4：微觀玻璃箱 ═════════
   ● 粉紅＝氫、○ 青＝其他原子（跟題目的文字同色）。分子永遠整個一起動，不會拆開。
   幾何是真實的：H–H 0.74 Å；O–H 0.96 Å、104.5°；O=O 1.21 Å；臭氧 1.28 Å、116.8°；氦是單獨一個原子。
   球半徑＝凡得瓦半徑（H 1.20、He 1.40、O 1.52 Å）× 0.45，兩個原子的凹痕才看得清楚。
   同一溫度下平均速率和質量的平方根成反比，所以混合物裡 H₂ 飛得比 O₂ 快（4 倍）。 */
const MC = { H: '#ff8fb8', X: '#4dd2ff' }, BX = [5, 3.15, 2.3], KM = 0.95;
const bent = (l, deg, a, b) => { const h = deg * Math.PI / 360; return [[a, 0, 0], [b, -l * Math.sin(h), -l * Math.cos(h)], [b, l * Math.sin(h), -l * Math.cos(h)]]; };
const SP = { h2: { m: 2, f: 'H_2', at: [['H', -0.37, 0], ['H', 0.37, 0]] }, h2o: { m: 18, f: 'H_2O', at: bent(0.96, 104.5, 'O', 'H') }, o2: { m: 32, f: 'O_2', at: [['O', -0.605, 0], ['O', 0.605, 0]] }, o3: { m: 48, f: 'O_3', at: bent(1.278, 116.8, 'O', 'O') }, he: { m: 4, f: 'He', at: [['He', 0, 0]] } };
const AR = { H: 0.54, He: 0.63, O: 0.684 }, AM = { H: 1, He: 4, O: 16 };
Object.values(SP).forEach(s => { const M = s.at.reduce((q, a) => q + AM[a[0]], 0), x = s.at.reduce((q, a) => q + AM[a[0]] * a[1], 0) / M, y = s.at.reduce((q, a) => q + AM[a[0]] * a[2], 0) / M; s.at = s.at.map(([el, ax, ay]) => ({ el, r: AR[el] * KM, p: V3(ax - x, ay - y, 0).multiplyScalar(KM) })); s.rb = Math.max(...s.at.map(a => a.p.length() + a.r)); });
const mb = {
  id: 'mb', g: rig({}), n: -1, mol: [],
  build() {
    const s = this.scene = stage(7.5), [x, y, z] = BX; this.b = new Balls(s, 12, 0);
    const base = new THREE.Mesh(new THREE.BoxGeometry(x * 2 + 0.5, 0.26, z * 2 + 0.5), new THREE.MeshStandardMaterial({ color: '#4c7a69', roughness: 0.55, metalness: 0.05 })); base.position.y = -y - 0.15; base.receiveShadow = true; s.add(base);
    const box = new THREE.BoxGeometry(x * 2, y * 2, z * 2), bk = new THREE.Mesh(box, rimMat('#bfe9ee', 0.09, 0.45, 1.5, THREE.BackSide)), fr = new THREE.Mesh(box, rimMat('#d9f6f4', 0.1, 0.22, 1.5, THREE.FrontSide)); bk.renderOrder = 1; fr.renderOrder = 3; s.add(bk, fr);
    const em = new THREE.MeshPhysicalMaterial({ color: '#d5f3f1', roughness: 0.08, transparent: true, opacity: 0.72, envMapIntensity: 1.6 }), rod = (l, px, py, pz, ax) => { const o = new THREE.Mesh(SH.cyl, em); o.scale.set(0.05, l, 0.05); o.position.set(px, py, pz); if (ax === 0) o.rotation.z = Math.PI / 2; if (ax === 2) o.rotation.x = Math.PI / 2; s.add(o); };
    for (const a of [-1, 1]) for (const b of [-1, 1]) { rod(x * 2, 0, a * y, b * z, 0); rod(y * 2, a * x, 0, b * z, 1); rod(z * 2, a * x, b * y, 0, 2); }
    const sh = new THREE.Shape([[-0.2, -2.6], [0.35, -2.6], [1.5, 2.6], [0.95, 2.6]].map(p => new THREE.Vector2(...p))), gl = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.05, depthWrite: false })); gl.position.set(-4.4, 0, z + 0.01); gl.renderOrder = 4; s.add(gl);
  },
  init() {
    const L = MB.BOXES[MBS.k].mol, sd = MBS.k.charCodeAt(0), mx = Math.max(...L.map(k => SP[k].m)), v0 = (mx > 4 ? 0.6 : 1.4) * Math.sqrt(mx);
    this.mol = L.map((k, i) => { const s = SP[k], vt = v0 / Math.sqrt(s.m), th = labH(i * 7 + sd) * 6.283, u = labH(i * 3 + sd + 1) * 1.2 - 0.6, c = Math.sqrt(1 - u * u), h = j => labH(i * 5 + sd + j) - 0.5;
      return { s, k, vt, p: V3((i % 2 ? 2.4 : -2.4) + (i > 1 ? 0.5 : -0.5), i > 1 ? -1.35 : 1.35, (i === 0 || i === 3 ? 0.55 : -0.55)), v: V3(Math.cos(th) * c, Math.sin(th) * c, u).multiplyScalar(vt), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(h(1) * 2, h(2) * 2, h(3) * 6)), w: V3(h(4), h(5), h(6)).multiplyScalar(2.4), at: s.at.map(a => ({ el: a.el, r: a.r, p: V3() })) }; });
    this.mol.forEach(m => this.place(m));
  },
  place(m) { m.at.forEach((a, i) => a.p.copy(m.s.at[i].p).applyQuaternion(m.q).add(m.p)); },
  hit(m) { m.w.set(labH(m.p.x * 9) - 0.5, labH(m.p.y * 9) - 0.5, labH(m.p.z * 9) - 0.5).multiplyScalar(2.8); const l = m.v.length(); if (l > m.vt * 1.7) m.v.multiplyScalar(m.vt * 1.7 / l); else if (l < m.vt * 0.5) m.v.multiplyScalar(m.vt * 0.5 / Math.max(l, 1e-3)); },
  step(dt) {
    const M = this.mol;
    M.forEach(m => { m.p.addScaledVector(m.v, dt); const w = m.w.length(); if (w > 1e-4) m.q.premultiply(q1.setFromAxisAngle(v1.copy(m.w).divideScalar(w), w * dt)).normalize(); this.place(m);
      for (let a = 0; a < 3; a++) { let hi = -9, lo = 9; m.at.forEach(o => { const x = o.p.getComponent(a); hi = Math.max(hi, x + o.r); lo = Math.min(lo, x - o.r); }); const B = BX[a] - 0.05, o = hi > B ? B - hi : lo < -B ? -B - lo : 0; if (o) { m.p.setComponent(a, m.p.getComponent(a) + o); if (m.v.getComponent(a) * o < 0) { m.v.setComponent(a, -m.v.getComponent(a)); this.hit(m); } this.place(m); } } });
    for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) {
      const a = M[i], b = M[j]; if (a.p.distanceTo(b.p) > a.s.rb + b.s.rb) continue; let ov = 0, n = null; for (const p of a.at) for (const q of b.at) { const d = p.p.distanceTo(q.p), o = p.r + q.r - d; if (o > ov) { ov = o; n = q.p.clone().sub(p.p).divideScalar(d || 1); } } if (!n) continue;
      const ma = a.s.m, mbb = b.s.m, t = ma + mbb; a.p.addScaledVector(n, -ov * mbb / t); b.p.addScaledVector(n, ov * ma / t); const rv = v1.copy(b.v).sub(a.v).dot(n); if (rv < 0) { a.v.addScaledVector(n, 2 * mbb / t * rv); b.v.addScaledVector(n, -2 * ma / t * rv); this.hit(a); this.hit(b); } this.place(a); this.place(b);
    }
  },
  update(dt) {
    const g = this.g; if (this.n !== MBS.n) { this.n = MBS.n; this.init(); }
    this.step(dt / 2); this.step(dt / 2); aim(g, 0.32, 0.2, 53, 338, 238); this.b.begin(); this.mol.forEach(m => m.at.forEach(a => this.b.atom(a.p, a.r, a.el === 'H' ? MC.H : MC.X))); this.b.end(); return true;
  },
  draw(c) {
    const cam = this.g.cam, Bx = MB.BOXES[MBS.k], ans = MBS.ans[MBS.k]; blit(c, this.scene, cam);
    label(c, tr(...Bx.name), 24, LS + 14, COL.yellow, 'left');
    /* 圖例：B、C 的○是什麼原子，答了才揭曉 */
    let x = 24; const y = H - 18, lg = (col, s) => { const r = LS * 0.62; c.fillStyle = 'rgba(13,32,26,.86)'; const w = kRichW(c, s, LS) + r * 2 + 28; e_rr(c, x, y - LS * 1.12, w, LS * 1.62, 9); c.fill(); ball(c, x + r + 8, y - LS * 0.32, r, col); kRich(c, s, x + r * 2 + 17, y, LS, COL.white, 'left'); x += w + 14; };
    if (Bx.mol.some(k => k[0] === 'h' && k !== 'he')) lg(MC.H, tr('氫原子 H', 'hydrogen H'));
    if (MBS.k !== 'a') lg(MC.X, MBS.k === 'd' ? tr('氦原子 He', 'helium He') : MBS.k === 'e' || ans ? tr('氧原子 O', 'oxygen O') : tr('其他原子', 'another atom'));
    const X = 806, mx = 272, L = 1.65 * LS;
    if (!ans) { [tr('元素？', 'Element?'), tr('化合物？', 'Compound?'), tr('混合物？', 'Mixture?')].forEach((s, i) => label(c, s, X, 175 + i * L * 1.15, COL.soft, 'center', mx)); label(c, tr('👇 在下面選一個', '👇 Choose below'), X, 175 + L * 4, COL.yellow, 'center', mx); return; }
    /* 答完：每個分子旁邊標出化學式 */
    this.mol.forEach(m => { const q = toPx(m.p, cam), k = H / (2 * Math.tan(cam.fov * Math.PI / 360)), low = Math.max(...m.at.map(a => toPx(a.p, cam).y + a.r * k / cam.position.distanceTo(a.p))), w = kRichW(c, m.s.f, LS); kPlateRich(c, m.s.f, clamp(q.x, 40 + w / 2, 640 - w / 2), Math.min(low + LS * 1.15, 452), LS, COL.white, 'center'); });
    const ok = ans === Bx.ans, K = MB.KIND; let yy = 120;
    if (ok) label(c, '✔ ' + tr(...K[Bx.ans]), X, yy, COL.green, 'center', mx, LS * 1.25); else { label(c, '✘ ' + tr('不是' + K[ans][0], 'Not: ' + K[ans][1]), X, yy - L * 0.6, COL.red, 'center', mx); label(c, tr('答案：' + K[Bx.ans][0], 'Answer: ' + K[Bx.ans][1]), X, yy + L * 0.5, COL.green, 'center', mx); }
    yy = 120 + L * 1.7; if (Bx.f) { label(c, tr('化學式', 'Formula'), X, yy, COL.soft, 'center', mx); label(c, Bx.f, X, yy + 58, COL.yellow, 'center', mx, 42); } else { label(c, tr('混合物', 'A mixture has'), X, yy, COL.soft, 'center', mx); label(c, tr('沒有單一的化學式', 'no single formula'), X, yy + L, COL.yellow, 'center', mx); }
    const n = {}; Bx.mol.forEach(k => { n[k] = (n[k] || 0) + 1; }); yy += L * 1.2 + (Bx.f ? 64 : 38); Object.keys(n).forEach((k, i) => label(c, n[k] + ' × ' + SP[k].f, X, yy + i * L, COL.white, 'center', mx));
  }
};

/* ═════════ 主迴圈：分頁開著、畫布在螢幕上、而且有東西在動才跑 ═════════ */
const VS = [fm, mb]; let raf = 0, last = 0, hold = false, drag = null, slow = 0, qual = 1;
VS.forEach(v => { v.cv = document.getElementById(v.id + 'Canvas'); v.c = v.cv.getContext('2d'); v.on = false; v.go = true; });
const live = v => { if (document.hidden || !v.on || !v.cv.offsetWidth) return false; const f = document.querySelector('.fs-stage.fs-on'); return !f || f.contains(v.cv); };
function size(v) {
  const w = v.cv.getBoundingClientRect().width || W, n = clamp(Math.round(w * Math.min(2, window.devicePixelRatio || 1) * qual / 24), 28, 80), pw = n * 24, ph = n * 13;
  if (v.cv.width !== pw) { v.cv.width = pw; v.cv.height = ph; } if (R.w !== pw) { R.w = pw; R.h = ph; R.r.setSize(pw, ph, false); }
  LS = clamp(24 * W / v.cv.offsetWidth, 24, 32);
}
function paint(v) { size(v); const c = v.c; c.setTransform(v.cv.width / W, 0, 0, v.cv.height / H, 0, 0); c.globalAlpha = 1; c.textBaseline = 'alphabetic'; v.draw(c); }
function step(v, dt) { if (!v.scene) v.build(); return v.update(dt); }
function frame(now) {
  raf = 0; const act = VS.filter(v => live(v) && v.go); if (!act.length || hold || dead) return;
  const real = (now - last) / 1000, dt = clamp(real, 0.001, 0.05); last = now; if (real < 0.5) { slow = slow * 0.95 + real * 0.05; if (slow > 0.036 && qual > 0.55) { qual *= 0.8; slow = 0.016; } }
  act.forEach(v => { v.go = step(v, dt); paint(v); }); raf = requestAnimationFrame(frame);
}
function noGL(v) {   // 沒有 WebGL：改用文字，題目仍然可以作答
  v.cv.width = W; v.cv.height = H; LS = 26; const c = v.c; c.fillStyle = '#17332a'; c.fillRect(0, 0, W, H); label(c, tr('這台裝置無法顯示 3D 畫面，改用文字說明', 'This device cannot show the 3-D scene; here it is in words'), 480, 150, COL.yellow);
  if (v === fm) { const e = FMS.mol === 'eth', ef = FMS.mode === 'ef'; label(c, ef ? 'C_6H_{12}O_6 → 6 : 12 : 6 = 1 : 2 : 1 → CH_2O' : { mf: 'C_2H_6O', rf: e ? 'C_2H_5OH' : 'CH_3OCH_3', sf: e ? 'C–C–O–H' : 'C–O–C' }[FMS.mode], 480, 270, COL.white, 'center', 900, 40); return; }
  const n = {}; MB.BOXES[MBS.k].mol.forEach(k => { n[k] = (n[k] || 0) + 1; }); label(c, tr(...MB.BOXES[MBS.k].name), 480, 220, COL.soft); label(c, Object.keys(n).map(k => n[k] + ' × ' + SP[k].f).join('  ,  '), 480, 300, COL.white, 'center', 900, 40);
}
function wake(id) {
  VS.forEach(v => { if (!id || v.id === id) v.go = true; });
  if (!dead && !R && VS.some(live)) try { initGL(); } catch (e) { dead = true; R = null; console.warn('[atomics_4 micro3d] WebGL', e); }
  if (dead) { VS.forEach(noGL); return; } if (hold || raf || !VS.some(v => live(v) && v.go)) return; last = performance.now(); raf = requestAnimationFrame(frame);
}
/* atomics_4.html 的 fmUI、mbUI（按鈕、換語言、字型載入完成都會呼叫）用這個叫醒畫面 */
window.A4Micro = { wake };
const io = new IntersectionObserver(es => { es.forEach(e => { VS.find(v => v.cv === e.target).on = e.isIntersecting; }); wake(); }), ro = new ResizeObserver(() => wake());
VS.forEach(v => { io.observe(v.cv); ro.observe(v.cv); }); document.addEventListener('visibilitychange', () => wake());

/* 版面（AGENTS 3.5）：畫布 → 結果 → 按鈕；全螢幕時維持原本的順序，按鈕才不會被長說明擠下去 */
const css = document.createElement('style'); css.textContent = `#fm-stage:not(.fs-on) #fm-desc{order:-1;margin-top:0;width:100%}#mb-stage:not(.fs-on) #mb-status,#mb-stage:not(.fs-on) #mb-score{order:-1;margin-top:0}
.a4m-note{margin:4px 0 0;width:100%;text-align:left;color:#cfdad5;font-size:22px;line-height:1.6}.fs-stage.fs-on .a4m-note{display:none}`; document.head.appendChild(css);

/* 拖曳轉動：左右轉、（滑鼠）上下傾；觸控上下滑仍然是捲頁 */
VS.forEach(v => {
  const cv = v.cv; cv.style.touchAction = 'pan-y'; cv.style.cursor = 'grab';
  cv.addEventListener('pointerdown', e => { drag = { v, x: e.clientX, y: e.clientY }; v.g.home = 0; cv.style.cursor = 'grabbing'; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* 舊瀏覽器 */ } });
  cv.addEventListener('pointermove', e => { if (!drag || drag.v !== v) return; const z = window.__tvZoom || 1; v.g.uy -= (e.clientX - drag.x) / z * 0.008; if (e.pointerType !== 'touch') v.g.up = clamp(v.g.up + (e.clientY - drag.y) / z * 0.006, -0.6, 1); drag.x = e.clientX; drag.y = e.clientY; wake(v.id); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => cv.addEventListener(n, () => { drag = null; cv.style.cursor = 'grab'; }));
});
wake();
/* 測試用：hold 停住迴圈、adv 推進時間、shot 畫一張 */
window.__a4m = { fm, mb, SP, get raf() { return raf; }, hold(b) { hold = b; if (b && raf) { cancelAnimationFrame(raf); raf = 0; } if (!b) wake(); }, adv(id, s, h = 1 / 30) { if (!R) initGL(); const v = VS.find(q => q.id === id); size(v); for (let t = 0; t < s - 1e-6; t += h) v.go = step(v, h); }, shot(id) { paint(VS.find(q => q.id === id)); } };
