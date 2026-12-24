from sparse import *
from scipy import ndimage as nd
from skimage.measure import marching_cubes
import pickle
n,_=load(D+'neck.glb');G=pickle.load(open('gut.pkl','rb'));PV,PF=n['pharynx']
eV,eF=compact(G['V'],G['F'][G['lab']==0]);orig=load(D+'foregut.glb')[0]['eso']
h=.5;lo=np.array([-37,1446.,42.]);hi=np.array([37,1557.,134.]);N=np.ceil((hi-lo)/h).astype(int);ax=[lo[i]+h*np.arange(N[i]) for i in range(3)]
P=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
sh=organ_sdf(PV,PF)(P).reshape(N);es=np.full(N,20.);m=P[:,1]<1482;e2=eV,eF
es.reshape(-1)[m]=organ_sdf(*e2)(P[m])
# close each level of the funnel, so pharynx and oesophagus share one outline
Y=ax[1];sol=(sh<.25)|(es<0)
for j in range(N[1]):
    if Y[j]>1501: continue
    s=nd.binary_closing(np.pad(sol[:,j],8),iterations=5)[8:-8,8:-8];sol[:,j]=nd.binary_fill_holes(s)
sd=(nd.distance_transform_edt(~sol)-nd.distance_transform_edt(sol))*h
sd=nd.gaussian_filter(sd,[2.2,3.2,2.2])
shell=np.abs(sd+.45)-.75
w=np.clip((Y-1488)/10,0,1)[None,:,None];w=w*w*(3-2*w)
low=shell+8*np.clip((Y-1497)/3,0,1)[None,:,None];up=sh-.45+8*np.clip((1489-Y)/3,0,1)[None,:,None]
fld=smin(low.astype(np.float32),up.astype(np.float32),1.6)
up2=nd.gaussian_filter(fld,.55)
V,F,_,_=marching_cubes(up2,0,spacing=(h,)*3,gradient_direction='descent');V=V+lo;V,F=weld(V.astype(float),F.astype(int),1e-3);V,F=biggest(V,F);report('mc',V,F)
V=smooth(V,F,None,lam=.5,mu=-.505,it=70)
m_=np.clip((V[:,1]-1496)/4,0,1);V=smooth(V,F,m_,lam=.5,mu=-.503,it=220)
F=F[(V[F][:,:,1]>1455).all(1)];V,F=biggest(*compact(V,F))
V,F=remesh(V,F,1.9,it=6);report('ph',V,F);L=oloop(F);print([(len(l),V[l].mean(0).round(1).tolist(),round(float(np.linalg.norm(V[l]-V[l].mean(0),axis=1).mean()),2)) for l in L])

ls=sorted(L,key=lambda l:np.linalg.norm(V[l]-V[l].mean(0),axis=1).mean());inner,outer=ls[0],ls[-1]
# the inner sheet closes on to the outer one instead of ending in an open lip
t=trimesh.Trimesh(V,F,process=False);cc=trimesh.graph.connected_components(t.face_adjacency,nodes=np.arange(len(F)))
gi,go=geo(V,F,inner),geo(V,F,outer);mi=gi<go
out=F[(~mi[F]).all(1)];Fi=np.asarray(out)
c=V[outer].mean(0);nf=len(F)
eF2=eF[(eV[eF][:,:,1]<1454).all(1)];E1=biggest(*compact(eV,eF2));le=ring_of(*E1,c)
# join only the outer sheet; carry the inner one along untouched
keep_in=F[mi[F].any(1)];o=compact(V,Fi)
A=tubejoin(o,E1,c,cut=0,res=1.8,zone=8,fairw=9,ell=4.5) if 0 else None
Vj,Fj=join(o,E1);la=min(oloop(o[1]),key=lambda l:np.linalg.norm(o[0][l].mean(0)-c)+abs(o[0][l][:,1].mean()-c[1]));lb=[i+len(o[0]) for i in le]
Fj=np.vstack([Fj,zipper(Vj,la,lb)]);Vj,Fj=blendzone(Vj,Fj,Vj[la+lb],1.8,14,7,2,2.4);Vj=polish(Vj,Fj,Vj[la],9,it=4);report('joined',Vj,Fj)
q=np.where(mi&(V[:,1]<1470))[0];S,_,Cp=igl.point_mesh_squared_distance(V[q],Vj,Fj.astype(np.int64))
w=np.clip((1469-V[q,1])/11,0,1);w=(w*w*(3-2*w))[:,None];nq=np.asarray(trimesh.Trimesh(Vj,Fj,process=False).vertex_normals)[cKDTree(Vj).query(Cp)[1]];V[q]=V[q]*(1-w)+(Cp-.18*nq)*w
up=Vj[Fj][:,:,1].mean(1)>1457.5;ph=compact(Vj,Fj[up]);es_=compact(Vj,Fj[~up]);pi=compact(V,keep_in[(V[keep_in][:,:,1]>1458.3).all(1)])
ph=weld(*join(ph,pi),tol=1e-3);report('pharynx',*ph);report('eso',*es_)
pickle.dump(dict(pharynx=ph,eso=es_),open('pharynx.pkl','wb'));write_glb('ph.glb',{'pharynx':ph,'eso':es_})
