#!/usr/bin/env python3
"""bake_skin.py — 把每個場景的血管融成「一張連續曲面」（分叉處像真的血管壁長出來，沒有套管、沒有平口）。
用法：python3 bake_skin.py <工作資料夾> [場景…]
  工作資料夾要有 cfg.json（export_scene_cfg.mjs）、<glb>.json（../dump_glb_world.mjs）、skin（gcc 編譯 skin.c）、modules（meshoptimizer）。
輸出：<場景>_centerlines_v2.json（平滑後的中心線，血球照著流）、<場景>.skin（給 pack_skin.mjs 壓縮）。"""
import json, sys, os, subprocess, struct, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from net import *
W = sys.argv[1]; CFG = json.load(open(f'{W}/cfg.json')); A3 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/biology/anatomy3d')
SOFT = {'small_intestine': ('genArt', 'genCap', 'genVen', 'genLiver'), 'circuit': ('gutMicro', 'brainMicro', 'kidneyMicro', 'liverMicro')}
WARP = {'brain': ('F', .00042, .0042), 'liver': ('lb', .00085, .0075)}
WALL = {'A': 1.0, 'V': .5, 'C': .15}
def o2curve(v, u):
    sm = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
    if v == 'rich': return np.ones_like(u)
    if v == 'poor': return np.zeros_like(u)
    if v == 'poor>rich': return sm(u * 1.1)
    if isinstance(v, (int, float)): return np.full_like(u, v)
    if isinstance(v, list): return v[0] + (v[1] - v[0]) * sm(u * 1.1)
    return 1 - sm(u * 1.1)
