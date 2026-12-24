"""Cut pistils: pistil (8 ovules, 395x1043), single (1 ovule, 450x906), multi (5 ovules, 607x1318), ovule (861x1216) and
the changed states: multiFruit (pod) and ovuleCoat (seed coat). Shapes follow the tube routes used by the animations."""
from parts import *
import json,pathlib
G=json.loads((pathlib.Path(__file__).parent/'routes.json').read_text())
def body(A,sil,face,loc,style=None,edge=20,size=9,seed=3,skin=GREEN,cut=CUT,dark=DARK,depth=.9,band=16,locedge=34,shadow=(6,9,13,.6),canal=None):
    A.slab(sil,skin,edge=edge,shadow=shadow,spec=.35,cells=dict(size=size*.55,stretch=2.2,ang=1.57,seed=seed),cellk=.22,wall=.12)
    def wt(c,X,Y,D,e,i): return lerp(c,c*np.array([.76,.87,.55],np.float32),np.exp(-((D-band)/(band*.28))**2)*.45)
    A.slab(face,cut,edge=5,cells=dict(size=size,seed=seed+1),cellk=.5,spec=.18,tex=wt)
    if canal: canal()
    if loc is not None: A.slab(loc,dark,edge=locedge,depth=-depth,spec=.1,wrap=.25,cells=dict(size=size*.8,seed=seed+2),cellk=.4,ao=lambda X,Y,D:.52+.5*sstep(0,locedge*1.2,D),outline=.7)
def sym(x,half): return np.concatenate([spline([[x-a,b] for a,b in half]),spline([[x+a,b] for a,b in half][::-1])])
def stig(A,x,y,rx,ry,neck,n,r,seed=2,cols=None,pc=None):
    A.slab(closed([[x-neck,y+ry*2.6],[x-neck*1.25,y+ry*1.5],[x-rx*.86,y+ry*.75],[x-rx,y],[x-rx*.7,y-ry*.75],[x,y-ry],[x+rx*.7,y-ry*.75],[x+rx,y],[x+rx*.86,y+ry*.75],[x+neck*1.25,y+ry*1.5],[x+neck,y+ry*2.6],[x,y+ry*2.75]]),cols or ['#2f4a14','#6f9030','#b5c860','#e6eca2','#fbfddb'],edge=rx*.5,shadow=(4,7,9,.55))
    papillae(A,x,y,rx*.97,ry*.98,n,r,seed=seed,cols=pc)
def small_ovule(A,x,y,r,ang,seed=0):
    """Whole ovule (not cut) with its micropyle dimple."""
    def tex(N,u,v,X,Y):
        e,i=tissue(X,Y,r*.17,seed=seed);d=np.hypot((u-np.cos(ang)*.62)/.20,(v-np.sin(ang)*.62)/.20);N=bump(N,ni.gaussian_filter(e,.8)*.5-np.exp(-d*d)*5,.9)
        c=light(N,OVU,spec=.4,wrap=.32,rim=.5);return lerp(c,c*np.array([.45,.28,.22],np.float32),np.exp(-(d*1.25)**2)*.95)
    A.ball(x,y,r,r*.95,OVU,shadow=(r*.18,r*.3,r*.4,.7),tex=tex)
