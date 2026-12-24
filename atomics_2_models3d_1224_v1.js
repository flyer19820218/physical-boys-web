/* atomics_2 分頁 1 的三個 3D 畫面：原子模型演進（mv）、陰極射線管（cr）、α 粒子撞金箔（au）。
   流程、猜測、紀錄表、提示仍在 atomics_2.html 的 LABS（實驗台引擎）；這裡只負責畫面、時間推進和磁鐵。
   做法：三張畫布共用一個 WebGL renderer，畫好 3D 再貼到各自的 2D 畫布上，文字和計數板用 2D 畫，字才清楚。
   內容：共用工具 → 共用場景 → 原子模型 → 陰極射線管 → 金箔 → 主迴圈與操作 */
import * as THREE from './assets/vendor/three/three.module.js';

const W = 960, H = 540;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, p) => a + (b - a) * p;
const ease = p => p * p * (3 - 2 * p), sstep = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1));
const COL = { e: '#4dd2ff', p: '#ff8040', n: '#aab4b8', alpha: '#ffc04d', white: '#f6f3ea', soft: '#cfdad5', yellow: '#ffe066', green: '#9dffc0' };
const KIND = { most: '#9dffc0', some: '#ffd08a', back: '#ff8a8a' };
const rgb = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
let R = null, SH = null, dead = false, T = 0, LS = 24;
const v1 = V3(), v2 = V3(), v3 = V3(), q1 = new THREE.Quaternion(), m1 = new THREE.Matrix4();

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
/* 發光線段（射線、軌跡）：永遠面向鏡頭，中間亮、兩側柔 */
class Segs {
  constructor(scene, max, order = 3, test = true) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    const at = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.a = at('iA', 3); this.b = at('iB', 3); this.w = at('iW', 2); this.c = at('iC', 4); this.d = at('iD', 4); this.max = max; this.n = 0; this.g = g; g.instanceCount = 0;
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: test, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 iA,iB;attribute vec2 iW;attribute vec4 iC,iD;varying vec4 c;varying float v;void main(){vec4 a=modelViewMatrix*vec4(iA,1.),b=modelViewMatrix*vec4(iB,1.);vec4 p=mix(a,b,position.x);vec3 t=normalize(b.xyz-a.xyz+vec3(1e-6)),n=normalize(cross(t,normalize(-p.xyz)));p.xyz+=n*position.y*mix(iW.x,iW.y,position.x);v=position.y;c=mix(iC,iD,position.x);gl_Position=projectionMatrix*p;}',
      fragmentShader: 'varying vec4 c;varying float v;void main(){float q=1.-abs(v),h=1.-smoothstep(.08,.34,abs(v));gl_FragColor=vec4(mix(c.rgb,vec3(1.),h*.32),c.a*(q*q*.55+h*.75));}' });
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = order; scene.add(this.mesh);
  }
  reset() { this.n = 0; }
  add(a, b, w0, w1, c, a0, a1) { if (this.n >= this.max) return; const i = this.n++; this.a.setXYZ(i, a.x, a.y, a.z); this.b.setXYZ(i, b.x, b.y, b.z); this.w.setXY(i, w0, w1); this.c.setXYZW(i, c[0], c[1], c[2], a0); this.d.setXYZW(i, c[0], c[1], c[2], a1); }
  flush() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; for (const k of ['a', 'b', 'w', 'c', 'd']) this[k].needsUpdate = true; }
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
/* 正負號：貼在球面朝鏡頭的那一側 */
function sign(scene, s, col = '#10231d') { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: SH.sign[s], color: col, transparent: true, depthWrite: false, toneMapped: false })); o.renderOrder = 2; scene.add(o); return o; }
function putSign(o, p, r, cam, k = 1.15) { o.position.copy(p).addScaledVector(v3.copy(cam.position).sub(p).normalize(), r * 1.03); o.scale.setScalar(r * k); }
function wire(scene, pts, mat, r = 0.035) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'catmullrom', 0.4), 60, r, 10), mat); m.castShadow = true; scene.add(m); return m; }
function rbox(w, h, d, r) {   // 圓角方塊
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d - r, bevelEnabled: true, bevelSize: r * 0.5, bevelThickness: r * 0.5, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(d - r) / 2); return g;
}

