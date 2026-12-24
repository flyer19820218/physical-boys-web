"""net.py — 血管中心線網路：從網格還原中心線、平滑硬折角、找出真正相接的管。給 bake_skin.py 用。單位公尺。"""
import json, numpy as np
from scipy.sparse import coo_matrix, csr_matrix, diags
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
FAM = {'artery': 'A', 'arteriole': 'A', 'vein': 'V', 'venule': 'V', 'capillary': 'C', 'sinusoid': 'C'}

def arclen(P): return np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
def resample(P, R, step, extra=()):
    s = arclen(P); L = s[-1]; n = max(2, int(np.ceil(L / step)) + 1); t = np.linspace(0, L, n)
    keep = np.r_[True, np.diff(s) > 1e-9]; s, P, R = s[keep], P[keep], R[keep]
    if len(s) < 2: return P[[0, 0]], R[[0, 0]], [e[[0, 0]] for e in extra]
    return np.c_[[np.interp(t, s, P[:, k]) for k in range(3)]].T, np.interp(t, s, R), [np.interp(t, s, e[keep]) for e in extra]

def tubes_from_mesh(V, I):
    """開口管（兩端各一圈邊界）→ 中心線＋半徑：在表面解 Laplace（一端 0、另一端 1），每條等值線的中心就是中心線。"""
    P = np.asarray(V, float).reshape(-1, 3); I = np.asarray(I).reshape(-1, 3)
    _, first, inv = np.unique(np.round(P / 2e-5).astype(np.int64), axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    T = inv[I]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; Q = P[first]
    if not len(T): return []
    e = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; c, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(Q),) * 2), directed=False)
    es = np.sort(e, 1); U, cnt = np.unique(es, axis=0, return_counts=True); out = []
    order = np.argsort(lab[U[:, 0]]); U, cnt = U[order], cnt[order]; ul = lab[U[:, 0]]
    for k in range(c):
        a, b = np.searchsorted(ul, [k, k + 1]); E, C = U[a:b], cnt[a:b]
        if len(E) < 6: continue
        ids = np.unique(E); m = {v: i for i, v in enumerate(ids)}; EE = np.vectorize(m.get)(E); X = Q[ids]; n = len(ids); B = EE[C == 1]
        ends = None
        if len(B) >= 6:
            nb, lb = connected_components(coo_matrix((np.ones(len(B)), (B[:, 0], B[:, 1])), shape=(n, n)), directed=False)
            bv = np.unique(B); loops = [bv[lb[bv] == q] for q in np.unique(lb[bv])]; loops = sorted([q for q in loops if len(q) >= 3], key=len, reverse=True)
            if len(loops) >= 2:
                cen = [X[q].mean(0) for q in loops]; bi = max(((i, j) for i in range(len(loops)) for j in range(i)), key=lambda t: np.linalg.norm(cen[t[0]] - cen[t[1]])); ends = loops[bi[1]], loops[bi[0]]
        if ends is None:   # 一端封閉：用主軸兩端
            w = np.linalg.svd(X - X.mean(0), full_matrices=False)[2][0]; q = (X - X.mean(0)) @ w; ends = np.where(q <= np.quantile(q, .06))[0], np.where(q >= np.quantile(q, .94))[0]
        w = 1 / (np.linalg.norm(X[EE[:, 0]] - X[EE[:, 1]], axis=1) + 1e-6)
        W = coo_matrix((np.r_[w, w], (np.r_[EE[:, 0], EE[:, 1]], np.r_[EE[:, 1], EE[:, 0]])), shape=(n, n)).tocsr(); L = diags(np.asarray(W.sum(1)).ravel()) - W
        fix = np.zeros(n, bool); u = np.zeros(n); fix[ends[0]] = fix[ends[1]] = True; u[ends[1]] = 1; fr = ~fix
        if fr.any():
            u[fr] = spsolve((L[fr][:, fr] + 1e-12 * diags(np.ones(fr.sum()))).tocsc(), -(L[fr][:, fix] @ u[fix]))
        pts, rad = [X[ends[0]].mean(0)], [np.linalg.norm(X[ends[0]] - X[ends[0]].mean(0), axis=1).mean()]
        lv = np.unique(np.round(np.quantile(u, np.linspace(0, 1, max(4, n // 8))), 5)); lv = np.unique(np.r_[lv, np.linspace(0, 1, 5)]); lv = .5 * (lv[1:] + lv[:-1])
        ua, ub = u[EE[:, 0]], u[EE[:, 1]]
        for t in lv:
            s = (ua - t) * (ub - t) < 0
            if s.sum() < 5: continue
            f = ((t - ua[s]) / (ub[s] - ua[s]))[:, None]; Z = X[EE[s, 0]] * (1 - f) + X[EE[s, 1]] * f; cc = .5 * (Z.max(0) + Z.min(0)) * .3 + Z.mean(0) * .7
            sv = np.linalg.svd(Z - cc, compute_uv=False); pts.append(cc); rad.append(np.sqrt(2 * sv[1] ** 2 / len(Z)) if len(Z) > 2 else 0)   # 斜切的橢圓取短軸
        pts.append(X[ends[1]].mean(0)); rad.append(np.linalg.norm(X[ends[1]] - X[ends[1]].mean(0), axis=1).mean())
        pts, rad = np.array(pts), np.maximum(np.array(rad), 1e-4); s = arclen(pts); keep = np.r_[True, np.diff(s) > 1e-7]
        if keep.sum() < 2 or s[-1] < 5e-4: continue
        out.append((pts[keep], rad[keep]))
    return out

class Tube:
    __slots__ = ('id', 'P', 'R', 'O', 'fam', 'group', 'wall', 'raw', 'soft', 'att')
    def __init__(s, id, P, R, O, fam, group, wall, raw):
        s.id, s.P, s.R, s.O, s.fam, s.group, s.wall, s.raw, s.att = id, np.asarray(P, float), np.asarray(R, float), np.asarray(O, float), fam, group, wall, raw, [None, None]; s.soft = 0

def ok_fam(a, b): return a == b or a == 'C' or b == 'C'

def gsmooth(P, s, sig, clampn=True):
    """沿弧長的變寬高斯平滑（2G−G²：去掉硬折角，但不縮短彎道），兩端固定（點對稱延伸）。"""
    n = len(P)
    def G(X):
        Y = X.copy(); m = sig.max() * 3; Lx = 2 * X[0] - X[1:][::-1]; Rx = 2 * X[-1] - X[:-1][::-1]; Z = np.r_[Lx, X, Rx]; S = np.r_[2 * s[0] - s[1:][::-1], s, 2 * s[-1] - s[:-1][::-1]]
        dS = np.gradient(S)
        for i in range(n):
            a, b = np.searchsorted(S, [s[i] - 3 * sig[i], s[i] + 3 * sig[i]]); w = np.exp(-.5 * ((S[a:b] - s[i]) / sig[i]) ** 2) * dS[a:b]; Y[i] = (w[:, None] * Z[a:b]).sum(0) / w.sum()
        return Y
    g1 = G(P); g2 = G(g1); return 1.35 * g1 - .35 * g2

def trim_stubs(tubes):
    """大血管的端點只多出一小截、旁邊就有另一條血管的端點接進來（像三通多出一個凸頭）→ 截掉凸頭，兩條首尾相接成一條順的彎。"""
    n = 0
    for i, t in enumerate(tubes):
        if t.fam != 'V' or t.R.max() < .0009: continue
        for e in (0, 1):
            s = arclen(t.P); L = s[-1]; ss = s if e == 0 else L - s; r = t.R[0 if e == 0 else -1]; A = t.P[0 if e == 0 else -1]
            if any(np.linalg.norm(o.P[q] - A) < 1.0 * max(r, o.R[q]) and o.fam == t.fam for j, o in enumerate(tubes) if j != i for q in (0, -1)): continue   # 端點有接東西
            if any((np.linalg.norm(o.P - A, axis=1) < .9 * o.R).any() for j, o in enumerate(tubes) if j != i and o.fam == t.fam): continue
            best = None
            for j, o in enumerate(tubes):
                if j == i or o.fam != t.fam: continue
                q = 0 if e == 1 else -1   # 流向要接得上
                if o.R[q] < .5 * r: continue
                d = np.linalg.norm(t.P - o.P[q], axis=1); k = int(d.argmin())
                if d[k] < 1.1 * t.R[k] and 1e-5 < ss[k] < min(9 * r, .45 * L) and (best is None or ss[k] > ss[best[0]]): best = (k, j, q)
            if best:
                k, j, q = best; n += 1; print('   stub', t.id, 'end', e, 'cut %.1f mm' % (ss[k] * 1000), '<-', tubes[j].id)
                B = tubes[j].P[q].copy()
                if e == 0: t.P, t.R, t.O = np.r_[[B], t.P[k + 1:]], t.R[k:], t.O[k:]
                else: t.P, t.R, t.O = np.r_[t.P[:k], [B]], t.R[:k + 1], t.O[:k + 1]
    return n

def cut_hairpins(tubes):
    """大靜脈中心線裡「往上衝一小段又折回來」的小髮夾彎（舊資料補段造成的凸頭）→ 直接抄近路，之後再平滑。"""
    for t in tubes:
        if t.fam != 'V' or t.R.max() < .0015: continue
        while True:
            s = arclen(t.P); n = len(s); best = None
            for i in range(1, n - 2):
                if t.R[i] < .0012: continue
                a, b = np.searchsorted(s, [s[i] + 2.5 * t.R[i], s[i] + 13 * t.R[i]])
                if b - a < 1: continue
                c = np.linalg.norm(t.P[a:b] - t.P[i], axis=1); al = s[a:b] - s[i]; k = int((c / al).argmin()); q = c[k] / al[k]
                if q < .42 and (best is None or al[k] - c[k] > best[0]): best = (al[k] - c[k], i, a + k)
            if not best: break
            g, i, j = best; print('   hairpin', t.id, 'saves %.1f mm' % (g * 1000)); t.P = np.r_[t.P[:i + 1], t.P[j:]]; t.R = np.r_[t.R[:i + 1], t.R[j:]]; t.O = np.r_[t.O[:i + 1], t.O[j:]]

def smooth_net(tubes, k_sig=2.0, verbose=False, fixed_ids=()):
    """把端點相接的段串成長鏈，整條鏈一起平滑（跨過接點），半徑也一起平滑；側支的起點跟著母管移動。"""
    if not tubes: return [], 0
    ends = [(i, e) for i, t in enumerate(tubes) for e in (0, 1)]; X = np.array([tubes[i].P[0 if e == 0 else -1] for i, e in ends]); r = np.array([tubes[i].R[0 if e == 0 else -1] for i, e in ends])
    tr = cKDTree(X); parent = list(range(len(ends)))
    def find(a):
        while parent[a] != a: parent[a] = parent[parent[a]]; a = parent[a]
        return a
    for a in range(len(ends)):
        for b in tr.query_ball_point(X[a], max(6e-5, .12 * r[a])):
            if b > a and ends[a][0] != ends[b][0] and ok_fam(tubes[ends[a][0]].fam, tubes[ends[b][0]].fam) and np.linalg.norm(X[a] - X[b]) < max(6e-5, .12 * min(r[a], r[b])): parent[find(a)] = find(b)
    nodes = {}
    for a in range(len(ends)): nodes.setdefault(find(a), []).append(a)
    def tan(a):
        i, e = ends[a]; t = tubes[i]; s = arclen(t.P); d = min(s[-1], 2.5 * r[a] + 1e-5); q = np.array([np.interp(d if e == 0 else s[-1] - d, s, t.P[:, k]) for k in range(3)]); v = q - X[a]; return v / (np.linalg.norm(v) + 1e-12)
    mate = {}
    for n, L in nodes.items():
        c = []
        for x in range(len(L)):
            for y in range(x):
                ta, tb = tubes[ends[L[x]][0]], tubes[ends[L[y]][0]]; rr = min(r[L[x]], r[L[y]]) / max(r[L[x]], r[L[y]]); c.append((float(tan(L[x]) @ tan(L[y])) - .5 * rr, L[x], L[y]))
        for d, a, b in sorted(c):
            if a not in mate and b not in mate and d < .45: mate[a] = b; mate[b] = a
    done = set(); chains = []
    idx = lambda i, e: 2 * i + e
    for i in range(len(tubes)):
        if i in done: continue
        seq = [(i, 0)]; done.add(i); a = idx(i, 1)
        while a in mate and ends[mate[a]][0] not in done: j, e = ends[mate[a]]; seq.append((j, 0 if e == 0 else 1)); done.add(j); a = idx(j, 1 - e)
        a = idx(i, 0)
        while a in mate and ends[mate[a]][0] not in done: j, e = ends[mate[a]]; seq.insert(0, (j, 0 if e == 1 else 1)); done.add(j); a = idx(j, 1 - e)
        chains.append(seq)
    # 側支端點附著：落在別條管的管腔裡 → 記住母管位置，平滑後跟著走
    tree_pts = np.concatenate([t.P for t in tubes]); own = np.concatenate([np.full(len(t.P), i) for i, t in enumerate(tubes)]); loc = np.concatenate([np.arange(len(t.P)) for t in tubes]); rad = np.concatenate([t.R for t in tubes]); KT = cKDTree(tree_pts)
    old = [t.P.copy() for t in tubes]; mx = 0
    for seq in chains:
        Ps, Rs, cut = [], [], []
        for q, (i, rev) in enumerate(seq):
            t = tubes[i]; P, R = (t.P[::-1], t.R[::-1]) if rev else (t.P, t.R); cut.append(len(P)); Ps.append(P if q == 0 else np.r_[[.5 * (P[0] + Ps[-1][-1])], P[1:]]); Rs.append(R)
        lens = np.cumsum([0] + cut); P = np.concatenate(Ps); R = np.concatenate(Rs); s = arclen(P); L = s[-1]; soft = np.concatenate([np.full(c, tubes[i].soft, float) for c, (i, _) in zip(cut, seq)])
        s = s + np.arange(len(s)) * 1e-9
        if len(P) < 5: continue
        sig = np.minimum(k_sig * R * (1 + 4 * soft), .16 * L) + 1e-7
        Rn = np.exp(gsmooth(np.log(R)[:, None], s, np.minimum(2.6 * R, .16 * L) + 1e-7)[:, 0]); Pn = gsmooth(P, s, sig); d = Pn - P; dl = np.linalg.norm(d, axis=1); lim = R * (1.6 + 12 * soft) + 1e-12; Pn = P + d * np.minimum(1, lim / (dl + 1e-12))[:, None]
        mx = max(mx, float((dl / R).max()))
        for q, (i, rev) in enumerate(seq):
            a, b = lens[q], lens[q + 1]; A, B = Pn[a:b].copy(), Rn[a:b].copy()
            if q: A[0] = Pn[a - 1]; B[0] = Rn[a - 1]
            tubes[i].P, tubes[i].R = (A[::-1], B[::-1]) if rev else (A, B)
    disp = np.concatenate([t.P for t in tubes]) - tree_pts
    # 節點上沒有配對的端點＋側支：平滑位移接回（影響 6 倍半徑長度內）
    for a, (i, e) in enumerate(ends):
        if a in mate: continue
        t = tubes[i]; end = 0 if e == 0 else -1; best = None
        nb = [b for b in nodes[find(a)] if b != a]; paired = [b for b in nb if b in mate]
        if paired: j, f = ends[paired[0]]; tgt = tubes[j].P[0 if f == 0 else -1]
        elif nb: continue
        else:
            c = [q for q in KT.query_ball_point(X[a], .02) if own[q] != i and ok_fam(tubes[own[q]].fam, t.fam) and np.linalg.norm(tree_pts[q] - X[a]) < 1.05 * rad[q]]
            if not c: continue
            q = min(c, key=lambda q: np.linalg.norm(tree_pts[q] - X[a]) / rad[q]); tgt = X[a] + disp[q]
        d = tgt - t.P[end]; s = arclen(t.P); s = s if e == 0 else s[-1] - s; ln = max(1e-6, min(8 * t.R[end], .8 * s.max())); w = np.clip(1 - s / ln, 0, 1); w = w * w * (3 - 2 * w); t.P = t.P + w[:, None] * d
    return chains, mx

def snap_raw(tubes, KTpts, own, loc, reach=2.2):
    """網格還原的管：兩端本來離母管有空隙（平口）→ 延長插進母管中心，並在根部加喇叭口。回傳接上的端點數。"""
    pts = np.concatenate([t.P for t in tubes]); ow = np.concatenate([np.full(len(t.P), i) for i, t in enumerate(tubes)]); lo = np.concatenate([np.arange(len(t.P)) for t in tubes]); rad = np.concatenate([t.R for t in tubes]); tr = cKDTree(pts); n = 0
    for i, t in enumerate(tubes):
        if not t.raw: continue
        for e in (0, 1):
            A = t.P[0 if e == 0 else -1]; r = t.R[0 if e == 0 else -1]; s = arclen(t.P); q = np.array([np.interp(min(3 * r, s[-1]) if e == 0 else max(0, s[-1] - 3 * r), s, t.P[:, k]) for k in range(3)]); out = A - q; out /= np.linalg.norm(out) + 1e-12
            best, bs = None, 1e9
            for c in tr.query_ball_point(A, .022):
                j = ow[c]
                if j == i or not ok_fam(tubes[j].fam, t.fam) : continue
                d = pts[c] - A; dl = np.linalg.norm(d); gap = dl - rad[c]
                if gap > reach * r + 6e-4 or rad[c] < .45 * r: continue
                if dl > 1.15 * rad[c] and d @ out < -.3 * dl: continue
                sc = max(gap, -.2 * rad[c]) / r + .15 * dl / rad[c] - .25 * min(rad[c] / r, 3)
                if sc < bs: bs, best = sc, c
            if best is None: continue
            n += 1; j = ow[best]; B = pts[best]; rb = rad[best]; t.att[e] = (int(j), int(lo[best]))
            m = 6; w = np.linspace(0, 1, m + 1)[1:]; c1 = A + out * .5 * np.linalg.norm(B - A); X = ((1 - w) ** 2)[:, None] * A + (2 * w * (1 - w))[:, None] * c1 + (w ** 2)[:, None] * B
            if np.linalg.norm(B - A) < .25 * r: continue
            if e == 0: t.P = np.r_[X[::-1], t.P]; t.R = np.r_[np.full(m, r), t.R]; t.O = np.r_[np.full(m, t.O[0]), t.O]
            else: t.P = np.r_[t.P, X]; t.R = np.r_[t.R, np.full(m, r)]; t.O = np.r_[t.O, np.full(m, t.O[-1])]
    return n

def connect(tubes):
    """端點落在別條管的管腔內 → 這一對真的相接（可以長圓角）。"""
    pts = np.concatenate([t.P for t in tubes]); ow = np.concatenate([np.full(len(t.P), i) for i, t in enumerate(tubes)]); rad = np.concatenate([t.R for t in tubes]); tr = cKDTree(pts); S = set()
    for i, t in enumerate(tubes):
        for e in (0, -1):
            A = t.P[e]; r = t.R[e]
            for c in tr.query_ball_point(A, .025):
                j = ow[c]
                if j != i and ok_fam(tubes[j].fam, t.fam) and np.linalg.norm(pts[c] - A) < 1.02 * max(rad[c], .5 * r): S.add((min(i, j), max(i, j)))
    # 同一節點出去的兄弟也算相接
    nb = {}
    for a, b in S: nb.setdefault(a, set()).add(b); nb.setdefault(b, set()).add(a)
    return S
