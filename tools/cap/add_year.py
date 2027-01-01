"""把一個新年度的會考題「加進」網站與單元分類表。舊年度一律不動、不重新分類。

用法：python3 tools/cap/add_year.py <年度> <crop_year.py 的 out/<年度> 資料夾> <分類檔>
分類檔每行：題號 答案 課代碼 分頁        例：  1 C density_1 1
（課代碼與分頁名稱見同資料夾 catalog.json；# 開頭為註解）
會改：assets/cap/<年度>/、cap_data_0101_v1.js、各課 HTML 的掛載與 ?v=、cap_exam_bank/會考題單元分類.md
"""
import sys,os,re,json,glob,shutil,collections,datetime
from pathlib import Path
from PIL import Image
HERE=Path(__file__).resolve().parent; R=HERE.parents[1]
y=sys.argv[1]; crops=Path(sys.argv[2]); clsfile=sys.argv[3]
cat=json.load(open(HERE/'catalog.json',encoding='utf-8'))
meta=json.load(open(crops/'meta.json',encoding='utf-8'))
dp=R/'assets/cap/cap_data_0101_v1.js'; D=dp.read_text(encoding='utf-8')
rs=json.loads(D.split('\nr:')[1].split(',\nq:')[0])
qs=json.loads(D.split('\nq:')[1].split(',\ng:')[0]); gs=json.loads(D.split(',\ng:')[1].split(',\nlessons:')[0])
L=json.loads('{'+D.split('lessons:{\n')[1].split('\n}};')[0]+'}')
assert not any(k.startswith(y+'-') for k in qs), f'{y} 年已經加過了，不要重做'

# 讀分類檔並檢查
cls={}
for line in open(clsfile,encoding='utf-8'):
    if not line.strip() or line.startswith('#'): continue
    n,a,s,t=line.split(); n=int(n); t=int(t)
    assert n not in cls, f'第 {n} 題重複'
    assert a in 'ABCD' and len(a)==1, f'第 {n} 題答案錯誤：{a}'
    assert s in cat, f'第 {n} 題課代碼不存在：{s}'
    assert 1<=t<=len(cat[s]['tabs']), f'第 {n} 題 {s} 沒有分頁 {t}'
    cls[n]=(a,s,t)
imgs={int(p.stem):p for p in crops.glob('*.webp') if p.stem.isdigit()}
assert set(cls)==set(imgs)=={int(k) for k in meta}, f'題號對不起來：分類 {len(cls)}、圖 {len(imgs)}、meta {len(meta)}'
groups=[]
for p in crops.glob('g*.webp'):
    m=re.fullmatch(r'g(\d+)-(\d+)',p.stem); assert m, f'題組圖請改名為 g起-迄：{p.name}'
    groups.append((int(m[1]),int(m[2]),p))

# 圖與索引
dst=R/f'assets/cap/{y}'; dst.mkdir(parents=True,exist_ok=True)
for a,b,p in groups:
    shutil.copy(p,dst/p.name); gs[f'{y}-{a}-{b}']=list(Image.open(p).size)
for n in sorted(cls):
    p=imgs[n]; shutil.copy(p,dst/p.name); a,s,t=cls[n]
    e=['ABCD'.index(a),p.stem,*Image.open(p).size]+[f'{y}-{g}-{h}' for g,h,_ in groups if g<=n<=h]
    qs[f'{y}-{n}']=e
    L.setdefault(s,{}).setdefault(str(t),[]).append(f'{y}-{n}')
years=sorted({int(k.split('-')[0]) for k in qs}); span=f'{years[0]}–{years[-1]}'
dump=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
head=D.split('window.CAP_DATA=')[0]
head=re.sub(r'\d+–\d+ 年自然科正考，\d+ 題',f'{span} 年自然科正考，{len(qs)} 題',head)
order=[s for s in cat if s in L]
dp.write_text(head+'window.CAP_DATA={\nr:'+dump(rs)+',\nq:'+dump(qs)+',\ng:'+dump(gs)+',\nlessons:{\n'
    +',\n'.join(f'{dump(s)}:{dump(dict(sorted(L[s].items(),key=lambda x:int(x[0]))))}' for s in order)+'\n}};\n',encoding='utf-8')

# 掛到還沒掛的課、換版號
V=f'{datetime.date.today():%Y%m%d}-y{y}'
for s in order:
    p=R/f'{s}.html'; h=p.read_bytes().decode('utf-8')
    if 'cap_cards_0101' in h: continue
    nl='\r\n' if '\r\n' in h else '\n'
    m=list(re.finditer(r'<script[^>]*src="[^"]*site_fabs_1203_v1\.js[^"]*"',h)); assert len(m)==1,(s,len(m))
    i=m[0].start(); ls=h.rfind('\n',0,i)+1
    if h[ls:i].strip()=='': i=ls
    h=h[:i]+(f'<script defer src="assets/cap/cap_data_0101_v1.js?v={V}"></script>{nl}'
             f'<script defer src="assets/cap/cap_cards_0101_v1.js?v={V}" data-lesson="{s}"></script>{nl}')+h[i:]
    p.write_bytes(h.encode('utf-8'))
for p in R.glob('*.html'):
    h=p.read_bytes()
    new=re.sub(rb'(cap_(?:data|cards)_0101_v1\.js\?v=)[0-9A-Za-z._-]+',lambda m:m[1]+V.encode(),h)
    if new!=h: p.write_bytes(new)

# 分類表：只追加
md=R/'cap_exam_bank/會考題單元分類.md'; o=md.read_text(encoding='utf-8').rstrip('\n').split('\n')
bar=lambda x:x.replace('|','／').replace('｜','／')
add=collections.defaultdict(lambda:collections.defaultdict(list))
for n,(a,s,t) in sorted(cls.items()): add[s][t].append(f'{y}-{n}')
for s,tabs in add.items():
    i=next(i for i,l in enumerate(o) if l.startswith('#### ') and f'（`{s}`，' in l)
    o[i]=re.sub(r'，(\d+) 題）',lambda m:f'，{int(m[1])+sum(map(len,tabs.values()))} 題）',o[i])
    j=i+2
    if not o[j].startswith('| 分頁'): o[j:j+1]=['| 分頁 | 題號 |','|---|---|']
    for t,ids in sorted(tabs.items()):
        k=j+2
        while k<len(o) and o[k].startswith('| ') and int(o[k][2:].split('.')[0])<t: k+=1
        if k<len(o) and o[k].startswith(f'| {t}. '): o[k]=o[k][:-2]+'、'+'、'.join(ids)+' |'
        else: o.insert(k,f'| {t}. {bar(cat[s]["tabs"][t-1])} | {"、".join(ids)} |')
o[0]=re.sub(r'（.*）',f'（{years[0]}～{years[-1]} 年自然科正考，{len(qs)} 題）',o[0])
o+=['',f'### {y} 年','','| 題號 | 課 | 分頁 | 題目開頭 | 備註 |','|---|---|---|---|---|']
for n,(a,s,t) in sorted(cls.items()):
    o.append(f'| {y}-{n} | {cat[s]["name"]} | {t}. {bar(cat[s]["tabs"][t-1])} | {bar(meta[str(n)]["head"])}… | |')
md.write_text('\n'.join(o)+'\n',encoding='utf-8')
print(f'加入 {y} 年 {len(cls)} 題；全部 {len(qs)} 題。版號 {V}。分類表：{md.name}')
