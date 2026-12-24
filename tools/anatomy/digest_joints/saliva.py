from sparse import *
from ducts import spline
import pickle
gl,_=load(D+'glands.glb');T_=trimesh.Trimesh(*gl['salivaDuct'],process=False);duct=[c for c in T_.split(only_watertight=False) if c.bounds[0][0]>0]
gl_=[c for c in trimesh.Trimesh(*gl['saliva'],process=False).split(only_watertight=False) if c.bounds[0][0]>0]
from duct0 import centre
groups=[];
for c in duct:
    V,F=np.asarray(c.vertices),np.asarray(c.faces);L=oloop(F)
    P=centre(V,F,L[0][0],L[1][0],1.0,step=1.2)
    a,b=V[L[0]].mean(0),V[L[1]].mean(0);P[0]=a;P[-1]=b
    if a[2]>b[2]:P=P[::-1]       # start at the gland
    ext=P[0]+(P[0]-P[2])/np.linalg.norm(P[0]-P[2])*2.2;P=np.vstack([ext,P[::2],P[-1]] if len(P)%2==0 else [ext,P[::2]])
    r=np.full(len(P),.56);r[0]=.7;r[-1]=.5;C=spline(np.c_[P,r],.3);groups.append((C,.01));print('duct',len(P),P[0].round(1),P[-1].round(1))
line=cKDTree(np.vstack([c[:,:3] for c,_ in groups]))
ex=[]
for g in gl_:
    f=organ_sdf(*loopsub(np.asarray(g.vertices),np.asarray(g.faces)))
    def fn(P,f=f):
        d=line.query(P,distance_upper_bound=4.)[0];o=np.full(len(P),9.);m=np.isfinite(d);o[m]=f(P[m]) if m.any() else 0;return o
    ex.append((fn,tuple(np.asarray(g.bounds)+[[-3]*3,[3]*3]),1.9))
V,F=network(groups,.12,slab=5,extra=ex);report('mc',V,F)
S=np.min([organ_sdf(*loopsub(np.asarray(g.vertices),np.asarray(g.faces)))(V) for g in gl_],0);d=line.query(V)[0]
F=F[~((S[F]<.03).any(1)|(d[F]>3.2).any(1))]
t=trimesh.Trimesh(V,F,process=False);parts=[p for p in t.split(only_watertight=False) if len(p.faces)>300];print([(len(p.faces),p.bounds.round(1).tolist()) for p in parts])
V,F=join(*[(np.asarray(p.vertices),np.asarray(p.faces)) for p in parts]);V=smooth(V,F,None,lam=.5,mu=-.51,it=12);V,F=shrink(V,F,3400);V=smooth(V,F,None,lam=.33,mu=-.34,it=3);report('saliva',V,F)
M=V*[-1,1,1];n=len(V);V2,F2=np.vstack([V,M]),np.vstack([F,F[:,::-1]+n])
gs=join(*[loopsub(np.asarray(g.vertices),np.asarray(g.faces)) for g in gl_]);gm=gs[0]*[-1,1,1];GS=(np.vstack([gs[0],gm]),np.vstack([gs[1],gs[1][:,::-1]+len(gs[0])]))
sd=pdist(V2,*GS);pickle.dump(dict(V=V2,F=F2,sd=sd,gV=GS[0],gF=GS[1]),open('saliva.pkl','wb'));print('gland v',len(GS[0]))
write_glb('sal.glb',{'saliva':GS,'salivaDuct':(V2,F2),'old':gl['salivaDuct'],'olds':gl['saliva']})
