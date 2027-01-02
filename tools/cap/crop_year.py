"""裁一個年度的會考自然科原卷成題目圖。只裁指定的新年度，舊年度不用重做。

用法（在任一空資料夾執行）：
  python3 crop_year.py <年度> <試題本.pdf> [--dewm]
需要：pdftoppm、pdfplumber、Pillow、numpy、scipy（--dewm 另需 pikepdf）。
輸出：out/<年度>/NN.webp、g<起>-<迄>.webp（題組引文）、out/<年度>/meta.json（題目開頭文字）。
裁完一定要逐張看圖；程式印出的 flags 是可能裁壞的位置。
--dewm：原卷有浮水印蓋住題目時才加（104～110 年那種）。
"""
import pdfplumber,re,subprocess,os,json,glob,sys
from PIL import Image
import numpy as np
from scipy import ndimage
y=sys.argv[1]; PDF=sys.argv[2]; d=f'out/{y}'; DPI=200; S=DPI/72
os.makedirs(d,exist_ok=True); os.makedirs(f'pages/{y}',exist_ok=True)
if '--dewm' in sys.argv:
    import pikepdf
    doc=pikepdf.open(PDF)
    for p in doc.pages:
        x=p.obj.Resources.get('/XObject',{})
        names=[k for k,v in x.items() if str(v.get('/Subtype'))=='/Form' and len(v.get('/Resources',{}).get('/XObject',{}))]
        if not names: continue
        c=p.obj.Contents
        data=b''.join(s.read_bytes() for s in c) if isinstance(c,pikepdf.Array) else c.read_bytes()
        for k in names: data=re.sub(re.escape(k.encode())+rb'\s+Do\b',b'',data)
        p.obj.Contents=doc.make_stream(data)
    PDF=f'pages/{y}/clean.pdf'; doc.save(PDF)
meta={}; flags=[]; words_bad=[]
def save(im,path):
    im=im.convert('L')
    if im.width>1400: im=im.resize((1400,round(im.height*1400/im.width)),Image.LANCZOS)
    im.save(path,'WEBP',quality=82,method=6)
def trim(a):
    ys,xs=np.where(a<225)
    if len(ys)==0: return None
    return (max(xs.min()-12,0),max(ys.min()-12,0),min(xs.max()+13,a.shape[1]),min(ys.max()+13,a.shape[0]))
