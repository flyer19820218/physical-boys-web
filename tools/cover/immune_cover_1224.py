"""免疫防禦封面：病毒被抗體結合（示意）。python3 immune_cover_1224.py out.png [scale%] [samples]"""
import bpy, sys, math, random
from mathutils import Vector
out, pct, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def lin(h):
    def f(c): return c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)

def mat(name, col, rough=.42, emit=0.0, coat=.25):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = emit
    return m

skin  = mat('env', '0f7a70', .5, .02)
skin2 = mat('env2','159a8a', .5, .02)
stem  = mat('stem','1fb8a0', .4, .03)
head  = mat('head','4ff0cc', .34, .07)
gold  = mat('gold','ffc52e', .34, .06)
gold2 = mat('gold2','ffe27a', .34, .07)

import bmesh
def ico(m, sub=3):
    me = bpy.data.meshes.new('b'); bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.materials.append(m); return me
MESH = {m.name: ico(m) for m in (skin,skin2,stem,head,gold,gold2)}
def ball(p, r, m):
    o = bpy.data.objects.new('s', MESH[m.name]); o.location = p; o.scale = (r,r,r)
    sc.collection.objects.link(o); return o

def rand_unit():
    while True:
        v = Vector((random.uniform(-1,1) for _ in range(3)))
        if .05 < v.length <= 1: return v.normalized()

def fib(n):
    for i in range(n):
        z = 1-2*(i+.5)/n; r = math.sqrt(1-z*z); a = i*2.399963
        yield Vector((r*math.cos(a), r*math.sin(a), z))

# ── 病毒：外套膜 + 表面顆粒 + 棘突 ──
R = 2.35
ball((0,0,0), R*.985, skin)
for i,n in enumerate(fib(2300)):
    ball(n*(R + random.uniform(-.03,.02)), random.uniform(.085,.125), skin2 if random.random()<.3 else skin)

# ── 抗體：兩條重鏈(深金) + 兩條輕鏈(淺金)，每個功能區是一團原子球 ──
def domain(c, axis, length, rad, m):
    a = axis.normalized(); u = a.orthogonal().normalized(); v = a.cross(u)
    ball(c, rad*.78, m)
    for i,d in enumerate(fib(46)):
        p = c + a*(d.z*length*.5) + (u*d.x + v*d.y)*rad*.82
        ball(p + rand_unit()*rad*.08, rad*random.uniform(.30,.42), m)

def chain(p, q, rad, m, n=4):
    for i in range(n+1): ball(p.lerp(q, i/n), rad, m)

def antibody(t1, t2, up, s=1.0):
    """t1,t2 = 兩個結合端；up = 由病毒指向外的方向"""
    up = up.normalized(); mid = (t1+t2)/2
    hinge = mid + up*(.66*s)
    side = (t2-t1).normalized(); thick = up.cross(side).normalized()
    for sgn, tip in ((-1,t1),(1,t2)):
        start = hinge + side*sgn*.11*s
        ax = tip - start; L = ax.length; a = ax.normalized()
        off = a.cross(thick).normalized()
        if off.dot(side)*sgn < 0: off = -off
        for f in (.33, .77):
            c = start + a*(L*f); ln = L*.42; r = .13*s
            domain(c - off*.08*s, a, ln, r, gold)
            domain(c + off*.11*s, a, ln, r*.93, gold2)
        chain(start, start + a*L*.2, .06*s, gold)
    for sgn in (-1,1):
        chain(hinge + side*sgn*.11*s, hinge + side*sgn*.08*s + up*.3*s, .065*s, gold)
        for f in (.36, .74):
            domain(hinge + up*(f*.95*s) + side*sgn*(.085+.06*f)*s + up*.06*s, up, .36*s, .135*s, gold)

