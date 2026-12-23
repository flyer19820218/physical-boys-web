"""chest_breathing_rig.py：胸腔呼吸的變形計算（給 render_chest_breathing.py 用，也可單獨執行做穿模檢查）。

輸入：extract_chest_parts.mjs 產生的 chest_parts.json／.bin（座標：+X 人體左側、+Y 上、+Z 前；這裡換成 mm）。
b=0 平靜呼氣末（＝資料集原始姿勢），b=1 吸氣末。每個結構怎麼動：
  肋骨      每根都是剛體，繞自己的脊柱端轉：前端上舉（泵柄）＋側面上舉（桶柄）＋前端向外張開（下位肋骨）
  胸骨      剛體；由第 1～6 肋前端的位移做最小平方剛體擬合，所以跟著上舉並向前
  肋軟骨    肋骨端跟肋骨、胸骨端跟胸骨，中間解調和方程（第 8～10 肋軟骨接在上一條），所以不脫節
  橫膈      周邊附著緣跟著下位肋骨／肋軟骨／劍突／腰椎；離附著緣越遠下降越多，穹頂最高處降最多（變平）
  肺        外側面跟著胸壁內徑的變化、下緣跟著橫膈，肺尖與縱膈側幾乎不動；最後做一次穿模修正
幅度是教學放大值（橫膈約 45 mm；平靜呼吸約 15 mm，深吸氣可更大），不是量測資料。
"""
import json, os, sys
import numpy as np
from scipy.interpolate import RBFInterpolator
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree

ORD = 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split()
A_DIAPH = 45.0                                         # 穹頂最高處下降量 mm
UP = [9, 12, 13.5, 14, 14, 14, 14.5, 15, 15, 13, 8, 3]   # 各肋前端上舉 mm（泵柄）
BUCKET = [2, 5.5, 9, 12, 14.5, 16, 16.5, 16.5, 15, 12, 4, 0]    # 桶柄角度（度）
SPREAD = [0, .5, 1.3, 2.5, 4, 5.8, 7.5, 8.6, 9.2, 9.2, 8, 5]  # 前端向外張開（度）
CENTER = np.array([0., 0., 45.])                       # 胸廓極座標中心（x, z）

def smooth(u): u = np.clip(u, 0, 1); return u * u * (3 - 2 * u)

def load(folder):
    parts = json.load(open(os.path.join(folder, 'chest_parts.json'))); raw = open(os.path.join(folder, 'chest_parts.bin'), 'rb').read(); G = {}
    for p in parts:
        v = np.frombuffer(raw, '<f4', p['nv'] * 3, p['off']).reshape(-1, 3).astype(float) * 1000
        F = np.frombuffer(raw, '<u4', p['nt'] * 3, p['off'] + p['nv'] * 12).reshape(-1, 3).astype(int)
        c = v - v.mean(0)
        if np.einsum('ij,ij->', c[F[:, 0]], np.cross(c[F[:, 1]], c[F[:, 2]])) < 0: F = F[:, ::-1]   # 資料集的肋骨、肋軟骨面向內，統一轉成朝外
        G[p['id']] = (v, F)
    return G

def rot(axis, a):
    x, y, z = np.asarray(axis, float) / np.linalg.norm(axis); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K

def normals(v, f):
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); o = np.zeros_like(v)
    for k in range(3): np.add.at(o, f[:, k], n)
    return o / np.maximum(np.linalg.norm(o, axis=1, keepdims=True), 1e-9)

def rigid_fit(p, q):
    a, b = p.mean(0), q.mean(0); U, _, Vt = np.linalg.svd((p - a).T @ (q - b)); d = np.sign(np.linalg.det(Vt.T @ U.T))
    R = Vt.T @ np.diag([1, 1, d]) @ U.T; return R, b - R @ a

