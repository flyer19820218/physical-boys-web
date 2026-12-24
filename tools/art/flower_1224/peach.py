"""Peach blossom cut in half lengthwise, 1175 x 982. Four of five petals stay (the front one went with the cut half)."""
from parts import *
def peach():
    A=Art(1175,982);r=np.random.default_rng(12)
    sep=lambda b,m,t,w,seed,a=(.1,-.5,.8): petal(A,[b,m,t],[w*.62,w*.9,w,w*.86,w*.60,w*.34],a,cup=.35,ruffle=2,seed=seed,notch=0,wave=0,blunt=.55,shade=sepal_shade(seed))
    def sepal_shade(seed):
        def f(q):
            v=(q['v']-.5)*2;ve=veins(q['u'],v,q['X'],q['Y'],seed,3.5);e,i=tissue(q['X'],q['Y'],5,seed=seed);N=bump(q['N'],ni.gaussian_filter(e,1)*.8-ve*1.5,.6)
            c=light(N,GREEN,spec=.2,wrap=.4,ao=q['cavity'](16,.5));c=lerp(c,c*.62,ve*.5);return lerp(c,c*np.array([1.25,.62,.62],np.float32),sstep(.8,1.05,q['u'])*.5)
        return f
    # back sepals peeping between the petals
    sep([545,640,-150],[462,540,-170],[404,436,-190],50,31,(.9,.45,.2));sep([635,640,-150],[720,540,-170],[782,440,-190],50,32,(.9,-.45,.2))
    # two back petals
    petal(A,[[640,655,-110],[676,530,-122],[716,390,-134],[748,262,-118],[772,140,-66]],[20,56,112,158,176,168],[1,.20,.10],cup=.24,ruffle=10,seed=4,tone=.90,glow=.10,notch=.045,roll=(0,0))
    petal(A,[[540,655,-100],[504,530,-108],[462,390,-116],[430,262,-96],[410,134,-40]],[20,58,116,164,184,176],[1,-.20,-.12],cup=.24,ruffle=10,seed=11,tone=.93,glow=.12,notch=.05)
    # side sepals, bent back under the wings
    sep([506,676,-20],[410,672,14],[268,606,20],46,33,(.12,-.62,.7));sep([674,676,-20],[770,672,14],[912,606,20],46,34,(-.12,-.62,.7))
    # wing petals: broad cupped sheets seen from inside, the near margin rolled over
    petal(A,[[506,660,-10],[420,572,14],[292,468,24],[166,344,8],[62,206,-56]],[18,52,100,128,130,112],[[.60,-.62,-.52],[.52,-.70,-.5],[.62,-.55,-.62],[.74,-.44,-.62]],cup=.30,ruffle=9,seed=21,glow=.04,notch=.012,roll=(2.1,.5),tone=.97)
    petal(A,[[674,660,-10],[762,572,14],[888,470,24],[1012,348,8],[1112,216,-56]],[18,52,100,128,130,112],[[-.60,-.62,-.52],[-.52,-.70,-.5],[-.62,-.55,-.62],[-.74,-.44,-.62]],cup=.30,ruffle=9,seed=27,glow=.05,notch=.014,roll=(2.1,.5),tone=.97)
    # ── floral cup: far inner wall ──
    rim=[[474,646],[520,628],[590,622],[660,628],[706,646]]
    inner=np.concatenate([spline(rim),spline([[706,646],[690,690],[655,735],[590,752],[525,735],[490,690],[474,646]])])
    A.slab(inner,['#2a1606','#6b3d14','#a8702a','#d3a552','#eccf8a'],edge=26,depth=-.6,cells=dict(size=6,seed=5),cellk=.7,spec=.12,shadow=(0,4,8,.5),ao=lambda X,Y,D:clip(1.05-(Y-625)/130*.75,.2,1))
    # ── stamens: far ones first (shorter, dimmer), then near ──
    far=[(548,632,520,430,512,238),(556,630,545,420,548,206),(567,630,562,440,566,268),(616,630,622,440,632,276),(626,630,640,420,646,214),(634,632,660,430,668,250),(538,634,486,450,470,280),(645,634,702,450,722,282),(530,636,470,470,420,300),(655,636,716,470,762,306)]
    for i,(a,b,c,d,e,f) in enumerate(far): sw=r.uniform(-9,9);stamen(A,[[a,b,-60],[c+sw,d,-60],[(c+e)/2-sw*.8,(d+f)/2,-60],[e,f,-60]],s=.82,w=(7,5,3.8),seed=40+i,dim=.88,dust=10,ang=r.uniform(-.55,.55)+(e-590)/900)
    near=[(488,652,392,480,262,176),(494,652,420,470,298,140),(500,653,440,450,372,150),(506,654,466,420,412,92),(512,655,484,410,458,118),(518,656,505,420,486,172),(484,655,372,520,214,262),
          (692,652,790,480,922,172),(686,652,768,460,862,168),(680,653,742,440,838,126),(674,654,724,430,776,184),(668,655,696,430,683,134),(696,655,808,520,972,262),(662,656,684,440,742,96)]
    order=[6,12,0,7,1,8,2,9,3,13,10,4,5,11]
    for i in order:
        a,b,c,d,e,f=near[i];sg=1 if a<590 else -1;bow=sg*(8+abs(e-a)*.10);sw=r.uniform(-4,4);stamen(A,[[a,b,20],[(a+c)/2+bow*.5,(b+d)/2+10,20],[c-bow*.6+sw,d,20],[(c+e)/2-bow*1.1-sw,(d+f)/2,20],[e,f,20]],s=1.0,seed=60+i,ang=r.uniform(-.45,.45)+(e-590)/800)
    pistil(A)
    # ── cut face of the cup, receptacle and stalk ──
    for m in (0,1):
        X=lambda P:[[1180-p[0],p[1]] if m else p for p in P]
        outer=spline(X([[462,640],[470,690],[492,752],[534,806],[556,852],[560,975]]));ov=np.concatenate([outer,X([[590,975],[590,760]]),spline(X([[590,712],[540,708],[508,686],[489,652],[474,638]]))])
        if m==0: L=ov
        else: Rr=ov
    body=np.concatenate([spline([[462,640],[468,690],[490,752],[532,806],[555,852],[558,972]]),spline([[558,972],[590,979],[622,972]]),spline([[622,972],[625,852],[648,806],[690,752],[712,690],[718,640]]),spline([[718,640],[706,634],[691,654],[668,690],[636,712],[590,718],[544,712],[512,690],[489,654],[474,634],[462,640]])])
    A.slab(body,GREEN,edge=30,cells=dict(size=4,stretch=1.8,ang=1.57,seed=8),cellk=.25,wall=.12,shadow=(4,10,14,.6),spec=.25,wrap=.3)
    face=np.concatenate([spline([[472,646],[480,692],[503,746],[545,800],[568,850],[571,966]]),[[590,970]],spline([[609,966],[612,850],[635,800],[677,746],[700,692],[708,646]]),spline([[704,642],[690,662],[668,697],[636,720],[590,726],[544,720],[512,697],[490,662],[476,642]])])
    def ft(c,X,Y,D,e,i):
        d=np.abs(X-590);core=np.exp(-((d-0)/46)**2)*sstep(715,770,Y)*(1-sstep(800,880,Y));c=lerp(c,c*np.array([1.02,.96,.80],np.float32),core)
        return c*(.93+.07*sstep(0,8,D))[...,None]
    A.slab(face,CUT,edge=5,cells=dict(size=8,seed=9),cellk=.5,spec=.16,tex=ft,shadow=(0,1,3,.4))
    for m in (1,-1):   # vascular strands: stalk → cup wall (petals, stamens) and → ovary
        for pts,w in [([[9,962],[9,900],[14,850],[34,800],[66,758],[92,706],[110,654]],(6.5,6.5,6.5,6,5,4,2)),([[4,962],[4,900],[6,850],[16,805],[30,770],[34,738]],(4.5,4.5,4.5,4.5,4,2))]:
            q=[[590+m*a,b] for a,b in pts];A.tube(q,[z*1.45 for z in w],['#7d9a3a','#a9c05a'],spec=0);A.tube(q,w,['#7a8f2c','#c6d272','#f7f8c4'],spec=.2)
    # front rim of nectary glow
    A.glaze(spline([[492,664],[514,700],[545,722],[590,728],[636,722],[667,700],[690,664],[660,690],[590,712],[520,690]]),'#7a4a12',.35,5)
    return A