LINKFADE = {'liver': [('lobVein', 'hepVeins', 'lb_central', .003, .010)]}   # (主角群組, 大血管群組, 主角中心線, 開始變暗, 全暗) 單位 m
def main(sc):
    C = CFG[sc]; CL = json.load(open(f"{A3}/{C['centerlines']}")); parts = {p['id']: p for p in json.load(open(f"{A3}/{C['parts']}"))}; mesh = json.load(open(f"{W}/{C['glb']}.json"))
    gname = {i: g for g, l in C['groups'].items() for i in l}; tubes = []; segs = CL['segments']
    for id, s in segs.items():
        fam = FAM.get(s['kind']); T = C['tubes'].get(id)
        if fam is None or not (T or id in C['flow']): continue
        P, R = np.array(s['points'], float), np.array(s['radius'], float); L = arclen(P)[-1]; P, R, _ = resample(P, R, max(6e-5, min(.4 * R.min(), .25 * R.mean(), L / 8)) if R.max() < .004 else .0012)
        u = np.linspace(0, 1, len(P)); ox = np.full(len(P), float(T['ox'])) if T and T['ox'] is not None else o2curve(s.get('o2'), u); tubes.append(Tube(id, P, R, ox, fam, T['group'] if T else None, WALL[fam], False))
    trim_stubs(tubes); cut_hairpins(tubes)
    for t in tubes:   # 純示意的小血管（原本是折線）：揉成自然的弧度
        if t.group in SOFT.get(sc, ()): t.soft = 1
    # 放大的微血管床原本排得像梯子：用一個平滑的扭曲場揉一下（同一點永遠移到同一處，接點不會斷），看起來像真的微血管網
    if sc in WARP:
        pre, amp, lam = WARP[sc]; B = cKDTree(np.concatenate([t.P for t in tubes if t.id.startswith(pre) and t.fam == 'C'])); rnd = np.random.default_rng(7); K = rnd.normal(size=(9, 3)); K = K / np.linalg.norm(K, axis=1)[:, None] * (2 * np.pi / lam) * rnd.uniform(.7, 1.25, 9)[:, None]; ph = rnd.uniform(0, 6.283, 9); D = rnd.normal(size=(9, 3)) / 3 * 1.4
        for t in tubes:
            d, _ = B.query(t.P); w = np.clip(1 - d / (lam * .8), 0, 1); w = w * w * (3 - 2 * w); t.P = t.P + amp * w[:, None] * (np.sin(t.P @ K.T + ph) @ D)
    chains, mx = smooth_net([t for t in tubes]); print(sc, 'segs', len(tubes), 'chains', len(chains), 'max move/r %.2f' % mx)
    # 中心線 v2
    V2 = json.loads(json.dumps(CL)); V2['version'] = 'v2'; V2['note'] = str(CL.get('note', '')) + '｜v2：tools/anatomy/vessel_skin 平滑硬折角（老師 2026-12-24）'
    for t in tubes:
        step = max(1e-4, .35 * t.R.mean()) if t.R.mean() < .002 else .0016; P, R, _ = resample(t.P, t.R, step); V2['segments'][t.id].update(points=np.round(P, 6).tolist(), radius=np.round(R, 7).tolist())
    json.dump(V2, open(f"{A3}/{C['centerlines'].replace('_v1', '_v2')}", 'w'), ensure_ascii=False, separators=(',', ':'))
    # 中心線沒標群組的（主動脈、下腔靜脈…原本畫資料集網格）：找出對應的網格 node，借它的群組
    raws = []
    for id, m in mesh.items():
        p = parts.get(id, {}); k = p.get('kind')
        if k not in ('artery', 'vein'): continue
        g = gname.get(id) or ('otherArteries' if k == 'artery' else 'otherVeins')
        if g in C['replaced']: continue
        for P, R in tubes_from_mesh(m['P'], m['I']):
            P, R, _ = resample(P, R, max(3e-4, .5 * R.mean())); pul = 'pulmonary' in id; ox = (0. if k == 'artery' else 1.) if pul else (1. if k == 'artery' else 0.)
            raws.append(Tube(id, P, R, np.full(len(P), ox), 'A' if k == 'artery' else 'V', g, WALL['A' if k == 'artery' else 'V'], True))
    drop = set()
    if any('pulmonary' in r.id for r in raws):   # 資料集的肺動脈幹和左右肺動脈之間有空隙：改用「完整封閉路線」已經接好的中心線
        CC = json.load(open(f"{A3}/circuit_centerlines_v1.json"))['segments']; raws = [r for r in raws if 'pulmonary' not in r.id]
        for id, sg in CC.items():
            if CFG['circuit']['tubes'].get(id, {}).get('group') not in ('pulmArt', 'pulmVein'): continue
            pa = CFG['circuit']['tubes'][id]['group'] == 'pulmArt'; g = 'pulmArt' if pa else 'pulmVein'; g = g if g in C['groups'] else ('otherArteries' if pa else 'otherVeins'); P, R, _ = resample(np.array(sg['points'], float), np.array(sg['radius'], float), .001)
            raws.append(Tube('pulm.' + id, P, R, np.full(len(P), 0. if pa else 1.), 'A' if pa else 'V', g, 1. if pa else .5, True))
    for t in [t for t in tubes if t.group is None]:
        K = cKDTree(t.P); votes = {}
        for q, r in enumerate(raws):
            if r.fam != t.fam: continue
            d, i = K.query(r.P); f = float((d < 1.0 * np.maximum(t.R[i], r.R)).mean())
            if f > .7: drop.add(q); votes[r.group] = votes.get(r.group, 0) + len(r.P) * r.R.mean()
        for p, gs in (('aorta', ('aorta',)), ('ivc', ('ivc', 'cava')), ('smv', ('portal',))):   # 沒對到網格的延伸段：跟同名的主幹同一組
            if t.id.startswith(p): votes = {**{g: 1e9 for g in gs if g in C['groups']}, **votes}
        t.group = max(votes, key=votes.get) if votes else ('otherArteries' if t.fam == 'A' else 'otherVeins')
        print('   flow-only', t.id, '->', t.group, 'covers', votes)
    # 已經被中心線畫過的 raw 也去掉
    KP = np.concatenate([t.P for t in tubes]); KR = np.concatenate([t.R for t in tubes]); KF = np.concatenate([np.full(len(t.P), 'AVC'.index(t.fam)) for t in tubes]); K = cKDTree(KP)
    for q, r in enumerate(raws):
        if q in drop: continue
        d, i = K.query(r.P); same = KF[i] == 'AVC'.index(r.fam)
        if float(((d < .9 * np.maximum(KR[i], r.R)) & same).mean()) > .75: drop.add(q)
    raws = [r for q, r in enumerate(raws) if q not in drop]; print('   raw tubes kept', len(raws), 'dropped', len(drop))
    flowG = {t.group for t in tubes}
    for r in raws: r.soft = 2 if r.group in flowG and r.R.max() > .003 else 0   # 主幹的其餘部分（例：腹主動脈下段）和路線一起融，不留斷口
    allT = tubes + raws; n = snap_raw(allT, None, None, None); main2 = [r for r in raws if r.soft == 2]; [setattr(r, 'soft', 0) for r in raws]; smooth_net(raws, 1.6); [setattr(r, 'soft', 2) for r in main2]; print('   raw ends joined', n, 'of', 2 * len(raws))
    # 平滑後，附著端再拉回母管
    for r in raws:
        for e in (0, 1):
            if r.att[e] is None: continue
            j, k = r.att[e]; B = allT[j].P[min(k, len(allT[j].P) - 1)]; end = 0 if e == 0 else -1; d = B - r.P[end]
            if np.linalg.norm(d) > 3 * r.R[end] + allT[j].R.max(): continue
            s = arclen(r.P); s = s if e == 0 else s[-1] - s; ln = max(1e-6, min(8 * r.R[end], .8 * s.max())); w = np.clip(1 - s / ln, 0, 1); r.P = r.P + (w * w * (3 - 2 * w))[:, None] * d
    # 生成管的 tubeRange：被截掉的那段若埋在別條管裡就留著（融進去），否則照截
    for t in tubes:
        tr = segs[t.id].get('tubeRange')
        if not tr: continue
        s = arclen(t.P); u = s / s[-1]
        for side, cutu in ((0, tr[0]), (1, tr[1])):
            m = u < cutu if side == 0 else u > cutu
            if not m.any(): continue
            X = t.P[m]; hit = np.zeros(len(X), bool)
            for o in allT:
                if o is t or not ok_fam(o.fam, t.fam) or o.group is None: continue
                d, i = cKDTree(o.P).query(X); hit |= d < o.R[i]
            if not hit[0 if side == 0 else -1]: k = ~m; t.P, t.R, t.O = t.P[k], t.R[k], t.O[k]; u = u[k]
    # 主動脈等 fadeEnd／截斷處不動；游離端收成圓頭
    groups = sorted({t.group for t in allT}); gi = {g: i for i, g in enumerate(groups)}; pairs = connect(allT); pc = []
    for i, t in enumerate(allT):
        P, R, (O,) = resample(t.P, t.R, max(4e-5, min(.34 * t.R.mean(), arclen(t.P)[-1] / 3)), (t.O,)); a = np.c_[P[:-1], R[:-1], P[1:], R[1:], O[:-1], O[1:]].astype('<f4'); pc.append((a, i))
    # 動脈＋微血管一次、靜脈一次（微血管當看不見的母管）：不相干的動脈靜脈交錯時，才不會互相挖掉一塊
    VV, TT, nv = [], [], 0; gh = len(groups)
    GH = lambda t, k: (k == 0 and False) or (k == 1 and (not t.raw or t.soft == 2)) or (k == 2 and t.fam == 'C') or (k == 3 and (not t.raw or t.soft == 2))   # 路線上的血管各自完整；資料集的旁支另外融（主幹當看不見的母管）
    for ps, fams in ((0, 'AC'), (1, 'A'), (2, 'VC'), (3, 'V')):
        ids = [i for i, t in enumerate(allT) if t.fam in fams and not (ps in (0, 2) and t.raw and t.soft != 2)]; mp = {i: k for k, i in enumerate(ids)}; pp = [(mp[a], mp[b]) for a, b in pairs if a in mp and b in mp]
        if not any(not GH(allT[i], ps) for i in ids): continue
        with open(f'{W}/{sc}.net', 'wb') as f:
            f.write(struct.pack('<3i', sum(len(pc[i][0]) for i in ids), len(ids), len(pp)))
            for i in ids: a = pc[i][0]; rec = np.zeros(len(a), dtype=[('v', '<f4', 10), ('t', '<i4')]); rec['v'] = a; rec['t'] = mp[i]; f.write(rec.tobytes())
            for i in ids: f.write(struct.pack('<if', gh if GH(allT[i], ps) else gi[allT[i].group], allT[i].wall))
            for a, b in pp: f.write(struct.pack('<2i', a, b))
        subprocess.run([f'{W}/skin', f'{W}/{sc}.net', f'{W}/{sc}.part', os.environ.get('COARSE', '.62'), os.environ.get('KF', '1.9')], check=True)
        b = open(f'{W}/{sc}.part', 'rb').read(); n, m = struct.unpack('<2i', b[:8]); V = np.frombuffer(b[8:8 + n * 48], dtype=[('f', '<f4', 10), ('g', '<i4', 2)]).copy(); T = np.frombuffer(b[8 + n * 48:], '<i4').reshape(-1, 3)
        T = T[(V['g'][T, 0] != gh).any(1)]; a, c = V['g'][:, 0].copy(), V['g'][:, 1].copy(); g0 = np.where(a == gh, c, a); g1 = np.where(c == gh, g0, c); V['f'][:, 9] = np.where((a == gh) | (c == gh), 0, V['f'][:, 9])
        # 交界三角形裡「整顆都屬於母管」的頂點：跟著同一個三角形的鄰居上色（以前誤標成第 0 組＝主動脈，主動脈一亮，靜脈邊緣就冒出碎片）
        tg = g0[T]; best = np.where(tg != gh, tg, -1).max(1)
        for k in range(3): m = tg[:, k] == gh; g0[T[m, k]] = best[m]
        g0[g0 == gh] = 0; g1 = np.where(g1 == gh, g0, g1);
        V['g'][:, 0] = g0; V['g'][:, 1] = g1
        VV.append(V); TT.append(T + nv); nv += n
    V = np.concatenate(VV); T = np.concatenate(TT); fade = np.ones(len(V), '<f4')   # 大血管接進心臟、或場景截斷的那一端：淡出，不要一個圓頭
    ch = np.concatenate([np.array(s['points']) for s in segs.values() if s['kind'] == 'chamber'] or [np.zeros((1, 3)) + 9]); CH = cKDTree(ch)
    BODY = cKDTree(np.array(json.load(open(f'{W}/body_vessels_v1.json'))['body.veins.trunk']['P'] + sum((json.load(open(f'{W}/body_vessels_v1.json'))[k]['P'] for k in ('body.arteries.trunk', 'body.arteries.head', 'body.arteries.leg', 'body.veins.head', 'body.veins.leg', 'body.arteries.arm', 'body.veins.arm')), [])).reshape(-1, 3))
    for t in allT:
        for e in (0, -1):
            A = t.P[e]; r = t.R[e]
            if r < .0035 or (t.raw and CH.query(A)[0] > .03 and BODY.query(A)[0] < 2.5 * r): continue   # 接到四肢、頭頸底圖的端點不淡出
            if any(o is not t and o.fam == t.fam and (np.linalg.norm(o.P - A, axis=1) < .9 * o.R).any() for o in allT): continue
            s_ = arclen(t.P); q = np.array([np.interp(2 * r if e == 0 else s_[-1] - 2 * r, s_, t.P[:, k]) for k in range(3)]); ax = q - A; ax /= np.linalg.norm(ax); X = V['f'][:, :3] - A; x = X @ ax; rr = np.linalg.norm(X - x[:, None] * ax, axis=1); w = np.clip((x + .85 * r) / (1.9 * r), 0, 1); hit = (rr < 1.35 * r) & (x < 1.1 * r) & (x > -1.6 * r) & (np.abs(V['f'][:, 6] - r) < .5 * r); fade[hit] = np.minimum(fade[hit], (w * w * (3 - 2 * w))[hit]); print('   fade', t.id, e, 'r %.1f' % (r * 1000), int(hit.sum()))
    # 放大主角接進大血管的地方：亮度沿著大血管慢慢退掉，不要在接口一小圈裡突然變暗（看起來會像撕開）
    for child, par, seg, d0, d1 in LINKFADE.get(sc, ()):
        E = next(t for t in tubes if t.id == seg).P; far = E[-1] if np.linalg.norm(E[-1] - E[0]) and next(t for t in tubes if t.id == seg).R[-1] >= next(t for t in tubes if t.id == seg).R[0] else E[0]
        c, q = gi[child], gi[par]; a, b, w = V['g'][:, 0], V['g'][:, 1], V['f'][:, 9]; x = np.clip((np.linalg.norm(V['f'][:, :3] - far, axis=1) - d0) / (d1 - d0), 0, 1); x = x * x * (3 - 2 * x)
        m = (x < 1) & (((a == q) & ((b == q) | (b == c) | (w < .05))) | ((a == c) & (b == q))); pf = np.where(a == q, 1 - np.where(b == c, w, 0), np.where(b == q, w, 0)); V['g'][m, 0] = c; V['g'][m, 1] = q; V['f'][m, 9] = np.minimum(pf, x)[m]; print('   linkfade', seg, int(m.sum()))
    fade.tofile(f'{W}/{sc}.fade'); open(f'{W}/{sc}.skin', 'wb').write(struct.pack('<2i', len(V), len(T)) + V.tobytes() + T.astype('<i4').tobytes())
    json.dump({'groups': groups, 'seg': {t.id: t.group for t in tubes}, 'nodes': sorted({r.id for r in raws} | {i for i, m in mesh.items() if parts.get(i, {}).get('kind') in ('artery', 'vein')})}, open(f'{W}/{sc}.meta.json', 'w'))
for sc in sys.argv[2:] or CFG: main(sc)
