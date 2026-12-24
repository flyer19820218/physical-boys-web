/* ht3d_skin_1224_v1.js — 連續曲面血管（老師 2026-12-24：「不夠絲滑，感覺都是硬接的」）。
 * 網格由 tools/anatomy/vessel_skin/ 事先融好：整個血管網是一張曲面，分叉處從管壁長出來，沒有套管、平口、圓球。
 * 這裡負責：載入、材質（管壁＋管腔：動脈壁厚、靜脈壁薄、微血管壁只有一層內皮細胞）、繪製順序（同一個像素只畫最前面那層管壁，不再疊成亂線）。 */
import * as THREE from 'three';
import { MeshoptDecoder } from '../../vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
export const MAXG = 40;

export async function loadSkin(url, groupIndex) {
  const r = await fetch(url, { cache: 'force-cache' }); if (!r.ok) throw new Error(url + ' ' + r.status);
  const buf = await r.arrayBuffer(); await MeshoptDecoder.ready;
  const jl = new DataView(buf).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, jl)));
  const vb = new Uint8Array(h.nv * 24), ib = new Uint8Array(h.ni * 4);
  MeshoptDecoder.decodeVertexBuffer(vb, h.nv, 24, new Uint8Array(buf, 8 + jl, h.vb)); MeshoptDecoder.decodeIndexBuffer(ib, h.ni, 4, new Uint8Array(buf, 8 + jl + h.vb, h.ib));
  const u32 = new Uint32Array(vb.buffer), pos = new Float32Array(h.nv * 3), i16 = new Int16Array(vb.buffer), nor = new Int16Array(h.nv * 4), a = new Uint8Array(h.nv * 4), b = new Uint8Array(h.nv * 4), map = h.groups.map((g) => groupIndex(g));
  for (let i = 0; i < h.nv; i++) {
    for (let k = 0; k < 3; k++) pos[i * 3 + k] = u32[i * 6 + k] * h.q + h.min[k];
    let x = i16[i * 12 + 6] / 32752, y = i16[i * 12 + 7] / 32752; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const u = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1), v = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = u; y = v; }
    const l = 32767 / (Math.hypot(x, y, z) || 1); nor[i * 4] = x * l; nor[i * 4 + 1] = y * l; nor[i * 4 + 2] = z * l;
    const o = i * 24 + 16; a[i * 4] = map[vb[o + 2]]; a[i * 4 + 1] = map[vb[o + 3]]; a[i * 4 + 2] = vb[o + 4]; a[i * 4 + 3] = vb[o + 5]; b[i * 4] = vb[o]; b[i * 4 + 1] = vb[o + 1]; b[i * 4 + 2] = vb[o + 6];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('skA', new THREE.BufferAttribute(a, 4)); g.setAttribute('skB', new THREE.BufferAttribute(b, 4, true));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(ib.buffer), 1));
  /* 依群組拆成小塊（共用頂點）：每一步只畫用得到的那幾塊，iPad 才跑得動。link＝交界上會混到的鄰居群組 */
  const idx = g.index.array, by = new Map();
  for (let t = 0; t < idx.length; t += 3) { const k = a[idx[t] * 4]; let q = by.get(k); if (!q) by.set(k, (q = { l: [], link: new Set([k]) })); q.l.push(idx[t], idx[t + 1], idx[t + 2]); for (let e = 0; e < 3; e++) { const v = idx[t + e] * 4; q.link.add(a[v]); if (a[v + 2] > 0) q.link.add(a[v + 1]); } }
  const chunks = [...by].map(([k, q]) => { const c = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'skA', 'skB']) c.setAttribute(n, g.attributes[n]); c.setIndex(q.l); return { g: k, geometry: c, link: [...q.link] }; });
  return { geometry: g, chunks, nodes: h.nodes, groups: h.groups, seg: h.seg || {} };
}

