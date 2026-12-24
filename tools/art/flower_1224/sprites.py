"""Smaller pictures: lily, whole blossoms (peach, marsh marigold in daylight and in UV), honey bee, maize, lab tools, pollen,
and the schematic ovule. Usage: python3 sprites.py <outdir> <name>..."""
from parts import *
def strokes(A,segs,shadow=None):
    """Fine hairs: (x0,y0,x1,y1,width,hex)."""
    k=A.k;x0=int(min(min(s[0],s[2]) for s in segs)*k)-6;y0=int(min(min(s[1],s[3]) for s in segs)*k)-6;x1=int(max(max(s[0],s[2]) for s in segs)*k)+6;y1=int(max(max(s[1],s[3]) for s in segs)*k)+6
    x0,y0=max(0,x0),max(0,y0);x1,y1=min(A.w*k,x1),min(A.h*k,y1);im=Image.new('RGBA',(x1-x0,y1-y0));d=ImageDraw.Draw(im)
    for a,b,c,e,w,h in segs:d.line([a*k-x0,b*k-y0,c*k-x0,e*k-y0],fill=tuple(int(v*255) for v in hexrgb(h))+(255,),width=max(1,round(w*k)))
    p=np.asarray(im,np.float32)/255;A.over(x0,y0,p[...,:3],p[...,3],shadow)
