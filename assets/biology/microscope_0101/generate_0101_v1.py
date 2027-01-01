"""顯微鏡課標本底圖產生器（numpy／scipy／Pillow）。用法：python3 generate_0101_v1.py plant algae diatoms cards glyph anim"""
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter as G
import os
OUT=os.environ.get('OUT_DIR',os.path.join(os.path.dirname(os.path.abspath(__file__)),''))
os.makedirs(OUT,exist_ok=True)
SS=2
class Img:
    """transmission image; W,H output px, s = px per specimen unit, (cx,cy)=centre in units"""
    def __init__(o,W,H,s,cx=0,cy=0):
        o.W,o.H,o.s,o.cx,o.cy=W*SS,H*SS,s*SS,cx,cy
        o.T=np.ones((o.H,o.W,3),np.float32)
    def grid(o):
        y,x=np.mgrid[0:o.H,0:o.W].astype(np.float32)
        return (x-o.W/2)/o.s+o.cx,(y-o.H/2)/o.s+o.cy
    def patch(o,x,y,r):
        px,py=(x-o.cx)*o.s+o.W/2,(y-o.cy)*o.s+o.H/2; R=r*o.s+3
        x0,x1=int(max(0,px-R)),int(min(o.W,px+R+1)); y0,y1=int(max(0,py-R)),int(min(o.H,py+R+1))
        if x1<=x0 or y1<=y0: return None
        Y,X=np.mgrid[y0:y1,x0:x1].astype(np.float32)
        return (slice(y0,y1),slice(x0,x1)),(X-px)/o.s,(Y-py)/o.s
    def mul(o,sl,a,col):  # a: 0..1 coverage, col: transmission colour
        o.T[sl]*=1-a[...,None]*(1-np.array(col,np.float32))
    def save(o,name,q=80,noise=.012,seed=1):
        if name.startswith('card_') and 'cork' not in name:
            X,Y=o.grid(); d=np.hypot(X/(o.W/o.s/2),Y/(o.H/o.s/2)); o.T*=(np.array([.97,.965,.90],np.float32))*(1-.34*smooth(.45,1.45,d))[...,None]
        t=o.T.reshape(o.H//SS,SS,o.W//SS,SS,3).mean((1,3))
        rng=np.random.default_rng(seed)
        n=G(rng.normal(size=t.shape[:2]),.9)*noise*1.8
        t=t*(1+n[...,None])
        a=np.clip(t*.90,0,1)   # white level .90, head-room for bright halos
        Image.fromarray((a*255+.5).astype(np.uint8)).save(OUT+name,quality=q)
        print(name,os.path.getsize(OUT+name)//1024,'KB')
def smooth(e0,e1,x):
    t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)
def noise2(shape,scale,seed):
    rng=np.random.default_rng(seed); h,w=shape
    n=rng.normal(size=(max(3,int(h/scale)+3),max(3,int(w/scale)+3)))
    im=Image.fromarray(n.astype(np.float32)).resize((w,h),Image.BICUBIC); return np.asarray(im)

# ---------- brick-like polygon tissue ----------
def lattice(px,py,ext,seed,jx=.16,jy=.14):
    rng=np.random.default_rng(seed); n=int(ext/min(px,py))+4; pts={}
    for r in range(-n,n+1):
        for c in range(-n,n+1):
            a,b,d=rng.normal(size=3)
            if r==0 and c==0:a=b=0
            pts[r,c]=((c+(r%2)*.46)*px+np.clip(a,-1.5,1.5)*px*jx, r*py+np.clip(b,-1.5,1.5)*py*jy)
    return pts,n
def voronoi(X,Y,pts,px,py,n):
    """distance to nearest wall + cell id"""
    r0=np.round(Y/py).astype(int); 
    d1=np.full(X.shape,1e9,np.float32);d2=d1.copy();P1=np.zeros(X.shape+(2,),np.float32);
    R=2*n+1; tab=np.zeros((R,R,2),np.float32)
    for (r,c),p in pts.items(): tab[r+n,c+n]=p
    cand=[]
    for dr in(-1,0,1):
        r=r0+dr; c0=np.round(X/px-(r%2)*.46).astype(int)
        for dc in(-2,-1,0,1,2):
            q=tab[np.clip(r+n,0,R-1),np.clip(c0+dc+n,0,R-1)]
            cand.append(q)
    asp=px/py
    for q in cand:
        d=(X-q[...,0])**2+((Y-q[...,1])*asp)**2
        m=d<d1; P1[m]=q[m]; d1=np.where(m,d,d1)
    wall=np.full(X.shape,1e9,np.float32)
    acc=np.zeros(X.shape,np.float32)
    for q in cand:
        ax=q-P1; same=(np.abs(ax).sum(-1)<1e-6)
        nx,ny=ax[...,0],ax[...,1]*asp; L=np.sqrt(nx*nx+ny*ny)+1e-6
        # perpendicular bisector distance in stretched space, converted roughly back
        mx,my=(q[...,0]+P1[...,0])/2,(q[...,1]+P1[...,1])/2*asp
        d=((mx-X)*nx+(my-Y*asp)*ny)/L
        gy=ny/L*asp; gx=nx/L; d=d/np.sqrt(gx*gx+gy*gy+1e-9)
        acc+=np.where(same,0,np.exp(-np.clip(d,-1,60)*2.2))
        wall=np.where(same,wall,np.minimum(wall,d))
    wall=np.minimum(wall,-np.log(np.maximum(acc,1e-12))/2.2)  # soft-min => rounded corners
    return wall,P1

def plant(W,H,s,name,cx=0,cy=0):
    I=Img(W,H,s,cx,cy); X,Y=I.grid(); PX,PY=17,11.5
    ext=max(W,H)/s/2+20+abs(cx)
    pts,n=lattice(PX,PY,ext,7)
    # slightly wavy walls
    X2=X+.35*np.sin(Y*.31+1)+.22*np.sin(X*.5+Y*.23); Y2=Y+.3*np.sin(X*.27)+.18*np.sin(Y*.6+X*.4)
    w,P=voronoi(X2,Y2,pts,PX,PY,n)
    # second cell layer below, defocused
    pts2,n2=lattice(PX*.8,PY*.85,ext,31); w2,_=voronoi(X2+5,Y2+4,pts2,PX*.8,PY*.85,n2)
    lay=1-.17*np.exp(-(w2/.5)**2); lay=G(lay,.55*I.s); I.T*=(1-(1-lay)[...,None]*np.array([.9,.55,1.0]))
    # cytoplasm tint
    tint=.10+.05*noise2(X.shape,2.6*I.s,3)*.4; I.T*=1-tint[...,None]*np.array([1.05,.30,1.55])
    # cytoplasm layer next to the wall (denser)
    c=np.exp(-((w-.75)/.55)**2)*.13; I.T*=1-c[...,None]*np.array([.9,.35,1.2])
    # wall: two dark refractive lines with a bright middle, plus halo
    wall=np.exp(-((w-.30)/.13)**2)*.62+np.exp(-(w/.16)**2)*.12
    halo=np.exp(-((w-.62)/.14)**2)*.07
    I.T*=1-wall[...,None]*np.array([.86,.70,1.0]); I.T*=1+halo[...,None]
    rng=np.random.default_rng(5)
    for (r,cc),(x0,y0) in pts.items():
        if abs(x0-cx)>W/s/2+14 or abs(y0-cy)>H/s/2+12: rng.random(8); continue
        rg=np.random.default_rng((r+500)*2000+cc+900)
        # nucleus: pale, slightly darker rim, one nucleolus
        a=rg.uniform(-.6,.6)+(np.pi if rg.random()<.5 else 0)
        if r==0 and cc==0:a=.55
        nx,ny=x0+np.cos(a)*PX*.27,y0+np.sin(a)*PY*.24
        p=I.patch(nx,ny,2.2)
        if p:
            sl,u,v=p; d=np.hypot(u/1.45,v/1.2)
            gran=1+.25*np.sin(u*9+rg.random()*6)*np.sin(v*8)
            I.mul(sl,smooth(1.04,.9,d)*.24*gran,[.80,.72,.62]); I.mul(sl,np.exp(-((d-1)/.09)**2)*.40,[.45,.42,.35])
            I.T[sl]*=1+(np.exp(-((d-1.17)/.09)**2)*.06)[...,None]
            d2=np.hypot(u-.3,v+.15)/.36; I.mul(sl,smooth(1.1,.8,d2)*.5,[.55,.45,.40])
        # chloroplasts hug the wall, a few face-on over the vacuole
        N=rg.integers(20,28); placed=[]
        for k in range(N*6):
            if len(placed)>=N:break
            t=rg.uniform(0,2*np.pi); edge=rg.random()<.8
            f=.80+rg.uniform(-.06,.05) if edge else rg.uniform(.1,.62)
            ux,uy=np.cos(t),np.sin(t); m=max(abs(ux)/(PX*.5),abs(uy)/(PY*.5))**-1*.92+.0
            m=(abs(ux/(PX*.47))**5+abs(uy/(PY*.47))**5)**(-1/5)
            x,y=x0+ux*m*f,y0+uy*m*f
            if any((x-a)**2+(y-b)**2<1.35 for a,b in placed) or (x-nx)**2+(y-ny)**2<3.4:continue
            gx_=int((x-cx)*I.s+I.W/2); gy_=int((y-cy)*I.s+I.H/2)
            if 0<=gx_<I.W and 0<=gy_<I.H and (w[gy_,gx_]<1.0 or np.hypot(*(P[gy_,gx_]-np.array([x0,y0])))>.01): continue
            placed.append((x,y))
            rr=rg.uniform(.60,.78); 
            wa=np.arctan2((abs(uy)/(PY*.47))**4*np.sign(uy)/PY,(abs(ux)/(PX*.47))**4*np.sign(ux)/PX)
            ang=wa+np.pi/2+rg.uniform(-.3,.3); el=.62 if edge else rg.uniform(.82,1)
            p=I.patch(x,y,1.25); 
            if not p:continue
            sl,u,v=p; q,qq=u*np.cos(ang)+v*np.sin(ang),-u*np.sin(ang)+v*np.cos(ang)
            d=np.hypot(q/rr,qq/(rr*el))
            gr=1+.13*np.sin(q*9+k)*np.sin(qq*7.3+q*4+2*k)+.10*np.sin(q*17.7-qq*8.1+3*k)*np.cos(qq*15.1+q*6.3+k)+.06*np.sin(q*27+qq*19+k*5)
            g=rg.uniform(.9,1.1)
            # soft contact shadow / halo
            I.T[sl]*=1+(np.exp(-((d-1.22)/.13)**2)*.07)[...,None]
            I.mul(sl,np.clip(smooth(1.05,.84,d)*.88*gr,0,1),[.36*g,.62*g,.16*g])
            I.mul(sl,np.exp(-((d-.93)/.12)**2)*.42,[.35,.52,.28])
            hl=np.exp(-(((q+.18*rr)/(.35*rr))**2+((qq+.2*rr)/(.3*rr))**2)); I.T[sl]*=1+(hl*.22)[...,None]
    I.save(name)

# ---------- Volvox-like colonies ----------
ALG=[(0,0,20),(-48,-32,13),(49,25,16),(-37,47,9),(34,-45,11),(88,-28,14),(-90,18,15),(12,88,12),(-14,-86,10),(-74,-74,11),(80,74,9)]
def fib(N,seed):
    i=np.arange(N)+.5; rng=np.random.default_rng(seed)
    z=1-2*i/N; ph=i*2.399963; r=np.sqrt(1-z*z)
    P=np.stack([r*np.cos(ph),r*np.sin(ph),z],1)+rng.normal(size=(N,3))*.018*np.sqrt(700/N)
    P/=np.linalg.norm(P,axis=1)[:,None]
    a,b=rng.uniform(0,6.28,2); ca,sa,cb,sb=np.cos(a),np.sin(a),np.cos(b),np.sin(b)
    return P@np.array([[ca,-sa,0],[sa,ca,0],[0,0,1]])@np.array([[1,0,0],[0,cb,-sb],[0,sb,cb]])
def colony(I,x,y,r,seed,N=None,mini=False,fade=1):
    if N is None:N=int(300+20*r)
    P=fib(N,seed); p=I.patch(x,y,r*1.12)
    if not p:return
    sl,u,v=p; d=np.hypot(u,v)/r
    # gelatinous sphere: thicker optical path near limb
    I.mul(sl,smooth(1.01,.985,d)*(.10+.10*np.clip(d,0,1)**6)*fade,[.62,.86,.36])
    I.mul(sl,np.exp(-((d-1.0)/(.010 if not mini else .03))**2)*.42*fade,[.42,.60,.28]); I.T[sl]*=1+(np.exp(-((d-1.028)/.014)**2)*.06)[...,None]
    # back hemisphere (out of focus): draw into temp & blur
    def cells(sub,sharp):
        for k,(a,b,c) in enumerate(sub):
            cr=(.46 if not mini else r*.062)*(1 if sharp else 1.25)
            q=I.patch(x+a*r*.985,y+b*r*.985,cr*2.3)
            if not q:continue
            s2,uu,vv=q
            # foreshorten toward the limb
            rad=np.hypot(a,b)+1e-6; f=max(.42,abs(c)**.6); er=(uu*a+vv*b)/rad; et=(-uu*b+vv*a)/rad
            dd=np.hypot(er/f,et)/cr
            if sharp:
                I.T[s2]*=1+(np.exp(-((dd-1.35)/.2)**2)*.07*fade)[...,None]
                I.mul(s2,smooth(1.12,.82,dd)*.86*fade,[.34,.60,.16])
                I.mul(s2,np.exp(-((dd-.88)/.16)**2)*.4*fade,[.35,.50,.25])
                if not mini:
                    hx=np.exp(-((er+.12)**2+(et+.1)**2)/(.15**2)); I.T[s2]*=1+(hx*.45)[...,None]
                    I.mul(s2,np.exp(-((er-.26)**2+(et-.12)**2)/(.055**2))*.85,[.80,.30,.16])
            else: I.mul(s2,np.exp(-(dd/1.0)**2)*.30*fade,[.45,.68,.25])
    cells(P[P[:,2]<=0],False)
    return P
def strands(I,x,y,r,P):
    F=P[P[:,2]>.05]
    from scipy.spatial import cKDTree
    t=cKDTree(F); 
    lim=2.25*np.sqrt(4/len(P))*1.0
    for i,j in t.query_pairs(lim):
        a,b=F[i,:2]*r*.985,F[j,:2]*r*.985; m=(a+b)/2; L=np.linalg.norm(a-b)
        q=I.patch(x+m[0],y+m[1],L/2+.1)
        if not q:continue
        s2,u,v=q; e=(b-a)/L; al=u*e[0]+v*e[1]; pe=-u*e[1]+v*e[0]
        I.mul(s2,np.exp(-(pe/.045)**2)*(np.abs(al)<L/2)*.30,[.5,.66,.35])
def algae(W,H,s,name,items=ALG,cx=0,cy=0,bg=True):
    I=Img(W,H,s,cx,cy)
    if bg: debris(I,W/s/2+10,11,26)
    for k,(x,y,r) in enumerate(items):
        P=colony(I,x,y,r,k+3)
        if P is None:continue
        # daughter colonies inside
        for m,(a,b,z) in enumerate([(-.32,-.2,.23),(.3,.24,.18),(-.16,.4,.12)]):
            X0,Y0,R0=x+a*r,y+b*r,z*r; p=I.patch(X0,Y0,R0*1.3)
            if not p:continue
            sl,u,v=p; d=np.hypot(u,v)/R0
            I.mul(sl,smooth(1.03,.95,d)*(.46+.18*d**4),[.44,.70,.22])
            Q=colony(I,X0,Y0,R0,50+k*5+m,N=170,mini=True)
            for a2,b2,c2 in Q[Q[:,2]>0]:
                cr=R0*.062; q=I.patch(X0+a2*R0*.96,Y0+b2*R0*.96,cr*2)
                if q:
                    s2,uu,vv=q; dd=np.hypot(uu,vv)/cr; I.mul(s2,smooth(1.15,.7,dd)*.72,[.36,.56,.18])
        strands(I,x,y,r,P)
        F=P[P[:,2]>0]
        for a,b,c in F:
            cr=.46; q=I.patch(x+a*r*.985,y+b*r*.985,cr*2.3)
            if not q:continue
            s2,uu,vv=q; rad=np.hypot(a,b)+1e-6; f=max(.45,c**.6); er=(uu*a+vv*b)/rad; et=(-uu*b+vv*a)/rad; dd=np.hypot(er/f,et)/cr
            I.T[s2]*=1+(np.exp(-((dd-1.4)/.2)**2)*.08)[...,None]
            I.mul(s2,smooth(1.12,.82,dd)*.88,[.32,.58,.15]); I.mul(s2,np.exp(-((dd-.88)/.16)**2)*.4,[.35,.50,.25])
            I.T[s2]*=1+(np.exp(-((er+.12)**2+(et+.1)**2)/(.15**2))*.45)[...,None]
            I.mul(s2,np.exp(-((er-.24)**2+(et-.12)**2)/(.06**2))*.85,[.80,.30,.16])
    I.save(name)
def debris(I,ext,seed,n,sc=1):
    rng=np.random.default_rng(seed)
    for k in range(n):
        x,y=rng.uniform(-ext,ext,2); r=rng.uniform(.25,1.1)*sc; a=rng.uniform(0,3.14); el=rng.uniform(.35,1)
        p=I.patch(x,y,r*2.4)
        if not p:continue
        sl,u,v=p; q,w=u*np.cos(a)+v*np.sin(a),-u*np.sin(a)+v*np.cos(a); th=np.arctan2(w,q)
        d=np.hypot(q,w/el)/(r*(1+.16*np.sin(3*th+k)+.1*np.sin(5*th+2*k)))
        I.mul(sl,np.exp(-(d/.9)**4)*rng.uniform(.10,.26),[.62,.58,.40]); I.mul(sl,np.exp(-((d-1)/.13)**2)*.22,[.5,.5,.42])

# ---------- diatoms ----------
DIA=[(0,0,10,1,0),(-25,20,13,0,.65),(26,-14,15,0,-.4),(-38,-29,9,1,0),(40,35,8,1,0),(4,40,14,0,1.25),(-58,4,12,0,.25),(8,-46,8,1,0),
 (66,-42,11,0,1.0),(72,8,9,1,0),(-70,-52,10,0,-.8),(-66,46,8,1,0),(-24,74,12,0,-.2),(40,76,11,1,0),(-22,-80,13,0,.35),(38,-82,9,1,0),(92,40,12,0,-1.1),(-98,-12,9,1,0),(76,80,10,0,.5),(-92,78,12,0,1.1)]
def disc(I,x,y,r,seed):
    p=I.patch(x,y,r*1.15)
    if not p:return
    sl,u,v=p; d=np.hypot(u,v)/r; th=np.arctan2(v,u); rng=np.random.default_rng(seed)
    ins=smooth(1.005,.985,d)
    I.mul(sl,ins*(.20+.07*np.sin(u*1.1/r*3+seed)),[.86,.70,.34])
    # areolae in rings; count grows with radius (rows of pores)
    ring=22; rho=d*ring; k=np.round(rho); 
    n=np.maximum(6,np.round(k*2*np.pi*.98)); ph=(th/(2*np.pi)*n+ (k*.5)%1)
    dr=(rho-k); dt=(ph-np.round(ph))*2*np.pi*k/n
    pore=np.exp(-((dr**2+dt**2)/.115))*(d<.86)*(k>1)
    I.T[sl]*=(1+pore*.24)[...,None]
    mesh=(1-np.exp(-((dr**2+dt**2)/.17)))*(d<.875)*smooth(.02,.1,d)
    I.mul(sl,mesh*.44,[.66,.46,.17])
    # radial thickening ribs
    rib=np.exp(-((np.abs(((th/(2*np.pi)*24)%1)-.5)*2*np.pi*d*22/24)/.30)**2)*(d<.87)*(d>.2); I.mul(sl,rib*.20,[.5,.36,.16])
    # rim
    I.mul(sl,smooth(.865,.885,d)*ins*.42,[.62,.44,.18])
    st=(.5+.5*np.cos(th*110))*smooth(.885,.9,d)*smooth(.985,.965,d); I.mul(sl,st*.55,[.5,.36,.17])
    for rr,wd,am in((.875,.010,.65),(.988,.012,.85)): I.mul(sl,np.exp(-((d-rr)/wd)**2)*am,[.34,.25,.12])
    I.T[sl]*=1+(np.exp(-((d-1.03)/.014)**2)*.09)[...,None]
    I.mul(sl,np.exp(-(d/.055)**2)*.5,[.4,.3,.15])
    # golden-brown chloroplast remains
    for j in range(9):
        a,b=rng.uniform(0,6.28),rng.uniform(.25,.74); q=np.hypot(u-a*0-np.cos(a)*b*r,v-np.sin(a)*b*r)/(r*rng.uniform(.06,.10))
        I.mul(sl,np.exp(-q**4)*.42,[.80,.56,.16])
def boat(I,x,y,r,a,seed):
    p=I.patch(x,y,r*1.1)
    if not p:return
    sl,u0,v0=p; u=(u0*np.cos(a)+v0*np.sin(a))/r; v=(-u0*np.sin(a)+v0*np.cos(a))/r
    hw=.235*np.clip(1-np.abs(u)**2.15,0,1)**.92*(1+.0*u)+1e-4
    e=np.abs(v)/hw; inside=(np.abs(u)<1)
    # distance to outline (approx, in r)
    sl2=np.abs(np.gradient(hw,axis=1)*0)
    grad=np.sqrt(1+ (.235*2.15*np.abs(u)**1.15)**2); dist=(hw-np.abs(v))/grad
    ins=smooth(-.004,.006,dist)*inside
    I.mul(sl,ins*.22,[.88,.72,.36])
    # two plate-like golden chloroplasts lengthwise
    for sg in(1,-1):
        c=np.exp(-((v-sg*hw*.58)/(hw*.30+1e-3))**4)*(np.abs(u)<.78)*smooth(.80,.66,np.abs(u)); I.mul(sl,c*ins*.40,[.84,.62,.20])
    # striae slightly radiate at the centre
    ph=(u+np.abs(v)*np.sign(u)*-.35*np.exp(-np.abs(u)*2.2))*46
    axial=.022+.030*np.exp(-(u/.07)**2)
    stm=smooth(axial,axial+.012,np.abs(v))*smooth(.016,.028,dist)*inside
    line=.5-.5*np.cos(ph*2*np.pi); dots=.72+.28*np.cos(np.abs(v)*2*np.pi*70)
    I.mul(sl,line*dots*stm*.62,[.48,.33,.13]); I.T[sl]*=1+((1-line)*stm*.07)[...,None]
    # raphe + nodules
    rap=np.exp(-(v/.0085)**2)*(np.abs(u)<.93)*(np.abs(u)>.035); I.mul(sl,rap*.85,[.35,.25,.12])
    I.T[sl]*=1+(np.exp(-((np.abs(v)-.019)/.008)**2)*(np.abs(u)<.9)*.10)[...,None]
    I.mul(sl,np.exp(-((u/.035)**2+(v/.022)**2))*.35,[.6,.45,.22])
    for t in(-.95,.95): I.mul(sl,np.exp(-(((u-t)/.018)**2+(v/.014)**2))*.7,[.4,.3,.15])
    I.mul(sl,np.exp(-((dist-.006)/.0085)**2)*inside*.9,[.32,.23,.11])
    I.T[sl]*=1+(np.exp(-((dist+.02)/.011)**2)*.09*(np.abs(u)<1.02))[...,None]
def diatoms(W,H,s,name,items=DIA,cx=0,cy=0,bg=True):
    I=Img(W,H,s,cx,cy)
    if bg: debris(I,W/s/2+10,21,60)
    for k,(x,y,r,dsc,a) in enumerate(items): (disc(I,x,y,r,k) if dsc else boat(I,x,y,r,a,k))
    I.save(name)

def cork(W,H,s,name):
    I=Img(W,H,s); X,Y=I.grid(); PX,PY=15,10.5
    pts,n=lattice(PX,PY,W/s/2+20,19,.09,.10)
    X2=X+.7*np.sin(Y*.18)+.3*np.sin(Y*.7+X*.2); Y2=Y+1.1*np.sin(X*.06+1)+.3*np.sin(X*.45)
    w,P=voronoi(X2,Y2,pts,PX,PY,n)
    h=np.abs(np.sin(P[...,0]*12.99+P[...,1]*78.2)*43758.5)%1
    I.T*=np.array([.93,.80,.58],np.float32)*(.90+.12*h)[...,None]
    I.T*=(1+.035*noise2(X.shape,1.6*I.s,5)+.02*noise2(X.shape,.35*I.s,8))[...,None]
    # shadow cast by the thick wall on the upper-left side, giving a box-like depth
    gy,gx=np.gradient(G(w,.25*I.s)); g=np.hypot(gx,gy)+1e-6; lit=(gx*.6+gy*.8)/g
    dep=np.exp(-w/1.5); I.T*=1-(dep*(.36+.26*lit))[...,None]*np.array([.75,.95,1.1])
    thick=.62+.10*noise2(X.shape,5*I.s,9)
    m=smooth(thick+.12,thick-.10,w); 
    wallc=np.array([.60,.37,.17],np.float32)*(1+.16*noise2(X.shape,.8*I.s,12))[...,None]
    I.T=I.T*(1-m[...,None])+wallc*m[...,None]
    I.T*=1-(np.exp(-((w-thick)/.12)**2)*.45)[...,None]
    I.T*=1+(np.exp(-(w/.15)**2)*.28)[...,None]
    I.T*=1-.28*smooth(.55,1.05,np.hypot(X/(W/s/2),Y/(H/s/2)))[...,None]
    I.save(name,noise=.02)

# printed glyph sprites (ink on clear film)
def glyph(name,W,H,s,fn):
    big=Image.new('L',(W,H),0); fn(ImageDraw.Draw(big),W,H,s)
    a=np.asarray(big,np.float32)/255; rng=np.random.default_rng(4)
    a=G(a,1.6)+.10*G(rng.normal(size=a.shape),2.4)*2.4*(G(a,4)>.02)
    e=smooth(.40,.60,a); pores=G(rng.normal(size=a.shape),1.5)*3; big_=G(rng.normal(size=a.shape),9)*18
    ink=e*(.93+.05*np.clip(big_,-1,1)-.32*smooth(1.25,1.9,pores))
    spat=smooth(.56,.64,G(rng.normal(size=a.shape),1.7)*2.1)*np.clip(G(a,16)*1.3,0,1)*.0
    al=np.clip(ink+spat,0,1)
    o=np.zeros(a.shape+(4,),np.uint8); o[...,:3]=[38,33,40]; o[...,3]=al*255
    Image.fromarray(o).save(OUT+name,quality=82,method=6); print(name,os.path.getsize(OUT+name)//1024,'KB')
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
def ltr(ch):
    def f(d,W,H,s):
        ft=ImageFont.truetype(FONT,int(24*s)); b=d.textbbox((0,0),ch,font=ft)
        d.text((W/2-(b[0]+b[2])/2,H/2-(b[1]+b[3])/2),ch,font=ft,fill=255)
    return f
def seg7(d,W,H,s):
    u=8.6*s; seg=[(0,0,1,0),(1,0,1,1),(1,1,1,2),(0,2,1,2),(0,1,0,2),(0,0,0,1),(0,1,1,1)]
    D={'2':[0,1,6,4,3],'5':[0,5,6,2,3],'0':[0,1,2,3,4,5]}; t=.085*u; g=.05*u
    for dg,x in(('2',-2.2),('5',-.2),('0',1.2)):
        for n in D[dg]:
            a,b,c,e=seg[n]; x1,y1,x2,y2=W/2+(a+x)*u,H/2+(b-1)*u,W/2+(c+x)*u,H/2+(e-1)*u
            if y1==y2: P=[(x1+g,y1),(x1+g+t,y1-t),(x2-g-t,y1-t),(x2-g,y1),(x2-g-t,y1+t),(x1+g+t,y1+t)]
            else: P=[(x1,y1+g),(x1+t,y1+g+t),(x1+t,y2-g-t),(x1,y2-g),(x1-t,y2-g-t),(x1-t,y1+g+t)]
            d.polygon(P,fill=255)
    for y in(-.4,.4): r=.10*u; d.ellipse([W/2-.62*u-r,H/2+y*u-r,W/2-.62*u+r,H/2+y*u+r],fill=255)

def go(k):
    N=1024
    for o in(4,10,40):
        s=o/4*2.7*1.6
        if k=='plant':plant(N,N,s,f'plant_{o}.jpg')
        if k=='algae':algae(N,N,s,f'algae_{o}.jpg')
        if k=='diatoms':diatoms(N,N,s,f'diatoms_{o}.jpg')
    if k=='cards':
        algae(1200,900,1200/54,'card_algae.jpg',[(0,0,18.5)],bg=False)
        diatoms(1200,900,1200/60,'card_diatoms.jpg',[(-14,-8,11.5,1,0),(14,-9,15,0,-.62),(-11,13.2,12,0,.28),(15.5,11.5,8,1,0)],bg=False)
        cork(1200,900,1200/112,'card_cork.jpg')
    if k=='anim': diatoms(1200,1200,1200/330,'anim_wide.jpg',DIA+[(x*1.0,y,r,t,a) for x,y,r,t,a in [(120,-60,12,0,.4),(-130,40,10,1,0),(130,20,9,1,0),(-120,-90,13,0,-.5),(110,110,11,1,0),(-60,120,12,0,.9),(20,130,10,1,0),(60,-130,13,0,.1),(-50,-130,9,1,0),(-140,120,9,1,0),(145,-130,12,0,1.2)]])
    if k=='glyph':
        glyph('glyph_F.webp',1024,1024,1024/28,ltr('F')); glyph('glyph_b.webp',1024,1024,1024/28,ltr('b')); glyph('glyph_digital.webp',1536,768,1536/44,seg7)
for k in sys.argv[1:]: go(k)
