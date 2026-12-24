from lib import *
import pickle
from scipy.ndimage import gaussian_filter1d as gf
P0=np.array(json.load(open(D+'loops.json')))
def reloft(V,F,sides=15,step=3.4,trim=20):
    """rebuild the free small bowel on its own centre line. On the inside of a
    tight bend the wall is held back before the centre of curvature, so rings never cross."""
    O=load(D+'bowel.glb')[0]['small'][0];T=cKDTree(P0);d,i=T.query(O)
    r=np.array([np.median(d[np.abs(i-k)<=1]) if (np.abs(i-k)<=1).sum()>5 else np.nan for k in range(len(P0))]);ok=np.isfinite(r);r=np.interp(np.arange(len(r)),np.where(ok)[0],r[ok])
    # inner-bend vertices sit too close; use the upper part of the ring there
    r75=np.array([np.percentile(d[np.abs(i-k)<=1],65) if (np.abs(i-k)<=1).sum()>5 else np.nan for k in range(len(P0))]);r=np.where(np.isfinite(r75),r75,r);r=gf(r,3.5)
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P0,axis=0),axis=1))];n=int(s[-1]/.8);u=np.linspace(0,s[-1],n)
    from scipy.interpolate import CubicSpline
    C=CubicSpline(s,P0)(u);e=C.copy();C=gf(C,4.6,axis=0,mode='nearest');w=np.clip(np.minimum(u,u[-1]-u)/14,0,1)[:,None];C=e*(1-w)+C*w;R=np.interp(u,s,r);end=np.clip((np.minimum(u,u[-1]-u)-16)/8,0,1)
    for _ in range(500):      # ease hairpins that are tighter than the bowel itself
        t=np.gradient(C,axis=0);l=np.linalg.norm(t,axis=1);t/=l[:,None];kp=np.linalg.norm(gf(np.gradient(t,axis=0)/l[:,None],1.5,axis=0),axis=1)
        w=gf(np.clip((kp-(.2 if _<110 else .3))/.1,0,1),5)*end
        if (kp*end).max()<(.29 if _<110 else .33): break
        C=C+.5*w[:,None]*(gf(C,3,axis=0,mode='nearest')-C)
    print('eased',_, 'shift',np.linalg.norm(C-e,axis=1).max().round(1))
    t=np.gradient(C,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];ds=np.linalg.norm(np.gradient(C,axis=0),axis=1);k=np.gradient(t,axis=0)/ds[:,None];k=gf(k,3.2,axis=0)
    print('len',s[-1].round(),'r',R.min().round(1),R.max().round(1),'max kappa',np.linalg.norm(k,axis=1).max().round(2))
    a=np.cross(t[0],[.2,.5,.8]);a/=np.linalg.norm(a);rings=[];ph=np.arange(sides)*2*np.pi/sides;m=int(round(step/(u[1]-u[0])));idx=[]
    A=[]
    for q in range(n):
        a=a-t[q]*(a@t[q]);a/=np.linalg.norm(a);A.append(a)
    keep=[q for q in range(0,n,m) if trim<u[q]<u[-1]-trim]
    for q in keep:
        b=np.cross(t[q],A[q]);dirs=np.cos(ph)[:,None]*A[q]+np.sin(ph)[:,None]*b
        kk=np.maximum(0,dirs@k[q]);lim=.66/np.maximum(kk,1e-6);p=4;D_=C-C[q];dn=np.linalg.norm(D_,axis=1);nb=np.where((dn<24)&(dn>1e-6)&(np.abs(u-u[q])>2.6*dn))[0][::3]
        near=np.full(sides,1e6)
        if len(nb):
            cs=dirs@(D_[nb]/dn[nb,None]).T;near=np.min(np.where(cs>.12,(dn[nb]*R[q]/(R[q]+R[nb])-.25)/np.maximum(cs,.12),1e6),1)
        near=np.maximum(near,1.6);rr=(R[q]**-p+lim**-p+near**-7*R[q]**3)**(-1/p) if 0 else (R[q]**-6+np.minimum(lim,1e3)**-6+np.minimum(near,1e3)**-6)**(-1/6);rings.append(C[q]+dirs*rr[:,None])
    M=len(rings);W=np.vstack(rings);Fq=[]
    for x in range(M-1):
        for y in range(sides):
            k0=x*sides+y;k1=x*sides+(y+1)%sides;Fq+=[(k0,k1,k1+sides),(k0,k1+sides,k0+sides)]
    global PATH
    # food line: middle of the actual lumen, not of the uncut circle
    mid=np.array([x.mean(0) for x in rings]);sk=u[keep];Cm=C.copy();ins=(u>=sk[0])&(u<=sk[-1]);wm=np.clip(np.minimum(u-sk[0],sk[-1]-u)/12,0,1)[:,None]
    M_=np.array([np.interp(u,sk,mid[:,c]) for c in range(3)]).T;Cm=np.where(ins[:,None],C*(1-wm)+M_*wm,C);Cm=gf(Cm,2,axis=0,mode='nearest')
    z=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Cm,axis=0),axis=1))];PATH=np.array([np.interp(np.linspace(0,z[-1],601),z,Cm[:,c]) for c in range(3)]).T;PATH[0]=P0[0];PATH[-1]=P0[-1]
    return W,np.array(Fq),C[keep[0]],C[keep[-1]]
