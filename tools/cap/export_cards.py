#!/usr/bin/env python3
"""把會考題做成字卡圖，依年份存到題庫 repo：<年度>/字卡/<年度>-<題號>.png＋README.md。

用法：python3 tools/cap/export_cards.py <Physicalboyexamagent 路徑> [年度 ...]
  不給年度＝只做還沒有字卡資料夾的年度（舊年度不重做）。
  分類改過、要更新某年的對照表時，指定該年度重跑。
字卡＝題號＋全國答對率＋原卷圖（題組含引文），圖上不寫答案；答案與單元寫在 README.md。
需要 Pillow 與 Noto Sans CJK 字型。順序：add_year.py → add_rates.py → 本支。
"""
import sys,json
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[2]
D=(R/'assets/cap/cap_data_0101_v1.js').read_text(encoding='utf-8')
part=lambda a,b:D.split(a)[1].split(b)[0]
rates=json.loads(part('\nr:',',\nq:')); q=json.loads(part('\nq:',',\ng:'))
L=json.loads('{'+part('lessons:{\n','\n}};')+'}')
cat=json.loads((R/'tools/cap/catalog.json').read_text(encoding='utf-8'))
where={k:(s,int(tab)) for s,t in L.items() for tab,a in t.items() for k in a}
FONT='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
F1=ImageFont.truetype(FONT,44,index=3); F2=ImageFont.truetype(FONT,38,index=3)

out=Path(sys.argv[1]); assert (out/'.git').is_dir(), f'{out} 不是題庫 repo'
years=sys.argv[2:] or [y for y in sorted({k.split('-')[0] for k in q},key=int)
                       if int(y)>=104 and not (out/y/'字卡').exists()]

def load(y,name): return Image.open(R/f'assets/cap/{y}/{name}.webp').convert('RGB')
def card(k):
    y,n=k.split('-'); v=q[k]
    ims=([load(y,'g'+v[4].split('-',1)[1])] if len(v)>4 else [])+[load(y,v[1])]
    m=ImageDraw.Draw(Image.new('RGB',(1,1)))   # 窄圖：寬度至少放得下標題＋答對率標籤，避免重疊
    head=68+m.textlength(f'{y} 年國中教育會考 自然科　第 {n} 題',font=F1)+(m.textlength(f'全國答對率 {rates[k]}%',font=F2)+48+30 if k in rates else 0)
    W=max(max(i.width for i in ims)+60,int(head)+1); H=120+sum(i.height for i in ims)+24*(len(ims)-1)+30
    c=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(c)
    d.text((34,58),f'{y} 年國中教育會考 自然科　第 {n} 題',font=F1,fill='#111111',anchor='lm')
    if k in rates:
        t=f'全國答對率 {rates[k]}%'; w=d.textlength(t,font=F2)
        d.rounded_rectangle((W-34-w-48,26,W-34,92),radius=33,fill='#ffe066',outline='#111111',width=3)
        d.text((W-34-w-24,58),t,font=F2,fill='#111111',anchor='lm')
    d.line((30,108,W-30,108),fill='#999999',width=3)
    top=120
    for i in ims:
        c.paste(i,(30,top)); top+=i.height+24
    return c.quantize(colors=48,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)

for y in years:
    ks=sorted((k for k in q if k.split('-')[0]==y),key=lambda k:int(k.split('-')[1]))
    assert ks, f'沒有 {y} 年的題目'
    folder=out/y/'字卡'; folder.mkdir(parents=True,exist_ok=True)
    rows=[]
    for k in ks:
        n=int(k.split('-')[1]); name=f'{y}-{n:02d}.png'
        card(k).save(folder/name,optimize=True)
        s,tab=where[k]
        rows.append(f"| [{n}]({name}) | {'ABCD'[q[k][0]]} | {str(rates[k])+'%' if k in rates else ''} | {cat[s]['name']} | {tab}. {cat[s]['tabs'][tab-1]} |".replace('\n',' '))
    (folder/'README.md').write_text(
        f'# {y} 年國中教育會考自然科字卡（{len(ks)} 題）\n\n'
        '點題號看字卡。字卡上不寫答案，答案在下表。全國答對率＝心測中心公布的通過率。\n'
        '單元與分頁是物理男孩網站上掛這題的位置。\n\n'
        '| 題號 | 答案 | 全國答對率 | 單元 | 分頁 |\n|---|---|---|---|---|\n'+'\n'.join(rows)+'\n',encoding='utf-8')
    print(y,len(ks),'張')

done=sorted((p.parent.parent.name for p in out.glob('*/字卡/README.md')),key=int)
(out/'會考字卡.md').write_text('# 會考自然科字卡（依年份）\n\n'
    +'\n'.join(f'- [{y} 年]({y}/字卡/README.md)' for y in done)
    +'\n\n由 `physical-boys-web` 的 `tools/cap/export_cards.py` 產生；新年度只做新的那一年。\n',encoding='utf-8')
