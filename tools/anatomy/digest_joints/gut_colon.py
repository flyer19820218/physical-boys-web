from lib import *
from colon1 import sheets
def seal(V,F):
    for l in oloop(F):
        if len(l)<8: V=np.vstack([V,V[l].mean(0)]);F=np.vstack([F,[(b,a,len(V)-1) for a,b in zip(l,l[1:]+l[:1])]])
    return V,F
C,_=load(D+'colon.glb');bo,_=load(D+'bowel.glb');S=bo['small'];ap=bo['appendix'];O={}
for n,(V,F) in C.items():
    t,cc=sheets(V,F,55);V,F=seal(*compact(V,F[cc[0]]));O[n]=remesh(*loopsub(V,F),3.7,it=6);report(n,*O[n])
A=tubejoin(O['ascending'],O['transverse'],[-74.5,1097.5,81.9],cut=5,zone=26,fairw=14)
A=tubejoin(A,O['descending'],[83.8,1114,74.5],cut=5,zone=26,fairw=15)
V,F=A;V=polish(V,F,np.array([[-74.5,1097.5,81.9]]),48);V=polish(V,F,np.array([[83.8,1114,74.5]]),50);A=(V,F)
V,F,s=unionjoin(A,O['sigmoid'],res=2.6,fairw=11,c=[0,898,20],R=50);V=polish(V,F,s,26)
low=(V[F][:,:,1].max(1)<893)&(V[F][:,:,1].max(1)>806);V,F=remesh(V,F,3.4,low,it=6)
m=np.clip((890-V[:,1])/10,0,1)*np.clip((V[:,1]-822)/8,0,1);V=smooth(V,F,m,lam=.5,mu=-.5,it=25);report('colon',V,F);col=(V,F)
c=np.array([-73.3,968.1,79.9]);sv,sf=S;l=ring_of(sv,sf,c);g=geo(sv,sf,l);far=g[sf].min(1)>=15.5
stub=compact(sv,sf[~far]);rest=(sv,sf[far]);report('stub',*stub)
for x in oloop(stub[1]): print(len(x),stub[0][x].mean(0).round(1),g.max())
sV,sF=stub;lr=ring_of(sV,sF,c);cc=sV[lr].mean(0);n=np.zeros(3)
for a,b in zip(lr,lr[1:]+lr[:1]): n+=np.cross(sV[b]-cc,sV[a]-cc)
n/=np.linalg.norm(n);o=len(sV);sV=np.vstack([sV,sV[lr]+n*7]);k=len(lr);Q=[]
for i in range(k):
    a,b=lr[i],lr[(i+1)%k];Q+=[(b,a,o+i),(b,o+i,o+(i+1)%k)]
ile=(sV,np.vstack([sF,Q]))
farloop=max(oloop(ile[1]),key=lambda x:np.linalg.norm(ile[0][x].mean(0)-c));fl=ile[0][farloop]
V1,F1,s1=unionjoin(col,ile,res=1.6,fairw=6,c=c,R=17,rounds=3);print('seam',len(s1),'dist far',cKDTree(fl).query(s1)[0].min());V1=polish(V1,F1,s1,15,it=10)
V2,F2,s2=unionjoin((V1,F1),loopsub(*ap),res=1.6,fairw=6,rounds=3);V2=polish(V2,F2,s2,10);report('all',V2,F2)
cen=fl.mean(0);k=int(np.linalg.norm(V2-cen,axis=1).argmin());print('cap centre',np.linalg.norm(V2[k]-cen));F2=F2[(F2!=k).all(1)];V2,F2=compact(V2,F2);print('open ring',[(len(l),V2[l].mean(0).round(1)) for l in oloop(F2)])
lab=label(V2,F2,[O['ascending'],O['transverse'],O['descending'],O['sigmoid'],ile,ap])
print(np.bincount(lab))
import pickle;anus=max(oloop(O['sigmoid'][1]),key=lambda l:-O['sigmoid'][0][l][:,1].mean());an=O['sigmoid'][0][anus];print('anus',an.mean(0));pickle.dump(dict(anus=an,V=V2,F=F2,lab=lab,rest=rest,far=cen,src=[O[k] for k in('ascending','transverse','descending','sigmoid')],ap=ap,s1=s1,s2=s2,S=S),open('gut_colon.pkl','wb'))
N=['ascending','transverse','descending','sigmoid','ileum','appendix']
d={n:compact(V2,F2[lab==i]) for i,n in enumerate(N)};d['rest']=compact(*rest);write_glb('ic.glb',d)