def pistil():
    A=Art(395,1043);x=206
    sil=np.concatenate([spline([[150,96],[150,240],[146,400],[138,500],[110,560],[60,630],[22,720],[10,810],[24,900],[64,970],[130,1012],[164,1036]]),[[206,1040],[248,1036]],spline([[248,1036],[282,1012],[338,966],[374,895],[385,806],[370,716],[332,628],[290,560],[270,500],[263,400],[262,240],[262,96]])])
    face=np.concatenate([spline([[164,96],[164,240],[160,400],[153,505],[127,570],[80,640],[44,724],[33,808],[46,890],[82,954],[142,994],[180,1014]]),[[206,1018],[232,1014]],spline([[232,1014],[268,994],[318,952],[352,888],[363,806],[350,722],[314,638],[272,570],[255,505],[250,400],[249,240],[249,96]])])
    loc=closed([[206,585],[238,618],[280,660],[312,724],[324,804],[314,880],[280,932],[232,962],[180,962],[132,932],[98,880],[86,804],[98,724],[130,660],[174,618]],10)
    def canal():
        A.tube([[205,96],[206,240],[207,400],[207,520],[207,600],[206,640]],(17,19,22,28,40,56),['#24350e','#4d6420','#7f9540'],spec=0)
        A.tube([[206,100],[207,240],[208,400],[208,520],[208,600],[207,650]],(9,11,14,19,30,46),['#101c08','#1d2f0d','#33491b'],spec=0)
    body(A,sil,face,loc,size=11,edge=24,band=20,locedge=44,seed=40,canal=canal)
    # placenta ridges and ovules on short stalks
    O=[[145,690],[113,763],[103,833],[125,898],[275,690],[302,760],[303,820],[285,875]]
    wall=[[112,676],[86,752],[78,834],[100,908],[306,676],[332,752],[334,828],[312,898]]
    for i,(o,w) in enumerate(zip(O,wall)):
        A.ball(w[0],w[1],13,17,['#6f7a2e','#a9b45c','#dfe3a4','#f3f3cd'],shadow=(2,4,5,.5),spec=.1);A.tube([w,[(o[0]+w[0])/2,(o[1]+w[1])/2+3],o],(13,10,11),['#6f7a2e','#b9bf68','#f0eebb'],shadow=(2,5,6,.5))
        small_ovule(A,o[0],o[1],25,.55 if i<4 else np.pi-.55,seed=i)
    stig(A,x,56,112,46,56,190,8.6,seed=5);return A
