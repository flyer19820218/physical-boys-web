# 產生海底古城網頁：python3 tools/undersea/build.py --site（不要直接改 undersea_city.html）
import re,json,math,os
HERE=os.path.dirname(os.path.abspath(__file__))
rd=lambda p:open(os.path.join(HERE,p),encoding='utf8').read()
svg=rd('qi_jun.svg')
inner=re.search(r'<svg[^>]*>(.*)</svg>',svg,re.S)[1].replace(' fill="#111"','')
pre,sub=inner.split('<g transform="translate(46.0')
P=lambda s:re.findall(r'<path d="([^"]+)"',s)
q=[{'t':[],'d':d} for d in P(pre)]+[{'t':[[0.6476624857468644,0.7385943279901356,46,-86],[1,1,-80,23]],'d':d} for d in P(sub)]
assert len(q)==len(P(inner)),len(q)
body=rd('body.html').replace('%%SYMBOLS%%',rd('symbols.svg')).replace('%%QI%%',inner)
SITE='--site' in __import__('sys').argv
js=rd('main.js').replace('%%BASE%%','' if SITE else 'https://physical-boys-web.flyer19820218.workers.dev/').replace('%%UNITS%%',rd('units.js')).replace('%%QIPATHS%%',json.dumps(q))
out=f'''<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<title>伽利略海底古城</title>
<meta name="claude:search" content="Physical-Boys 高中版首頁試作：從伽利略星球表面下潛到海底古城，四座城堡是物理館、化學館、生物館與地科館，點進去就能開啟高中各科單元。水中有氣泡、小大白鯊、海草與會冒泡的觸控互動，還有老師自創的特殊氣體 Yc。">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#062a34">
<style>
{rd('style.css')}</style>
</head>
<body>
{body}
<script>
{rd('bake.js')}
{js}</script>
</body>
</html>
'''
assert '%%' not in out
dest=os.path.join(HERE,'undersea_preview.html')
if SITE:
    def sub(a,b):
        global out
        assert out.count(a)==1,a
        out=out.replace(a,b)
    out=re.sub(r'<meta name="claude:search"[^>]*>\n','<meta name="description" content="Physical-Boys 高中先修：潛到伽利略星球的海底古城，從物理館、化學館、生物館、地科館進去上課。">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="伽利略星球">\n<link rel="apple-touch-icon" sizes="180x180" href="assets/icons/galileo_planet_180.png">\n<link rel="icon" type="image/png" sizes="512x512" href="assets/icons/galileo_planet_512.png">\n',out)
    sub('<div id="tools" class="hud">\n','<div id="tools" class="hud">\n  <a class="btn" id="home" href="index.html?intro=0"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.9 5.2 3.9 8.5s-1.3 6.100-3.9 8.5c-2.6-2.4-3.9-5.2-3.9-8.5s1.3-6.100 3.9-8.5Z"/></svg>回星球</a>\n')
    sub('</style>','#home{text-decoration:none}\n@media (max-width:600px){#brand p{padding-right:60px}}\n</style>')
    sub('</script>\n</body>','</script>\n<script defer src="assets/visit_counter_1206_v1.js?v=20261207-b"></script>\n</body>')
    dest=os.path.join(HERE,'..','..','undersea_city.html')
open(dest,'w',encoding='utf8').write(out);print(len(out.encode()))
