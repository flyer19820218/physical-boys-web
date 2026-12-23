"""render_waste.py：「都是排出去，一樣嗎？」分頁的全身圖與大腸圖（Blender Cycles，CPU 即可）。

  node tools/anatomy/extract_waste_parts.mjs --data <releases/1.2.0> --out <mesh> --modules <node_modules>
  python tools/anatomy/render_waste.py --mesh <mesh> --work <暫存> --out assets/biology/excretion_waste3d_1224_v1 [--only body,colon,cut,residue,skin] [--samples 40]

材質、打光、相機與中心線直接沿用 render_urinary.py（只執行它「BONES =」以前的共用函式），畫風才會一致；套件需求也相同。
輸出（透明底 WebP）：
  body_co2／urea／faeces／sweat   頭到大腿的身體圖，四張同一相機，只有器官不同
  colon_bg、colon                 骨架與小腸（調淡）、大腸（單獨一層：網頁把殘渣夾在兩次大腸之間，看起來在管子裡）
  colon_cut                       大腸一小段的縱剖面（程式建模）
  residue                         一塊食物殘渣（程式建模）
  skin_section                    temperature_ai_1018/skin_section.png 的改色副本：藍色靜脈改暗紅，原圖不動
  anchors.js                      各圖範圍與路線的 0～1 圖座標
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ASSET = os.path.join(HERE, '../../assets/biology/')
if '--only' not in sys.argv: sys.argv += ['--only', 'body,colon,cut,residue,skin']
exec(compile(open(os.path.join(HERE, 'render_urinary.py'), encoding='utf-8').read().split('\nBONES = ')[0], 'render_urinary.py', 'exec'))
import struct

def glb(name):
    b = open(os.path.join(ASSET, 'digestion3d', name), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); d = b[28 + n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]; k = {'SCALAR': 1, 'VEC3': 3}[a['type']]
        return np.frombuffer(d, t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    out = {}
    for q in j['nodes']:
        p = j['meshes'][q['mesh']]['primitives'][0]; v = acc(p['attributes']['POSITION']).astype(float); f = acc(p['indices']).reshape(-1, 3).astype(int)
        u, inv = np.unique(np.round(v, 3), axis=0, return_inverse=True); f = inv.ravel()[f]; out[q['name']] = (u, f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])])
    return out
GUT = {**glb('colon.glb'), **glb('bowel.glb')}; BIG = ['ascending', 'transverse', 'descending', 'sigmoid', 'appendix', 'sphincter']
PAL.update(lung=('#c4757c', '#e3a3a6', .4, 30, .2), airway=('#d8b9a4', '#f3e2d2', .4, 60, .1), colon=('#c27a68', '#e3a48f', .34, 40, .22), small=('#d39a86', '#edc0aa', .4, 50, .2), mucosa=('#c9675f', '#e79a8c', .3, 45, .25), residue=('#4a2c12', '#8a5a2a', .62, 75, .05), fibre=('#a8843f', '#c9a55c', .6, 60, 0))
# 大腸中心線：digestion3d/paths.js 的路標（mm），不是新的量測
WAY = np.array([[-73, 968, 80], [-86, 966, 68], [-87, 991, 69], [-84, 1041, 66], [-82, 1082, 70], [-78, 1100, 84], [-55, 1094, 94], [-22, 1088, 114], [7, 1086, 118], [43, 1095, 104], [71, 1105, 91], [88, 1121, 72], [89, 1104, 64], [86, 1068, 68], [92, 1012, 60], [87, 970, 65], [72, 950, 65], [52, 929, 58], [31, 900, 46], [9, 890, 30], [0, 910, 14], [-9, 896, 6], [0, 878, 7], [2, 866, 1], [-4, 853, 0], [0, 832, 9], [0, 816, 6], [0, 805, 5]], float)
def spline(q, n):
    p = np.vstack([2 * q[0] - q[1], q, 2 * q[-1] - q[-2]]); u = np.linspace(0, 1, 12, endpoint=False)[:, None]
    r = np.vstack([.5 * (2 * p[i] + (p[i + 1] - p[i - 1]) * u + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * u ** 2 + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * u ** 3) for i in range(1, len(p) - 2)] + [q[-1:]]); return smooth_line(r, n)
COL = spline(WAY, 70)
P_ = os.path.join(A.work, 'anchors.json'); OUT = json.load(open(P_)) if os.path.exists(P_) else {}
def rec(name, V, **k): OUT[name] = dict(rect=[round(x, 2) for x in V.rect], size=[V.W, V.H], **k)
def box(V, vs, m): a = V.uv(np.vstack(vs)); return [*np.round(a.min(0) - m, 4).tolist(), *np.round(a.max(0) - a.min(0) + 2 * np.array(m), 4).tolist()]
BONES = [k for k in G if k.startswith((K, 'joints.')) and 'femur' not in k]; LUNG = [k for k in G if 'lobe_of' in k]; AIR = [k for k in G if 'bronchus' in k] + [S + 'trachea']
UC = {sd: centerline(S + 'ureter_' + sd, G[S + 'ureter_' + sd][0][G[S + 'ureter_' + sd][0][:, 1].argmax()], 30) for sd in 'lr'}; URE = centerline(S + 'urethra', NECK, 34)
def urinary():
    o = [part(S + n + sd, mat(m)) for sd in 'lr' for n, m in (('renal_cortex_', 'kidney'), ('hilum_of_kidney_', 'fat'), ('renal_columns_', 'kidney'), ('renal_pyramids_', 'pyramid'), ('renal_papillae_', 'papilla'), ('renal_pelvis_', 'ureter'))]
    o += [part(C + k, mat(m)) for k, m in (('abdominal_aorta', 'artery'), ('inferior_vena_cava_abdominal_part', 'vein'), ('left_renal_artery', 'artery'), ('right_renal_artery', 'artery'), ('left_renal_vein', 'vein'), ('right_renal_vein', 'vein'))]
    return o + [part(S + 'urinary_bladder', mat('bladder')), tube(URE, 3.2, mat('ureter'))] + [tube(UC[sd], 3.4, mat('ureter')) for sd in 'lr']

if 'body' in ONLY:
    sc = new_scene(); V = View(sc, (-227, 660, 454, 1105), 500)
    skin = [add(v, f, mat('skin'), 0, k) for k, (v, f) in G.items() if k.startswith('regions') and 'urogenital' not in k and v[:, 1].max() > 650]
    e = np.linspace(0, 2 * math.pi, 48, endpoint=False); skin.append(add(np.vstack([[[0, 787, 40]], np.c_[24 * np.cos(e), 787 + 40 * np.sin(e), 0 * e + 40]]), [[0, 1 + i, 1 + (i + 1) % 48] for i in range(48)], mat('skin'), 0))
    bones = [part(k, mat('bone')) for k in BONES + [K + 'femur_l', K + 'femur_r']]
    sets = dict(co2=[part(k, mat('lung')) for k in LUNG] + [part(k, mat('airway')) for k in AIR], urea=urinary(), faeces=[add(*GUT[k], mat('small' if k == 'small' else 'colon'), 1, k) for k in BIG + ['small']])
    sk, bn = smooth_groin(V.shot('bd_s', skin), V), V.shot('bd_b', bones); base = lambda a, b: over(sk * [1, 1, 1, a], bn, b)
    for k, o in sets.items(): save(over(base(.26, .34), V.shot('bd_' + k, o)), 'body_' + k)
    lum = sk[..., :3].mean(-1); solid = sk[..., 3] > .9; tone = np.median(sk[..., :3][solid & (lum > .5)], 0); hole = np.asarray(Image.fromarray((((lum < .42) & (sk[..., 3] > .1)) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5)), float)[..., None] / 255
    ghost = sk.copy(); ghost[..., :3] = sk[..., :3] * (1 - hole) + tone * hole; save(ghost * [1, 1, 1, .5], 'body_sweat')       # 眼睛與會陰的缺口補成膚色
    tr = G[S + 'trachea'][0]; top = tr[tr[:, 1] > tr[:, 1].max() - 6].mean(0); low = tr[tr[:, 1] < tr[:, 1].min() + 14].mean(0); lc = lambda s: np.vstack([G[k][0] for k in LUNG if s in k]).mean(0)
    air = lambda s: V.pts(spline(np.array([lc(s), (lc(s) + low) / 2 + [0, 12, 0], low, top, [0, 1520, 70], [0, 1548, 90], [0, 1562, 120]]), 30))
    rec('body', V, co2=box(V, [G[k][0] for k in LUNG + AIR], (.03, .012)), urea=box(V, [G[S + 'renal_cortex_l'][0], G[S + 'renal_cortex_r'][0], G[S + 'urinary_bladder'][0]], (.03, .012)), faeces=box(V, [GUT[k][0] for k in BIG], (.03, .012)),
        airL=air('left'), airR=air('right'), ureterL=V.pts(UC['l']), ureterR=V.pts(UC['r']), urethra=V.pts(URE), colon=V.pts(COL), nose=V.pts([0, 1562, 120]))

if 'colon' in ONLY:
    sc = new_scene(); V = View(sc, (-132, 780, 264, 366), 660)
    bones = [part(k, mat('bone')) for k in BONES if 'rib' not in k]; sm = [add(*GUT['small'], mat('small'), 1)]; big = [add(*GUT[k], mat('colon'), 1, k) for k in BIG]
    save(over(V.shot('co_b', bones) * [1, 1, 1, .3], V.shot('co_s', sm), .38), 'colon_bg'); save(V.shot('co_c', big), 'colon')
    rec('colon', V, path=V.pts(COL), box=box(V, [WAY[13:15]], (.075, .0)))

if 'cut' in ONLY:       # 大腸一小段的縱剖面：袋狀的壁與半月形皺襞，粗細與壁厚都是示意
    sc = new_scene(); H0, PER = 150., 46.; V = View(sc, (-43, 0, 86, H0), 430); yy = np.linspace(-8, H0 + 8, 260); s = ((yy + 12) % PER) / PER - .5
    hau = np.cos(s * math.pi) ** .55; ro = 31 + 7.5 * hau; ri = ro - 4.6 - 6.5 * np.exp(-((np.abs(s) - .5) / .075) ** 2); cols = np.linspace(math.pi, 2 * math.pi, 61); F = grid_faces(260, 61)
    sh = lambda r, k=0.: np.stack([(r[:, None] + k * np.sin(cols * 7 + yy[:, None] * .35)) * np.cos(cols), np.repeat(yy[:, None], 61, 1), (r[:, None] + k * np.sin(cols * 7 + yy[:, None] * .35)) * np.sin(cols)], -1).reshape(-1, 3)
    add(sh(ro), F, mat('colon'), 0); add(sh(ri, .35), F[:, ::-1], mat('mucosa'), 0)
    for sg in (-1, 1):
        mid = ri + np.minimum(2.0, (ro - ri) * .4)
        for r0, r1, m in ((ri, mid, 'lining'), (mid, ro, 'wallcut')): add(np.vstack([np.c_[sg * r0, yy, 0 * yy], np.c_[sg * r1, yy, 0 * yy]]), [[j, j + 1, 260 + j + 1, 260 + j] for j in range(259)], mat(m), 0)
    save(V.shot('cut'), 'colon_cut'); rec('cut', V)

if 'residue' in ONLY:
    sc = new_scene(); V = View(sc, (-14, -11, 28, 22), 280); rng = np.random.default_rng(4)
    th, ph = np.meshgrid(np.linspace(0, math.pi, 61), np.arange(120) * 2 * math.pi / 120, indexing='ij'); d = np.stack([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)], -1); r = np.ones(th.shape)
    for _ in range(46): a = rng.normal(size=3); a /= np.linalg.norm(a); r += rng.uniform(.03, .11) * np.exp(-(1 - d @ a) / rng.uniform(.02, .09))
    v = (d * r[..., None] * [9.8, 7.4, 7.4]); i = np.arange(61 * 120).reshape(61, 120); add(v.reshape(-1, 3), np.stack([i[:-1], np.roll(i, -1, 1)[:-1], np.roll(i, -1, 1)[1:], i[1:]], -1).reshape(-1, 4), mat('residue'), 0)
    for _ in range(16):
        a = rng.normal(size=3); a[2] = abs(a[2]); a /= np.linalg.norm(a); t = np.cross(a, rng.normal(size=3)); t /= np.linalg.norm(t); p = a * [10.4, 8, 8]; tube(np.array([p - t * 1.6, p + a * .25, p + t * 1.6]), .32, mat('fibre'), 8)
    save(V.shot('res'), 'residue'); rec('residue', V)

if 'skin' in ONLY:
    im = np.asarray(Image.open(os.path.join(ASSET, 'temperature_ai_1018/skin_section.png')).convert('RGBA'), float) / 255; c = im[..., :3]; k = np.clip((c[..., 2] - c[..., 0] + .03) / .10, 0, 1)[..., None]; l = (c @ [.3, .5, .2])[..., None]
    red = np.clip(np.array([.14, .01, .03]) + l * np.array([.95, .34, .40]), 0, 1); im[..., :3] = c * (1 - k) + red * k; save(im, 'skin_section', 88)
json.dump(OUT, open(P_, 'w'))
with open(os.path.join(A.out, 'anchors.js'), 'w') as f: f.write('/* render_waste.py 自動產生，不要手改：各圖範圍（mm）與 0～1 圖座標的錨點。 */\nwindow.WASTE3D=' + json.dumps(OUT, separators=(',', ':')) + ';\n')
