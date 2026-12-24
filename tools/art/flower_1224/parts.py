"""Shared flower parts, so every picture in the lesson shows the same blossom."""
from kit import *
ROSE=['#5f1238','#a93a68','#e2779f','#f8b3c8','#ffdfe7','#fff7f5']
GREEN=['#12310f','#2f6426','#63993d','#a0cb62','#d9efa0']
LEAF=['#0f2d14','#27582a','#4b8a3a','#86b956','#cfe996']
CREAM=['#57602a','#a3a95a','#dcdc98','#f3f1c9','#fffdee']
CUT=['#46621f','#8fae4b','#cddb8b','#eff3c4','#fffff0']
OVU=['#7a5a34','#c79d68','#eed3a4','#fbeccf','#fffaf0']
FIL=['#7a2d4d','#cf86a0','#f3c3cf','#fdeaea','#ffffff']
GOLD=['#5a2c04','#a9640c','#eaa821','#ffd95a','#fff6bd']
POL=['#7a4206','#d08a15','#fccf3f','#fff0a0','#fffdf0']
DARK=['#0c1c0a','#1f3714','#3e5a22','#6f8b3e','#a5ba68']
S=(3,5,7,.5)

def veins(u,v,X,Y,seed=0,n=9):
    """Fan of forking petal veins: 0..1 darkness, fine towards the margin."""
    w=v+.05*(noise(X,Y,46,seed)-.5)+.02*(noise(X,Y,13,seed+1)-.5);out=0
    for k,(a,m,th) in enumerate([(0,n,.055),(.24,n*2,.07),(.52,n*4,.10)]):
        d=np.abs(np.mod(w*m+.5*(k>0),1)-.5)*2;d=1-d
        out=np.maximum(out,(1-sstep(th*.4,th*2.2,1-np.abs(np.mod(w*m,1)-.5)*2 if k==0 else d))*sstep(a-.02,a+.16,u)*(1-.35*k)*(1-.5*sstep(.72,1.,u)))
    return out
def petal_shade(seed=0,tone=1.,deep=0.,glow=.0,cols=ROSE,n=9,edgeglow=.10):
    def f(q):
        u,v,X,Y=q['u'],(q['v']-.5)*2,q['X'],q['Y'];ve=veins(u,v,X,Y,seed,n);e,_=tissue(X,Y,3.4,seed=seed+3)
        relief=ni.gaussian_filter(ve,1.2)*-1.5+ni.gaussian_filter(e,.8)*.34+noise(X,Y,11,seed+6)*1.6
        N=bump(q['N'],relief,.55)
        ao=q['cavity'](34,.62)*q['cavity'](11,.45)
        c=light(N,cols,wrap=.36,spec=.12,gloss=16,rim=.30,ao=ao*tone,bounce=.12)
        base=(1-sstep(.0,.42,u))                                   # deep rose throat
        c=lerp(c,c*np.array([.86,.34,.52],np.float32),clip(base*.95+deep))
        c=lerp(c,c*np.array([.93,.62,.74],np.float32),ve*.55)
        blush=sstep(.55,1.,np.maximum(np.abs(v),u))*noise(X,Y,60,seed+9);c=lerp(c,c*np.array([1.,.80,.88],np.float32),blush*.5)
        c=c+glow*np.array([1.,.42,.55],np.float32)*(sstep(.25,.8,u)*(1-ve*.5)*q['cavity'](30,.3))[...,None]*.5   # light coming through
        ed=1-sstep(.0,.035,np.minimum(1-np.abs(v),(1-u)*1.2));c=c+ed[...,None]*edgeglow*2
        if q['back'].any(): c=np.where(q['back'][...,None],lerp(c,c*np.array([.97,.80,.87],np.float32),np.ones_like(u)*.8),c)
        return clip(c)
    return f