/* ═════════ 共用場景：燈光、桌面、鏡頭 ═════════ */
function initGL() {
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(1); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.1; r.autoClear = true;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
  r.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
  R = { r, w: 0, h: 0 };
  const es = new THREE.Scene(); es.background = new THREE.Color('#152b24');
  const pan = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  pan('#fff3da', 9, -3, 8, 4, 9, 1.6); pan('#fff8ea', 5, 5, 5, 6, 2.2, 2.2); pan('#8fe9ff', 3.2, 8, 1, -3, 1.6, 7); pan('#fff6e0', 2.6, -8, 1, 2, 1.2, 6); pan('#ffd9a0', 1.6, 0, -4, 7, 9, 0.8); pan('#bfeee0', 1.6, 0, 3, -9, 10, 1.4);
  const pm = new THREE.PMREMGenerator(r), env = pm.fromScene(es, 0.02).texture; pm.dispose();
  const sg = s => { const [c, g] = cv2(128, 128); g.strokeStyle = '#ffffff'; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(30, 64); g.lineTo(98, 64); if (s === '+') { g.moveTo(64, 30); g.lineTo(64, 98); } g.stroke(); return tex(c); };
  const [bc, bg] = cv2(960, 540), G = bg.createRadialGradient(470, 210, 30, 480, 270, 640); G.addColorStop(0, '#2c5c4b'); G.addColorStop(0.45, '#1d4034'); G.addColorStop(1, '#10231d'); bg.fillStyle = G; bg.fillRect(0, 0, 960, 540);
  SH = { env, bg: tex(bc), sign: { '+': sg('+'), '-': sg('-') }, wood: woodTex('#7a5437', '#3a2413', '#b98a5c'), ball: woodTex('#e6bf62', '#a8792c', '#ffe9a8'),
    steel: new THREE.MeshStandardMaterial({ color: '#c3ccd0', metalness: 0.9, roughness: 0.28 }), brass: new THREE.MeshStandardMaterial({ color: '#d9ab52', metalness: 0.9, roughness: 0.27 }),
    black: new THREE.MeshStandardMaterial({ color: '#262f2f', metalness: 0.2, roughness: 0.45 }), box: new THREE.MeshStandardMaterial({ color: '#5a7a78', metalness: 0.45, roughness: 0.42 }) };
}
function stage(o) {
  const scene = new THREE.Scene(); scene.background = SH.bg; scene.environment = SH.env; scene.environmentIntensity = o.env || 0.75;
  const key = new THREE.DirectionalLight('#fff0d8', o.key || 2.4); key.position.set(-4, 9, 7); key.castShadow = !!o.table; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 26 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.025; key.shadow.radius = 4;
  const rim = new THREE.DirectionalLight('#7fdcff', 1.3); rim.position.set(6, 4, -7);
  scene.add(key, rim, new THREE.HemisphereLight('#b5ddd0', '#2c1d12', 0.55));
  if (o.table) {
    const t = SH.wood.clone(); t.repeat.set(2.4, 1); t.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.BoxGeometry(24, 0.4, 7.4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.02 })); m.position.set(0, o.table - 0.2, 0.7); m.receiveShadow = true; scene.add(m);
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
function toPx(p, cam) { v3.copy(p).project(cam); return { x: (v3.x + 1) / 2 * W, y: (1 - v3.y) / 2 * H }; }
/* 畫一張 3D，貼到 2D 畫布 */
function blit(c, scene, cam) { R.r.setViewport(0, 0, R.w, R.h); R.r.setScissorTest(false); R.r.render(scene, cam); c.drawImage(R.r.domElement, 0, 0, R.w, R.h, 0, 0, W, H); }
/* 圓形放大鏡：另一個小場景 */
function lens(c, x, y, r, k, scene, cam, over) {
  if (k < 0.01) return;
  const s = Math.min(R.h, Math.ceil(r * 2 * R.w / W)); R.r.setViewport(0, 0, s, s); R.r.setScissor(0, 0, s, s); R.r.setScissorTest(true); R.r.render(scene, cam); R.r.setScissorTest(false);
  c.save(); c.globalAlpha = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.save(); c.clip(); c.drawImage(R.r.domElement, 0, R.h - s, s, s, x - r, y - r, r * 2, r * 2); if (over) over(); c.restore();
  const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#fff3cf'); g.addColorStop(0.5, '#b98c3c'); g.addColorStop(1, '#f2d27e');
  c.strokeStyle = g; c.lineWidth = 7; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore();
}
/* 2D 文字 */
function label(c, s, x, y, col = COL.soft, align = 'center', max = 940) {
  let z = LS; c.font = `bold ${z}px "Noto Sans TC","JetBrains Mono",sans-serif`; let w = c.measureText(s).width; if (w > max) { z = Math.max(22, z * max / w); c.font = `bold ${z}px "Noto Sans TC","JetBrains Mono",sans-serif`; w = c.measureText(s).width; }
  let l = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; l = clamp(l, 14, W - 14 - w); y = clamp(y, z + 8, H - 14);
  c.fillStyle = 'rgba(13,32,26,.84)'; c.beginPath(); c.roundRect(l - 8, y - z * 0.98, w + 16, z * 1.36, 8); c.fill();
  c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, l, y); return { l, w, y };
}
function tag(c, cam, s, p, dx, dy, col) {   // 拉一條線指到 3D 位置
  const q = toPx(p, cam), x = q.x + dx, y = q.y + dy;
  c.strokeStyle = 'rgba(246,243,234,.6)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(x, y - (dy > 0 ? LS * 0.9 : -6)); c.stroke(); c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(q.x, q.y, 3.2, 0, 7); c.fill();
  label(c, s, x, y, col);
}
function zoneOf(cam, a, b) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < 8; i++) { const q = toPx(v2.set(i & 1 ? a[0] : b[0], i & 2 ? a[1] : b[1], i & 4 ? a[2] : b[2]), cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
  return { x: x0 - 8, y: y0 - 8, w: x1 - x0 + 16, h: y1 - y0 + 16 };
}

/* ═════════ 一、原子模型演進 ═════════
   換模型時不是換圖，而是同一批零件在動：
   道耳吞的實心球變透明 → 露出電子（湯姆森）→ 正電縮到中心、電子散到外圍（拉塞福）→ 原子核分成質子和中子（查兌克）
   以碳-12 為例：6 個電子、6 個質子、6 個中子，正負電相等（電中性） */
const MODEL = {
  dalton: { solid: 1, jelly: 0, R: 1.42, core: 0, es: 0, orb: 0, nn: 0 },
  thomson: { solid: 0, jelly: 1, R: 1.5, core: 0, es: 1, orb: 0, nn: 0 },
  rutherford: { solid: 0, jelly: 0, R: 0.24, core: 1, es: 1, orb: 1, nn: 0 },
  chadwick: { solid: 0, jelly: 0, R: 0.24, core: 0, es: 1, orb: 1, nn: 1 }
};
const mv = { id: 'mv', st: { ...MODEL.dalton }, from: null, k: 1, cur: 'dalton', q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0.5, 0)), drag: null,
  build() {
    const s = this.scene = stage({ env: 0.8, key: 2.2 }); this.g = rig({ t: V3(0, 0.12, 0), d: 11, yaw: 0, pitch: 0.08 }); aim(this.g);
    const sp = new THREE.SphereGeometry(1, 64, 48), sm = new THREE.SphereGeometry(1, 32, 22);
    const mat = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.18, ...o });
    this.solid = add(s, sp, mat('#ffffff', { map: SH.ball, transparent: true }), 0, 0, 0, false);
    this.jb = add(s, sp, glassMat(THREE.BackSide, { base: 0.2, edge: 0.25, tint: '#ff8a5a', env: 0.5 }), 0, 0, 0, false); this.jf = add(s, sp, glassMat(THREE.FrontSide, { base: 0.1, edge: 0.6, tint: '#ffa27a', env: 1.1 }), 0, 0, 0, false);
    this.jb.renderOrder = -1; this.jf.renderOrder = 6;
    this.core = add(s, sm, mat(COL.p, { transparent: true, emissive: '#7a2a08', emissiveIntensity: 0.5 }), 0, 0, 0, false); this.halo = add(s, sp, haloMat('#ff8a4a', 0.5, 0.01, 0), 0, 0, 0, false); this.halo.visible = false;
    this.cs = sign(s, '+');
    const fib = (n, r) => Array.from({ length: n }, (_, i) => { const y = 1 - (i + 0.5) * 2 / n, a = i * 2.399963, k = Math.sqrt(1 - y * y); return V3(Math.cos(a) * k * r, y * r, Math.sin(a) * k * r); });
    this.el = fib(6, 0.86).map((p, i) => ({ p, m: add(s, sm, mat(COL.e, { emissive: '#0e5f86', emissiveIntensity: 0.55 }), 0, 0, 0, false), s: sign(s, '-'), ring: i % 3, ph: i < 3 ? 0 : Math.PI }));
    this.pl = fib(6, 1.02).map(p => ({ p: p.applyAxisAngle(V3(0, 1, 0), 1.1).multiplyScalar(0.98), s: sign(s, '+', '#ffd9c2') }));
    const ico = new THREE.IcosahedronGeometry(0.315, 0).attributes.position, seen = [];
    for (let i = 0; i < ico.count; i++) { const p = V3().fromBufferAttribute(ico, i); if (!seen.some(q => q.distanceTo(p) < 0.01)) seen.push(p); }
    /* 質子、中子交錯排：試遍所有排法，挑「同類相鄰」最少的 */
    let bst = 99, P = [], N = []; for (let b = 0; b < 4096; b++) { const A = seen.filter((_, i) => b >> i & 1); if (A.length !== 6) continue; const D = seen.filter((_, i) => !(b >> i & 1)), adj = Q => Q.reduce((t, p, i) => t + Q.slice(i + 1).filter(q => q.distanceTo(p) < 0.4).length, 0), sc = adj(A) + adj(D) + Math.abs(adj(A) - adj(D)); if (sc < bst) { bst = sc; P = A; N = D; } }
    this.nu = [...P.map(p => [p, 'p']), ...N.map(p => [p, 'n'])].map(([p, k]) => ({ p, k, m: add(s, sm, mat(COL[k], k === 'p' ? { emissive: '#7a2a08', emissiveIntensity: 0.35 } : {}), 0, 0, 0, false), s: k === 'p' ? sign(s, '+') : null }));
    this.rings = [[0.45, 0.25], [-0.75, 0.5], [0.15, -0.85]].map(([x, z]) => { const m = add(s, new THREE.TorusGeometry(1.86, 0.011, 8, 160), new THREE.MeshBasicMaterial({ color: '#9fe6ff', transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0, false); m.geometry.rotateX(Math.PI / 2); m.userData.q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, 0, z)); return m; });
    this.dots = new Dots(s, 80);
  },
  down() { }, move(dx, dy) { this.q.premultiply(q1.setFromAxisAngle(V3(0, 1, 0), dx * 0.009)).premultiply(q1.setFromAxisAngle(V3(1, 0, 0), dy * 0.009)).normalize(); this.used = true; },
  update(dt) {
    if (MVS.cur !== this.cur) { this.cur = MVS.cur; this.from = { ...this.st }; this.k = 0; }
    if (this.k < 1) { this.k = Math.min(1, this.k + dt / 1.5); const e = ease(this.k), to = MODEL[this.cur]; for (const k in to) this.st[k] = lerp(this.from[k], to[k], e); }
    if (!drag || drag.v !== this) this.q.premultiply(q1.setFromAxisAngle(V3(0, 1, 0), dt * 0.16)).normalize();
    const S = this.st, cam = this.g.cam;
    this.solid.visible = S.solid > 0.01; this.solid.scale.setScalar(S.R * (S.solid > 0.99 ? 1 : 0.995)); this.solid.quaternion.copy(this.q); this.solid.material.opacity = S.solid; this.solid.material.depthWrite = S.solid > 0.98;
    const jl = clamp(1 - Math.max(S.solid, 0) * 0.6 - S.core * 1.05 - S.nn * 1.05, 0, 1) * (S.R > 0.3 ? 1 : 0); this.jb.visible = this.jf.visible = jl > 0.02 && S.solid < 0.97; [this.jb, this.jf].forEach(m => m.scale.setScalar(S.R));
    const co = clamp((S.core + S.nn) * 3 - 1.4, 0, 1) * clamp(1.15 - S.nn * 1.6, 0, 1); this.core.visible = co > 0.01; this.core.scale.setScalar(Math.max(0.05, S.R * (1 + S.nn * 0.6))); this.core.material.opacity = co; this.core.material.depthWrite = co > 0.9;
    this.cs.visible = co > 0.5; putSign(this.cs, v1.set(0, 0, 0), S.R, cam);
    const spin = T * 0.9;
    this.el.forEach((e, i) => {
      const o = this.rings[e.ring], a = spin * (1 - e.ring * 0.12) + e.ph + e.ring * 1.1;
      v1.set(Math.cos(a) * 1.86, 0, Math.sin(a) * 1.86).applyQuaternion(o.userData.q);
      v2.copy(e.p).multiplyScalar(1 + 0.02 * Math.sin(T * 2 + i)); v1.lerp(v2, 1 - S.orb).applyQuaternion(this.q); e.m.position.copy(v1);
      const r = 0.15 * S.es; e.m.visible = e.s.visible = r > 0.01; e.m.scale.setScalar(Math.max(r, 0.001)); putSign(e.s, e.m.position, r, cam);
    });
    const pk = clamp(1 - S.solid * 1.4, 0, 1) * clamp((S.R - 0.3) * 3, 0, 1);
    this.pl.forEach(o => { o.s.visible = pk > 0.02; o.s.material.opacity = pk; o.s.position.copy(o.p).multiplyScalar(S.R / 1.5).applyQuaternion(this.q); o.s.scale.setScalar(0.3); });
    this.nu.forEach(o => { const v = S.nn > 0.25; o.m.visible = v; if (o.s) o.s.visible = v; if (!v) return; const k = sstep(0.25, 1, S.nn); o.m.position.copy(o.p).multiplyScalar(0.35 + 0.65 * k).applyQuaternion(this.q); o.m.scale.setScalar(0.165 * (0.6 + 0.4 * k)); if (o.s) putSign(o.s, o.m.position, o.m.scale.x, cam); });
    this.rings.forEach(m => { m.quaternion.copy(this.q).multiply(m.userData.q); m.material.opacity = 0.55 * sstep(0.6, 1, S.orb); m.visible = m.material.opacity > 0.01; });
    this.dots.reset(); if (S.es > 0.3) this.el.forEach(e => this.dots.add(e.m.position, 0.75, rgb(COL.e), 0.22)); if (co > 0.1 || S.nn > 0.3) this.dots.add(v1.set(0, 0, 0), 1.9, rgb('#ff7a30'), 0.3); this.dots.flush(cam);
  },
  draw(c) {
    blit(c, this.scene, this.g.cam);
    /* 時間軸 */
    const xs = [130, 363, 597, 830], keys = ['dalton', 'thomson', 'rutherford', 'chadwick'], NM = { dalton: ['1803 道耳吞', '1803 Dalton'], thomson: ['1897 湯姆森', '1897 Thomson'], rutherford: ['1911 拉塞福', '1911 Rutherford'], chadwick: ['1932 查兌克', '1932 Chadwick'] };
    c.strokeStyle = 'rgba(246,243,234,.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(xs[0], 28); c.lineTo(xs[3], 28); c.stroke();
    keys.forEach((k, i) => { const on = k === this.cur; c.fillStyle = on ? COL.yellow : '#1b3d32'; c.strokeStyle = on ? COL.yellow : 'rgba(246,243,234,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(xs[i], 28, on ? 11 : 8, 0, 7); c.fill(); c.stroke(); c.font = `bold ${LS}px "Noto Sans TC","JetBrains Mono",sans-serif`; c.textAlign = 'center'; c.fillStyle = on ? COL.yellow : COL.soft; c.fillText(tr(...NM[k]), xs[i], 40 + LS); });
    const a = this.k < 1 ? sstep(0.35, 1, this.k) : 1; c.save(); c.globalAlpha = a;
    const LEG = { thomson: [['e', '電子（−）', 'Electron (−)'], ['+', '正電（＋）', 'Positive charge']], rutherford: [['p', '原子核（＋）', 'Nucleus (+)'], ['e', '電子（−）', 'Electron (−)']], chadwick: [['p', '質子（＋）', 'Proton (+)'], ['n', '中子（不帶電）', 'Neutron (0)'], ['e', '電子（−）', 'Electron (−)']] }[this.cur] || [];
    LEG.forEach(([k, z, e], i) => { const y = 122 + i * LS * 1.55; if (k === '+') { c.strokeStyle = '#ffd9c2'; c.lineWidth = 4; c.beginPath(); c.moveTo(24, y); c.lineTo(42, y); c.moveTo(33, y - 9); c.lineTo(33, y + 9); c.stroke(); } else { const g = c.createRadialGradient(29, y - 5, 1, 33, y, 13); g.addColorStop(0, '#f6f3ea'); g.addColorStop(0.35, COL[k]); g.addColorStop(1, '#17332a'); c.fillStyle = g; c.beginPath(); c.arc(33, y, 12, 0, 7); c.fill(); } c.fillStyle = COL.soft; c.textAlign = 'left'; c.font = `bold ${LS}px "Noto Sans TC","JetBrains Mono",sans-serif`; c.fillText(tr(z, e), 54, y + LS * 0.36); });
    const cap = { dalton: ['實心的小球，不能再分割', 'A solid ball that cannot be divided'], thomson: ['帶正電的球裡，嵌著帶負電的電子', 'Electrons set in a ball of positive charge'], rutherford: ['正電集中在很小的原子核，周圍幾乎是空的', 'Positive charge sits in a tiny nucleus; the rest is almost empty'], chadwick: ['碳-12：原子核有 6 個質子、6 個中子，外圍 6 個電子', 'Carbon-12: 6 protons + 6 neutrons, with 6 electrons outside'] }[this.cur];
    label(c, tr(...cap), W / 2, H - 18, COL.white);
    if (MODEL[this.cur].orb) { c.fillStyle = '#b9cbc3'; c.textAlign = 'right'; c.font = `bold ${LS * 0.94}px "Noto Sans TC",sans-serif`; (isEn() ? ['Nucleus enlarged;', 'orbits are a sketch'] : ['原子核放大了很多倍', '軌道是示意']).forEach((s, i) => c.fillText(s, W - 20, 124 + i * LS * 1.35)); }
    c.restore();
    if (!this.used) { c.fillStyle = '#b9cbc3'; c.textAlign = 'right'; c.font = `bold ${LS * 0.94}px "Noto Sans TC",sans-serif`; (isEn() ? ['↔ Drag to', 'turn the model'] : ['↔ 拖曳可以', '轉動模型']).forEach((s, i) => c.fillText(s, W - 20, H - 100 + i * LS * 1.3)); }
  }
};

/* ═════════ 二、湯姆森的陰極射線管 ═════════
   座標沿用舊實驗台（單位 1/100 像素，x 向右＝電子前進方向，y 向上，z 朝觀眾）。
   電場：電子帶負電，偏向正極板；兩板之間是拋物線，離開後走直線。
   磁場：F = q v × B，q < 0、v = +x。N 極在前 → B 朝 −z（指向裡面）→ v × B = +y → F 朝 −y，射線往下偏；磁極對調就往上偏。 */
const C = { X: 4.95, K: 1.6, A: 2.5, P0: 4.2, P1: 5.8, PY: 0.28, D: 0.2, S: 7.97, R: 0.5, SR: 1.02, M0: 6.05, M1: 6.75, MD: 0.13, TB: -1.95 };
const METAL = [['鋁', 'Al', '#d5dbde'], ['銅', 'Cu', '#d9814a'], ['鐵', 'Fe', '#80888c']];
/* 偏移量：x 用裝置座標，E 是電場（＋1＝上正下負），B 是磁場（＋1＝N 極在前） */
function crOff(x, E, B) {
  let y = 0;
  if (x > C.P0) y += x <= C.P1 ? C.D * E * ((x - C.P0) / (C.P1 - C.P0)) ** 2 : C.D * E + 2 * C.D * E / (C.P1 - C.P0) * (x - C.P1);
  if (x > C.M0) y -= x <= C.M1 ? C.MD * B * ((x - C.M0) / (C.M1 - C.M0)) ** 2 : C.MD * B + 2 * C.MD * B / (C.M1 - C.M0) * (x - C.M1);
  return y;
}
const cr = { id: 'cr', mag: 0, want: 0, pole: 1, pk: 1, loupe: 0, drag: null,
  build() {
    const s = this.scene = stage({ table: C.TB, env: 0.75 }), X = x => x - C.X, lx = g => g.rotateZ(-Math.PI / 2);
    this.g = rig({ t: V3(0.12, -0.42, 0), d: 12.3, yaw: 0.42, pitch: 0.2, ly: 0.5, lp: [-0.12, 0.45] });
    /* 玻璃管：內外兩層，邊緣才有厚度 */
    const prof = (e, seg) => { const a = []; const r = C.R - e, sr = C.SR - e; for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI / 2; a.push([Math.sin(t) * r, 1.14 + e + (1 - Math.cos(t)) * 0.42]); } a.push([r, 3], [r, 5], [r, 6.75]); for (let i = 0; i <= 14; i++) { const t = i / 14; a.push([lerp(r, sr, ease(t)), lerp(6.95, 7.72, t)]); } for (let i = 0; i <= 5; i++) { const t = i / 5 * Math.PI / 2; a.push([sr - 0.1 + Math.cos(t) * 0.1, 7.82 + Math.sin(t) * 0.12]); } for (let i = 1; i <= 8; i++) { const t = i / 8; a.push([(sr - 0.1) * (1 - t), 7.94 - e + 0.1 * (1 - (1 - t) ** 2)]); } return lx(new THREE.LatheGeometry(a.map(p => new THREE.Vector2(Math.max(0, p[0]), p[1])), seg)); };
    const gl = (g, side, o, ord) => { const m = add(s, g, glassMat(side, o), X(0), 0, 0, false); m.renderOrder = ord; return m; };
    const go = prof(0, 96), gi = prof(0.05, 80);
    gl(go, THREE.BackSide, { base: 0.03, edge: 0.3 }, 1); gl(gi, THREE.BackSide, { base: 0.01, edge: 0.18, env: 0.8 }, 2); gl(gi, THREE.FrontSide, { base: 0.01, edge: 0.22, env: 0.9 }, 11); gl(go, THREE.FrontSide, { base: 0.03, edge: 0.62, env: 1.7 }, 12);
    /* 管頭膠木座、接腳 */
    add(s, lx(new THREE.CylinderGeometry(0.36, 0.42, 0.34, 40)), SH.black, X(1.02)); add(s, lx(new THREE.CylinderGeometry(0.43, 0.43, 0.07, 40)), SH.brass, X(1.2)); add(s, lx(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 20)), SH.brass, X(0.76)); add(s, new THREE.SphereGeometry(0.085, 20, 14), SH.brass, X(0.64));
    /* 陰極（可以換金屬）、陽極（中間有小孔） */
    add(s, lx(new THREE.CylinderGeometry(0.035, 0.035, 0.48, 14)), SH.steel, X(1.38));
    this.km = new THREE.MeshStandardMaterial({ color: METAL[0][2], metalness: 0.75, roughness: 0.3 });
    this.kd = add(s, lx(new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.33, 0.03], [0.33, 0.1], [0.29, 0.11], [0.15, 0.06], [0, 0.045]].map(p => new THREE.Vector2(...p)), 56)), this.km, X(C.K - 0.06));
    this.am = new THREE.MeshStandardMaterial({ color: '#b9c3c6', metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide });
    add(s, lx(new THREE.LatheGeometry([[0.06, -0.05], [0.42, -0.05], [0.43, 0], [0.42, 0.05], [0.06, 0.05], [0.055, 0], [0.06, -0.05]].map(p => new THREE.Vector2(...p)), 56)), this.am, X(C.A));
    add(s, lx(new THREE.TorusGeometry(0.075, 0.018, 10, 30).rotateX(Math.PI / 2)), SH.brass, X(C.A + 0.05));
    const pin = (x, y0, y1) => add(s, new THREE.CylinderGeometry(0.028, 0.028, Math.abs(y1 - y0), 12), SH.steel, X(x), (y0 + y1) / 2); const cap = (x, y) => add(s, new THREE.CylinderGeometry(0.075, 0.095, 0.14, 24), SH.brass, X(x), y);
    pin(C.A, -0.4, -0.6); cap(C.A, -0.56);
    /* 偏轉板：帶電時變色 */
    const pg = rbox(1.6, 0.045, 0.56, 0.02); this.pt = new THREE.MeshStandardMaterial({ color: '#c3ccd0', metalness: 0.7, roughness: 0.32 }); this.pb = this.pt.clone();
    add(s, pg, this.pt, X(5), C.PY + 0.03); add(s, pg, this.pb, X(5), -C.PY - 0.03); pin(5, C.PY, 0.58); pin(5, -C.PY, -0.58); cap(5, 0.56); cap(5, -0.56);
    this.ps = [4.45, 5, 5.55].flatMap(x => [1, -1].map(k => ({ k, x, m: [sign(s, '+', '#fff0e6'), sign(s, '-', '#e6faff')] })));
    /* 螢光幕（管尾內側的螢光粉）＋刻度 */
    const [gc, g] = cv2(512, 512); g.fillStyle = 'rgba(176,226,170,.62)'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,62,44,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(256, 20); g.lineTo(256, 492); g.moveTo(20, 256); g.lineTo(492, 256); g.stroke();
    for (let i = -4; i <= 4; i++) { g.beginPath(); const y = 256 + i * 53, w = i % 2 ? 14 : 26; g.moveTo(256 - w, y); g.lineTo(256 + w, y); g.stroke(); }
    this.sm = new THREE.MeshStandardMaterial({ map: tex(gc), transparent: true, side: THREE.DoubleSide, roughness: 0.9, emissive: '#2f7a4c', emissiveIntensity: 0.12, depthWrite: false });
    const sd = add(s, new THREE.CircleGeometry(0.93, 64), this.sm, X(7.9), 0, 0, false); sd.rotation.y = Math.PI / 2; sd.renderOrder = 3;
    this.sl = new THREE.PointLight('#6dffa0', 0, 3.2, 1.8); s.add(this.sl);
    /* 木座、銅架 */
    const wm = new THREE.MeshStandardMaterial({ map: SH.wood, color: '#d2a27a', roughness: 0.42 }); add(s, rbox(5.4, 0.2, 1.1, 0.06), wm, X(5.15), C.TB + 0.12, -0.1);
    for (const x of [3.3, 7.02]) { const r = x > 6 ? 0.55 : 0.52; add(s, new THREE.CylinderGeometry(0.075, 0.075, -C.TB - r - 0.2, 24), SH.brass, X(x), (C.TB + 0.2 - r) / 2); add(s, new THREE.CylinderGeometry(0.2, 0.25, 0.09, 32), SH.brass, X(x), C.TB + 0.26);
      const u = add(s, new THREE.TorusGeometry(r, 0.055, 14, 48, Math.PI * 1.16), SH.brass, X(x)); u.rotation.set(0, Math.PI / 2, 0); u.geometry.rotateZ(Math.PI * 0.92 + Math.PI * 0.0); }
    /* 兩台電源 */
    const psu = (x, z, w, h) => { const p = new THREE.Group(); p.position.set(X(x), C.TB + h / 2 + 0.07, z); s.add(p); add(p, rbox(w, h, 0.8, 0.09), SH.box); const fr = add(p, rbox(w - 0.16, h - 0.14, 0.05, 0.05), SH.black, 0, 0, 0.42); [-1, 1].forEach(i => add(p, new THREE.CylinderGeometry(0.07, 0.08, 0.08, 16), SH.black, i * (w / 2 - 0.2), -h / 2 - 0.03, 0.2));
      const [mc, mg] = cv2(256, 160); mg.fillStyle = '#f3ecd6'; mg.fillRect(0, 0, 256, 160); mg.strokeStyle = '#24312c'; mg.lineWidth = 5; mg.beginPath(); mg.arc(128, 150, 108, Math.PI * 1.16, Math.PI * 1.84); mg.stroke(); for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.16 + 0.085 * i); mg.lineWidth = i % 2 ? 3 : 6; mg.beginPath(); mg.moveTo(128 + Math.cos(a) * 108, 150 + Math.sin(a) * 108); mg.lineTo(128 + Math.cos(a) * 88, 150 + Math.sin(a) * 88); mg.stroke(); }
      add(p, new THREE.PlaneGeometry(0.56, 0.35), new THREE.MeshStandardMaterial({ map: tex(mc), roughness: 0.5 }), -w / 2 + 0.48, 0.07, 0.462, false); const nd = new THREE.Group(); nd.position.set(-w / 2 + 0.48, -0.09, 0.475); p.add(nd); add(nd, new THREE.BoxGeometry(0.018, 0.25, 0.012), new THREE.MeshStandardMaterial({ color: '#c23a2a', roughness: 0.5 }), 0, 0.12, 0, false);
      const kn = new THREE.Group(); kn.position.set(w / 2 - 0.3, -0.02, 0.46); p.add(kn); const kb = add(kn, new THREE.CylinderGeometry(0.13, 0.15, 0.13, 32), SH.steel); kb.rotation.x = Math.PI / 2; add(kn, new THREE.BoxGeometry(0.03, 0.12, 0.02), SH.black, 0, 0.05, 0.07);
      const led = new THREE.MeshStandardMaterial({ color: '#38493f', emissive: '#7dffa0', emissiveIntensity: 0, roughness: 0.3 }); add(p, new THREE.SphereGeometry(0.05, 16, 12), led, w / 2 - 0.62, 0.12, 0.46); return { p, nd, kn, led, w, h }; };
    this.hv = psu(1.75, 1.0, 1.7, 0.86); this.fb = psu(5.0, 1.05, 1.7, 0.78);
    const post = (o, x, col) => { const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.2 }); add(o.p, new THREE.CylinderGeometry(0.07, 0.085, 0.16, 20), m, x, o.h / 2 + 0.08, 0); add(o.p, new THREE.SphereGeometry(0.06, 16, 12), SH.brass, x, o.h / 2 + 0.18, 0); return m; };
    post(this.hv, -0.55, COL.e); post(this.hv, 0.35, COL.p); this.tp = [post(this.fb, -0.45, '#9aa6a8'), post(this.fb, 0.45, '#9aa6a8')];
    const wm2 = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0 }); this.w1 = wm2(COL.e); this.w2 = wm2(COL.p); this.wt = wm2('#8f9a9e'); this.wb = wm2('#8f9a9e');
    const hy = C.TB + 0.86 + 0.25, fy = C.TB + 0.78 + 0.25;
    wire(s, [[X(1.2), hy, 1.0], [X(1.05), hy + 0.32, 1.0], [X(0.55), hy + 0.5, 0.7], [X(0.42), -0.2, 0.25], [X(0.62), 0, 0]], this.w1);
    wire(s, [[X(2.1), hy, 1.0], [X(2.15), hy + 0.2, 0.95], [X(2.42), hy + 0.12, 0.5], [X(C.A), -0.85, 0.1], [X(C.A), -0.6, 0]], this.w2);
    wire(s, [[X(4.55), fy, 1.05], [X(4.5), fy + 0.25, 0.95], [X(4.05), -0.72, 0.72], [X(3.92), 0.1, 0.78], [X(4.25), 0.72, 0.5], [X(4.8), 0.86, 0.1], [X(5), 0.62, 0]], this.wt);
    wire(s, [[X(5.45), fy, 1.05], [X(5.4), fy + 0.1, 0.95], [X(5.12), fy + 0.16, 0.5], [X(5), -0.6, 0]], this.wb);
    /* 馬蹄形磁鐵：從上方跨過管頸，一腳在前、一腳在後 */
    const half = k => { const sh = new THREE.Shape(), cy = 0.72, ro = 1.0, ri = 0.63, yb = -0.12; sh.moveTo(0, cy + ro); sh.absarc(0, cy, ro, Math.PI / 2, k > 0 ? 0 : Math.PI, k > 0); sh.lineTo(k * ro, yb); sh.lineTo(k * ri, yb); sh.lineTo(k * ri, cy); sh.absarc(0, cy, ri, k > 0 ? 0 : Math.PI, Math.PI / 2, k < 0); sh.closePath(); const g2 = new THREE.ExtrudeGeometry(sh, { depth: 0.52, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 24 }); g2.translate(0, 0, -0.26); g2.rotateY(-Math.PI / 2); return g2; };   // 形狀的 x 變成場景的 z（+x → +z）
    this.mg = new THREE.Group(); s.add(this.mg); const mm = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 });
    this.mr = new THREE.Group(); this.mg.add(this.mr); add(this.mr, half(1), mm('#d8402f')); add(this.mr, half(-1), mm('#3f74c9')); const tip = z => add(this.mr, rbox(0.55, 0.18, 0.39, 0.03), SH.steel, 0, -0.2, z); tip(0.815); tip(-0.815);
    /* 射線 */
    this.beam = new Segs(s, 420, 5); this.ghost = new Segs(s, 200, 13, false); this.dots = new Dots(s, 90, 6);
    /* 放大鏡裡的小場景：兩板之間（或磁極之間）的電子 */
    const u = this.mic = stage({ env: 0.8, key: 2 }); this.mc = new THREE.PerspectiveCamera(26, 1, 0.1, 40); this.mc.position.set(1.1, 0.75, 9.2); this.mc.lookAt(0, 0, 0); this.mc.updateMatrixWorld();
    this.mpt = this.pt.clone(); this.mpb = this.pt.clone(); this.mpl = [add(u, rbox(4.4, 0.2, 1.3, 0.05), this.mpt, 0, 1.42, 0, false), add(u, rbox(4.4, 0.2, 1.3, 0.05), this.mpb, 0, -1.42, 0, false)];
    this.mps = [-1.05, 0, 1.05].flatMap(x => [1, -1].map(k => ({ k, x, m: [sign(u, '+', '#fff0e6'), sign(u, '-', '#e6faff')] })));
    this.me = Array.from({ length: 5 }, () => ({ m: add(u, new THREE.SphereGeometry(0.24, 32, 22), new THREE.MeshPhysicalMaterial({ color: COL.e, roughness: 0.3, clearcoat: 0.7, emissive: '#0e5f86', emissiveIntensity: 0.5 }), 0, 0, 0, false), s: sign(u, '-') })); this.mt = new Segs(u, 60);
  },
  zone(n) { const X = x => x - C.X, cam = this.g.cam; if (n === 'hv') return zoneOf(cam, [X(0.9), C.TB, 0.6], [X(2.6), C.TB + 0.9, 1.45]); if (n === 'fb') return zoneOf(cam, [X(4.15), C.TB, 0.65], [X(5.85), C.TB + 0.85, 1.5]); return zoneOf(cam, [X(1.4), -0.42, 0], [X(1.75), 0.42, 0]); },
  move(dx, dy, touch) { const g = this.g; g.uy = clamp(g.uy - dx * 0.006, -0.62, 0.4); if (!touch) g.up = clamp(g.up + dy * 0.005, -0.1, 0.4); g.home = 0; },
  update(dt) {
    const L = LABS.cr, X = x => x - C.X; this.L = L;
    if (L.cur && !this.busy) { this.want = 0; this.g.home = 1; } this.busy = !!L.cur; if (L.beam < 0.5) this.want = 0;
    if (this.g.home) { const k = Math.exp(-dt * 5); this.g.uy *= k; this.g.up *= k; }
    this.mag += clamp(this.want - this.mag, -dt * 1.1, dt * 1.1); this.pk += clamp(this.pole - this.pk, -dt * 2, dt * 2); aim(this.g);
    const m = ease(this.mag), E = L.fld * (1 - clamp(this.mag * 2, 0, 1)), B = sstep(0.55, 1, this.mag) * this.pk, on = L.hv > 0.5; this.E = E; this.B = B;
    /* 磁鐵 */
    this.mg.visible = this.mag > 0.01; this.mg.position.set(X((C.M0 + C.M1) / 2), 0.12 + (1 - m) * 3.2, 0); this.mr.rotation.y = (1 - this.pk) / 2 * Math.PI;
    if (this.mag > 0.001 && this.mag < 0.999 || Math.abs(this.pk) < 0.999 || !this.shOk || Math.abs(this.mag - (this.lm || 0)) > 1e-4) { R.r.shadowMap.needsUpdate = true; this.shOk = true; } this.lm = this.mag;
    /* 電源、板、導線的顏色 */
    this.hv.nd.rotation.z = lerp(0.95, -0.55, L.hv); this.hv.kn.rotation.z = lerp(0.8, -1.4, L.hv); this.hv.led.emissiveIntensity = on ? 2.6 : 0;
    this.fb.nd.rotation.z = lerp(0.95, -0.55, Math.abs(E)); this.fb.kn.rotation.z = -E * 1.4; this.fb.led.emissiveIntensity = Math.abs(E) > 0.05 ? 2.6 : 0;
    const gray = new THREE.Color('#9aa6a8'), mix = k => gray.clone().lerp(v3c(k > 0 ? COL.p : COL.e), Math.min(1, Math.abs(k)));
    [[this.pt, E], [this.pb, -E]].forEach(([q, k]) => { q.color.copy(mix(k)); q.emissive.copy(q.color); q.emissiveIntensity = 0.28 * Math.abs(k); });
    [[this.wt, E], [this.wb, -E], [this.tp[0], E], [this.tp[1], -E]].forEach(([q, k]) => q.color.copy(mix(k)));
    this.w1.color.copy(gray).lerp(v3c(COL.e), 0.35 + 0.65 * L.hv); this.w2.color.copy(gray).lerp(v3c(COL.p), 0.35 + 0.65 * L.hv);
    this.ps.forEach(o => { const k = E * o.k; o.m.forEach((q, i) => { q.visible = Math.abs(k) > 0.05 && (k > 0) === (i === 0); q.material.opacity = Math.min(1, Math.abs(k)); q.position.set(X(o.x), o.k * (C.PY + 0.03), 0.34); q.scale.setScalar(0.26); q.renderOrder = 8; q.material.depthTest = false; }); });
    this.km.color.set(METAL[L.metal][2]); const sw = L.swap, moving = L.cur && L.cur.n === 'swap' ? sw : 1; this.kd.scale.setScalar(Math.max(0.02, moving)); this.kd.visible = moving > 0.03;
    /* 射線：陰極整面射出，被陽極擋下，只有穿過小孔的那一束往前 */
    const I = L.beam * (moving < 1 ? 0 : 1), end = C.K + (C.S - 0.08 - C.K) * L.beam, ce = rgb('#59d6ff'), P = x => V3(X(x), crOff(x, E, B), 0);
    this.beam.reset(); this.ghost.reset(); this.dots.reset();
    if (I > 0.01) {
      const a1 = Math.min(end, C.A - 0.05); this.beam.add(P(C.K + 0.05), P(a1), 0.27, 0.27, ce, 0.2, 0.12);
      if (end > C.A) { const n = 90; let p = P(C.A - 0.05); for (let i = 1; i <= n; i++) { const q = P(lerp(C.A - 0.05, end, i / n)); this.beam.add(p, q, 0.05, 0.05, ce, 0.95, 0.95); this.beam.add(p, q, 0.17, 0.17, ce, 0.24, 0.24); this.ghost.add(p, q, 0.032, 0.032, ce, 0.26, 0.26); p = q; } }
      for (let i = 0; i < 22; i++) { const x = C.K + 0.1 + ((T * 0.42 + i / 22) % 1) * (C.S - C.K - 0.2); if (x < end) { const p = P(x); this.dots.add(p, 0.2, rgb('#c9f4ff'), 0.95); } }
    }
    const hit = I > 0 && L.beam >= 1; this.sl.intensity = hit ? 2.6 + Math.sin(T * 31) * 0.15 : 0; this.sm.emissiveIntensity = hit ? 0.3 : 0.12;
    if (hit) { const p = P(7.93); this.sl.position.set(X(8.25), p.y, 0); this.spot = p; this.dots.add(p, 0.95, rgb('#5dff98'), 0.8); this.dots.add(p, 0.42, rgb('#caffdc'), 1); }
    this.beam.flush(); this.ghost.flush(); this.dots.flush(this.g.cam);
    /* 放大鏡 */
    const mShow = this.mag > 0.9, eShow = Math.abs(E) > 0.05 && L.cur && ['field', 'hold', 'flip'].includes(L.cur.n); this.loupe = clamp(this.loupe + (eShow || mShow ? 1 : -1) * dt * 2.5, 0, 1); if (this.loupe > 0) {
      if (mShow || eShow) this.lk = mShow ? 'B' : 'E';
      const isB = this.lk === 'B', f = isB ? -B : E; this.mpl.forEach(o => { o.visible = !isB; }); this.mpt.color.copy(mix(E)); this.mpb.color.copy(mix(-E));
      this.mps.forEach(o => { const k = E * o.k; o.m.forEach((q, i) => { q.visible = !isB && Math.abs(k) > 0.05 && (k > 0) === (i === 0); q.position.set(o.x, o.k * 1.42, 0.8); q.scale.setScalar(0.5); q.material.depthTest = false; }); });
      this.mt.reset(); const y = x => f * 0.95 * ((x + 2.3) / 4.6) ** 2; for (let i = 0; i < 24; i++) { const a = -2.5 + i * 5 / 24, b = a + 5 / 24; this.mt.add(V3(a, y(Math.max(a, -2.3)), 0), V3(b, y(Math.max(b, -2.3)), 0), 0.1, 0.1, ce, 0.4, 0.4); } this.mt.flush();
      this.me.forEach((e, i) => { const x = -2.7 + ((T * 0.3 + i / 5) % 1) * 5.4; e.m.position.set(x, y(Math.max(x, -2.3)), 0); putSign(e.s, e.m.position, 0.24, this.mc); });
    }
  },
  draw(c) {
    const L = this.L, cam = this.g.cam, X = x => x - C.X, M = METAL[L.metal], E = this.E, B = this.B; blit(c, this.scene, cam);
    const en = isEn(), up = LS * 0.2;
    tag(c, cam, tr(`陰極（${M[0]}）`, `Cathode (${M[1]})`), V3(X(1.6), 0.3, 0), -52, -62 - up, COL.white); tag(c, cam, tr('陽極（有小孔）', 'Anode (slit)'), V3(X(C.A), 0.4, 0), en ? 100 : 96, -62 - up, COL.white);
    if (this.mag < 0.05) tag(c, cam, tr('偏轉板', 'Plates'), V3(X(5.55), C.PY + 0.05, 0.1), 40, -78 - up, COL.white);
    tag(c, cam, tr('螢光幕', 'Screen'), V3(X(7.9), 0.9, 0), this.mag > 0.05 ? 34 : 10, -34 - up, COL.white);
    const h1 = toPx(V3(X(1.75), C.TB, 1.5), cam), h2 = toPx(V3(X(5), C.TB, 1.55), cam); label(c, tr('高壓電源', 'High voltage'), h1.x, h1.y + LS * 1.8); if (this.loupe < 0.5) label(c, E > 0.05 ? tr('電場：上＋ 下−', 'Field: top +, bottom −') : E < -0.05 ? tr('電場：上− 下＋', 'Field: top −, bottom +') : tr('電場電源（關）', 'Plate supply (off)'), h2.x, h2.y + LS * 1.8, Math.abs(E) > 0.05 ? COL.yellow : COL.soft);
    label(c, L.beam > 0.5 ? tr('真空玻璃管｜射線本身看不見，亮線是畫出來的路徑', 'Vacuum tube | the ray itself is invisible; the bright line shows its path') : tr('真空玻璃管', 'Vacuum tube'), 16, LS + 12, L.beam > 0.5 ? COL.green : COL.soft, 'left', 920);
    if (this.mag > 0.9 && Math.abs(this.pk) > 0.9) { const p = toPx(V3(X(6.4), 0.55, 1.02), cam), q = toPx(V3(X(6.42), 0.78, -0.8), cam), f = this.pk > 0; c.font = `bold ${LS * 1.7}px "JetBrains Mono","Noto Sans TC",sans-serif`; c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.fillText(f ? 'N' : 'S', p.x, p.y + 12); c.fillText(f ? 'S' : 'N', q.x, q.y + 12); }
    if (this.loupe > 0.01) {
      const r = 104, x = W - r - 14, y = H - r - 12, isB = this.lk === 'B', a = toPx(V3(X(isB ? 6.4 : 5.7), 0, 0.2), cam);
      c.save(); c.globalAlpha = this.loupe; c.strokeStyle = 'rgba(255,224,102,.75)'; c.lineWidth = 2.5; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(x - r * 0.72, y - r * 0.72); c.stroke(); c.restore();
      lens(c, x, y, r, this.loupe, this.mic, this.mc, () => {
        if (!isB) return; c.strokeStyle = COL.yellow; c.lineWidth = 3; [-58, 0, 58].forEach(i => [-66, 66].forEach(j => { const px = x + i, py = y + j; c.beginPath(); c.arc(px, py, 11, 0, 7); c.stroke(); c.beginPath(); if (this.pk > 0) { c.moveTo(px - 7, py - 7); c.lineTo(px + 7, py + 7); c.moveTo(px + 7, py - 7); c.lineTo(px - 7, py + 7); c.stroke(); } else { c.arc(px, py, 3.5, 0, 7); c.fillStyle = COL.yellow; c.fill(); } })); });
      if (this.loupe > 0.6) label(c, isB ? (this.pk > 0 ? tr('⊗ 磁場指向裡面', '⊗ field into the page') : tr('⊙ 磁場指向外面', '⊙ field out of the page')) : tr('電子被＋吸、被−推', 'Pulled to +, pushed by −'), x - r - 16, H - 20, COL.yellow, 'right');
    }
  }
};
const v3c = c => new THREE.Color(c);