cam_dir = Vector((0,-1,0.06)).normalized()
RIGHT = Vector((1,0,0)); UP = cam_dir.cross(RIGHT).normalized()
if UP.z < 0: UP = -UP
def spike(n):
    t = n.orthogonal().normalized(); b = n.cross(t); L = random.uniform(.52,.60)
    for k in range(9):
        f = k/8
        ball(n*(R+f*L) + rand_unit()*.012, .068-.012*math.sin(math.pi*f), stem)
    top = n*(R+L+.09); ph = random.random()*6.28
    for j in range(3):
        a = ph + j*2.094
        c = top + (t*math.cos(a)+b*math.sin(a))*.105
        ball(c, .115, head)
        for _ in range(14): ball(c+rand_unit()*.095, .048, head)
    return top + n*.11

# 主角抗體：Y 字平面朝向鏡頭，兩支手臂各抓一根棘突
BOUND = []
for ang, toward, s_ in ((158,.22,1.12), (207,.34,1.05), (24,.26,1.12), (-28,.30,1.05), (104,.18,.80), (-98,.55,.80)):
    a = math.radians(ang)
    d = (RIGHT*math.cos(a) + UP*math.sin(a) + cam_dir*toward).normalized()
    side = d.cross(cam_dir).normalized()
    BOUND.append((d, side, s_))
taken = []
for d, side, s_ in BOUND:
    n1, n2 = (d - side*.25).normalized(), (d + side*.25).normalized()
    t1, t2 = spike(n1), spike(n2); taken += [n1, n2]
    antibody(t1, t2, d, s_)
# 其餘棘突
for n in fib(78):
    n = (n + rand_unit()*.05).normalized()
    if all(n.angle(m) > .36 for m in taken) and all(n.angle(d) > .42 for d,_,_ in BOUND): spike(n)

# 遠近處尚未結合的抗體（景深模糊）
for pos, s in (((-6.6,3.0,2.6),1.0), ((6.9,4.0,-2.4),1.0), ((5.6,5.5,3.2),1.1), ((-6.0,6.0,-2.8),1.1),
               ((-4.0,-6.0,-2.3),.6), ((4.3,-6.5,2.4),.5)):
    p = Vector(pos); up = rand_unit(); up.y *= .3; up.normalize()
    side = up.orthogonal().normalized(); base = p - up*.5*s
    antibody(base - side*.48*s, base + side*.48*s, up, s)

# ── 燈光、背景、相機 ──
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
nt = w.node_tree; bg = nt.nodes['Background']
tc = nt.nodes.new('ShaderNodeTexCoord'); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3.2
rp = nt.nodes.new('ShaderNodeValToRGB')
rp.color_ramp.elements[0].position = .36; rp.color_ramp.elements[0].color = lin('0b1c18')
rp.color_ramp.elements[1].position = .72; rp.color_ramp.elements[1].color = lin('1f4a3e')
nt.links.new(tc.outputs['Generated'], no.inputs['Vector']); nt.links.new(no.outputs['Fac'], rp.inputs['Fac'])
nt.links.new(rp.outputs['Color'], bg.inputs['Color'])
def area(pos, col, power, size):
    l = bpy.data.lights.new('a','AREA'); l.energy = power; l.color = lin(col)[:3]; l.size = size
    o = bpy.data.objects.new('a', l); o.location = pos
    o.rotation_euler = (-Vector(pos)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-7,-8, 7), 'fff1d8', 1500, 5)
area(( 8,-6,-2), '8fd8ff', 420, 6)
area(( 6, 6, 5), '7ffff0', 2200, 3)
area((-7, 5,-4), 'ff9a5c', 900, 3)
cam = bpy.data.cameras.new('c'); cam.lens = 70
co = bpy.data.objects.new('c', cam); co.location = cam_dir*24.6; sc.collection.objects.link(co)
co.rotation_euler = (-co.location).to_track_quat('-Z','Y').to_euler(); sc.camera = co
cam.dof.use_dof = True; cam.dof.focus_distance = 24.6-2.5; cam.dof.aperture_fstop = .2
sc.render.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 5; sc.cycles.adaptive_threshold = .02
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1672, 941, pct
sc.view_settings.view_transform = 'Standard'
sc.render.filepath = out; sc.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True)