def rebuild(V,F):
    W,Q,c0,c1=reloft(V,F);W=smooth(W,Q,None,lam=.5,mu=-.52,it=16)
    # keep the finished joints at both ends of the present mesh
    L=oloop(F);L=sorted(L,key=lambda l:np.linalg.norm(V[l].mean(0)-P0[0]));out=(W,Q)
    for l,c in((L[0],c0),(L[-1],c1)):
        g=geo(V,F,l);d=np.linalg.norm(V-V[l].mean(0),axis=1)
        T=cKDTree(P0);j=T.query(V)[1];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P0,axis=0),axis=1))][j]
        if c is c1: s=s.max()-s
        near=(s<17)&(g<60);E=biggest(*compact(V,F[near[F].all(1)]))
        # drop flaps, then bridge to the new tube
        out=tubejoin(out,E,c,cut=0,res=2.6,zone=9,fairw=9,rounds=2,ell=3.4)
    V,F=out;return V,F
def centre_path(v,f,n=120,goal=3.6):
    P=PATH.copy();Ff=f.astype(np.int64)
    for q in range(n):
        S,_,C=igl.point_mesh_squared_distance(P,v,Ff);d=np.sqrt(S);push=(P-C)/np.maximum(d,1e-6)[:,None]*np.maximum(0,goal-d)[:,None]*.35
        inside=igl.fast_winding_number(*[np.asarray(x,float) if i==0 else x.astype(np.int64) for i,x in enumerate(cap(v,f))],P)>.5
        push[~inside]*=-1;Q=P+push;a=(.2*gf((d<goal).astype(float),2))[1:-1,None];Q[1:-1]=a*(Q[:-2]+Q[2:])+(1-2*a)*Q[1:-1];Q[0]=P[0];Q[-1]=P[-1]
        z=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];P=np.array([np.interp(np.linspace(0,z[-1],601),z,Q[:,c]) for c in range(3)]).T
    return P
if __name__=='__main__':
    V,F=load('fore.glb')[0]['small'];v,f=rebuild(V,F);report('small',v,f);d=pdist(P0,v,f);print('min',d.min(),d.argmin(),d.mean());t=trimesh.Trimesh(v,f,process=False);d=pdist(PATH,v,f);print('new path min',d.min().round(2),d.argmin(),d.mean().round(2),'shift max',np.linalg.norm(PATH-P0,axis=1).max().round(1));print('sharp',(t.face_adjacency_angles>1).sum())
    P=centre_path(v,f);d=pdist(P,v,f);print('relaxed',d.min().round(2),d.argmin(),d.mean().round(2),'step',np.linalg.norm(np.diff(P,axis=0),axis=1).max())
    write_glb('sm30.glb',{'s30':(v,f)})
