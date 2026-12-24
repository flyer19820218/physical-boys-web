#!/usr/bin/env python3
"""bake_body.py — 全身血管底圖（四肢、頭頸、軀幹約 1,800 段平口管）→ 連續曲面。主幹（si_scene）當「看不見的母管」，讓分支的根部長出圓角。
用法：python3 bake_body.py <工作資料夾>（要有 body_vessels_v1.json、si_scene_v1.json、skin）→ body.skin"""
import sys, os, json, struct, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from net import *
W = sys.argv[1]; A3 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/biology/anatomy3d'); parts = {p['id']: p['kind'] for p in json.load(open(f'{A3}/si_parts_v1.json'))}
G = [f'body.{k}.{a}' for k in ('arteries', 'veins') for a in ('head', 'arm', 'leg', 'trunk')]; tubes = []
body = json.load(open(f'{W}/body_vessels_v1.json')); si = json.load(open(f'{W}/si_scene_v1.json'))
for id, m in list(body.items()) + [(k, v) for k, v in si.items() if parts.get(k) in ('artery', 'vein')]:
    ghost = id not in G; art = ('arteries' in id) if not ghost else parts[id] == 'artery'
    for P, R in tubes_from_mesh(m['P'], m['I']):
        L = arclen(P)[-1]
        if L < .004: continue
        R = np.maximum(R, 3.2e-4); P, R, _ = resample(P, R, max(8e-4, .7 * R.mean())); tubes.append(Tube(id, P, R, np.full(len(P), 1. if art else 0.), 'A' if art else 'V', 'ghost' if ghost else id, 1. if art else .5, True))
n = snap_raw(tubes, None, None, None, reach=3.0); smooth_net(tubes, 1.8)
for r in tubes:
    for e in (0, 1):
        if r.att[e] is None: continue
        j, k = r.att[e]; B = tubes[j].P[min(k, len(tubes[j].P) - 1)]; end = 0 if e == 0 else -1; d = B - r.P[end]
        if np.linalg.norm(d) > 3 * r.R[end] + tubes[j].R.max(): continue
        s = arclen(r.P); s = s if e == 0 else s[-1] - s; ln = max(1e-6, min(8 * r.R[end], .8 * s.max())); w = np.clip(1 - s / ln, 0, 1); r.P = r.P + (w * w * (3 - 2 * w))[:, None] * d
    # 沒接到任何血管的末端：漸細成圓尖，不留平口
for r in tubes:
    s = arclen(r.P); L = s[-1]; tn = min(.4 * L, 14 * r.R.mean())
    for e in (0, 1):
        if r.att[e] is None: w = np.clip((s if e == 0 else L - s) / tn, 0, 1); r.R = r.R * (.35 + .65 * w * w * (3 - 2 * w))
# 背景血管離鏡頭遠：每條掃成一根平滑管（環距依彎曲程度自動調整），根部在碰到母管壁時張成喇叭口，看起來是長出來的
SIDES = int(os.environ.get('SIDES', 8)); TOL = float(os.environ.get('TOL', .1)); vs, ts, nv = [], [], 0; print('tubes', len(tubes), 'joined', n, 'of', 2 * len(tubes))
trees = {}
for i, t in enumerate(tubes):
    if t.group == 'ghost': continue
    P, R, _ = resample(t.P, t.R, max(2.5e-4, .35 * t.R.mean())); s = arclen(P); r0 = R.copy()
    for e in (0, 1):
        if t.att[e] is None: continue
        o = tubes[t.att[e][0]]; d, k = cKDTree(o.P).query(P); out = d - .97 * o.R[k]; x = np.where(out > 0, out, 0); near = (s if e == 0 else s[-1] - s) < 6 * o.R[k] + 6 * r0
        R = np.where(near, np.minimum(R * (1 + .95 * np.exp(-x / (.55 * r0))), np.maximum(.93 * o.R[k], r0)), R)
    # 挑環：位置、半徑、方向任一偏差超過容許才放一圈（RDP）
    X = np.c_[P, R]; keep = {0, len(P) - 1}; st = [(0, len(P) - 1)]
    while st:
        a, b = st.pop()
        if b - a < 2: continue
        w = ((s[a:b + 1] - s[a]) / (s[b] - s[a]))[:, None]; dv = np.linalg.norm(X[a:b + 1] - (X[a] * (1 - w) + X[b] * w), axis=1) / r0[a:b + 1]; q = int(dv.argmax())
        if dv[q] > TOL: keep.add(a + q); st += [(a, a + q), (a + q, b)]
    K = np.array(sorted(keep)); Tn = np.gradient(P, axis=0); Tn /= np.linalg.norm(Tn, axis=1)[:, None] + 1e-12; dR = np.gradient(R, s + np.arange(len(s)) * 1e-12); nr = np.array([0, 1., 0]) if abs(Tn[0, 1]) < .9 else np.array([1., 0, 0]); rings = []
    kk = set(K.tolist())
    for q in range(len(P)):
        nr = nr - (nr @ Tn[q]) * Tn[q]; nr /= np.linalg.norm(nr)
        if q in kk:
            bn = np.cross(Tn[q], nr); an = np.arange(SIDES) / SIDES * 2 * np.pi; D = np.cos(an)[:, None] * nr + np.sin(an)[:, None] * bn; N = D - np.clip(dR[q], -1.5, 1.5) * Tn[q]; N /= np.linalg.norm(N, axis=1)[:, None]; rings.append((P[q] + D * R[q], N, r0[q], q))
    first, last = rings[0], rings[-1]; caps = []
    g = G.index(t.group); base = nv
    for X3, N, r, q in rings:
        v = np.zeros(SIDES, dtype=[('f', '<f4', 10), ('g', '<i4', 2)]); v['f'][:, :3] = X3; v['f'][:, 3:6] = N; v['f'][:, 6] = r; v['f'][:, 7] = t.O[0]; v['f'][:, 8] = t.wall; v['g'] = g; vs.append(v); nv += SIDES
    for r in range(len(rings) - 1):
        A = base + r * SIDES + np.arange(SIDES); B = base + r * SIDES + (np.arange(SIDES) + 1) % SIDES; ts.append(np.r_[np.c_[A, B, A + SIDES], np.c_[B, B + SIDES, A + SIDES]])
    for (X3, N, r, q), sg, bs in ((first, -1, base), (last, 1, base + (len(rings) - 1) * SIDES)):   # 圓頭
        v = np.zeros(1, dtype=vs[0].dtype); v['f'][:, :3] = P[q] + sg * Tn[q] * R[q] * .8; v['f'][:, 3:6] = sg * Tn[q]; v['f'][:, 6] = r; v['f'][:, 7] = t.O[0]; v['f'][:, 8] = t.wall; v['g'] = g; vs.append(v); A = bs + np.arange(SIDES); B = bs + (np.arange(SIDES) + 1) % SIDES; ts.append(np.c_[A, np.full(SIDES, nv), B] if sg > 0 else np.c_[B, np.full(SIDES, nv), A]); nv += 1
    # 三角形朝外：(N,B,T) 右手系
V = np.concatenate(vs); T = np.concatenate(ts)
open(f'{W}/body.skin', 'wb').write(struct.pack('<2i', len(V), len(T)) + V.tobytes() + T.astype('<i4').tobytes()); json.dump({'groups': G, 'nodes': G}, open(f'{W}/body.meta.json', 'w')); print('verts', len(V), 'tris', len(T))
