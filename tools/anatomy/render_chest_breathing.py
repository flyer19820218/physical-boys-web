"""render_chest_breathing.py：把胸腔呼吸的 3D 解剖網格預先渲染成畫格（Blender Cycles，CPU 即可）。

  pip install bpy scipy pillow            # 用獨立 venv；bpy 5.x 需要 Python 3.13
  node tools/anatomy/extract_chest_parts.mjs --data <releases/1.2.0> --out <mesh> --modules <node_modules>
  python tools/anatomy/render_chest_breathing.py --mesh <mesh> --work <暫存> --out assets/biology/chest3d_1223_v1 [--frames 25] [--only 0,12,24] [--samples 40]

輸出 f00.webp…（b=0→1 等分；底色已合成為面板色，所以相鄰兩格直接淡化就是正確的線性混合）與 anchors.js
（每格的 2D 錨點，由同一台相機投影同一組網格點得到，單位＝輸出圖寬高的 0～1 比例）。
"""
import argparse, json, math, os, sys
import numpy as np
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chest_breathing_rig import Rig, ORD, normals, smooth

ap = argparse.ArgumentParser(); ap.add_argument('--mesh', required=True); ap.add_argument('--work', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--frames', type=int, default=25); ap.add_argument('--only', default=''); ap.add_argument('--samples', type=int, default=40)
ap.add_argument('--size', default='900x840'); ap.add_argument('--anchors-only', action='store_true'); ap.add_argument('--quality', type=int, default=84)
A = ap.parse_args(); W, H = map(int, A.size.split('x')); os.makedirs(A.work, exist_ok=True); os.makedirs(A.out, exist_ok=True)
AZ, EL, AIM, DIST, LENS_MM = 7, 6, (0, 1258, 55), 2.6, 194   # 相機：接近正面（偏人體左側 7 度、俯 6 度），左右外擴與橫膈升降都在畫面平面上
PANEL = (0x16, 0x33, 0x2b)

rig = Rig(A.mesh); G = rig.G
B = lambda v: np.c_[v[:, 0], -v[:, 2], v[:, 1]] / 1000      # 資料集（+Y 上、+Z 前）→ Blender（+Z 上、-Y 前），公尺
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene

# ── 材質 ──
MODE = []
def mat(name, build, front=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    N = lambda t, **k: (lambda n: ([setattr(n, a, v) for a, v in k.items()], n)[1])(nt.nodes.new(t)); L = nt.links.new
    p = N('ShaderNodeBsdfPrincipled'); at = N('ShaderNodeAttribute', attribute_name='rest'); al = N('ShaderNodeAttribute', attribute_name='alpha')
    build(N, L, p, at.outputs['Vector'])
    # 半透明只顯示朝外的那一面，否則會看到結構內側的雜面
    geo, tr, mx, mul, inv = N('ShaderNodeNewGeometry'), N('ShaderNodeBsdfTransparent'), N('ShaderNodeMixShader'), N('ShaderNodeMath', operation='MULTIPLY'), N('ShaderNodeMath', operation='SUBTRACT')
    inv.inputs[0].default_value = 1; L(geo.outputs['Backfacing'], inv.inputs[1]); L(al.outputs['Fac'], mul.inputs[0]); L(inv.outputs[0], mul.inputs[1])
    if front:      # 肋骨籠分兩層算：A 層只留後段（前段看不見、但仍投下淡影子），B 層只留前段；兩段略為重疊，合成時不留縫
        fz, md, lp = N('ShaderNodeAttribute', attribute_name='front'), N('ShaderNodeValue'), N('ShaderNodeLightPath'); MODE.append(md); M2 = lambda op, a, b: (lambda n: ([L(x, n.inputs[i]) if hasattr(x, 'links') else setattr(n.inputs[i], 'default_value', x) for i, x in enumerate((a, b))], n.outputs[0])[1])(N('ShaderNodeMath', operation=op))
        back, fr = M2('MULTIPLY', al.outputs['Fac'], M2('LESS_THAN', fz.outputs['Fac'], 29)), M2('GREATER_THAN', fz.outputs['Fac'], 25); inA = M2('MAXIMUM', back, M2('MULTIPLY', lp.outputs['Is Shadow Ray'], .1)); m0 = md.outputs[0]
        L(M2('ADD', M2('MULTIPLY', inA, M2('SUBTRACT', 1, m0)), M2('MULTIPLY', fr, m0)), mul.inputs[0])
    L(mul.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(p.outputs[0], mx.inputs[2]); L(mx.outputs[0], N('ShaderNodeOutputMaterial').inputs[0]); return m
def lin(h): return tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))) + (1,)
def ramp(N, stops):
    r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for x, (pos, c) in zip(e, stops): x.position = pos; x.color = lin(c)
    return r