/* ═════════ 三、α 粒子撞金箔 ═════════
   裝置：鉛盒 → 金箔 → 一圈螢光幕。偏轉角用固定的亂數表（和舊實驗台相同），比例放大過，畫面上有寫。
   放大：原子裡的軌跡用庫侖斥力（1/r²，外圍電子的遮蔽用指數衰減）一步一步算出來，不是手畫的。 */
const A = { R: 1.9, Y: 0.62, S: -3.3, SPD: 4.3, GAP: 0.16 };
function auAngle(i) {
  const r = labH(i * 7.31 + 1.7), s = labH(i * 3.17 + 5.1) < 0.5 ? -1 : 1;
  if (i === 37 || i === 81) return s * (i === 37 ? 2.55 : 2.2);
  if (r < 0.10) return s * (0.2 + labH(i + 9.3) * 0.75);
  if (r < 0.13) return s * (1.05 + labH(i + 4.4) * 0.45);
  return s * labH(i + 2.2) * 0.05;
}
const auKind = a => { a = Math.abs(a); return a < 0.17 ? 'most' : a < Math.PI / 2 ? 'some' : 'back'; };
const NUC = 0.13, ALP = 0.055, V0 = 3, KQ = 0.24 * V0 * V0 / 2, SCR = 0.32;
const atoms = []; for (let l = 0; l < 4; l++) { const o = l % 2; for (let j = 0; j < 3 - o; j++) for (let k = 0; k < 3 - o; k++) atoms.push(V3(-3 + l * 2, (j - 1) * 2 + o, (k - 1) * 2 + o)); }
/* 算一條軌跡：每 1/60 秒記一點 */
function path(y, z) {
  const p = V3(-6, y, z), v = V3(V0, 0, 0), f = V3(), d = V3(), out = [p.clone()]; let t = 0, nx = 1 / 60, near = 9;
  while (t < 7 && p.x > -6.4 && p.x < 6.4 && Math.abs(p.y) < 4.2 && Math.abs(p.z) < 5) {
    f.set(0, 0, 0); let rm = 9; for (const a of atoms) { d.copy(p).sub(a); const r = d.length(); if (r < rm) rm = r; if (r < 2.4) f.addScaledVector(d, KQ / (r * r * r) * Math.exp(-r / SCR)); }
    near = Math.min(near, rm); const h = clamp(rm * 0.012, 0.0004, 1 / 240); v.addScaledVector(f, h); p.addScaledVector(v, h); t += h; if (t >= nx) { out.push(p.clone()); nx += 1 / 60; }
  }
  return { pts: out, th: Math.acos(clamp(v.x / v.length(), -1, 1)), near };
}
const au = { id: 'au', z: 0, view: 0, sp: 0, n: 0, mt: 0, al: [],
  build() {
    const s = this.scene = stage({ table: -0.3, env: 0.8 }); this.g = rig({ t: V3(-0.38, 0.02, 0.1), d: 13.6, yaw: -0.46, pitch: 0.66 });
    /* 真空室底盤 */
    const met = new THREE.MeshStandardMaterial({ color: '#46605a', metalness: 0.75, roughness: 0.42 }); add(s, new THREE.CylinderGeometry(2.42, 2.5, 0.2, 96), met, 0, -0.12); const rg = add(s, new THREE.TorusGeometry(2.4, 0.05, 12, 120), SH.steel, 0, 0); rg.rotation.x = Math.PI / 2;
    add(s, new THREE.CylinderGeometry(1.84, 1.84, 0.02, 96), new THREE.MeshStandardMaterial({ color: '#243b34', metalness: 0.4, roughness: 0.6 }), 0, 0);
    for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * Math.PI * 2; add(s, new THREE.CylinderGeometry(0.06, 0.06, 0.07, 6), SH.steel, Math.cos(a) * 2.22, 0.01, Math.sin(a) * 2.22); }
    /* 一圈螢光幕：左邊留缺口。CylinderGeometry 的角度從 +z 往 +x 量，缺口對準 −x */
    const st = Math.PI * 1.5 + A.GAP, ln = Math.PI * 2 - A.GAP * 2, hh = 1.02, arc = (r, h, y, m) => { const o = add(s, new THREE.CylinderGeometry(r, r, h, 160, 1, true, st, ln), m, 0, y, 0, false); return o; };
    this.sm = new THREE.MeshStandardMaterial({ color: '#6aa483', emissive: '#2f7a4e', emissiveIntensity: 0.22, roughness: 0.9, side: THREE.BackSide }); arc(A.R, hh, 0.02 + hh / 2, this.sm);
    const go = arc(A.R + 0.05, hh, 0.02 + hh / 2, glassMat(THREE.FrontSide, { base: 0.05, edge: 0.3, tint: '#8fe0b0' })); go.renderOrder = 8;
    const band = (y, m) => { const o = add(s, new THREE.TorusGeometry(A.R + 0.025, 0.035, 10, 160, ln), m, 0, y, 0, false); o.rotation.x = -Math.PI / 2; o.geometry.rotateZ(-Math.PI + A.GAP); return o; }; band(0.03, SH.brass); band(0.03 + hh, SH.brass);
    /* 金箔與框 */
    const [fc, fg] = cv2(256, 256); fg.fillStyle = '#808080'; fg.fillRect(0, 0, 256, 256); let sd = 3; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { fg.strokeStyle = rn() < 0.5 ? '#b0b0b0' : '#505050'; fg.globalAlpha = 0.5; fg.lineWidth = 1 + rn() * 3; fg.beginPath(); const x = rn() * 256, y = rn() * 256; fg.moveTo(x, y); fg.lineTo(x + (rn() - 0.5) * 130, y + (rn() - 0.5) * 130); fg.stroke(); }
    add(s, new THREE.BoxGeometry(0.012, 0.74, 1.04), new THREE.MeshStandardMaterial({ color: '#ffcf4a', metalness: 0.95, roughness: 0.4, bumpMap: tex(fc, false), bumpScale: 1.4, emissive: '#b07a08', emissiveIntensity: 0.55 }), 0, A.Y, 0);
    [-0.55, 0.55].forEach(z => add(s, new THREE.BoxGeometry(0.07, 0.86, 0.06), SH.steel, 0, A.Y, z)); [-0.4, 0.4].forEach(y => add(s, new THREE.BoxGeometry(0.07, 0.06, 1.1), SH.steel, 0, A.Y + y, 0)); add(s, new THREE.CylinderGeometry(0.05, 0.05, 0.26, 16), SH.steel, 0, 0.1); add(s, new THREE.CylinderGeometry(0.16, 0.19, 0.05, 24), SH.steel, 0, 0.03);
    /* 鉛盒：上方切開，看得到裡面的放射源和通道 */
    const pb = new THREE.MeshStandardMaterial({ color: '#6d777d', metalness: 0.5, roughness: 0.6 }), bx = (w, h, d, x, y, z) => add(s, rbox(w, h, d, 0.03), pb, x, y, z);
    bx(1.35, 0.82, 0.36, -3.95, 0.11 + 0.1, 0.32); bx(1.35, 0.82, 0.36, -3.95, 0.11 + 0.1, -0.32); add(s, new THREE.BoxGeometry(1.33, 0.42, 0.3), pb, -3.95, 0.02, 0); add(s, new THREE.BoxGeometry(0.22, 0.8, 0.3), pb, -4.51, 0.21, 0);
    [[-3.95, 0.32], [-3.95, -0.32]].forEach(([x, z]) => add(s, rbox(1.35, 0.3, 0.36, 0.03), pb, x, 0.72, z)); add(s, new THREE.BoxGeometry(0.22, 0.3, 0.3), pb, -4.51, 0.72, 0);
    this.src = new THREE.MeshStandardMaterial({ color: '#ffb84d', emissive: '#ff9a2a', emissiveIntensity: 1.6, roughness: 0.4 }); add(s, new THREE.CylinderGeometry(0.11, 0.11, 0.16, 24), this.src, -4.2, A.Y - 0.02, 0); const hl = new THREE.PointLight('#ffa040', 1.4, 1.6, 1.6); hl.position.set(-4.1, A.Y + 0.35, 0); s.add(hl);
    this.lid = add(s, rbox(0.09, 0.5, 0.42, 0.03), SH.steel, -3.22, A.Y, 0);
    this.segs = new Segs(s, 900, 5); this.dots = new Dots(s, 420, 6); this.fl = new Dots(s, 80, 9, false); this.tr = [];
    /* —— 金箔裡面 —— */
    const m = this.mic = stage({ env: 0.8, key: 2 }); this.mg = rig({ t: V3(0, 0.0, 0), d: 14.6, yaw: 0.2, pitch: 0.12 });
    const cl = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 40, 28), haloMat('#4dbdf0', 0.34, 2.0, 0.1), atoms.length), nu = new THREE.InstancedMesh(new THREE.SphereGeometry(NUC, 28, 20), new THREE.MeshPhysicalMaterial({ color: COL.p, roughness: 0.3, clearcoat: 0.7, emissive: '#a33a0c', emissiveIntensity: 0.6 }), atoms.length);
    atoms.forEach((p, i) => { m1.makeTranslation(p.x, p.y, p.z); cl.setMatrixAt(i, m1); nu.setMatrixAt(i, m1); }); cl.renderOrder = 1; m.add(cl, nu); this.ns = atoms.map(p => { const o = sign(m, '+'); o.userData.p = p; return o; });
    this.am = new THREE.InstancedMesh(new THREE.SphereGeometry(ALP, 20, 14), new THREE.MeshStandardMaterial({ color: COL.alpha, emissive: '#ffae2e', emissiveIntensity: 1.2, roughness: 0.3 }), 60); this.am.frustumCulled = false; m.add(this.am); this.ms = new Segs(m, 2600, 4); this.md = new Dots(m, 80, 5);
    /* 事先算好：直直穿過的 24 條，偏轉、彈回各 2 條 */
    let sd2 = 11; const r2 = () => (sd2 = sd2 * 16807 % 2147483647) / 2147483647; this.str = []; for (let i = 0; i < 400 && this.str.length < 24; i++) { const q = path((r2() - 0.5) * 4.6, (r2() - 0.5) * 4.4); if (q.th < 0.06) this.str.push(q); }
    const tg = atoms.filter(p => p.z > 0.5); const at = (x, y) => tg.filter(p => Math.abs(p.x - x) < 0.1 && Math.abs(p.y - y) < 0.1).pop(); const aimAt = (a, b) => path(a.y + b, a.z);
    this.spc = [[aimAt(at(-1, 1), 0.10), 'some'], [aimAt(at(-1, -1), 0.012), 'back'], [aimAt(at(-1, -1), -0.13), 'some'], [aimAt(at(-3, 0), 0.02), 'back']];
  },
  zone(n) { const c = this.g.cam; return n === 'box' ? zoneOf(c, [-4.65, 0, -0.5], [-3.15, 0.9, 0.5]) : zoneOf(c, [0, 0.1, -0.6], [0, 1.08, 0.6]); },
  move(dx, dy, touch) { const g = this.z > 0.5 ? this.mg : this.g; g.uy = clamp(g.uy - dx * 0.006, -0.55, 0.55); if (!touch) g.up = clamp(g.up + dy * 0.005, -0.35, 0.4); g.home = 0; },
  update(dt) {
    const L = LABS.au, F = V3(0, A.Y, 0); this.L = L; if (!this.shOk) { this.shOk = true; R.r.shadowMap.needsUpdate = true; } if (L.cur && !this.busy) { this.g.home = 1; if (L.cur.n === 'look') { this.view = 1; this.mt = 0; this.al.length = 0; this.sp = 0; this.nx = 0; } else this.view = 0; } this.busy = !!L.cur;
    if (!L.seen.nuc && !(L.cur && L.cur.n === 'look')) this.view = 0;
    if (this.g.home) { const k = Math.exp(-dt * 5); this.g.uy *= k; this.g.up *= k; }
    this.z = clamp(this.z + (this.view ? 1 : -1) * dt / 1.6, 0, 1); const z = ease(this.z);
    aim(this.g, lerp(this.g.d, 1.1, sstep(0, 0.85, z)), v1.copy(this.g.t).lerp(v2.set(0, A.Y, 0), sstep(0, 0.5, z)).clone()); aim(this.mg, lerp(34, this.mg.d, sstep(0.35, 1, z)));
    if (Math.abs((this.lo || 0) - L.open) > 1e-3) { R.r.shadowMap.needsUpdate = true; this.lo = L.open; } this.lid.position.y = A.Y + 0.62 * ease(L.open);
    /* 裝置：發射、撞箔、落在螢光幕上 */
    if (L.firing) { L.spawn += dt; while (L.spawn > 0.075) { L.spawn -= 0.075; const i = L.n++; L.pa.push({ i, x: A.S, y: (labH(L.n * 1.3) - 0.5) * 0.05, z: (labH(L.n * 2.9) - 0.5) * 0.04, a: null, r: 0 }); } }
    const dir = a => v2.set(Math.cos(a), 0, Math.sin(a));
    this.segs.reset(); this.dots.reset(); this.fl.reset();
    L.pa = L.pa.filter(q => {
      const d = A.SPD * dt; if (q.a === null) { q.x += d; if (q.x >= 0) { q.r = q.x; q.x = 0; q.a = auAngle(q.i); } } else q.r += d;
      if (q.a !== null && q.r >= A.R - 0.02) { const k = auKind(q.a); L.cnt[k]++; const e = V3().copy(F).addScaledVector(dir(q.a), A.R - 0.02); e.y += q.y; L.fl.push({ p: e, life: 1, k }); if (k !== 'most') this.tr.push({ p: e.clone(), k, life: 1 }); labSee(L, k); return false; }
      const c = rgb(q.a === null ? COL.alpha : KIND[auKind(q.a)] === KIND.most ? COL.alpha : KIND[auKind(q.a)]), p = V3(), b = V3();
      if (q.a === null) { p.set(q.x, A.Y + q.y, q.z); b.set(Math.max(A.S, q.x - 0.34), A.Y + q.y, q.z); } else { p.copy(F).addScaledVector(dir(q.a), q.r); p.y += q.y; b.copy(F).addScaledVector(dir(q.a), auKind(q.a) === 'most' ? Math.max(0, q.r - 0.34) : 0); b.y += q.y; }
      this.segs.add(b, p, 0.012, 0.045, c, 0.1, 0.95); this.dots.add(p, 0.2, c, 1); return true;
    });
    this.tr = this.tr.filter(q => { q.life -= dt * 0.45; if (q.life > 0) { this.segs.add(v1.copy(F), q.p, 0.03, 0.03, rgb(KIND[q.k]), 0.65 * q.life, 0.65 * q.life); return true; } return false; }); if (!L.n) this.tr.length = 0;
    L.fl = L.fl.filter(f => { f.life -= dt * 1.6; if (f.life <= 0) return false; this.fl.add(f.p, 0.75, rgb('#5dff98'), 0.85 * f.life); this.fl.add(f.p, 0.26, rgb('#eafff0'), f.life); return true; });
    this.segs.flush(); this.dots.flush(this.g.cam); this.fl.flush(this.g.cam); this.src.emissiveIntensity = 1.4 + Math.sin(T * 5) * 0.25;
    /* 金箔裡面 */
    if (this.z > 0.2) {
      this.mt += dt; this.sp -= dt; if (this.sp <= 0) { this.sp = 0.3; const q = this.str[Math.floor(labH(this.n++ * 3.3) * this.str.length)]; if (q && !this.al.some(a => a.q === q && a.t < 1.5)) this.al.push({ q, k: 'most', t: 0 }); }
      const due = 1.4 + this.nx * 2.6; if (this.mt > due) { const [q, k] = this.spc[this.nx++ % 4]; this.al.push({ q, k, t: 0 }); }
      this.ms.reset(); this.md.reset(); let n = 0;
      this.al = this.al.filter(o => {
        o.t += dt; const L2 = o.q.pts.length, i = Math.min(L2 - 1, Math.floor(o.t * 60)), over = o.t - L2 / 60, sp = o.k !== 'most', hold = sp ? 1.6 : 0.3; if (over > hold) return false; const f = over > 0 ? 1 - over / hold : 1, c = rgb(KIND[o.k]);
        const st = sp ? 0 : Math.max(0, i - 26), step = sp ? 3 : 6; for (let j = st; j < i; j += step) { const e = Math.min(i, j + step), u = sp ? 0.8 : (j - st) / (i - st + 1); this.ms.add(o.q.pts[j], o.q.pts[e], sp ? 0.05 : 0.03, sp ? 0.05 : 0.03, c, u * f * 0.9, (sp ? 0.8 : (e - st) / (i - st + 1)) * f * 0.9); }
        if (over <= 0 && n < 60) { const p = o.q.pts[i]; m1.makeTranslation(p.x, p.y, p.z); this.am.setMatrixAt(n++, m1); this.md.add(p, 0.5, rgb(COL.alpha), 0.5); } return true;
      });
      this.am.count = n; this.am.instanceMatrix.needsUpdate = true; this.ms.flush(); this.md.flush(this.mg.cam); this.ns.forEach(o => putSign(o, o.userData.p, NUC, this.mg.cam, 1.2));
    }
  },
  draw(c) {
    const L = this.L, cam = this.g.cam, z = ease(this.z), k = sstep(0.45, 0.85, z), en = isEn();
    if (k < 1) blit(c, this.scene, cam);
    if (k > 0) { c.save(); c.globalAlpha = k; blit(c, this.mic, this.mg.cam); c.restore(); }
    if (z < 0.05) {
      tag(c, cam, tr('鉛盒（放射性物質）', 'Lead box (source)'), V3(-3.95, 0.3, 0.5), en ? 8 : 14, 74, COL.white); tag(c, cam, tr('金箔', 'Gold foil'), V3(0, 0.3, 0.52), 0, 62, COL.yellow); tag(c, cam, tr('一圈螢光幕', 'Ring of fluorescent screen'), V3(-0.7, 1.04, -1.77), -60, -40, COL.green);
      label(c, tr('偏轉的比例放大了：真實大約 8000 個才彈回 1 個', 'Swerves exaggerated: really about 1 in 8000 bounces back'), W / 2, H - 18, COL.soft);
      const x = 712, y = 18, w = 232, rh = LS * 1.42, h = LS * 1.7 + rh * 3 + 6; c.fillStyle = 'rgba(13,32,26,.9)'; c.strokeStyle = 'rgba(255,224,102,.6)'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill(); c.stroke();
      c.font = `bold ${LS}px "Noto Sans TC",sans-serif`; c.textAlign = 'center'; c.fillStyle = COL.yellow; c.fillText(tr('閃光計數', 'Flash count'), x + w / 2, y + LS * 1.35);
      [['most', '直直穿過', 'Straight'], ['some', '偏轉', 'Swerved'], ['back', '彈回來', 'Back']].forEach(([q, a, b], i) => { const yy = y + LS * 1.45 + rh * (i + 1) - 4; c.fillStyle = KIND[q]; c.textAlign = 'left'; c.fillText(tr(a, b), x + 16, yy); c.textAlign = 'right'; c.font = `bold ${LS * 1.12}px "JetBrains Mono","Noto Sans TC",sans-serif`; c.fillText(String(L.cnt[q]), x + w - 16, yy); c.font = `bold ${LS}px "Noto Sans TC",sans-serif`; });
    } else if (k > 0.9) {
      const m = this.mg.cam; label(c, tr('金箔裡的金原子（只畫幾層）｜原子核放大很多倍，偏轉的機會也放大了', 'Gold atoms (only a few layers). Nuclei and the chance of a swerve are enlarged'), W / 2, LS + 12, COL.soft);
      tag(c, m, tr('原子核（＋）很小、很重', 'Nucleus (+): tiny, heavy'), atoms.find(p => p.x > 2.5 ? p.y > 0.5 && p.z > 0.5 : false) || atoms[0], en ? 40 : 70, -64, '#ffb08a'); label(c, tr('藍霧：電子的範圍', 'Blue: electrons'), 16, H - 18, '#9fe6ff', 'left');
      this.al.forEach(o => { if (o.k === 'most') return; const i = Math.min(o.q.pts.length - 1, Math.floor(o.t * 60)); const q = o.q.pts[i], j = o.q.pts.findIndex((p, n) => n > 5 && (o.k === 'back' ? p.x < o.q.pts[n - 1].x : Math.abs(p.y - o.q.pts[0].y) > 0.35)); if (j < 0 || i < j) return; const p = toPx(o.q.pts[j], m); label(c, o.k === 'back' ? tr('正面靠近 → 彈回來', 'Head-on → bounces back') : tr('擦過原子核旁 → 被推開', 'Near a nucleus → pushed aside'), p.x + (o.k === 'back' ? -40 : 90), p.y + (o.k === 'back' ? 62 : 70), KIND[o.k]); });
      label(c, tr('大部分的 α 粒子（＋）直直穿過', 'Most alphas (+) go straight through'), W - 16, H - 18, KIND.most, 'right');
    }
  }
};

