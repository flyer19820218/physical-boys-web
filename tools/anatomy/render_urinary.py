"""render_urinary.py：把泌尿器官的 3D 解剖網格預先渲染成圖（Blender Cycles，CPU 即可）。

  pip install bpy scipy pillow            # 用獨立 venv；bpy 5.x 需要 Python 3.13
  node tools/anatomy/extract_urinary_parts.mjs --data <releases/1.2.0> --out <mesh> --modules <node_modules>
  python tools/anatomy/render_urinary.py --mesh <mesh> --work <暫存> --out assets/biology/urinary3d_1224_v1 [--only over,kidney,ureter,wave,front,side] [--samples 40]

輸出（透明底 WebP）：
  over／kidney／ureter   正面圖；骨架與體表另外算一層，合成時調淡
  wave00…               輸尿管一小段的縱剖面（程式建模），蠕動波走一個週期
  front＋bf00…          膀胱冠狀切面：底圖＋由扁到脹的膀胱（透明底，疊在底圖上）
  side＋bs00…           骨盆正中縱切面（從身體左側看）：底圖＋同一組膀胱
  kidney_section        腎臟縱切面插圖的改色副本：藍色靜脈改暗紅（全站血液與靜脈不畫藍色），原圖不動
  anchors.js            每張圖涵蓋的範圍，以及血管、輸尿管、尿道中心線與標籤點（0～1 圖座標），由同一批網格算出
單位 mm；座標沿用資料集：+X 人體左側、+Y 上、+Z 前。相機一律正投影。
"""
import argparse, heapq, json, math, os
import numpy as np
import bpy
from PIL import Image, ImageDraw, ImageFilter
from scipy.spatial import cKDTree

ap = argparse.ArgumentParser(); ap.add_argument('--mesh', required=True); ap.add_argument('--work', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--only', default='over,kidney,ureter,wave,front,side,section'); ap.add_argument('--samples', type=int, default=40); ap.add_argument('--quality', type=int, default=82)
A = ap.parse_args(); ONLY = A.only.split(','); os.makedirs(A.work, exist_ok=True); os.makedirs(A.out, exist_ok=True)
NB, NW = 13, 24                       # 膀胱格數、蠕動格數
smooth = lambda u: (lambda q: q * q * (3 - 2 * q))(np.clip(u, 0, 1))

# ── 網格 ──
RAW = open(os.path.join(A.mesh, 'parts.bin'), 'rb').read(); G = {}
for p in json.load(open(os.path.join(A.mesh, 'parts.json'))):
    G[p['id']] = (np.frombuffer(RAW, '<f4', p['nv'] * 3, p['off']).reshape(-1, 3).astype(float) * 1000, np.frombuffer(RAW, '<u4', p['nt'] * 3, p['off'] + p['nv'] * 12).reshape(-1, 3).astype(int))
def outward(v, f):
    c = v - v.mean(0); return f[:, ::-1] if np.einsum('ij,ij->', c[f[:, 0]], np.cross(c[f[:, 1]], c[f[:, 2]])) < 0 else f
G = {k: (v, outward(v, f)) for k, (v, f) in G.items()}
C, S, K = 'cardiovascular.', 'visceral.', 'skeletal.'

def centerline(k, start, n=24):
    """管狀網格的中心線：從最靠近 start 的一圈頂點起算沿表面的測地距離，每段取平均。"""
    v, f = G[k]; nb = [dict() for _ in v]
    for a, b in np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]).tolist(): w = float(np.linalg.norm(v[a] - v[b])); nb[a][b] = w; nb[b][a] = w
    d = np.full(len(v), np.inf); d0 = np.linalg.norm(v - np.array(start, float), axis=1); src = np.argsort(d0)[:8]; h = [(0., int(i)) for i in src]; d[src] = 0
    while h:
        x, i = heapq.heappop(h)
        if x > d[i]: continue
        for j, w in nb[i].items():
            if x + w < d[j]: d[j] = x + w; heapq.heappush(h, (x + w, j))
    ok = np.isfinite(d); t = np.linspace(0, d[ok].max(), n); bw = max(t[1] * .8, 1.5)
    q = np.array([v[np.abs(d - x) < bw * m].mean(0) for x in t for m in [next(m for m in (1, 2, 4, 8) if (np.abs(d - x) < bw * m).sum() > 5)]])
    q[1:-1] = (q[:-2] + 2 * q[1:-1] + q[2:]) / 4; return q
def smooth_line(q, n):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; t = np.linspace(0, d[-1], n); return np.c_[[np.interp(t, d, q[:, i]) for i in range(3)]].T