# ── lily: 6 tepals, 6 stamens, 3-lobed stigma ──
def lily():
    A=Art(1415,1023,2 if not DRAFT else 2);g=np.random.default_rng(5)
    def shade(seed,tone=1.):
        def f(q):
            u,v,X,Y=q['u'],(q['v']-.5)*2,q['X'],q['Y'];n=15;w=v+.04*(noise(X,Y,60,seed)-.5)
            ve=(1-sstep(.05,.45,1-np.abs(np.mod(w*n,1)-.5)*2))*sstep(.05,.3,u);e,i=tissue(X,Y,4.2,seed=seed);mid=np.exp(-(v/.10)**2)
            sp,si=tissue(u*21,v*9,1.,seed=seed+4,jit=.3);dots=sstep(.52,.80,sp)*(si>.42)*sstep(.10,.18,u)*(1-sstep(.46,.60,u+np.abs(v)*.12))*(1-sstep(.70,.86,np.abs(v)))
            N=bump(q['N'],ni.gaussian_filter(-ve,1)*1.1+ni.gaussian_filter(e,.8)*.3+ni.gaussian_filter(dots,1.2)*6-mid*7+noise(X,Y,14,seed)*1.5,.55)
            c=light(N,['#5e0f35','#b03768','#ea7ca3','#fbb9cc','#ffe3ea','#fffafa'],wrap=.36,spec=.14,gloss=16,rim=.3,ao=q['cavity'](40,.6)*q['cavity'](12,.4)*tone)
            rose=clip(np.exp(-(v/.42)**2)*sstep(.02,.25,u)*(1-sstep(.72,1,u))*.75+mid*.35);c=lerp(c,c*np.array([.95,.50,.66],np.float32),rose)
            edge=sstep(.62,1,np.abs(v));c=lerp(c,c*.55+.45*np.array([1,.93,.95],np.float32)*c.max(-1,keepdims=True),edge*.8)
            c=lerp(c,c*.25+np.array([.62,.80,.40],np.float32)*c.mean(-1,keepdims=True),(1-sstep(.03,.24,u))*.85)
            c=lerp(c,c*np.array([.92,.66,.78],np.float32),ve*.4);c=lerp(c,c*np.array([.50,.10,.22],np.float32),dots*.9)
            if q['back'].any(): c=np.where(q['back'][...,None],c*np.array([.96,.86,.92],np.float32),c)
            return clip(c)
        return f
    P=lambda sp,w,ac,sd,**k:petal(A,sp,w,ac,seed=sd,shade=shade(sd,k.pop('tone',1.)),notch=-.02,blunt=.62,wave=0,shadow=(7,12,18,.6),**k)
    # stem and leaf behind
    def lf(q):
        v=(q['v']-.5)*2;p=np.abs(np.sin(v*22))**6;N=bump(q['N'],-p*1.2-np.exp(-(v/.05)**2)*4,.7);return light(N,LEAF,spec=.22,wrap=.35,ao=q['cavity'](30,.5))*(1-.22*p)[...,None]
    petal(A,[[668,912,-40],[800,800,-20],[1000,722,0],[1180,694,0],[1330,732,-10]],[10,42,60,50,30],[.25,.9,.3],cup=.4,ruffle=5,seed=91,shade=lf,notch=-.02,blunt=.75,wave=0)
    A.tube([[690,700],[682,790],[664,890],[630,1015]],(56,44,40,42),LEAF,shadow=(6,8,12,.5))
    # back pair, side pair
    P([[684,668,-20],[618,520,-40],[540,330,-60],[470,180,-80],[424,86,-140]],[30,84,132,140,112],[1,-.35,-.05],3,cup=.30,ruffle=12,tone=.94,roll=(.7,.7))
    P([[716,668,-20],[796,520,-40],[880,350,-60],[960,210,-90],[1024,130,-150]],[30,78,122,126,100],[1,.45,.05],7,cup=.30,ruffle=12,tone=.90,roll=(.7,.7))
    P([[676,682,0],[540,560,20],[370,410,36],[210,328,30],[84,352,0],[14,470,-50]],[26,70,96,96,84,60],[[.55,-.8,-.4],[.5,-.85,-.4],[.35,-.9,-.35],[.1,-.98,-.3],[-.3,-.9,-.3]],12,cup=.32,ruffle=9,roll=(.8,.6))
    P([[724,682,0],[860,560,20],[1030,408,36],[1190,318,30],[1316,338,0],[1396,452,-50]],[26,70,100,102,88,60],[[-.55,-.8,-.4],[-.5,-.85,-.4],[-.35,-.9,-.35],[-.1,-.98,-.3],[.3,-.9,-.3]],16,cup=.32,ruffle=9,tone=.98,roll=(.8,.6))
    # stamens, style
    FL=['#33501c','#7f9c45','#c8d991','#eff5cf','#ffffff'];RU=['#2a0b02','#6e2408','#b04a14','#dd7d33','#f8bd7c']
    def big(x,y,ang,sd):
        c,s=np.cos(ang),np.sin(ang)
        for m in (-1,1):
            def tex(N,u,v,X,Y,m=m):
                n=ni.gaussian_filter(np.random.default_rng(sd).random(u.shape).astype(np.float32),1.3);n=(n-.5)/n.std();M=bump(N,n*.55-np.exp(-((u-.2*m)/.16)**2)*7,.8);return light(M,RU,spec=.22,gloss=14,rim=.5)
            A.ball(x+m*8.5*c,y+m*8.5*s,14,64,RU,rot=ang,shadow=(6,8,9,.55),tex=tex)
        for i in range(60):
            a,b=g.normal(0,9),g.uniform(-58,58);A.ball(x+a*c-b*s,y+a*s+b*c,2.6,2.4,['#4a1604','#b4501a','#eb9348','#ffd9a4'],shadow=(.6,1,1.4,.5))
    S6=[((690,650),(660,430),(640,150),.14),((712,650),(772,430),(798,152),-.18),((684,652),(630,420),(556,214),.30),((718,652),(812,400),(880,214),-.28),((694,658),(676,470),(608,286),.12),((708,658),(748,470),(806,290),-.10)]
    for i,(a,b,e,an) in enumerate(S6):
        mid=[(a[0]+b[0])/2,(a[1]+b[1])/2+8];A.tube([[*a,0],[*mid,20],[*b,30],[*e,30]],(19,15,12,7),FL,shadow=(8,9,10,.45));big(e[0],e[1],an,30+i)
    A.tube([[700,668],[716,500],[752,330],[806,150],[850,52]],(30,25,23,22,27),['#21421a','#4f8032','#94bf5c','#d2e79b','#f7fce0'],shadow=(12,13,14,.5))
    ST=['#4d2440','#97638a','#d3a6bf','#f3d8e2','#fffafc']
    for a,b,r in [(842,36,0),(880,40,.5),(862,18,0)]:A.ball(a,b,20,17,ST,rot=r,shadow=(2,4,5,.55),spec=.6)
    papillae(A,861,28,32,20,60,3.6,seed=4,cols=['#5b2f4c','#ab7b9c','#e2bfd1','#fbeaf1','#ffffff'])
    A.tube([[699,664],[697,700],[691,742],[688,772]],(66,64,58,52),LEAF,spec=.12)
    # front pair, folding down over the edge
    P([[700,728,40],[606,634,110],[470,560,150],[330,566,170],[244,670,170],[222,806,140]],[34,80,104,114,106,74],[[.45,-.75,.3],[.40,-.85,.2],[.2,-.95,.1],[-.35,-.9,.1],[-.85,-.4,.1],[-.98,-.1,.1]],22,cup=-.16,ruffle=9,roll=(.4,.4))
    P([[698,728,40],[784,646,110],[884,588,150],[986,620,170],[1046,740,170],[1056,890,140]],[34,80,104,112,100,66],[[-.45,-.75,.3],[-.40,-.85,.2],[-.1,-.95,.1],[.45,-.85,.1],[.9,-.3,.1],[1,-.05,.1]],26,cup=-.16,ruffle=9,tone=.97,roll=(.4,.4))
    return A