const VS_HEAD = `
attribute vec4 skA; attribute vec4 skB;
uniform float uOp[${MAXG}]; uniform float uGl[${MAXG}]; uniform vec4 uPulse; uniform vec3 uHeart;
varying float vOp; varying float vGl; varying float vOx; varying float vWall; varying vec3 vObj; varying float vFd;
invariant gl_Position;
vec3 skinMove(vec3 p, vec3 n) {
  float w = skA.z / 255.0; int ga = int(skA.x + 0.5), gb = int(skA.y + 0.5);
  vOp = mix(uOp[ga], uOp[gb], w); vGl = mix(uGl[ga], uGl[gb], w); vOx = skB.x; vWall = skA.w / 255.0; vFd = skB.z; vObj = p;
  float r = 5e-5 * exp2(skB.y * 255.0 / 24.0);
  /* 脈搏波：動脈壁隨心跳鼓一下，由心臟往遠處傳（幅度教學放大）；靜脈、微血管不跳 */
  float ph = uPulse.x - distance(p, uHeart) * uPulse.z, s = max(0.0, sin(6.2831853 * ph));
  return p + n * (r * uPulse.y * smoothstep(0.6, 1.0, vWall) * s * s);
}
`;
/* 四層：0＝沒講到（襯底）、1＝有血流經過但不是主角、2＝這一步的主角、3＝主角裡的微血管（最後畫，永遠看得到）。
 * 每層自己一份深度，所以主角不會被旁邊的血管擋住；交界互相重疊一小段，是漸層不是切口。 */
const RANGE = [[-1, 0.29], [0.2, 0.44], [0.36, 9], [0.36, 9]];
const LAYER = `if (vOp < 0.02 || vFd < 0.03 || (LAYER_T == 0 ? vGl > 0.29 : LAYER_T == 1 ? (vGl < 0.2 || vGl > 0.44) : vGl < 0.36)
    || (LAYER_T == 2 && vWall < 0.26) || (LAYER_T == 3 && vWall > 0.46)) discard;`;