def ovule_big(A,coat=False,s=1.,ox=0.,oy=0.,cells=True):
    """The single anatropous ovule. Own frame 861x1216 ('U px'); s,ox,oy place it in another picture."""
    f=lambda P:np.asarray(P,float)*s+np.array([ox,oy])
    C1=['#2c1207','#6f3817','#a9683a','#d7a26c','#f6dcb0'] if coat else ['#6d4a20','#c0935a','#ecd19d','#fbeed0','#fffaf0']
    C2=['#351908','#81491f','#bb7f49','#e4b885','#fae6c4'] if coat else ['#4f5a22','#97a34c','#cfd58c','#f1f3c6','#fffff0']
    C3=['#401f0c','#8f5a2c','#c9945c','#eccb9b','#fdf0d4'] if coat else ['#7d7a34','#c2bd6e','#ebe5ab','#faf7d6','#ffffff']
    cs=lambda z,q:dict(size=z*s,seed=q)
    sh=(5*s,10*s,16*s,.6)
    # stalk and raphe: from the floor up the right side to the top end
    R=[[486,1206],[524,1190],[566,1144],[612,1084],[652,1012],[676,920],[686,800],[690,660],[680,520],[640,380],[570,270],[490,205],[420,180]]
    wd=[92,86,78,72,68,62,58,58,60,64,66,60,40];wd=[w*s for w in wd]
    if not coat:
        A.tube(f(R),wd,['#46521f','#87954a','#b9c27a','#dde2ab','#f4f5d2'],shadow=sh,spec=.12)
    def horse(cx,cy,rx,ry,irx,iry,gapo,gapi,yb,yi):
        """Layer round the sac, open at the bottom: outer ellipse, inner ellipse, rounded lobe tips at the mouth."""
        a=np.linspace(np.pi/2+gapo,2.5*np.pi-gapo,200);b=np.linspace(np.pi/2+gapi,2.5*np.pi-gapi,200)
        o=np.stack([cx+np.cos(a)*rx,cy+np.sin(a)*ry],-1);i=np.stack([cx+np.cos(b)*irx,cy+np.sin(b)*iry],-1)
        t0=np.linspace(0,1,14)[1:-1,None];cap=lambda p,q,d:(1-t0)*p+t0*q+np.array([d,0])*np.sin(t0*np.pi)
        return np.concatenate([o,cap(o[-1],i[-1],-14),i[::-1],cap(i[0],o[0],14)])
    if coat: A.slab(f(ellipse(396,556,275,372)),C2,edge=30*s,cells=cs(20,64),cellk=.4,wall=.18,hole=[f(ellipse(400,545,187,285))])
    else: A.slab(f(ellipse(396,546,268,358)),['#1c1a0a','#3f3a18','#6a6430'],edge=20*s,spec=0,wrap=.5)
    A.slab(f(horse(394,560,344,452,262,364,.10,.16,0,0)),C1,edge=34*s,cells=cs(22,61) if cells else None,cellk=.4,shadow=sh,wall=.16)
    A.slab(f(horse(396,560,256,358,216,316,.13,.17,0,0)),C2,edge=20*s,cells=cs(17,62) if cells else None,cellk=.45,shadow=(3*s,5*s,8*s,.5),wall=.18)
    if not coat:
        # chalaza: the coats and the inner tissue join here, and the vein from the stalk ends here
        A.slab(f(closed([[330,330],[318,262],[322,196],[352,150],[400,140],[450,150],[480,196],[482,262],[470,330],[400,346]])),['#5f6426','#a9ad5c','#dcdc9c','#f3f2cb','#fffff2'],edge=30*s,cells=cs(17,65) if cells else None,cellk=.4,wall=.16)
        a=np.linspace(.20,-1.42,40);V=np.stack([396+np.cos(a)*300,560+np.sin(a)*404],-1);V=np.concatenate([[[p[0]-5,p[1]] for p in R[:7]],V[::4],[[418,178],[404,214]]])
        A.tube(f(V),[25*s,21*s,18*s,17*s,18*s],['#7c8a36','#b4c062','#e0e6a0'],spec=.1)
        nuc=closed([[400,896],[366,890],[300,850],[232,760],[196,640],[192,500],[226,370],[300,280],[400,252],[500,280],[574,370],[608,500],[604,640],[568,760],[500,850],[434,890]])
        A.slab(f(nuc),C3,edge=30*s,cells=cs(19,63) if cells else None,cellk=.4,shadow=(2*s,4*s,7*s,.45),wall=.16)
        A.tube(f([[402,892],[402,862],[401,820]]),[12*s,9*s,8*s],['#6b5a24','#8e7c38'],spec=0)
        A.slab(f(ellipse(400,545,187,285)),['#b98f86','#e6cbb8','#f8ebd9','#fffaf0','#ffffff'],edge=60*s,depth=-.55,spec=.08,outline=.55,ao=lambda X,Y,D:.80+.2*sstep(0,70*s,D))
    return A
def ovule(): return ovule_big(Art(861,1216))
def ovuleCoat(): return ovule_big(Art(861,1216),coat=True)
def single():
    A=Art(450,906);x=225;W=np.array(G['WALL'],float)
    half=[[25,58],[24,140],[25,250],[30,310],[48,352],[96,390],[158,446],[202,520],[218,610],[208,700],[172,784],[112,846],[72,872],[66,898]]
    inn=[[14,62],[13,140],[14,250],[19,316],[37,364],[82,402],[141,458],[182,526],[197,610],[188,694],[156,770],[104,826],[60,850],[52,896]]
    def w(P): return np.concatenate([spline([[x-a,b] for a,b in P]),spline([[x+a,b] for a,b in P][::-1])])
    A.slab(w(half),GREEN,edge=20,shadow=(6,9,13,.6),spec=.35,cells=dict(size=5,stretch=2.2,ang=1.57,seed=3),cellk=.22,wall=.12)
    A.slab(w(inn),CUT,edge=5,cells=dict(size=9,seed=4),cellk=.5,spec=.18)
    A.tube([[224.5,70],[224.5,200],[224.5,360],[225,384],[226,398]],(9,9,10,13,20),['#24350e','#3f5618','#617a2c'],spec=0)
    A.tube([[225,74],[225,200],[225,360],[225,386],[226,402]],(5,5,5.5,8,14),['#101c08','#1a2b0c'],spec=0)
    A.slab(W,DARK,edge=46,depth=-.9,spec=.1,wrap=.3,cells=dict(size=8,seed=6),cellk=.4,ao=lambda X,Y,D:.55+.5*sstep(0,50,D),outline=.7)
    M=.233;ovule_big(A,s=M,ox=178.5-389*M,oy=750-1000*M)
    A.slab(closed([[176,803],[190,795],[206,791],[222,794],[240,802],[206,812]]),CUT,edge=6,shadow=None,outline=.1)
    stig(A,x,33,49,27,25,110,5.2,seed=6);return A