def pistil(A,x=590):
    """Carpel cut lengthwise: stigma, style with canal, ovary wall, locule, one hanging ovule on its stalk."""
    half=[[13,62],[12,140],[11.5,250],[12,350],[14,410],[21,452],[42,492],[66,532],[79,580],[78,628],[62,674],[38,702],[0,712]]
    L=[[x-a,b] for a,b in half];Rr=[[x+a,b] for a,b in half[:-1]][::-1]
    sil=np.concatenate([spline(L),spline([[x,712]]+Rr)])
    A.slab(sil,GREEN,edge=17,shadow=(7,9,13,.62),spec=.35,cells=dict(size=3.6,stretch=2.4,ang=1.57,seed=3),cellk=.22,wall=.12)
    inn=[[8.2,66],[7.6,140],[7.4,250],[8,350],[9.4,410],[15,454],[35,496],[58,536],[70,582],[69,627],[55,668],[33,692],[0,700]]
    face=np.concatenate([spline([[x-a,b] for a,b in inn]),spline([[x+a,b] for a,b in inn][::-1])])
    loc=closed([[x-2,506],[x+26,522],[x+44,560],[x+47,604],[x+38,646],[x+14,670],[x-14,670],[x-38,646],[x-47,604],[x-44,560],[x-26,522]])
    def wt(c,X,Y,D,e,i):
        g=np.exp(-((D-13)/3.4)**2)*sstep(520,560,Y);return lerp(c,c*np.array([.74,.86,.52],np.float32),g*.55)   # band of tissue that will become the stone
    A.slab(face,CUT,edge=4,cells=dict(size=6.8,seed=4),cellk=.5,spec=.18,tex=wt)
    # long cells of the style + canal
    A.tube([[x,60],[x,250],[x,420],[x-1,470],[x-2,512]],(3.4,3.2,3.6,5,9),['#1d2b0c','#3d5119','#6b7f34'],spec=0)
    A.tube([[x+.8,64],[x+.8,250],[x+.8,420],[x,470],[x-1,506]],(1.5,1.4,1.6,2.2,4),['#0e1806','#1b2a0b'],spec=0)
    # locule: a deep hollow
    A.slab(loc,DARK,edge=30,depth=-.95,shadow=None,spec=.1,wrap=.2,cells=dict(size=5.5,seed=6),cellk=.45,ao=lambda X,Y,D:.50+.5*sstep(0,34,D),outline=.7)
    st=[[x+45,548],[x+35,536],[x+20,533],[x+9,541],[x+4,554]]
    # placenta + stalk from the wall, ovule hanging, micropyle up beside the stalk
    A.ball(x+45,549,9,15,CUT,rot=-.35,shadow=(-2,4,5,.6))
    ovule_section(A,x-4,602,49,rot=-.10,seed=20)
    A.tube([[x+47,549],[x+37,551],[x+33,570],[x+33,600],[x+26,628],[x+12,645]],(13,10.5,9.5,8.5,8,5),['#6f5226','#bb9558','#ecd3a0','#fdf2d8'],shadow=(-3,4,5,.6))
    A.tube([[x+45,549],[x+37,552],[x+33.5,570],[x+33,600],[x+26,627],[x+13,643]],(2.6,2.4,2.2,2,2),['#7f8a2e','#c9ce72'],spec=0)
    # stigma
    A.slab(closed([[x-13,70],[x-17,48],[x-30,34],[x-34,24],[x-22,12],[x,8],[x+22,12],[x+34,24],[x+30,34],[x+17,48],[x+13,70],[x,76]]),['#2f4a14','#6f9030','#b5c860','#e6eca2','#fbfddb'],edge=16,shadow=(4,7,9,.55))
    papillae(A,x,23,32,15,64,4.1,seed=2)
    for a,b,q in [(-19,17,5.4),(8,13,6),(23,20,5),(-4,24,5)]: pollen(A,x+a,b,q)
if __name__=='__main__':
    import sys;peach().save(sys.argv[1])
