"""Painting kit for the flower lesson. Original art, computed from hand-written shapes (no source image is read).

Everything is lit from the upper left. Three ways to paint:
  surface(fn)  a curved 3-D sheet or tube given as P(u,v) -> x,y,z   (petals, filaments, leaves)
  slab(poly)   a flat cut face with a rounded edge and relief       (cut ovary, cut cup)
  ball(...)    a plump ellipsoid                                    (ovules, pollen, papillae)
Units are picture px; K is the working scale, pictures are saved at half of it.
"""
import numpy as np
from scipy import ndimage as ni
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw
unit=lambda v:v/np.linalg.norm(v)
LIGHT=unit(np.array([-.50,-.62,.62])); HALF=unit(LIGHT+np.array([0,0,1.])); BOUNCE=unit(np.array([.7,.55,.35]))
hexrgb=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
clip=lambda x,a=0.,b=1.:np.clip(x,a,b)
def sstep(a,b,x): t=clip((x-a)/(b-a)); return t*t*(3-2*t)
def ramp(v,cols):
    c=np.stack([hexrgb(h) for h in cols]);x=np.linspace(0,1,len(cols))
    return np.stack([np.interp(v,x,c[:,i]) for i in range(3)],-1).astype(np.float32)
def lerp(a,b,t): return a+(b-a)*t[...,None]
def spline(pts,n=40):
    p=np.asarray(pts,float);out=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(len(p)-1,i+2)];u=np.linspace(0,1,n,endpoint=False)[:,None]
        out.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u**2+(3*b-a-3*c+d)*u**3))
    return np.concatenate(out+[p[-1:]])
def closed(pts,n=16):
    p=np.asarray(pts,float);m=len(p);out=[]
    for i in range(m):
        a,b,c,d=p[i-1],p[i],p[(i+1)%m],p[(i+2)%m];u=np.linspace(0,1,n,endpoint=False)[:,None]
        out.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u**2+(3*b-a-3*c+d)*u**3))
    return np.concatenate(out)
def resample(line,n):
    q=np.asarray(line,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(q[:,:2],axis=0).T))];t=np.linspace(0,d[-1],n)
    return np.stack([np.interp(t,d,q[:,i]) for i in range(q.shape[1])],-1)
def ellipse(x,y,rx,ry,rot=0,n=90):
    a=np.linspace(0,2*np.pi,n,endpoint=False);u,v=np.cos(a)*rx,np.sin(a)*ry;c,s=np.cos(rot),np.sin(rot)
    return np.stack([x+u*c-v*s,y+u*s+v*c],-1)

def light(N,cols,wrap=.35,spec=.25,gloss=28,rim=.35,ao=None,bounce=.10):
    """Ramp shading: the light level picks a colour from dark to light, so shadows stay rich, never grey."""
    d=N@LIGHT.astype(np.float32);v=clip((d+wrap)/(1+wrap));v=.06+.94*v
    v=v*(1-rim*clip(1-N[...,2])**2)+bounce*clip(N@BOUNCE.astype(np.float32))
    if ao is not None: v=v*ao
    c=ramp(clip(v),cols)
    if spec: c=c+spec*(clip(N@HALF.astype(np.float32))**gloss)[...,None]*np.array([1,.98,.92],np.float32)
    return c
def bump(N,h,k):
    gy,gx=np.gradient(h);M=N.copy();M[...,0]-=gx*k;M[...,1]-=gy*k
    return M/np.linalg.norm(M,axis=-1,keepdims=True)
_noise={}
def noise(X,Y,s,seed=0):
    """Smooth value noise, 0..1, feature size s (units)."""
    if seed not in _noise:_noise[seed]=np.random.default_rng(seed).random((257,257)).astype(np.float32)
    return ni.map_coordinates(_noise[seed],[np.mod(Y/s,256),np.mod(X/s,256)],order=1,mode='wrap')