def multi_parts():
    R=[np.array(q).reshape(-1,2) for q in G['ROUTE']]
    OV=[[311,478],[307,611],[306,752],[309,894],[319,1030]];RX=[61,58,56,59,70];RY=[48,57,60,60,56]
    # right edge of the placenta: 8 px outside the outermost tube still on it
    E=[];tops=[0]+[c[1]+8 for c in [[0,447],[0,588],[0,735],[0,880],[0,1022]]]
    for j in range(5):
        for a,b in R[j]:
            leave=R[j][-1][1]-RY[j]*.30
            if (E[-1][1]+4 if E else 392)<b<leave: E.append([a+(8.5 if j else 9),b])
    return R,OV,RX,RY,np.array(E)
def multi(fruit=False):
    A=Art(607,1318);R,OV,RX,RY,E=multi_parts()
    if fruit: skin=['#0f3512','#2c6b24','#5da23a','#9bd05c','#dcf3a4'];cut=['#2f5f1c','#6fa63c','#aed66c','#dcf0a8','#f7fddc'];dark=['#153010','#2f5a20','#558a37','#7fb455','#a9d57c']
    else: skin,cut,dark=GREEN,CUT,DARK
    x=305
    out=[[262,60],[266,120],[266,220],[258,282],[222,328],[150,392],[80,500],[36,630],[22,760],[34,890],[72,1010],[134,1112],[196,1188],[222,1240],[230,1306]]
    outR=[[348,60],[344,120],[345,220],[354,282],[392,328],[462,392],[530,500],[572,630],[586,760],[574,890],[536,1010],[474,1112],[414,1188],[388,1240],[380,1306]]
    inL=[[278,60],[281,120],[281,220],[274,290],[240,344],[172,408],[106,512],[64,636],[51,760],[62,884],[98,998],[156,1094],[218,1170],[242,1236],[248,1302]]
    inR=[[333,60],[330,120],[330,220],[338,290],[374,344],[440,408],[504,512],[544,636],[557,760],[546,884],[510,998],[452,1094],[392,1170],[368,1236],[362,1302]]
    q=lambda a,b:np.concatenate([spline(a),spline(b[::-1])])
    loc=closed([[300,372],[350,380],[404,420],[460,500],[502,620],[518,752],[508,880],[474,990],[424,1076],[356,1128],[286,1130],[214,1092],[160,1010],[122,900],[104,760],[118,620],[160,500],[220,414]],10)
    def canal():   # opens onto the placenta
        A.tube([[305,64],[305,200],[304,300],[288,356],[270,384]],(30,30,32,34,40),[skin[0],dark[1],dark[2]],spec=0)
        A.tube([[306,68],[306,200],[305,300],[290,356],[266,392]],(22,22,24,26,30),[dark[0],dark[0],dark[1]],spec=0)
    body(A,q(out,outR),q(inL,inR),loc,size=12,edge=26,band=22,locedge=60,seed=50,skin=skin,cut=cut,dark=dark,canal=canal)
    # placenta: a thick ridge down the left wall
    L=np.array([[272,374],[206,418],[148,500],[108,610],[92,740],[98,880],[126,1000],[172,1078],[206,1094]],float)
    pl=np.concatenate([E[2::3],[[190,1058],[204,1090]],spline(L)[::-1]])
    A.slab(pl,cut,edge=16,cells=dict(size=11,seed=57),cellk=.5,shadow=(6,6,10,.6),spec=.2)
    A.tube([p*[1,1]+[20,0] for p in L[1:-1]],(8,10,11,11,10,8),['#6f8a2c','#b8c964','#eef2b4'],spec=.1)
    for j,(o,rx,ry) in enumerate(zip(OV,RX,RY)):
        st=R[j][-9:];p=np.concatenate([[st[0]+[-12,-6]],st+[0,3]]);m=st[-1]
        ST=['#5d6d26','#a6b558','#dfe59f','#fafbd8']
        A.tube(p[:-1:2].tolist()+[[m[0]+16,m[1]+5]],(30,24,21,20,22),ST if not fruit else ['#2c5a1c','#73a844','#b9dc83','#e9f7c4'],shadow=(3,6,7,.6),spec=.25)
        if fruit:                                # empty place: the seeds are drawn by the animation
            A.slab(ellipse(o[0]+6,o[1],rx*.92,ry*.92),dark,edge=22,depth=-.7,spec=.08,outline=.3,alpha=.9);continue
        # ovule lying on its side, two coats open at the left, just above the stalk
        ax=np.arctan2(m[1]-4-o[1],m[0]-o[0]);cc,qq=np.cos(ax),np.sin(ax)
        tr=lambda P:np.stack([o[0]+P[:,0]*cc-P[:,1]*qq,o[1]+P[:,0]*qq+P[:,1]*cc],-1)
        def hs(k,ki,g):
            a=np.linspace(g,2*np.pi-g,120);return tr(np.concatenate([np.stack([np.cos(a)*(rx+5)*k,np.sin(a)*(ry+2)*k],-1),np.stack([np.cos(a)*(rx+5)*ki,np.sin(a)*(ry+2)*ki],-1)[::-1]]))
        A.ball(o[0],o[1],rx,ry*.96,OVU,rot=ax,shadow=(6,10,11,.7),spec=.1)
        A.slab(tr(ellipse(0,0,rx*.86,ry*.80)),['#7d7a34','#c9c07a','#f1e8bc','#fdf8e2','#ffffff'],edge=16,cells=dict(size=8,seed=70+j),cellk=.4,wall=.15)
        A.slab(hs(1.03,.86,.20),['#6d4a20','#c0935a','#ecd19d','#fbeed0','#fffaf0'],edge=6,cells=dict(size=7,seed=80+j),cellk=.4,shadow=(2,3,4,.5))
        A.slab(hs(.83,.72,.26),['#4f5a22','#97a34c','#cfd58c','#f1f3c6','#fffff0'],edge=4,shadow=(1,2,3,.45))
        A.slab(tr(ellipse(4,0,rx*.66,ry*.56)),['#c08f92','#edcfc4','#fcefe2','#fffaf4','#ffffff'],edge=14,spec=.2,outline=.4)
    if fruit: # withered style and stigma
        stig(A,x,30,80,24,40,60,6.5,seed=8,cols=['#2c1808','#6b4420','#a87843','#cfa66e','#ecd2a2'],pc=['#2c1808','#6b4420','#9c6c3a','#c59b62','#e2c491'])
        A.glaze(q(out[:5],outR[:5]),'#9a6a34',.75,14,inside=q(out[:6],outR[:6]))
    else: stig(A,x,30,82,26,42,120,7,seed=8)
    return A
def multiFruit(): return multi(True)
if __name__=='__main__':
    import sys
    for n in sys.argv[2:]: globals()[n]().save(f'{sys.argv[1]}/{n}.webp')