export function createSkin(o) {
  const { lite, capR } = o;
  const U = { uOp: { value: new Float32Array(MAXG) }, uGl: { value: new Float32Array(MAXG) }, uPulse: { value: new THREE.Vector4(0, 0.075, 1.6, 0) }, uHeart: { value: new THREE.Vector3().fromArray(o.heart || [0, 0, 0]) }, uTD: { value: 0.4 }, uCap: { value: 1 / (capR * 2.3) } };
  const depthMat = (t) => new THREE.ShaderMaterial({
    uniforms: U, defines: { LAYER_T: t }, colorWrite: false, depthWrite: true, transparent: true, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 6,
    vertexShader: VS_HEAD + 'void main() { vec3 transformed = skinMove(position, normal); vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0); gl_Position = projectionMatrix * mvPosition; }',
    fragmentShader: 'varying float vOp; varying float vGl; varying float vFd; varying float vWall; void main() { ' + LAYER + ' gl_FragColor = vec4(0.0); }'
  });
  const colorMat = (t) => {
    const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0, clearcoat: t ? 0.38 : 0.0, clearcoatRoughness: 0.26, specularIntensity: t ? 0.7 : 0.25, envMapIntensity: t ? 0.34 : 0.22, transparent: true, depthWrite: false, side: THREE.FrontSide });
    m.stencilWrite = t > 0; m.stencilRef = 1; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp;
    m.defines = { ...(m.defines || {}), LAYER_T: t, SKIN_TGT: t ? 1 : 0 };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = VS_HEAD + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = skinMove(position, objectNormal);');
      sh.fragmentShader = `
uniform float uTD; uniform float uCap; varying float vOp; varying float vGl; varying float vOx; varying float vWall; varying vec3 vObj; varying float vFd;
vec3 skHash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
/* 微血管壁＝一層扁平內皮細胞：細胞邊界（淡線）與細胞核（小凸起） */
vec2 skCells(vec3 p) { vec3 b = floor(p - 0.5); float d1 = 9.0, d2 = 9.0; for (int i = 0; i < 8; i++) { vec3 c = b + vec3(i & 1, (i >> 1) & 1, (i >> 2) & 1); vec3 q = c + 0.2 + 0.6 * skHash(c + 17.0) - p; float d = dot(q, q); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return sqrt(vec2(d1, d2)); }
` + sh.fragmentShader.replace('#include <emissivemap_fragment>', `
  ${LAYER}
  vec3 skV = normalize(vViewPosition); float skN = clamp(abs(dot(normal, skV)), 0.0, 1.0), skS = sqrt(1.0 - skN * skN);
  float capW = 1.0 - smoothstep(0.18, 0.45, vWall), artW = smoothstep(0.55, 0.95, vWall);
  /* 管壁厚度：動脈壁厚、靜脈壁薄、微血管最薄。skS＝離管軸的投影距離，超過 rho 就只剩管壁 */
  float rho = mix(mix(0.9, 0.82, artW), 0.93, capW), aa = max(0.035, fwidth(skS));
  float lum = 1.0 - smoothstep(rho - aa, rho + aa, skS), memb = exp(-pow((skS - rho) / (0.028 + aa * 0.6), 2.0));
  vec3 blood = mix(vec3(0.115, 0.006, 0.014), vec3(0.540, 0.012, 0.020), vOx), wallC = mix(vec3(0.165, 0.018, 0.028), vec3(0.620, 0.060, 0.045), vOx);
  wallC = mix(wallC, mix(vec3(0.27, 0.045, 0.06), vec3(0.66, 0.105, 0.08), vOx), capW * 0.75);
  vec3 skC = mix(wallC * (0.82 + 0.35 * smoothstep(rho, 1.0, skS)), blood * (0.72 + 0.5 * skN), lum);
  skC = mix(skC, mix(vec3(0.36, 0.08, 0.09), vec3(0.95, 0.36, 0.26), vOx), memb * 0.36);
  float skA0 = mix(1.55, 0.80, lum) + memb * 0.25;
#if SKIN_TGT == 1
  if (capW > 0.02) { vec3 cp = vObj * uCap; float fw = length(fwidth(cp)); float vis = capW * (1.0 - smoothstep(0.10, 0.30, fw));
    if (vis > 0.01) { vec2 cd = skCells(cp); float edge = 1.0 - smoothstep(0.02, 0.11 + fw, cd.y - cd.x), nuc = 1.0 - smoothstep(0.20, 0.27 + fw, cd.x);
      skC = mix(skC, wallC * 1.35 + 0.04, edge * 0.42 * vis); skC = mix(skC, vec3(0.30, 0.10, 0.22), nuc * 0.55 * vis); skA0 += (edge * 0.35 + nuc * 0.55) * vis; } }
#endif
  float skT = clamp((vGl - 0.2) / 0.7, 0.0, 1.0);
#if SKIN_TGT == 1
  diffuseColor = vec4(skC * (1.0 + 0.10 * skT), clamp(max(vOp, 0.42) * skA0, 0.0, 0.96) * (LAYER_T == 1 ? smoothstep(0.2, 0.30, vGl) * (1.0 - smoothstep(0.37, 0.44, vGl)) : smoothstep(0.36, 0.44, vGl) * (LAYER_T == 3 ? 1.0 - smoothstep(0.34, 0.46, vWall) : smoothstep(0.26, 0.34, vWall))));
  /* 只是有血流經過、不是這一步主角的血管：離焦點遠的淡一點，擋在主角前面的更淡 */
  float zt = vViewPosition.z / uTD, side1 = mix(mix(0.30, 1.0, smoothstep(0.45, 0.92, zt)) * mix(1.0, 0.35, smoothstep(1.06, 1.5, zt)), 1.0, smoothstep(0.34, 0.5, vGl)); diffuseColor.a *= side1 * vFd;
  totalEmissiveRadiance += skC * (0.10 + 0.30 * skT);
#else
  /* 沒講到的血管：留在畫面上、變暗；離焦點愈遠愈淡，擋在鏡頭正前方的也變淡，才不會像亂草 */
  float near1 = smoothstep(0.02, 0.22, vGl);   // 快要被講到的（過渡中）慢慢接近講解中的樣子
  float zr = vViewPosition.z / uTD, far = mix(0.80, 0.16, smoothstep(1.0, 1.6, zr)), nearF = mix(0.08, 1.0, smoothstep(0.5, 1.0, zr));
  float dA = mix(clamp(vOp * mix(1.0, 0.55, lum) * far * nearF, 0.0, 0.5), clamp(max(vOp, 0.42) * skA0, 0.0, 0.96), near1);
  diffuseColor = vec4(skC * mix(0.80, 1.0, near1), dA * vFd);
  totalEmissiveRadiance += skC * 0.10;
#endif
`);
    };
    m.customProgramCacheKey = () => 'ht3d-skin-v2-' + t; return m;
  };
  /* 順序：沒講到的血管（深度→顏色）→ 清掉深度、補回血球深度 → 器官 → 講解中的血管（深度→顏色）。
   * 所以沒講到的血管只是淡淡的襯底，永遠不會切斷或擋住正在講的血管，也不會在器官上挖洞。 */
  const mats = [[depthMat(0), 0.2], [colorMat(0), 0.3], [depthMat(1), 3], [colorMat(1), 4], [depthMat(2), 5], [colorMat(2), 6], [depthMat(3), 6.6], [colorMat(3), 7]], tiers = [];
  const wipeMat = new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }', colorWrite: false, depthWrite: true, depthFunc: THREE.AlwaysDepth, transparent: true });
  for (const ro of [0.4, 4.4, 6.4]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), wipeMat); w.renderOrder = ro; w.frustumCulled = false; o.scene.add(w); }
  return {
    U,
    add(scene, set) {
      for (const c of set.chunks) { const cap = (() => { const w = set.geometry.attributes.skA.array, ix = c.geometry.index.array; let lo = 255, hi = 0; for (let k = 0; k < ix.length; k += 7) { const v = w[ix[k] * 4 + 3]; if (v < lo) lo = v; if (v > hi) hi = v; } return [lo / 255, hi / 255]; })();
        const ms = mats.map(([m, ro]) => { const me = new THREE.Mesh(c.geometry, m); me.renderOrder = ro; me.frustumCulled = false; me.visible = false; scene.add(me); return me; }); tiers.push({ c, ms, cap }); }
    },
    /* 每次樣式更新後：決定每一塊在哪幾層要畫 */
    cull() {
      const O = U.uOp.value, G = U.uGl.value;
      for (const { c, ms, cap } of tiers) {
        let lo = 9, hi = -9, op = 0; for (const k of c.link) { if (G[k] < lo) lo = G[k]; if (G[k] > hi) hi = G[k]; if (O[k] > op) op = O[k]; }
        for (let t = 0; t < 4; t++) { const on = op >= 0.02 && hi >= RANGE[t][0] && lo <= RANGE[t][1] && (t !== 2 || cap[1] > 0.26) && (t !== 3 || cap[0] < 0.46); ms[t * 2].visible = ms[t * 2 + 1].visible = on; }
      }
    },
    set(i, op, gl) { U.uOp.value[i] = op; U.uGl.value[i] = gl; },
    frame(phase, targetDist) { U.uPulse.value.x = phase; U.uTD.value = targetDist; }
  };
}