subprocess.run(['pdftoppm','-r',str(DPI),'-gray','-png',PDF,f'pages/{y}/p'],check=True)
pages=sorted(glob.glob(f'pages/{y}/p*.png'))
if True:
    with pdfplumber.open(PDF) as pdf:
        groups=[]
        for i,p in enumerate(pdf.pages):
            if i==0: continue
            ws=p.extract_words()
            lines=p.extract_text_lines()
            items=[]
            for w in ws:
                m=re.match(r'^(\d{1,2})\.(?!\d)',w['text'])
                if m and w['x0']<70.5: items.append((w['top'],'q',int(m[1]),None))
            for l in lines:
                t=l['text'].replace(' ','')
                g=re.match(r'^請?閱讀下列.{0,12}?回答.{0,4}?(?:(\d{1,2})[～~\-至](\d{1,2}))?',t)
                if l['x0']<80 and re.match(r'^請?閱讀下列',t):
                    items.append((l['top'],'g',None,t))
            # footer: page number / turn-page note
            foot=p.height-40
            for l in lines:
                t=l['text'].replace(' ','')
                if l['top']>p.height*0.85 and ((re.fullmatch(r'\d{1,2}',t) and l['top']>p.height*0.9 and abs(l['x0']-p.width/2)<40) or '請翻頁' in t or '試題結束' in t): foot=min(foot,l['top']-3)
            items.sort()
            img=np.array(Image.open(pages[i]).convert('L'))
            ink=(img[:, int(45*S):int((p.width-40)*S)]<225).sum(axis=1)
            x0,x1=int(45*S),int((p.width-40)*S)
            a=img[:int(foot*S), x0:x1]
            ink=a<235
            bounds=[(t-3.5)*S for t,_,_,_ in items]
            dil=ndimage.binary_dilation(ink,np.ones((13,13)))
            for b_ in bounds:
                r=int(b_)
                if 2<r<ink.shape[0]-2: dil[r-1:r+1, ~ink[r-2:r+2].any(axis=0)]=False
            lab,n_=ndimage.label(dil)
            boxes=ndimage.find_objects(lab)
            seg=lambda yy: sum(1 for b_ in bounds if b_<=yy)-1
            assign=[None]*len(boxes)
            order=sorted(range(len(boxes)),key=lambda j:boxes[j][0].start)
            for j in order:
                sy,sx=boxes[j]; h=sy.stop-sy.start; wd=sx.stop-sx.start
                assign[j]=seg((sy.start+sy.stop)/2)
                zone=any(b_-4*S<=(sy.start+sy.stop)/2<=b_+18*S for b_ in bounds)
                cap_ok=False
                if h<22*S and wd<170*S and sx.start+x0>110*S:
                    bx=(max((sx.start+x0)/S,0),max(sy.start/S,0),min((sx.stop+x0)/S,p.width),min(sy.stop/S,p.height))
                    txt_=(p.crop(bx).extract_text() or '').replace(' ','')
                    cap_ok=bool(re.match(r'^[圖表][(（]',txt_)) or not zone
                if cap_ok:
                    up=[m for m in order if m!=j and assign[m] is not None and boxes[m][0].stop<=sy.start+8 and sy.start-boxes[m][0].stop<14*S
                        and boxes[m][0].stop-boxes[m][0].start>30*S and min(sx.stop,boxes[m][1].stop)-max(sx.start,boxes[m][1].start)>0.5*wd]
                    if up: assign[j]=assign[max(up,key=lambda m:boxes[m][0].stop)]
                for b_ in bounds:
                    if sy.start<b_-25*S/2 and sy.stop>b_+25*S/2 and (b_-sy.start)>0.2*h and (sy.stop-b_)>0.2*h:
                        flags.append((y,i+1,'straddle',items[seg(b_+1)][2],round(sy.start/S),round(sy.stop/S),round((sx.start+x0)/S)))
            if any(assign[j]<0 and boxes[j][0].stop-boxes[j][0].start>6*S for j in range(len(boxes))): flags.append((y,i+1,'above-first'))
            for w in ws:
                cx=int((w['x0']+w['x1'])/2*S)-x0; cy=int((w['top']+w['bottom'])/2*S)
                if not(0<=cy<lab.shape[0] and 0<=cx<lab.shape[1]): continue
                want=seg(cy)
                if want<0: continue
                reg=lab[int(w['top']*S):int(w['bottom']*S), max(int(w['x0']*S)-x0,0):max(int(w['x1']*S)-x0,0)]
                ls=reg[reg>0]
                if ls.size==0: continue
                got=assign[np.bincount(ls).argmax()-1]
                if got!=want: words_bad.append((y,i+1,items[want][2],items[got][2] if got>=0 else None,w['text'][:14]))
            for k,(t,typ,n,txt) in enumerate(items):
                ids=[j+1 for j in range(len(boxes)) if assign[j]==k]
                own=np.where(np.isin(lab,ids),a,255).astype(np.uint8)
                bb=trim(own)
                if bb is None: flags.append((y,i+1,'empty',n)); continue
                im=Image.fromarray(own).crop(bb)
                if typ=='q':
                    save(im,f'{d}/{n:02d}.webp'); head=next((l['text'] for l in lines if abs(l['top']-t)<4 and l['x0']<70.5),'')
                    meta[str(n)]={'page':i+1,'head':re.sub(r'^\d{1,2}\.\s*','',head)[:24]}
                else:
                    groups.append((i+1,t,im))
        # name groups by the following question number and stated range
        for pg,t,im in groups:
            line=[l for l in pdf.pages[pg-1].extract_text_lines() if abs(l['top']-t)<1][0]['text'].replace(' ','')
            m=re.search(r'(\d{2})\D{1,3}(\d{2})題',line)
            if not m:
                txt=pdf.pages[pg-1].crop((40,t-2,pdf.pages[pg-1].width-30,t+40)).extract_text().replace(' ','').replace('\n','')
                m=re.search(r'(\d{2})\D{1,3}(\d{2})題',txt)
            if not m: flags.append((y,pg,'group-range?',line)); a=b=None
            else: a,b=int(m[1]),int(m[2])
            name=f'g{a}-{b}' if a else f'g_p{pg}_{int(t)}'
            save(im,f'{d}/{name}.webp')
json.dump(meta,open(f'{d}/meta.json','w'),ensure_ascii=False)
# 檢查：題目底部若有一小塊和內文分開、又不靠左，多半是下一題圖上的標籤被切錯邊（要人工看圖）
def stray_tail(p):
    a=np.array(Image.open(p).convert('L'))<200; H,W=a.shape
    rows=np.where(a.any(axis=1))[0]
    if len(rows)<2: return False
    cut=np.where(np.diff(rows)>9)[0]
    if len(cut)==0: return False
    xs=np.where(a[rows[cut[-1]+1]:].any(axis=0))[0]
    return xs.min()>0.3*W
print('底部有分離小塊（多數是圖說，逐張確認）',[f[:-5] for f in sorted(os.listdir(d)) if f.endswith('.webp') and f[0]!='g' and stray_tail(f'{d}/{f}')])
print(len(meta),'questions, groups',sorted(f[:-5] for f in os.listdir(d) if f.startswith('g')))
print('flags',flags)
from itertools import groupby
for key,g in groupby(words_bad,key=lambda z:z[:4]): g=list(g); print(key,len(g),[z[4] for z in g][:5])