# ── whole blossoms seen from the front, a little from the side ──
def blossom():
    A=Art(440,440);cx,cy=220,224;g=np.random.default_rng(3)
    for i in range(5):                     # sepal tips between the petals
        a=-np.pi/2+(i+.5)*2*np.pi/5;d=np.array([np.cos(a),np.sin(a)*.94]);A.tube([[cx+d[0]*60,cy+d[1]*60],[cx+d[0]*120,cy+d[1]*120],[cx+d[0]*158,cy+d[1]*158]],(46,38,8),GREEN,shadow=(2,4,6,.4))
    for i in [2,0,3,1,4]:
        a=-np.pi/2+i*2*np.pi/5+.05*(i%2);d=np.array([np.cos(a),np.sin(a)*.94]);t=[-np.sin(a),np.cos(a)*.94,.12]
        petal(A,[[cx+d[0]*r_,cy+d[1]*r_,z] for r_,z in [(12,0),(60,14),(120,34),(176,46),(210,30)]],[16,46,76,88,82],t,cup=.22,ruffle=6,seed=40+i,shadow=(5,7,10,.55),notch=.05,tone=.97,glow=.06)
    A.ball(cx,cy,34,31,['#3f1018','#8c2f3c','#c9655f','#eeb08c'],shadow=(1,3,8,.5),spec=.2);A.ball(cx,cy+1,21,18,['#2b1a08','#5d5418','#a3a544','#dfe08c'],spec=.2)
    for i in range(30):
        a=i/30*6.283+g.uniform(-.1,.1);r=g.choice([66,82,96,112])*g.uniform(.94,1.06);d=np.array([np.cos(a),np.sin(a)*.94]);b=g.uniform(-.14,.14);m=np.array([np.cos(a+b),np.sin(a+b)*.94])
        L=[[cx+d[0]*19,cy+d[1]*19],[cx+m[0]*r*.6,cy+m[1]*r*.6-5],[cx+d[0]*r,cy+d[1]*r-7]]
        A.tube(L,(4.2,3.2,2.4),FIL,shadow=(3,5,5,.45));anther(A,L[2][0],L[2][1],g.uniform(0,3.14),.52,seed=i,dust=5)
    A.tube([[cx,cy+3],[cx+2,cy-9],[cx+3,cy-24]],(14,9,8),GREEN,shadow=(4,6,6,.5));papillae(A,cx+3,cy-27,10.5,9,26,2.5,seed=9);return A
def marigold(uv=False):
    A=Art(560,560);cx,cy=280,286;g=np.random.default_rng(8)
    R0=['#121a4a','#3b4fae','#86a0ec','#c2d3ff','#eef3ff','#ffffff'] if uv else ['#6e3c00','#c98300','#f7bd0c','#ffdf3a','#fff38f','#fffde0']
    def shade(sd):
        def f(q):
            u,v,X,Y=q['u'],(q['v']-.5)*2,q['X'],q['Y'];ve=veins(u,v,X,Y,sd,7);e,_=tissue(X,Y,4,seed=sd);N=bump(q['N'],-ni.gaussian_filter(ve,1.1)*2+ni.gaussian_filter(e,.8)*.35,.55)
            c=light(N,R0,wrap=.38,spec=.22,gloss=22,rim=.3,ao=q['cavity'](30,.6));c=lerp(c,c*(np.array([.62,.60,.86]) if uv else np.array([.96,.78,.35])).astype(np.float32),ve*.6)
            if uv:                       # nectar guide: the base absorbs UV, dark streaks lead inwards
                w=v+.05*(noise(X,Y,30,sd)-.5);ray=1-sstep(.10,.55,1-np.abs(np.mod(w*3.5,1)-.5)*2)
                m=np.maximum(1-sstep(.36,.52,u+.06*(noise(X,Y,18,sd)-.5)),ray*(1-sstep(.62,.84,u+np.abs(v)*.22)));c=lerp(c,c*np.array([.10,.09,.26],np.float32)+np.array([.03,.02,.09],np.float32),m*.94)
            else: c=lerp(c,c*np.array([.98,.86,.45],np.float32),(1-sstep(0,.4,u))*.6)
            return clip(c)
        return f
    for i in [2,3,0,1,4]:
        a=-np.pi/2+i*2*np.pi/5;d=[np.cos(a),np.sin(a)*.96];petal(A,[[cx+d[0]*r_,cy+d[1]*r_,z] for r_,z in [(14,0),(80,20),(160,44),(228,50),(268,26)]],[24,78,122,130,104],[-np.sin(a),np.cos(a)*.96,.14],cup=.26,ruffle=6,seed=60+i,shade=shade(60+i),shadow=(6,9,13,.6),notch=.0,blunt=.5)
    K=['#0b0a22','#1e1b48','#3d3a7e','#7a78c4','#c5c6f5'] if uv else GOLD
    F=['#0d0c28','#262457','#4c4a92','#8a88cf'] if uv else ['#8a6a08','#d8b020','#f6e06a','#fff7c0']
    for i in range(64):
        a=i*2.39996;r=34+62*np.sqrt((i+.5)/64)*g.uniform(.92,1.05);d=[np.cos(a),np.sin(a)*.95];x,y=cx+d[0]*r,cy+d[1]*r-6
        A.tube([[cx+d[0]*24,cy+d[1]*24],[(cx+d[0]*24+x)/2,(cy+d[1]*24+y)/2-3],[x,y]],(5,4,3.5),F,shadow=(2,4,4,.4))
        if 1:A.ball(x,y,5.6,10.5,K,rot=a+np.pi/2+g.uniform(-.3,.3),shadow=(2,4,4,.5),spec=.4)
    for i in range(9):
        a=i*2.39996;r=7.5*np.sqrt(i);A.ball(cx+np.cos(a)*r*1.15,cy+np.sin(a)*r-4,8.5,13,['#10222e','#23485a','#4a7f92','#93bfcf'] if uv else GREEN,rot=np.cos(a)*.4,shadow=(2,3,4,.5),spec=.4)
    return A