def noise(N, L, vec, scale, detail=5, rough=.55):
    n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; L(vec, n.inputs['Vector']); return n
def bump(N, L, p, src, k, d):
    b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = k; b.inputs['Distance'].default_value = d; L(src, b.inputs['Height']); L(b.outputs[0], p.inputs['Normal'])
def sss(p, w, r, s): p.inputs['Subsurface Weight'].default_value = w; p.inputs['Subsurface Radius'].default_value = r; p.inputs['Subsurface Scale'].default_value = s
def bone(N, L, p, v):
    n = noise(N, L, v, 55); r = ramp(N, [(.3, '#b99a6b'), (.52, '#e2cfa6'), (.75, '#f1e6c9')]); L(n.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = .5; f = noise(N, L, v, 150, 3); bump(N, L, p, f.outputs[0], .15, .0006)
def cart(N, L, p, v):
    n = noise(N, L, v, 40); r = ramp(N, [(.3, '#a9bdc0'), (.7, '#dbe6e4')]); L(n.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = .3; sss(p, .25, (.6, .8, 1), .004); p.inputs['Coat Weight'].default_value = .25
def lung(N, L, p, v):
    n = noise(N, L, v, 22, 6); r = ramp(N, [(.28, '#b4585a'), (.5, '#d98983'), (.72, '#eeb3a8')]); L(n.outputs[0], r.inputs[0])
    vo = N('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); vo.inputs['Scale'].default_value = 150; wv = noise(N, L, v, 60, 3); ad = N('ShaderNodeVectorMath', operation='MULTIPLY_ADD'); ad.inputs[1].default_value = (.012,) * 3
    L(wv.outputs[1], ad.inputs[0]); L(v, ad.inputs[2]); L(ad.outputs[0], vo.inputs['Vector'])
    er = ramp(N, [(0, '#d2cdd0'), (.16, '#ffffff')]); L(vo.outputs['Distance'], er.inputs[0])       # 肺小葉的細分隔紋
    mx = N('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mx.inputs[0].default_value = .6; L(r.outputs[0], mx.inputs[6]); L(er.outputs[0], mx.inputs[7]); L(mx.outputs[2], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = .6; sss(p, .3, (1, .35, .25), .008)
    f = noise(N, L, v, 260, 3); bump(N, L, p, f.outputs[0], .25, .0008)
def diaph(N, L, p, v):
    t = N('ShaderNodeAttribute', attribute_name='tendon'); fb = N('ShaderNodeAttribute', attribute_name='fibre'); n = noise(N, L, fb.outputs['Vector'], 1, 4, .6)
    m = ramp(N, [(.28, '#6e1f1a'), (.5, '#a83e32'), (.74, '#cf6a56')]); L(n.outputs[0], m.inputs[0]); tc = ramp(N, [(.25, '#cdb79e'), (.75, '#efe3cd')]); L(n.outputs[0], tc.inputs[0])
    mx = N('ShaderNodeMix', data_type='RGBA'); L(t.outputs['Fac'], mx.inputs[0]); L(m.outputs[0], mx.inputs[6]); L(tc.outputs[0], mx.inputs[7]); L(mx.outputs[2], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = .4; p.inputs['Coat Weight'].default_value = .25; sss(p, .15, (1, .3, .2), .005); bump(N, L, p, n.outputs[0], .5, .0015)
def airway(N, L, p, v):
    s = N('ShaderNodeSeparateXYZ'); L(v, s.inputs[0]); w = N('ShaderNodeMath', operation='SINE'); k = N('ShaderNodeMath', operation='MULTIPLY'); k.inputs[1].default_value = 2 * math.pi / .0052
    L(s.outputs[2], k.inputs[0]); L(k.outputs[0], w.inputs[0]); r = ramp(N, [(.35, '#c98f80'), (.75, '#e9e2d2')]); hw = N('ShaderNodeMapRange'); hw.inputs[1].default_value = -1; L(w.outputs[0], hw.inputs[0])
    L(hw.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .35; p.inputs['Coat Weight'].default_value = .3; bump(N, L, p, hw.outputs[0], .7, .0012)   # 軟骨環
def disc(N, L, p, v): p.inputs['Base Color'].default_value = lin('#c3c9bd'); p.inputs['Roughness'].default_value = .45
def opac(N, L, p, v):      # B 層的不透明度圖（發光值＝fade）
    a = N('ShaderNodeAttribute', attribute_name='alpha'); p.inputs['Base Color'].default_value = (0, 0, 0, 1); p.inputs['Specular IOR Level'].default_value = 0; L(a.outputs['Fac'], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = 1
M = {k: mat(k, f) for k, f in dict(bone=bone, cart=cart, lung=lung, diaph=diaph, airway=airway, disc=disc).items()}
def rim(N, L, p, v):       # 肺層的不透明度圖：正對鏡頭處淡，表面轉到側面時變濃，看起來像輪廓
    a = N('ShaderNodeLayerWeight'); a.inputs['Blend'].default_value = .5; w = N('ShaderNodeMath', operation='POWER'); L(a.outputs['Facing'], w.inputs[0]); w.inputs[1].default_value = 2.2; q = N('ShaderNodeMath', operation='MULTIPLY_ADD'); L(w.outputs[0], q.inputs[0]); q.inputs[1].default_value = .55; q.inputs[2].default_value = .3
    p.inputs['Base Color'].default_value = (0, 0, 0, 1); p.inputs['Specular IOR Level'].default_value = 0; L(q.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = 1
M |= {'rim': mat('rim', rim), 'boneF': mat('boneF', bone, True), 'cartF': mat('cartF', cart, True), 'opac': mat('opac', opac, True)}

# ── 物件 ──
def rib_alpha(v):      # 側面（外擴、上舉最明顯的地方）實，前面與背面淡，才不會擋住橫膈
    q = np.abs(v[:, 0]) / np.abs(v[:, 0]).max(); return .2 + .8 * smooth((q - .66) / .24)
OB = {}
def add(k, f, m, alpha, sub=1, extra=None):
    v = G[k][0]; me = bpy.data.meshes.new(k); me.from_pydata(B(v).tolist(), [], f.tolist())
    if m == 'lung':     # 肺門處支氣管、血管穿入的開口補起來（只加面、不加頂點），否則會透過洞口看到脊椎
        import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0); bm.to_mesh(me); bm.free()
    me.shade_smooth(); o = bpy.data.objects.new(k, me); sc.collection.objects.link(o); me.materials.append(M[m])
    for n, d, t in [('rest', B(v), 'FLOAT_VECTOR'), ('alpha', np.broadcast_to(alpha, len(v)).astype(float), 'FLOAT')] + (extra or []):
        a = me.attributes.new(n, t, 'POINT'); a.data.foreach_set('vector' if t == 'FLOAT_VECTOR' else 'value', np.asarray(d, 'f').ravel())
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    OB[k] = o
for k, (v, f) in G.items():
    if '_rib_' in k and 'cartilage' not in k: add(k, f, 'boneF', rib_alpha(v), 1, [('front', v[:, 2], 'FLOAT')])
    elif 'costal_cartilage' in k: add(k, f, 'cartF', .2, 1, [('front', v[:, 2], 'FLOAT')])
    elif k in rig.STERN: add(k, f, 'boneF', .15, 1, [('front', v[:, 2], 'FLOAT')])
    elif 'vertebra_' in k: add(k, f, 'bone', 1)
    elif 'intervertebral' in k: add(k, f, 'disc', 1)
    elif k in rig.lk: add(k, f, 'lung', 1)
    elif k in rig.ak: add(k, f, 'airway', 1)
    elif k == 'muscular.diaphragm':
        # 腱中心：資料集沒有分開，以「離附著緣夠遠、位置夠高」近似三葉形；肌纖維由腱中心向附著緣放射
        x, y, z = v.T; ang = np.arctan2(x, z - 62); lobes = .5 + .5 * np.cos(3 * (np.abs(ang) - .0)); nn = normals(v, f)
        t = smooth((rig.ddist - 50 - 12 * (1 - lobes)) / 10) * smooth((np.abs(nn[:, 1]) - .45) / .25)
        fib = np.c_[np.sin(ang) * 26, np.cos(ang) * 26, rig.ddist * .035]; add(k, f, 'diaph', 1, 1, [('tendon', t, 'FLOAT'), ('fibre', fib, 'FLOAT_VECTOR')])

# ── 相機、燈光 ──
aim = Vector(B(np.array([AIM], float))[0]); az, el = math.radians(AZ), math.radians(EL)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.location = aim + DIST * Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))); cam.rotation_euler = (aim - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = LENS_MM; cam.data.sensor_width = 36
def area(loc, size, power, col):
    l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = power; l.color = col; o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = aim + Vector(loc); o.rotation_euler = (aim - o.location).to_track_quat('-Z', 'Y').to_euler()
area((-.9, -1.2, 1.1), .5, 34, (1, .95, .88)); area((1.3, -1.1, .2), 1.0, 11, (.85, .95, 1)); area((.5, 1.1, .9), .6, 26, (.8, .95, 1)); area((0, -1.3, -.6), .9, 10, (1, .9, .85))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .7, .65, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .22
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = W, H; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.use_persistent_data = True; r.threads_mode = 'AUTO'
cy = sc.cycles; cy.device = 'CPU'; cy.samples = A.samples; cy.use_adaptive_sampling = False; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_input_passes = 'RGB_ALBEDO'; cy.denoising_prefilter = 'ACCURATE'; cy.max_bounces = 4; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transparent_max_bounces = 16; cy.caustics_reflective = cy.caustics_refractive = False
cy.seed = 7; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35

# ── 錨點（材料點：同一個頂點在每格的投影） ──
bpy.context.view_layer.update()
def proj(p): q = world_to_camera_view(sc, cam, Vector(B(np.asarray([p], float))[0])); return [round(q.x, 4), round(1 - q.y, 4)]
def near(k, p): return int(np.linalg.norm(G[k][0] - np.array(p, float), axis=1).argmin())
# 橫膈黃線：原始姿勢下，橫膈上表面與「通過穹頂的冠狀面」（z = 72 mm）的交線，之後跟著同一批材料點走
DV, DF = G['muscular.diaphragm']; dn = normals(DV, DF); Z0 = 72
def section():
    pts = []
    for tri in DF:
        c = []
        for a, b2 in ((0, 1), (1, 2), (2, 0)):
            p, q = tri[a], tri[b2]; za, zb = DV[p, 2] - Z0, DV[q, 2] - Z0
            if za * zb < 0: u = za / (za - zb); c.append((int(p), int(q), float(u)))
        pts += c
    pts = list({(min(p, q), max(p, q)): (p, q, u) for p, q, u in pts}.values())
    P = np.array([DV[p] * (1 - u) + DV[q] * u for p, q, u in pts]); N = np.array([dn[p] * (1 - u) + dn[q] * u for p, q, u in pts])
    out = [i for i in range(len(pts)) if (N[i, 1] > .15) or (abs(P[i, 0]) > 85 and N[i, 0] * P[i, 0] > 0)]; out = [i for i in out if abs(P[i, 0]) > 30 or P[i, 1] > 1215]
    # 以繞 (0,1120) 的角度排序成一條弧，再依弧長重新取樣
    ang = np.array([math.atan2(P[i, 0], P[i, 1] - 1120) for i in out]); o = np.argsort(ang); return [pts[out[i]] for i in o], P[[out[i] for i in o]]
SEC, SP = section()
def dome(D):
    p = np.array([D[a] * (1 - u) + D[b2] * u for a, b2, u in SEC]); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(SP, axis=0), axis=1))]; t = np.linspace(0, d[-1], 31)
    q = np.c_[[np.interp(t, d, p[:, i]) for i in range(3)]].T; k = np.array([1, 2, 3, 2, 1]) / 9; s = q.copy()
    for i in range(3): s[2:-2, i] = np.convolve(q[:, i], k, 'valid')
    return s
def airline(p):       # 氣管中心線（由上到隆突），再分到左右主支氣管末端
    v = p['visceral.trachea']; r0 = G['visceral.trachea'][0]; ys = np.linspace(1458, 1366, 9); c = [v[np.abs(r0[:, 1] - y) < 5].mean(0) for y in ys]; res = []
    for k in ('visceral.right_main_bronchus', 'visceral.left_main_bronchus'):
        b0 = G[k][0]; vv = p[k]; o = np.argsort(np.abs(b0[:, 0] + 3)); n = len(o); res.append([proj(x) for x in c] + [proj(vv[o[int(n * a):int(n * (a + .34))]].mean(0)) for a in (.33, .66)])
    return res
# 放鬆時（b=0）的肋骨位置：左右外框＝第 1～10 肋投影點的凸包外側
def ribrest():
    from scipy.spatial import ConvexHull
    res = dict(cage=[])
    for sd, sg in (('r', -1), ('l', 1)):
        P = np.array([proj(q) for o in ORD[:10] for q in G[f'skeletal.{o}_rib_{sd}'][0] if abs(q[0]) > 45]); h = P[ConvexHull(P).vertices]; c = P[:, 0].mean()
        top, bot = h[h[:, 1].argmin()], h[h[:, 1].argmax()]; e = h[(h[:, 0] - c) * sg > 0]; e = e[np.argsort(e[:, 1])]; e = e[(e[:, 1] >= top[1]) & (e[:, 1] <= bot[1])]; d = np.r_[0, np.cumsum(np.hypot(*np.diff(e, axis=0).T))]; t = np.linspace(0, d[-1], 25)
        q = np.c_[np.interp(t, d, e[:, 0]), np.interp(t, d, e[:, 1])]
        for _ in range(2): q[1:-1] = (q[:-2] + 2 * q[1:-1] + q[2:]) / 4
        res['cage'].append(np.round(q, 4).tolist())
    return res
PT = {'lung': ('visceral.superior_lobe_of_right_lung', (-85, 1340, 120)), 'rib': ('skeletal.eighth_rib_r', (-130, 1170, 70)), 'ribR': ('skeletal.seventh_rib_r', (-142, 1219, 67)), 'ribL': ('skeletal.seventh_rib_l', (142, 1219, 67))}
PT = {k: (m, near(m, p)) for k, (m, p) in PT.items()}
CAGE = [o for k, o in OB.items() if o.data.materials[0].name in ('boneF', 'cartF')]; KEEP = {o: o.data.materials[0] for o in CAGE}
LUNG = [OB[k] for k in rig.lk]
def shot(name, mode, spp, mask=False):      # mode 0＝橫膈、脊椎、氣管、肋骨後段；1＝肋骨籠前段；2＝肺。1、2 只被 0 的不透明構造擋住
    for m in MODE: m.outputs[0].default_value = min(mode, 1)
    for o in OB.values():
        cage, lung = o in KEEP, o in LUNG; o.hide_render = (lung and mode != 2) or (cage and mode == 2); o.is_holdout = mode > 0 and not cage and not lung
    for o in CAGE: o.data.materials[0] = M['opac'] if mask else KEEP[o]
    for o in LUNG: o.data.materials[0] = M['rim'] if mask else M['lung']
    cy.samples = spp; cy.use_denoising = not mask; vs = sc.view_settings; vs.view_transform = 'Raw' if mask else 'AgX'; vs.look = 'None' if mask else 'AgX - Medium High Contrast'; vs.exposure = 0 if mask else .35
    r.filepath = os.path.join(A.work, name)
    try: done = np.asarray(Image.open(r.filepath)).shape[:2] == (H, W)      # 分層 PNG 已經完整就跳過，中斷後可直接重跑接著算；要全部重算請換新的 --work
    except Exception: done = False
    if not done: bpy.ops.render.render(write_still=True)
    return np.asarray(Image.open(r.filepath).convert('RGBA'), float)
frames = []; bs = np.linspace(0, 1, A.frames); POSES = rig.smooth_poses(bs); only = [int(x) for x in A.only.split(',')] if A.only else range(A.frames)
from PIL import Image, ImageChops, ImageFilter
yy, xx = np.mgrid[0:H, 0:W]; g = np.clip(1 - np.hypot((xx / W - .5) / .62, (yy / H - .5) / .62), 0, 1)[..., None] ** 1.2; BG = np.array(PANEL, float) + g * np.array([10, 20, 17.])
for i, b in enumerate(bs):
    if i not in only: continue
    p = POSES[i]; D = p['muscular.diaphragm']; line = dome(D)
    frames.append(dict(b=round(float(b), 4), dome=[proj(q) for q in line], peak=proj(line[np.argmin(np.abs(line[:, 0] + 62))]), diaphragm=proj(line[25]), air=airline(p), **{k: proj(p[m][j]) for k, (m, j) in PT.items()}))
    if A.anchors_only: continue
    for k, o in OB.items(): o.data.vertices.foreach_set('co', B(p[k]).astype('f').ravel()); o.data.update()
    tag = f'f{i:02d}'; a = shot(tag + 'a.png', 0, A.samples); al = a[..., 3:] / 255; im = a[..., :3] * al + BG * (1 - al)
    for mode, nm in ((2, 'l'), (1, 'b')):
        fb = shot(tag + nm + '.png', mode, max(14, A.samples // 2)); mk = shot(tag + nm + 'm.png', mode, 6, True)
        if mode == 2: fb[..., :3] = .25 * fb[..., :3] + .75 * np.array([255, 112, 118.])      # 很淡的肺疊在綠底上會變灰，補一點粉紅
        m = fb[..., 3:] / 255 * np.clip(mk[..., :1] / np.maximum(mk[..., 3:], 1), 0, 1)
        if mode == 2:      # 老師要看得到肺跟著擴張：提高肺的濃度，並記下外形供最後描邊
            sil = Image.fromarray((fb[..., 3] > 127).astype('uint8') * 255); m = np.clip(m * 1.45 + .06 * (m > 0), 0, 1)
        im = im * (1 - m) + fb[..., :3] * m
    edge = np.asarray(ImageChops.subtract(sil.filter(ImageFilter.MaxFilter(5)), sil.filter(ImageFilter.MinFilter(3))).filter(ImageFilter.GaussianBlur(.8)), float)[..., None] / 255 * .9
    im = im * (1 - edge) + np.array([255, 146, 170.]) * edge      # 肺的粉紅外框（畫在肋骨上面，才看得出位移）
    Image.fromarray(np.clip(im + .5, 0, 255).astype('uint8')).save(os.path.join(A.out, f'f{i:02d}.webp'), quality=A.quality, method=6)
if not A.only:
    with open(os.path.join(A.out, 'anchors.js'), 'w') as f: f.write('/* render_chest_breathing.py 自動產生，不要手改：每格的 2D 錨點，單位＝圖寬高的 0～1。 */\nwindow.CHEST3D=' + json.dumps(dict(size=[W, H], rest=ribrest(), frames=frames), separators=(',', ':')) + ';\n')
else: json.dump(dict(rest=ribrest(), frames=frames), open(os.path.join(A.work, 'anchors_test.json'), 'w'))