def petal(A,spine,width,across,cup=.35,ruffle=7,seed=0,shadow=(4,8,12,.55),notch=.03,roll=(0,0),blunt=.36,shade=None,wave=1.,**kw):
    """spine: [x,y,z] base→tip; width: half-width along it; across: 3-D direction of the +v edge (one, or one per point).
    Veins fan out to the whole margin; blunt sets how round the tip is; roll curls the -v / +v margin over (radians)."""
    n=(320,260);L=resample(spline(spine),n[0]);t=np.linspace(0,1,n[0]);W=ni.gaussian_filter1d(np.interp(t,np.linspace(0,1,len(width)),width),10,mode='nearest')
    B=np.asarray(across,float);B=np.repeat(B[None],n[0],0) if B.ndim==1 else np.stack([np.interp(t,np.linspace(0,1,len(B)),B[:,i]) for i in range(3)],-1)
    T=np.gradient(L,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);B=B-T*(B*T).sum(1,keepdims=True);B/=np.linalg.norm(B,axis=1,keepdims=True);Nn=np.cross(T,B);Nn*=np.where(Nn[:,2:3]<0,-1,1)
    ph=np.random.default_rng(seed).uniform(0,6.28,8)
    def fn(U,V):
        v=(V-.5)*2;av=np.abs(v);Lm=1-blunt+blunt*np.sqrt(clip(1-av**2.7))-notch*np.exp(-(v/.13)**2)+.016*wave*np.sin(v*8+ph[4])*sstep(0,.5,1-av)
        s=U*Lm;g=lambda a:np.interp(s,t,a);w=g(W);ac,no=v.copy(),np.zeros_like(v)
        for sg,th in ((-1,roll[0]),(1,roll[1])):
            if not th: continue
            k0=.60;e=clip((av-k0)/(1-k0));an=th*e*sstep(.12,.5,U);m=(v*sg>k0);R=(1-k0)/th
            ac=np.where(m,sg*(k0+np.where(an>1e-3,R*np.sin(an),(av-k0))),ac);no=np.where(m,R*(1-np.cos(an)),no)
        rim=np.maximum(av**3,sstep(.70,1,U));ruf=ruffle*rim*sstep(.2,.8,U)*(np.sin(s*13+ph[0]+v*2.6)+.55*np.sin(s*23+ph[1]-v*4))+ruffle*.8*sstep(.3,1,U)*np.sin(v*5.2+ph[2]+s*3)
        off=w*(cup*v*v+no)+ruf
        return [g(L[:,i])+g(B[:,i])*w*ac+g(Nn[:,i])*off+g(T[:,i])*ruffle*.35*rim*np.sin(v*11+ph[3]) for i in range(3)]
    A.surface(fn,shade or petal_shade(seed,**kw),n=n,shadow=shadow)

def pollen(A,x,y,r,spec=.5): A.ball(x,y,r,r*.94,POL,shadow=(.6,1.1,1.2,.55),spec=spec,gloss=18)
def anther(A,x,y,ang=0.,s=1.,seed=0,dust=16,cols=GOLD):
    """Two-lobed anther (each lobe split along its length), pollen on the split. ang: lean of the long axis."""
    r=np.random.default_rng(seed);c,q=np.cos(ang),np.sin(ang);a,b=9.6*s,17.5*s
    def at(u,v): return x+u*c-v*q,y+u*q+v*c
    A.ball(*at(0,1*s),4*s,14*s,GREEN[1:],rot=ang,shadow=(2,4,5,.6))
    def tex(N,u,v,X,Y):
        side=sg;crease=np.exp(-((u-.18*side)/.13)**2)*(1-v*v)
        n2=ni.gaussian_filter(np.random.default_rng(seed+7).random(u.shape).astype(np.float32),1.7);n2=(n2-n2.mean())/(n2.std()+1e-6)
        M=bump(N,-crease*5*s*1.2+n2*.32,.9);C=light(M,cols,spec=.35,gloss=20,rim=.5,wrap=.32)
        return lerp(C,C*np.array([.66,.42,.25],np.float32),clip(crease*1.1))
    for sg in (-1,1): A.ball(*at(sg*7.0*s,0),a*.80,b,cols,rot=ang+sg*.07,shadow=(1.5,3,4,.55),tex=tex)
    for i in range(dust):
        sg=r.choice([-1,1]);v=r.uniform(-.82,.86)*b;u=sg*7.*s+sg*1.5*s+r.normal(0,1.5*s);pollen(A,*at(u,v),r.uniform(1.4,2.3)*s**.5)