def marigoldUV(): return marigold(True)
# ── honey bee, side view, heading right (wings are separate so they can beat) ──
def bee():
    A=Art(560,400);g=np.random.default_rng(6);BK=['#0b0503','#24140a','#4a2d17','#80552f','#c79a66']
    def leg(p,w=8): A.tube(p,(w,w*.8,w*.62,w*.4),BK,shadow=(3,5,6,.4))
    leg([[372,250],[392,296],[414,316],[436,348]],9);leg([[330,258],[326,304],[336,330],[352,360]],9)
    # abdomen
    axis=spline([[292,206],[236,214],[170,246],[112,300],[92,330]]);W=[96,140,142,104,14]
    def ab(q):
        u,X,Y=q['u'],q['X'],q['Y'];s=u*6.2+.05*(q['v']-.5)**2*8;fr=np.mod(s,1);band=sstep(.36,.46,fr)*(1-sstep(.92,1.,fr));N=bump(q['N'],sstep(0,.08,fr)*5+noise(X,Y,5,3)*1.5,.6)
        a=light(N,['#4a2203','#9c5a0c','#e09a24','#ffd166','#fff0b8'],spec=.35,gloss=30,rim=.45,ao=.7+.3*sstep(0,.12,fr));b=light(N,['#050302','#170d07','#36200f','#6b4526','#c39a6e'],spec=.5,gloss=36,rim=.4);return lerp(a,b,np.where(u>.83,1,band))
    A.tube(axis[::8].tolist(),W,BK,shade=ab,shadow=(6,12,14,.45))
    segs=[];L=resample(axis,200);T=np.gradient(L,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)
    for i in range(2600):
        t=g.uniform(.0,.86);k=int(t*199);fr=(t*6.2)%1
        if .30<fr<.92 and g.random()<.75: continue
        w=np.interp(t,np.linspace(0,1,5),W)/2;v=g.uniform(-1,1);v=np.sign(v)*abs(v)**.7;n=np.array([-T[k,1],T[k,0]]);p=L[k]+n*v*w;d=T[k]*g.uniform(7,13)+n*v*g.uniform(1,6);lit=clip(.55-(n[1]*v)*.45+g.uniform(-.2,.2));segs.append((*p,*(p+d),.7,'#%02x%02x%02x'%tuple((ramp(np.array(lit),['#7a4c14','#d79a3c','#ffe09a','#fff8dc'])*255).astype(int))))
    strokes(A,segs)
    # hind leg with its flat basket
    leg([[300,250],[270,292],[262,322]],13);A.ball(262,330,14,27,BK,rot=.25,shadow=(3,6,7,.5),spec=.5);leg([[258,352],[254,372],[266,390]],8)
    def fuzz(cx,cy,rx,ry,n,cols,ln,seed):
        g=np.random.default_rng(seed);S=[]
        for i in range(n):
            a=g.uniform(0,6.283);r=np.sqrt(i/n);r=1-r;x,y=cx+np.cos(a)*rx*r,cy+np.sin(a)*ry*r;l=ln*g.uniform(.6,1.15);dx,dy=np.cos(a)*(.35+r)*l+g.normal(0,1.4)-l*.25,np.sin(a)*(.35+r)*l+g.normal(0,1.4)+l*.1
            lit=clip(.58-.42*np.sin(a)*r-.30*np.cos(a)*r+g.uniform(-.16,.16)-.05);S.append((x,y,x+dx,y+dy,.85,'#%02x%02x%02x'%tuple((ramp(np.array(lit),cols)*255).astype(int))))
        strokes(A,S,(5,8,9,.4))
    A.ball(340,196,66,60,['#2a1505','#7a4a16','#c98d3a','#f4cc80'],shadow=(5,9,11,.5));fuzz(340,196,64,58,5200,['#3a1d06','#8d5516','#d99a3f','#ffd98c','#fff6d8'],21,2)
    A.ball(424,226,34,42,BK,rot=-.25,shadow=(4,7,9,.5),spec=.4);fuzz(414,204,24,24,900,['#4a280c','#a86d24','#eebb66','#fff0c4'],12,3)
    def eye(N,u,v,X,Y):
        e,_=tissue(X,Y,3.2,seed=2);return light(bump(N,ni.gaussian_filter(e,.8)*1.4,.6),['#050304','#1c1014','#3c2630','#7d6470','#e4d5dc'],spec=.9,gloss=40)
    A.ball(434,220,15,27,BK,rot=-.25,shadow=(1,3,4,.5),tex=eye)
    for p in ([[444,200],[466,176],[500,180]],[[436,196],[450,164],[482,152]]):A.tube(p,(5.5,5,6),BK,shadow=(3,5,6,.4))
    A.tube([[436,264],[444,284],[440,306]],(9,6,3),['#3a1a06','#8c4a18','#d08a48'],shadow=(2,4,5,.4));leg([[386,246],[420,280],[452,284],[470,304]],8);return A
