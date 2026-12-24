from lib import *
import pickle
fg,_=load(D+'foregut.glb');eso,gas,duo=[tuple(fg[k]) for k in('eso','gastric','duodenum')];K=pickle.load(open('gut_colon.pkl','rb'));S=K['rest']
c1=np.array([11,1199.4,70.7]);c2=np.array([-20.7,1131.9,104.]);c3=np.array([24.9,1086.,93.7])
# duodenum: close the pin-hole, take off the flat cap at the jejunal end
V,F=duo
for l in oloop(F):
    if len(l)<8: V=np.vstack([V,V[l].mean(0)]);F=np.vstack([F,[(b,a,len(V)-1) for a,b in zip(l,l[1:]+l[:1])]])
t=trimesh.Trimesh(V,F,process=False);cc=t.triangles_center;nm=t.face_normals
sr=ring_of(*S,c3);ax=np.zeros(3);P=S[0][sr]
for a,b in zip(sr,sr[1:]+sr[:1]): ax+=np.cross(S[0][b]-c3,S[0][a]-c3)
ax/=np.linalg.norm(ax);print('small axis',ax)
capf=(np.linalg.norm(cc-c3,axis=1)<11)&(nm@-ax>.75);print('cap faces',capf.sum())
V,F=biggest(V,F[~capf]);print([ (len(l),V[l].mean(0).round(1)) for l in oloop(F)]);duo=(V,F)
eso=remesh(*loopsub(*eso),2.5,it=6);gas=remesh(*loopsub(*gas),3.6,it=6);duo=remesh(*loopsub(*duo),2.1,it=6)
for n,m in(('e',eso),('g',gas),('d',duo)):report(n,*m)
m=np.clip((1470-eso[0][:,1])/8,0,1);eso=(smooth(*eso,m,lam=.5,mu=-.51,it=20),eso[1])
ER,GR,DR=eso,gas,duo
A=tubejoin(eso,gas,c1,cut=0,res=1.9,zone=18,fairw=11,ell=4.5);A=(polish(*A,np.array([c1]),20),A[1]);report('eg',*A)
A=tubejoin(A,duo,c2,cut=1.5,res=2.1,zone=22,fairw=13,ell=5);A=(polish(*A,np.array([c2]),24),A[1]);report('egd',*A)
A=tubejoin(A,S,c3,cut=5,res=2.0,zone=24,fairw=15,cb=5,ell=6.5);V,F=A
sm=cKDTree(V[np.linalg.norm(V-c3,axis=1)<9]).query(V)[0];w=np.clip(1.5-sm/16,0,1);V=smooth(V,F,w,lam=.5,mu=-.51,it=25);A=(V,F);report('egds',*A)
V,F=A;V=inflate(V,F,c1,1.5,17);V=inflate(V,F,c3,1.6,17)
for c,ax in((c1,[.6,-.7,.3]),(c2,[-.75,0,-.66]),(c3,[.11,-.99,.03])): print('section',c,section_at(V,F,c,ax))
A=tubejoin((V,F),(K['V'],K['F']),K['far'],cut=0,res=1.9,zone=12,fairw=6,ell=3.5);report('gut',*A)
V,F=A;lab=label(V,F,[ER,GR,DR,tuple(load(D+'bowel.glb')[0]['small'])]+K['src']+[K['ap']]);print(np.bincount(lab))
pickle.dump(dict(V=V,F=F,lab=lab,anus=K['anus']),open('gut.pkl','wb'))
N=['eso','gastric','duodenum','small','ascending','transverse','descending','sigmoid','appendix'];d={n:compact(V,F[lab==i]) for i,n in enumerate(N)}
for n,m in d.items(): report(n,*m)
write_glb('fore.glb',d)
