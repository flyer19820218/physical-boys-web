from sparse import *
from ducts import spline
import pickle
S=json.load(open('si.json'));Pj=json.load(open(D+'lymph-parts.json'));R=json.load(open('routes.json'))
def g(n): v=S['cardiovascular.'+n];return weld(np.array(v[0]).reshape(-1,3),np.array(v[1]).reshape(-1,3),1e-2)
def pj(k): return weld(np.array(Pj[k][0],float).reshape(-1,3),np.array(Pj[k][1]).reshape(-1,3),1e-2)
def tube_line(V,F,n=None):
    """centre and radius along a two-ended atlas tube"""
    for _ in range(2): V,F=trimesh.remesh.subdivide(V,F)
    L=sorted(oloop(F),key=len)[-2:];a,b=L;d1=geo(V,F,a);d2=geo(V,F,b);u=d1/(d1+d2);T=(d1+d2).min();n=n or max(4,int(T/7))
    e=[(V[a].mean(0),np.linalg.norm(V[a]-V[a].mean(0),axis=1).mean())]
    for i in range(1,n):
        m=np.abs(u-i/n)<.5/n
        if m.sum()<8: continue
        c=V[m].mean(0)
        ax=np.linalg.svd(np.cov((V[m]-c).T))[0];e.append((c,np.median(np.linalg.norm(V[m]-c,axis=1))))
    e.append((V[b].mean(0),np.linalg.norm(V[b]-V[b].mean(0),axis=1).mean()));C=np.array([[*c,r] for c,r in e])
    for _ in range(2): C[1:-1]=.25*C[:-2]+.5*C[1:-1]+.25*C[2:]
    return C
def perm(groups): return [(c[:,[1,0,2,3]],k) for c,k in groups]
def net_y(groups,h,slab,extra=None):
    ex=[((lambda P,f=f:f(P[:,[1,0,2]])),(np.array(b[0])[[1,0,2]],np.array(b[1])[[1,0,2]]),k) for f,b,k in extra or []]
    V,F=network(perm(groups),h,slab,ex);return V[:,[1,0,2]],F[:,::-1]
def lead(C,at,mm,r=None):
    """run one end on by mm so that it can fade instead of stopping at a cut"""
    a,b=(C[0],C[1]) if at==0 else (C[-1],C[-2]);d=(a-b)[:3];d/=np.linalg.norm(d);e=np.r_[a[:3]+d*mm,a[3] if r is None else r];return np.vstack([e,C]) if at==0 else np.vstack([C,e])
vein={}
for k,V in(('svc',g('superior_vena_cava')),('lb',g('left_brachiocephalic_vein')),('rb',g('right_brachiocephalic_vein')),('sub',pj('sub')),('jug',pj('jug'))):
    vein[k]=tube_line(*V);print(k,vein[k].round(1).tolist())
ends=[]
svc=lead(vein['svc'],-1,9);rb=lead(vein['rb'],-1,16,4.3);sub=lead(vein['sub'],0,8,3.2)
gv=[(spline(svc,.8),.01),(spline(vein['lb'][:-1].tolist()+[[24.9,1412.2,73.4,5.3]],.7),3.6),(spline(rb,.7),3.6),(spline(vein['jug'],.7),3.2),(spline(np.vstack([sub,[[21.5,1410.6,75,3.8]]]),.7),3.2)]
V,F=net_y(gv,.42,24);V,F=biggest(V,F);report('vein',V,F);V=smooth(V,F,None,lam=.5,mu=-.505,it=60);V,F=shrink(V,F,9000);V=smooth(V,F,None,lam=.33,mu=-.34,it=5);report('vein',V,F);veins=(V,F)
def tipfade(V,tips):
    f=np.zeros(len(V))
    for p,q,L in tips:      # fades from q towards the end p over L mm
        p=np.array(p,float);q=np.array(q,float);d=(p-q)/np.linalg.norm(p-q);s=np.clip((((V-p)@d)+L)/L,0,1);near=np.linalg.norm(V-p,axis=1)<L*1.6
        f=np.maximum(f,s*near)
    return f*f*(3-2*f)
vf=tipfade(V,[(rb[-1,:3],rb[-3,:3],17),(sub[0,:3],sub[2,:3],20),(vein['jug'][0,:3],vein['jug'][3,:3],14)])
vh=np.clip((1352-V[:,1])/10,0,1);vh=vh*vh*(3-2*vh)
# --- lymph: the very centre lines used by the particle, nodes and the venous wall joined with fillets
I,Du=np.array(R['intestinal']),np.array(R['duct']);
Du=Du.copy();Du[:,3]*=1
last=Du[-1,:3]+(Du[-1,:3]-Du[-4,:3])/np.linalg.norm(Du[-1,:3]-Du[-4,:3])*1.5;Du2=np.vstack([Du,[*last,1.6]])
nodes=[]
for k in('central','juxta'):
    a=pj(k);t=trimesh.Trimesh(*a,process=False)
    for c in t.split(only_watertight=False):
        v,f=loopsub(np.asarray(c.vertices),np.asarray(c.faces),2);v=smooth(v,f,None,lam=.6,mu=-.55,it=14);nodes.append((v,f))
