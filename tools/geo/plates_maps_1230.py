"""板塊／地震／火山世界圖產生器（assets/earth/plates_2/*_1230_v1.png）
用法：python3 plates_maps_1230.py <資料資料夾> <輸出資料夾>
資料資料夾要放：pb.json（Bird 2003 PB2002_boundaries.json）、eq.csv（plotly/datasets earthquakes-23k.csv）、
vo.csv（plotly/datasets volcano_db.csv）、land.json（world-atlas land-50m 轉成的 GeoJSON）。"""
import json,csv,math,sys,collections
from PIL import Image,ImageDraw,ImageFont
D=sys.argv[1].rstrip('/')+'/'; W,H=1672,941; X0,X1,Y0,Y1=101,1646,25,846; LEFT=20.0; S=3
px=lambda lon: X0+((lon-LEFT)%360)*(X1-X0)/360
py=lambda lat: 440-lat*4.85
# ---- boundaries: merge microplates into the plates shown in class ----
PAR=dict(AM='EU',YA='EU',ON='EU',SU='EU',AT='EU',AS='EU',BU='EU',MO='EU',BS='EU',MS='EU',TI='AU',BH='AU',SB='AU',WL='AU',SS='AU',CR='AU',NH='AU',FT='AU',BR='AU',TO='AU',NI='AU',KE='AU',NB='PA',MN='PA',CL='PA',MA='PS',OK='NA',SO='AF',ND='SA',AP='SA',PM='CA',GP='NZ',EA='PA',JZ='PA',SW='SC',SL='AN',RI='CO')
pb=json.load(open(D+'pb.json'))
lines=[]
for f in pb['features']:
    p=f['properties']; a,b=p['PlateA'],p['PlateB']
    if PAR.get(a,a)==PAR.get(b,b): continue
    g=f['geometry']; parts=g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]
    lines+=[[(x,y) for x,y,*_ in l] for l in parts]
# ---- quakes / volcanoes ----
TESTS=[(36,39,-118,-114),(70,75,50,60),(49,51,76,80),(40,43,86,91),(-23,-21,-141,-137),(25,30,61,65),(26,28,70,73)]
quakes=[]
for r in csv.DictReader(open(D+'eq.csv')):
    la,lo,m=float(r['Latitude']),float(r['Longitude']),float(r['Magnitude'])
    if any(a<=la<=b and c<=lo<=d for a,b,c,d in TESTS): continue   # nuclear test sites
    quakes.append((lo,la,m))
BAD=('Uncertain','Holocene?','Pleistocene-Fumarol','Hot Springs','Seismicity')
volc=[]
for r in csv.DictReader(open(D+'vo.csv',encoding='utf-8',errors='replace')):
    if r['Status'] in BAD: continue
    try: volc.append((float(r['Longitude']),float(r['Latitude']),r['Status']))
    except ValueError: pass
