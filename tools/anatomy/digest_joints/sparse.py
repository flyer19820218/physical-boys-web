from lib import *
from ducts import smin
from skimage.measure import marching_cubes
import fast_simplification
def network(groups,h,slab=10.,extra=None,pad=2.5):
    """groups: list of (tubes, first_k, [k per tube]) evaluated in order; hard min inside a tube, smooth union between tubes.
    Slabs share lattice planes, so the surface stays sealed after welding."""
    allp=np.vstack([c for c,k in groups]);lo=(allp[:,:3]-allp[:,3:]).min(0)-3;hi=(allp[:,:3]+allp[:,3:]).max(0)+3
    nx=int(np.ceil((hi[0]-lo[0])/h));m=int(slab/h);Vs=[];Fs=[];off=0
    for i0 in range(0,nx,m):
        i1=min(nx,i0+m);x0=lo[0]+i0*h;x1=lo[0]+i1*h
        rr=allp[:,3];near=allp[(allp[:,0]+rr>x0-pad-2)&(allp[:,0]-rr<x1+pad+2)]
        if not len(near): continue
        a=np.array([i0,*np.floor(((near[:,1:3]-near[:,3:]).min(0)-pad-1.5-lo[1:])/h)]).astype(int);b=np.array([i1,*np.ceil(((near[:,1:3]+near[:,3:]).max(0)+pad+1.5-lo[1:])/h)]).astype(int)+1
        D_=np.full(b-a,6.,np.float32)
        def region(p,q,r):
            i=np.maximum(a,np.floor((np.minimum(p,q)-r-lo)/h).astype(int));j=np.minimum(b,np.ceil((np.maximum(p,q)+r-lo)/h).astype(int)+1);return i,j
        for C,k in groups:
            I,Jx=region(C[:,:3].min(0),C[:,:3].max(0),C[:,3].max()+pad)
            if (Jx<=I).any(): continue
            loc=np.full(Jx-I,6.,np.float32)
            for p,q in zip(C[:-1],C[1:]):
                i,j=region(p[:3],q[:3],max(p[3],q[3])+pad*.8)
                if (j<=i).any(): continue
                g=[np.arange(i[c],j[c],dtype=np.float32)*h+lo[c]-p[c] for c in range(3)];e=(q-p)[:3]
                X=g[0][:,None,None];Y=g[1][None,:,None];Z_=g[2][None,None,:]
                t=np.clip((X*e[0]+Y*e[1]+Z_*e[2])/max(e@e,1e-9),0,1).astype(np.float32)
                d=np.sqrt((X-t*e[0])**2+(Y-t*e[1])**2+(Z_-t*e[2])**2)-(p[3]+t*(q[3]-p[3]))
                s=tuple(slice(i[c]-I[c],j[c]-I[c]) for c in range(3));loc[s]=np.minimum(loc[s],d)
            s=tuple(slice(I[c]-a[c],Jx[c]-a[c]) for c in range(3));D_[s]=smin(D_[s],loc,k)
        for fn,(bl,bh),k in extra or []:
            i,j=region(np.array(bl),np.array(bh),0)
            if (j<=i).any(): continue
            g=np.stack(np.meshgrid(*[np.arange(i[c],j[c])*h+lo[c] for c in range(3)],indexing='ij'),-1).reshape(-1,3)
            s=tuple(slice(i[c]-a[c],j[c]-a[c]) for c in range(3));D_[s]=smin(D_[s],fn(g).reshape(j-i).astype(np.float32),k)
        if D_.min()>=0 or D_.max()<=0: continue
        V,F,_,_=marching_cubes(D_,0,spacing=(h,)*3,gradient_direction='descent');V=V+lo+a*h;Vs.append(V);Fs.append(F.astype(int)+off);off+=len(V)
    V,F=weld(np.vstack(Vs).astype(float),np.vstack(Fs),tol=h*1e-3)
    return V,F
def shrink(V,F,n):
    for _ in range(4):
        v,f=fast_simplification.simplify(V.astype(np.float32),F.astype(np.int32),target_count=n,agg=5,lossless=False);V,F=v.astype(float),f.astype(int)
        if len(F)<=n*1.1: break
    return V,F
def organ_sdf(V,F):
    V,F=cap(V,F) if len(oloop(F)) else (V,F);F=F.astype(np.int64)
    return lambda P: igl.signed_distance(np.asarray(P,float),V,F,sign_type=igl.SIGNED_DISTANCE_TYPE_FAST_WINDING_NUMBER)[0]
