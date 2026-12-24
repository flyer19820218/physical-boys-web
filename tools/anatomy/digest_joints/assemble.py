from sparse import *
import pickle,os
OUT='out/';os.makedirs(OUT,exist_ok=True)
G=pickle.load(open('gut.pkl','rb'));V,F,lab=G['V'],G['F'],G['lab'];K=pickle.load(open('ducts.pkl','rb'));W=K['W'];J=K['J']
N=['eso','gastric','duodenum','small','ascending','transverse','descending','sigmoid','appendix']
# --- anal canal: replace the slanted atlas cut by a canal that narrows to a puckered outlet
sv,sf=compact(V,F[lab==7]);cx,cy,cz=-.25,801.,5.8
sf=sf[~((sv[sf][:,:,1]<830).any(1))];sv,sf=biggest(sv,sf);top=min(oloop(sf),key=lambda l:sv[l][:,1].mean());T0=sv[top];print('rectum ring',len(top),T0.mean(0).round(1))
S_=44;ph=np.arange(S_)*2*np.pi/S_;c0=T0.mean(0);an_=np.arctan2(T0[:,2]-c0[2],T0[:,0]-c0[0]);o=np.argsort(an_);r0=np.interp(ph,np.r_[an_[o]-2*np.pi,an_[o],an_[o]+2*np.pi],np.tile(np.hypot(T0[o,0]-c0[0],T0[o,2]-c0[2]),3))
prof=[(828.4,1.,0),(826,.985,0),(823,.94,0),(820,.86,.0),(817,.76,.1),(814,.64,.25),(811.5,.54,.45),(809,.445,.7),(806.8,.37,.9),(804.8,.31,1),(803.2,.27,1),(802,.255,1),(801.2,.29,1),(800.9,.35,.9)]
R_=[]
for i,(y,k,q) in enumerate(prof):
    w=np.clip((828.4-y)/16,0,1);w=w*w*(3-2*w);rr=((r0*(1-w)+15.*w)*k)*(1+.075*q*np.cos(8*ph)+.03*q*np.cos(5*ph+1));cen=np.array([c0[0]*(1-w)+cx*w,y,c0[2]*(1-w)+cz*w]);R_.append(cen+np.c_[rr*np.cos(ph),0*ph,rr*np.sin(ph)])
cv_=np.vstack(R_);cf_=[]
for i in range(len(R_)-1):
    for j in range(S_):
        a_=i*S_+j;b_=i*S_+(j+1)%S_;cf_+=[(a_,b_,b_+S_),(a_,b_+S_,a_+S_)]
cf_=np.array(cf_)
nq=trimesh.Trimesh(cv_,cf_,process=False).face_normals;ce=cv_[cf_].mean(1)-[cx,0,cz]
if (nq*ce)[:,[0,2]].sum()<0: cf_=cf_[:,::-1]
sv,sf=tubejoin((sv,sf),(cv_,cf_),T0.mean(0),cut=0,res=2.5,zone=8,fairw=8,rounds=2,ell=3.2);report('sigmoid+canal',sv,sf)
parts_=[compact(V,F[lab==i]) for i in range(9)];parts_[7]=(sv,sf);V,F=join(*parts_);lab=np.concatenate([np.full(len(p[1]),i) for i,p in enumerate(parts_)])
_k=np.round(V/1e-5).astype(np.int64);_,_i,_inv=np.unique(_k,axis=0,return_index=True,return_inverse=True);F=_inv.reshape(-1)[F];V=V[_i]
organs={k:compact(V,F[lab==i]) for i,k in enumerate(N)}
import small2
organs['small']=small2.rebuild(*organs['small']);json.dump(small2.PATH.round(2).tolist(),open(OUT+'loops_v2.json','w'),separators=(',',':'))
# rims must still coincide with their neighbours
organs['eso']=pickle.load(open('pharynx.pkl','rb'))['eso']
ev,ef=organs['eso'];ge=geo(ev,ef,np.where(bnd(ef,len(ev)))[0]);organs['eso']=(smooth(ev,ef,np.clip((ge-2)/7,0,1),lam=.55,mu=-.562,it=70),ef)
# --- colon: one inner sheet offset from the joined outer sheet, closing on it at the ileum, appendix and anus
cf=(lab>=4)&(lab<=7);cv,cfa=compact(V,F[cf]);iv,ifa=shrink(cv,cfa,int(len(cfa)*.5))
iv=smooth(iv,ifa,None,lam=.33,mu=-.34,it=3);nn=np.asarray(trimesh.Trimesh(iv,ifa,process=False).vertex_normals)
rb=np.concatenate(oloop(ifa)).astype(int);dr=cKDTree(iv[rb]).query(iv)[0];w=np.clip(dr/7,0,1);w=w*w*(3-2*w)
q=np.clip((iv[:,1]-805)/7,0,1);w=w*q*q*(3-2*q)
iv=iv-nn*(1.25*w+.02)[:,None];ic=iv[ifa].mean(1);src=[cKDTree(V[F[lab==i]].mean(1)) for i in range(4,8)]
il=np.argmin([t.query(ic)[0] for t in src],0);EX={}
for i in range(4):
    k=N[4+i];EX[k]={'outer':int(len(organs[k][1]))};organs[k]=join(organs[k],compact(iv,ifa[il==i][:,::-1]))
