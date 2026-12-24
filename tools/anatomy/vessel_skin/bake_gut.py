#!/usr/bin/env python3
"""bake_gut.py — 小腸（空腸、迴腸）：原模型在急轉彎處管壁互相穿插，露出尖刺碎片。還原中心線後融成一張順的曲面。
用法：python3 bake_gut.py <工作資料夾> → gut.skin（再用 pack_skin.mjs 壓縮）"""
import sys, os, json, struct, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from net import *
W = sys.argv[1]; G = ['visceral.jejunum', 'visceral.ileum']; m = json.load(open(f'{W}/si_scene_v1.json')); T = []
for g in G:
    P, R = max(tubes_from_mesh(m[g]['P'], m[g]['I']), key=lambda t: arclen(t[0])[-1]); P, R, _ = resample(P, R, .002); s = arclen(P); R = np.clip(R, .0065, .0145)
    # 蠕動般的粗細起伏（很小），不要像水管
    R = R * (1 + .045 * np.sin(s / .0115 + G.index(g)) + .03 * np.sin(s / .0071 + 1.3)); T.append(Tube(g, P, R, np.ones(len(P)), 'A', g, 0., False))
for a, b in ((0, 1),):
    ea, eb = min(((x, y) for x in (0, -1) for y in (0, -1)), key=lambda q: np.linalg.norm(T[a].P[q[0]] - T[b].P[q[1]])); d = np.linalg.norm(T[a].P[ea] - T[b].P[eb]); print(G[a], G[b], 'gap mm', d * 1000)
    mid = .5 * (T[a].P[ea] + T[b].P[eb]); T[a].P[ea] = mid; T[b].P[eb] = mid
smooth_net(T, .75); U = []
for t in T:   # 切成小段：相鄰的腸管貼在一起時，中間是柔和的凹溝，不是鋸齒
    s = arclen(t.P); n = int(s[-1] / .022) + 1
    for k in range(n): a, b = np.searchsorted(s, [k * s[-1] / n, (k + 1) * s[-1] / n]); b = min(len(s), b + 1); U.append(Tube(t.id, t.P[a:b], t.R[a:b], t.O[a:b], 'A', t.id, 0., False)) if b - a > 1 else None
T = U; pairs = {(i, j) for i in range(len(T)) for j in range(i + 1, len(T))}; pc = []
for i, t in enumerate(T): P, R, _ = resample(t.P, t.R, .0012); pc.append((np.c_[P[:-1], R[:-1], P[1:], R[1:], np.ones((len(P) - 1, 2))].astype('<f4'), i))
with open(f'{W}/gut.net', 'wb') as f:
    f.write(struct.pack('<3i', sum(len(a) for a, _ in pc), len(T), len(pairs)))
    for a, i in pc: rec = np.zeros(len(a), dtype=[('v', '<f4', 10), ('t', '<i4')]); rec['v'] = a; rec['t'] = i; f.write(rec.tobytes())
    for i in range(len(T)): f.write(struct.pack('<if', G.index(T[i].group), 0.))
    for a, b in pairs: f.write(struct.pack('<2i', a, b))
subprocess.run([f'{W}/skin', f'{W}/gut.net', f'{W}/gut.skin', '.33', '.35'], check=True); json.dump({'groups': G, 'nodes': G}, open(f'{W}/gut.meta.json', 'w'))