def stamen(A,pts,ang=None,s=1.,w=(9,6.4,4.6),seed=0,cols=FIL,dim=1.,dust=16,shadow=(5,6,7,.42)):
    cols_=cols if dim==1 else ['#%02x%02x%02x'%tuple((hexrgb(h)*255*dim).astype(int)) for h in cols]
    def sh(q):
        c=light(q['N'],cols_,spec=.30,rim=.4,wrap=.4);b=1-sstep(.0,.42,q['u']);return lerp(c,c*np.array([.92,.55,.66],np.float32),b*.9)
    L=spline(pts);A.tube(pts,w,cols_,shade=sh,shadow=shadow)
    if ang is None: ang=np.arctan2(L[-1,0]-L[-9,0],-(L[-1,1]-L[-9,1]))
    gold=GOLD if dim==1 else ['#%02x%02x%02x'%tuple((hexrgb(h)*255*(.5+.5*dim)).astype(int)) for h in GOLD]
    anther(A,pts[-1][0]+np.sin(ang)*8*s,pts[-1][1]-np.cos(ang)*8*s,ang,s,seed,dust,gold)
def papillae(A,x,y,rx,ry,n,r,seed=0,cols=None,drops=True):
    """Dome of sticky papillae, wet on top."""
    g=np.random.default_rng(seed);cols=cols or ['#4e6a22','#93ad43','#d5de82','#f7f6c0','#fffff2'];P=[]
    for i in range(n*14):
        a,q=g.uniform(0,6.283),np.sqrt(g.uniform(0,1));px,py=x+np.cos(a)*q*rx,y+np.sin(a)*q*ry
        if all(np.hypot(px-u,py-v)>r*1.25 for u,v in P):P.append((px,py))
        if len(P)>=n:break
    for px,py in sorted(P,key=lambda p:-abs(p[0]-x)/rx*.6+p[1]/ry*.0+((p[1]-y)/ry)): 
        k=g.uniform(.85,1.15);A.ball(px,py,r*k,r*k*1.08,cols,shadow=(r*.15,r*.35,r*.6,.5),spec=.7,gloss=26)
def offset_poly(L,w): 
    T=np.gradient(L,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;w=np.asarray(w)[:,None]/2;N=np.stack([-T[:,1],T[:,0]],-1)
    return np.concatenate([L+N*w,(L-N*w)[::-1]])
def ovule_section(A,x,y,R,rot=0.,stalk=None,seed=0,cells=True):
    """Cut anatropous ovule, micropyle at the top (rot turns it): two integuments, nucellus, embryo sac."""
    c,q=np.cos(rot),np.sin(rot)
    def tr(P): P=np.asarray(P,float)*R;return np.stack([x+P[:,0]*c-P[:,1]*q,y+P[:,0]*q+P[:,1]*c],-1)
    def horseshoe(ro,ri,gap,top): # open at top
        a=np.linspace(-np.pi/2+gap,1.5*np.pi-gap,120);o=np.stack([np.cos(a)*ro[0],np.sin(a)*ro[1]],-1);b=np.linspace(-np.pi/2+gap*1.35,1.5*np.pi-gap*1.35,120);i=np.stack([np.cos(b)*ri[0],np.sin(b)*ri[1]],-1)
        return np.concatenate([o,i[::-1]])
    cs=dict(size=R*.085,seed=seed+1)
    A.ball(x,y,R*.80,R*1.0,OVU,rot=rot,shadow=(R*.06,R*.12,R*.18,.75),spec=.1)
    A.slab(tr(horseshoe((.80,1.0),(.60,.80),.16,0)),['#6d4a20','#c0935a','#ecd19d','#fbeed0','#fffaf0'],edge=R*.09,cells=cs if cells else None,cellk=.7,shadow=(R*.02,R*.05,R*.08,.5))
    A.slab(tr(horseshoe((.59,.79),(.46,.65),.20,0)),['#5c5a1e','#a9a34a','#dcd587','#f6f1c0','#fffef0'],edge=R*.07,cells=dict(size=R*.07,seed=seed+2) if cells else None,cellk=.7,shadow=(R*.02,R*.04,R*.06,.5))
    A.slab(tr(ellipse(0,.03,.455,.645)),['#8a6a3c','#d5b27a','#f4dfb4','#fdf3da','#ffffff'],edge=R*.12,cells=dict(size=R*.075,seed=seed+3) if cells else None,cellk=.6,shadow=(0,R*.03,R*.05,.45))
    A.slab(tr(ellipse(0,.03,.26,.42)),['#a55a72','#dc98a4','#f8d2cf','#fff0e8','#ffffff'],edge=R*.16,shadow=(R*.01,R*.02,R*.05,.4),spec=.3)
    e=tr([[0,-.22]])[0];A.ball(e[0],e[1],R*.085,R*.10,['#8a1f4d','#d8588a','#f79bbd','#ffd6e2','#ffffff'],rot=rot,shadow=(0,R*.02,R*.04,.45))