# --- sphincter: one closed ring of muscle hugging the canal
def canal(y): return np.interp(y,[p[0] for p in prof][::-1],[p[1]*15.3 for p in prof][::-1])
U,Vv=40,16;pts=[]
for i in range(Vv):
    a_=2*np.pi*i/Vv;y=811.5+8.*np.cos(a_);th=2.7*max(0,np.sin(a_))**1.25;rr=canal(y)+.3+th
    w=np.clip((828.4-y)/16,0,1);w=w*w*(3-2*w);pts.append(np.c_[c0[0]*(1-w)+cx*w+rr*np.cos(np.arange(U)*2*np.pi/U),np.full(U,y),c0[2]*(1-w)+cz*w+rr*np.sin(np.arange(U)*2*np.pi/U)])
sp_=(np.vstack(pts),np.array([t_ for i in range(Vv) for j in range(U) for t_ in ((i*U+j,i*U+(j+1)%U,((i+1)%Vv)*U+(j+1)%U),(i*U+j,((i+1)%Vv)*U+(j+1)%U,((i+1)%Vv)*U+j))]))
if trimesh.Trimesh(*sp_,process=False).volume<0: sp_=(sp_[0],sp_[1][:,::-1])
# --- papilla: a low mucosal mound around the outlet, inside the duodenum
dv,df=organs['duodenum'];nb=np.linalg.norm(dv[df].mean(1)-W,axis=1)<6;dv,df=remesh(dv,df,1.3,np.linalg.norm(dv[df].mean(1)-W,axis=1)<11,it=6);dv=polish(dv,df,W[None],15,it=30);nb=np.linalg.norm(dv[df].mean(1)-W,axis=1)<5.5;dv,df=remesh(dv,df,.65,nb,it=8);dv=polish(dv,df,W[None],11,it=40)
t=trimesh.Trimesh(dv,df,process=False);k=np.argsort(np.linalg.norm(dv-W,axis=1))[:12];nw=t.vertex_normals[k].mean(0);nw/=np.linalg.norm(nw);P0=dv[k[:4]].mean(0)
r=np.linalg.norm(dv-P0,axis=1);h=1.5*np.exp(-(r/2.7)**2)-.55*np.exp(-(r/1.15)**2);dv=dv-nw*h[:,None];organs['duodenum']=(dv,df);print('papilla',P0.round(2),nw.round(2))
for k,m in organs.items(): report(k,*m)
# --- ducts
kv,kf,kl=K['V'],K['F'],K['lab']
for l in oloop(kf):
    if len(l)<6: kv=np.vstack([kv,kv[l].mean(0)]);kf=np.vstack([kf,[(b,a,len(kv)-1) for a,b in zip(l,l[1:]+l[:1])]]);kl=np.r_[kl,np.zeros(len(l),int)]