print('nodes',len(nodes),[n[0].mean(0).round(1).tolist() for n in nodes][:30])
IL=cKDTree(I[:,:3]);on=[n for n in nodes if IL.query(n[0])[0].min()<1.6];off=[n for n in nodes if IL.query(n[0])[0].min()>=1.6];print('on route',len(on))
ex=[(organ_sdf(*n),(n[0].min(0)-2.5,n[0].max(0)+2.5),1.5) for n in on]
vs=organ_sdf(*veins);DL=cKDTree(Du[:,:3])
def vn(P):
    d=DL.query(P,distance_upper_bound=6.5)[0];o=np.full(len(P),9.);m=np.isfinite(d);o[m]=vs(P[m]) if m.any() else 0;return o
E_=np.array([23.1,1412.3,74.5]);ex.append((vn,(E_-8,E_+8),3.0))
V,F=net_y([(I,.01),(Du2,1.6)],.16,8,ex);report('lymph mc',V,F)
m=(np.abs(V-E_)<8.3).all(1);sv=np.full(len(V),9.);sv[m]=vs(V[m]);dl=DL.query(V)[0]
V,F=biggest(*compact(V,F[~((sv[F]<.04).any(1)|((dl[F]>6).any(1)&m[F].any(1)))]));V=smooth(V,F,None,lam=.5,mu=-.505,it=16);V,F=shrink(V,F,13000);V=smooth(V,F,None,lam=.33,mu=-.34,it=6);report('lymph',V,F)
nd=np.min([pdist(V,*n) for n in on],0) if on else np.full(len(V),9.);r=np.interp(cKDTree(I[:,:3]).query(V)[1],np.arange(len(I)),I[:,3]);cen=IL.query(V)[0]
ln=np.clip((cen-r*1.05)/(.45*r+.35),0,1)*(np.linalg.norm(V-on[0][0].mean(0),axis=1)<6) if on else nd*0
lv=1-np.clip(pdist(V,*veins)/2.2,0,1);lf=tipfade(V,[(I[0,:3],I[3,:3],1.1)])
# --- aorta and the superior mesenteric tree as one vessel
A=[tube_line(*g(n)) for n in('ascending_aorta','aortic_arch','thoracic_aorta','abdominal_aorta')]
chain=A[0] if np.linalg.norm(A[0][-1,:3]-A[1][-1,:3])<8 or np.linalg.norm(A[0][-1,:3]-A[1][0,:3])<8 else A[0][::-1]
for a in A[1:]:
    if np.linalg.norm(a[0,:3]-chain[-1,:3])>np.linalg.norm(a[-1,:3]-chain[-1,:3]):a=a[::-1]
    chain=np.vstack([chain,a[1:]])
print('aorta',chain[:,:3].round(0).tolist())
sm=g('superior_mesenteric_artery');parts=[]
for c in trimesh.Trimesh(*sm,process=False).split(only_watertight=False):
    v,f=np.asarray(c.vertices),np.asarray(c.faces)
    if len(oloop(f))==2:
        q=tube_line(v,f,max(4,int(np.ptp(v,axis=0).max()/5)));parts.append(q);print('sma',len(q),q[0].round(1),q[-1].round(1))
    else: print('odd',len(v),len(oloop(f)),v.mean(0))
ga=[(spline(chain,1.),.01)]+[(spline(q,.6),max(.5,q[:,3].max()*1.1)) for q in sorted(parts,key=lambda q:-q[:,3].max())]
for c,k in ga[1:]: c[:,3]=np.maximum(c[:,3],.42)
pickle.dump(dict(vein=veins,vf=vf,vh=vh,lymph=(V,F),ln=ln,lv=lv,lf=lf,off=off,ga=ga),open('vessels.pkl','wb'))
v2,f2=net_y(ga,.4,20);v2,f2=biggest(v2,f2);v2=smooth(v2,f2,None,lam=.5,mu=-.505,it=14);v2,f2=shrink(v2,f2,7000);v2=smooth(v2,f2,None,lam=.33,mu=-.34,it=4);report('art',v2,f2)
af=tipfade(v2,[(chain[0,:3],chain[2,:3],10),(chain[-1,:3],chain[-3,:3],18)])
pickle.dump(dict(vein=veins,vf=vf,vh=vh,lymph=(V,F),ln=ln,lv=lv,lf=lf,off=off,art=(v2,f2),af=af),open('vessels.pkl','wb'))
write_glb('ves.glb',{'vein':veins,'lymph':(V,F),'node':join(*off),'art':(v2,f2)})