def beePollen():
    """Pollen on the same bee: packed basket on the hind leg and dust in the hair."""
    A=Art(560,400);g=np.random.default_rng(16);P=[]
    for i in range(110):
        a,r=g.uniform(0,6.283),np.sqrt(g.random());P.append((262+np.cos(a)*r*21,330+np.sin(a)*r*31))
    A.ball(262,330,23,33,GOLD,rot=.2,shadow=(3,6,7,.5))
    for x,y in sorted(P,key=lambda p:p[1]):pollen(A,x,y,g.uniform(3.2,4.6))
    for i in range(70):
        a,r=g.uniform(.2,2.9),g.uniform(.45,1.05);pollen(A,340+np.cos(a)*r*62,196+np.sin(a)*r*58,g.uniform(2.6,4))
    for i in range(26):pollen(A,g.uniform(170,290),g.uniform(262,292)-(0),g.uniform(2.4,3.6))
    return A
def wing():
    """Fore and hind wing, root at (300,250), pointing up and back."""
    A=Art(330,270);VE=['#6b5a3c','#a8926a','#e2d3b0']
    def w(spine,wd,ac):
        def f(q):
            u,v=q['u'],(q['v']-.5)*2;N=bump(q['N'],noise(q['X'],q['Y'],40,4)*5,.4);c=light(N,['#7fa6bb','#bfe0ec','#eefaff','#ffffff'],spec=.25,gloss=12);ed=1-sstep(.0,.05,1-np.abs(v));return c,.42+.18*sstep(.9,1,(N@HALF))+.3*ed
        petal(A,spine,wd,ac,cup=.1,ruffle=3,seed=5,shade=f,notch=0,blunt=.55,wave=0,shadow=None)
    w([[300,250,0],[250,206,0],[176,176,0],[96,176,0],[60,190,0]],[8,28,40,40,30],[.3,-1,0]);w([[300,248,0],[240,170,0],[160,96,0],[70,44,0],[26,34,0]],[8,30,50,56,42],[.6,-.8,0])
    for p in ([[300,248],[232,152],[140,66],[60,14]],[[300,248],[230,168],[140,100],[40,58]],[[262,210],[196,160],[120,132],[50,84]],[[190,120],[176,140],[160,138]],[[126,76],[110,96],[104,118]],[[80,40],[74,62],[60,72]],[[300,250],[220,196],[140,178],[70,186]],[[210,190],[180,206],[130,208]]):A.tube(p,(4.2,2.6,1.6),VE,spec=.3)
    return A
