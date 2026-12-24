from lib import *
import pickle
from skimage.measure import marching_cubes
def spline(P,step=.35):
    """centripetal-ish resample through scipy cubic on chord length"""
    from scipy.interpolate import PchipInterpolator,CubicSpline
    P=np.asarray(P,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,:3],axis=0),axis=1)**.7)]
    L=np.linalg.norm(np.diff(P[:,:3],axis=0),axis=1).sum();u=np.linspace(0,s[-1],max(6,int(L/step)))
    X=CubicSpline(s,P[:,:3])(u);R=PchipInterpolator(s,P[:,3])(u);return np.c_[X,R]
class Field:
    def __init__(f,lo,hi,h):
        f.lo=np.array(lo,float);f.h=h;f.n=np.ceil((np.array(hi)-f.lo)/h).astype(int)+1;f.d=np.full(f.n,6.,np.float32)
    def tube(f,C,k):
        """round-cone polyline, exact min inside one branch, smooth union with what is there"""
        pad=2.2+4*k;h=f.h;a=np.maximum(0,((C[:,:3].min(0)-C[:,3].max()-pad-f.lo)/h).astype(int));b=np.minimum(f.n,((C[:,:3].max(0)+C[:,3].max()+pad-f.lo)/h).astype(int)+2)
        loc=np.full(b-a,6.,np.float32)
        for p,q in zip(C[:-1],C[1:]):
            r=max(p[3],q[3])+pad*.8;i=np.maximum(a,((np.minimum(p[:3],q[:3])-r-f.lo)/h).astype(int));j=np.minimum(b,((np.maximum(p[:3],q[:3])+r-f.lo)/h).astype(int)+2)
            if (j<=i).any(): continue
            g=np.stack(np.meshgrid(*[np.arange(i[c],j[c],dtype=np.float32)*h+f.lo[c] for c in range(3)],indexing='ij'),-1)
            e=(q-p)[:3];t=np.clip(((g-p[:3])@e)/max(e@e,1e-9),0,1);d=np.sqrt(((g-p[:3]-t[...,None]*e)**2).sum(-1))-(p[3]+t*(q[3]-p[3]))
            s=tuple(slice(i[c]-a[c],j[c]-a[c]) for c in range(3));loc[s]=np.minimum(loc[s],d)
        s=tuple(slice(a[c],b[c]) for c in range(3));f.d[s]=smin(f.d[s],loc,k)
    def mesh(f):
        V,F,_,_=marching_cubes(f.d,0,spacing=(f.h,)*3);V=V+f.lo;t=trimesh.Trimesh(V,F,process=False)
        F=F.astype(int)
        if t.volume<0:F=F[:,::-1]
        return V.astype(float),F
