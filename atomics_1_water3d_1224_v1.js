/* atomics_1 分頁 1 的三個 3D 實驗台：拉瓦節拆開水（lv）、電解水（wt）、卜利士力分解氧化汞（hg）。
   流程、猜測、結果、提示仍在 atomics_1.html 的 LABS（實驗台引擎，狀態用 960×540 的座標）；這裡只負責畫面、時間推進和點擊。
   座標：1 單位＝80 px，px 480 是中央，px 440 是桌面（y = 0），z 朝觀眾。
   三張畫布共用一個 WebGL renderer，畫好 3D 再貼到各自的 2D 畫布上，文字用 2D 畫，字才清楚。
   內容：共用工具 → 共用場景 → 共用器材 → 拉瓦節 → 電解水 → 氧化汞 → 主迴圈與操作 */
import * as THREE from './assets/vendor/three/three.module.js';

const W = 960, H = 540;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), V2 = (x, y) => new THREE.Vector2(x, y);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, p) => a + (b - a) * p;
const ease = p => p * p * (3 - 2 * p), sstep = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1));
const PX = x => (x - 480) / 80, PY = y => (440 - y) / 80;
const COL = { e: '#4dd2ff', p: '#ff8040', white: '#f6f3ea', soft: '#cfdad5', yellow: '#ffe066', h2: '#8fe9ff', o2: '#ffb070' };
const rgb = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
let R = null, SH = null, dead = false, T = 0, LS = 25;
const v1 = V3(), v2 = V3(), v3 = V3(), q1 = new THREE.Quaternion(), m1 = new THREE.Matrix4(), UP = V3(0, 1, 0);
const isEn = () => currentLang === 'en';

/* ═════════ 共用工具 ═════════ */
function cv2(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function woodTex(base, dark, light) {
  const [c, g] = cv2(1024, 512); g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
  let s = 7; const rn = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 260; i++) {
    const y = rn() * 512, a = 2 + rn() * 7, f = 0.002 + rn() * 0.004, ph = rn() * 6;
    g.strokeStyle = rn() < 0.6 ? dark : light; g.globalAlpha = 0.05 + rn() * 0.16; g.lineWidth = 0.6 + rn() * 2.4;
    g.beginPath(); for (let x = 0; x <= 1024; x += 16) g[x ? 'lineTo' : 'moveTo'](x, y + Math.sin(x * f * 3 + ph) * a); g.stroke();
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
/* 玻璃：邊緣亮、中間透，反光不會因為透明而變淡 */
function glassMat(side, o = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#dff3f2', roughness: 0.05, metalness: 0, transparent: true, depthWrite: false, side, envMapIntensity: o.env || 1.5, specularIntensity: 1, ior: 1.5 });
  const base = (o.base || 0.03).toFixed(3), edge = (o.edge || 0.5).toFixed(3), tint = rgb(o.tint || '#bfe9ee').map(v => v.toFixed(3)).join(',');
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `vec3 gsp=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
float gfr=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),2.4);float ga0=${base}+gfr*${edge};
float ga=clamp(ga0+max(gsp.r,max(gsp.g,gsp.b)),0.,.96);gl_FragColor=vec4((gsp+vec3(${tint})*ga0)/max(ga,.001),ga);`);
  };
  m.customProgramCacheKey = () => 'glass' + base + edge + tint;
  return m;
}
const FR_VS = 'varying float f;void main(){vec4 p=vec4(position,1.);vec3 no=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;no=mat3(instanceMatrix)*no;\n#endif\np=modelViewMatrix*p;vec3 n=normalize(normalMatrix*no);f=1.-abs(dot(n,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}';
function haloMat(col, a, pw = 2.2, base = 0.06) {
  return new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(col) }, a: { value: a } }, vertexShader: FR_VS, fragmentShader: `uniform vec3 c;uniform float a;varying float f;void main(){gl_FragColor=vec4(c,a*(pow(f,${pw.toFixed(2)})+${base.toFixed(3)}));}`, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
}
/* 發光點 */
class Dots {
  constructor(scene, max, order = 4, test = true) {
    const g = new THREE.BufferGeometry(), at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(max * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.p = at('position', 3); this.c = at('col', 4); this.s = at('size', 1); this.max = max; this.n = 0; this.g = g;
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { k: { value: 500 } }, transparent: true, depthWrite: false, depthTest: test, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec4 col;attribute float size;uniform float k;varying vec4 c;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(size*k/-m.z,500.);gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.,a=max(0.,1.-d);float h=1.-smoothstep(.1,.36,d);gl_FragColor=vec4(mix(c.rgb,vec3(1.),h*.55),c.a*(a*a*.7+h*.7));}' }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = order; scene.add(this.mesh);
  }
  reset() { this.n = 0; }
  add(p, s, c, a) { if (this.n >= this.max) return; const i = this.n++; this.p.setXYZ(i, p.x, p.y, p.z); this.c.setXYZW(i, c[0], c[1], c[2], a); this.s.setX(i, s); }
  flush(cam) { this.g.setDrawRange(0, this.n); this.mesh.visible = this.n > 0; this.mesh.material.uniforms.k.value = R.h / (2 * Math.tan(cam.fov * Math.PI / 360)); for (const k of ['p', 'c', 's']) this[k].needsUpdate = true; }
}
function rbox(w, h, d, r) {   // 圓角方塊
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d - r, bevelEnabled: true, bevelSize: r * 0.5, bevelThickness: r * 0.5, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(d - r) / 2); return g;
}

/* ═════════ 共用場景：燈光、桌面、鏡頭 ═════════ */
function initGL() {
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(1); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.1; r.autoClear = true;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.localClippingEnabled = true;
  r.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
  R = { r, w: 0, h: 0 };
  const es = new THREE.Scene(); es.background = new THREE.Color('#152b24');
  const pan = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  pan('#fff3da', 9, -3, 8, 4, 9, 1.6); pan('#fff8ea', 5, 5, 5, 6, 2.2, 2.2); pan('#8fe9ff', 3.2, 8, 1, -3, 1.6, 7); pan('#fff6e0', 2.6, -8, 1, 2, 1.2, 6); pan('#ffd9a0', 1.6, 0, -4, 7, 9, 0.8); pan('#bfeee0', 1.6, 0, 3, -9, 10, 1.4);
  const pm = new THREE.PMREMGenerator(r), env = pm.fromScene(es, 0.02).texture; pm.dispose();
  const sg = s => { const [c, g] = cv2(128, 128); g.strokeStyle = '#ffffff'; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(30, 64); g.lineTo(98, 64); if (s === '+') { g.moveTo(64, 30); g.lineTo(64, 98); } g.stroke(); return tex(c); };
  const [bc, bg] = cv2(960, 540), G = bg.createRadialGradient(470, 210, 30, 480, 270, 640); G.addColorStop(0, '#2c5c4b'); G.addColorStop(0.45, '#1d4034'); G.addColorStop(1, '#10231d'); bg.fillStyle = G; bg.fillRect(0, 0, 960, 540);
  SH = { env, bg: tex(bc), sign: { '+': sg('+'), '-': sg('-') }, wood: woodTex('#7a5437', '#3a2413', '#b98a5c'),
    steel: new THREE.MeshStandardMaterial({ color: '#c3ccd0', metalness: 0.9, roughness: 0.28 }), brass: new THREE.MeshStandardMaterial({ color: '#d9ab52', metalness: 0.9, roughness: 0.27 }),
    black: new THREE.MeshStandardMaterial({ color: '#262f2f', metalness: 0.2, roughness: 0.45 }), box: new THREE.MeshStandardMaterial({ color: '#5a7a78', metalness: 0.45, roughness: 0.42 }) };
}
function stage(o) {
  const scene = new THREE.Scene(); scene.background = SH.bg; scene.environment = SH.env; scene.environmentIntensity = o.env || 0.75;
  const key = new THREE.DirectionalLight('#fff0d8', o.key || 2.4); key.position.set(-4, 9, 7); key.castShadow = !!o.table; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 26 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.025; key.shadow.radius = 4;
  const rim = new THREE.DirectionalLight('#7fdcff', 1.3); rim.position.set(6, 4, -7);
  scene.add(key, rim, new THREE.HemisphereLight('#b5ddd0', '#2c1d12', 0.55));
  if (o.table) {   // 桌面在 y = 0
    const t = SH.wood.clone(); t.repeat.set(2.4, 1); t.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.BoxGeometry(24, 0.4, 7.4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.02 })); m.position.set(0, -0.2, 0.7); m.receiveShadow = true; scene.add(m);
  }
  return scene;
}
function add(sc, g, m, x = 0, y = 0, z = 0, sh = true) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; sc.add(o); return o; }
/* 可以拖曳的鏡頭：繞著 t 轉，yaw/pitch 是「轉多少」，limits 限制範圍 */
function rig(o) { const cam = new THREE.PerspectiveCamera(o.fov || 26, W / H, 0.1, 80); return Object.assign({ cam, uy: 0, up: 0, home: 0 }, o); }
function aim(g, d = g.d, t = g.t) {
  const y = g.yaw + g.uy, p = g.pitch + g.up;
  g.cam.position.set(t.x + Math.sin(y) * Math.cos(p) * d, t.y + Math.sin(p) * d, t.z + Math.cos(y) * Math.cos(p) * d); g.cam.lookAt(t); g.cam.updateMatrixWorld();
}
/* 畫一張 3D，貼到 2D 畫布 */
function blit(c, scene, cam) { R.r.setViewport(0, 0, R.w, R.h); R.r.setScissorTest(false); R.r.render(scene, cam); c.drawImage(R.r.domElement, 0, 0, R.w, R.h, 0, 0, W, H); }

