"""Asexual-reproduction lesson: code-rendered pictures (2026-12-24). Original work: shapes, light and texture are
computed here from height maps; no photograph or reference picture is read.
  python3 tools/art/asexual_1224/render.py [starfish] [bread] [orange]   (from the repo root)
starfish.webp  sheet of FR x growth stages (COLS wide), each CELL px for 360 picture units, centre of the disc in the middle.
bread/orange   food blocks, 3 px per canvas unit, with TOP units of upper surface above the front face."""
import sys, pathlib
import numpy as np
from scipy.ndimage import gaussian_filter as blur, zoom
from PIL import Image
OUT = pathlib.Path(__file__).resolve().parents[3] / 'assets/biology/asexual_hand_1224_v1'
CELL, COLS, FR, UNITS = 600, 6, 24, 420
hexc = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float) / 255
sm = lambda a, b, x: (lambda u: u*u*(3-2*u))(np.clip((x-a)/(b-a), 0, 1))
mixc = lambda a, b, u: a*(1-u[..., None]) + b*u[..., None]

def noise(shape, s, rng):
    n = blur(rng.standard_normal((int(shape[0])+8, int(shape[1])+8)), s)[4:4+shape[0], 4:4+shape[1]]
    return n / (n.std()+1e-9)

def light(h, col, px, spec=.35, wrap=.35, shin=26, ao=9, aok=.05, amb=.34):
    """h in units, px = pixels per unit. Key light upper left, cool rim from the lower right."""
    gy, gx = np.gradient(h*px)
    n = np.dstack([-gx, -gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array([-.48, -.62, .62]); L /= np.linalg.norm(L); H = L+np.array([0, 0, 1.]); H /= np.linalg.norm(H)
    d = np.clip((n@L+wrap)/(1+wrap), 0, 1); s = np.clip(n@H, 0, 1)**shin
    occ = np.clip(1-aok*np.clip(blur(h, ao*px/2)-h, 0, 99), .35, 1)
    rim = np.clip(n@np.array([.62, .62, .12]), 0, 1)**2
    warm = np.array([1.0, .95, .86]); cool = np.array([.62, .82, .95])
    return np.clip(col*((amb+.86*d)*occ)[..., None]*warm + spec*(s*occ)[..., None]*warm + .13*rim[..., None]*cool, 0, 1)

def save(name, rgb, a, q=88):
    im = Image.fromarray((np.dstack([np.clip(rgb, 0, 1), np.clip(a, 0, 1)])*255).round().astype(np.uint8))
    im.save(OUT/name, quality=q, method=6); print(name, im.size, (OUT/name).stat().st_size//1024, 'KB')

# ── starfish: one old arm (index 0) keeps its size, disc and four arms regrow ──
BASE = -.35
def star(g, S):
    rng = np.random.default_rng(5); px = S/UNITS
    y, x = (np.mgrid[0:S, 0:S]+.5)/px - UNITS/2
    H = np.full((S, S), -9.); K = 5.; young = np.zeros((S, S)); red = np.zeros((S, S)); wound = np.zeros((S, S)); spines = []
    def join(H, h): m = np.clip(.5+.5*(H-h)/K, 0, 1); return H*m+h*(1-m)+K*m*(1-m)
    warp = noise((S, S), 9*px, np.random.default_rng(1))*1.3
    for i in range(5):
        r = np.random.default_rng(20+i)
        late = np.clip(g*1.15-(i % 2)*.1, 0, 1)
        L, W = (188., 31.) if i == 0 else (6+142*late, 9+20*g**.8)
        ang = BASE+i*2*np.pi/5; ca, sa = np.cos(ang), np.sin(ang); bend = [.055, -.10, .09, -.08, .11][i]
        u = x*ca+y*sa; v = -x*sa+y*ca; v = v-bend*np.clip(u, 0, 999)**2/max(L, 1); s = u/L
        w = lambda q: W*(1-.62*np.clip(q, 0, 1)**1.15)*np.sqrt(np.clip(1-np.clip(q, 0, 1)**7, 0, 1))
        rb = .20 if i == 0 else .02; cap = np.sqrt(np.clip(1-np.clip((rb-s-.02)/rb, 0, 1)**2, 0, 1)); ww = np.maximum(w(s)*(cap if i == 0 else 1), .4)+warp*.5*(1+(1-cap)*2.2*(i == 0))
        q = 1-(v/ww)**2; h = np.where(q > 0, np.sqrt(np.clip(q, 0, 1))*ww*.78, -9*np.clip(-q, 0, 1)); h = np.where((s < 0) | (s > 1), np.minimum(h, -9*sm(0, .06, np.maximum(-s, s-1))), h)
        # shallow crease along each side of the arm ridge
        h = h-1.3*np.exp(-((np.abs(v)/ww-.5)/.10)**2)*sm(.0, .15, s)*(h > 0)*(W/31)
        inside = (h > 0) & (s > .1); H = join(H, h)
        young = np.maximum(young, inside*(0 if i == 0 else 1)*(1-.55*g)); red = np.maximum(red, inside*sm(.72, 1.0, s))
        step = 8.4 if i == 0 else 4.6+3.2*g
        for row in (-.99, -.72, -.36, 0, .36, .72, .99):
            m = int(L*.96/step)
            for j in range(m):
                q0 = (j+.55+r.uniform(-.16, .16)+(abs(row) in (.36, .99))*.5)*step/L
                if (i == 0 and q0 < .13 and abs(row) > .3) or q0 > .97 or q0*L < 20*max(g, .55): continue
                uu = q0*L; vv = row*float(w(np.array(q0)))+bend*uu*uu/L
                rad = (2.75 if row == 0 else 2.25 if abs(row) < .9 else 2.5)*(1-.42*q0)*(1 if i == 0 else .45+.5*g)*r.uniform(.85, 1.15)
                spines.append((uu*ca-vv*sa, uu*sa+vv*ca, rad))
    rho = np.hypot(x, y); Rd = 21+18*g; a = np.arctan2(y, x)
    # at first the disc is only a torn wedge on the old arm
    away = np.cos(a-BASE); jag = 1+.10*np.sin(a*7+.6)+.06*np.sin(a*13)
    Re = Rd*(jag*(1-g)+g)*(1-(1-g)**3*.22*np.clip(-away, 0, 1))
    qd = 1-(rho/Re)**2; hd = np.where(qd > 0, np.sqrt(np.clip(qd, 0, 1))*Rd*(.62+.05*g), -9*np.clip(-qd, 0, 1)); H = join(H, hd)
    wound = np.clip(1-g*4, 0, 1)*sm(.45, .95, rho/Re)*sm(.25, -.45, away)*(rho < Re*1.12)
    for ring, n in ((.36, 6), (.68, 11)):
        for j in range(n):
            th = BASE+j*2*np.pi/n+ring; 
            if g < .25 and np.cos(th-BASE) < -.1: continue
            spines.append((ring*Rd*np.cos(th), ring*Rd*np.sin(th), 1.5+1.0*g))
    base = H.copy(); alpha = sm(-.5, .7, H); H = np.maximum(H, 0)
    fine = noise((S, S), .8*px, rng); mott = noise((S, S), 5*px, rng); H = H+.16*fine*(base > 0)
    pores = np.zeros((S, S)); hot = np.zeros((S, S)); skirt = np.zeros((S, S))
    for (sx, sy, rad) in spines:
        R = rad*2.5; x0, x1 = int((sx-R+UNITS/2)*px), int((sx+R+UNITS/2)*px)+2; y0, y1 = int((sy-R+UNITS/2)*px), int((sy+R+UNITS/2)*px)+2
        if x0 < 0 or y0 < 0 or x1 > S or y1 > S: continue
        k = (slice(y0, y1), slice(x0, x1)); d = np.hypot(x[k]-sx, y[k]-sy)/rad
        H[k] += np.where(d < 1, np.sqrt(np.clip(1-d*d, 0, 1))*rad*1.25, 0); hot[k] = np.maximum(hot[k], sm(1.05, .55, d))
        skirt[k] = np.maximum(skirt[k], np.exp(-((d-1.45)/.38)**2)); alpha[k] = np.maximum(alpha[k], sm(1.1, .85, d))
    p = np.random.default_rng(9)
    col = np.broadcast_to(hexc('#e2521f'), (S, S, 3)).copy()
    col = mixc(col, hexc('#f58a35'), np.clip(.35+.24*mott, 0, 1)*.8); col = mixc(col, hexc('#ffb066'), young*.55)
    col = mixc(col, hexc('#a81f33'), red*.75); col = mixc(col, hexc('#8f2418'), skirt*.55); col = mixc(col, hexc('#ffdcae'), hot*.86)
    col = mixc(col, hexc('#f7d2c0'), wound*.9)
    if g > .3:   # madreporite: pale sieve plate beside the centre
        mx, my = Rd*.42*np.cos(BASE+.63*2), Rd*.42*np.sin(BASE+.63*2); d = np.hypot(x-mx, y-my)/(4.4*g); k = sm(1.05, .8, d); H += k*1.1*(1+.25*np.sin(d*14)); col = mixc(col, hexc('#fff0d2'), k*.9)
    rgb = light(H, col, px, spec=.30, aok=.075, ao=7, amb=.30)
    edge = np.clip(1-blur(alpha, 3.2*px)*1.0, 0, 1); rgb = rgb*(1-.55*edge)[..., None]
    return rgb, alpha

def starfish():
    rows = FR//COLS; sheet = np.zeros((rows*CELL, COLS*CELL, 4), np.uint8)
    for f in range(FR):
        rgb, a = star(f/(FR-1), CELL*2); im = np.dstack([rgb*a[..., None], a]); im = im.reshape(CELL, 2, CELL, 2, 4).mean((1, 3)); al = np.maximum(im[..., 3:], 1e-4)
        im = np.dstack([im[..., :3]/al, im[..., 3]]); r, c = divmod(f, COLS); sheet[r*CELL:(r+1)*CELL, c*CELL:(c+1)*CELL] = (np.clip(im, 0, 1)*255).round(); print(f, end=' ', flush=True)
    Image.fromarray(sheet).save(OUT/'starfish.webp', quality=82, method=6); print((OUT/'starfish.webp').stat().st_size//1024, 'KB')

# ── food blocks ──
def block(W, Hh, TOP, seed, px=3):
    rng = np.random.default_rng(seed); w, h = W*px, Hh*px; y, x = (np.mgrid[0:h, 0:w]+.5)/px
    n1 = np.interp(np.arange(w)/px, np.linspace(0, W, 26), blur(rng.standard_normal(26), 1)*3.2); n2 = np.interp(np.arange(h)/px, np.linspace(0, Hh, 12), rng.standard_normal(12)*1.3)
    r = 12.; back = TOP*.0+2+n1*.25; dx = np.maximum(np.maximum(6+n2[:, None]-x, x-(W-6)-n2[:, None])+r, 0); dy = np.maximum(np.maximum(back-y, y-(Hh-6)-n1*.4)+r, 0)
    return rng, x, y, sm(.6, -.6, np.hypot(dx, dy)-r), TOP+n1*.55
def bread(name, W, seed):
    px, Hh, TOP = 3, 108, 20; rng, x, y, a, lip = block(W, Hh, TOP, seed)
    h = noise(x.shape, 2.2, rng)*.22+noise(x.shape, 7, rng)*.35; hole = np.zeros_like(h)
    for i in range(int(W*3.0)):
        cx, cy = rng.uniform(4, W-4), rng.uniform(3, Hh-8); R = min(.9+rng.gamma(1.25, 1.35), 9); top = cy < TOP; e = .42 if top else rng.uniform(.6, 1.0); t = 0 if top else rng.uniform(-.7, .7)
        k = (slice(max(0, int((cy-R*1.6)*px)), int((cy+R*1.6)*px)+1), slice(max(0, int((cx-R*1.6)*px)), int((cx+R*1.6)*px)+1)); X, Y = x[k]-cx, y[k]-cy
        d = np.hypot(X*np.cos(t)+Y*np.sin(t), (-X*np.sin(t)+Y*np.cos(t))/e)/R; wob = 1+.10*np.sin(np.arctan2(Y, X)*3+i); d = d/wob
        h[k] -= np.where(d < 1, np.clip(1-d*d, 0, 1)**1.2*R*.40, 0); h[k] += .22*np.exp(-((d-1.12)/.2)**2); hole[k] = np.maximum(hole[k], np.where(d < 1, (1-d**2)*min(1, R/4.2), 0))
    h = blur(h, 1.1)+noise(x.shape, 1.1, rng)*.05; hole = blur(hole, 1.2)
    front = sm(-1.5, 1.5, y-lip); crust = sm(Hh-20, Hh-9, y+noise(x.shape, 12, rng)*1.6)
    col = np.broadcast_to(hexc('#ecc98d'), x.shape+(3,)).copy(); col = mixc(col, hexc('#f8e3b6'), np.clip(.4+.3*noise(x.shape, 10, rng), 0, 1)); col = mixc(col, hexc('#a9713a'), hole*.62); col = mixc(col, hexc('#8a4a1c'), crust*.9)
    rgb = light(h*(1-.7*crust), col, px, spec=.04, aok=.10, ao=3.5, amb=.44)
    rgb *= (1.10-.30*front*sm(lip.min(), Hh, y)-.10*front)[..., None]; rgb *= (1-.35*sm(W*.72, W, x)*front)[..., None]; rgb *= (1-.4*np.exp(-((y-lip-2)/2.4)**2)*.6)[..., None]
    save(name, rgb, a)
def orange(name, W, seed):
    px, Hh, TOP = 3, 108, 20; rng, x, y, a, lip = block(W, Hh, TOP, seed)
    front = sm(-.8, .8, y-lip); dep = y-lip-noise(x.shape, 16, rng)*.5
    peel = sm(8.5, 7, dep); pith = sm(6.5, 9, dep)*sm(23, 20, dep+noise(x.shape, 9, rng)*.9); flesh = np.clip(1-peel-pith, 0, 1)
    # juice sacs: long drops pointing up to the peel, separated by thin walls
    cx = W/2; fx = (x-cx)/(1+.0035*(Hh-y))/8.2+cx; fy = y/30.; best = np.full(x.shape, 9.); sec = np.full(x.shape, 9.); tone = np.zeros(x.shape)
    gx, gy = np.floor(fx), np.floor(fy); jt = np.random.default_rng(seed+3).random((700, 40, 3))
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            X, Y = gx+i, gy+j; q = jt[(X.astype(int)) % 700, (Y.astype(int)) % 40]; d = np.hypot(fx-X-q[..., 0], (fy-Y-q[..., 1])*1.05); m = d < best
            sec = np.where(m, best, np.minimum(sec, d)); tone = np.where(m, q[..., 2], tone); best = np.where(m, d, best)
    cellw = sec-best; sac = blur(sm(.02, .26, cellw), 1.2)
    seg = np.zeros_like(x)
    for m in np.linspace(-.15, 1.15, 5 if W > 200 else 4): seg = np.maximum(seg, np.exp(-((x-(W*m+(m-.5)*(y-40)*.35))/1.5)**2))
    h = np.zeros_like(x); h += flesh*blur(np.sqrt(np.clip(1-(1-np.clip(cellw/.55, 0, 1))**2, 0, 1)), 2.6)*3.0*(1-seg); h += (1-front)*(6*np.sin(np.clip(y/lip, 0, 1)*1.6)); h += noise(x.shape, 3, rng)*.16*pith
    dim = np.zeros_like(x)
    for i in range(int(W*2.1)):
        px0, py0 = rng.uniform(2, W-2), rng.uniform(1, TOP); R = rng.uniform(.8, 1.5); d = np.hypot(x-px0, (y-py0)/.5)/R; dim = np.maximum(dim, np.exp(-d*d*1.4))
    for i in range(int(W*.55)):   # oil glands cut open in the front edge of the peel
        px0 = rng.uniform(3, W-3); j = int(px0*px); d = np.hypot(x-px0, y-lip[j]-rng.uniform(2.6, 5))/rng.uniform(1.0, 1.8); dim = np.maximum(dim, .8*np.exp(-d*d*1.6))
    h -= dim*1.1*(1-flesh)
    c1 = mixc(np.broadcast_to(hexc('#f58a12'), x.shape+(3,)).copy(), hexc('#ffb52e'), np.clip(.4+.3*noise(x.shape, 9, rng), 0, 1)); c1 = mixc(c1, hexc('#b9520a'), dim*.55)
    c2 = np.broadcast_to(hexc('#fff0cf'), x.shape+(3,)); c3 = mixc(mixc(np.broadcast_to(hexc('#ff9d1e'), x.shape+(3,)).copy(), hexc('#ffc551'), tone), hexc('#fff0c4'), np.maximum((1-sac)*.55, seg*.92))
    col = c1*peel[..., None]+c2*pith[..., None]+c3*flesh[..., None]; col /= np.maximum(peel+pith+flesh, .2)[..., None]
    rgb = light(h, col, px, spec=.30, aok=.10, ao=3, amb=.38, shin=34); rgb *= (1.08-.34*front*sm(lip.min(), Hh, y))[..., None]; rgb *= (1-.35*sm(W*.72, W, x)*front)[..., None]
    save(name, rgb, a)
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); want = sys.argv[1:] or ['starfish', 'bread', 'orange']
    if 'starfish' in want: starfish()
    if 'bread' in want: bread('bread.webp', 256, 4); bread('breadSmall.webp', 176, 8)
    if 'orange' in want: orange('orange.webp', 256, 4); orange('orangeSmall.webp', 176, 8)