# ── maize: tassel (male) at the top of the plant; ear with silks (female) lower on the stalk ──
def strap(A,sp,w,ac,seed,cup=.35,shadow=(6,9,12,.5),cols=LEAF,ruffle=6,blunt=.9,roll=(0,0)):
    def f(q):
        v=(q['v']-.5)*2;p=np.abs(np.sin(v*34+noise(q['X'],q['Y'],50,seed)*2))**5;m=np.exp(-(v/.085)**2);N=bump(q['N'],m*7-p*1.0,.7);c=light(N,cols,spec=.2,wrap=.35,ao=q['cavity'](24,.55))*(1-.20*p)[...,None];return clip(lerp(c,c*.45+np.array([.50,.58,.33],np.float32),m*.75*(1-.6*q['u'])))
    petal(A,sp,w,ac,cup=cup,ruffle=ruffle,seed=seed,shade=f,notch=-.02,blunt=blunt,wave=0,shadow=shadow,roll=roll)
STK=['#1b3a12','#3f7022','#7ca83e','#bdd77a','#f0f7c8']
def cornTassel():
    A=Art(500,820);g=np.random.default_rng(4);x=250
    strap(A,[[x,640,-30],[150,540,-20],[58,520,0],[12,620,10]],[24,36,30,12],[.2,-.95,.2],1)
    A.tube([[x,820],[x,600],[x,430],[x,300]],(40,36,24,13),STK,shadow=(5,7,10,.4))
    TS=['#4a3a10','#93803a','#cfc06a','#efe6a8','#fffbe0']
    def branch(p,w,n,s,sd):
        g=np.random.default_rng(sd);L=resample(spline(p),200);A.tube(p,(w,w*.8,w*.45),['#48581c','#95a546','#d6dc8c'],shadow=(4,6,7,.4));T=np.gradient(L,axis=0)
        for i in range(n):
            t=.12+.86*i/n;k=int(t*199);a=np.arctan2(T[k,1],T[k,0]);m=1 if i%2 else -1;h=a+m*.42;q=s*(1-.35*t);bx,by=L[k,0]+np.cos(h)*q*8,L[k,1]+np.sin(h)*q*8
            A.ball(bx,by,q*11,q*4.6,TS if g.random()<.7 else ['#4d2a24','#97634c','#d6a57a','#f6dcb0'],rot=h,shadow=(1.5,2.5,3,.5),spec=.3)
            if g.random()<.62:                # anthers hang out on thin threads
                ex,ey=bx+np.cos(h)*q*7+g.uniform(-2,2),by+np.sin(h)*q*7+g.uniform(9,16)*q;A.tube([[bx+np.cos(h)*q*7,by+np.sin(h)*q*7],[ex,ey]],(1.3,1),['#c9c08a','#fffbe0'],n=30);A.ball(ex,ey+5*q,2.7*q,7*q,GOLD,rot=g.uniform(-.4,.4),shadow=(1,2,2.5,.5),spec=.4)
    B=[([[x,400],[176,330],[112,300],[70,330]],20),([[x,400],[330,336],[396,306],[436,338]],21),([[x,372],[170,270],[104,214],[56,216]],22),([[x,372],[336,272],[400,216],[450,220]],23),([[x,346],[184,226],[132,142],[96,116]],24),([[x,346],[318,226],[372,146],[410,122]],25),([[x,330],[214,196],[184,96],[166,52]],26),([[x,330],[288,196],[322,98],[340,56]],27)]
    for p,sd in B:branch(p,9,30,1.15,sd)
    branch([[x,420],[250,300],[252,160],[250,18]],13,58,1.35,30)
    strap(A,[[x+4,696,30],[330,560,60],[430,500,70],[490,590,60]],[30,40,34,14],[-.2,-.95,.2],3)
    A.tube([[x-23,694],[x,702],[x+23,694]],(12,15,12),STK,shadow=(1,3,4,.4));return A