/* ═════════ 文字 ═════════ */
const FONT = z => `bold ${z}px "Noto Sans TC","JetBrains Mono",sans-serif`;
function wrap(c, s, max) {   // 太長就換行，不縮字；英文在空格斷、中文逐字斷
  const out = []; let l = '';
  for (const w of s.match(/[\x21-\x7e₀-₉−→]+\s*|./gu) || []) { if (l && c.measureText((l + w).trimEnd()).width > max) { out.push(l.trimEnd()); l = w.trimStart(); } else l += w; }
  if (l.trim()) out.push(l.trimEnd()); return out;
}
/* 文字牌：y 是第一行的基線；回傳總高度 */
function label(c, s, x, y, col = COL.soft, align = 'center', max = 900, plate = true, z = LS) {
  c.font = FONT(z); const ls = wrap(c, s, max), w = Math.max(...ls.map(q => c.measureText(q).width)), lh = z * 1.34;
  const l = clamp(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, 14, W - 14 - w); y = clamp(y, z + 6, H - 12 - lh * (ls.length - 1));
  if (plate) { c.fillStyle = 'rgba(13,32,26,.84)'; c.beginPath(); c.roundRect(l - 8, y - z * 0.98, w + 16, lh * ls.length + z * 0.04, 8); c.fill(); }
  c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; ls.forEach((q, i) => c.fillText(q, align === 'center' ? l + (w - c.measureText(q).width) / 2 : l, y + i * lh)); return lh * ls.length;
}
function toPx(p, cam) { v3.copy(p).project(cam); return { x: (v3.x + 1) / 2 * W, y: (1 - v3.y) / 2 * H }; }
function lead(c, a, x, y) { c.strokeStyle = 'rgba(246,243,234,.6)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(x, y); c.stroke(); c.fillStyle = COL.white; c.beginPath(); c.arc(a.x, a.y, 3.2, 0, 7); c.fill(); }
function tag(c, cam, s, p, dx, dy, col) { const q = toPx(p, cam), x = q.x + dx, y = q.y + dy; lead(c, q, x, y + (dy > 0 ? -LS * 0.9 : 6)); label(c, s, x, y, col); }
/* 桌面上的名稱：兩排，跟著器材走 */
const under = (c, cam, s, x, z, row, col, dx = 0) => label(c, s, toPx(v2.set(x, 0, z), cam).x + dx, row ? H - 13 : H - 13 - LS * 1.42, col);
function zoneOf(cam, a, b) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < 8; i++) { const q = toPx(v2.set(i & 1 ? a[0] : b[0], i & 2 ? a[1] : b[1], i & 4 ? a[2] : b[2]), cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
  x0 = Math.max(6, x0 - 8); y0 = Math.max(6, y0 - 8); return { x: x0, y: y0, w: Math.min(W - 6, x1 + 8) - x0, h: Math.min(H - 6, y1 + 8) - y0 };
}
/* 圓形放大鏡、方形特寫：另一個小場景 */
function sub(scene, cam, pw, ph) { R.r.setViewport(0, 0, pw, ph); R.r.setScissor(0, 0, pw, ph); R.r.setScissorTest(true); R.r.render(scene, cam); R.r.setScissorTest(false); }
function lens(c, x, y, r, k, scene, cam) {
  if (k < 0.01) return; const s = Math.min(R.h, Math.ceil(r * 2 * R.w / W)); sub(scene, cam, s, s);
  c.save(); c.globalAlpha = k; c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.drawImage(R.r.domElement, 0, R.h - s, s, s, x - r, y - r, r * 2, r * 2); c.restore();
  const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#fff3cf'); g.addColorStop(0.5, '#b98c3c'); g.addColorStop(1, '#f2d27e'); c.strokeStyle = g; c.lineWidth = 7; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore();
}

/* ═════════ 共用器材 ═════════ */
const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(p => V2(Math.max(0, p[0]), p[1])), seg);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...o });
const mesh = (sc, g, m, x = 0, y = 0, z = 0, ord = 0) => { const o = add(sc, g, m, x, y, z, false); o.renderOrder = ord; return o; };
/* 玻璃殼：先畫後壁、再畫裡面的東西、最後畫前壁 */
function shell(sc, g, ord = 1, o = {}) { const a = mesh(sc, g, glassMat(THREE.BackSide, { base: 0.03, edge: 0.3, ...o }), 0, 0, 0, ord), b = mesh(sc, g, glassMat(THREE.FrontSide, { base: 0.03, edge: 0.62, env: 1.6, ...o }), 0, 0, 0, ord + 8); return [a, b]; }
const waterMat = (op = 0.3, col = '#6fbde8') => new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: op, roughness: 0.08, depthWrite: false, envMapIntensity: 0.7 });
const surfMat = (op = 0.4, side = THREE.FrontSide) => new THREE.MeshBasicMaterial({ color: '#a9d8ee', transparent: true, opacity: op, depthWrite: false, side });
/* 桌上的柔和陰影（玻璃本身不投影） */
function soft(sc, x, z, rx, rz = rx, a = 0.5) { const m = mesh(sc, new THREE.PlaneGeometry(rx * 2.6, rz * 2.6), new THREE.MeshBasicMaterial({ map: SH.soft, transparent: true, opacity: a, depthWrite: false }), x, 0.006, z); m.rotation.x = -Math.PI / 2; return m; }
function extras() {
  const [c, g] = cv2(128, 128), q = g.createRadialGradient(64, 64, 8, 64, 64, 64); q.addColorStop(0, 'rgba(18,10,6,1)'); q.addColorStop(0.55, 'rgba(18,10,6,.65)'); q.addColorStop(1, 'rgba(18,10,6,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); SH.soft = tex(c);
  SH.cork = std('#a97a4a', { roughness: 0.85 }); SH.copper = std('#d8875a', { metalness: 0.95, roughness: 0.25 }); SH.rubber = std('#5b3a34', { roughness: 0.6 });
  SH.iron = std('#5d666a', { metalness: 0.75, roughness: 0.42 }); SH.rim = new THREE.MeshPhysicalMaterial({ color: '#dff3f2', transparent: true, opacity: 0.5, roughness: 0.08, depthWrite: false, envMapIntensity: 1.6 });
  SH.stick = std('#d3a469', { roughness: 0.8 }); SH.wd = std('#d2a27a', { map: SH.wood, roughness: 0.5 }); SH.merc = std('#e6ebef', { metalness: 0.82, roughness: 0.16, envMapIntensity: 1.7, emissive: '#7d868d', emissiveIntensity: 0.28 });
}
/* 倒扣或直立的試管、集氣瓶。原點在管口中心，管身往 +y。液體用兩個水平切面切出來，所以傾斜時液面仍是水平 */
function tubeGeo(r, len, dome) { const a = []; if (dome) for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI / 2; a.push([Math.sin(t) * r, len - r + Math.cos(t) * r]); } else a.push([0, len], [r - 0.1, len], [r - 0.03, len - 0.025], [r, len - 0.1]); a.push([r, len * 0.5], [r, 0.001]); return a; }
function vessel(sc, r, ir, len, o = {}) {
  const g = new THREE.Group(); sc.add(g); shell(g, lathe(tubeGeo(r, len, !o.flat), 56), 2);
  const lip = mesh(g, new THREE.TorusGeometry(r + 0.012, 0.022, 10, 56).rotateX(Math.PI / 2), SH.rim, 0, 0, 0, 11), th = (r - ir);
  const inner = lathe([...tubeGeo(ir, len - th, !o.flat).map(p => [p[0], Math.max(p[1], 0.004)]), [0, 0.004]], 48), V = { g, lip, liq: [] };
  /* 一層液體：body＝看得到的側面，cap＝切開的面（從缺口看進去的背面，塗成液面） */
  V.layer = (body, cap, ord) => { const pl = [new THREE.Plane(V3(0, -1, 0), 0), new THREE.Plane(V3(0, 1, 0), 0)]; [body, cap].forEach(m => { m.clippingPlanes = pl; }); cap.side = THREE.BackSide; const a = mesh(g, inner, cap, 0, 0, 0, ord), b = mesh(g, inner, body, 0, 0, 0, ord + 1); const q = { pl, set(lo, hi) { const on = hi > lo + 1e-4; a.visible = b.visible = on; pl[0].constant = hi; pl[1].constant = -lo; } }; V.liq.push(q); return q; };
  V.put = (t, z = 0) => { g.position.set(PX(t.x), PY(t.y), z); g.rotation.z = -(t.a || 0); };
  if (o.marks) for (let k = 1; k <= o.marks; k++) { const m = mesh(g, new THREE.TorusGeometry(r + 0.003, 0.006, 6, 20, k % 2 ? 0.9 : 0.55).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f6f3ea', transparent: true, opacity: 0.7, depthWrite: false }), 0, len - 0.2 - k * (len - 0.4) / (o.marks + 1), 0, 12); m.rotation.y = -1.9; }
  /* 燒完氫氣後管壁的小水珠 */
  V.dew = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#d8f0fb', roughness: 0.05, transparent: true, opacity: 0.85, envMapIntensity: 2 }), 60); V.dew.renderOrder = 9; V.dew.frustumCulled = false; g.add(V.dew);
  for (let i = 0; i < 60; i++) { const a = labH(i + 3) * 6.28, s = 0.012 + labH(i) * 0.016; V.dew.setMatrixAt(i, m1.compose(v1.set(Math.cos(a) * ir, 0.2 + labH(i + 11) * (len - 0.45), Math.sin(a) * ir), q1.identity(), v2.set(s, s * 1.25, s))); }
  V.setDew = k => { V.dew.visible = k > 0.02; V.dew.count = Math.ceil(60 * k); }; V.setDew(0); return V;
}
/* 汞的液面：切開的背面改用朝上的法線，才像鏡面 */
function mercCap() { const m = SH.merc.clone(); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);'); }; m.customProgramCacheKey = () => 'mcap'; return m; }
const levelPx = (t, A) => t.y + labLevel(t.shape, t.a || 0, A);   // 液面在畫布座標的高度（面積守恆，沿用原本的算法）
/* 玻璃水槽 */
function tank(sc, x0, x1, y0, y1, zd, wl) {
  const w = x1 - x0, h = y1 - y0, X = (x0 + x1) / 2, Y = (y0 + y1) / 2, t = 0.05;
  mesh(sc, new THREE.BoxGeometry(w, h, t), glassMat(THREE.FrontSide, { base: 0.05 }), X, Y, -zd, 1); [x0, x1].forEach(x => mesh(sc, new THREE.BoxGeometry(t, h, zd * 2), glassMat(THREE.FrontSide, { base: 0.09 }), x, Y, 0, 2)); mesh(sc, new THREE.BoxGeometry(w, t, zd * 2), glassMat(THREE.FrontSide, { base: 0.14 }), X, y0 + t / 2, 0, 1); mesh(sc, new THREE.BoxGeometry(w, h, t), glassMat(THREE.FrontSide, { base: 0.03, env: 1.2 }), X, Y, zd, 13);
  const bar = (l, ax, x, y, z, ord) => { const g = new THREE.CapsuleGeometry(0.03, l, 5, 10); if (ax === 'x') g.rotateZ(Math.PI / 2); if (ax === 'z') g.rotateX(Math.PI / 2); mesh(sc, g, SH.rim, x, y, z, ord); };
  [y0 + 0.03, y1].forEach(y => { [-zd, zd].forEach(z => bar(w, 'x', X, y, z, z > 0 ? 14 : 1)); [x0, x1].forEach(x => bar(zd * 2, 'z', x, y, 0, 3)); }); [x0, x1].forEach(x => [-zd, zd].forEach(z => bar(h, 'y', x, Y, z, z > 0 ? 14 : 1)));
  const wt = mesh(sc, new THREE.BoxGeometry(w - 0.06, wl - y0 - 0.05, zd * 2 - 0.06), waterMat(0.24), X, (wl + y0 + 0.05) / 2, 0, 12), sf = mesh(sc, new THREE.PlaneGeometry(w - 0.06, zd * 2 - 0.06), surfMat(0.3), X, wl, 0, 4); sf.rotation.x = -Math.PI / 2; return { wt, sf };
}
/* 火焰：面向鏡頭，底部圓弧、包住燈芯，下面偏藍 */
const FL_FS = `uniform float t,k,s,b;uniform vec3 cA,cB;varying vec2 u;void main(){float y=u.y;float x=u.x-(sin(t*5.+s+y*4.)*.10+sin(t*9.1+s*2.+y*8.)*.05)*y;
float w=pow(y+.015,.44)*pow(max(1.-y,0.),.8)*1.35+1e-4;float d=abs(x)/w;float a=smoothstep(1.,.5,d)*smoothstep(0.,.05,y);float c=smoothstep(.95,.15,d+y*.45);
vec3 col=mix(cA,cB,c);col=mix(vec3(.25,.5,1.),col,mix(smoothstep(.02,.34,y),1.,1.-b));gl_FragColor=vec4(col,a*k*mix(.45+.55*smoothstep(.05,.4,y),1.,1.-b));}`;
class Flame {
  constructor(sc, w, h, o = {}) { this.u = { t: { value: 0 }, k: { value: 1 }, s: { value: o.seed || 1 }, b: { value: o.blue === undefined ? 1 : o.blue }, cA: { value: V3(...(o.a || [1, 0.5, 0.12])) }, cB: { value: V3(...(o.b || [1, 0.94, 0.66])) } }; const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0);
    this.m = mesh(sc, g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 u;void main(){u=vec2(uv.x*2.-1.,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: FL_FS }), 0, 0, 0, 20); this.m.visible = false; }
  set(p, k, cam, sc = 1) { this.m.visible = k > 0.02; if (!this.m.visible) return; this.m.position.copy(p); this.u.t.value = T; this.u.k.value = Math.min(1, k * 1.4); this.m.scale.set(sc * (0.55 + 0.45 * k), sc * (0.35 + 0.65 * k), 1); this.m.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); }
}
/* 酒精燈：燈芯一路泡進酒精；燈帽、火柴盒放在旁邊。狀態用 labLampNew 那一份 */
class Lamp {
  constructor(sc, st, z, cz) {
    const g = this.g = new THREE.Group(), x = PX(st.x); g.position.set(x, 0, z); sc.add(g); this.z = z; soft(sc, x, z, 0.62);
    const body = [[0, 0.02], [0.4, 0.02], [0.5, 0.07], [0.6, 0.24], [0.58, 0.4], [0.46, 0.6], [0.28, 0.76], [0.19, 0.84], [0.19, 0.98]];
    const cr = new THREE.SplineCurve(body.slice(1).map(p => V2(...p))).getPoints(48).map(p => [p.x, p.y]); shell(g, lathe([[0, 0.02], ...cr], 56), 1);
    const al = cr.filter(p => p[1] < 0.42).map(p => [p[0] - 0.035, p[1] + 0.025]), top = al[al.length - 1]; mesh(g, lathe([[0, 0.045], ...al], 48), waterMat(0.26, '#a9d5e6'), 0, 0, 0, 4); const s = mesh(g, new THREE.CircleGeometry(top[0], 48), surfMat(0.45), 0, top[1], 0, 3); s.rotation.x = -Math.PI / 2;
    add(g, new THREE.CylinderGeometry(0.2, 0.2, 0.1, 40), std('#e8e3d6', { roughness: 0.35 }), 0, 1.02, 0); add(g, new THREE.CylinderGeometry(0.085, 0.1, 0.16, 28), SH.brass, 0, 1.14, 0);
    const wk = std('#efe8d6', { roughness: 0.95 }); add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 1.3, 0), V3(0, 0.9, 0), V3(0.03, 0.55, 0.02), V3(-0.05, 0.3, 0.03), V3(0.12, 0.1, 0.05), V3(0.3, 0.07, 0)]), 50, 0.045, 10), wk); this.tip = std('#efe8d6', { roughness: 0.95 }); add(g, new THREE.CylinderGeometry(0.055, 0.05, 0.12, 14), this.tip, 0, 1.32, 0);
    this.cap = new THREE.Group(); sc.add(this.cap); const cg = lathe([[0, 0.55], [0.08, 0.545], [0.2, 0.48], [0.235, 0.36], [0.235, 0]], 40); mesh(this.cap, cg, new THREE.MeshPhysicalMaterial({ color: '#d5e8ea', roughness: 0.45, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }), 0, 0, 0, 12); mesh(this.cap, new THREE.TorusGeometry(0.235, 0.018, 8, 40).rotateX(Math.PI / 2), SH.rim, 0, 0.01, 0, 13); this.cz = cz;
    const bx = new THREE.Group(); bx.position.set(PX(st.box), 0.12, cz); bx.rotation.y = -0.25; sc.add(bx); add(bx, rbox(0.62, 0.2, 0.4, 0.02), std('#b8453a', { roughness: 0.7 })); add(bx, new THREE.BoxGeometry(0.56, 0.13, 0.03), std('#4a3426', { roughness: 0.95 }), 0, 0, 0.215); const lb = add(bx, new THREE.PlaneGeometry(0.4, 0.24), std('#f1e2b8', { roughness: 0.8 }), 0, 0.107, 0, false); lb.rotation.x = -Math.PI / 2;
    this.fl = new Flame(sc, 0.62, 0.98, { seed: 1.3 }); this.li = new THREE.PointLight('#ffb063', 0, 5, 1.7); this.li.position.set(x, 1.9, z + 0.25); sc.add(this.li); this.mt = new Match(sc);
  }
  update(st, cam) {
    const k = st.on ? st.on : st.match > 0.62 ? clamp((st.match - 0.62) / 0.2, 0, 1) : 0, e = ease(clamp(st.cap, 0, 1)), x = PX(st.x);
    this.cap.position.set(lerp(x, PX(st.capX), e), lerp(0.9, 0.01, e) + Math.sin(Math.PI * e) * 0.95, lerp(this.z, this.cz, e)); this.tip.color.set(k > 0 || this.used ? '#2b2522' : '#efe8d6'); if (k > 0) this.used = 1;
    this.fl.set(v1.set(x, 1.25, this.z + 0.02), k, cam); this.li.intensity = k * (5 + 0.5 * Math.sin(T * 13)); this.mt.update(st.match, V3(PX(st.box), 0.25, this.cz), V3(x, 1.38, this.z), cam); return k > 0;
  }
}
/* 火柴：從火柴盒擦亮 → 移到目標 → 點著後拿開 */
class Match {
  constructor(sc) { const g = this.g = new THREE.Group(); sc.add(g); const s = add(g, new THREE.BoxGeometry(0.05, 0.05, 0.8), SH.stick, 0, 0, 0.42); s.castShadow = true; this.hd = std('#b8322a', { roughness: 0.8 }); add(g, new THREE.SphereGeometry(0.048, 14, 10), this.hd).scale.set(1, 1, 1.4); this.fl = new Flame(sc, 0.24, 0.42, { seed: 3.1 }); g.rotation.set(0.42, 0.75, 0); }
  update(m, a, b, cam) { const on = m >= 0; this.g.visible = on; if (!on) { this.fl.m.visible = false; return; } const p = m < 0.25 ? ease(m / 0.25) * 0.2 : m < 0.62 ? lerp(0.2, 1, ease((m - 0.25) / 0.37)) : 1, q = m > 0.7 ? ease((m - 0.7) / 0.3) : 0;
    const P = V3(lerp(a.x, b.x, p) + q * 0.5, lerp(a.y, b.y, p) + Math.sin(Math.PI * p) * 0.35 + q * 0.2, lerp(a.z, b.z, p) + Math.sin(Math.PI * p) * 0.6 + q * 1.3); this.g.position.copy(P); this.g.scale.setScalar(Math.max(0.01, 1 - Math.max(0, q - 0.6) * 2.5)); this.hd.color.set(m > 0.2 ? '#2b2522' : '#b8322a'); this.fl.set(P, m > 0.16 ? 1 - clamp(q * 2.2, 0, 1) : 0, cam); }
}
/* 線香（木條）：S = {x, y, a, st: 0 沒點／1 燃燒／2 帶火星, flare} */
class Splint {
  constructor(sc) { const g = this.g = new THREE.Group(); sc.add(g); add(g, new THREE.BoxGeometry(1.36, 0.05, 0.07), SH.stick, 0.78, 0, 0); this.ch = std('#8a6a44', { roughness: 0.95 }); add(g, new THREE.BoxGeometry(0.16, 0.055, 0.075), this.ch, 0.07, 0, 0); this.em = std('#30221b', { emissive: '#ff5a18', emissiveIntensity: 0 }); add(g, new THREE.SphereGeometry(0.042, 14, 10), this.em); this.fl = new Flame(sc, 0.32, 0.56, { seed: 3.3 }); this.li = new THREE.PointLight('#ffb063', 0, 3, 1.8); sc.add(this.li); }
  update(S, z, cam, dots) { const rest = sstep(385, 440, S.y), Z = lerp(z, 1.25, rest); this.g.position.set(PX(S.x), Math.max(PY(S.y), 0.04), Z); const d = v1.set(Math.cos(S.a), -Math.sin(S.a) * (1 - rest), 0.62 * Math.abs(Math.cos(S.a)) * (1 - rest * 0.7)).normalize(); this.g.quaternion.setFromUnitVectors(v2.set(1, 0, 0), d);
    const f = S.st === 1 ? S.flare || 1 : 0; this.fl.set(v1.copy(this.g.position).add(v2.set(0, -0.03, 0.02)), f > 0 ? Math.min(1, f) : 0, cam, Math.max(1, f)); this.li.position.copy(this.g.position).y += 0.3; this.li.intensity = f * 1.6; if (S.st) this.used = 1; this.ch.color.set(S.st || this.used ? '#241c17' : '#8a6a44');
    const gl = S.st === 2 ? 0.75 + 0.25 * Math.sin(T * 9) : 0; this.em.emissiveIntensity = gl * 5; if (gl) dots.add(this.g.position, 0.42, rgb('#ff6a2a'), 0.8 * gl); return S.st > 0; }
}
/* 護目鏡：放在桌上；戴上時往鏡頭靠近、淡出 */
class Goggles {
  constructor(sc, x, z) { this.x = x; this.z = z; const g = this.g = new THREE.Group(); sc.add(g); this.ms = []; const M = m => { m.transparent = true; this.ms.push([m, m.opacity]); return m; };
    const s = new THREE.Shape(); s.moveTo(-0.1, 0.19); s.bezierCurveTo(-0.2, 0.3, -0.62, 0.3, -0.62, 0.02); s.bezierCurveTo(-0.62, -0.3, -0.16, -0.32, -0.08, -0.06); s.quadraticCurveTo(0, 0.02, 0.08, -0.06); s.bezierCurveTo(0.16, -0.32, 0.62, -0.3, 0.62, 0.02); s.bezierCurveTo(0.62, 0.3, 0.2, 0.3, 0.1, 0.19); s.quadraticCurveTo(0, 0.15, -0.1, 0.19); [-1, 1].forEach(k => { const h = new THREE.Path(); h.absellipse(k * 0.33, 0.005, 0.22, 0.175, 0, Math.PI * 2); s.holes.push(h); }); const fr = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, curveSegments: 40 }); add(g, fr, M(std('#2f7f8f', { roughness: 0.4 })), 0, 0, -0.1);
    const lm = M(new THREE.MeshPhysicalMaterial({ color: '#a8ecfa', opacity: 0.55, roughness: 0.04, envMapIntensity: 2.2, depthWrite: false })); [-1, 1].forEach(k => { const ln = add(g, new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), lm, k * 0.33, 0.005, 0.07, false); ln.scale.set(0.23, 0.185, 0.05); }); const st = add(g, new THREE.TorusGeometry(0.58, 0.045, 8, 48, Math.PI).rotateX(-Math.PI / 2), M(std('#1f2c30', { roughness: 0.7 })), 0, 0, -0.08); st.scale.set(1, 2, 0.75); this.sh = soft(sc, x, z, 0.55, 0.4, 0.4); }
  update(p) { const e = ease(clamp(p, 0, 1)); this.g.visible = this.sh.visible = p < 0.99; this.g.position.set(lerp(this.x, 0, e), lerp(0.31, 2.2, e), lerp(this.z, 7.5, e)); this.g.rotation.set(-0.2 * (1 - e), 0.22 * (1 - e), 0); this.ms.forEach(([m, o]) => { m.opacity = o * (1 - sstep(0.55, 1, e)); }); this.sh.material.opacity = 0.4 * (1 - e); }
}
/* 鐵架：底座、直柱 */
function stand(sc, x, z, h) { add(sc, rbox(1.1, 0.1, 0.75, 0.04), SH.iron, x, 0.06, z + 0.12); add(sc, new THREE.CylinderGeometry(0.045, 0.045, h, 20), SH.steel, x, h / 2 + 0.1, z); add(sc, new THREE.SphereGeometry(0.05, 16, 12), SH.steel, x, h + 0.1, z); }
function rod(sc, a, b, r, m) { const o = add(sc, new THREE.CylinderGeometry(r, r, a.distanceTo(b), 18), m); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(UP, v1.copy(b).sub(a).normalize()); return o; }
function clampArm(sc, px, pz, x, y, r = 0.24) { const a = V3(px, y, pz); add(sc, new THREE.BoxGeometry(0.17, 0.2, 0.2), SH.brass, px, y, pz); rod(sc, a, V3(x, y, -r - 0.02), 0.035, SH.steel); const j = add(sc, new THREE.TorusGeometry(r, 0.035, 10, 36, Math.PI * 1.25).rotateZ(-Math.PI * 0.125).rotateX(-Math.PI / 2), SH.steel, x, y, 0); add(sc, new THREE.TorusGeometry(r - 0.025, 0.03, 8, 36, Math.PI * 1.15).rotateZ(-Math.PI * 0.075).rotateX(-Math.PI / 2), SH.cork, x, y, 0); return j; }
function rack(sc, xs, y, z) { const x0 = Math.min(...xs) - 0.42, x1 = Math.max(...xs) + 0.42, w = x1 - x0, X = (x0 + x1) / 2, s = new THREE.Shape(); s.moveTo(-w / 2, -0.32); s.lineTo(w / 2, -0.32); s.lineTo(w / 2, 0.32); s.lineTo(-w / 2, 0.32); s.closePath(); xs.forEach(x => { const h = new THREE.Path(); h.absarc(x - X, 0, 0.235, 0, 7); s.holes.push(h); }); const g = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, curveSegments: 28 }); g.rotateX(-Math.PI / 2); add(sc, g, SH.wd, X, y, z); add(sc, rbox(w, 0.09, 0.66, 0.02), SH.wd, X, 0.05, z); [x0 + 0.07, x1 - 0.07].forEach(x => add(sc, rbox(0.09, y, 0.4, 0.02), SH.wd, x, y / 2, z)); }
/* 氣泡（所有畫面共用一種） */
class Bubs {
  constructor(sc, n, ord = 10) { this.m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), haloMat('#e9fbff', 0.95, 1.6, 0.16), n); this.m.frustumCulled = false; this.m.renderOrder = ord; this.max = n; sc.add(this.m); this.a = []; }
  step(dt, top) { this.a = this.a.filter(b => { b.y += dt * (b.v || 1.5); b.x += Math.sin(b.y * 14 + b.r * 99) * 0.08 * dt; return b.y < top(b) - b.r; }); let i = 0; for (const b of this.a) { if (i >= this.max) break; this.m.setMatrixAt(i++, m1.compose(v1.set(b.x, b.y, b.z), q1.identity(), v2.setScalar(b.r))); } this.m.count = i; this.m.instanceMatrix.needsUpdate = true; return i > 0; }
}
const rnd = (a = 1) => (Math.random() - 0.5) * a;
/* 沿著平面曲線掃出來、粗細會變的管子（曲頸瓶） */
function sweep(path, n = 90, seg = 40) { const P = [], I = []; for (let i = 0; i <= n; i++) { const [x, y, r] = path(i / n), a = path(Math.max(0, i / n - 0.004)), b = path(Math.min(1, i / n + 0.004)); let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; for (let j = 0; j <= seg; j++) { const t = j / seg * Math.PI * 2; P.push(x - ty * Math.cos(t) * r, y + tx * Math.cos(t) * r, Math.sin(t) * r); if (i < n && j < seg) { const k = i * (seg + 1) + j; I.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
const pipe = (sc, pts, r, m, seg = 120, ord = 0, sh = true) => { const cv = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(...p)), false, 'centripetal'), o = add(sc, new THREE.TubeGeometry(cv, seg, r, 14), m, 0, 0, 0, sh); o.renderOrder = ord; o.userData.cv = cv; return o; };
/* 放大鏡裡的原子：球＋元素符號 */
const ATOM = { H: ['#f6f3ea', 0.25], O: ['#55e9ff', 0.4], Hg: ['#c9d1d6', 0.44], Fe: ['#c9a27e', 0.5] };
class Micro {
  constructor(counts) { this.sc = stage({ env: 0.8, key: 2.2 }); this.cam = new THREE.PerspectiveCamera(24, 1, 0.1, 40); this.cam.position.set(0, 0, 10.6); this.cam.lookAt(0, 0, 0); this.cam.updateMatrixWorld(); this.p = {};
    for (const k in counts) { const [c, g] = cv2(128, 128); g.fillStyle = '#10231d'; g.font = `bold ${k.length > 1 ? 74 : 92}px "JetBrains Mono","Noto Sans TC",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k, 64, 70); const tx = tex(c), m = new THREE.MeshPhysicalMaterial({ color: ATOM[k][0], roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2, metalness: k === 'Hg' ? 0.45 : 0 }); this.p[k] = Array.from({ length: counts[k] }, () => { const o = add(this.sc, new THREE.SphereGeometry(ATOM[k][1], 32, 22), m, 0, 0, 0, false), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); s.scale.setScalar(ATOM[k][1] * 1.35); s.renderOrder = 3; this.sc.add(s); return { o, s }; }); } }
  /* list：{el, x, y}，單位 px（放大鏡半徑約 90 px） */
  set(list) { const n = {}; for (const k in this.p) this.p[k].forEach(q => { q.o.visible = q.s.visible = false; }); list.forEach(a => { const i = n[a.el] = (n[a.el] === undefined ? 0 : n[a.el] + 1), q = this.p[a.el][i], r = ATOM[a.el][1]; q.o.visible = q.s.visible = true; q.o.position.set(a.x / 40, -a.y / 40, a.el === 'H' ? 0.22 : 0); q.s.position.copy(q.o.position).addScaledVector(v3.copy(this.cam.position).sub(q.o.position).normalize(), r * 1.02); }); }
}
const kin = L => LABS[L].cur ? LABS[L].cur.n : '';

/* ═════════ 一、拉瓦節拆開水（1783） ═════════
   曲頸瓶（水 → 水蒸氣）→ 爐子裡燒紅的鐵槍管 → 泡在冷水裡的銅蛇管 → 雙口瓶接住凝結的水 → 排水集氣。
   3Fe + 4H₂O → Fe₃O₄ + 4H₂：氧留在鐵上，氫氣跑出來，所以這裡收集不到氧氣。 */
const F = { x0: -2.025, x1: 0.825, ox0: -1.675, ox1: 0.475, oy0: 1.75, oy1: 3.3, top: 3.625, z: 0.9 };
const barY = x => PY(lvBarrelY(x * 80 + 480));
/* 曲頸瓶的中心線和粗細：圓瓶身 → 往上收成頸 → 彎過去斜斜往下，插進槍管 */
const RT = { x: PX(136), y: PY(210), r: 0.525 };
function retort(u) {
  const yT = RT.y + 0.485, s = u / 0.42 * (RT.r + 0.485), br = a => Math.sqrt(Math.max(0, RT.r ** 2 - (a - RT.r) ** 2));
  if (u < 0.42) { const a = br(s), b = 0.2 * sstep(RT.r, RT.r + 0.485, s); return [RT.x, RT.y - RT.r + s, Math.max(0.001, Math.max(a, b))]; }
  const t = (u - 0.42) / 0.58, q = 1 - t, P = [[RT.x, yT], [RT.x + 0.02, yT + 0.52], [RT.x + 0.75, yT + 0.3], [PX(292), barY(PX(292))]], w = [q * q * q, 3 * q * q * t, 3 * q * t * t, t * t * t];
  return [P.reduce((a, p, i) => a + p[0] * w[i], 0), P.reduce((a, p, i) => a + p[1] * w[i], 0), lerp(0.2, 0.075, Math.pow(t, 0.6))];
}
function bbox(w, h, d) { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) u.setXY(i, u.getX(i) * S[i >> 2][0], u.getY(i) * S[i >> 2][1]); return g; }
const lv = { id: 'lv', loupe: 0, sg: 0,
  build() {
    const s = this.scene = stage({ table: 1, env: 0.75 }); this.g = rig({ t: V3(0.12, 2.16, 0), d: 15.6, yaw: 0.06, pitch: 0.15 }); aim(this.g); const L = LABS.lv;
    /* 鐵圈、石棉心網、曲頸瓶 */
    stand(s, PX(52), -0.35, 3.1); const ry = PY(LV.GZ) - 0.06; add(s, new THREE.BoxGeometry(0.17, 0.2, 0.2), SH.brass, PX(52), ry, -0.35); rod(s, V3(PX(52), ry, -0.35), V3(RT.x - 0.42, ry, -0.12), 0.035, SH.steel); add(s, new THREE.TorusGeometry(0.46, 0.035, 10, 56).rotateX(Math.PI / 2), SH.steel, RT.x, ry, 0);
    const [gc, gg] = cv2(256, 256); gg.strokeStyle = '#aab3b5'; gg.lineWidth = 3; for (let i = 4; i < 256; i += 11) { gg.beginPath(); gg.moveTo(i, 0); gg.lineTo(i, 256); gg.moveTo(0, i); gg.lineTo(256, i); gg.stroke(); } gg.fillStyle = '#ded8c8'; gg.beginPath(); gg.arc(128, 128, 72, 0, 7); gg.fill();
    const gz = add(s, new THREE.PlaneGeometry(1.1, 1.1), std('#ffffff', { map: tex(gc), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7, metalness: 0.2 }), RT.x, ry + 0.045, 0); gz.rotation.x = -Math.PI / 2;
    shell(s, sweep(retort, 110, 48), 2, { base: 0.04, edge: 0.7 });
    this.rw = [waterMat(0.36), surfMat(0.55, THREE.BackSide)]; this.rp = new THREE.Plane(V3(0, -1, 0), 0); this.rw.forEach((m, i) => { m.clippingPlanes = [this.rp]; mesh(s, new THREE.SphereGeometry(0.495, 48, 32), m, RT.x, RT.y, 0, 4 - i); });
    this.lamp = new Lamp(s, L.lamp, 0, 0.95);
    /* 磚爐：前面開口，中間有爐柵，上面蓋鐵板 */
    const [bc, b] = cv2(512, 512), [hc, h] = cv2(512, 512); b.fillStyle = '#6d5a4c'; b.fillRect(0, 0, 512, 512); h.fillStyle = '#303030'; h.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 8; r++) for (let q = -1; q < 4; q++) { const x = q * 128 + (r % 2 ? 64 : 0), y = r * 64, k = labH(r * 7 + ((q + (r % 2 ? 4 : 4)) % 4) * 3 + 1); b.fillStyle = `hsl(${11 + k * 9},${42 + k * 12}%,${32 + k * 12}%)`; b.beginPath(); b.roundRect(x + 4, y + 4, 120, 56, 6); b.fill(); h.fillStyle = `rgb(${170 + k * 60},${170 + k * 60},${170 + k * 60})`; h.beginPath(); h.roundRect(x + 5, y + 5, 118, 54, 8); h.fill(); }
    for (let i = 0; i < 2600; i++) { const x = labH(i) * 512, y = labH(i + 0.37) * 512, a = labH(i + 0.7); b.fillStyle = a < 0.5 ? 'rgba(30,14,8,.16)' : 'rgba(255,220,190,.10)'; b.fillRect(x, y, 3, 3); h.fillStyle = 'rgba(0,0,0,.18)'; h.fillRect(x, y, 2, 2); }
    const bt = tex(bc), ht = tex(hc, false); [bt, ht].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 1.3, 1 / 1.3); }); const bm = std('#ffffff', { map: bt, bumpMap: ht, bumpScale: 2.4, roughness: 0.92 });
    const fs = new THREE.Shape([V2(F.x0, 0), V2(F.x1, 0), V2(F.x1, F.top), V2(F.x0, F.top)]), fh = new THREE.Path([V2(F.ox0, F.oy0), V2(F.ox0, F.oy1), V2(F.ox1, F.oy1), V2(F.ox1, F.oy0)]); fs.holes.push(fh); add(s, new THREE.ExtrudeGeometry(fs, { depth: 0.24, bevelEnabled: false }), bm, 0, 0, F.z - 0.24);
    const wd = F.x1 - F.x0, cx = (F.x0 + F.x1) / 2; add(s, bbox(0.3, F.top, 1.56), bm, F.x0 + 0.15, F.top / 2, -0.12); add(s, bbox(0.3, F.top, 1.56), bm, F.x1 - 0.15, F.top / 2, -0.12); add(s, bbox(wd - 0.6, F.top, 0.24), bm, cx, F.top / 2, -F.z + 0.12);
    add(s, new THREE.BoxGeometry(wd - 0.5, 0.1, 1.5), SH.iron, cx, F.oy0 - 0.06, -0.05); add(s, rbox(wd + 0.12, 0.09, 1.92, 0.03), SH.iron, cx, F.top + 0.045, 0); add(s, new THREE.CylinderGeometry(0.4, 0.44, 0.16, 40), SH.iron, cx, F.top + 0.15, -0.1);
    const ir = std('#454c50', { metalness: 0.6, roughness: 0.5 }), bx = (w, hh, x, y) => add(s, new THREE.BoxGeometry(w, hh, 0.06), ir, x, y, F.z + 0.02); bx(F.ox1 - F.ox0 + 0.2, 0.09, cx + 0, F.oy1 + 0.03); bx(F.ox1 - F.ox0 + 0.2, 0.09, cx, F.oy0 - 0.03); bx(0.08, F.oy1 - F.oy0, F.ox0 - 0.03, (F.oy0 + F.oy1) / 2); bx(0.08, F.oy1 - F.oy0, F.ox1 + 0.03, (F.oy0 + F.oy1) / 2);
    add(s, rbox(0.95, 0.72, 0.08, 0.03), ir, cx, 0.72, F.z + 0.03); [0.55, 0.72, 0.89].forEach(y => add(s, new THREE.BoxGeometry(0.56, 0.05, 0.03), std('#171310'), cx, y, F.z + 0.085)); add(s, new THREE.SphereGeometry(0.05, 16, 12), SH.brass, cx + 0.38, 0.72, F.z + 0.12);
    /* 木炭 */
    const n = 110; this.cu = { g: { value: 0 }, t: { value: 0 } }; const cm = std('#26211e', { roughness: 0.95 }); cm.onBeforeCompile = q => { q.uniforms.uG = this.cu.g; q.uniforms.uT = this.cu.t; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute float sd;varying float vS;varying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=sd;vL=position;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uG,uT;varying float vS;varying vec3 vL;').replace('#include <emissivemap_fragment>', 'float gg=uG*(.55+.45*sin(uT*2.6+vS*40.+vL.x*5.))*(.45+.55*fract(vS*7.3));totalEmissiveRadiance+=vec3(1.5,.2+.32*gg,.02)*gg*(.55+.45*sin(vL.y*2.2+vS*20.));'); };
    const cg = new THREE.DodecahedronGeometry(1, 0); cg.setAttribute('sd', new THREE.InstancedBufferAttribute(new Float32Array(n).map((_, i) => labH(i + 5)), 1)); const co = new THREE.InstancedMesh(cg, cm, n); s.add(co);
    for (let i = 0; i < n; i++) { const x = lerp(F.ox0 - 0.05, F.ox1 + 0.05, labH(i + 1)), z = lerp(-0.55, 0.56, labH(i + 40)), hi = Math.max(0.1, barY(x) - 0.3 - F.oy0 - 0.32 * sstep(0, 0.6, z)), k = 0.11 + labH(i + 80) * 0.07; co.setMatrixAt(i, m1.compose(v1.set(x, F.oy0 + 0.06 + hi * Math.pow(labH(i + 120), 0.8), z), q1.setFromEuler(new THREE.Euler(labH(i) * 6, labH(i + 9) * 6, 0)), v2.set(k * 1.25, k * 0.85, k))); }
    this.fl = [[-1.35, -0.3], [-0.95, 0.3], [-0.6, -0.35], [-0.25, 0.32], [0.1, -0.25], [0.3, 0.25]].map(([x, z], i) => ({ p: V3(x, barY(x) - 0.62, z), f: new Flame(s, 0.5, 0.85 + 0.2 * labH(i), { seed: i * 2.1, blue: 0, a: [1, 0.36, 0.06], b: [1, 0.82, 0.35] }) }));
    this.fi = new THREE.PointLight('#ff7a30', 0, 4.2, 1.6); this.fi.position.set(cx, 2.55, 0.5); s.add(this.fi); this.fm = new Match(s);
    /* 鐵槍管：爐子裡那一段會燒紅；兩端用封泥接起來 */
    const [ec, e] = cv2(8, 256); for (let i = 0; i < 256; i++) { const v = 1 - i / 255, k = sstep(0.09, 0.24, v) * (1 - sstep(0.72, 0.86, v)); e.fillStyle = `rgb(${255 * k},${84 * k * k},${14 * k * k})`; e.fillRect(0, i, 8, 1); }
    this.bm = std('#6a7377', { metalness: 0.8, roughness: 0.38, emissive: '#ffffff', emissiveMap: tex(ec), emissiveIntensity: 0 }); const A = V3(PX(LV.X0), barY(PX(LV.X0)), 0), Z = V3(PX(LV.XF), barY(PX(LV.XF)), 0); rod(s, A, Z, 0.14, this.bm); this.bA = A; this.bZ = Z;
    const lute = std('#c2a274', { roughness: 0.95 }), blob = (p, r) => { const o = add(s, new THREE.SphereGeometry(r, 28, 18), lute); o.position.copy(p); o.scale.set(1.15, 1, 1); o.rotation.z = -0.1; }; blob(A, 0.2); blob(Z, 0.19);
    /* 冷卻蛇管：銅管螺旋，泡在冷水裡；出口接雙口瓶 */
    const hx = PX(LV.HX.x), hp = []; hp.push(Z, V3(Z.x + 0.18, Z.y - 0.03, 0), V3(hx - 0.36, 2.5, 0)); for (let a = 0; a <= 36; a++) { const th = Math.PI + a / 36 * 9 * Math.PI; hp.push(V3(hx + Math.cos(th) * 0.32, lerp(2.18, 0.95, a / 36), Math.sin(th) * 0.32)); } hp.push(V3(hx + 0.52, 0.92, 0), V3(hx + 0.74, 0.86, 0), V3(3.02, 0.7, 0), V3(3.02, 0.36, 0)); pipe(s, hp, 0.05, SH.copper, 420, 5);
    const tg = lathe([[0, 0.03], [0.5, 0.03], [0.54, 0.08], [0.54, 2.45], [0.57, 2.48]], 56).translate(hx, 0, 0); shell(s, tg, 2); mesh(s, new THREE.TorusGeometry(0.56, 0.025, 10, 56).rotateX(Math.PI / 2), SH.rim, hx, 2.47, 0, 11); mesh(s, new THREE.CylinderGeometry(0.51, 0.49, 2.2, 48), waterMat(0.25), hx, 1.16, 0, 7); const ts = mesh(s, new THREE.CircleGeometry(0.51, 48), surfMat(0.35), hx, 2.26, 0, 4); ts.rotation.x = -Math.PI / 2; soft(s, hx, 0, 0.6); add(s, new THREE.TorusGeometry(0.06, 0.035, 8, 20).rotateY(Math.PI / 2), SH.rubber, hx + 0.54, 0.915, 0);
    const wx = 3.19; shell(s, lathe([[0, 0.02], [0.3, 0.02], [0.34, 0.06], [0.34, 0.38], [0.29, 0.47], [0.1, 0.5], [0, 0.5]], 48).translate(wx, 0, 0), 2); soft(s, wx, 0, 0.36); [-0.17, 0.17].forEach(d => { mesh(s, new THREE.CylinderGeometry(0.085, 0.085, 0.14, 24, 1, true), SH.rim, wx + d, 0.55, 0, 10); add(s, new THREE.CylinderGeometry(0.085, 0.07, 0.12, 20), SH.cork, wx + d, 0.62, 0); }); this.cw = mesh(s, new THREE.CylinderGeometry(0.31, 0.31, 1, 40), waterMat(0.5), wx, 0.1, 0, 6);
    /* 玻璃導管 → 水槽 → 架子上倒放的集氣瓶 */
    const J = PX(LV.JX), gp = new THREE.MeshPhysicalMaterial({ color: '#d9f0f2', transparent: true, opacity: 0.5, roughness: 0.05, envMapIntensity: 2, depthWrite: false }); pipe(s, [[wx + 0.17, 0.42, 0], [wx + 0.17, 0.8, 0], [wx + 0.17, 1.5, 0], [wx + 0.24, 1.72, 0], [3.6, 1.78, 0], [3.96, 1.76, 0], [4.07, 1.62, 0], [4.08, 1.2, 0], [4.08, 0.4, 0], [4.15, 0.22, 0], [4.35, 0.18, 0], [J - 0.12, 0.19, 0], [J, 0.27, 0], [J, 0.5, 0]], 0.048, gp, 200, 6, false);
    tank(s, PX(790), PX(900), 0.02, PY(330), 0.62, PY(348)); soft(s, PX(845), 0, 0.85, 0.75); const sh = new THREE.Shape([V2(-0.4, -0.5), V2(0.56, -0.5), V2(0.56, 0.5), V2(-0.4, 0.5)]), hh = new THREE.Path(); hh.absarc(0, 0, 0.09, 0, 7); sh.holes.push(hh); const sgm = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false }).rotateX(-Math.PI / 2); add(s, sgm, SH.wd, J, PY(LV.SHELF.y) - 0.07, 0); [[-0.34, 0.42], [0.5, 0.42], [-0.34, -0.42], [0.5, -0.42]].forEach(([x, z]) => add(s, new THREE.BoxGeometry(0.07, 0.36, 0.07), SH.wd, J + x, 0.21, z));
    this.jar = vessel(s, 0.3, 0.27, LV.JH / 80, { flat: 1 }); this.jw = this.jar.layer(waterMat(0.4), surfMat(0.5), 4); this.pl = mesh(s, new THREE.CylinderGeometry(0.42, 0.42, 0.04, 48), SH.rim, 0, 0, 0, 11);
    this.sp = new Splint(s); this.gog = new Goggles(s, PX(92), 1.6); this.dots = new Dots(s, 160, 9); this.bub = new Bubs(s, 120, 9); this.st = [];
    this.pli = new THREE.PointLight('#a8d4ff', 0, 5, 1.6); s.add(this.pli); this.mic = new Micro({ Fe: 3, O: 4, H: 8 });
    /* 特寫：反應前後的鐵片捲 */
    const c2 = this.cl = stage({ env: 0.85, key: 2.4 }); this.cc = new THREE.PerspectiveCamera(19, 3.7, 0.1, 40); this.cc.position.set(0, 2.1, 6.0); this.cc.lookAt(0, 0.52, 0); this.cc.updateMatrixWorld();
    const roll = (x, m) => { const N = 170, at = (i, o) => { const t = i / N, a = t * Math.PI * 2 * 3.4 + 0.6, r = 0.13 + 0.47 * t + o; return V2(Math.cos(a) * r, Math.sin(a) * r); }, P = []; for (let i = 0; i <= N; i++) P.push(at(i, 0.024)); for (let i = N; i >= 0; i--) P.push(at(i, -0.024)); const q = new THREE.ExtrudeGeometry(new THREE.Shape(P), { depth: 1.15, bevelEnabled: false }); q.translate(0, 0, -0.575); const o = add(c2, q, m, x, 0.72, 0); o.rotation.y = 0.42 - Math.atan(x / 6); };   // 有厚度的薄鐵片捲
    roll(-2.1, std('#c9d2d6', { metalness: 0.7, roughness: 0.32, emissive: '#5d676c', emissiveIntensity: 0.35 })); roll(2.1, std('#33363a', { metalness: 0.3, roughness: 0.55 }));
    [-2.1, 2.1].forEach(x => add(c2, lathe([[0, 0.06], [1.0, 0.06], [1.42, 0.2], [1.46, 0.18], [1.05, 0], [0, 0]], 64), std('#b9b3a4', { roughness: 0.4, side: THREE.DoubleSide }), x, 0, 0)); const ar = new THREE.Shape([V2(-0.5, -0.09), V2(0.15, -0.09), V2(0.15, -0.25), V2(0.55, 0), V2(0.15, 0.25), V2(0.15, 0.09), V2(-0.5, 0.09)]); add(c2, new THREE.ExtrudeGeometry(ar, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), std('#ffe066', { roughness: 0.4, emissive: '#6b5a10' }), 0, 0.6, 0);
  },
  zone(i) { const c = this.g.cam, x = PX(LV.LAMP), J = PX(LV.JX), y = PY(LV.SHELF.y), g = this.gog; return i === 0 ? zoneOf(c, [g.x - 0.6, 0, g.z], [g.x + 0.6, 0.55, g.z]) : i === 1 ? zoneOf(c, [F.ox0, F.oy0, F.z], [F.ox1, F.oy1, F.z]) : i === 3 ? zoneOf(c, [x - 0.62, 0, 0], [x + 0.62, 1.5, 0]) : i === 4 ? zoneOf(c, [J - 0.36, y, 0], [J + 0.36, y + 1.9, 0]) : zoneOf(c, [F.x0, 1.2, F.z], [F.x1, F.top, F.z]); },
  update(dt) {
    const L = LABS.lv, cam = this.g.cam, J = L.jar, boil = kin('lv') === 'boil' && L.p > 0.04; let mv = false; this.dots.reset();
    this.gog.update(L.gogOn ? 1 : L.gog); mv = this.lamp.update(L.lamp, cam) || mv;
    const f = L.fire; this.cu.g.value = f; this.cu.t.value = T; this.fi.intensity = f * (6 + 0.5 * Math.sin(T * 7.3) + 0.5 * Math.sin(T * 12.1)); this.bm.emissiveIntensity = 1.05 * L.red; this.fl.forEach((o, i) => o.f.set(o.p, f * (0.7 + 0.3 * Math.sin(T * 3 + i * 2)), cam)); this.fm.update(L.fm, V3(PX(276), 0.25, 0.95), V3(-0.75, 2.1, 0.55), cam); if (f > 0.01) mv = true;
    /* 水越煮越少；水蒸氣沿著頸流進槍管（白霧是示意，真的水蒸氣看不見） */
    const wl = RT.y - (2 + 22 * L.p) / 80; this.rp.constant = wl;
    if (boil) { if (Math.random() < dt * 45) { const a = Math.random() * 6.28, r = Math.random() * 0.3; this.bub.a.push({ x: RT.x + Math.cos(a) * r, y: RT.y - 0.4 + r * 0.35, z: Math.sin(a) * r, r: 0.02 + Math.random() * 0.028, v: 1.2, k: 0 }); } if (Math.random() < dt * 34) this.st.push({ u: 0.3, o: rnd(), q: rnd(), v: 0.26 + Math.random() * 0.12 }); }
    this.st = this.st.filter(p => (p.u += p.v * dt) < 1); this.st.forEach(p => { const [x, y, r] = retort(p.u); this.dots.add(v1.set(x + p.o * r * 0.9, y + p.q * r * 0.9, p.o * r), 0.2 + r * 0.6, [0.86, 0.94, 1], 0.2 * Math.sin(Math.PI * clamp((p.u - 0.3) / 0.7, 0, 1))); });
    this.cw.visible = L.p > 0.05; const cl = 0.02 + 0.2 * L.p; this.cw.scale.y = cl; this.cw.position.y = 0.04 + cl / 2;
    /* 集氣瓶 */
    this.jar.put(J); const gt = PY(J.y) + (LV.JH - 4) / 80 * (1 - L.g); this.jw.set(PY(J.y), L.g < 1 ? gt : -9); this.jar.setDew(J.dew || 0); const pk = clamp(J.plate, 0, 1); this.pl.visible = pk > 0.02; this.pl.position.set(PX(J.x) + (1 - pk) * 0.7, PY(J.y) - 0.025, 0);
    if (boil && L.g > 0 && L.g < 1 && Math.random() < dt * 34) this.bub.a.push({ x: PX(LV.JX) + rnd(0.07), y: PY(LV.SHELF.y) + 0.02, z: rnd(0.07), r: 0.026 + Math.random() * 0.03, v: 1.7, k: 1 });
    mv = this.bub.step(dt, b => b.k ? gt : wl) || this.st.length > 0 || mv;
    mv = this.sp.update(L.sp, 0.62 * Math.exp(-(((L.sp.x - 470) / 60) ** 2) - ((L.sp.y - 268) / 50) ** 2), cam, this.dots) || mv; const po = L.pop > 0 ? L.pop : 0; this.pli.intensity = po * 26; if (po) { this.pli.position.set(PX(J.x), PY(J.y) + 0.3, 0.6); this.dots.add(v1.set(PX(J.x), PY(J.y) + 0.35, 0.1), 2.2, rgb('#7fb8ff'), 0.7 * po); this.dots.add(v1.set(PX(J.x), PY(J.y), 0.1), 1.2, rgb('#ffd9a0'), 0.6 * po); }
    this.dots.flush(cam); const lk = this.loupe; this.loupe = clamp(lk + (boil ? 2.5 : -2.5) * dt, 0, 1); if (this.loupe > 0) this.mic.set(lvAtoms((T / 4.2) % 1)); return mv || lk !== this.loupe;
  },
  draw(c) {
    const L = LABS.lv, m = this.g.cam, boil = this.loupe > 0.4; blit(c, this.scene, m);
    const Q = { x: 432, y: 104, r: 92 }; if (this.loupe > 0.01) { c.globalAlpha = this.loupe; lead(c, toPx(v2.set(-0.6, barY(-0.6), 0.14), m), Q.x, Q.y + Q.r); c.globalAlpha = 1; lens(c, Q.x, Q.y, Q.r, this.loupe, this.mic.sc, this.mic.cam); }
    if (!L.gogOn) under(c, m, tr('護目鏡', 'Goggles'), this.gog.x, 0, 0); under(c, m, tr('酒精燈', 'Lamp'), RT.x, 0, 1, COL.soft, 8);
    under(c, m, tr('燒木炭的爐子', 'Charcoal furnace'), -0.6, 0, 0); under(c, m, tr('冷卻蛇管（銅）', 'Cooling coil'), PX(648), 0, 1, COL.soft, -14); under(c, m, tr('排水集氣', 'Gas over water'), PX(845), 0, 1, COL.soft, 20);
    if (L.p > 0.3) under(c, m, tr('凝結的水', 'Condensed water'), 3.19, 0, 0, COL.h2); if (L.co > 0.01) { this.callout(c, L); return; }
    if (this.loupe < 0.01) { label(c, tr('曲頸瓶（裝水）', 'Retort (water)'), 150, 104); if (!L.seen.pop || L.jar.y !== LV.B) label(c, tr('裝置經過簡化，大小不按比例', 'Simplified set-up, not to scale'), 16, LS + 10, '#b9cbc3', 'left', 560, false, LS * 0.94); }
    tag(c, m, tr('鐵槍管', 'Iron barrel'), v2.set(1.28, barY(1.28) + 0.14, 0), 34, -46, L.red > 0.5 ? '#ffb070' : COL.soft);
    if (boil) { label(c, tr('水蒸氣', 'Steam'), 200, 116, '#e8f4fc'); const x = Q.x + Q.r + 22, w = W - x - 16; let y = LS + 14; y += label(c, tr('水＋鐵 → 氧化鐵＋氫氣', 'Water + iron → iron oxide + hydrogen'), x, y, COL.yellow, 'left', w) + 8; const q = (T / 4.2) % 1; label(c, q < 0.3 ? tr('水分子碰到燒紅的鐵', 'Water molecules meet hot iron') : q < 0.62 ? tr('氧留在鐵上', 'Oxygen stays on the iron') : tr('氫原子兩兩成對：氫氣', 'H atoms pair up: hydrogen'), x, y, COL.white, 'left', w); }
    if (L.pop > 0) label(c, tr('啵！', 'Pop!'), toPx(v2.set(PX(L.jar.x), 1.9, 0), m).x - 92, 250, COL.yellow, 'center', 300, true, LS * 1.3);
    if (L.seen.pop && L.jar.y === LV.B) label(c, tr('氫氣', 'Hydrogen'), 930, toPx(v2.set(PX(LV.PARK), 2.0, 0), m).y - 10, COL.h2);
  },
  callout(c, L) {   // 拆開槍管：鐵片前後比較＋拉瓦節秤到的質量
    const a = ease(L.co), w = Math.min(716, LS * 23.2), x0 = 494 - w / 2, y0 = 10, ih = 146, z = LS, eq = L.ms > 0.01; c.save(); c.globalAlpha = a; c.font = FONT(z);
    const s1 = tr('拉瓦節的紀錄（單位：格令）', 'Lavoisier’s figures (in grains)'), s2 = tr('水少了 100 ＝ 鐵多了 85（氧）＋ 氫氣 15', 'Water −100 = iron +85 (oxygen) + hydrogen 15'), n = wrap(c, s2, w - 30).length, h = z * 1.5 + ih + z * 1.45 + (1 + n) * z * 1.34 + 12;
    lead(c, toPx(v2.set(-0.6, barY(-0.6), 0.14), this.g.cam), 420, y0 + h); c.fillStyle = 'rgba(13,32,26,.95)'; c.beginPath(); c.roundRect(x0, y0, w, h, 14); c.fill(); c.strokeStyle = '#d9b96a'; c.lineWidth = 4; c.stroke();
    const sw = w - 16, pw = Math.round(sw * R.w / W), ph = Math.round(ih * R.h / H); if (this.cc.aspect !== sw / ih) { this.cc.aspect = sw / ih; this.cc.updateProjectionMatrix(); } sub(this.cl, this.cc, pw, ph); c.drawImage(R.r.domElement, 0, R.h - ph, pw, ph, x0 + 8, y0 + z * 1.5, sw, ih);
    const X1 = x0 + w * 0.24, X2 = x0 + w * 0.76, y1 = y0 + z * 1.5 + ih + z * 1.02; label(c, tr('反應前', 'Before'), X1, y0 + z * 1.12, COL.soft, 'center', 260, false); label(c, tr('反應後', 'After'), X2, y0 + z * 1.12, COL.soft, 'center', 260, false); label(c, tr('銀灰色的鐵片', 'Grey iron'), X1, y1, COL.white, 'center', 270, false); label(c, tr('變黑、變重（氧化鐵）', 'Black, heavier'), X2, y1, COL.white, 'center', w / 2 - 12, false);
    if (eq) { c.globalAlpha = ease(L.ms); label(c, s1, x0 + w / 2, y1 + z * 1.42, COL.soft, 'center', w - 30, false); label(c, s2, x0 + w / 2, y1 + z * 2.76, COL.yellow, 'center', w - 30, false); } c.restore();
  }
};
/* 微觀：4 個水分子碰到 3 個鐵原子——氧留在鐵上（Fe₃O₄），氫原子兩兩組成 4 個氫分子（3 Fe、4 O、8 H，數目不變） */
function lvAtoms(q) {
  const e = s => ease(clamp(s, 0, 1)), come = e(q / 0.28), mix = e((q - 0.32) / 0.28), off = e((q - 0.64) / 0.26), out = [-34, 0, 34].map(x => ({ el: 'Fe', x, y: 40 }));
  for (let i = 0; i < 4; i++) { const wx = -60 + i * 40, wy = (i % 2 ? -6 : -18) - 70 * (1 - come) + Math.sin(T * 4 + i) * 1.5 * (1 - mix); out.push({ el: 'O', x: lerp(wx, -51 + i * 34, mix), y: lerp(wy, 15, mix) }); [-1, 1].forEach(s => out.push({ el: 'H', x: lerp(wx + s * 13, -57 + i * 38 + s * 6, mix), y: lerp(wy + 10, -26 - 10 * off - (i % 2) * 10, mix) })); }
  return out;
}

/* ═════════ 二、電解水 ═════════
   2H₂O → 2H₂ + O₂。負極（接電池 −）得到氫氣、正極得到氧氣，體積 2：1；氫氧化鈉只幫忙導電，不會被用掉。
   管頂是半球，所以用「體積」算氣體高度，不是直接把高度設成 2：1。 */
const GR = AT_TUBE.IR;
function gasH(V) { const r = GR; if (V >= 2 / 3 * r ** 3) return V / (r * r) + r / 3; let a = 0, b = r; for (let i = 0; i < 24; i++) { const h = (a + b) / 2; if (h * h * (3 * r - h) / 3 < V) a = h; else b = h; } return (a + b) / 2; }   // V：體積 ÷ π
function gasA(h) { const r = GR; return h >= r ? 2 * r * h - (2 - Math.PI / 2) * r * r : r * r * Math.acos((r - h) / r) - (r - h) * Math.sqrt(Math.max(0, 2 * r * h - h * h)); }
const wtGas = (L, i) => gasH((i ? 1 : 2) * L.p * GR * GR * (WT.GAS[1] - GR / 3));   // 氣體高度（px）
const wt = { id: 'wt', loupe: 0,
  build() {
    const s = this.scene = stage({ table: 1, env: 0.75 }), L = LABS.wt; this.g = rig({ t: V3(0.12, 2.16, 0), d: 15.6, yaw: 0.06, pitch: 0.15 }); aim(this.g); const E = this.E = WT.EX.map(PX), K = WT.TK, fy = PY(K.floor);
    /* 鐵架在水槽後面，兩個夾子伸到前面 */
    const px = PX(WT.POLE); stand(s, px, -1.25, 3.9); E.forEach(x => clampArm(s, px, -1.25, x, PY(WT.ARM) - 0.12));
    [K.x0 + 27, K.x1 - 27].forEach(x => add(s, rbox(0.42, fy - 0.02, 1.5, 0.03), SH.wd, PX(x), fy / 2, 0)); tank(s, PX(K.x0), PX(K.x1), fy, PY(K.top), 0.8, PY(WT.WL));
    const cb = std('#2c3033', { roughness: 0.62, metalness: 0.25 }); E.forEach(x => { add(s, new THREE.CylinderGeometry(0.065, 0.065, PY(WT.ETIP) - fy + 0.25, 24), cb, x, (PY(WT.ETIP) + fy - 0.25) / 2, 0); add(s, new THREE.CylinderGeometry(0.15, 0.12, 0.2, 28), SH.rubber, x, fy + 0.08, 0); add(s, new THREE.CylinderGeometry(0.085, 0.085, 0.1, 20), SH.brass, x, fy - 0.24, 0); });
    /* 電池組、閘刀開關、導線 */
    const bz = 0.35, b0 = PX(WT.BAT), b1 = b0 + 1.875, bm = (b0 + b1) / 2; add(s, rbox(2.15, 0.12, 0.62, 0.04), SH.black, bm, 0.07, bz); const [cc, g] = cv2(256, 64); g.fillStyle = '#39474a'; g.fillRect(0, 0, 256, 64); const G = g.createLinearGradient(0, 0, 0, 64); g.fillStyle = '#ff8040'; g.fillRect(0, 0, 256, 17); g.fillStyle = '#e9e2cf'; g.fillRect(0, 17, 256, 3); g.fillRect(0, 57, 256, 7);
    const ct = tex(cc), cm = std('#ffffff', { map: ct, roughness: 0.32, metalness: 0.35 }); for (let i = 0; i < 3; i++) { const x = b0 + 0.3 + i * 0.62, q = add(s, new THREE.CylinderGeometry(0.2, 0.2, 0.52, 40), [cm, SH.steel, SH.steel], x, 0.35, bz); q.rotation.z = -Math.PI / 2; const n = add(s, new THREE.CylinderGeometry(0.06, 0.06, 0.07, 20), SH.steel, x + 0.29, 0.35, bz); n.rotation.z = Math.PI / 2; } [[b0 - 0.04, COL.e, '-'], [b1 + 0.04, COL.p, '+']].forEach(([x, col, k]) => { add(s, rbox(0.06, 0.5, 0.42, 0.015), SH.steel, x, 0.36, bz); add(s, new THREE.CylinderGeometry(0.055, 0.055, 0.16, 18), std(col, { roughness: 0.35 }), x, 0.68, bz); add(s, new THREE.SphereGeometry(0.07, 18, 12), SH.brass, x, 0.78, bz); const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: SH.sign[k], color: col, transparent: true, depthWrite: false, toneMapped: false })); q.position.set(x, 1.04, bz); q.scale.setScalar(0.34); q.renderOrder = 15; s.add(q); });
    const sx = this.sx = PX(WT.SW), sz = this.sz = 0.75; add(s, rbox(1.0, 0.1, 0.5, 0.03), std('#d9d2c0', { roughness: 0.3 }), sx, 0.06, sz); [-0.33, 0.33].forEach((d, i) => { [-0.05, 0.05].forEach(z => add(s, new THREE.BoxGeometry(0.1, i ? 0.24 : 0.2, 0.02), SH.brass, sx + d, 0.21, sz + z)); add(s, new THREE.CylinderGeometry(0.06, 0.06, 0.06, 18), SH.brass, sx + d * 1.32, 0.13, sz + 0.12); });
    this.bl = new THREE.Group(); this.bl.position.set(sx - 0.33, 0.25, sz); s.add(this.bl); add(this.bl, new THREE.BoxGeometry(0.74, 0.09, 0.045), SH.brass, 0.35, 0, 0); const hd = add(this.bl, new THREE.CapsuleGeometry(0.07, 0.18, 6, 16), std('#b8322a', { roughness: 0.35 }), 0.82, 0, 0); hd.rotation.z = Math.PI / 2;
    const we = std(COL.e, { roughness: 0.45 }), wp = std(COL.p, { roughness: 0.45 }), y0 = fy - 0.27, a = sx - 0.44, b = sx + 0.44, wy = 0.05;
    this.w1 = pipe(s, [[b0 - 0.04, 0.76, bz], [b0 - 0.16, 0.6, bz + 0.1], [b0 - 0.13, 0.16, 0.85], [b + 0.08, 0.08, 0.9], [b, 0.16, sz + 0.12]], 0.035, we, 60); this.w2 = pipe(s, [[a, 0.16, sz + 0.12], [a - 0.12, 0.07, 1.0], [0.5, wy, 1.2], [-0.8, wy, 1.22], [E[0] + 0.12, wy, 0.95], [E[0], 0.12, 0.35], [E[0], y0, 0]], 0.035, we, 120); this.w3 = pipe(s, [[E[1], y0, 0], [E[1], 0.12, 0.3], [E[1] + 0.2, wy, 0.85], [0.3, wy, 0.98], [0.98, wy, 0.92], [1.12, wy, 0.4], [1.3, wy, -0.1], [2.4, wy, -0.25], [b1 + 0.05, wy, -0.2], [b1 + 0.32, 0.2, 0.05], [b1 + 0.22, 0.62, bz], [b1 + 0.04, 0.76, bz]], 0.035, wp, 160);
    this.el = [this.w1, this.w2, this.w3].map(w => { const n = Math.ceil(w.userData.cv.getLength() * 24); return w.userData.cv.getSpacedPoints(n); });
    /* 試管、試管架、橡皮塞 */
    rack(s, WT.RACK.map(PX), 1.72, 0.5); this.tb = WT.RACK.map(() => { const v = vessel(s, 0.2, GR / 80, WT.LEN / 80, { marks: 7 }); v.w = v.layer(waterMat(0.42), surfMat(0.55), 4); v.st = add(v.g, new THREE.CylinderGeometry(0.155, 0.21, 0.3, 32), std('#b4553f', { roughness: 0.7 })); return v; });
    /* 氫氧化鈉滴瓶、滴管 */
    const bx = PX(WT.BOT); shell(s, lathe([[0, 0.02], [0.3, 0.02], [0.34, 0.07], [0.34, 0.72], [0.28, 0.86], [0.12, 0.95], [0.12, 1.1], [0.15, 1.13]], 48).translate(bx, 0, 0.5), 2); mesh(s, new THREE.CylinderGeometry(0.31, 0.31, 0.58, 40), waterMat(0.3, '#d6e8ee'), bx, 0.35, 0.5, 5); const sf = mesh(s, new THREE.CircleGeometry(0.31, 40), surfMat(0.4), bx, 0.64, 0.5, 4); sf.rotation.x = -Math.PI / 2; soft(s, bx, 0.5, 0.4);
    const [lc, l] = cv2(256, 192); l.fillStyle = '#f3ecd9'; l.fillRect(0, 0, 256, 192); l.strokeStyle = '#c0392b'; l.lineWidth = 8; l.strokeRect(5, 5, 246, 182); l.fillStyle = '#23332e'; l.font = 'bold 74px "JetBrains Mono",sans-serif'; l.textAlign = 'center'; l.fillText('NaOH', 128, 86); l.fillStyle = '#c0392b'; l.beginPath(); l.moveTo(128, 102); l.lineTo(172, 172); l.lineTo(84, 172); l.fill(); l.fillStyle = '#ffffff'; l.fillRect(123, 126, 10, 24); l.fillRect(123, 155, 10, 9); const lb = mesh(s, new THREE.CylinderGeometry(0.352, 0.352, 0.5, 40, 1, true, -0.95, 1.9), std('#ffffff', { map: tex(lc), roughness: 0.75 }), bx, 0.42, 0.5, 11);
    const d = this.dr = new THREE.Group(); s.add(d); shell(d, lathe([[0.018, 0], [0.026, 0.06], [0.06, 0.26], [0.06, 0.9]], 28), 2); this.dl = mesh(d, lathe([[0, 0], [0.018, 0.05], [0.045, 0.26], [0.045, 0.62], [0, 0.62]], 24), waterMat(0.5, '#d6e8ee'), 0, 0, 0, 5); this.db = add(d, lathe([[0.085, 0], [0.09, 0.05], [0.075, 0.09], [0.13, 0.2], [0.135, 0.32], [0.09, 0.45], [0, 0.5]], 32), std('#b8322a', { roughness: 0.5 }), 0, 0.84, 0); this.dp = mesh(s, new THREE.SphereGeometry(0.045, 18, 14), waterMat(0.9, '#e4f3f8'), 0, 0, 0, 15); this.dp.scale.y = 1.35; this.rg = mesh(s, new THREE.TorusGeometry(1, 0.05, 6, 40).rotateX(Math.PI / 2), surfMat(0.8), 0, 0, 0, 5);
    this.lamp = new Lamp(s, L.lamp, 0.5, 1.15); this.sp = new Splint(s); this.gog = new Goggles(s, PX(88), 1.5); this.dots = new Dots(s, 200, 9); this.bub = new Bubs(s, 220, 9); this.pli = new THREE.PointLight('#a8d4ff', 0, 5, 1.6); s.add(this.pli); this.mic = new Micro({ O: 2, H: 4 });
  },
  zone(i) { const c = this.g.cam, x = PX(WT.BOT), r = WT.RACK.map(PX), l = PX(WT.LAMP), g = this.gog, t = k => zoneOf(c, [this.E[k] - 0.28, PY(WT.MOUTH), 0], [this.E[k] + 0.28, PY(WT.MOUTH) + 1.95, 0]); return i === 0 ? zoneOf(c, [g.x - 0.55, 0, g.z], [g.x + 0.6, 0.55, g.z]) : i === 1 ? zoneOf(c, [x - 0.38, 0, 0.5], [x + 0.38, 1.95, 0.5]) : i === 2 ? zoneOf(c, [r[0] - 0.4, 0, 0.5], [r[1] + 0.4, 2.0, 0.5]) : i === 4 ? zoneOf(c, [this.sx - 0.5, 0, this.sz], [this.sx + 0.55, 0.95, this.sz]) : i === 5 ? zoneOf(c, [l - 0.62, 0, 0.5], [l + 0.62, 1.5, 0.5]) : t(i - 6); },
  /* 裝水、搬動時走在夾子前面；套上電極時才推到夾子裡 */
  z(i, x) { return 0.5 * sstep(3, 36, Math.abs(x - WT.EX[i])); },
  water(L, i) { const t = L.tb[i]; return Math.max(0, t.w - (t.held || L.p > 0 ? gasA(wtGas(L, i)) : 0)) * (i === 0 && t.w > 0 ? 1 - (L.wet || 0) : 1); },
  update(dt) {
    const L = LABS.wt, cam = this.g.cam, on = L.on > 0; let mv = false; this.dots.reset(); this.gog.update(L.gogOn ? 1 : L.gog); mv = this.lamp.update(L.lamp, cam) || mv;
    this.bl.rotation.z += clamp((on ? 0 : 0.72) - this.bl.rotation.z, -dt * 6, dt * 6); if (Math.abs((on ? 0 : 0.72) - this.bl.rotation.z) > 0.001) mv = true;
    if (on) { let d = -(T * 0.75 % 0.42); this.el.forEach(P => { const n = P.length - 1, len = n / 24; for (; d < len; d += 0.42) { if (d < 0) continue; this.dots.add(v1.copy(P[Math.min(n, Math.round(d * 24))]).add(v2.set(0, 0.05, 0.03)), 0.2, rgb(COL.e), 0.95); } d = -(T * 0.75 % 0.42); d = -((-d) % 0.42); }); }
    /* 試管 */
    const top = [0, 1].map(i => PY(WT.MOUTH) + (WT.LEN - 3 - wtGas(L, i)) / 80); this.top = top;
    L.tb.forEach((t, i) => {
      const v = this.tb[i], z = this.z(i, t.x); v.put(t, z); const A = this.water(L, i); v.w.set(-9, A > 0.5 ? PY(levelPx(t, A)) : -9); v.setDew(t.dew || 0); v.st.visible = t.thumb > 0.02; v.st.position.y = -0.05 - 0.45 * (1 - ease(clamp(t.thumb, 0, 1)));
      if (on && t.held) { let n = dt * (i ? 34 : 68); for (; n > 0; n--) if (Math.random() < n) { const a = Math.random() * 6.28; this.bub.a.push({ x: this.E[i] + Math.cos(a) * 0.075, y: PY(WT.ETIP) - Math.random() * 0.24 + 0.02, z: Math.sin(a) * 0.075, r: 0.014 + Math.random() * 0.018, v: 1.1 + Math.random() * 0.6, k: i }); } }
    });
    (L.out || []).splice(0).forEach(b => this.bub.a.push({ x: PX(b.x), y: PY(b.y), z: 0.5 + rnd(0.1), r: b.r / 60, v: 1.2, k: 2 })); mv = this.bub.step(dt, b => b.k === 2 ? PY(WT.WL) : top[b.k]) || mv;
    /* 滴管 */
    const d = L.pip, q = (T * 2.4) % 1; this.dr.position.set(PX(d.x), PY(d.y), 0.5 * (1 - sstep(WT.BOT, WT.BOT + 60, d.x))); this.db.scale.set(1 - 0.28 * d.sq, 1, 1 - 0.28 * d.sq); this.dl.scale.y = Math.max(0.05, d.lv); this.dp.visible = !!L.drip; this.rg.visible = !!L.drip; const w = PY(WT.WL); if (L.drip) { this.dp.position.set(PX(d.x), lerp(PY(d.y) - 0.05, w, q * q), 0); this.rg.position.set(PX(d.x), w + 0.005, 0); this.rg.scale.setScalar(0.05 + q * 0.3); this.rg.material.opacity = 0.8 * (1 - q); }
    mv = this.sp.update(L.sp, 0.5, cam, this.dots) || mv; const po = L.pop > 0 ? L.pop : 0; this.pli.intensity = po * 24; if (po) { const y = PY(WT.TEST.y); this.pli.position.set(PX(WT.TEST.x), y, 1.2); this.dots.add(v1.set(PX(WT.TEST.x), y + 0.2, 0.6), 2.1, rgb('#7fb8ff'), 0.7 * po); this.dots.add(v1.set(PX(WT.TEST.x), y, 0.6), 1.0, rgb('#ffd9a0'), 0.6 * po); }
    this.dots.flush(cam); const lk = this.loupe; this.loupe = clamp(lk + (on ? 2.5 : -2.5) * dt, 0, 1); if (this.loupe > 0) this.mic.set(wtAtoms((T / 3.4) % 1)); return mv || lk !== this.loupe;
  },
  draw(c) {
    const L = LABS.wt, m = this.g.cam, E = this.E, dark = L.gogOn; blit(c, this.scene, m); const Q = { x: 815, y: 168, r: 108 };
    if (this.loupe > 0.01) { lens(c, Q.x, Q.y, Q.r, this.loupe, this.mic.sc, this.mic.cam); if (this.loupe > 0.4) { const q = (T / 3.4) % 1; label(c, '2H₂O → 2H₂ + O₂', Q.x, LS + 12, COL.yellow); label(c, q < 0.3 ? tr('水分子 H₂O', 'H₂O molecules') : q < 0.62 ? tr('拆開、重新組合', 'Split, recombine') : tr('氫分子 H₂、氧分子 O₂', 'H₂ and O₂ molecules'), Q.x, Q.y + Q.r + LS * 1.5, COL.white, 'center', 330); } }
    else label(c, tr('裝置經過簡化，大小不按比例', 'Simplified set-up, not to scale'), 16, LS + 10, '#b9cbc3', 'left', 560, false, LS * 0.94);
    if (!dark) under(c, m, tr('護目鏡', 'Goggles'), this.gog.x, 0, 0); else under(c, m, tr('氫氧化鈉', 'NaOH'), PX(WT.BOT), 0, 0, COL.soft, -12); under(c, m, tr('試管', 'Tubes'), PX(203), 0.5, 1); under(c, m, tr('開關', 'Switch'), this.sx, this.sz, 0); under(c, m, tr('電池', 'Battery'), PX(725), 0.35, 1); under(c, m, tr('酒精燈', 'Lamp'), PX(WT.LAMP), 0.5, 0);
    [[0, tr('負極（−）', 'Negative (−)'), COL.h2, -22, 0], [1, tr('正極（＋）', 'Positive (+)'), COL.o2, 26, 1]].forEach(([i, s, col, dx, r]) => { const q = toPx(v2.set(E[i], PY(WT.TK.floor) - 0.1, 0.06), m); lead(c, q, q.x + dx, r ? H - 13 - LS * 0.95 : H - 13 - LS * 2.4); under(c, m, s, E[i], 0, r, col, dx); });
    /* 體積比：量的是體積（管頂是半球） */
    if (L.ratio > 0 && L.tb[0].held && L.tb[1].held) { c.save(); c.globalAlpha = L.ratio; L.tb.forEach((t, i) => { if (!t.held) return; const k = i ? 1 : -1, y1 = PY(WT.MOUTH) + (WT.LEN - 3) / 80, a = toPx(v2.set(E[i] + k * 0.3, y1, 0), m), b = toPx(v2.set(E[i] + k * 0.3, this.top[i], 0), m), x = a.x + k * 6; c.strokeStyle = COL.yellow; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 6, a.y); c.lineTo(x + 6, a.y); c.moveTo(x, a.y); c.lineTo(x, b.y); c.moveTo(x - 6, b.y); c.lineTo(x + 6, b.y); c.stroke(); label(c, i ? tr('體積 1', '1 volume') : tr('體積 2', '2 volumes'), x + k * 14, (a.y + b.y) / 2 + 8, COL.yellow, i ? 'left' : 'right'); }); c.restore(); }
    if (L.pop > 0) label(c, tr('啵！', 'Pop!'), Math.min(850, toPx(v2.set(PX(WT.TEST.x), 2, 0.5), m).x + 100), 250, COL.yellow, 'center', 300, true, LS * 1.3);
    const at = i => L.tb[i].x === WT.RACK[i] && Math.abs(L.tb[i].y - (WT.RACKY - WT.LEN)) < 1; if (L.seen.pop && at(0)) label(c, tr('氫氣', 'Hydrogen'), 168, 232, COL.h2); if (L.seen.relight && at(1)) label(c, tr('氧氣', 'Oxygen'), 240, 232 - LS * 1.5, COL.o2);
  }
};
/* 微觀：2 個水分子 → 2 個氫分子＋1 個氧分子（4 個 H、2 個 O，數目不變） */
function wtAtoms(q) {
  const e = s => ease(clamp(s, 0, 1)), m = e((q - 0.3) / 0.3), dr = e((q - 0.62) / 0.3), out = [], hE = [[-50, -24], [-35, -24], [-50, 30], [-35, 30]], oE = [[34, 4], [60, 4]];
  [[-32, -26], [32, 24]].forEach((w, i) => { const j = Math.sin(T * 5 + i) * 1.5; [-16, 16].forEach((o, n) => { const t = hE[i * 2 + n]; out.push({ el: 'H', x: lerp(w[0] + o + j, t[0], m) - 8 * dr, y: lerp(w[1] + 13, t[1], m) }); }); out.push({ el: 'O', x: lerp(w[0] + j, oE[i][0], m) - 4 * dr, y: lerp(w[1], oE[i][1], m) }); }); return out;
}

/* ═════════ 三、卜利士力分解氧化汞（1774） ═════════
   2HgO → 2Hg + O₂。氧化汞比汞輕，浮在管頂；受熱後變少，管壁出現汞珠，氧氣聚在管頂把汞面往下推。 */
const SUN = V3(PX(104), PY(94), -1.25);
const hg = { id: 'hg', loupe: 0,
  build() {
    const s = this.scene = stage({ table: 1, env: 0.75 }), L = LABS.hg; this.g = rig({ t: V3(0.1, 2.14, 0), d: 15.4, yaw: 0.06, pitch: 0.15 }); aim(this.g); const tx = PX(HG.TX);
    /* 窗戶、天空、太陽 */
    const [c, g] = cv2(512, 450), G = g.createLinearGradient(0, 0, 0, 450); G.addColorStop(0, '#4f9fdc'); G.addColorStop(1, '#cdeaf6'); g.fillStyle = G; g.fillRect(0, 0, 512, 450); const cl = (x, y, r) => { const q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }; [[360, 330, 70], [410, 345, 60], [310, 350, 55], [90, 390, 60], [140, 380, 70]].forEach(a => cl(...a)); const q = g.createRadialGradient(241, 204, 20, 241, 204, 190); q.addColorStop(0, 'rgba(255,250,215,1)'); q.addColorStop(0.28, 'rgba(255,244,190,.95)'); q.addColorStop(0.34, 'rgba(255,240,170,.5)'); q.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = q; g.fillRect(0, 0, 512, 450);
    const wx = PX(109), wy = PY(101), ww = 2.12, wh = 1.86; add(s, new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: tex(c), toneMapped: false }), wx, wy, SUN.z - 0.06, false); const wm = std('#c79a72', { map: SH.wood, roughness: 0.55 }), fr = (w, h, x, y, d = 0.24) => add(s, rbox(w, h, d, 0.03), wm, wx + x, wy + y, SUN.z); fr(ww + 0.28, 0.16, 0, wh / 2); fr(ww + 0.44, 0.18, 0, -wh / 2 - 0.02, 0.42); fr(0.16, wh, -ww / 2, 0); fr(0.16, wh, ww / 2, 0); fr(0.07, wh, 0.42, 0, 0.12); fr(ww, 0.07, 0, -0.42, 0.12);
    /* 汞槽：厚玻璃皿裝滿汞；鐵架夾住倒插的試管 */
    const D = HG.DISH, hy = this.hy = PY(D.hg), r = 0.92; shell(s, lathe([[0, 0.02], [r - 0.06, 0.02], [r, 0.08], [r, PY(D.top)]], 72).translate(tx, 0, 0), 1, { base: 0.05 }); mesh(s, new THREE.TorusGeometry(r + 0.01, 0.035, 12, 72).rotateX(Math.PI / 2), SH.rim, tx, PY(D.top), 0, 12); soft(s, tx, 0, 1.05); const mp = [[0, 0.05], [r - 0.12, 0.05], [r - 0.05, 0.1], [r - 0.045, hy - 0.05], [r - 0.07, hy - 0.012], [r - 0.13, hy], [0, hy]]; this.dish = add(s, lathe(mp, 72), SH.merc, tx, 0, 0);
    stand(s, PX(HG.POLE), -0.5, 3.6); clampArm(s, PX(HG.POLE), -0.5, tx, PY(HG.ARM));
    const v = this.tb = vessel(s, 0.2, GR / 80, HG.LEN / 80); v.hg = v.layer(SH.merc.clone(), mercCap(), 3);
    const [pc, p] = cv2(256, 256); p.fillStyle = '#c8371f'; p.fillRect(0, 0, 256, 256); for (let i = 0; i < 5200; i++) { p.fillStyle = ['rgba(110,18,8,.5)', 'rgba(255,120,70,.45)', 'rgba(200,40,20,.6)'][i % 3]; p.fillRect(labH(i) * 256, labH(i + 0.4) * 256, 3, 3); } const pt = tex(pc); pt.wrapS = pt.wrapT = THREE.RepeatWrapping; pt.repeat.set(2, 6); this.pm = std('#ffffff', { map: pt, bumpMap: pt, bumpScale: 3, roughness: 0.95, emissive: '#ff5a18', emissiveIntensity: 0 }); this.pc = this.pm.clone(); v.pw = v.layer(this.pm, this.pc, 3); this.plate = mesh(v.g, new THREE.CylinderGeometry(0.32, 0.32, 0.04, 44), SH.rim, 0, -0.025, 0, 11);
    /* 管壁上的汞珠 */
    this.dn = 46; this.dw = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), SH.merc, this.dn); this.dw.frustumCulled = false; this.dw.renderOrder = 7; v.g.add(this.dw); this.dq = Array.from({ length: this.dn }, (_, i) => ({ a: labH(i + 1) * 6.28, h: labH(i + 7), r: 0.012 + labH(i + 2) ** 2 * 0.026, t: 0.2 + 0.7 * i / this.dn }));
    rack(s, [PX(HG.RACK)], 1.55, 0); this.lamp = new Lamp(s, L.lamp, 0, 0.9);
    /* 凸透鏡：兩面凸的玻璃、銅框、可以伸縮的鏡架 */
    const ln = this.ln = new THREE.Group(); s.add(ln); const a = []; for (let i = 0; i <= 16; i++) { const x = i / 16; a.push([x * 0.54, -0.11 * (1 - x * x) - 0.012]); } for (let i = 16; i >= 0; i--) { const x = i / 16; a.push([x * 0.54, 0.11 * (1 - x * x) + 0.012]); } const lg = lathe(a, 72); shell(ln, lg, 5, { base: 0.09, edge: 0.55, env: 2 }); add(ln, new THREE.TorusGeometry(0.56, 0.045, 14, 72).rotateX(Math.PI / 2), SH.brass); this.lp = add(s, new THREE.CylinderGeometry(0.04, 0.04, 1, 20), SH.brass); this.lb = new THREE.Group(); s.add(this.lb); add(this.lb, new THREE.CylinderGeometry(0.36, 0.42, 0.1, 44), SH.brass, 0, 0.05, 0); add(this.lb, new THREE.CylinderGeometry(0.07, 0.1, 0.5, 24), SH.brass, 0, 0.32, 0);
    /* 光束：平行光 → 會聚到焦點 */
    const bmt = o => new THREE.MeshBasicMaterial({ color: '#ffe79a', transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }); this.b1 = mesh(s, new THREE.CylinderGeometry(0.5, 0.5, 1, 48, 1, true), bmt(0.1), 0, 0, 0, 14); this.b2 = mesh(s, new THREE.CylinderGeometry(0.02, 0.5, 1, 48, 1, true), bmt(0.16), 0, 0, 0, 14); this.ry = Array.from({ length: 7 }, () => [0, 1].map(() => mesh(s, new THREE.CylinderGeometry(0.011, 0.011, 1, 8), bmt(0.5), 0, 0, 0, 14)));
    this.sp = new Splint(s); this.gog = new Goggles(s, PX(110), 1.4); this.dots = new Dots(s, 40, 15); this.hot = new Dots(s, 6, 16, false); this.fl = new THREE.PointLight('#ffb050', 0, 2.4, 1.8); s.add(this.fl); this.mic = new Micro({ Hg: 6, O: 6 });
  },
  zone(i) { const c = this.g.cam, l = this.ln.position, t = PX(HG.TX), y = PY(HG.MOUTH) + HG.LEN / 80, g = this.gog; return i === 0 ? zoneOf(c, [g.x - 0.6, 0, g.z], [g.x + 0.6, 0.55, g.z]) : i === 2 ? zoneOf(c, [l.x - 0.4, 0, l.z], [l.x + 0.4, l.y + 0.62, l.z]) : i === 3 ? zoneOf(c, [t - 0.35, y - 1.2, 0], [t + 0.35, y + 0.1, 0]) : i === 4 ? zoneOf(c, [t - 0.35, 0.9, 0], [t + 0.35, y + 0.1, 0]) : zoneOf(c, [t - 0.95, 0, 0.5], [t + 0.95, 0.95, 0.5]); },
  span(o, a, b) { o.position.copy(a).add(b).multiplyScalar(0.5); o.scale.set(1, a.distanceTo(b), 1); o.quaternion.setFromUnitVectors(UP, v1.copy(b).sub(a).normalize()); },
  update(dt) {
    const L = LABS.hg, t = L.tb, cam = this.g.cam, v = this.tb; let mv = false; this.dots.reset(); this.hot.reset(); this.gog.update(L.gogOn ? 1 : L.gog); mv = this.lamp.update(L.lamp, cam) || mv;
    /* 試管離開汞槽、轉正時，從鐵架前面繞過去 */
    const d = Math.abs(t.x - HG.TX), z = 0.75 * sstep(0, 46, d) * sstep(0, 46, Math.abs(t.x - HG.RACK)); v.put(t, z); const P = hgPowder(L), w = this.w = [2 * GR * 1, 0]; const full = HG_AF, gas = gasA(P.g + 1e-4), aH = full - gasA(P.g + P.pw), aP = full - gas, y0 = PY(levelPx(t, aH)), y1 = PY(levelPx(t, aP)); v.hg.set(-9, y0); v.pw.set(y0, y1); this.y1 = y1;
    this.plate.visible = t.plate > 0.02; this.plate.position.x = (1 - clamp(t.plate, 0, 1)) * 0.6; const len = HG.LEN / 80, gh = P.g / 80; let n = 0; if (L.p > 0.2 && Math.cos(t.a || 0) > 0.2) this.dq.forEach(o => { const k = clamp((L.p - o.t) * 6, 0, 1), y = len - 0.1 - o.h * (gh + 0.02); if (k <= 0 || o.h * (gh + 0.02) > gh - 0.03) return; const R0 = y > len - 0.2 ? Math.sqrt(Math.max(0, 0.04 - (y - len + 0.2) ** 2)) - 0.045 : GR / 80 - 0.008; this.dw.setMatrixAt(n++, m1.compose(v1.set(Math.cos(o.a) * R0, y, Math.sin(o.a) * R0), q1.identity(), v2.setScalar(o.r * k))); }); this.dw.count = n; this.dw.visible = n > 0; this.dw.instanceMatrix.needsUpdate = true; this.dish.scale.y = 1 + 0.045 * L.p;
    /* 凸透鏡一直在太陽到焦點的連線上 */
    const S = L.ln, f = hgFocus(L), Fp = V3(PX(f.x), PY(f.y), 0), zl = SUN.z * clamp((f.x - S.x) / (f.x - 104), 0, 1), lp = this.ln.position.set(PX(S.x), PY(S.y), zl), hk = sstep(0, 60, Math.hypot(S.x - HG.LENS.x, S.y - HG.LENS.y)), dir = V3(1, 0, 0.25).normalize().lerp(V3().copy(Fp).sub(SUN).normalize(), hk).normalize(); this.ln.quaternion.setFromUnitVectors(UP, dir); this.lb.position.set(lp.x, 0, lp.z); const pt = lp.y - 0.58, pb = 0.4; this.lp.position.set(lp.x, (pt + pb) / 2, lp.z); this.lp.scale.y = Math.max(0.05, pt - pb);
    const a = L.aim; [this.b1, this.b2].forEach((o, i) => { o.visible = a > 0.02; o.material.opacity = (i ? 0.17 : 0.1) * a; }); this.ry.forEach(q => q.forEach(o => { o.visible = a > 0.02; o.material.opacity = 0.42 * a; }));
    if (a > 0.02) { const A = V3().copy(Fp).addScaledVector(dir, -Fp.distanceTo(SUN)), u = V3(0, 0, 1).cross(dir).normalize(), w2 = V3().copy(dir).cross(u); this.span(this.b1, A, lp); this.span(this.b2, lp, Fp); this.ry.forEach((q, i) => { const o = V3(); if (i) o.addScaledVector(u, Math.cos(i * 1.0472) * 0.44).addScaledVector(w2, Math.sin(i * 1.0472) * 0.44); const e = V3().copy(lp).add(o); this.span(q[0], V3().copy(A).add(o), e); this.span(q[1], e, Fp); }); const h = a * (0.85 + 0.15 * Math.sin(T * 11)); this.hot.add(v1.copy(Fp).setZ(0.12), 0.55, rgb('#ffb04a'), 0.55 * h); this.hot.add(v1, 0.22, rgb('#fff4d0'), 0.95 * h); this.fl.position.copy(Fp).setZ(0.6); mv = true; }
    this.fl.intensity = a * 2.4; this.pm.emissiveIntensity = this.pc.emissiveIntensity = !L.moved && t.held ? 0.5 * a : 0;
    mv = this.sp.update(L.sp, 0, cam, this.dots) || mv; this.dots.flush(cam); this.hot.flush(cam);
    const sh = ['decompose', 'heat2', 'hold2'].includes(kin('hg')), lk = this.loupe; this.loupe = clamp(lk + (sh ? 2.5 : -2.5) * dt, 0, 1); if (this.loupe > 0) this.mic.set(hgAtoms(L.p, L.moved)); return mv || lk !== this.loupe;
  },
  draw(c) {
    const L = LABS.hg, m = this.g.cam, t = L.tb, tx = PX(HG.TX), Q = { x: 822, y: 152, r: 98 }; blit(c, this.scene, m);
    if (this.loupe > 0.01) { lens(c, Q.x, Q.y, Q.r, this.loupe, this.mic.sc, this.mic.cam); if (this.loupe > 0.4) { label(c, L.moved ? tr('汞照光 → 還是汞', 'Hg stays Hg') : '2HgO → 2Hg + O₂', Q.x, LS + 12, COL.yellow, 'center', 330); label(c, L.moved ? tr('汞原子沒有改變', 'Atoms unchanged') : L.p < 0.15 ? tr('氧化汞 HgO', 'Oxide: HgO') : tr('汞原子 Hg、氧分子 O₂', 'Hg atoms and O₂'), Q.x, Q.y + Q.r + LS * 1.5, COL.white, 'center', 330); } }
    else label(c, tr('裝置經過簡化，不按比例', 'Simplified, not to scale'), W - 16, LS + 10, '#b9cbc3', 'right', 460, false, LS * 0.94);
    if (!L.gogOn) under(c, m, tr('護目鏡', 'Goggles'), this.gog.x, 0, 0); under(c, m, tr('凸透鏡', 'Convex lens'), this.ln.position.x, this.ln.position.z, 1); under(c, m, tr('汞槽', 'Mercury dish'), tx, 0, 0); under(c, m, tr('試管架', 'Rack'), PX(HG.RACK), 0, 1); under(c, m, tr('酒精燈', 'Lamp'), PX(HG.LAMP), 0, 0);
    if (t.held && L.p < 0.05) { tag(c, m, tr('氧化汞（紅色粉末）', 'Mercury oxide (red)'), v2.set(tx + 0.12, PY(HG.MOUTH) + HG.LEN / 80 - 0.12, 0.15), 60, -66, '#ff9a8a'); tag(c, m, tr('汞', 'Mercury'), v2.set(tx - 0.18, 1.55, 0.1), isEn() ? -86 : -62, 34, '#dfe5ea'); }
    if (L.seen.gas && t.held) { tag(c, m, tr('氣體', 'Gas'), v2.set(tx, PY(HG.MOUTH) + HG.LEN / 80 - 0.12, 0.1), 0, -78, COL.white); tag(c, m, tr('管壁的汞珠', 'Hg droplets'), v2.set(tx + 0.17, PY(HG.MOUTH) + HG.LEN / 80 - 0.5, 0.1), 100, -52, '#dfe5ea'); }
    if (L.moved && L.again > 0.3 && L.cur) label(c, tr('汞：沒有變化', 'Mercury: no change'), 190, 330, '#dfe5ea', 'center', 200); if (L.seen.relight) label(c, tr('氧氣', 'Oxygen'), 640, 140, COL.o2);
  }
};
/* 微觀：6 個 HgO → 6 個 Hg＋3 個 O₂（數目不變；真的氧化汞是一整片晶體，這裡只畫 6 組） */
function hgAtoms(p, same) {
  const out = []; for (let i = 0; i < 6; i++) { const s = same ? 1 : ease(clamp((p - 0.1 - i * 0.1) / 0.3, 0, 1)), hx = -60 + (i % 3) * 46, hy = i > 2 ? 8 : 48, e = [-28 + (i % 3) * 28 + (i > 2 ? 14 : 0), 52 - (i > 2 ? 25 : 0)], pr = i >> 1; out.push({ el: 'Hg', x: lerp(hx, e[0], s) + (same ? Math.sin(T * 6 + i) * 1.2 : 0), y: lerp(hy, e[1], s) }); if (!same) out.push({ el: 'O', x: lerp(hx + 21, -44 + pr * 44 + (i % 2 ? 10 : -10), s), y: lerp(hy - 4, -28 - (pr % 2) * 16 - Math.sin(T * 2 + pr) * 4, s) }); } return out;
}

/* ═════════ 主迴圈：分頁顯示、畫布在螢幕上、而且有東西在動才畫 ═════════
   3D 只在有動作時重畫；只剩黃框在閃時，用上一張畫面加框，一秒約 20 次；都沒有就停。 */
const VS = [lv, wt, hg]; let raf = 0, last = 0, hold = false, drag = null, slow = 0, qual = 1, frames3d = 0;
VS.forEach(v => { v.cv = document.getElementById(v.id + 'Canvas'); v.c = v.cv.getContext('2d'); [v.base, v.b] = cv2(W, H); v.on = false; v.dirty = true; v.mv = true; v.ot = 0; });
const live = v => { if (document.hidden || !v.on || !v.cv.offsetWidth) return false; const f = document.querySelector('.fs-stage.fs-on'); return !f || f.contains(v.cv); };
/* 實驗台的時間：畫布看不到就暫停，不會跳過實驗 */
function tick(L, dt) { L.vt = (L.vt || 0) + dt; if (L.cur && L.cur !== L.pc3) L.cur.t0 = L.vt; kTick(L, L.vt, () => labUI(L)); L.pc3 = L.cur; }
function size(v) {
  const w = v.cv.getBoundingClientRect().width || W, n = clamp(Math.round(w * Math.min(2, window.devicePixelRatio || 1) * qual / 32), 20, 60), pw = n * 32, ph = n * 18;
  if (v.cv.width !== pw) { v.cv.width = v.base.width = pw; v.cv.height = v.base.height = ph; v.dirty = true; } if (R.w !== pw) { R.w = pw; R.h = ph; R.r.setSize(pw, ph, false); }
  LS = clamp(24 * 1000 / (v.cv.offsetWidth || W), 24, 31);
}
const busy3 = v => v.dirty || v.mv || !!LABS[v.id].cur || v.g && v.g.home;
const wants = v => { const L = LABS[v.id], s = labNow(L); return s && s.zone && !L.cur && !s.guess; };
function step(v, dt) {
  if (!v.scene) v.build(); const L = LABS[v.id], was = !!L.cur, g = v.g; tick(L, dt); if (was || L.cur) g.home = Math.abs(g.uy) + Math.abs(g.up) > 0.002 && !drag; if (g.home) { const k = Math.exp(-dt * 5); g.uy *= k; g.up *= k; if (Math.abs(g.uy) + Math.abs(g.up) < 0.002) g.uy = g.up = g.home = 0; } aim(g);
  if (was || v.dirty || !v.sh) { R.r.shadowMap.needsUpdate = true; v.sh = 1; } v.mv = v.update(dt) || was;
}
function render(v) { const c = v.b; c.setTransform(v.base.width / W, 0, 0, v.base.height / H, 0, 0); c.globalAlpha = 1; v.draw(c); frames3d++; v.dirty = false; }
function show(v) { const c = v.c; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(v.base, 0, 0); if (wants(v)) { c.setTransform(v.cv.width / W, 0, 0, v.cv.height / H, 0, 0); v.zn = v.zone(LABS[v.id].i); kTarget(c, T, v.zn); } else v.zn = null; }
function frame(now) {
  raf = 0; const act = VS.filter(live); if (!act.length || hold || dead) return; const real = (now - last) / 1000, dt = clamp(real, 0.001, 0.05); last = now; T += dt;
  let any3 = false; act.forEach(v => { size(v); if (busy3(v)) { any3 = true; step(v, dt); render(v); show(v); v.ot = T; } else if (wants(v) && T - v.ot > 0.05) { show(v); v.ot = T; } });
  if (any3 && real < 0.5) { slow = slow * 0.95 + real * 0.05; if (slow > 0.036 && qual > 0.55) { qual *= 0.8; slow = 0.016; } }
  if (act.some(v => busy3(v) || wants(v))) raf = requestAnimationFrame(frame);
}
function wake() {
  if (dead || hold || raf || !VS.some(live)) return;
  if (!R) { try { initGL(); extras(); } catch (e) { dead = true; R = null; console.warn('[atomics_1 3D] WebGL', e); noGL(); setInterval(() => VS.forEach(v => LABS[v.id].cur && tick(LABS[v.id], 0.1)), 100); return; } }
  last = performance.now(); raf = requestAnimationFrame(frame);
}
/* 沒有 WebGL：顯示說明；步驟按鈕、猜測、結果文字照常可用 */
function noGL() { VS.forEach(v => { v.cv.width = W; v.cv.height = H; v.c.fillStyle = '#17332a'; v.c.fillRect(0, 0, W, H); LS = clamp(24 * 1000 / (v.cv.offsetWidth || W), 24, 31); label(v.c, tr('這台裝置無法顯示 3D 畫面。下面的步驟、猜測和結果仍然可以操作。', 'This device cannot show the 3-D scene. The steps, predictions and results below still work.'), W / 2, H / 2 - 20, COL.yellow, 'center', 560); }); }
const poke = () => { VS.forEach(v => { v.dirty = true; }); if (dead) noGL(); else wake(); };
const io = new IntersectionObserver(es => { es.forEach(e => { const v = VS.find(q => q.cv === e.target); v.on = e.isIntersecting; if (v.on) v.dirty = true; }); wake(); }); VS.forEach(v => io.observe(v.cv));
new ResizeObserver(poke).observe(lv.cv); ['pb:tab', 'pb:lang', 'pb:lab', 'resize'].forEach(n => window.addEventListener(n, poke)); document.addEventListener('visibilitychange', wake); document.addEventListener('fullscreenchange', poke); if (document.fonts) document.fonts.ready.then(poke);

/* ═════════ 操作：點黃框做實驗、左右拖曳換角度 ═════════ */
VS.forEach(v => {
  const cv = v.cv, inZ = e => { if (!v.zn) return false; const p = kCanvasPt(cv, e, W, H); return kIn(v.zn, p.x, p.y); }; cv.style.touchAction = 'pan-y'; cv.style.cursor = 'grab';
  cv.addEventListener('pointerdown', e => { drag = { v, x: e.clientX, y: e.clientY, far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* 舊瀏覽器 */ } });
  cv.addEventListener('pointermove', e => { if (!drag || drag.v !== v) { cv.style.cursor = inZ(e) ? 'pointer' : 'grab'; return; } const z = window.__tvZoom || 1, dx = (e.clientX - drag.x) / z, dy = (e.clientY - drag.y) / z; drag.x = e.clientX; drag.y = e.clientY; drag.far += Math.abs(dx) + Math.abs(dy); if (drag.far > 7 && v.scene && !LABS[v.id].cur) { v.g.uy = clamp(v.g.uy - dx * 0.005, -0.5, 0.42); if (e.pointerType !== 'touch') v.g.up = clamp(v.g.up + dy * 0.004, -0.08, 0.32); v.dirty = true; wake(); } });
  cv.addEventListener('pointerup', e => { if (drag && drag.v === v && drag.far <= 7 && inZ(e)) labGo(v.id); drag = null; }); ['pointercancel', 'lostpointercapture'].forEach(n => cv.addEventListener(n, () => { drag = null; }));
});
/* 電視模式（CSS zoom）下按全螢幕：vw／vh 不會跟著 zoom 換算，要除以倍率，畫布才不會超出螢幕 */
const fsCss = document.createElement('style'); fsCss.textContent = VS.map(v => `#${v.id}-stage.fs-on>.v5-cv`).join(',') + '{--ar:1.778}@media (min-aspect-ratio:1/1){' + VS.map(v => `#${v.id}-stage.fs-on>.v5-cv`).join(',') + '{width:min(calc(100vw / var(--tvz,1) - var(--side) - 36px),calc((100vh / var(--tvz,1) - 24px) * 1.778));max-width:calc(100vw / var(--tvz,1) - var(--side) - 36px)}}'; document.head.appendChild(fsCss);
const tvz = () => { const z = String(window.__tvZoom || 1), r = document.documentElement; if (r.style.getPropertyValue('--tvz') !== z) { r.style.setProperty('--tvz', z); poke(); } }; tvz(); new MutationObserver(tvz).observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] }); window.addEventListener('resize', tvz);
wake();
/* 測試用：hold 停住迴圈、adv 推進時間、shot 畫一張 */
window.__w3 = { lv, wt, hg, wtGas, gasH, get raf() { return raf; }, get frames3d() { return frames3d; }, get dead() { return dead; }, hold(b) { hold = b; if (b && raf) { cancelAnimationFrame(raf); raf = 0; } if (!b) wake(); }, adv(id, s, h = 1 / 30) { if (!R) { initGL(); extras(); } const v = VS.find(q => q.id === id); size(v); for (let t = 0; t < s - 1e-6; t += h) { T += h; step(v, h); } }, shot(id) { const v = VS.find(q => q.id === id); size(v); aim(v.g); R.r.shadowMap.needsUpdate = true; render(v); show(v); } };