class Rig:
    def __init__(s, folder):
        s.G = G = load(folder); s.ribs = {}
        for i, o in enumerate(ORD):
            for sd, sg in (('l', 1), ('r', -1)):
                v = G[f'skeletal.{o}_rib_{sd}'][0]
                back = v[v[:, 2] < v[:, 2].min() + 60]; j = back[np.abs(back[:, 0]) < np.abs(back[:, 0]).min() + 8].mean(0)   # 肋骨頭
                far = v[np.linalg.norm(v - j, axis=1) > .0] ; e = far[np.argsort(-far[:, 2] + .15 * far[:, 1])[:14]].mean(0) # 前端
                s.ribs[(i, sd)] = dict(v=v, j=j, e=e, sg=sg)
        s._cartilage(); s._diaphragm(); s._lungs()

    # ── 肋骨與胸骨 ──
    def rib_R(s, i, sd, b):
        r = s.ribs[(i, sd)]; arm = r['e'] - r['j']; horiz = max(np.hypot(arm[1], arm[2]), 45)
        pump = rot([1, 0, 0], -UP[i] * b / horiz * 1.0 * (horiz / max(arm[2], 45)))
        bucket = rot(arm, r['sg'] * np.radians(BUCKET[i]) * b)
        spread = rot([0, 1, 0], r['sg'] * np.radians(SPREAD[i]) * b)
        return pump @ spread @ bucket
    def bones(s, b):
        out = {}; P, Q = [], []
        for (i, sd), r in s.ribs.items():
            R = s.rib_R(i, sd, b); out[f'skeletal.{ORD[i]}_rib_{sd}'] = (r['v'] - r['j']) @ R.T + r['j']
            if i < 6: P.append(r['e']); Q.append(R @ (r['e'] - r['j']) + r['j'])
        R, t = rigid_fit(np.array(P), np.array(Q))
        for k in s.STERN: out[k] = s.G[k][0] @ R.T + t
        return out
    STERN = ('skeletal.manubrium_of_sternum', 'skeletal.body_of_sternum', 'skeletal.xiphoid_process')

    # ── 肋軟骨：調和內插 ──
    def _cartilage(s):
        s.cart = []; ids = [f'skeletal.costal_cartilage_of_{o}_rib_{sd}' for sd in 'lr' for o in ORD[:10]]
        off = 0; V = []; E = []; own = []
        for k in ids:
            v, f = s.G[k]; s.cart.append((k, off, len(v))); V.append(v); E += [f[:, [0, 1]] + off, f[:, [1, 2]] + off, f[:, [2, 0]] + off]; own += [len(s.cart) - 1] * len(v); off += len(v)
        V = np.vstack(V); own = np.array(own); t = cKDTree(V)
        pr = t.query_pairs(3.5, output_type='ndarray'); pr = pr[own[pr[:, 0]] != own[pr[:, 1]]]
        E = np.vstack(E + [pr]); w = 1 / np.maximum(np.linalg.norm(V[E[:, 0]] - V[E[:, 1]], axis=1), .5)
        W = coo_matrix((np.r_[w, w], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (off, off)).tocsr(); L = diags(np.asarray(W.sum(1)).ravel()) - W
        s.cbc = np.full(off, -1); s.cref = []; stv = [(k, s.G[k][0]) for k in s.STERN]
        for c, (k, o, n) in enumerate(s.cart):
            rk = k.replace('costal_cartilage_of_', ''); refs = [(rk, s.G[rk][0])] + stv
            for kk, vv in refs:
                d, j = cKDTree(vv).query(V[o:o + n]); lim = max(3.0, np.sort(d)[min(12, n - 1)] + .5) if kk == rk else 3.0
                for a in np.where(d < lim)[0]:
                    if s.cbc[o + a] < 0: s.cbc[o + a] = len(s.cref); s.cref.append((kk, j[a]))
        s.cfree = np.where(s.cbc < 0)[0]; s.cfix = np.where(s.cbc >= 0)[0]
        s.cLU = splu(L[s.cfree][:, s.cfree].tocsc()); s.cLB = L[s.cfree][:, s.cfix]
    def cartilages(s, B):
        n = sum(c[2] for c in s.cart); d = np.zeros((n, 3))
        for a in s.cfix: k, j = s.cref[s.cbc[a]]; d[a] = B[k][j] - s.G[k][0][j]
        d[s.cfree] = s.cLU.solve(-(s.cLB @ d[s.cfix])); return {k: s.G[k][0] + d[o:o + m] for k, o, m in s.cart}

    # ── 橫膈 ──
    def _diaphragm(s):
        v, f = s.G['muscular.diaphragm']; fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-9
        # 附著緣＝封閉薄殼的銳邊（相鄰面夾角 > 約 73 度）；中央高處的食道、腔靜脈裂孔邊不算
        e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); own = np.tile(np.arange(len(f)), 3); o = np.lexsort((e[:, 1], e[:, 0])); e, own = e[o], own[o]
        same = np.where((e[1:] == e[:-1]).all(1))[0]; sharp = same[(fn[own[same]] * fn[own[same + 1]]).sum(1) < .3]
        rim = np.unique(e[sharp]); rim = rim[~((v[rim, 1] > 1155) & (v[rim, 2] < 110))]; s.rim = rim
        s.ddist = cKDTree(v[rim]).query(v)[0]
        sternal = smooth((v[:, 2] - 95) / 30) * smooth((62 - np.abs(v[:, 0])) / 30)          # 劍突後方的胸骨部很短，離開附著點就跟著下降
        s.ds = smooth((s.ddist - 5) / (76 - 12 * sternal))
        # 後面貼著第 11、12 肋的部分跟著這兩條肋骨走，離得越遠才漸漸改成「往下降」
        s.lown = [f'skeletal.{o}_rib_{sd}' for o in ORD[10:] for sd in 'lr']; dd, s.lowj = cKDTree(np.vstack([s.G[k][0] for k in s.lown])).query(v, k=10)
        s.lowk = 1 / (dd + 3) ** 2; s.lowk /= s.lowk.sum(1, keepdims=True); s.lowf = smooth((dd[:, 0] - 3) / 74); s.ds = s.ds * s.lowf
        top = v[:, 1].max()
        s.dA = A_DIAPH * s.ds * (1 - .42 * np.clip((top - v[:, 1]) / 45, 0, 1) * smooth(s.ds * 2 - 1))
        names = [f'skeletal.{o}_rib_{sd}' for sd in 'lr' for o in ORD[6:]] + [c[0] for c in s.cart if any(o in c[0] for o in ORD[5:10])] + ['skeletal.xiphoid_process'] + ['skeletal.vertebra_' + a for a in ('t11', 't12', 'l1', 'l2', 'l3')]
        ref = np.vstack([s.G[k][0] for k in names]); s.dn = names; dd, j = cKDTree(ref).query(v[rim], k=6); w = 1 / (dd + 1) ** 2
        s.dj, s.dw = j, w / w.sum(1, keepdims=True)
        dd, k = cKDTree(v[rim]).query(v, k=12); w = 1 / (dd + 4) ** 2; s.dk, s.dkw = k, w / w.sum(1, keepdims=True)
    def diaphragm(s, B, b):
        v = s.G['muscular.diaphragm'][0]; rest = np.vstack([s.G[k][0] for k in s.dn]); now = np.vstack([B.get(k, s.G[k][0]) for k in s.dn])
        rd = ((now - rest)[s.dj] * s.dw[..., None]).sum(1); rd = (rd[s.dk] * s.dkw[..., None]).sum(1)
        low = np.vstack([B[k] - s.G[k][0] for k in s.lown]); low = (low[s.lowj] * s.lowk[..., None]).sum(1); f = np.clip((1 - s.lowf) * 1.0, 0, 1)[:, None]
        d = (rd * (1 - f) + low * f) * (1 - s.ds)[:, None]; d[:, 1] -= s.dA * b
        if b > 0:       # 貼著胸壁滑動的部分：半徑跟著「新高度處的胸壁內徑」變化，才不會往下滑時撞進後面的第 11、12 肋
            if not hasattr(s, 'dR0'): s.dr, s.dt = s.polar(v); s.dw0 = s.wall({**s.B0}, s.DWALL); s.dR0 = s.dw0(np.c_[np.sin(s.dt), np.cos(s.dt), v[:, 1] / 90])
            h = s.wall(B, s.DWALL)(np.c_[np.sin(s.dt), np.cos(s.dt), (v[:, 1] + d[:, 1]) / 90]) - s.dR0
            h *= s.ds * np.exp(-np.maximum(s.dR0 - s.dr - 4, 0) / 14); d[:, 0] += h * np.sin(s.dt); d[:, 2] += h * np.cos(s.dt)
        o = v + d
        # 橫膈貼在肋骨內面：若比原始姿勢更陷進骨頭，就往胸廓內側推回去
        from mathutils.bvhtree import BVHTree
        F, P, k0 = [], [], 0
        for k in s.dn: P.append(B.get(k, s.G[k][0])); F.append(s.G[k][1] + k0); k0 += len(P[-1])
        F = np.vstack(F)
        if not hasattr(s, 'dp0'): s.dp0 = np.minimum(s._signed(v, np.vstack([s.G[k][0] for k in s.dn]), F)[0], .8); s.dnb = cKDTree(v).query(v, k=9)[1]
        P = np.vstack(P); inw = np.array([0, 1150, 60.]) - v; inw[:, 1] *= .25; inw /= np.linalg.norm(inw, axis=1, keepdims=True)
        for _ in range(14):
            q = np.clip(s.dp0 - s._signed(o, P, F)[0], 0, 6); q[s.ddist < 4] = 0
            if q.max() < .2: break
            q = np.maximum(q * 1.1, .75 * q[s.dnb].mean(1)); o = o + inw * q[:, None]
        return s._tame(v + d, o, s.dnb)

    # ── 肺與氣道 ──
    def polar(s, v): x, z = v[:, 0], v[:, 2] - CENTER[2]; return np.hypot(x, z), np.arctan2(x, z)
    WALL = [f'skeletal.{o}_rib_{sd}' for sd in 'lr' for o in ORD[:10]] + [f'skeletal.costal_cartilage_of_{o}_rib_{sd}' for sd in 'lr' for o in ORD[:9]] + list(STERN)
    DWALL = [k for k in WALL if 'first' not in k and 'second' not in k and 'third' not in k] + [f'skeletal.{o}_rib_{sd}' for sd in 'lr' for o in ORD[10:]]
    def wall(s, B, names=None):
        P = np.vstack([B[k][::7] for k in names or s.WALL]); r, t = s.polar(P); return RBFInterpolator(np.c_[np.sin(t), np.cos(t), P[:, 1] / 90], r, kernel='thin_plate_spline', smoothing=.02, neighbors=60)
    def _lungs(s):
        G = s.G; s.lk = [k for k in G if '_lobe_of_' in k]; s.ak = ['visceral.right_main_bronchus', 'visceral.left_main_bronchus', 'visceral.trachea']
        s.lv = np.vstack([G[k][0] for k in s.lk]); s.lr, s.lt = s.polar(s.lv)
        s.B0 = s.bones(0); s.B0.update(s.cartilages(s.B0)); s.W0 = s.wall(s.B0)
        d = G['muscular.diaphragm'][0]; dn = normals(*G['muscular.diaphragm']); s.dup = np.where((dn[:, 1] > .25) & (s.ds > .5))[0]
        dd, j = cKDTree(d[s.dup][:, [0, 2]]).query(s.lv[:, [0, 2]], k=6); w = 1 / (dd + 3) ** 2; s.lj, s.lw = j, w / w.sum(1, keepdims=True)
        s.lnb = cKDTree(s.lv).query(s.lv, k=9)[1]
        s.ly = (d[s.dup][:, 1][j] * s.lw).sum(1)
        s.lR0 = s.W0(np.c_[np.sin(s.lt), np.cos(s.lt), s.lv[:, 1] / 90])
    def lungs(s, B, D, b):
        G = s.G; v = s.lv.copy(); d0 = G['muscular.diaphragm'][0]; dy = ((D - d0)[s.dup][:, 1][s.lj] * s.lw).sum(1)
        g = np.clip((1432 - v[:, 1]) / np.maximum(1432 - s.ly, 60), 0, 1); vy = dy * g ** 1.15
        if not hasattr(s, 'nj'): dd, s.nj = cKDTree(d0).query(s.lv, k=8); w = 1 / (dd + 2) ** 2; s.nw = w / w.sum(1, keepdims=True); s.nf = smooth((30 - dd[:, 0]) / 24)
        vy = vy * (1 - s.nf) + ((D - d0)[:, 1][s.nj] * s.nw).sum(1) * s.nf; v[:, 1] += vy      # 靠近橫膈的肺面跟著最近的那一塊橫膈走
        if b > 0:
            Rb = s.wall(B)(np.c_[np.sin(s.lt), np.cos(s.lt), v[:, 1] / 90]); dr = np.maximum(Rb - s.lR0, 0) * np.clip(s.lr / s.lR0, 0, 1) ** 1.6
            v[:, 0] += dr * np.sin(s.lt); v[:, 2] += dr * np.cos(s.lt)
        if not hasattr(s, 'pen0'): s.pen0 = s._pen(s.lv, s.B0, d0)
        lim = [np.clip(q[0], -.8, 1.2) for q in s.pen0]
        # 肺底不可低於它正下方的橫膈上表面（用垂直光線量高度；殼很薄，只看最近距離會漏掉整個穿過去的點）
        if not hasattr(s, 'lc0'): s.lc0 = s.lv[:, 1] - s._height(d0, s.lv); s.lon = np.isfinite(s.lc0) & (s.lc0 > -2.5) & (s.lc0 < 14) & (cKDTree(d0[s.dup]).query(s.lv)[0] < 16); s.lon &= s.lon[s.lnb].mean(1) > .6
        def lift(v):
            q = np.where(s.lon, s._height(D, v) + np.clip(s.lc0, .8, 1.5) - v[:, 1], 0); q = np.clip(np.nan_to_num(q, nan=0), 0, 6); v[:, 1] += np.maximum(q, .6 * q[s.lnb].mean(1)); return v
        v0 = v.copy(); v = lift(v)
        for _ in range(12):                                       # 穿模修正：比原始姿勢更貼近／更深的部分推回去，並攤平到鄰近頂點
            push = np.zeros_like(v)
            for (sd, dn), l in zip(s._pen(v, B, D), lim): push += dn * np.clip(l - sd, 0, 10)[:, None]
            if np.abs(push).max() < .15: break
            near = push[s.lnb]; m = np.linalg.norm(near, axis=2); v += np.where(np.linalg.norm(push, axis=1, keepdims=True) > .15, push, .7 * near.mean(1))
        v = s._tame(v0, lift(lift(v)), s.lnb)
        out = {}; o = 0
        for k in s.lk: n = len(G[k][0]); out[k] = v[o:o + n]; o += n
        t = cKDTree(s.lv); ld = v - s.lv
        for k in s.ak:
            a = G[k][0]; dd, j = t.query(a, k=8); w = 1 / (dd + 2) ** 2; w /= w.sum(1, keepdims=True); da = (ld[j] * w[..., None]).sum(1)
            wx = smooth((np.abs(a[:, 0] + 5) - 6) / 40)[:, None]; tr = np.zeros_like(a); tr[:, 1] = -7 * b * smooth((1440 - a[:, 1]) / 90); out[k] = a + tr * (1 - wx) + da * wx
        return out
    def _pen(s, v, B, D):
        """每個點到（胸壁、橫膈）最近表面的帶號距離（負＝在骨頭／橫膈裡面）與外推方向。"""
        P, F, o = [], [], 0
        for k in s.WALL: P.append(B[k]); F.append(s.G[k][1] + o); o += len(B[k])
        return [s._signed(v, np.vstack(P), np.vstack(F)), s._signed(v, D, s.G['muscular.diaphragm'][1])]
    @staticmethod
    def _tame(a, c, nb, cap=6):
        """修正量加上限並在鄰近頂點間攤平，避免少數頂點跳動。"""
        q = c - a; m = np.linalg.norm(q, axis=1, keepdims=True); q = q * np.minimum(1, cap / np.maximum(m, 1e-9))
        for _ in range(3): q = .4 * q + .6 * q[nb].mean(1)
        return a + q
    def _height(s, D, v):
        from mathutils.bvhtree import BVHTree
        t = BVHTree.FromPolygons(D.tolist(), s.G['muscular.diaphragm'][1].tolist()); hit = [t.ray_cast((x, 1500, z), (0, -1, 0))[0] for x, _, z in v.tolist()]
        return np.array([np.nan if h is None else h[1] for h in hit])
    @staticmethod
    def _signed(v, p, f):
        from mathutils.bvhtree import BVHTree
        t = BVHTree.FromPolygons(p.tolist(), f.tolist()); sd = np.full(len(v), 99.); dn = np.zeros_like(v)
        for i, q in enumerate(v.tolist()):
            l, n, _, d = t.find_nearest(q, 25)
            if l is None: continue
            n = np.array(n); sd[i] = d if (np.array(q) - np.array(l)) @ n > 0 or d > 6 else -d; dn[i] = n      # 骨頭與橫膈殼的半厚度都不到 6 mm；更遠的負值是銳邊法線造成的誤判
        return sd, dn

    def pose(s, b):
        B = s.bones(b); B.update(s.cartilages(B)); D = s.diaphragm(B, b); out = dict(B); out['muscular.diaphragm'] = D; out.update(s.lungs(B, D, b))
        for k in s.G:
            if k not in out and 'bronchus' not in k: out[k] = s.G[k][0]
        return out

    def smooth_poses(s, bs):
        """所有畫格一起算，軟組織的每個頂點沿 b 用三次多項式抹平（穿模修正是逐格做的，不抹平會有微小抖動）。"""
        P = [s.pose(float(b)) for b in bs]; V = np.vander(np.asarray(bs), 4); H = V @ np.linalg.pinv(V); s.resid = {}
        for k in s.lk + s.ak + ['muscular.diaphragm']:
            Y = np.stack([p[k] for p in P]); Z = np.tensordot(H, Y, 1); s.resid[k] = float(np.linalg.norm(Z - Y, axis=2).max())
            for p, z in zip(P, Z): p[k] = z
        return P

