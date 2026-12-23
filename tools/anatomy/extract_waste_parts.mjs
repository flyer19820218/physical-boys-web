#!/usr/bin/env node
/**
 * extract_waste_parts.mjs
 * 「都是排出去，一樣嗎？」分頁的全身圖要用的結構：extract_urinary_parts.mjs 的清單，再加上肺、氣管、支氣管與全部肋骨、胸骨。
 * 輸出格式與資料來源同 extract_urinary_parts.mjs（parts.json＋parts.bin，不進 repo），給 render_waste.py 用。
 * 大腸、小腸不在這裡：render_waste.py 直接讀 assets/biology/digestion3d 的 colon.glb、bowel.glb。
 * 用法：node tools/anatomy/extract_waste_parts.mjs --data <releases/1.2.0> --out <暫存資料夾> --modules /tmp/gl/node_modules [--chunks]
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

const manifest = JSON.parse(fs.readFileSync(path.join(DATA, 'manifest.json'), 'utf8'));
const byId = new Map(manifest.structures.map(s => [s.id, s]));
const ids = [], both = (...a) => a.forEach(k => ids.push(k + '_l', k + '_r'));
both('visceral.fibrous_capsule_of_kidney', 'visceral.renal_cortex', 'visceral.renal_columns', 'visceral.renal_pyramids', 'visceral.renal_papillae', 'visceral.renal_pelvis', 'visceral.hilum_of_kidney', 'visceral.ureter');
ids.push('visceral.urinary_bladder', 'visceral.urethra', 'visceral.prostate');
ids.push('cardiovascular.abdominal_aorta', 'cardiovascular.inferior_vena_cava_abdominal_part');
for (const s of ['left', 'right']) ids.push(`cardiovascular.${s}_renal_artery`, `cardiovascular.${s}_renal_vein`, `cardiovascular.intrarenal_arteries_of_${s}_kidney`, `cardiovascular.intrarenal_veins_of_${s}_kidney`);
both('cardiovascular.anterior_branch_of_renal_artery', 'cardiovascular.posterior_branch_of_renal_artery', 'cardiovascular.common_iliac_artery', 'cardiovascular.common_iliac_vein');
both('skeletal.hip_bone', 'skeletal.ninth_rib', 'skeletal.tenth_rib', 'skeletal.eleventh_rib', 'skeletal.twelfth_rib', 'skeletal.femur');
ids.push('skeletal.sacrum', 'skeletal.coccyx', 'joints.pubic_symphysis');
for (const v of ['t9', 't10', 't11', 't12', 'l1', 'l2', 'l3', 'l4', 'l5']) ids.push('skeletal.vertebra_' + v);
both(...['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'].map(o => `skeletal.${o}_rib`), ...['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'].map(o => `skeletal.costal_cartilage_of_${o}_rib`));
ids.push('skeletal.manubrium_of_sternum', 'skeletal.body_of_sternum', 'skeletal.xiphoid_process', 'visceral.trachea');
for (const v of ['c5', 'c6', 'c7', 't1', 't2', 't3', 't4', 't5', 't6', 't7', 't8']) ids.push('skeletal.vertebra_' + v);
for (const s of manifest.structures) {
  if (/^visceral\.((superior|middle|inferior)_lobe_of_(left|right)_lung$|.*bronchus)/.test(s.id) && s.meshes?.length) ids.push(s.id);
  if (/^joints\.intervertebral_disc_(t9|t10|t11|t12|l\d)_/.test(s.id)) ids.push(s.id);
  if (s.system === 'regions' && s.meshes?.length && !/hair/.test(s.id)) ids.push(s.id);   // 體表：只用來畫很淡的身體外形
}
if (argv.includes('--chunks')) {
  const need = new Set(ids.map(i => { const mi = byId.get(i)?.meshes?.[0]; return mi === undefined ? '缺：' + i : manifest.chunks.find(k => mi >= k.meshStart && mi < k.meshStart + k.meshCount).files.standard.path; }));
  console.log([...need].join('\n')); process.exit();
}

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
  const s = byId.get(id); if (!s?.meshes?.length) { console.error('沒有網格，略過：' + id); continue; };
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
fs.writeFileSync(path.join(OUT, 'parts.bin'), Buffer.concat(bufs));
fs.writeFileSync(path.join(OUT, 'parts.json'), JSON.stringify(parts));
console.log(parts.length, 'structures', off, 'bytes');
