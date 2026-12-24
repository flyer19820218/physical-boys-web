/* 導電實驗台 3D 共用模組（atomics_3 石墨與鑽石、atomics_4 三類物質）。
   流程、猜測、提示、結論仍由各頁原本的實驗台引擎（LABS／labMake）負責；這裡只換掉「畫面」：
   引擎每一格呼叫 cfg.draw，draw 就在這裡畫 3D，所以沒有另外開 requestAnimationFrame（離開分頁、頁面隱藏時引擎不會呼叫）。
   WebGL 開不起來時保留原本的 2D 畫面。
   內容：樣式 → 小工具 → 材質 → 寶石（內部光線追蹤）→ 器材 → 導線與電子 → 粒子 → 放大鏡 → 實驗台 */
import * as THREE from './assets/vendor/three/three.module.js';
export { THREE };

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = p => p * p * (3 - 2 * p);
export const COL = { e: '#4dd2ff', pos: '#ff8040', Na: '#b9a3ff', Cl: '#8fd65a', O: '#55e9ff', H: '#f6f3ea', C: '#ff9a3c', Cu: '#d98a5b' };
const zoomOf = () => window.__tvZoom || 1;
export function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ═════════ 樣式 ═════════ */
function addCss() {
  if (document.getElementById('c3-css')) return;
  const el = document.createElement('style'); el.id = 'c3-css';
  el.textContent = `
.fs-stage.c3-lab{display:flex;flex-direction:column}
.c3-lab>h2{order:0}.c3-lab>p{order:1}.c3-lab>.lab-steps{order:2}.c3-lab>.v5-cv{order:3}.c3-lab .c3-res{order:4}.c3-lab .wb-status{order:5}.c3-lab>.lab-tip{order:6}
.c3-lab .ctrl-row{order:7}.c3-lab>.fs-row{order:8}.c3-lab .c3-true{order:9}.c3-lab>.v5-notes{order:10}
.c3-lab>.controls{display:contents}
.c3-lab>.v5-cv{border:2px solid rgba(255,224,102,.4);border-radius:16px;margin-top:10px;background:#0f211c}
.c3-lab>.v5-cv>canvas{display:none}
.c3-view{position:relative;width:100%;height:clamp(400px,calc(100vh / var(--tvz,1) - 300px),560px);overflow:hidden;touch-action:pan-y;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.c3-view:active{cursor:grabbing}
.v5-cv .c3-view canvas{position:absolute;inset:0;width:100%;height:100%;max-width:none;margin:0;display:block;border:0;background:none}
.c3-view svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.c3-lb{position:absolute;left:0;top:0;pointer-events:none;white-space:nowrap;font:700 22px/1.25 'Noto Sans TC',sans-serif;color:#f6f3ea;padding:2px 9px;border-radius:9px;background:rgba(17,38,31,.8);will-change:transform}
.c3-lb.pol{font:700 27px/1 'JetBrains Mono',monospace;padding:0;width:34px;height:34px;line-height:32px;text-align:center;border-radius:50%;background:#11261f;border:2px solid currentColor}
.c3-lb.neg{color:#4dd2ff}.c3-lb.posi{color:#ff8040}
.c3-lb.on{color:#11261f;background:#ffe066;box-shadow:0 0 22px rgba(255,224,102,.65)}
.c3-lb.off{color:#f6f3ea;background:#44564f}
.c3-tg{position:absolute;left:0;top:0;margin:0;padding:0;min-height:0;border:3px dashed #ffe066;border-radius:16px;background:rgba(255,224,102,.07);cursor:pointer;animation:c3p 1s ease-in-out infinite alternate;-webkit-tap-highlight-color:transparent}
@keyframes c3p{from{box-shadow:0 0 0 0 rgba(255,224,102,.0)}to{box-shadow:0 0 0 7px rgba(255,224,102,.32),inset 0 0 18px rgba(255,224,102,.25)}}
.c3-cap{position:absolute;pointer-events:none;text-align:center;font:700 23px/1.35 'Noto Sans TC',sans-serif;color:#f6f3ea;background:rgba(17,38,31,.9);border:1.5px solid rgba(255,224,102,.5);border-radius:12px;padding:6px 12px;transform:translateX(-50%);opacity:0;white-space:nowrap;width:max-content}
.c3-cap b{color:#ffe066;font-size:inherit}.c3-cap span{font-size:22px;font-weight:500}
.c3-cap .lg{display:flex;justify-content:center;gap:4px 16px;flex-wrap:wrap}
.c3-cap .lg span{display:inline-flex;align-items:center;gap:7px;font-size:22px}
.c3-cap .lg i{display:inline-block;flex:none;border-radius:50%;width:20px;height:20px;font:700 18px/18px 'JetBrains Mono',monospace;color:#11261f;text-align:center;font-style:normal}
.c3-cap em{font-style:normal;font-size:inherit}.c3-cap sup{font-size:.7em;line-height:0}
.c3-flow{position:absolute;left:12px;bottom:10px;pointer-events:none;font:700 22px/1.3 'Noto Sans TC',sans-serif;color:#4dd2ff;background:rgba(17,38,31,.86);border-radius:10px;padding:5px 12px;opacity:0;transition:opacity .35s}
.c3-res{margin-top:10px;border-radius:14px;padding:10px 18px;min-height:54px;font-size:24px;line-height:1.45;font-weight:700;text-align:center;background:#1b3d32;border:2px solid rgba(246,243,234,.2)}
.c3-res b{color:#ffe066;font-size:inherit}.c3-res.lit{border-color:#ffe066}
.c3-lab .wb-status{margin-top:8px;font-size:22px}.c3-lab .wb-status:empty{display:none}
.c3-lab>.lab-tip{margin-top:10px}.c3-lab .lab-tip img{width:58px;height:100px;flex:0 0 58px}
.c3-lab .ctrl-row{margin-top:10px}.c3-lab .action-btn{min-height:46px;font-size:20px;padding:6px 16px}
.c3-lab .lab-go{min-width:0;min-height:48px!important;font-size:21px!important}
.c3-lab.c3-ask .lab-go,.c3-lab.c3-ask [id$="-reset"]{display:none!important}
.c3-lab .ctrl-name{white-space:nowrap}
.c3-true{margin:10px 0 0!important;font-size:20px;line-height:1.55;color:#a3b8b0}
.c3-lab>.v5-notes{margin-top:22px}
@media (max-width:1000px){.c3-view{height:min(58vw,520px)}}
.fs-stage.fs-on.c3-lab>.controls{display:flex;order:7}.fs-stage.fs-on.c3-lab .c3-view{height:auto;aspect-ratio:var(--ar)}
.fs-stage.fs-on.c3-lab>.v5-cv{border:2px solid rgba(255,224,102,.4)}
.fs-stage.fs-on.c3-lab .c3-true{order:9;font-size:18px;width:var(--side)}
@media (prefers-reduced-motion:reduce){.c3-tg{animation:none}}
/* 手機：舞台加高、標籤縮小，才不會疊在一起 */
@media (max-width:600px){.c3-view{height:330px}.c3-lb{font-size:13px;padding:1px 5px;border-radius:6px}.c3-lb.pol{font-size:17px;width:22px;height:22px;line-height:20px;padding:0}
.c3-cap{font-size:14px;padding:3px 6px}.c3-cap span,.c3-cap .lg span{font-size:13px;gap:3px}.c3-cap .lg i{width:13px;height:13px;font-size:11px;line-height:12px}.c3-flow{font-size:13px;left:6px;right:6px;bottom:6px;padding:3px 7px}}`;
  document.head.appendChild(el);
}

