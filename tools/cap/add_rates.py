#!/usr/bin/env python3
"""把一個年度的「全國答對率」（心測中心公布的通過率）加進考題字卡。舊年度不動。

用法：python3 tools/cap/add_rates.py <年度> <官方通過率 PDF 或文字檔>
  PDF：心測中心「NNN年國中教育會考各題通過率」（最後一欄是自然）
  文字檔：每行「題號 通過率」，通過率寫 0.63 或 63；# 開頭為註解
先跑 add_year.py 加題目，官方公布通過率後（約考後三週）再跑這支。
會改：cap_data_0101_v1.js 的 r、cap_exam_bank/會考通過率.csv、各頁引用的 ?v=
"""
import sys,re,json,datetime
from pathlib import Path
R=Path(__file__).resolve().parents[2]
y,src=sys.argv[1],Path(sys.argv[2])
dp=R/'assets/cap/cap_data_0101_v1.js'; D=dp.read_text(encoding='utf-8')
rates=json.loads(D.split('\nr:')[1].split(',\nq:')[0])
qs=json.loads(D.split('\nq:')[1].split(',\ng:')[0])
nums={int(k.split('-')[1]) for k in qs if k.startswith(y+'-')}
assert nums, f'{y} 年題目還沒加進來，先跑 add_year.py'
assert not any(k.startswith(y+'-') for k in rates), f'{y} 年的答對率已經有了，不要重做'

got={}
if src.suffix.lower()=='.pdf':
    import pdfplumber
    with pdfplumber.open(src) as pdf:
        head=None
        for pg in pdf.pages:
            for tb in pg.extract_tables():
                for row in tb:
                    row=[(c or '').strip() for c in row]
                    if row and row[0]=='題序': head=row
                    elif row and row[0].isdigit() and row[-1] not in ('','--'): got[int(row[0])]=float(row[-1])
    assert head and head[-1]=='自然', f'PDF 最後一欄不是自然科：{head}'
else:
    for line in src.read_text(encoding='utf-8').splitlines():
        if line.strip() and not line.startswith('#'):
            n,v=line.split(); got[int(n)]=float(v.rstrip('%'))
assert set(got)==nums, f'題號對不起來：答對率 {len(got)} 筆，題目 {len(nums)} 題'
got={n:round(v*100) if v<=1 else round(v) for n,v in got.items()}
assert all(1<=v<=100 for v in got.values())

rates.update({f'{y}-{n}':got[n] for n in sorted(got)})
head,rest=D.split('\nr:',1)
dp.write_text(head+'\nr:'+json.dumps(rates,separators=(',',':'))+',\nq:'+rest.split(',\nq:',1)[1],encoding='utf-8')
with open(R/'cap_exam_bank/會考通過率.csv','a',encoding='utf-8') as f:
    for n in sorted(got): f.write(f'{y},{n},{got[n]},{src.name}\n')
V=f'{datetime.date.today():%Y%m%d}-r{y}'
for p in R.glob('*.html'):
    h=p.read_bytes()
    new=re.sub(rb'(cap_(?:data|cards)_0101_v1\.js\?v=)[0-9A-Za-z._-]+',lambda m:m[1]+V.encode(),h)
    if new!=h: p.write_bytes(new)
print(f'加入 {y} 年答對率 {len(got)} 筆。版號 {V}。')