hima=[v for v in volc if 72<=v[0]<=97 and 26<=v[1]<=36]
print('lines',len(lines),'quakes>=5.8',sum(q[2]>=5.8 for q in quakes),'>=6',sum(q[2]>=6 for q in quakes),'volc',len(volc),'himalaya volc',hima)
land=json.load(open(D+'land.json'))
OCEAN=(196,230,248); LAND=(249,242,216); ORG=(250,150,6); BLUE=(6,87,182); RED=(214,10,22); INK=(20,20,20)
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc'
import os
if not os.path.exists(FB): FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
font=lambda s: ImageFont.truetype(FB,s*S,index=3)
def render(mode):
    dim = mode!='all'
    ocean,landc,bg=((128,138,146),(150,148,140),(156,156,156)) if dim else (OCEAN,LAND,(255,255,255))
    m=Image.new('RGB',((X1-X0)*S,(Y1-Y0)*S),ocean); d=ImageDraw.Draw(m)
    T=lambda lon,lat,off: ((( lon-LEFT)*(X1-X0)/360+off)*S,(py(lat)-Y0)*S)
    geoms=[g for f in land.get('features',[land]) for g in [f['geometry']]]
    for g in geoms:
        polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        for poly in polys:
            ring=poly[0]; un=[ring[0]]; off=0
            for (a,_),(b,y) in zip(ring,ring[1:]):
                if b-a>180: off-=360
                elif a-b>180: off+=360
                un.append((b+off,y))
            if off: un+= [(un[-1][0],-90),(un[0][0],-90)]
            for k in (-1,0,1,2):
                pts=[T(x,y,k*(X1-X0)) for x,y in un]
                d.polygon(pts,fill=landc,outline=(96,96,92))
    g=(96,96,96)
    for lat in (60,0,-60): d.line([(0,(py(lat)-Y0)*S),((X1-X0)*S,(py(lat)-Y0)*S)],fill=(150,160,165) if not dim else g,width=S)
    def seg(l,w,col):
        for (a,b),(c,e) in zip(l,l[1:]):
            x1,x2=px(a)-X0,px(c)-X0
            if abs(x1-x2)>(X1-X0)/2: continue
            d.line([(x1*S,(py(b)-Y0)*S),(x2*S,(py(e)-Y0)*S)],fill=col,width=w*S)
    def dot(lo,la,r,col):
        x,y=(px(lo)-X0)*S,(py(la)-Y0)*S; d.ellipse([x-r*S,y-r*S,x+r*S,y+r*S],fill=col)
    for l in lines: seg(l,3,ORG)
    if mode in ('all','quakes'):
        for lo,la,mg in quakes:
            if mg>=5.8: dot(lo,la,2.2,BLUE)
    if mode in ('all','volcanoes'):
        for lo,la,st in volc: dot(lo,la,3.6,RED)
    elif mode=='quakes': 
        for lo,la,st in volc: dot(lo,la,2.6,(110,30,34))
    im=Image.new('RGB',(W*S,H*S),bg); im.paste(m,(X0*S,Y0*S)); d=ImageDraw.Draw(im)
    d.rectangle([X0*S,Y0*S,X1*S,Y1*S],outline=INK,width=2*S)
    for lat,t in ((60,'60°N'),(0,'0°'),(-60,'60°S')): d.text(((X0-14)*S,py(lat)*S),t,font=font(30),fill=INK,anchor='rm')
    for t,lon,lat,sz in LABELS:
        for i,s in enumerate(t):
            d.text((px(lon)*S,(py(lat)+(i-(len(t)-1)/2)*(sz+4))*S),s,font=font(sz),fill=INK,anchor='mm',stroke_width=3*S,stroke_fill=(255,255,255))
    y=890*S
    d.ellipse([498*S,y-13*S,524*S,y+13*S],fill=RED); d.text((545*S,y),'火山',font=font(32),fill=INK,anchor='lm')
    d.ellipse([756*S,y-13*S,782*S,y+13*S],fill=BLUE); d.text((803*S,y),'地震',font=font(32),fill=INK,anchor='lm')
    d.line([(1006*S,y),(1062*S,y)],fill=ORG,width=7*S); d.text((1083*S,y),'板塊交界',font=font(32),fill=INK,anchor='lm')
    d.text(((X1)*S,925*S),'資料：USGS・Smithsonian GVP・Bird (2003)・Natural Earth',font=font(20),fill=(70,70,70),anchor='rm')
    return im.resize((W,H),Image.LANCZOS)
# [lines, lon, lat, size]
LABELS=[(['歐亞板塊'],82,52,32),(['北美洲板塊'],-103,52,32),(['菲律賓海','板塊'],134,17,27),(['太平洋板塊'],-155,6,32),(['印度','板塊'],82,-10,27),
 (['非洲板塊'],2,12,32),(['澳洲板塊'],133,-25,32),(['納斯卡','板塊'],-93,-22,30),(['南美洲','板塊'],-55,-13,30),(['南極板塊'],-145,-72,32)]
out=sys.argv[2]
for mode,name in (('all','all'),('quakes','quakes'),('volcanoes','volcanoes'),('boundaries','boundaries')):
    render(mode).save(f'{out}/earth_plates_2_evidence_{name}_1230_v1.png',optimize=True)