/* ═════════ 主迴圈：只有這個分頁、而且畫布在螢幕上才跑 ═════════ */
const VS = [mv, cr, au]; let raf = 0, last = 0, hold = false, drag = null, slow = 0, qual = 1;
const isEn = () => currentLang === 'en';
VS.forEach(v => { v.cv = document.getElementById(v.id + 'Canvas'); v.c = v.cv.getContext('2d'); v.on = false; });
const live = v => { if (document.hidden || !v.on || !v.cv.offsetWidth) return false; const f = document.querySelector('.fs-stage.fs-on'); return !f || f.contains(v.cv); };
/* 實驗台的時間：畫布看不到就暫停，不會跳過實驗 */
function tick(L, dt) { L.vt = (L.vt || 0) + dt; if (L.cur && L.cur !== L.pc3) L.cur.t0 = L.vt; kTick(L, L.vt, () => labUI(L)); L.pc3 = L.cur; }
function size(v) {
  const w = v.cv.getBoundingClientRect().width || W, n = clamp(Math.round(w * Math.min(2, window.devicePixelRatio || 1) * qual / 32), 20, 60), pw = n * 32, ph = n * 18;
  if (v.cv.width !== pw) { v.cv.width = pw; v.cv.height = ph; } if (R.w !== pw) { R.w = pw; R.h = ph; R.r.setSize(pw, ph, false); }
  LS = clamp(24 * 1000 / v.cv.offsetWidth, 24, 32);
}
function step(v, dt) { if (!v.scene) v.build(); if (v.id !== 'mv') tick(LABS[v.id], dt); size(v); v.update(dt); }
function paint(v) {
  size(v); const c = v.c; c.setTransform(v.cv.width / W, 0, 0, v.cv.height / H, 0, 0); c.globalAlpha = 1; c.textBaseline = 'alphabetic'; v.draw(c);
  const L = LABS[v.id], s = L && labNow(L); if (s && s.zone && !L.cur && !s.guess && !(v === au && v.z > 0)) { v.zn = v.zone(s.zone); kTarget(c, T, v.zn); } else v.zn = null;
}
function frame(now) {
  raf = 0; const act = VS.filter(live); if (!act.length || hold || dead) return;
  const real = (now - last) / 1000, dt = clamp(real, 0.001, 0.05); last = now; T += dt;
  if (real < 0.5) { slow = slow * 0.95 + real * 0.05; if (slow > 0.036 && qual > 0.55) { qual *= 0.8; slow = 0.016; } }
  act.forEach(v => { step(v, dt); paint(v); }); magUI(); raf = requestAnimationFrame(frame);
}
function wake() {
  if (dead || hold || raf || !VS.some(live)) return;
  if (!R) { try { initGL(); } catch (e) { dead = true; R = null; console.warn('[atomics_2 3D] WebGL', e); VS.forEach(v => { v.cv.width = W; v.cv.height = H; LS = 26; label(v.c, tr('這台裝置無法顯示 3D 畫面，請換一台裝置或更新瀏覽器', 'This device cannot show the 3-D scene'), W / 2, H / 2, COL.yellow); }); setInterval(() => ['cr', 'au'].forEach(k => LABS[k].cur && tick(LABS[k], 0.1)), 100); return; } }
  last = performance.now(); raf = requestAnimationFrame(frame);
}
const io = new IntersectionObserver(es => { es.forEach(e => { const v = VS.find(q => q.cv === e.target); v.on = e.isIntersecting; }); wake(); }); VS.forEach(v => io.observe(v.cv));
document.addEventListener('visibilitychange', wake); window.addEventListener('pb:tab', wake); window.addEventListener('pb:lang', () => { magUI(true); wake(); });