/* ═════════ 小工具 ═════════ */
export function mesh(g, m, p, sh = true) { const x = new THREE.Mesh(g, m); if (p) x.position.set(...p); x.castShadow = sh; x.receiveShadow = true; return x; }
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export function lathe(pts, seg = 48) { return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); }
export function box(w, h, d, r = 0.04) {
  const s = new THREE.Shape(), a = w / 2 - r, b = d / 2 - r, q = Math.min(r * 2, a, b);
  s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, h - 2 * r), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + r, 0); return g;
}
function noise2(seed) {
  const r = rng(seed), n = new Float32Array(64 * 64).map(() => r());
  return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, at = (i, j) => n[((j % 64 + 64) % 64) * 64 + ((i % 64 + 64) % 64)], a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g);
    return (at(X, Y) * (1 - a) + at(X + 1, Y) * a) * (1 - b) + (at(X, Y + 1) * (1 - a) + at(X + 1, Y + 1) * a) * b; };
}
/* 木桌：五片木板，順著長邊的木紋、年輪弧線、板縫 */
function woodTex() {
  const w = 1400, h = 640, [c, g] = cv2(w, h), im = g.createImageData(w, h), N = noise2(11), pl = 5, ph = h / pl;
  for (let y = 0; y < h; y++) { const k = Math.floor(y / ph), v = (y % ph) / ph;
    for (let x = 0; x < w; x++) {
      const u = x / w * 9.6 + k * 13.7, warp = N(u * 0.55, k * 9 + v * 1.4) * 5 + N(u * 2.1, k * 5 + v * 4) * 0.7;
      const ring = 0.5 + 0.5 * Math.sin((v * 7 + warp) * 6.283), fine = N(x / 26 + k * 7, y * 0.9), pore = N(x / 9, y * 1.7 + 30) > 0.83 ? 0.12 : 0;
      const seam = Math.min(v, 1 - v) * ph < 1.6 ? 0.45 : 1, l = (0.78 + 0.13 * ring + 0.17 * fine - pore + (k % 2) * 0.05 - (k === 3 ? 0.06 : 0)) * seam, i = (y * w + x) * 4;
      im.data[i] = 158 * l; im.data[i + 1] = 101 * l; im.data[i + 2] = 58 * l; im.data[i + 3] = 255;
    } }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapT = THREE.MirroredRepeatWrapping; return t;
}
/* 細長刮痕（拉絲金屬、石墨表面的粗糙度變化） */
function streakTex() {
  const w = 256, h = 256, [c, g] = cv2(w, h), im = g.createImageData(w, h), N = noise2(5);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = 120 + 120 * (N(x / 40, y * 0.8) * 0.65 + N(x / 7, y * 0.35 + 9) * 0.35), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = l; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function glowTex() { const [c, g] = cv2(128, 128), a = g.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, 'rgba(255,255,255,1)'); a.addColorStop(0.18, 'rgba(255,240,200,.62)'); a.addColorStop(0.5, 'rgba(255,210,130,.16)'); a.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
/* 電池外皮：深色漆、橘色正極端、「1.5 V」 */
function cellTex(flip) {   // flip：這一排正極朝左，字要反過來轉才是正的
  const [c, g] = cv2(512, 512); g.fillStyle = '#26343a'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#d9772f'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#e9c46a'; g.fillRect(0, 128, 512, 12);
  g.fillStyle = '#f6f3ea'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const x of [64, 192, 320, 448]) { g.save(); g.translate(x, 330); g.rotate(flip ? Math.PI / 2 : -Math.PI / 2); g.font = '700 76px "JetBrains Mono",monospace'; g.fillText('1.5V', 0, 0); g.font = '700 84px "JetBrains Mono",monospace'; g.fillText('−', flip ? 140 : -140, 0); g.restore(); g.font = '700 84px "JetBrains Mono",monospace'; g.fillText('+', x, 64); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* ═════════ 材質 ═════════ */
let M = null;
export function mats() {
  if (M) return M;
  const st = (color, metalness, roughness, x) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...x }), sk = streakTex();
  /* 玻璃：看得穿、邊緣因為斜看而變亮 */
  const glass = (o, edge = 0.72, color = '#dff2f5') => {
    const m = new THREE.MeshStandardMaterial({ color, metalness: 0, roughness: 0.04, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.7 });
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float c3f=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.6);diffuseColor.a=mix(diffuseColor.a,${edge.toFixed(2)},c3f);\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'c3g' + edge; return m;
  };
  M = {
    st, glass, brass: st('#e2b659', 0.95, 0.27), steel: st('#c8d0d2', 0.95, 0.3), copper: st('#f2a274', 0.72, 0.34, { emissive: '#5c2a14', emissiveIntensity: 0.55, roughnessMap: sk, bumpMap: sk, bumpScale: 0.25 }),
    graphite: st('#7d838b', 0.92, 0.5, { roughnessMap: sk, bumpMap: sk, bumpScale: 0.5, envMapIntensity: 1.7 }), black: st('#232b2c', 0.1, 0.45), bakelite: st('#3b231b', 0.05, 0.3),
    ceramic: st('#efeadd', 0, 0.32), red: st('#d8483f', 0.05, 0.4), blue: st('#2f9fd0', 0.05, 0.4), plastic: st('#e8e2d0', 0.02, 0.45), felt: st('#23483d', 0, 1), wood2: st('#6d4226', 0.02, 0.5)
  };
  return M;
}

