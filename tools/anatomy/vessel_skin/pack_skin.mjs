#!/usr/bin/env node
/* pack_skin.mjs — <場景>.skin → 減面（依血管粗細分層，誤差上限＝半徑的一小部分）→ meshopt 壓縮成一個 .bin（完整版＋lite 版各一）。
 * 用法：node pack_skin.mjs <工作資料夾> <輸出資料夾> <場景…>
 * 檔案格式：'VSK1' | uint32 JSON 長度 | JSON | 頂點緩衝（20 bytes：pos 3×u32（4 µm 格）、oct 法線 2×i16、ox r8 群組A 群組B 權重 管壁 …）| 索引緩衝 */
import fs from 'fs'; import { createRequire } from 'module';
const [, , W, OUT, ...SC] = process.argv; const M = await import(W + '/../../../../tmp/gl/node_modules/meshoptimizer/index.js').catch(() => import('/tmp/gl/node_modules/meshoptimizer/index.js'));
const { MeshoptSimplifier: S, MeshoptEncoder: E } = M; await S.ready; await E.ready; S.useExperimentalFeatures = true;
// 會拉近看的微血管床（保留圓滑）；其餘細小血管用較粗的減面
const FOCUS = /^(lob|genCapF|genCapHF|focus|genGlom|gutMicro|genCap$)/;
const Q = 4e-6, NW = +(process.env.NW || .12), E1 = +(process.env.E1 || .07), E2 = +(process.env.E2 || .16);
for (const sc of SC) {
  const b = fs.readFileSync(`${W}/${sc}.skin`), meta = JSON.parse(fs.readFileSync(`${W}/${sc}.meta.json`)), nv = b.readInt32LE(0), nt = b.readInt32LE(4), f = new Float32Array(b.buffer.slice(b.byteOffset + 8, b.byteOffset + 8 + nv * 48)), I = new Int32Array(f.buffer), T = new Uint32Array(b.buffer.slice(b.byteOffset + 8 + nv * 48, b.byteOffset + 8 + nv * 48 + nt * 12));
  for (const [suf, tgt, err] of (process.env.RAW ? [[process.env.RAW === 'lite' ? '_lite' : '']] : [['', +(process.env.FULL || 190000), E1], ['_lite', +(process.env.LITE || 80000), E2]])) {
    const fade = fs.existsSync(`${W}/${sc}.fade`) ? new Float32Array(fs.readFileSync(`${W}/${sc}.fade`).buffer.slice(0)) : null, foc = meta.groups.map((g) => FOCUS.test(g)), cls = (v) => 100 * (foc[I[v * 12 + 10]] ? 1 : 0) + 30 + Math.floor(Math.log2(Math.max(5e-5, f[v * 12 + 6])) * .9), B = new Map();
    for (let t = 0; t < nt; t++) { const k = Math.min(cls(T[t * 3]), cls(T[t * 3 + 1]), cls(T[t * 3 + 2])); (B.get(k) || B.set(k, []).get(k)).push(T[t * 3], T[t * 3 + 1], T[t * 3 + 2]); }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), att = new Float32Array(nv * 5); for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = f[i * 12 + k]; att[i * 5 + k] = nor[i * 3 + k] = f[i * 12 + 3 + k]; } const w = f[i * 12 + 9]; att[i * 5 + 3] = I[i * 12 + 10] * (1 - w) + I[i * 12 + 11] * w; att[i * 5 + 4] = f[i * 12 + 7]; }
    let res = []; const ratio = Math.min(1, tgt / nt), mscale = S.getScale(pos, 3);
    for (const [k, l] of B) { const idx = new Uint32Array(l); if (process.env.RAW) { res.push(idx); continue; } const fo = k >= 100, r = 2 ** (((k % 100) - 30 + .5) / .9), er = fo ? err * (suf ? 1.15 : sc === 'lung' || sc === 'brain' ? .9 : .55) : err * (sc === 'heart' || sc === 'kidney' || sc === 'brain' ? (r < 1.2e-3 ? (sc === 'brain' || suf ? 2.2 : 1.5) : .8) : r < 5e-4 ? 3.2 : r < 1.2e-3 ? 1.9 : r < 2.4e-3 ? 1.2 : .8), [o] = S.simplifyWithAttributes(idx, pos, 3, att, 5, [r * NW / mscale, r * NW / mscale, r * NW / mscale, r * .3 / mscale, r * .15 / mscale], null, Math.floor(l.length / 3 * (fo ? .16 : .03)) * 3, er * r / mscale, ['LockBorder']); res.push(o); }
    let tot = 0; for (const o of res) tot += o.length; let idx = new Uint32Array(tot), p = 0; for (const o of res) { idx.set(o, p); p += o.length; }
    // 去掉浮在別人裡面的碎片：面積為零的三角形
    const [remap, uq] = E.reorderMesh(idx, true, true), vb = new Uint8Array(uq * 24), dv = new DataView(vb.buffer), mn = [1e9, 1e9, 1e9];
    for (let i = 0; i < nv; i++) if (remap[i] !== 0xffffffff) for (let k = 0; k < 3; k++) mn[k] = Math.min(mn[k], pos[i * 3 + k]);
    for (let i = 0; i < nv; i++) { const j = remap[i]; if (j === 0xffffffff) continue; const o = j * 24; for (let k = 0; k < 3; k++) dv.setUint32(o + k * 4, Math.round((pos[i * 3 + k] - mn[k]) / Q), true);
      let [x, y, z] = nor.subarray(i * 3, i * 3 + 3); const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; z /= s; if (z < 0) { const u = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1), v = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = u; y = v; } dv.setInt16(o + 12, Math.round(x * 2047) * 16, true); dv.setInt16(o + 14, Math.round(y * 2047) * 16, true);
      vb[o + 16] = Math.round(255 * Math.min(1, Math.max(0, f[i * 12 + 7]))); vb[o + 17] = Math.round(Math.min(255, Math.max(0, 24 * Math.log2(f[i * 12 + 6] / 5e-5)))); vb[o + 18] = I[i * 12 + 10]; vb[o + 19] = I[i * 12 + 11]; vb[o + 20] = Math.round(255 * f[i * 12 + 9]); vb[o + 21] = Math.round(255 * f[i * 12 + 8]); vb[o + 22] = fade ? Math.round(255 * fade[i]) : 255; }
    const ev = E.encodeVertexBuffer(vb, uq, 24), ei = E.encodeIndexBuffer(new Uint8Array(idx.buffer, 0, idx.length * 4), idx.length, 4), js = Buffer.from(JSON.stringify({ ...meta, nv: uq, ni: idx.length, min: mn, q: Q, vb: ev.length, ib: ei.length })), h = Buffer.alloc(8); h.write('VSK1'); h.writeUInt32LE(js.length, 4);
    const out = Buffer.concat([h, js, Buffer.from(ev), Buffer.from(ei)]); fs.writeFileSync(`${OUT}/skin_${sc}_v1${suf}.bin`, out); console.log(sc + suf, 'verts', uq, 'tris', idx.length / 3, (out.length / 1024 | 0) + ' KB');
  }
}