duo=organs['duodenum'];B={}
for i,k in enumerate(['bile','panDuct','gall']): B[k]=compact(kv,kf[kl==i]);report(k,*B[k])
bv=B['bile'][0];gd=[cKDTree(b[:,:3]) for b in K['bile']];JW=np.linspace(J,W+(W-J)*.4,30)
D3=np.array([t.query(bv)[0] for t in gd]);hep=np.minimum.reduce([D3[2],D3[3],D3[4],D3[5],D3[6]]);amp=cKDTree(JW).query(bv)[0];s=(bv-J)@(W-J)/np.linalg.norm(W-J)
part=np.argmin([D3[0],D3[1],hep],0);part[(amp<=D3[1]+.05)&(s>-.2)&(np.linalg.norm(bv-J,axis=1)<14)]=3;print('parts',np.bincount(part))
base=organ_sdf(*compact(G['V'],G['F'][G['lab']==2]))
m=np.linalg.norm(bv-W,axis=1)<9;fl=np.zeros(len(bv));dd=np.abs(base(bv[m]));fl[m]=np.clip(1-dd/1.9,0,1);fl=fl*fl*(3-2*fl)
sal=pickle.load(open('saliva.pkl','rb'));sf=np.clip(1-sal['sd']/1.1,0,1);sf=sf*sf*(3-2*sf)
ves=pickle.load(open('vessels.pkl','rb'))
bo,_=load(D+'bowel.glb');gl,_=load(D+'glands.glb');nk,_=load(D+'neck.glb');ph=pickle.load(open('pharynx.pkl','rb'))['pharynx']
write_glb(OUT+'foregut_v2.glb',{'eso':organs['eso'],'gastric':organs['gastric'],'duodenum':duo,'panDuct':B['panDuct']})
write_glb(OUT+'bowel_v2.glb',{'small':organs['small'],'appendix':organs['appendix'],'sphincter':sp_})
write_glb(OUT+'colon_v2.glb',{k:organs[k] for k in N[4:8]},extras=EX)
write_glb(OUT+'glands_v2.glb',{'saliva':gl['saliva'],'salivaDuct':(sal['V'],sal['F']),'liver':gl['liver'],'gall':B['gall'],'bile':B['bile'],'pancreas':gl['pancreas']},attrs={'salivaDuct':{'_FLARE':sf},'bile':{'_FLARE':fl,'_PART':part.astype(float)}})
nk['pharynx']=ph;write_glb(OUT+'neck_v2.glb',nk)
vv,ff=ves['vein'];lv,lf=ves['lymph'];av,af=ves['art'];od=join(*[shrink(*o,150) for o in ves['off']])
write_glb(OUT+'vessels_v2.glb',{'veins':(vv,ff),'lymph':(lv,lf),'nodes':od,'arteries':(av,af)},attrs={'veins':{'_FADE':np.maximum(ves['vf'],(lambda x:x*x*(3-2*x))(np.clip((1346-vv[:,1])/13,0,1))),'_TONE':(lambda x:x*x*(3-2*x))(np.clip((1357-vv[:,1])/14,0,1))},'lymph':{'_FADE':ves['lf'],'_TONE':ves['ln'],'_VEIN':ves['lv']},'arteries':{'_FADE':ves['af']}})
# --- 1A trial page: the same oesophagus and stomach as one lumen, in metres, open at both ends
e,g_=organs['eso'],organs['gastric'];cv,cf_=weld(*join((e[0],e[1][(e[0][e[1]][:,:,1]<1277).all(1)]),g_),tol=1e-3);cv,cf_=biggest(cv,cf_)
report('cardia',cv,cf_);write_glb(OUT+'cardia_v2.glb',{'cardia_1a':(cv/1000,cf_)})
json.dump(dict(pan=[[round(float(x),2) for x in p[:3]] for p in K['pan'][0][::-1][::14]],J=J.tolist(),W=W.tolist(),P0=P0.tolist(),nw=nw.tolist(),cyst=K['bile'][0][::6,:3].round(2).tolist(),common=K['bile'][1][::12,:3].round(2).tolist(),hep=K['bile'][2][::8,:3].round(2).tolist()),open('guides.json','w'))