def cornEar():
    A=Art(500,820);g=np.random.default_rng(7);x=330
    strap(A,[[x,300,-30],[410,190,-20],[468,170,0],[494,260,0]],[22,34,30,14],[-.2,-.95,.2],4)
    A.tube([[x+6,0],[x+3,200],[x,420],[x-2,640],[x-4,820]],(34,40,46,50,54),STK,shadow=(5,7,10,.4))
    for y in (300,640):A.tube([[x-27,y],[x,y+7],[x+28,y]],(11,13,11),STK,shadow=(1,3,4,.4))
    # leaf whose sheath holds the ear
    strap(A,[[x,640,0],[420,560,20],[476,600,30],[492,700,30]],[34,44,36,16],[-.3,-.92,.2],6)
    ax=np.array([-.46,-.888]);nx=np.array([.888,-.46]);b=np.array([316,650.]);P=lambda a,c,z=0:[*(b+ax*a+nx*c),z]
    HK=['#1d4414','#4a7d28','#8fba4a','#cbe28a','#f6fbd2']
    # silks first group (behind the husk tip)
    SI=[['#7a3a22','#c98a5a','#f0cf96','#fff4cf'],['#8a3430','#d57f62','#f7c49a','#fff0d6'],['#8f7a34','#d8c573','#f7ecb4','#fffdf0']]
    def silk(n,z,sd,spread,long):
        r=np.random.default_rng(sd)
        for i in range(n):
            o=r.uniform(-1,1);s=P(300,o*15);h=o*spread+r.uniform(-14,14);dr=r.uniform(.5,1.)*long
            tip=P(400+r.uniform(-6,46)*(1-abs(o)*.5),h);e=[max(16,tip[0]-14+o*44+r.uniform(-20,20)),tip[1]+dr*(.5+abs(o)*.6)];m=[(tip[0]*1.0+e[0])/2-12+o*16,(tip[1]+e[1])/2-18]
            A.tube([s[:2],P(366,o*24+r.uniform(-4,4))[:2],tip[:2],m,e],(3.6,3.2,2.8,2.4,1.8),SI[r.integers(3)],shadow=(2,3.5,3.5,.4),n=90,spec=.5)
    silk(26,0,1,70,90)
    def husk(c0,c1,c2,w,sd,L=372,z=0,sh=(5,8,11,.5)): strap(A,[P(-6,c0*.3,z),P(110,c0,z+14),P(240,c1,z+12),P(L,c2,z)],[34,w,w*.92,10],[*nx,0],sd,cup=-.42,shadow=sh,cols=HK,ruffle=3,blunt=.95)
    husk(-26,-26,-8,50,11,360);husk(28,28,10,50,12,366);silk(34,0,2,78,140);husk(0,0,0,58,13,352,20)
    husk(-34,-44,-62,32,14,300,30);husk(38,42,44,30,15,270,30)
    A.slab(closed([P(-34,-10)[:2],P(-14,-44)[:2],P(34,-54)[:2],P(82,-40)[:2],P(58,-8)[:2],P(84,34)[:2],P(40,56)[:2],P(-10,44)[:2],[x+24,720],[x-24,722]]),STK,edge=34,shadow=(4,7,9,.5),spec=.2,cells=dict(size=5,stretch=4,ang=1.1,seed=4),cellk=.25,wall=.1);return A
# ── lab tools ──
STEEL=['#1f272d','#56646e','#9fb0ba','#dfe8ec','#ffffff']
def tweezers():
    """Pointed tweezers, tips together at (12,150)."""
    A=Art(620,300)
    A.tube([[600,60],[420,70],[220,112],[70,142],[14,150]],(30,28,20,9,3),STEEL,shadow=(4,7,8,.4),spec=.6,flat=.35)
    A.tube([[600,66],[420,128],[230,156],[80,155],[14,152]],(30,28,20,9,3),STEEL,shadow=(4,9,10,.55),spec=.7,flat=.35)
    A.ball(596,64,20,19,STEEL,shadow=(2,4,5,.4),spec=.6)
    for i in range(9):A.tube([[330+i*13,132-i*2.6-12],[336+i*13,148-i*3]],(4,4),STEEL,shadow=(1,2,2,.4),n=30)
    return A
def scalpel():
    """Blade tip at (10,60), handle to the right."""
    A=Art(620,120);A.slab([[10,64],[60,34],[190,28],[206,40],[206,74],[120,82],[50,76]],STEEL,edge=9,shadow=(3,6,7,.5),spec=.6);A.slab([[14,65],[50,74],[120,80],[206,72],[206,66],[120,70],[56,66]],['#8fa3ae','#dfe8ec','#ffffff'],edge=3)
    A.tube([[196,54],[330,56],[600,60]],(38,34,40),['#152a33','#2f5866','#6799a8','#b6d9e2','#f2fcff'],shadow=(4,7,8,.5),spec=.6)
    for i in range(10):A.tube([[230+i*12,40],[230+i*12,71]],(4,4),['#1b343e','#6799a8'],shadow=None,n=30)
    return A