# ── 膀胱：把資料集的膀胱外形取樣成「方向 → 半徑」的格點，再由扁變形到脹；膀胱壁內面由外面往內縮 ──
BC = np.array([0., 856., 40.]); NT, NP = 64, 128
TH, PH = np.meshgrid(np.linspace(0, math.pi, NT + 1), np.arange(NP) * 2 * math.pi / NP, indexing='ij')
DIR = np.stack([np.sin(TH) * np.cos(PH), np.cos(TH), np.sin(TH) * np.sin(PH)], -1)          # PH=0 人體左側、90 度＝前
def bladder_base():
    from mathutils.bvhtree import BVHTree
    v, f = G[S + 'urinary_bladder']; t = BVHTree.FromPolygons(v.tolist(), f.tolist()); r = np.zeros(TH.shape)
    for i in np.ndindex(TH.shape):
        d = DIR[i]; hit, _, _, x = t.ray_cast((BC + d * 200).tolist(), (-d).tolist()); r[i] = 200 - x if hit else 22
    for _ in range(3): r[1:-1] = (r[:-2] + r[2:] + 2 * r[1:-1] + np.roll(r, 1, 1)[1:-1] + np.roll(r, -1, 1)[1:-1]) / 6
    # 尿道內口在資料集是開口，射線會打進腔內：底部 25 度改用平滑的圓底接回去
    k = int(NT * .86); w = smooth((np.arange(NT + 1) - k) / (NT - k))[:, None]; r = r * (1 - w) + 25.5 * w; r[k:] = np.where(w[k:] > 0, np.minimum(r[k - 1], 34) * (1 - w[k:]) + 25.5 * w[k:], r[k:])
    r[0] = r[0].mean(); r[-1] = r[-1].mean(); return BC + DIR * r[..., None]