/* 版面（AGENTS 3.5）：畫布 → 結果 → 說明 → 按鈕（縮小、放最下面）；曉臻的提示搬進操作框，學生先讀提示再按 */
const css = document.createElement('style'); css.textContent = `
#cr-stage .controls,#au-stage .controls{align-items:stretch}
#cr-stage .wb-status,#au-stage .wb-status{order:1;min-height:0}#cr-stage .wb-status:empty,#au-stage .wb-status:empty{display:none}
#cr-stage .controls .lab-tip,#au-stage .controls .lab-tip{order:2;margin:0;width:100%;min-height:116px}
#cr-stage .controls .lab-tip img,#au-stage .controls .lab-tip img{width:58px;height:96px;flex:0 0 58px}
#cr-stage .controls .ctrl-row,#au-stage .controls .ctrl-row{order:3}
#cr-stage .controls .action-btn,#au-stage .controls .action-btn{min-height:46px!important;font-size:20px!important;padding:6px 16px}
#cr-stage .controls .lab-go,#au-stage .controls .lab-go{min-width:250px}
#cr-stage .action-btn:disabled,#au-stage .action-btn:disabled{opacity:.45;cursor:default}
#mv-desc{order:-1;margin-top:0;width:100%}`; document.head.appendChild(css);
['cr', 'au'].forEach(k => { const st = document.getElementById(k + '-stage'); st.querySelector('.controls').appendChild(st.querySelector('.lab-tip')); });