/* ---------- 高品質紅血球（與 2026-12-24 各課同一套配色：亮面 #ff9b90、本體 #e2404a、邊緣 #8f1a28、中央凹陷） ---------- */
export const CELL_RICH = new THREE.Color('#dd2530'), CELL_POOR = new THREE.Color('#6e1524');
export function cellGeometry(q) {   // q：2＝細、1＝中（iPad）、0＝只補深度用的粗版
  const pts = [], n = [3, 6, 9][q], z = (x) => 0.5 * Math.sqrt(Math.max(0, 1 - x * x)) * (0.207 + 2.003 * x * x - 1.123 * x ** 4) * 0.62;   // Evans–Fung 雙凹外形（厚度略放大，遠看也看得出立體）
  const xs = []; for (let i = 0; i <= n; i++) xs.push(Math.sin((i / n) * Math.PI / 2));
  for (let i = 0; i <= n; i++) pts.push(new THREE.Vector2(Math.max(1e-5, xs[i] * 0.5), z(xs[i]) + (i === n ? 0 : 0.002))); for (let i = n - 1; i >= 0; i--) pts.push(new THREE.Vector2(Math.max(1e-5, xs[i] * 0.5), -z(xs[i]) - 0.002));
  const g = new THREE.LatheGeometry(pts.reverse(), [7, 11, 17][q]); g.computeVertexNormals(); g.deleteAttribute('uv'); return g;
}
export function cellMaterial() {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.4, clearcoat: 0.35, clearcoatRoughness: 0.28, envMapIntensity: 0.35 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = 'varying float vRad;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRad = length(position.xz) * 2.0;');
    sh.fragmentShader = 'varying float vRad;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `
  float cN = clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
  vec3 cB = diffuseColor.rgb; float dim = 1.0 - smoothstep(0.12, 0.62, vRad), tor = exp(-pow((vRad - 0.74) / 0.17, 2.0));
  diffuseColor.rgb = cB * (0.62 - 0.40 * dim + 0.20 * tor);
  float fr = pow(1.0 - cN, 2.4); totalEmissiveRadiance += cB * (0.14 - 0.11 * dim + 0.14 * tor) + (cB * 0.5 + vec3(0.16, 0.05, 0.045)) * fr * 0.45;`);
  };
  m.customProgramCacheKey = () => 'ht3d-cell-1224'; return m;
}