def lilyAnther():
    """One lily anther on the end of its filament; anther centre (120,110)."""
    A=Art(420,220);g=np.random.default_rng(2);RU=['#2a0b02','#6e2408','#b04a14','#dd7d33','#f8bd7c'];A.tube([[410,196],[300,170],[200,138],[124,112]],(17,15,12,8),['#33501c','#7f9c45','#c8d991','#eff5cf','#ffffff'],shadow=(4,7,8,.4))
    for m in (-1,1):
        def tex(N,u,v,X,Y,m=m):
            n=ni.gaussian_filter(np.random.default_rng(3).random(u.shape).astype(np.float32),1.6);n=(n-.5)/n.std();return light(bump(N,n*.6-np.exp(-((v-.2*m)/.15)**2)*9,.8),RU,spec=.22,gloss=14,rim=.5)
        A.ball(120-m*4,110+m*15,92,24,RU,rot=.25,shadow=(4,7,8,.5),tex=tex)
    for i in range(150):
        a,b=g.uniform(-88,88),g.normal(0,15);A.ball(120+a*.97-b*.25,110+a*.25+b*.97,3.8,3.5,['#5a1e06','#c0601e','#f3a050','#ffe0ae'],shadow=(.8,1.4,1.8,.5))
    return A
def grain(cols=POL):
    A=Art(96,96)
    def tex(N,u,v,X,Y):
        e,i=tissue(X,Y,11,seed=3);return light(bump(N,-np.exp(-(e/.30)**2)*-5+0*e,1.),cols,spec=.5,gloss=20,rim=.55)
    A.ball(47,47,41,40,cols,tex=tex);return A
def grainLily():
    A=Art(150,96)
    def tex(N,u,v,X,Y):
        e,i=tissue(X,Y,9,seed=3);return light(bump(N,np.exp(-(e/.30)**2)*4-np.exp(-(v/.13)**2)*7,1.),['#4a1604','#a8480f','#ea8b33','#ffcf8e','#fff3dc'],spec=.4,gloss=20,rim=.55)
    A.ball(75,48,68,40,POL,tex=tex);return A
def ovuleModel():
    """Schematic ovule for the enlargements: R=260 px, centre (330,330), micropyle straight up; egg drawn by the page."""
    A=Art(660,680);R=260;x,y=330,340;f=lambda P:np.asarray(P,float)*R+np.array([x,y])
    ST=['#46521f','#87954a','#b9c27a','#dde2ab','#f4f5d2'];A.tube(f([[-.58,-1.20],[-.80,-.92],[-.90,-.45],[-.90,.15],[-.72,.66],[-.30,.94]]),(44,42,40,40,44,40),ST,shadow=(5,9,12,.5),spec=.15)
    def horse(rx,ry,irx,iry,g0,g1,d):
        a=np.linspace(-np.pi/2+g0,1.5*np.pi-g0,200);b=np.linspace(-np.pi/2+g1,1.5*np.pi-g1,200);o=np.stack([np.cos(a)*rx,np.sin(a)*ry],-1);i=np.stack([np.cos(b)*irx,np.sin(b)*iry],-1);t=np.linspace(0,1,14)[1:-1,None];cap=lambda p,q,s:(1-t)*p+t*q+np.array([s,0])*np.sin(t*np.pi);return np.concatenate([o,cap(o[-1],i[-1],d),i[::-1],cap(i[0],o[0],-d)])
    A.slab(f(ellipse(0,.02,.70,.86)),['#1c1a0a','#3f3a18','#6a6430'],edge=16,spec=0,wrap=.5)
    A.slab(f(horse(.86,1.0,.69,.83,.10,.13,.04)),['#6d4a20','#c0935a','#ecd19d','#fbeed0','#fffaf0'],edge=24,cells=dict(size=17,seed=61),cellk=.4,wall=.16,shadow=(5,9,12,.55))
    A.slab(f(horse(.655,.80,.56,.71,.13,.16,.03)),['#4f5a22','#97a34c','#cfd58c','#f1f3c6','#fffff0'],edge=13,cells=dict(size=13,seed=62),cellk=.45,wall=.18,shadow=(3,5,7,.5))
    A.slab(f(ellipse(0,.02,.535,.69)),['#7d7a34','#c2bd6e','#ebe5ab','#faf7d6','#ffffff'],edge=26,cells=dict(size=14,seed=63),cellk=.4,wall=.16,shadow=(2,4,6,.45))
    A.tube(f([[0,-.70],[0,-.58],[0,-.44]]),(17,13,12),['#6b5a24','#8e7c38'],spec=0)
    A.slab(f(ellipse(0,.09,.40,.575)),['#b98f86','#e6cbb8','#f8ebd9','#fffaf0','#ffffff'],edge=46,depth=-.55,spec=.08,outline=.55,ao=lambda X,Y,D:.80+.2*sstep(0,60,D));return A
if __name__=='__main__':
    import sys
    for n in sys.argv[2:]: globals()[n]().save(f'{sys.argv[1]}/{n}.webp',div=1 if n=='lily' else 2)