/* ═════════ 操作：拖曳轉動、點黃框、磁鐵、金箔切換 ═════════ */
VS.forEach(v => {
  const cv = v.cv; cv.style.touchAction = 'pan-y'; cv.style.cursor = 'grab';
  const inZ = e => { if (!v.zn) return false; const p = kCanvasPt(cv, e, W, H); return kIn(v.zn, p.x, p.y); };
  cv.addEventListener('pointerdown', e => { drag = { v, x: e.clientX, y: e.clientY, far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* 舊瀏覽器 */ } });
  cv.addEventListener('pointermove', e => { if (!drag || drag.v !== v) { cv.style.cursor = inZ(e) ? 'pointer' : 'grab'; return; } const z = window.__tvZoom || 1, dx = (e.clientX - drag.x) / z, dy = (e.clientY - drag.y) / z; drag.x = e.clientX; drag.y = e.clientY; drag.far += Math.abs(dx) + Math.abs(dy); if (drag.far > 7 && v.scene) v.move(dx, dy, e.pointerType === 'touch'); });
  cv.addEventListener('pointerup', e => { if (drag && drag.v === v && drag.far <= 7 && inZ(e)) labGo(v.id); drag = null; }); ['pointercancel', 'lostpointercapture'].forEach(n => cv.addEventListener(n, () => { drag = null; }));
});
/* 按了步驟鈕而畫布大半在畫面外：捲回畫布，才看得到實驗 */
['cr', 'au'].forEach(k => document.getElementById(k + '-go').addEventListener('click', () => { const v = k === 'cr' ? cr : au, r = v.cv.getBoundingClientRect(); if (Math.min(innerHeight, r.bottom) - Math.max(0, r.top) < r.height * 0.6 && !v5FullOn(k + '-stage')) v.cv.scrollIntoView({ block: 'center', behavior: 'smooth' }); }));
const el = id => document.getElementById(id), bM = el('cr-mag'), bF = el('cr-flip'), nM = el('cr-magnote'), bV = el('au-view'); let mk = '';
bM.addEventListener('click', () => { cr.want = cr.want ? 0 : 1; cr.g.home = 1; magUI(); }); bF.addEventListener('click', () => { cr.pole = -cr.pole; magUI(); }); bV.addEventListener('click', () => { au.view = au.view ? 0 : 1; au.al.length = 0; au.mt = 0; au.nx = 0; magUI(); });
function magUI(force) {
  const L = LABS.cr, ok = L.beam >= 1 && !L.cur, on = !!cr.want, a2 = !!LABS.au.seen.nuc && !LABS.au.cur, k = [ok, on, cr.pole, isEn(), a2, au.view].join(); if (k === mk && !force) return; mk = k;
  bM.disabled = !ok; bF.disabled = !ok || !on; bM.textContent = on ? tr('🧲 拿開磁鐵', '🧲 Remove the magnet') : tr('🧲 放上磁鐵', '🧲 Add a magnet'); bF.textContent = tr('🔁 N、S 極對調', '🔁 Swap N and S');
  nM.style.display = on ? '' : 'none'; if (on) nM.innerHTML = (cr.pole > 0 ? tr('N 極在前、S 極在後：亮點往<b>下</b>偏。', 'N pole in front, S pole behind: the spot moves <b>down</b>. ') : tr('S 極在前、N 極在後：亮點往<b>上</b>偏。', 'S pole in front, N pole behind: the spot moves <b>up</b>. ')) + tr('磁場也能讓射線轉彎；磁力和前進方向、磁場方向都<b>垂直</b>，不是被 N 極或 S 極吸過去。（電場先關掉，只看磁鐵）', 'A magnetic field bends the ray too. The force is <b>perpendicular</b> to both the motion and the field; no pole attracts the ray. (The electric field is off here.)');
  bV.style.display = a2 ? '' : 'none'; bV.textContent = au.view ? tr('🧪 看整個裝置', '🧪 See the whole set-up') : tr('🔍 看金箔裡面', '🔍 See inside the foil');
}
magUI(); wake();
/* 測試用：hold 停住迴圈、adv 推進時間、shot 畫一張 */
window.__m3 = { mv, cr, au, crOff, path, get raf() { return raf; }, get qual() { return qual; }, info: () => R && R.r.info.render, hold(b) { hold = b; if (b && raf) { cancelAnimationFrame(raf); raf = 0; } if (!b) wake(); }, adv(id, s, h = 1 / 30) { if (!R) initGL(); const v = VS.find(q => q.id === id); for (let t = 0; t < s - 1e-6; t += h) { T += h; step(v, h); } magUI(); }, shot(id) { paint(VS.find(q => q.id === id)); } };