/* ═════════ 凸多面體寶石：每個像素沿光線在晶體裡折射、全反射（鑽石 n＝2.42，岩鹽 n＝1.54） ═════════ */
function hull(pl) {
  const vs = [], n = pl.length, nr = V(0, 0, 0);
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const c = cr(pl[i], pl[j]);
    for (let k = j + 1; k < n; k++) {
      const D = c[0] * pl[k][0] + c[1] * pl[k][1] + c[2] * pl[k][2]; if (Math.abs(D) < 1e-6) continue;
      const a = cr(pl[j], pl[k]), b = cr(pl[k], pl[i]), p = [0, 1, 2].map(q => (pl[i][3] * a[q] + pl[j][3] * b[q] + pl[k][3] * c[q]) / D);
      let ok = true; for (let m = 0; m < n && ok; m++) ok = pl[m][0] * p[0] + pl[m][1] * p[1] + pl[m][2] * p[2] <= pl[m][3] + 1e-5;
      if (ok && !vs.some(v => Math.hypot(v[0] - p[0], v[1] - p[1], v[2] - p[2]) < 1e-4)) vs.push(p);
    } }
  const P = [], Nn = [];
  for (const f of pl) {
    const on = vs.filter(v => Math.abs(f[0] * v[0] + f[1] * v[1] + f[2] * v[2] - f[3]) < 2e-4); if (on.length < 3) continue;
    const c = [0, 1, 2].map(q => on.reduce((s, v) => s + v[q], 0) / on.length), u = V(on[0][0] - c[0], on[0][1] - c[1], on[0][2] - c[2]).normalize(); nr.set(f[0], f[1], f[2]); const w = nr.clone().cross(u);
    on.sort((a, b) => { const g = v => { const d = V(v[0] - c[0], v[1] - c[1], v[2] - c[2]); return Math.atan2(d.dot(w), d.dot(u)); }; return g(a) - g(b); });
    for (let i = 1; i < on.length - 1; i++) { P.push(...on[0], ...on[i], ...on[i + 1]); for (let q = 0; q < 3; q++) Nn.push(f[0], f[1], f[2]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); return g;
}
export const gemT = { value: 0 };
export function gem(planes, { ior, cloud = 0, disp = 0.012 }) {
  const N = planes.length;
  const m = new THREE.ShaderMaterial({
    uniforms: { pl: { value: planes.map(p => new THREE.Vector4(...p)) }, t: gemT, lamp: gemLamp },
    vertexShader: 'varying vec3 vP,vN,vC;void main(){vP=position;vN=normal;vC=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec4 pl[${N}];uniform float t,lamp;uniform mat4 modelMatrix;varying vec3 vP,vN,vC;
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float sb(vec3 d,vec3 l,float c){return smoothstep(c,c+.035,dot(d,normalize(l)));}
vec3 env(vec3 d){d=normalize(mat3(modelMatrix)*d);
 vec3 c=mix(vec3(.02,.05,.045),vec3(.20,.29,.29),smoothstep(-.1,1.,d.y));
 if(d.y<0.)c=mix(c,vec3(.34,.20,.11)*.75,smoothstep(0.,-.25,d.y));
 float s=sin(t*.5)*.06;
 c+=vec3(1.,.95,.84)*5.5*sb(d,vec3(-.6+s,.9,.55),.955);c+=vec3(.75,.93,1.)*3.6*sb(d,vec3(.9,.7+s,.1),.965);
 c+=vec3(1.,.97,.9)*4.*sb(d,vec3(.15,1.,-.35+s),.97);c+=vec3(.9,.97,1.)*2.6*sb(d,vec3(-.95,.35,-.2),.97);c+=vec3(1.)*2.4*sb(d,vec3(.35,.45+s,1.),.982);
 c+=vec3(1.,.72,.36)*7.*lamp*sb(d,vec3(.55,.35,-.75),.975);return c;}
void main(){vec3 p=vP,rd=normalize(vP-vC),n=normalize(vN);float ior=${ior.toFixed(3)};
 float r0=pow((ior-1.)/(ior+1.),2.),F=r0+(1.-r0)*pow(1.-max(0.,dot(-rd,n)),5.);
 vec3 col=env(reflect(rd,n))*F,thr=vec3(1.-F);rd=refract(rd,n,1./ior);
 for(int b=0;b<7;b++){float T=1e9;vec3 q=n;
  for(int i=0;i<${N};i++){float dn=dot(pl[i].xyz,rd);if(dn>1e-4){float k=(pl[i].w-dot(pl[i].xyz,p))/dn;if(k<T){T=k;q=pl[i].xyz;}}}
  T=max(T,0.);p+=rd*T;float c1=dot(rd,q),s2=ior*ior*(1.-c1*c1);
  if(s2<1.){float f=r0+(1.-r0)*pow(1.-sqrt(1.-s2),5.);vec3 o=refract(rd,-q,ior),oR=refract(rd,-q,ior*${(1 - disp).toFixed(4)}),oB=refract(rd,-q,ior*${(1 + disp).toFixed(4)});
   vec3 e=env(o);e.r=env(dot(oR,oR)>0.?oR:o).r;e.b=env(dot(oB,oB)>0.?oB:o).b;col+=thr*(1.-f)*e;thr*=f;}
  rd=reflect(rd,q);if(max(thr.r,thr.b)<.02)break;}
 col+=thr*.12;
 float w=${cloud.toFixed(2)}*(.35+.9*smoothstep(.35,.8,n3(vP*4.5)*.7+n3(vP*15.)*.3));
 col=mix(col,vec3(.80,.86,.86)*(.45+.5*max(0.,normalize(mat3(modelMatrix)*vN).y)+.14*max(0.,vN.z)),clamp(w,0.,.9));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
  const x = new THREE.Mesh(hull(planes), m); x.castShadow = true; return x;
}
export const gemLamp = { value: 0 };
/* 圓形明亮式切割：桌面 1、星刻面 8、風箏面 8、上腰面 16、腰圍 32、下腰面 16、亭部主刻面 8；腰半徑＝1 */
export function brilliant() {
  const P = [], D = Math.PI / 180, add = (tilt, az, r, y) => { const s = Math.sin(tilt * D), c = Math.cos(tilt * D), a = az * D; P.push([s * Math.cos(a), c, s * Math.sin(a), s * r + c * y]); };
  const g = 0.025; P.push([0, 1, 0, 0.325]);
  for (let i = 0; i < 8; i++) { add(34.5, i * 45, 1, g); add(180 - 40.75, i * 45, 1, -g); add(23, i * 45 + 22.5, 0.575, 0.318); }
  for (let i = 0; i < 16; i++) { add(41.5, i * 22.5 + 11.25, 0.99, g); add(180 - 42.2, i * 22.5 + 11.25, 0.995, -g); }
  for (let i = 0; i < 32; i++) { const a = (i * 11.25) * D; P.push([Math.cos(a), 0, Math.sin(a), 0.985]); }
  return P;
}
export function chamferBox(w, h, d, c) {
  const P = [[1, 0, 0, w / 2], [-1, 0, 0, w / 2], [0, 1, 0, h / 2], [0, -1, 0, h / 2], [0, 0, 1, d / 2], [0, 0, -1, d / 2]], q = Math.SQRT1_2, L = [w / 2, h / 2, d / 2];
  [[0, 1], [0, 2], [1, 2]].forEach(([a, b]) => [-1, 1].forEach(s => [-1, 1].forEach(u => { const n = [0, 0, 0]; n[a] = s * q; n[b] = u * q; P.push([...n, (L[a] + L[b] - c * (1 + 0.6 * Math.abs(s + u * 2) / 3)) * q]); })));
  return P;
}

/* ═════════ 器材 ═════════ */
export function post(color) {   // 接線柱：黃銅柱＋彩色旋鈕
  const m = mats(), g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 16), m.brass, [0, 0.13, 0]), mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.035, 20), m.brass, [0, 0.03, 0]), mesh(lathe([[0, 0.34], [0.07, 0.34], [0.1, 0.32], [0.1, 0.2], [0.085, 0.18], [0, 0.18]], 20), color === 'neg' ? m.black : color === 'pos' ? m.red : m.brass)); return g;
}
/* 電池盒：四顆 1.5 V 電池串聯（6 V），兩個接線柱都在右端 */
function battery() {
  const m = mats(), g = new THREE.Group(), R = 0.25, L = 1.12;
  g.add(mesh(box(2.75, 0.1, 1.24, 0.04), m.black, [0, 0.05, 0]));
  for (const z of [-0.6, 0, 0.6]) g.add(mesh(box(2.75, 0.3, 0.05, 0.02), m.black, [0, 0.22, z]));
  for (const x of [-1.35, 1.35]) g.add(mesh(box(0.06, 0.46, 1.24, 0.02), m.black, [x, 0.28, 0]));
  const skin = [true, false].map(f => m.st('#ffffff', 0.3, 0.34, { map: cellTex(f) }));
  for (const [row, dir] of [[0.3, -1], [-0.3, 1]]) for (const cx of [-0.61, 0.61]) {   // dir：正極朝哪邊
    const c = new THREE.Group(); c.position.set(cx, 0.36, row); c.rotation.z = -dir * Math.PI / 2;
    const b = mesh(new THREE.CylinderGeometry(R, R, L, 40, 1, true), skin[dir < 0 ? 0 : 1]); b.rotation.y = 0.35; c.add(b);
    c.add(mesh(lathe([[R, L / 2], [R - 0.03, L / 2 + 0.012], [0.11, L / 2 + 0.012], [0.1, L / 2 + 0.06], [0, L / 2 + 0.06]], 32), m.steel), mesh(new THREE.CylinderGeometry(R - 0.01, R - 0.01, 0.02, 32), m.steel, [0, -L / 2, 0])); g.add(c);
  }
  for (const [x, z] of [[1.3, 0.3], [-1.3, -0.3]]) for (let i = 0; i < 4; i++) { const r = mesh(new THREE.TorusGeometry(0.13 - i * 0.022, 0.012, 6, 24), m.steel, [x - Math.sign(x) * i * 0.03, 0.36, z]); r.rotation.y = Math.PI / 2; g.add(r); }
  g.add(mesh(box(0.03, 0.12, 0.8, 0.01), m.steel, [-1.3, 0.36, 0]));
  g.add(mesh(box(0.34, 0.1, 1.24, 0.03), m.black, [1.5, 0.05, 0]));
  const n = post('neg'), p = post('pos'); n.position.set(1.53, 0.1, 0.36); p.position.set(1.53, 0.1, -0.36); g.add(n, p);
  return { g, neg: V(1.53, 0.23, 0.36), pos: V(1.53, 0.23, -0.36) };
}
/* 閘刀開關：k＝0 斷開、1 接通 */
function knife() {
  const m = mats(), g = new THREE.Group(); g.add(mesh(box(1.7, 0.13, 0.62, 0.05), m.ceramic, [0, 0.065, 0]));
  const a = post(), b = post(); a.position.set(-0.72, 0.12, 0); b.position.set(0.72, 0.12, 0); a.scale.setScalar(0.85); b.scale.setScalar(0.85); g.add(a, b);
  for (const [x, d] of [[-0.42, 0.075], [0.42, 0.055]]) for (const s of [-1, 1]) g.add(mesh(box(0.15, 0.27, 0.025, 0.01), m.brass, [x, 0.26, s * d]));
  for (const x of [-0.57, 0.57]) g.add(mesh(box(0.32, 0.025, 0.12, 0.01), m.brass, [x, 0.14, 0]));
  const pin = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.2, 12), m.steel, [-0.42, 0.32, 0]); pin.rotation.x = Math.PI / 2; g.add(pin);
  const bl = new THREE.Group(); bl.position.set(-0.42, 0.32, 0); bl.add(mesh(box(1.0, 0.1, 0.035, 0.012), m.brass, [0.47, 0, 0]));
  const h = mesh(lathe([[0, 0], [0.06, 0], [0.075, 0.06], [0.06, 0.2], [0.09, 0.38], [0.07, 0.46], [0, 0.48]], 20), m.black, [0.95, 0, 0]); h.rotation.z = -Math.PI / 2; bl.add(h); g.add(bl);
  return { g, a: V(-0.72, 0.24, 0), b: V(0.72, 0.24, 0), set: k => { bl.rotation.z = lerp(0.86, 0, k); } };
}
/* 小燈泡與燈座：玻璃殼、燈芯柱、兩支撐線、螺旋燈絲；亮的時候真的照亮桌面 */
function lamp() {
  const m = mats(), g = new THREE.Group();
  g.add(mesh(lathe([[0, 0], [0.66, 0], [0.68, 0.05], [0.62, 0.15], [0.34, 0.18], [0.3, 0.3], [0, 0.3]], 48), m.bakelite));
  const a = post(), b = post(); a.position.set(-0.52, 0.13, 0.12); b.position.set(0.52, 0.13, 0.12); a.scale.setScalar(0.8); b.scale.setScalar(0.8); g.add(a, b);
  const th = []; for (let i = 0; i <= 40; i++) th.push([0.2 + 0.016 * Math.sin(i / 40 * Math.PI * 10), 0.3 + i * 0.0085]); th.push([0.17, 0.66]);
  g.add(mesh(lathe(th, 36), m.brass));
  const pr = [[0.165, 0.64], [0.17, 0.72], [0.21, 0.82], [0.31, 0.96], [0.385, 1.13], [0.39, 1.27], [0.33, 1.43], [0.2, 1.54], [0.07, 1.585], [0, 1.59]];
  const sm = new THREE.CatmullRomCurve3(pr.map(p => V(p[0], p[1], 0))).getPoints(40).map(p => [Math.max(0, p.x), p.y]);
  const gl = mesh(lathe(sm, 56), m.glass(0.1, 0.8, '#eaf6f4'), null, false); gl.renderOrder = 5; gl.receiveShadow = false; g.add(gl);
  const stem = mesh(lathe([[0.1, 0.64], [0.07, 0.8], [0.045, 0.94], [0.05, 0.97], [0, 0.98]], 20), m.glass(0.3, 0.8), null, false); stem.renderOrder = 4; g.add(stem);
  const wire = p => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 20, 0.011, 6), m.steel, null, false);
  g.add(wire([V(-0.04, 0.66, 0), V(-0.05, 0.9, 0), V(-0.17, 1.2, 0)]), wire([V(0.04, 0.66, 0), V(0.05, 0.9, 0), V(0.17, 1.2, 0)]));
  const hx = []; for (let i = 0; i <= 220; i++) { const u = i / 220, w = u * Math.PI * 2 * 13; hx.push(V(lerp(-0.17, 0.17, u), 1.2 + 0.05 * Math.sin(Math.PI * u) + 0.024 * Math.sin(w), 0.024 * Math.cos(w))); }
  const fm = new THREE.MeshBasicMaterial({ color: '#55504a' }); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hx), 260, 0.0085, 5), fm));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0 })); halo.position.set(0, 1.22, 0); halo.renderOrder = 8; g.add(halo);
  const li = new THREE.PointLight('#ffbf6b', 0, 16, 1.7); li.position.set(0, 1.25, 0.1); g.add(li);
  const c0 = new THREE.Color('#55504a'), c1 = new THREE.Color(9, 4.2, 1.1), c2 = new THREE.Color(16, 11, 5.6);
  return { g, a: V(-0.52, 0.24, 0.12), b: V(0.52, 0.24, 0.12), top: V(0, 1.72, 0),
    path: [V(0.52, 0.24, 0.12), V(0.25, 0.24, 0.08), V(0.04, 0.6, 0), V(0.05, 0.9, 0), V(0.17, 1.2, 0), V(0, 1.25, 0), V(-0.17, 1.2, 0), V(-0.05, 0.9, 0), V(-0.04, 0.6, 0), V(-0.25, 0.24, 0.08), V(-0.52, 0.24, 0.12)].map((p, i) => { p.r = i > 1 && i < 9 ? 0.03 : 0.06; return p; }),
    set: k => { if (k <= 0.01) fm.color.copy(c0); else if (k < 0.55) fm.color.copy(c0).lerp(c1, k / 0.55); else fm.color.copy(c1).lerp(c2, (k - 0.55) / 0.45); halo.material.opacity = Math.min(1, k * 0.62); halo.scale.setScalar(1.1 + 2.6 * k); halo.material.color.setRGB(1, lerp(0.52, 0.66, k), lerp(0.2, 0.3, k)); li.intensity = 30 * k * k + 3 * k; li.color.setRGB(1, lerp(0.55, 0.76, k), lerp(0.24, 0.46, k)); gemLamp.value = k; } };
}
/* 鱷魚夾：嘴尖在原點、嘴朝 +x；set(張開 0～1) */
export function clip(sleeve) {
  const m = mats(), g = new THREE.Group(), jaw = s => {
    const p = new THREE.Shape(); p.moveTo(0.02, 0.004); for (let i = 0; i < 6; i++) { p.lineTo(-0.02 - i * 0.055, 0.035); p.lineTo(-0.045 - i * 0.055, 0.004); }
    p.lineTo(-0.4, 0.03); p.lineTo(-0.62, 0.03); p.lineTo(-0.62, 0.14); p.lineTo(-0.42, 0.15); p.lineTo(-0.12, 0.09); p.lineTo(0.0, 0.055); p.closePath();
    const e = new THREE.ExtrudeGeometry(p, { depth: 0.13, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }); e.translate(0.45, 0, -0.065);
    const o = new THREE.Group(); o.position.x = -0.45; o.add(mesh(e, m.steel)); o.scale.y = s; return o; };
  const u = jaw(1), d = jaw(-1); g.add(u, d);
  const sc = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 16), m.steel, [-0.45, 0, 0]); sc.rotation.x = Math.PI / 2; g.add(sc);
  const sl = mesh(lathe([[0.09, 0], [0.135, 0.02], [0.14, 0.2], [0.11, 0.36], [0.09, 0.42], [0.095, 0.44], [0.075, 0.47], [0.08, 0.5], [0.05, 0.54], [0, 0.54]], 24), sleeve, [-0.56, 0, 0]); sl.rotation.z = Math.PI / 2; sl.scale.z = 0.8; g.add(sl);
  return { g, tail: V(-1.08, 0, 0), set: k => { u.rotation.z = -0.32 * k; d.rotation.z = 0.32 * k; u.children[0].position.y = 0; } };
}
/* 燒杯：圓底、外翻杯口、刻度 */
export function beaker(R, H, level, tint = '#8fd0e6') {
  const m = mats(), g = new THREE.Group();
  const pr = [[0, 0.02], [R - 0.09, 0.02], [R - 0.02, 0.05], [R, 0.13], [R, H - 0.08], [R + 0.015, H - 0.03], [R + 0.055, H]];
  const geo = lathe(pr, 72), P = geo.attributes.position;      // 杯嘴：把右前方杯口往外、往下拉一點
  for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < H - 0.1) continue; const a = Math.atan2(P.getZ(i), P.getX(i)) - 2.7, w = Math.exp(-Math.pow(Math.atan2(Math.sin(a), Math.cos(a)) / 0.2, 2)), k = (y - H + 0.1) / 0.1; P.setX(i, P.getX(i) * (1 + 0.16 * w * k)); P.setZ(i, P.getZ(i) * (1 + 0.16 * w * k)); P.setY(i, y - 0.02 * w * k); }
  geo.computeVertexNormals();
  const gl = mesh(geo, m.glass(0.09, 0.78), null, false); gl.renderOrder = 4; gl.receiveShadow = false;
  const rim = mesh(new THREE.TorusGeometry(R + 0.05, 0.014, 8, 80), m.glass(0.55, 0.9), [0, H, 0], false); rim.rotation.x = Math.PI / 2; rim.renderOrder = 5;
  { const Q = rim.geometry.attributes.position; for (let i = 0; i < Q.count; i++) { const a = Math.atan2(Q.getY(i), Q.getX(i)) - 2.7, w = Math.exp(-Math.pow(Math.atan2(Math.sin(a), Math.cos(a)) / 0.2, 2)); Q.setXY(i, Q.getX(i) * (1 + 0.1 * w), Q.getY(i) * (1 + 0.1 * w)); Q.setZ(i, Q.getZ(i) + 0.02 * w); } }
  const wat = new THREE.MeshStandardMaterial({ color: tint, transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false, envMapIntensity: 0.8 });
  const body = mesh(new THREE.CylinderGeometry(R - 0.03, R - 0.05, level - 0.05, 56, 1, true), wat, [0, (level + 0.05) / 2, 0], false); body.renderOrder = 2;
  const top = mesh(new THREE.CircleGeometry(R - 0.03, 56), new THREE.MeshStandardMaterial({ color: '#d5f1f6', transparent: true, opacity: 0.34, roughness: 0.03, depthWrite: false, envMapIntensity: 1.6 }), [0, level, 0], false); top.rotation.x = -Math.PI / 2; top.renderOrder = 3;
  const men = mesh(new THREE.TorusGeometry(R - 0.03, 0.012, 6, 64), m.glass(0.5, 0.8), [0, level, 0], false); men.rotation.x = Math.PI / 2; men.renderOrder = 3;
  const [c, x] = cv2(256, 256); x.strokeStyle = x.fillStyle = 'rgba(246,250,248,.9)'; x.lineWidth = 5; for (let i = 0; i < 6; i++) { const y = 230 - i * 38; x.beginPath(); x.moveTo(60, y); x.lineTo(i % 2 ? 130 : 105, y); x.stroke(); }
  const mk = mesh(new THREE.CylinderGeometry(R + 0.004, R + 0.004, H * 0.72, 16, 1, true, 0.25, 0.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0.8 }), [0, H * 0.45, 0], false); mk.renderOrder = 6;
  const sh = mesh(new THREE.TorusGeometry(R - 0.02, 0.02, 6, 40), m.st('#ffffff', 0, 1, { colorWrite: false, depthWrite: false }), [0, 0.03, 0]); sh.rotation.x = Math.PI / 2;
  g.add(gl, rim, body, top, men, mk, sh); return { g, top, body };
}

