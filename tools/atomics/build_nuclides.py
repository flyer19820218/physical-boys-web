#!/usr/bin/env python3
"""NUBASE2026 文字表 → assets/atomics/nuclides_1224_v1.js（創世丹爐用）。
資料：F.G. Kondev et al., Chin. Phys. C50(12), 120001 (2026)。
取得原表：PyPI 套件 nuclearmasses 的 sdist 內 data/2026/nubase.mas26（或 AMDC 網站）。
用法：python3 tools/atomics/build_nuclides.py <nubase.mas26>
只取基態（不含同核異能態）。"""
import sys, re, json, pathlib

UNIT = {'ys':1e-24,'zs':1e-21,'as':1e-18,'fs':1e-15,'ps':1e-12,'ns':1e-9,'us':1e-6,'ms':1e-3,'s':1,'m':60,'h':3600,'d':86400}
Y = 31556926.0
for k,v in {'y':1,'ky':1e3,'My':1e6,'Gy':1e9,'Ty':1e12,'Py':1e15,'Ey':1e18,'Zy':1e21,'Yy':1e24}.items(): UNIT[k] = v*Y
PRIMARY = ['A','B-','B+','EC','p','2p','3p','n','2n','3n','SF','2B-','2B+']
DELAYED = ['B-n','B-2n','B+p']
EXTRA = ['e+','EC']

def parse_br(text):
    out = {}
    for part in text.split(';'):
        m = re.match(r'\s*([A-Za-z0-9+\-]+)\s*([=~<>]|\s\?|\?)?\s*([0-9.eE+\-]*)', part)
        if not m: continue
        name, op, val = m.group(1), (m.group(2) or '').strip(), m.group(3)
        try: v = float(val)
        except ValueError: v = None
        if name not in out: out[name] = (op, v)
    return out

def sig(x): return float('%.4g' % x)

def build(path):
    table = {}
    for line in open(path, encoding='utf-8'):
        if line.startswith('#') or len(line) < 20: continue
        A, zi = int(line[0:3]), line[4:8]
        if zi[3] != '0': continue
        Z = int(zi[0:3]); N = A - Z
        raw, unit = line[69:78].strip(), line[78:80].strip()
        br = parse_br(line[119:209])
        est_t = '#' in raw
        if raw == 'stbl': t = 0
        else:
            num = raw.lstrip('<>~').rstrip('#').strip()
            t = sig(float(num) * UNIT[unit]) if num and unit in UNIT else -1
        modes = []
        for k in PRIMARY:
            if k in br:
                op, v = br[k]
                if op == '?' or (v is None and op != '='): continue
                if v is None or op == '<': continue      # 只有上限＝沒真的觀測到
                if k == 'EC' and 'B+' in br: continue    # EC 是 β⁺ 的一部分
                modes.append([k, sig(v)])
        predicted = 0
        if not modes and t != 0:                          # 只有理論預測的衰變方式
            for k in PRIMARY:
                if k in br: modes.append([k, 100]); predicted = 1; break
        sub = {}
        for k in DELAYED + EXTRA:
            if k in br and br[k][1] is not None and br[k][0] != '<': sub[k] = sig(br[k][1])
        rec = [t, modes]
        flags = {}
        if predicted: flags['p'] = 1
        if est_t: flags['e'] = 1
        if 'IS' in br and br['IS'][1] is not None: flags['is'] = sig(br['IS'][1])
        if sub: flags['s'] = sub
        if flags: rec.append(flags)
        table['%d,%d' % (Z, N)] = rec
    return table

if __name__ == '__main__':
    t = build(sys.argv[1])
    out = pathlib.Path(__file__).resolve().parents[2] / 'assets/atomics/nuclides_1224_v1.js'
    out.write_text("/* NUBASE2026（Kondev et al., Chin. Phys. C50, 120001, 2026）基態資料。由 tools/atomics/build_nuclides.py 產生，請勿手改。\n"
                   "   'Z,N': [半衰期秒（0＝穩定、-1＝沒有數值）, [[衰變方式, %]], {p:只有理論預測, e:半衰期為推估, is:天然豐度%, s:子分支}] */\n"
                   "(function(g){g.NUCLIDES=" + json.dumps(t, separators=(',', ':')) + ";if(typeof module!=='undefined')module.exports=g.NUCLIDES;})(typeof window!=='undefined'?window:globalThis);\n",
                   encoding='utf-8')
    print(len(t), 'nuclides', out.stat().st_size, 'bytes')