def tissue(X,Y,size,stretch=1.,ang=0.,seed=1,jit=.38):
    """Packed cells: returns e (0 on a wall .. ~1 mid-cell), a random number per cell."""
    r=np.random.default_rng(seed);c,s=np.cos(ang),np.sin(ang);U=(X*c+Y*s)/(size*stretch);V=(-X*s+Y*c)/size
    u0,u1,v0,v1=U.min()-2,U.max()+2,V.min()-2,V.max()+2
    gv=np.arange(v0,v1,.866);P=[]
    for i,q in enumerate(gv):
        gu=np.arange(u0,u1,1.)+(i%2)*.5;P.append(np.stack([gu+r.uniform(-jit,jit,len(gu)),q+r.uniform(-jit,jit,len(gu))],-1))
    P=np.concatenate(P);d,i=cKDTree(P).query(np.stack([U.ravel(),V.ravel()],-1),k=2,workers=-1)
    return clip((d[:,1]-d[:,0])/.62).reshape(X.shape).astype(np.float32),r.random(len(P))[i[:,0]].reshape(X.shape).astype(np.float32)

import os
DRAFT=int(os.environ.get("DRAFT","0"))
class Art:
    def __init__(s,w,h,k=4):
        if DRAFT:k=DRAFT
        s.w,s.h,s.k=w,h,k;s.rgb=np.zeros((h*k,w*k,3),np.float32);s.a=np.zeros((h*k,w*k),np.float32)
    def grid(s,box,pad=0):
        k=s.k;x0=max(0,int((box[0]-pad)*k));y0=max(0,int((box[1]-pad)*k));x1=min(s.w*k,int((box[2]+pad)*k)+1);y1=min(s.h*k,int((box[3]+pad)*k)+1)
        Y,X=np.mgrid[y0:y1,x0:x1].astype(np.float32);return x0,y0,x1,y1,(X+.5)/k,(Y+.5)/k
    def over(s,x0,y0,rgb,a,shadow=None):
        h,w=a.shape
        if shadow:
            dx,dy,bl,st=shadow;k=s.k;p=int((bl*2.2+max(abs(dx),abs(dy)))*k)
            X0,Y0,X1,Y1=max(0,x0-p),max(0,y0-p),min(s.w*k,x0+w+p),min(s.h*k,y0+h+p)
            m=np.zeros((Y1-Y0,X1-X0),np.float32);m[y0-Y0:y0-Y0+h,x0-X0:x0-X0+w]=a;q=max(1,int(bl*k/6))
            sm=ni.gaussian_filter(m[::q,::q],bl*k/q/1.6);sm=ni.shift(sm,(dy*k/q,dx*k/q),order=1)
            yy=np.arange(m.shape[0])/q;xx=np.arange(m.shape[1])/q
            sm=ni.map_coordinates(sm,np.meshgrid(yy,xx,indexing='ij'),order=1,mode='nearest')
            t=s.rgb[Y0:Y1,X0:X1];d=clip(sm*st)[...,None];t*=1-d*np.array([.80,.92,.86],np.float32)
        t=s.rgb[y0:y0+h,x0:x0+w];al=s.a[y0:y0+h,x0:x0+w];b=a[...,None];t[:]=clip(rgb)*b+t*(1-b);al[:]=a+al*(1-a)
    # ── curved sheets and tubes ──
    def surface(s,fn,shade,n=(260,200),shadow=None,ss=1.5):
        U,V=np.meshgrid(np.linspace(0,1,n[0]),np.linspace(0,1,n[1]),indexing='ij');P=np.stack(fn(U,V),-1).astype(np.float32)
        du=np.gradient(P,axis=0);dv=np.gradient(P,axis=1);N=np.cross(du,dv);N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9
        k=s.k;x0=max(0,int(np.floor(P[...,0].min()*k))-2);x1=min(s.w*k,int(np.ceil(P[...,0].max()*k))+3);y0=max(0,int(np.floor(P[...,1].min()*k))-2);y1=min(s.h*k,int(np.ceil(P[...,1].max()*k))+3)
        W,H=x1-x0,y1-y0
        mu=int(np.percentile(np.hypot(du[...,0],du[...,1]),99.5)*(n[0]-1)*k*ss)+8;mv=int(np.percentile(np.hypot(dv[...,0],dv[...,1]),99.5)*(n[1]-1)*k*ss)+8
        zb=np.full(W*H,-1e9,np.float32);ib=np.zeros((W*H,2),np.float32)
        vs=np.linspace(0,n[1]-1,mv,dtype=np.float32);step=max(1,3_000_000//mv)
        for a in range(0,mu,step):
            us=np.linspace(0,n[0]-1,mu,dtype=np.float32)[a:a+step];g=np.meshgrid(us,vs,indexing='ij');g=[g[0].ravel(),g[1].ravel()]
            x,y,z=[ni.map_coordinates(P[...,i],g,order=1) for i in range(3)]
            ix=np.floor(x*k).astype(np.int64)-x0;iy=np.floor(y*k).astype(np.int64)-y0;ok=(ix>=0)&(iy>=0)&(ix<W)&(iy<H);j=(iy*W+ix)[ok];z=z[ok]
            o=np.argsort(z,kind='stable');j=j[o];z=z[o];gu=g[0][ok][o];gv=g[1][ok][o]
            last=np.zeros(W*H,np.int64)-1;last[j]=np.arange(len(j));hit=np.nonzero(last>=0)[0];l=last[hit];w=z[l]>zb[hit]
            zb[hit[w]]=z[l][w];ib[hit[w],0]=gu[l][w];ib[hit[w],1]=gv[l][w]
        m=(zb>-1e8).reshape(H,W);g=[ib[:,0],ib[:,1]]
        Np=np.stack([ni.map_coordinates(N[...,i],g,order=1) for i in range(3)],-1).reshape(H,W,3);Np/=np.linalg.norm(Np,axis=-1,keepdims=True)+1e-9
        back=Np[...,2]<0;Np[back]*=-1
        z=np.where(m,zb.reshape(H,W),0)
        def cavity(r,amt):
            q=max(1,int(r*k/5));mm=m[::q,::q].astype(np.float32);g_=lambda a:ni.gaussian_filter(a,r*k/q)
            zz=g_(z[::q,::q]*mm)/(g_(mm)+1e-4);yy,xx=np.mgrid[0:H,0:W];zz=ni.map_coordinates(zz,[yy/q,xx/q],order=1,mode='nearest');return 1-amt*clip((zz-z)/(r*1.2))
        Y,X=np.mgrid[y0:y1,x0:x1].astype(np.float32)
        r=shade(dict(u=ib[:,0].reshape(H,W)/(n[0]-1),v=ib[:,1].reshape(H,W)/(n[1]-1),N=Np,back=back,z=z,m=m,X=(X+.5)/k,Y=(Y+.5)/k,cavity=cavity,k=k))
        rgb,al=r if isinstance(r,tuple) else (r,1.)
        s.over(x0,y0,rgb,(m*al).astype(np.float32),shadow)
    def tube(s,pts,w,cols,shadow=None,spec=.3,shade=None,flat=1.,ao=None,n=None):
        """Round stalk along pts ([x,y] or [x,y,z]); w: width at the points or a pair."""
        L=resample(spline([list(p)+[0]*(3-len(p)) for p in pts]),n or 220);t=np.linspace(0,1,len(L))
        W=np.interp(t,np.linspace(0,1,len(w)),w)/2;T=np.gradient(L,axis=0);T/=np.linalg.norm(T[:,:2],axis=1,keepdims=True)+1e-9
        def fn(U,V):
            th=(V-.5)*np.pi*.998;ww=W[:,None]
            return L[:,0:1]+T[:,1:2]*np.sin(th)*ww*-1,L[:,1:2]+T[:,0:1]*np.sin(th)*ww,L[:,2:3]+np.cos(th)*ww*flat
        s.surface(fn,shade or (lambda q:light(q['N'],cols,spec=spec,ao=None if ao is None else ao(q['u']))),n=(len(L),40),shadow=shadow)
    # ── flat cut faces with relief ──
    def slab(s,poly,cols,edge=6,depth=1.,cells=None,cellk=1.,shadow=None,tex=None,spec=.18,hole=None,wrap=.35,ao=None,rim=.35,outline=.5,alpha=1.,wall=.24):
        poly=np.asarray(poly,float);x0,y0,x1,y1,X,Y=s.grid((*poly.min(0),*poly.max(0)),2)
        im=Image.new('L',(x1-x0,y1-y0));d=ImageDraw.Draw(im);d.polygon([(px*s.k-x0,py*s.k-y0) for px,py in poly],fill=255)
        for h in hole or []: d.polygon([(px*s.k-x0,py*s.k-y0) for px,py in np.asarray(h)],fill=0)
        m=np.asarray(im)>0;D=ni.distance_transform_edt(np.pad(m,1))[1:-1,1:-1].astype(np.float32)/s.k
        t=clip(D/edge);h=edge*depth*np.sqrt(1-(1-t)**2+1e-6)*s.k;h=ni.gaussian_filter(h,max(.8,edge*s.k*.10))
        gy,gx=np.gradient(h);N=np.stack([-gx,-gy,np.ones_like(h)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
        e=idv=None
        if cells is not None:
            e,idv=tissue(X,Y,**cells);dome=np.sqrt(clip(e*1.5));N=bump(N,ni.gaussian_filter(dome,max(.7,cells['size']*s.k*.05)),cellk*cells['size']*s.k*.26)
        a=np.ones_like(D) if ao is None else ao(X,Y,D)
        if e is not None: a=a*(1-wall+wall*sstep(.0,.30,e))*(1-wall*.3+wall*.5*idv)
        c=light(N,cols,wrap=wrap,spec=spec,rim=rim,ao=a)
        if tex: c=tex(c,X,Y,D,e,idv)
        if outline: c=c*(1-outline*(1-sstep(0,1.6,D)))[...,None]
        s.over(x0,y0,c,m.astype(np.float32)*alpha,shadow);return x0,y0,X,Y,D,m
    def ball(s,x,y,rx,ry,cols,rot=0.,shadow=None,spec=.45,gloss=30,tex=None,wrap=.3,rim=.45,alpha=1.,h=None):
        R=max(rx,ry);x0,y0,x1,y1,X,Y=s.grid((x-R,y-R,x+R,y+R),1);c,q=np.cos(rot),np.sin(rot);u=((X-x)*c+(Y-y)*q)/rx;v=(-(X-x)*q+(Y-y)*c)/ry
        r2=u*u+v*v;m=r2<1;z=np.sqrt(clip(1-r2)+1e-4);a,b=u/rx,v/ry;H=(h or min(rx,ry));N=np.stack([a*c-b*q,a*q+b*c,z/H],-1).astype(np.float32);N/=np.linalg.norm(N,axis=-1,keepdims=True)
        if tex is None: rgb=light(N,cols,wrap=wrap,spec=spec,gloss=gloss,rim=rim)
        else: rgb=tex(N,u,v,X,Y)
        s.over(x0,y0,rgb,m.astype(np.float32)*alpha,shadow)
    def glaze(s,poly,col,a,blur=6,mode='mul',inside=None):
        """Soft shade or glow over what is already painted."""
        poly=np.asarray(poly,float);x0,y0,x1,y1,X,Y=s.grid((*poly.min(0),*poly.max(0)),blur*2.5)
        im=Image.new('L',(x1-x0,y1-y0));ImageDraw.Draw(im).polygon([(px*s.k-x0,py*s.k-y0) for px,py in poly],fill=255)
        m=ni.gaussian_filter(np.asarray(im,np.float32)/255,blur*s.k/2)
        if inside is not None:
            jm=Image.new('L',(x1-x0,y1-y0));ImageDraw.Draw(jm).polygon([(px*s.k-x0,py*s.k-y0) for px,py in np.asarray(inside)],fill=255);m=m*(np.asarray(jm)>0)
        t=s.rgb[y0:y1,x0:x1];m=(m*a)[...,None];c=hexrgb(col)
        if mode=='mul': t*=1-m*(1-c)
        else: t+=(1-t)*c*m*(s.a[y0:y1,x0:x1][...,None])
    def save(s,path,div=2,q=93):
        if DRAFT:div=1
        h,w=s.a.shape;c=s.rgb.reshape(h//div,div,w//div,div,3).mean((1,3));a=s.a.reshape(h//div,div,w//div,div).mean((1,3))
        c=np.where(a[...,None]>1e-3,c/np.maximum(a[...,None],1e-3),0);out=Image.fromarray((clip(np.dstack([c,a]))*255+.5).astype(np.uint8),'RGBA')
        out.save(path,quality=q,method=5) if str(path).endswith('webp') else out.save(path);print(path,out.size)