/* ═════════ 導線（可以一直改形狀的管子） ═════════ */
export class Wire {
  constructor(mat, r = 0.042, n = 56) {
    this.n = n; this.r = r; this.rad = 9; this.pts = Array.from({ length: n + 1 }, () => V(0, 0, 0));
    const g = this.geo = new THREE.BufferGeometry(), c = (n + 1) * (this.rad + 1); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(c * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(c * 3), 3));
    const I = []; for (let i = 0; i < n; i++) for (let j = 0; j < this.rad; j++) { const a = i * (this.rad + 1) + j, b = a + this.rad + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(I);
    this.mesh = mesh(g, mat); this.mesh.frustumCulled = false; this.curve = new THREE.CubicBezierCurve3(V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0));
  }
  /* 兩端與兩個控制點；碰到桌面就平躺在桌上 */
  set(a, c1, c2, b, floor = 0.05) {
    const C = this.curve; C.v0.copy(a); C.v1.copy(c1); C.v2.copy(c2); C.v3.copy(b);
    this.pts.forEach((p, i) => { C.getPoint(i / this.n, p); if (p.y < floor + 0.12) { const d = floor + 0.12 - p.y; p.y = floor + 0.12 * Math.exp(-d / 0.12); } });
    const P = this.geo.attributes.position, N = this.geo.attributes.normal, T = V(0, 0, 0), n = V(0, 1, 0), bn = V(0, 0, 0); let k = 0;
    for (let i = 0; i <= this.n; i++) {
      T.copy(this.pts[Math.min(this.n, i + 1)]).sub(this.pts[Math.max(0, i - 1)]).normalize(); if (!i && Math.abs(T.y) > 0.9) n.set(1, 0, 0);
      n.addScaledVector(T, -n.dot(T)).normalize(); bn.crossVectors(T, n);
      for (let j = 0; j <= this.rad; j++) { const w = j / this.rad * Math.PI * 2, x = Math.cos(w), y = -Math.sin(w), p = this.pts[i], nx = n.x * x + bn.x * y, ny = n.y * x + bn.y * y, nz = n.z * x + bn.z * y; N.setXYZ(k, nx, ny, nz); P.setXYZ(k++, p.x + nx * this.r, p.y + ny * this.r, p.z + nz * this.r); }
    }
    P.needsUpdate = N.needsUpdate = true;
  }
}