if __name__ == '__main__':
    import bpy  # noqa: F401（mathutils 由 bpy 提供）
    r = Rig(sys.argv[1])
    def vol(v, f): return abs(np.einsum('ij,ij->', v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])) / 6e6)
    BS = np.linspace(0, 1, 25); PS = r.smooth_poses(BS); print('抹平時的最大位移 mm', {k.split('.')[1]: round(x, 1) for k, x in r.resid.items()})
    for b, p in list(zip(BS, PS))[::4]:
        lv = np.vstack([p[k] for k in r.lk]); (w, _), (d, _) = r._pen(lv, p, p['muscular.diaphragm'])
        gap = max(np.abs(np.linalg.norm(p[a][i] - p[c][j]) - np.linalg.norm(r.G[a][0][i] - r.G[c][0][j])) for a, c, i, j in
                  [(k, k.replace('costal_cartilage_of_', ''), *(lambda dd, jj: (dd.argmin(), jj[dd.argmin()]))(*cKDTree(r.G[k.replace('costal_cartilage_of_', '')][0]).query(r.G[k][0]))) for k, _, _ in r.cart])
        hh = (lv[:, 1] - r._height(p['muscular.diaphragm'], lv))[r.lon]; hh = hh[np.isfinite(hh)]
        st = p['skeletal.body_of_sternum'] - r.G['skeletal.body_of_sternum'][0]; r7 = p['skeletal.seventh_rib_l'] - r.G['skeletal.seventh_rib_l'][0]; i = r.G['skeletal.seventh_rib_l'][0][:, 0].argmax()
        D = p['muscular.diaphragm']; tr = cKDTree(np.vstack([p[k] for k in r.dn]))
        print(f"b={b:.2f} 肺體積 {sum(vol(p[k], r.G[k][1]) for k in r.lk):.2f} L | 橫膈頂 {D[:,1].max():.0f} | 胸骨體位移 {st.mean(0).round(1)} | 第7肋外側 {r7[i].round(1)} | 接合縫變化 {gap:.2f} mm | "
              f"肺-胸壁最深 {w.min():.1f} (<-1mm: {(w<-1).sum()}) 肺-橫膈最深 {d.min():.1f} (<-1: {(d<-1).sum()}) | 肺底低於橫膈面最多 {-min(hh.min(), 0):.1f} | 橫膈-骨最深 {(r._signed(D, *(lambda ks: (np.vstack([p[k] for k in ks]), np.vstack([r.G[k][1] + sum(len(r.G[x][0]) for x in ks[:n]) for n, k in enumerate(ks)])))(r.dn))[0] - r.dp0).min():.1f}（相對原始） 橫膈緣到骨 {tr.query(D[r.rim])[0].max():.1f}")