def smin(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*h*k/6
def tidy(V,F,res):
    V=smooth(V,F,None,lam=.5,mu=-.52,it=6);V,F=remesh(V,F,res,it=8);return V,F
Z=np.load('duct0.npz')
W=np.array([-43.4,1093.2,78.8]);J=np.array([-39.6,1094.6,82.2])
def branch(root,tip,tail,r0,twig=0,rng=None):
    """drains toward the head: leaves the trunk at a slant, bends, tapers and closes round"""
    v=tip-root;L=np.linalg.norm(v);perp=v-tail*(v@tail);perp/=np.linalg.norm(perp)
    c1=root+perp*L*.42+tail*L*.05;c2=root+perp*L*.82+tail*L*.34;end=root+perp*L*.98+tail*L*.85
    t=np.linspace(0,1,14)[:,None];X=(1-t)**3*root+3*t*(1-t)**2*c1+3*t*t*(1-t)*c2+t**3*end
    R=r0*(1-.62*t[:,0]**.8);out=[np.c_[X,R]]
    if twig:
        p=X[7];w=np.cross(perp,tail)*twig;q=p+(perp*.62-tail*.28+w*.5)*L*.62
        m=(p+q)/2+perp*L*.07;t=np.linspace(0,1,9)[:,None];Y=(1-t)**2*p+2*t*(1-t)*m+t*t*q;out.append(np.c_[Y,R[7]*(.85-.42*t[:,0])])
    return out
if __name__=='__main__':
    pan=Z['pan'];o=[22,26,30,36,40,46,50,56,62,68,74,80,86,92,98,104,110,116,122,128,134,140,146,150,154]
    # trunk: atlas centre line from the pancreatic head to the tail, new terminal course to the papilla
    P=[pan[i] for i in o if i>=30];P0=[J,[-37.2,1093.6,84.2],[-34.2,1093.9,86.6],[-32.2,1096.8,88.2]]
    P=np.array(P0+P[0:]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];u=s/s[-1]
    trunk=spline(np.c_[P,.78-.46*u**.8]);trunk[-14:,3]*=np.linspace(1,.55,14)
    TT=cKDTree(trunk[:,:3])
    tips=[(38,(4.6,-.9,-.5),1),(44,(-2.2,3.2,-.2),0),(56,(2.1,-2.6,-.1),0),(59,(-1.3,2.6,-.3),0),(76,(-.8,-5.2,-.5),1),(78,(-1.2,3.6,-1.2),0),(91,(1.4,-4.2,.4),1),(99,(-.5,2.7,.4),0),(103,(-.5,4.0,-.6),1),(117,(1.4,-4.5,-.8),1),(124,(-.9,3.1,-.3),0),(133,(1.8,-2.9,.2),0),(139,(-1.,2.5,.8),0),(145,(2.2,-2.6,.1),0),(31,(-2.9,-.2,1.8),0)]
    panB=[trunk]
    for n,(i,v,tw) in enumerate(tips):
        root=pan[i];k=TT.query(root)[1];root=trunk[k,:3];tail=trunk[min(k+6,len(trunk)-1),:3]-trunk[max(0,k-6),:3];tail/=np.linalg.norm(tail)
        panB+=branch(root,root+np.array(v)*1.06,tail,min(.40,trunk[k,3]*.66),tw*(1 if n%2 else -1))
    neck=np.array([-30.1,1157.75,92.88]);B=Z['bile']
    cyst=[np.r_[neck+(neck-B[4])*.35,1.5],np.r_[neck,1.42]]+[np.r_[B[i],r] for i,r in((4,1.2),(7,1.15),(11,1.12),(15,1.12),(18,1.15))]+[[-15.35,1152.4,92.95,1.2]]
    fork=np.array([-15.35,1152.4,92.95])
    com=[np.r_[fork,1.1]]+[np.r_[B[i],1.28] for i in(27,33,39,45,51,57)]+[[-29.4,1118.8,91.6,1.25],[-35.6,1113.6,92.2,1.22],[-38.9,1107.6,91.4,1.18],[-39.2,1102.0,89.0,1.12],[-38.9,1097.8,85.6,1.05],[*J,1.02],[*((J+W)/2+[-.1,-.1,.1]),1.0],[*(W+(W-J)*.55),.95]]
    hep=[[*fork,1.2],[-12.2,1156.4,93.6,1.18],[-9.3,1162,94.9,1.16],[-9.3,1168.5,96.9,1.15],[-12.3,1174.2,98.7,1.14],[-15.6,1177.6,99.4,1.08]]
    top=np.array(hep[-1][:3])
    rh=[[*top,1.05],[-20.5,1180.6,99.2,.92],[-26.5,1184.6,97.5,.75],[-31.5,1190.0,94.5,.52],[-34.5,1195,91.5,.26]];lh=[[*top,.98],[-14.6,1181.8,100.4,.86],[-9.5,1186.5,100.8,.68],[-2.5,1190.5,100,.46],[4,1194.2,98.8,.24]]
    rh2=[[-26.5,1184.6,97.5,.62],[-31.2,1185.5,94.8,.46],[-37,1185.6,90.8,.22]];lh2=[[-9.5,1186.5,100.8,.55],[-8.4,1191,98.2,.4],[-9.2,1196.5,95,.2]]
    lv=trimesh.Trimesh(*load(D+'glands.glb')[0]['liver'],process=False)
    for n,q in(('top',hep),('rh',rh),('lh',lh)): print(n,[round(float(x),1) for x in igl.signed_distance(np.array(q)[:,:3],np.asarray(lv.vertices),np.asarray(lv.faces).astype(np.int64),sign_type=igl.SIGNED_DISTANCE_TYPE_WINDING_NUMBER)[0]])
    bilB=[spline(q) for q in(cyst,com,hep,rh,lh,rh2,lh2)]
    from sparse import *
    import time;t0=time.time()
    Gt=pickle.load(open('gut.pkl','rb'));wall=organ_sdf(*compact(Gt['V'],Gt['F'][Gt['lab']==2]));box=(W-9,W+9)
    groups=[(bilB[1],.01),(bilB[0],1.7),(bilB[2],1.7)]+[(b,1.1) for b in bilB[3:]]+[(panB[0],1.5)]+[(b,.62) for b in panB[1:]]
    g=remesh(*loopsub(*load(D+'glands.glb')[0]['gall']),1.9)
    gax=neck-g[0][np.linalg.norm(g[0]-neck,axis=1)<12].mean(0);gax/=np.linalg.norm(gax);pl=neck-gax*5.5
    V,F=network(groups,.13,extra=[(wall,box,2.6),(organ_sdf(*g),(neck-8,neck+8),1.3)]);report('mc',V,F);print('t',time.time()-t0)
    dw=np.full(len(V),9.);m=(np.abs(V-W)<9.2).all(1);dw[m]=wall(V[m]);ct=V[F].mean(1)
    drop=(dw[F]<.03).any(1)|(((ct-pl)@gax<0)&(np.linalg.norm(ct-neck,axis=1)<16));V,F=biggest(*compact(V,F[~drop]));report('cut',V,F)
    V=smooth(V,F,None,lam=.5,mu=-.51,it=14)
    V,F=shrink(V,F,17000);V=smooth(V,F,None,lam=.33,mu=-.34,it=4);report('ducts',V,F)
    ct=g[0][g[1]].mean(1);g2=biggest(*compact(g[0],g[1][(ct-pl)@gax<-1.0]));report('gall',*g2)
    V2,F2=tubejoin((V,F),g2,pl,cut=0,res=.75,zone=2.2,fairw=3,ell=1.6);V2=polish(V2,F2,np.array([pl]),7,it=8);report('all',V2,F2)
    ct=V2[F2].mean(1);gd=pdist(ct,*g);dp=np.min([cKDTree(b[:,:3]).query(ct)[0]/b[:,3].mean()**.5 for b in panB],0);db=np.min([cKDTree(b[:,:3]).query(ct)[0]/b[:,3].mean()**.5 for b in bilB],0)
    lab=np.where(((ct-pl)@gax<0)&(np.linalg.norm(ct-neck,axis=1)<60)&(ct[:,0]<-27)&(gd<1),2,np.where(dp<db,1,0))
    dw=np.full(len(V2),9.);m=(np.abs(V2-W)<9).all(1);dw[m]=np.abs(wall(V2[m]))
    pickle.dump(dict(V=V2,F=F2,lab=lab,dw=dw,pan=panB,bile=bilB,W=W,J=J,gall=g),open('ducts.pkl','wb'));print(np.bincount(lab),time.time()-t0)
    n=['bile','panDuct','gall'];write_glb('ducts.glb',{**{n[i]:compact(V2,F2[lab==i]) for i in range(3)},'duodenum':load('fore.glb')[0]['duodenum']})