/* ═════════ 粒子：一次畫很多顆球／很多根棒 ═════════ */
const O3 = new THREE.Object3D(), c3 = new THREE.Color(), UP = V(0, 1, 0), tv = V(0, 0, 0);
export function balls(n, { rough = 0.35, metal = 0, emissive = null, seg = 22 } = {}) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), sg = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('aSg', sg);
  const m = new THREE.MeshStandardMaterial({ roughness: rough, metalness: metal }); if (emissive) { m.emissive.set(emissive); m.emissiveIntensity = 0.9; }
  /* 離子的＋、−號：永遠朝向看的人 */
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute float aSg;varying float vSg;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSg=aSg;');
    s.fragmentShader = 'varying float vSg;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if(abs(vSg)>.5){vec3 ez=normalize(vViewPosition),ex=normalize(cross(vec3(0.,1.,0.),ez)),ey=cross(ez,ex);vec3 nn=normalize(vNormal);vec2 q=abs(vec2(dot(nn,ex),dot(nn,ey)));float w=fwidth(q.x)+.01,a=(1.-smoothstep(.5,.5+w,q.x))*(1.-smoothstep(.13,.13+w,q.y));
if(vSg>0.)a=max(a,(1.-smoothstep(.5,.5+w,q.y))*(1.-smoothstep(.13,.13+w,q.x)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.03,.022),a);}`); };
  m.customProgramCacheKey = () => 'c3ball';
  const x = new THREE.InstancedMesh(g, m, n); x.frustumCulled = false; x.castShadow = false;
  x.put = (i, p, r, col, sign) => { O3.position.copy(p); O3.quaternion.identity(); O3.scale.setScalar(Math.max(1e-5, r)); O3.updateMatrix(); x.setMatrixAt(i, O3.matrix); x.instanceMatrix.needsUpdate = true; if (col) { x.setColorAt(i, c3.set(col)); x.instanceColor.needsUpdate = true; } if (sign !== undefined) { sg.setX(i, sign); sg.needsUpdate = true; } };
  for (let i = 0; i < n; i++) x.put(i, tv.set(0, 0, 0), 0, '#ffffff', 0);
  return x;
}
export function sticks(n, r, color) {
  const x = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, 1, 10, 1), new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.05 }), n); x.frustumCulled = false;
  x.put = (i, a, b) => { O3.position.copy(a).add(b).multiplyScalar(0.5); tv.copy(b).sub(a); const l = tv.length(); O3.quaternion.setFromUnitVectors(UP, tv.divideScalar(l || 1)); O3.scale.set(1, Math.max(1e-5, l), 1); O3.updateMatrix(); x.setMatrixAt(i, O3.matrix); x.instanceMatrix.needsUpdate = true; };
  return x;
}

/* ═════════ 放大鏡：另一個 3D 場景，畫進圓形鏡片 ═════════ */
function lensRing() {
  const n = 768, [c, g] = cv2(n, n), R = n / 2; g.translate(R, R); const a = g.createLinearGradient(-R, -R, R, R); ['#fff0bd', '#b9852f', '#ffe7a0', '#7d551c', '#e9c264'].forEach((k, i) => a.addColorStop(i / 4, k));
  g.lineWidth = R * 0.062; g.strokeStyle = a; g.beginPath(); g.arc(0, 0, R * 0.945, 0, 7); g.stroke(); g.lineWidth = R * 0.012; g.strokeStyle = 'rgba(40,24,8,.75)'; for (const q of [0.912, 0.977]) { g.beginPath(); g.arc(0, 0, R * q, 0, 7); g.stroke(); }
  const s = g.createRadialGradient(0, 0, R * 0.6, 0, 0, R * 0.91); s.addColorStop(0, 'rgba(8,20,16,0)'); s.addColorStop(1, 'rgba(8,20,16,.55)'); g.fillStyle = s; g.beginPath(); g.arc(0, 0, R * 0.91, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = R * 0.035; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R * 0.82, 3.6, 4.5); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
class Lens {
  constructor(B, fov = 26) {
    this.B = B; this.k = 0; this.want = 0; this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#0f261f'); this.scene.environment = B.scene.environment; this.scene.environmentIntensity = 0.5;
    const d = new THREE.DirectionalLight('#fff3dc', 2.4); d.position.set(-4, 7, 8); const r = new THREE.DirectionalLight('#7fdcff', 0.9); r.position.set(6, -2, -4); this.scene.add(d, r, new THREE.HemisphereLight('#dff3ee', '#3a2a1c', 0.9));
    this.cam = new THREE.PerspectiveCamera(fov, 1, 1, 80); this.yaw = 0; this.pit = 0; this.root = new THREE.Group(); this.scene.add(this.root);
    this.rt = new THREE.WebGLRenderTarget(8, 8, { samples: 4, type: THREE.HalfFloatType });
    this.disc = new THREE.Mesh(new THREE.CircleGeometry(0.925, 72), new THREE.MeshBasicMaterial({ map: this.rt.texture, depthTest: false, depthWrite: false }));
    { const u = this.disc.geometry.attributes.uv, p = this.disc.geometry.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, 0.5 + p.getX(i) / 2, 0.5 + p.getY(i) / 2); }
    this.ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: B.ringTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); this.ring.renderOrder = 2;
    this.g = new THREE.Group(); this.g.add(this.disc, this.ring); this.g.visible = false; B.over.add(this.g); this.px = { x: 0, y: 0, r: 0 };
    this.cap = document.createElement('div'); this.cap.className = 'c3-cap'; B.view.appendChild(this.cap);
  }
}

/* ═════════ 實驗台 ═════════ */
export function createBench(o) {
  if (typeof LABS === 'undefined' || !LABS[o.id]) return;
  const L = LABS[o.id], cfg = L.cfg, stage = document.getElementById(o.id + '-stage'); if (!stage) return;
  const old = { init: cfg.init, draw: cfg.draw };
  let B = null, dead = false;
  const lang = () => { try { return LANG; } catch (e) { return currentLang; } };
  const T = (z, e) => (lang() === 'en' ? e : z);

  cfg.draw = (c, t, dt) => {
    if (!B && !dead && !L.cur) { try { build(); } catch (e) { dead = true; B = null; cfg.init = old.init; console.warn('[導電實驗台] WebGL', e); } }
    if (B) tick(t, dt); else old.draw(c, t, dt, L);
  };

  function build() {
    addCss(); const m = mats();
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.autoClear = false;
    renderer.domElement.addEventListener('webglcontextlost', e => e.preventDefault()); renderer.domElement.addEventListener('webglcontextrestored', () => { b.dirty = true; });
    const view = document.createElement('div'); view.className = 'c3-view'; view.appendChild(renderer.domElement);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, 1, 60); scene.background = new THREE.Color('#10271f');
    const es = new THREE.Scene(); es.background = new THREE.Color('#1c342c');
    const pan = (c, i, x, y, z, w, h) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); es.add(q); };
    pan('#fff1d6', 9, -5, 7, 5, 5, 3); pan('#a8ecff', 4, 8, 3, 1, 1.6, 6); pan('#fff6e0', 4, -8, 2, 1, 1.2, 6); pan('#ffe9c4', 3, 2, 6, -7, 7, 1.6); pan('#7a4a28', 1, 0, -8, 0, 14, 14);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; pm.dispose(); scene.environmentIntensity = 0.85;
    const key = new THREE.DirectionalLight('#fff1da', 1.9); key.position.set(-5, 11, 7); key.target.position.set(0, 0, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -7.5, right: 7.5, top: 5.5, bottom: -5, near: 2, far: 26 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.025; key.shadow.radius = 4;
    const rim = new THREE.DirectionalLight('#8fdcff', 0.7); rim.position.set(6, 5, -7); scene.add(key, key.target, rim, new THREE.HemisphereLight('#bfe0d6', '#3a2415', 0.45));
    /* 木桌與黑板牆 */
    const tb = mesh(box(22, 0.4, 16, 0.06), m.st('#ffffff', 0, 0.52, { map: woodTex() }), [0, -0.2, 4]); tb.castShadow = false;
    { const p = tb.geometry.attributes.position, u = tb.geometry.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 22 + 0.5, p.getZ(i) / 8.4 + 0.05 + p.getY(i) * 0.1); } scene.add(tb);
    const [wc, wg] = cv2(512, 256), gr = wg.createRadialGradient(256, 210, 20, 256, 190, 300); gr.addColorStop(0, '#2c5a49'); gr.addColorStop(1, '#11261f'); wg.fillStyle = gr; wg.fillRect(0, 0, 512, 256); const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace;
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(34, 13), new THREE.MeshBasicMaterial({ map: wt, toneMapped: false })); wl.position.set(0, 4.5, -7); scene.add(wl);

    const over = new THREE.Scene(), ocam = new THREE.OrthographicCamera(0, 1, 0, -1, -10, 10);
    const b = B = { L, T, st: {}, scene, cam, renderer, view, over, ocam, ringTex: lensRing(), wires: {}, labels: [], lenses: [], root: new THREE.Group(), yaw: 0, pit: 0, w: 0, h: 0, pr: 0, lang: '', seen: true, dirty: true, flowOn: 0, ePhase: 0 };
    scene.add(b.root);
    /* 後排：電池盒、開關、小燈泡（兩個實驗台的位置與樣子都一樣） */
    const at = (d, p) => { d.g.position.copy(p); b.root.add(d.g); const w = v => { const q = v.clone().add(p); q.r = v.r; return q; }; return w; };
    const pB = V(-4.2, 0, -1.6), pS = V(-1.5, 0, -1.85), pL = V(0.32, 0, -1.6); b.bat = battery(); b.sw = knife(); b.lamp = lamp();
    let w = at(b.bat, pB); b.neg = w(b.bat.neg); b.pos = w(b.bat.pos); w = at(b.sw, pS); b.swA = w(b.sw.a); b.swB = w(b.sw.b); w = at(b.lamp, pL); b.lA = w(b.lamp.a); b.lB = w(b.lamp.b); b.lPath = b.lamp.path.map(w); b.lTop = w(b.lamp.top);
    b.wire = (k, mat) => { const x = new Wire(mat); b.wires[k] = x; b.root.add(x.mesh); return x; };
    b.wire('ls', m.black).set(b.lA, b.lA.clone().add(V(-0.2, -0.2, 0.6)), b.swB.clone().add(V(0.2, -0.25, 0.65)), b.swB);
    b.wire('sb', m.red).set(b.swA, b.swA.clone().add(V(-0.3, -0.3, -0.5)), b.pos.clone().add(V(0.35, -0.3, -0.5)), b.pos);
    b.el = balls(220, { rough: 0.25, emissive: '#1583b0', seg: 14 }); for (let i = 0; i < 220; i++) b.el.put(i, tv.set(0, 0, 0), 0, COL.e, 0); b.root.add(b.el);

    b.label = (zh, en, pos, x = {}) => { const el = document.createElement('div'); el.className = 'c3-lb ' + (x.cls || ''); view.appendChild(el); const q = { el, zh, en, pos, ...x, w: 0, txt: '' }; b.labels.push(q); return q; };
    b.label('電池', 'Battery', V(-4.2, 0.95, -1.6)); b.label('−', '−', b.neg.clone().add(V(0.36, 0.0, 0.2)), { cls: 'pol neg', keep: true }); b.label('＋', '+', b.pos.clone().add(V(0.02, 0.62, 0)), { cls: 'pol posi', keep: true });
    b.label(() => (b.st.sw > 0.9 ? '開關：接通' : '開關：斷開'), () => (b.st.sw > 0.9 ? 'Switch: closed' : 'Switch: open'), V(-1.85, 1.35, -1.85));
    b.lampLb = b.label(() => (!b.st.hold ? '小燈泡' : b.st.glow > 0.8 ? '燈泡亮了！' : b.st.glow > 0.3 ? '燈泡亮了（暗一些）' : '燈泡不亮'), () => (!b.st.hold ? 'Bulb' : b.st.glow > 0.8 ? 'It lights!' : b.st.glow > 0.3 ? 'It lights (dimmer)' : 'No light'), b.lTop.clone().add(V(0, 0.42, 0)), { state: () => (!b.st.hold ? '' : b.st.glow > 0.3 ? 'on' : 'off') });

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.innerHTML = '<path fill="rgba(255,224,102,.07)" stroke="rgba(255,224,102,.5)" stroke-width="2" stroke-dasharray="9 7"/>'; view.insertBefore(svg, view.children[1]); b.cone = svg.firstChild;
    b.lens = fov => { const x = new Lens(b, fov); b.lenses.push(x); return x; };
    b.tg = document.createElement('button'); b.tg.type = 'button'; b.tg.className = 'c3-tg'; b.tg.style.display = 'none'; b.tg.addEventListener('click', () => labGo(o.id)); view.appendChild(b.tg);
    b.flowEl = document.createElement('div'); b.flowEl.className = 'c3-flow'; view.appendChild(b.flowEl);

    o.build(b);                                     // 各課的樣品、夾子／電極架、放大鏡
    o.steps(b).forEach((f, i) => { if (f) cfg.flow[i].run = f; });
    cfg.init = () => { o.init(b); b.dirty = true; }; cfg.init(L);

    stage.classList.add('c3-lab'); const cvb = stage.querySelector('.v5-cv'); cvb.appendChild(view); cvb.style.setProperty('--ar', '1.72'); stage.style.setProperty('--ar', '1.72');
    b.res = document.createElement('div'); b.res.className = 'c3-res'; b.res.setAttribute('aria-live', 'polite'); cvb.after(b.res);
    b.truth = document.createElement('p'); b.truth.className = 'c3-true'; stage.querySelector('.fs-row').after(b.truth);
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { b.seen = e[e.length - 1].isIntersecting; }).observe(view);
    drags(b); window.__c3 = Object.assign(window.__c3 || {}, { [o.id]: b });
  }

  /* 拖曳：在鏡片裡拖＝轉粒子模型；其他地方拖＝轉實驗台 */
  function drags(b) {
    let d = null; const v = b.view;
    v.addEventListener('pointerdown', e => { if (e.target === b.tg) return; const r = v.getBoundingClientRect(), z = zoomOf(), x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z; d = { x: e.clientX, y: e.clientY, l: b.lenses.find(q => q.k > 0.8 && Math.hypot(x - q.px.x, y - q.px.y) < q.px.r) }; try { v.setPointerCapture(e.pointerId); } catch (x2) { /* 舊瀏覽器 */ } });
    v.addEventListener('pointermove', e => { if (!d) return; const z = zoomOf(), dx = (e.clientX - d.x) / z, dy = (e.clientY - d.y) / z; d.x = e.clientX; d.y = e.clientY;
      if (d.l) { d.l.yaw += dx * 0.01; d.l.pit = clamp(d.l.pit + dy * 0.008, -1.2, 1.2); } else { b.yaw = clamp(b.yaw - dx * 0.004, -0.55, 0.55); b.pit = clamp(b.pit + dy * 0.003, -0.16, 0.5); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => v.addEventListener(n, () => { d = null; }));
  }

  function resize(b) {
    const w = b.view.clientWidth, h = b.view.clientHeight, pr = Math.min(2, (window.devicePixelRatio || 1) * zoomOf()); if (!w || !h) return false;
    if (w === b.w && h === b.h && pr === b.pr) return true;
    b.w = w; b.h = h; b.pr = pr; b.renderer.setPixelRatio(pr); b.renderer.setSize(w, h, false); b.cam.aspect = w / h; b.cam.updateProjectionMatrix();
    b.ocam.right = w; b.ocam.bottom = -h; b.ocam.updateProjectionMatrix(); b.labels.forEach(l => { l.w = 0; }); return true;
  }
  function camera(b) {
    const tn = Math.tan(b.cam.fov * Math.PI / 360), D = Math.max(o.cam[0] / (tn * b.cam.aspect) + 1.2, o.cam[1] / tn), a = o.cam[2] + b.pit, ty = o.cam[3];
    b.cam.position.set(Math.sin(b.yaw) * Math.cos(a) * D, ty + Math.sin(a) * D, Math.cos(b.yaw) * Math.cos(a) * D); b.cam.lookAt(0, ty, 0); b.cam.updateMatrixWorld();
  }
  const pj = V(0, 0, 0), toPx = (b, p) => { pj.copy(p).project(b.cam); return { x: (pj.x + 1) / 2 * b.w, y: (1 - pj.y) / 2 * b.h }; };

  function tick(t, dt) {
    const b = B; if (b.hold) return; sync(b);
    if (!b.seen) return;
    if (!resize(b)) return;
    paint(b, t, dt); render(b);
  }
  /* 結果框與按鈕：畫面捲到看不見的時候也要更新 */
  function sync(b) {
    const la = lang();
    const N = cfg.notes.filter(q => q[0] !== 'end' && L.seen[q[0]]), last = N[N.length - 1], X = la === 'en' ? 1 : 0, rs = !last ? T('結果：還沒有測，先猜猜看。', 'Result: nothing tested yet. Make a prediction first.') : `${last[1][X]}${X ? ' | ' : '｜'}${last[2][X]}`;
    if (rs !== b.rs) { b.rs = rs; b.res.innerHTML = rs; } b.res.classList.toggle('lit', !!last);
    const s = labNow(L); stage.classList.toggle('c3-ask', !!(s && s.guess));
  }
  function paint(b, t, dt) {
    const S = b.st; camera(b); gemT.value = t;
    b.sw.set(S.sw || 0); b.lamp.set(S.glow || 0);
    const key = JSON.stringify([S, b.dirty]); if (key !== b.key) { b.key = key; o.pose(b); b.renderer.shadowMap.needsUpdate = true; b.dirty = false; flowPath(b); }
    o.update(b, t, dt);
    /* 電子：從負極出發，一路走到正極 */
    const on = S.glow > 0.25 && b.path.length; b.ePhase += dt * (on ? 0.55 + 0.75 * S.glow : 0);
    let i = 0; if (on) { const gap = 0.36, n = Math.min(219, Math.floor(b.pathLen / gap)); let k = 0; for (; i < n; i++) { const s = (i * gap + b.ePhase % gap); while (k < b.path.length - 2 && b.path[k + 1].s < s) k++; const A = b.path[k], C = b.path[k + 1]; if (C.jump) { b.el.put(i, A.p, 0); continue; } pj.copy(A.p).lerp(C.p, clamp((s - A.s) / Math.max(1e-6, C.s - A.s), 0, 1)); b.el.put(i, pj, Math.min(A.r, C.r)); } }
    for (; i < 220 && i < (b.eN || 220); i++) b.el.put(i, tv.set(0, 0, 0), 0); b.eN = on ? 220 : 0;
    b.flowEl.style.opacity = on ? 1 : 0;
    /* 文字 */
    const la = lang(), chg = la !== b.lang; b.lang = la;
    if (chg) { b.flowEl.textContent = T('藍點＝電子：從電池負極流出，繞一圈回到正極', 'Blue dots = electrons, flowing from − round to +'); b.truth.innerHTML = T(...o.truth); b.lenses.forEach(l => { l.txt = ''; }); }
    const s = labNow(L);
    /* 放大鏡 */
    b.lenses.forEach((l, q) => {
      l.k = clamp(l.k + (l.want ? dt : -dt) * 2.2, 0, 1); l.g.visible = l.k > 0.01; l.cap.style.opacity = clamp(l.k * 4 - 3, 0, 1); if (!l.g.visible) return;
      const d = l.dk = o.dock(b, q), e = ease(l.k), a = toPx(b, l.from || V(0, 0.5, 0)); l.px = { x: lerp(a.x, d.x, e), y: lerp(a.y, d.y, e), r: Math.max(2, d.r * e) };
      l.g.position.set(l.px.x, -l.px.y, q); l.g.scale.set(l.px.r, l.px.r, 1);
      const sz = Math.min(1100, Math.round(d.r * 2 * b.pr)); if (l.rt.width !== sz) l.rt.setSize(sz, sz);
      const tx = l.text ? l.text() : ''; if (tx !== l.txt) { l.txt = tx; l.cap.innerHTML = tx; l.bw = 0; } if (l.bw !== b.w) { l.bw = b.w; l.cap.style.maxWidth = b.lenses.length > 1 ? (b.w / 2 - 10) + 'px' : ''; l.cw = l.cap.offsetWidth; l.ch = l.cap.offsetHeight; } l.cap.style.left = d.x + 'px'; l.cap.style.top = (d.y + d.r + 6) + 'px'; l.tick && l.tick(t, dt);
    });
    { const l = b.lenses[0]; if (b.lenses.length === 1 && l.k > 0.5) { const a = toPx(b, l.from), P = l.px, dx = P.x - a.x, dy = P.y - a.y, D = Math.hypot(dx, dy), r0 = 15, an = Math.atan2(dy, dx), q = Math.acos(clamp((r0 - P.r) / D, -1, 1)), f = (c, r, s) => `${(c.x + Math.cos(an + s * q) * r).toFixed(1)} ${(c.y + Math.sin(an + s * q) * r).toFixed(1)}`; b.cone.setAttribute('d', `M${f(P, P.r, 1)}L${f(a, r0, 1)}A${r0} ${r0} 0 0 1 ${f(a, r0, -1)}L${f(P, P.r, -1)}`); } else b.cone.setAttribute('d', ''); }
    const inLens = (x, y, hw = 0) => b.lenses.some(l => l.k > 0.05 && (Math.hypot(Math.max(0, Math.abs(x - l.px.x) - hw), y - l.px.y) < l.px.r + 8 || (l.k > 0.7 && Math.abs(x - l.dk.x) < l.cw / 2 + hw + 4 && y > l.dk.y && y < l.dk.y + l.dk.r + l.ch + 26)));
    /* 標籤 */
    b.labels.forEach(l => {
      const g = l[la === 'en' ? 'en' : 'zh'], tx = typeof g === 'function' ? g() : g; if (tx !== l.txt) { l.txt = tx; l.el.textContent = tx; l.w = 0; } if (!l.w) { l.w = l.el.offsetWidth; l.hh = l.el.offsetHeight; }
      if (l.state) { const c = l.state(); if (c !== l.sc) { l.el.classList.remove('on', 'off'); if (c) l.el.classList.add(c); l.sc = c; } }
      const p = toPx(b, typeof l.pos === 'function' ? l.pos() : l.pos), cv = inLens(p.x, p.y, l.w / 2), ln = b.lenses[0], sl = cv && l === b.lampLb && b.lenses.length === 1 && !inLens(p.x, p.y);   // 燈泡的結果一定要看得到：被鏡片壓到就往左讓
      if (sl) { p.x = ln.px.x - ln.px.r - l.w / 2 - 12; p.y -= 26; }
      const x = clamp(p.x - l.w / 2, 4, b.w - l.w - 4), y = clamp(p.y - l.hh / 2, 4, b.h - l.hh - 4), vis = !(l.show && !l.show()) && (!cv || sl);
      l.el.style.visibility = vis ? 'visible' : 'hidden'; l.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    });
    /* 下一步要點哪裡 */
    const tg = s && !s.guess && !L.cur ? o.target(b, L.i) : null;
    if (tg) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const sx of [-1, 1]) for (const sy of [0, 1]) for (const sz of [-1, 1]) { const p = toPx(b, tv.set(tg.p.x + sx * tg.w, tg.p.y + sy * tg.h, tg.p.z + sz * tg.d)); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
      Object.assign(b.tg.style, { display: '', transform: `translate(${(x0 - 6).toFixed(1)}px,${(y0 - 6).toFixed(1)}px)`, width: (x1 - x0 + 12).toFixed(1) + 'px', height: (y1 - y0 + 12).toFixed(1) + 'px' }); b.tg.setAttribute('aria-label', T(...s.btn));
    } else b.tg.style.display = 'none';
  }
  function flowPath(b) {
    const segs = o.path(b); b.path = []; let s = 0, prev = null; segs.forEach((g, q) => g.forEach((p, i) => { const jump = q > 0 && i === 0; if (prev && !jump) s += prev.distanceTo(p); b.path.push({ p: p.clone(), r: p.r || 0.078, s, jump: jump && prev.distanceTo(p) > 0.3 }); prev = p; })); b.pathLen = s;
  }
  function render(b) {
    const r = b.renderer;
    b.lenses.forEach(l => { if (!l.g.visible) return; const R = l.dist || 20; l.cam.position.set(0, 0, R); l.cam.lookAt(0, 0, 0); r.setRenderTarget(l.rt); r.clear(); r.render(l.scene, l.cam); });
    r.setRenderTarget(null); r.clear(); r.render(b.scene, b.cam); if (b.lenses.some(l => l.g.visible)) { r.clearDepth(); r.render(b.over, b.ocam); }
  }
}

/* ═════════ 動作佇列用的小步驟（格式同頁面引擎的 labTween） ═════════ */
export const tw = (fn, d, n, end) => ({ n: n || 'tween', d, u: fn, e: end });
export const wait = (d, n) => ({ n: n || 'wait', d });
export const set = (fn, n) => ({ n: n || 'set', d: 0.01, e: fn });
export const to = (S, k, v, d, n) => ({ n: n || k, d, s: q => { q.f = S[k]; }, u: (p, q) => { S[k] = lerp(q.f, v, ease(p)); } });
export const mv = (S, k, v, d, lift = 0, n) => ({ n: n || 'move', d, s: q => { q.f = S[k].slice(); }, u: (p, q) => { const e = ease(p); S[k] = q.f.map((a, i) => lerp(a, v[i], e) + (i === 1 ? Math.sin(Math.PI * p) * lift : 0)); } });
