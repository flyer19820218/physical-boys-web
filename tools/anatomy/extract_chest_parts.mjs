#!/usr/bin/env node
/**
 * extract_chest_parts.mjs
 * 從 3D Anatomy Atlas data release 1.2.0（Z-Anatomy／BodyParts3D 衍生，CC BY-SA 4.0）抽出「胸腔呼吸動畫」
 * 要用的結構，輸出成 Blender 腳本（render_chest_breathing.py）讀得懂的中間檔：
 *   <out>/chest_parts.json   每個結構的 id、頂點數、三角形數、在 bin 裡的位移
 *   <out>/chest_parts.bin    依序放 float32 頂點座標（世界座標，公尺，+Y 向上、+Z 向前、+X 人體左側）與 uint32 索引
 * 中間檔不進 repo。資料格式的說明見 extract_si_scene.mjs 檔頭。
 *
 * npm 套件（裝在暫存資料夾）：@gltf-transform/core @gltf-transform/extensions meshoptimizer
 * 用法：node tools/anatomy/extract_chest_parts.mjs --data <releases/1.2.0> --out <暫存資料夾> --modules /tmp/gl/node_modules
 */
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const DATA = path.resolve(opt('--data')), OUT = path.resolve(opt('--out')), MOD = path.resolve(opt('--modules'));
const dep = p => import(pathToFileURL(path.join(MOD, p)).href);
const {NodeIO} = await dep('@gltf-transform/core/dist/index.js');
const {ALL_EXTENSIONS} = await dep('@gltf-transform/extensions/dist/index.js');
const {MeshoptDecoder} = await dep('meshoptimizer/meshopt_decoder.mjs');
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder': MeshoptDecoder});

const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const manifest = JSON.parse(fs.readFileSync(path.join(DATA, 'manifest.json'), 'utf8'));
const byId = new Map(manifest.structures.map(s => [s.id, s]));
const ids = [];
for (const sd of ['l', 'r']) ORD.forEach((o, i) => {
  ids.push(`skeletal.${o}_rib_${sd}`);
  if (i < 10) ids.push(`skeletal.costal_cartilage_of_${o}_rib_${sd}`);
});
ids.push('skeletal.manubrium_of_sternum', 'skeletal.body_of_sternum', 'skeletal.xiphoid_process', 'skeletal.clavicle_l', 'skeletal.clavicle_r');
for (const v of ['c5', 'c6', 'c7', ...Array.from({length: 12}, (_, i) => 't' + (i + 1)), 'l1', 'l2', 'l3']) ids.push('skeletal.vertebra_' + v);
for (const s of manifest.structures) {
  if (/^joints\.intervertebral_disc_(c5|c6|c7|t\d+|l1|l2)_/.test(s.id)) ids.push(s.id);
  if (/^visceral\..*(bronchus)/.test(s.id) && s.meshes?.length) ids.push(s.id);
  if (/^visceral\.(superior|middle|inferior)_lobe_of_(left|right)_lung$/.test(s.id)) ids.push(s.id);
}
ids.push('visceral.trachea', 'muscular.diaphragm', 'skeletal.cricoid_cartilage', 'skeletal.thyroid_cartilage');

const cache = new Map();
async function chunk(mi) {
  const c = manifest.chunks.find(k => mi >= k.meshStart && mi < k.meshStart + k.meshCount);
  if (!cache.has(c.id)) cache.set(c.id, (async () => {
    const doc = await io.read(path.join(DATA, c.files.standard.path)), node = doc.getRoot().listNodes()[0];
    const p = node.getMesh().listPrimitives()[0], pa = p.getAttribute('POSITION'), ia = p.getAttribute('_ID'), T = node.getTranslation(), S = node.getScale(), e = [];
    const n = pa.getCount(), pos = new Float32Array(n * 3), id = new Uint16Array(n);
    for (let i = 0; i < n; i++) { pa.getElement(i, e); for (let k = 0; k < 3; k++) pos[i * 3 + k] = e[k] * S[k] + T[k]; ia.getElement(i, e); id[i] = e[0]; }
    return {pos, id, idx: p.getIndices().getArray()};
  })());
  return cache.get(c.id);
}
fs.mkdirSync(OUT, {recursive: true});
const parts = [], bufs = []; let off = 0;
for (const id of ids) {
  const s = byId.get(id); if (!s?.meshes?.length) throw new Error('沒有網格：' + id);
  const mi = s.meshes[0], c = await chunk(mi), map = new Map(), P = [], I = [];
  for (let t = 0; t < c.idx.length; t += 3) {
    if (c.id[c.idx[t]] !== mi) continue;
    for (let j = 0; j < 3; j++) {           // 以座標合併重複頂點（原檔依法線拆開）
      const v = c.idx[t + j], q = [0, 1, 2].map(k => c.pos[v * 3 + k]), key = q.map(x => Math.round(x * 1e6)).join();
      let r = map.get(key); if (r === undefined) { r = P.length / 3; map.set(key, r); P.push(...q); } I.push(r);
    }
  }
  const a = Float32Array.from(P), b = Uint32Array.from(I);
  parts.push({id, nv: a.length / 3, nt: b.length / 3, off}); off += a.byteLength + b.byteLength;
  bufs.push(Buffer.from(a.buffer), Buffer.from(b.buffer));
}
fs.writeFileSync(path.join(OUT, 'chest_parts.bin'), Buffer.concat(bufs));
fs.writeFileSync(path.join(OUT, 'chest_parts.json'), JSON.stringify(parts));
console.log(parts.length, 'structures', off, 'bytes');