BASE = bladder_base(); NECK = BASE[-1, 0].copy()
def bladder(b):
    """b＝0 幾乎排空（上壁塌下）、0.5 約為資料集原形、1 脹滿（向上隆起）。只示意形狀變化，不對應毫升數。"""
    p = BASE; u = np.clip((p[..., 1] - NECK[1]) / 50, 0, 1.1); rx = (p[..., 0] / 38) ** 2; rz = ((p[..., 2] - 45) / 40) ** 2
    E0 = p.copy(); E0[..., 1] = NECK[1] + 50 * (.50 * u) - 7 * u * np.clip(1 - rx - .6 * rz, 0, 1); E0[..., 0] *= .93
    el = np.array([0, 880, 42.]) + DIR * np.array([51, 52, 45.]); F1 = .3 * (BC + (p - BC) * np.array([1.25, 1.55, 1.08]) + [0, 18, 0]) + .7 * el
    q = (1 - b) ** 2 * E0 + 2 * b * (1 - b) * p + b * b * F1
    near = smooth((np.linalg.norm(p - NECK, axis=-1) - 5) / 24)[..., None]; q = NECK + (p - NECK) + (q - p) * near
    for ph in (0, NP // 2): q[:, ph, 2] = BC[2]                                         # 冠狀切面維持平面
    for ph in (NP // 4, 3 * NP // 4): q[:, ph, 0] = 0                                    # 正中切面維持平面
    # 內面＝外面朝中心等比內縮，三個方向各扣掉壁厚（扁的時候也不會自我交叉）；脹滿時壁變薄
    w = 6.4 + (3.6 - 6.4) * b; lo, hi = q.reshape(-1, 3).min(0), q.reshape(-1, 3).max(0); c = (lo + hi) / 2; c[0] = 0; c[2] = BC[2]; h = (hi - lo) / 2; inn = c + (q - c) * np.maximum(1 - w / h, .3)
    for ph in (0, NP // 2): inn[:, ph, 2] = BC[2]
    for ph in (NP // 4, 3 * NP // 4): inn[:, ph, 0] = 0
    return q, inn
def half(ph0):       # 半球面格點的欄位索引：從 ph0 起轉半圈
    return [(ph0 + i) % NP for i in range(NP // 2 + 1)]
def grid_faces(nr, nc): i = np.arange(nr * nc).reshape(nr, nc); return np.c_[i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(), i[:-1, 1:].ravel()]
def cut_bladder(b, cols, recess):
    q, inn = bladder(b); lo, li = [np.vstack([m[:, cols[0]], m[-2:0:-1, cols[-1]]]) for m in (q, inn)]; n = len(lo)
    ring = np.vstack([lo, li]); rf = [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    c = li.mean(0); t = np.linspace(0, 1, 14)[1:]; ur = np.vstack([[c + np.array(recess)]] + [c + (li - c) * x + np.array(recess) for x in t]); uf = [[0, 1 + i, 1 + (i + 1) % n] for i in range(n)] + [[1 + r * n + i, 1 + r * n + (i + 1) % n, 1 + (r + 1) * n + (i + 1) % n, 1 + (r + 1) * n + i][::-1] for r in range(12) for i in range(n)]
    return dict(outer=(q[:, cols].reshape(-1, 3), grid_faces(NT + 1, len(cols))), inner=(inn[:, cols].reshape(-1, 3), grid_faces(NT + 1, len(cols))[:, ::-1]), ring=(ring, rf), urine=(ur, uf)), q, inn
def ureter_follow(b, sd):
    """輸尿管下段跟著膀胱壁上的入口走；過了半滿，入口留在膀胱後下方，被脹大的膀胱擋在後面。"""
    v = G[S + 'ureter_' + sd][0]; low = v[v[:, 1] < v[:, 1].min() + 3].mean(0); i = np.linalg.norm(BASE.reshape(-1, 3) - low, axis=1).argmin(); d = bladder(min(b, .5))[0].reshape(-1, 3)[i] - BASE.reshape(-1, 3)[i]
    return d

# ── Blender 場景 ──
B = lambda v: np.c_[v[:, 0], -v[:, 2], v[:, 1]] / 1000
def lin(h): return tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))) + (1,)
def new_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .72, .68, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .42; return sc
PAL = dict(bone=('#c9b186', '#eadcb8', .5, 60, 0), kidney=('#8a3a30', '#b5594a', .33, 38, .15), pyramid=('#7a1f20', '#a83a38', .35, 60, .1), papilla=('#e0a596', '#f0c4b4', .4, 60, .2), fat=('#d9b98a', '#f0dcb0', .45, 90, .2),
           ureter=('#e6bd8c', '#f6dcb4', .35, 90, .25), artery=('#b01c22', '#d8332f', .3, 50, .1), vein=('#4a0f1a', '#6e1c2a', .3, 50, .1), bladder=('#c9786e', '#e6a294', .36, 60, .25), lining=('#dc8f84', '#f2b8aa', .4, 90, .25), wall=('#b9584e', '#d98074', .5, 160, .1),
           prostate=('#a97a62', '#c59a80', .5, 70, .15), cart=('#a9bdc0', '#dbe6e4', .4, 40, .2), urine=('#c08a00', '#d9a200', .55, 8, 0), skin=('#d9a48c', '#e8bca4', .6, 12, 0), wallcut=('#a94c45', '#c9736a', .55, 260, .1))
def mat(name, clip=None, cutcol=None):
    """clip＝(軸, 位置, 方向)：去掉切面前方的部分；看進殼內的背面塗成單色，當作切面。"""
    key = f'{name}{clip}'
    if key in bpy.data.materials: return bpy.data.materials[key]
    lo, hi, rough, sc, sub = PAL[name]; m = bpy.data.materials.new(key); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    def N(t, **k):
        n = nt.nodes.new(t)
        for a, v in k.items(): setattr(n, a, v)
        return n
    p = N('ShaderNodeBsdfPrincipled'); g = N('ShaderNodeNewGeometry'); no = N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = sc; no.inputs['Detail'].default_value = 5; L(g.outputs['Position'], no.inputs['Vector'])
    r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .3, .7; e[0].color, e[1].color = lin(lo), lin(hi); L(no.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rough
    if sub: p.inputs['Subsurface Weight'].default_value = sub; p.inputs['Subsurface Radius'].default_value = (1, .35, .25); p.inputs['Subsurface Scale'].default_value = .003; p.inputs['Coat Weight'].default_value = .25
    b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .18; b.inputs['Distance'].default_value = .0006; f = N('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = sc * 4; L(g.outputs['Position'], f.inputs['Vector']); L(f.outputs[0], b.inputs['Height'])
    if name != 'urine': L(b.outputs[0], p.inputs['Normal'])
    else: p.inputs['Emission Color'].default_value = lin('#f0a800'); p.inputs['Emission Strength'].default_value = .12
    out = p.outputs[0]; tr = N('ShaderNodeBsdfTransparent')
    if clip:
        em = N('ShaderNodeEmission'); em.inputs[0].default_value = lin(cutcol or hi); em.inputs[1].default_value = .62; mx = N('ShaderNodeMixShader'); L(g.outputs['Backfacing'], mx.inputs[0]); L(out, mx.inputs[1]); L(em.outputs[0], mx.inputs[2])
        s = N('ShaderNodeSeparateXYZ'); L(g.outputs['Position'], s.inputs[0]); ax, pos = {'x': (0, 1), 'z': (1, -1)}[clip[0]], clip[1]; cmp = N('ShaderNodeMath', operation='GREATER_THAN' if ax[1] > 0 else 'LESS_THAN'); L(s.outputs[ax[0]], cmp.inputs[0]); cmp.inputs[1].default_value = ax[1] * pos / 1000
        m2 = N('ShaderNodeMixShader'); L(cmp.outputs[0], m2.inputs[0]); L(mx.outputs[0], m2.inputs[1]); L(tr.outputs[0], m2.inputs[2]); out = m2.outputs[0]
    L(out, N('ShaderNodeOutputMaterial').inputs[0]); return m
def add(v, f, m, sub=1, name='o'):
    me = bpy.data.meshes.new(name); me.from_pydata(B(np.asarray(v)).tolist(), [], [list(map(int, x)) for x in f]); me.shade_smooth(); me.materials.append(m); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def part(k, m, sub=1): return add(*G[k], m, sub, k)
def tube(q, r, m, seg=20):
    q = np.asarray(q); T = np.gradient(q, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); r = np.broadcast_to(r, len(q)); up = np.array([1., 0, 0]) if abs(T[0, 0]) < .8 else np.array([0, 0, 1.]); V = []
    for p, t, x in zip(q, T, r): a = up - t * (up @ t); a /= np.linalg.norm(a); up = a; b = np.cross(t, a); an = np.arange(seg) * 2 * math.pi / seg; V.append(p + x * (np.cos(an)[:, None] * a + np.sin(an)[:, None] * b))
    n = len(q); F = [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(n - 1) for j in range(seg)]; return add(np.vstack(V), F, m, 0)

class View:
    """正投影相機。front＝正面看（畫面右＝人體左側）；side＝從人體左側看（畫面左＝前方）。rect＝畫面範圍 mm：(左, 下, 寬, 高)。"""
    def __init__(s, sc, rect, W, side=False):
        s.rect, s.side, s.W, s.H = rect, side, W, round(W * rect[3] / rect[2]); x, y, w, h = rect; cx, cy = x + w / 2, y + h / 2
        cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(w, h) / 1000; cam.data.sensor_fit = 'AUTO'
        cam.location = (2, cx / 1000, cy / 1000) if side else (cx / 1000, -2, cy / 1000); cam.rotation_euler = (math.pi / 2, 0, math.pi / 2 if side else 0); cam.data.clip_end = 10
        for loc, size, p, col in (((-.5, -1.0, .8), .5, 17, (1, .95, .88)), ((.9, -.9, .1), .8, 6, (.85, .95, 1)), ((.2, .5, .9), .6, 8, (.85, .95, 1))):
            l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = p; l.color = col; o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); c = np.array([0, cx, cy]) / 1000 if side else np.array([cx, 0, cy]) / 1000
            q = np.array([-loc[1], loc[0], loc[2]]) if side else np.array(loc); o.location = c + q; from mathutils import Vector; o.rotation_euler = Vector(-q).to_track_quat('-Z', 'Y').to_euler()
        r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = s.W, s.H; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.use_persistent_data = True
        cy_ = sc.cycles; cy_.samples = A.samples; cy_.use_denoising = True; cy_.max_bounces = 4; cy_.transparent_max_bounces = 24; cy_.seed = 7; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .55
    def uv(s, p): p = np.asarray(p, float); h = -p[..., 2] if s.side else p[..., 0]; return np.stack([(h - s.rect[0]) / s.rect[2], 1 - (p[..., 1] - s.rect[1]) / s.rect[3]], -1)
    def pts(s, p): return np.round(s.uv(p), 4).tolist()
    def shot(s, name, show=None):
        for o in bpy.context.scene.objects:
            if o.type == 'MESH': o.hide_render = show is not None and o not in show
        r = bpy.context.scene.render; r.filepath = os.path.join(A.work, name + '.png'); bpy.ops.render.render(write_still=True); return np.asarray(Image.open(r.filepath).convert('RGBA'), float) / 255
def over(a, b, k=1.):       # b 疊在 a 上，b 的不透明度乘 k
    ab = b[..., 3:] * k; o = ab + a[..., 3:] * (1 - ab); return np.concatenate([(b[..., :3] * ab + a[..., :3] * a[..., 3:] * (1 - ab)) / np.maximum(o, 1e-6), o], -1)
def save(im, name, q=None): Image.fromarray(np.clip(im * 255 + .5, 0, 255).astype('uint8')).save(os.path.join(A.out, name + '.webp'), quality=q or A.quality, alpha_quality=88, method=6)

def smooth_groin(im, V):
    """體表圖的下腹到大腿內側抹成平滑表面（2026-12-24，國中課堂投影用）：框內顏色由四周補進來，分區線、凹陷與會陰補片都不留。只改顏色，輪廓不變。"""
    from scipy.sparse import coo_matrix; from scipy.sparse.linalg import spsolve
    (x0, y0), (x1, y1) = [(V.uv(np.array(q, float)) * [V.W, V.H]).astype(int) for q in ((-118, 948, 0), (118, 700, 0))]; pad = 4
    c = im[y0 - pad:y1 + pad, x0 - pad:x1 + pad, :3]; al = im[y0 - pad:y1 + pad, x0 - pad:x1 + pad, 3]; h, w = al.shape; un = np.zeros((h, w), bool); un[pad:-pad, pad:-pad] = True; ok = al > .95; un &= ok
    n = -np.ones((h, w), int); n[un] = np.arange(un.sum()); yy, xx = np.nonzero(un); i = n[yy, xx]; R, Cc, D_, b, dg = [], [], [], np.zeros((len(i), 3)), np.full(len(i), 1e-6)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        y, x = yy + dy, xx + dx; k = ok[y, x]; dg += k; q = k & un[y, x]; R.append(i[q]); Cc.append(n[y[q], x[q]]); D_.append(-np.ones(q.sum())); e = k & ~un[y, x]; np.add.at(b, i[e], c[y[e], x[e]])
    R.append(i); Cc.append(i); D_.append(dg); u = spsolve(coo_matrix((np.concatenate(D_), (np.concatenate(R), np.concatenate(Cc)))).tocsr(), b); out = im.copy(); out[y0 - pad + yy, x0 - pad + xx, :3] = u; return out

BONES = [k for k in G if k.startswith((K, 'joints.')) and 'femur' not in k]
def vessels(sd):
    s = {'l': 'left', 'r': 'right'}[sd]; return [(C + f'{s}_renal_artery', 'artery'), (C + f'anterior_branch_of_renal_artery_{sd}', 'artery'), (C + f'posterior_branch_of_renal_artery_{sd}', 'artery'), (C + f'intrarenal_arteries_of_{s}_kidney', 'artery'), (C + f'{s}_renal_vein', 'vein'), (C + f'intrarenal_veins_of_{s}_kidney', 'vein')]
TRUNK = [(C + 'abdominal_aorta', 'artery'), (C + 'inferior_vena_cava_abdominal_part', 'vein')] + [(C + f'common_iliac_{a}_{sd}', m) for a, m in (('artery', 'artery'), ('vein', 'vein')) for sd in 'lr']
def kidney(sd): return [(S + 'renal_cortex_' + sd, 'kidney'), (S + 'hilum_of_kidney_' + sd, 'fat'), (S + 'renal_columns_' + sd, 'kidney'), (S + 'renal_pyramids_' + sd, 'pyramid'), (S + 'renal_papillae_' + sd, 'papilla'), (S + 'renal_pelvis_' + sd, 'ureter')]
UC = {sd: centerline(S + 'ureter_' + sd, G[S + 'ureter_' + sd][0][G[S + 'ureter_' + sd][0][:, 1].argmax()], 30) for sd in 'lr'}
URE = centerline(S + 'urethra', NECK, 34)
P_ = os.path.join(A.work, 'anchors.json'); OUT = json.load(open(P_)) if os.path.exists(P_) else {}
def rec(name, V, **k): OUT[name] = dict(rect=[round(x, 2) for x in V.rect], size=[V.W, V.H], **k)

if 'over' in ONLY:
    sc = new_scene(); V = View(sc, (-227, 512, 454, 1017), 500)
    skin = [add(v, f, mat('skin'), 0, k) for k, (v, f) in G.items() if k.startswith('regions') and 'urogenital' not in k and v[:, 1].max() > 505]
    e = np.linspace(0, 2 * math.pi, 48, endpoint=False); skin.append(add(np.vstack([[[0, 787, 40]], np.c_[24 * np.cos(e), 787 + 40 * np.sin(e), 0 * e + 40]]), [[0, 1 + i, 1 + (i + 1) % 48] for i in range(48)], mat('skin'), 0))   # 會陰體表沒有使用，補一小片同色底
    bones = [part(k, mat('bone')) for k in BONES + [K + 'femur_l', K + 'femur_r']]; org = [part(k, mat(m)) for sd in 'lr' for k, m in kidney(sd) + vessels(sd) + [(S + 'ureter_' + sd, 'ureter')]] + [part(k, mat(m)) for k, m in TRUNK[:2]]
    org += [part(S + 'urinary_bladder', mat('bladder')), tube(URE, 3.2, mat('ureter'))] + [tube(UC[sd], 3.4, mat('ureter')) for sd in 'lr']
    im = over(smooth_groin(V.shot('ov_s', skin), V) * [1, 1, 1, .24], V.shot('ov_b', bones), .4); save(over(im, V.shot('ov_o', org)), 'over')
    box = lambda ks, m: (lambda a: [*np.round(a.min(0) - m, 4).tolist(), *np.round(a.max(0) - a.min(0) + 2 * np.array(m), 4).tolist()])(V.uv(np.vstack([G[k][0] for k in ks])))
    rec('over', V, ureterL=V.pts(UC['l']), ureterR=V.pts(UC['r']), urethra=V.pts(URE), kidney=box([S + 'renal_cortex_l', S + 'renal_cortex_r'], (.03, .01)), ureter=box([S + 'ureter_l', S + 'ureter_r'], (.05, 0)), bladder=box([S + 'urinary_bladder'], (.04, .008)), urethraBox=box([S + 'urethra'], (.09, 0)))

if 'kidney' in ONLY:
    sc = new_scene(); V = View(sc, (-97, 1024, 116, 150), 600)
    o = [part(k, mat(m)) for k, m in kidney('r') + vessels('r') + TRUNK[:2] + [(S + 'ureter_r', 'ureter')]]; save(V.shot('kid', o), 'kidney')
    a = centerline(C + 'right_renal_artery', (10, 1120, 66), 12); br = centerline(C + 'anterior_branch_of_renal_artery_r', (-30, 1106, 56), 8); ve = centerline(C + 'right_renal_vein', (-30, 1104, 52), 10); ao = centerline(C + 'abdominal_aorta', (12, 1211, 45), 30); iv = centerline(C + 'inferior_vena_cava_abdominal_part', (-10, 1031, 80), 24)
    art = np.vstack([ao[ao[:, 1] > a[0, 1] + 4], a, br[1:]]); hil = br[-1]; vein = np.vstack([[hil + [-2, -6, 0]], ve, iv[iv[:, 1] > ve[-1, 1] + 5]])
    rec('kidney', V, artery=V.pts(art), vein=V.pts(vein), ureter=V.pts(np.vstack([[-56, 1092, 45], UC['r'][UC['r'][:, 1] > 1020]])), aorta=V.pts(ao[ao[:, 1] < 1090][0]), ivc=V.pts(iv[iv[:, 1] < 1075][-1]), ivcX=[V.pts([-19, 0, 0])[0], V.pts([0, 0, 0])[0]], box=[*V.pts([-93, 1147, 0]), 54 / 116, 92 / 150])

if 'ureter' in ONLY:
    sc = new_scene(); V = View(sc, (-134, 812, 268, 364), 640); bones = [part(k, mat('bone')) for k in BONES]; ves = [part(k, mat(m)) for sd in 'lr' for k, m in vessels(sd)] + [part(k, mat(m)) for k, m in TRUNK]
    org = [part(k, mat(m)) for sd in 'lr' for k, m in kidney(sd) if 'pelvis' not in k] + [tube(UC[sd], 2.9, mat('ureter')) for sd in 'lr'] + [part(S + 'urinary_bladder', mat('bladder')), part(S + 'renal_pelvis_l', mat('ureter')), part(S + 'renal_pelvis_r', mat('ureter'))]
    im = V.shot('ur_b', bones) * [1, 1, 1, .34]; im = over(im, V.shot('ur_v', ves), .55); save(over(im, V.shot('ur_o', org)), 'ureter')
    rec('ureter', V, L=V.pts(UC['l']), R=V.pts(UC['r']), aorta=V.pts([8, 1050, 60]), bladder=V.pts([0, 856, 90]))

if 'wave' in ONLY:       # 輸尿管一小段的縱剖面：程式建模，粗細與蠕動幅度都放大
    sc = new_scene(); PER, H0 = 100., 150.; V = View(sc, (-50, 0, 100, H0), 380); yy = np.linspace(-8, H0 + 8, 180); fr = []
    def prof(y, u):      # u＝蠕動波走過的週期數；s＝離尿團中心的距離（正＝下方）
        s = ((y + u * PER - 40 + PER / 2) % PER) - PER / 2; bol = np.exp(-np.abs(s / 15.5) ** 2.4); ring = np.exp(-((s - 29) / 9) ** 2)      # 波往下走：收縮圈在尿團上方
        return 2.0 + 15.5 * bol - 1.1 * ring, 20 + 7.5 * bol - 6.5 * ring
    cols = np.linspace(math.pi, 2 * math.pi, 41)       # 只留後半管（切面朝前）
    for i in range(NW):
        ri, ro = prof(yy, i / NW)
        for o in list(sc.objects):
            if o.type == 'MESH': bpy.data.objects.remove(o)
        sh = lambda r, z=0.: np.stack([r[:, None] * np.cos(cols), np.repeat(yy[:, None], 41, 1), r[:, None] * np.sin(cols) + z], -1).reshape(-1, 3); F = grid_faces(180, 41)
        add(sh(ro), F, mat('bladder'), 0); add(sh(ri), F[:, ::-1], mat('lining'), 0)
        for sg in (-1, 1):
            bnd = ri + np.minimum(3.2, (ro - ri) * .3)
            for r0, r1, m in ((ri, bnd, 'lining'), (bnd, ro, 'wallcut')): add(np.vstack([np.c_[sg * r0, yy, 0 * yy], np.c_[sg * r1, yy, 0 * yy]]), [[j, j + 1, 180 + j + 1, 180 + j] for j in range(179)], mat(m), 0)
        add(np.stack([np.linspace(-1, 1, 21)[None] * (ri - .2)[:, None], np.repeat(yy[:, None], 21, 1), np.sqrt(np.maximum(1 - np.linspace(-1, 1, 21) ** 2, 0))[None] * ri[:, None] * .25 - 2.5], -1).reshape(-1, 3), grid_faces(180, 21), mat('urine'), 0)
        save(V.shot(f'wv{i:02d}'), f'wave{i:02d}', 76); q = lambda s0: 1 - ((40 - s0 - i / NW * PER) % PER) / H0
        fr.append(None)
    rec('wave', V, n=NW, period=PER / H0, bolus0=1 - 40 / H0, ring=-29 / H0)

def bladder_set(tag, V, cols, recess, sides):
    fr = []
    for i, b in enumerate(np.linspace(0, 1, NB)):
        M, q, inn = cut_bladder(b, cols, recess); obs = [add(*M['outer'], mat('bladder'), 0), add(*M['inner'], mat('lining'), 0), add(*M['ring'], mat('wallcut'), 0), add(*M['urine'], mat('urine'), 0)]; obs[3].data.shade_flat()
        ur = {}       # 輸尿管每格位置不同，交給網頁依中心線畫，相鄰兩格淡化時才不會出現重影
        for sd in sides: d = ureter_follow(b, sd); q0 = smooth_line(UC[sd][UC[sd][:, 1] < 975], 16); ur['ur' + sd.upper()] = V.pts(q0 + d * smooth(1 - (q0[:, 1] - q0[-1, 1]) / 62)[:, None])
        im = V.shot(f'{tag}{i:02d}', obs); al = im[..., 3] > .02; save(im, f'{tag}{i:02d}')
        lo = np.vstack([q[:, cols[0]], q[::-1, cols[-1]]])[::4]
        fr.append(dict(**ur, outline=V.pts(lo), top=V.pts(q[0, 0]), bottom=V.pts(inn[-1, 0]), side=V.pts(inn[NT // 2, cols[0]]), mid=V.pts(inn.reshape(-1, 3).mean(0)), wall=V.pts((q[NT * 7 // 16, cols[-1]] + inn[NT * 7 // 16, cols[-1]]) / 2)))
        for o in obs: bpy.data.objects.remove(o)
    return fr
if 'front' in ONLY:
    sc = new_scene(); V = View(sc, (-112, 799, 224, 150.2), 960); cl = ('z', BC[2])
    bones = [part(k, mat('bone', cl, '#cdb58c')) for k in BONES + [K + 'femur_l', K + 'femur_r']]; pro = [part(S + 'prostate', mat('prostate', cl, '#b98a70'))]; org = [tube(URE[URE[:, 1] > 780], 3.2, mat('ureter', cl, '#ffe2b0'))]
    save(over(over(V.shot('fr_b', bones) * [1, 1, 1, .42], V.shot('fr_p', pro), .5), V.shot('fr_o', org)), 'front'); fr = bladder_set('bf', V, half(NP // 2), (0, 0, -2.5), 'lr')
    rec('front', V, frames=fr, urethra=V.pts(URE[URE[:, 2] < 46][:8]), neck=V.pts(NECK), prostate=V.pts([12, 818, 40]))
if 'side' in ONLY:
    sc = new_scene(); V = View(sc, (-205, 731, 343, 230), 960, True); cl = ('x', 0.)
    bones = [part(k, mat('bone', cl, '#d8c29a')) for k in BONES if 'rib' not in k]; pro = [part(S + 'prostate', mat('prostate', cl, '#b98a70'))]; org = [tube(URE, 3.0, mat('ureter', cl, '#ffe2b0')), part(k_ := 'joints.pubic_symphysis', mat('cart', cl, '#c4d2d0'))]
    # 身體正中切面：體表網格與 x=0 平面的交線圍成的區域，塗很淡的膚色
    k = 2; img = Image.new('L', (V.W * k, V.H * k + 400), 0); d = ImageDraw.Draw(img); px = lambda p: tuple((V.uv(p) * [V.W * k, V.H * k]).tolist())
    for n, (v, f) in G.items():
        if not n.startswith('regions') or np.abs(v[:, 0]).min() > 5: continue
        x = v[:, 0] - .3
        for t in f[(np.sign(x[f]).min(1) != np.sign(x[f]).max(1))]:
            q = [v[a] + (v[b] - v[a]) * x[a] / (x[a] - x[b]) for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])) if x[a] * x[b] < 0]
            if len(q) == 2: d.line([px(q[0]), px(q[1])], fill=255, width=5)
    d.line([px(np.array([0, 802., 85])), px(np.array([0, 781., 65]))], fill=255, width=5)
    ImageDraw.floodfill(img, px(np.array([0, 940., 30])), 128); m = np.asarray(img)[:V.H * k]; m = Image.fromarray(((m > 100) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(15)).point(lambda x: 255 if x > 127 else 0)
    # 剖面上的陰囊會被畫框切成一塊看不懂的形狀，且不屬於泌尿系統：沿會陰修掉（座標為 960 寬輸出像素）
    t = np.linspace(0, 1, 40)[:, None]; top = (1 - t) ** 2 * [239, 462] + 2 * (1 - t) * t * [290, 445] + t ** 2 * [341, 462]
    cut = np.vstack([top, [[340, 500], [340, 660], [213, 660], [213, 540], [212, 515], [218, 492], [230, 473]]]) * k
    ImageDraw.Draw(m).polygon([tuple(q) for q in cut.tolist()], fill=0)
    edge = np.asarray(m.filter(ImageFilter.MaxFilter(3)).resize((V.W, V.H), 1), float) - np.asarray(m.filter(ImageFilter.MinFilter(9)).resize((V.W, V.H), 1), float); fill = np.asarray(m.resize((V.W, V.H), 1), float) / 255; edge = np.clip(edge / 255, 0, 1)
    body = np.concatenate([np.ones((V.H, V.W, 3)) * np.array([232, 180, 156]) / 255, np.maximum(fill * .3, edge * .85)[..., None]], -1)
    im = over(over(body, V.shot('sd_b', bones), .6), V.shot('sd_p', pro), .5); save(over(im, V.shot('sd_o', org)), 'side'); fr = bladder_set('bs', V, half(NP // 4), (-2.5, 0, 0), 'r')
    rec('side', V, frames=fr, urethra=V.pts(URE), neck=V.pts(NECK), pubis=V.pts([0, 845, 98]), sacrum=V.pts([0, 905, -28]))
if 'section' in ONLY:
    im = np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/biology/excretion_ai_1019/kidney_section.png')).convert('RGBA'), float) / 255; c = im[..., :3]
    k = np.clip((c[..., 2] - c[..., 0] + .02) / .10, 0, 1)[..., None]       # 偏藍的像素（含邊緣過渡色）
    l = (c @ [.3, .5, .2])[..., None]; red = np.clip(np.array([.10, .01, .03]) + l * np.array([1.05, .34, .40]) + np.clip(l - .5, 0, 1) * .9, 0, 1); im[..., :3] = c * (1 - k) + red * k; save(im, 'kidney_section', 86)
json.dump(OUT, open(P_, 'w'))
with open(os.path.join(A.out, 'anchors.js'), 'w') as f: f.write('/* render_urinary.py 自動產生，不要手改：各圖範圍（mm）與 0～1 圖座標的錨點。 */\nwindow.URINARY3D=' + json.dumps(OUT, separators=(',', ':')) + ';\n')
