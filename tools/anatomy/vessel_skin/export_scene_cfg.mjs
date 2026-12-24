#!/usr/bin/env node
// 把每個 3D 場景的血管設定（群組、哪些中心線要畫、材質）匯出成 JSON，給 bake_skin.py 用。
// 用法：node export_scene_cfg.mjs <out.json>
import { pathToFileURL, fileURLToPath } from 'url'; import fs from 'fs'; import path from 'path';
const D = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../assets/biology/anatomy3d') + '/';
const { SCENES } = await import(pathToFileURL(D + 'ht3d_scenes_1122_v1.js')); const out = {};
const base = (u) => u.split('/').pop().split('?')[0];
for (const [k, v] of Object.entries(SCENES)) {
  const S = (await import(pathToFileURL(D + base(v.file)))).SCENE, clName = base(S.centerlines).replace('_v2.json', '_v1.json');
  const ids = Object.keys(JSON.parse(fs.readFileSync(D + clName)).segments);
  const exp = (l) => l.flatMap((id) => (id.endsWith('*') ? ids.filter((x) => x.startsWith(id.slice(0, -1))) : [id]));
  const tubes = {};
  for (const [g, l] of Object.entries(S.replaceMesh || {})) { const rs = (S.replaceStyle || {})[g] || {}, kind = (S.replaceKind || {})[g] || rs.kind || 'vein', mat = rs.mat || kind;
    for (const id of exp(l)) tubes[id] = { group: g, ox: mat === 'artery' || mat === 'pulmVein' ? 1 : 0 }; }
  for (const id of ids) { const g = S.tubeGroup(id); if (g) tubes[id] = { group: g, ox: null }; }
  const flow = [...new Set(exp(S.steps.flatMap((s) => s.flows)))], fk = {};
  for (const id of ids) fk[id] = S.flowKey(id);
  out[k] = { glb: base(S.glb).replace('.glb', ''), parts: base(S.parts), centerlines: clName, groups: S.groups, replaced: Object.keys(S.replaceMesh || {}), tubes, flow, flowKey: fk, flowDef: S.flow };
}
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(Object.entries(out).map(([k, v]) => k + ':' + Object.keys(v.tubes).length).join(' '));
