#!/usr/bin/env python3
"""earth_water_1 分鏡：第幾句（句中哪裡）畫面做什麼。改這裡，再跑本檔，會同時更新
播放器的 ACTS 表與 lessons/earth_water_1.json，然後跑 build_lesson.py --lesson earth_water_1。"""
import json, re
from pathlib import Path
REPO = Path(__file__).resolve().parents[4]

def view(p, a, b=None): return ["view", p, a, a if b is None else b]
def cap(key, mark=(), out=(), reveal=False): return ["cap", key, {"mark": [list(m) for m in mark], "out": list(out), "reveal": reveal}]
def ring(*a): return ("ring",) + a
def hl(*a): return ("hl",) + a
def line(*a): return ("line",) + a
def x(*a): return ("x",) + a

# (句號, 句中位置 0~1, 分頁, 動作)
S = []
def at(n, tab, act, r=0): S.append((n, r, tab, act))

# ── 分頁 0：水在哪裡 ──
at(1, 0, view(0, 0)); at(8, 0, view(0, 1, 3)); at(14, 0, view(0, 4)); at(17, 0, view(0, 5, 6))
at(18, 0, ["dist", 1]); at(22, 0, ["dist", 2]); at(33, 0, ["dist", 3]); at(38, 0, ["dist", 4]); at(40, 0, view(0, 10))
# ── 分頁 1：雨多為什麼缺水 ──
at(43, 1, view(1, 0, 1)); at(44, 1, view(1, 2))
at(50, 1, ["fresh", "tw"]); at(54, 1, ["show", "tw", 0]); at(55, 1, ["pick", "tw", 0], .7)
at(56, 1, ["go", "tw", 1]); at(62, 1, ["go", "tw", 2])
at(67, 1, ["rsfresh"]); at(73, 1, ["rsplay", "n"], .8); at(77, 1, ["rsplay", "c"], .3); at(81, 1, ["rsplay", "s"], .3)
at(86, 1, view(1, 5)); at(91, 1, view(1, 5) + ["bottom"])
# ── 分頁 2：冰融化 ──
at(94, 2, view(2, 0)); at(95, 2, view(2, 1, 3))
at(99, 2, ["ice", 1]); at(106, 2, ["ice", 2]); at(112, 2, ["ice", 3]); at(116, 2, ["ice", 4]); at(118, 2, view(2, 6))
# ── 分頁 3：地下水 ──
at(125, 3, view(3, 0)); at(126, 3, view(3, 1, 3)); at(130, 3, view(3, 3, 4))
at(133, 3, ["fresh", "gw"]); at(137, 3, ["go", "gw", 0]); at(140, 3, ["go", "gw", 1])
at(145, 3, ["show", "gw", 2]); at(146, 3, ["pick", "gw", 2], .7); at(147, 3, ["go", "gw", 3]); at(151, 3, ["go", "gw", 4])
at(155, 3, view(3, 6, 7)); at(157, 3, ["ssfresh"])
at(160, 3, ["sspump", 1], .2); at(163, 3, ["sspump", 2]); at(165, 3, ["sspump", 3]); at(167, 3, ["sspump", 4]); at(168, 3, ["ssrest"], .6)
at(174, 3, view(3, 9, 10)); at(177, 3, ["fresh", "aw"]); at(179, 3, ["go", "aw", 0]); at(181, 3, ["go", "aw", 1])
at(183, 3, ["show", "aw", 2]); at(184, 3, ["pick", "aw", 2], .6); at(185, 3, ["go", "aw", 3]); at(187, 3, ["go", "aw", 4]); at(190, 3, ["go", "aw", 5])
at(192, 3, view(3, 11, 12)); at(195, 3, view(3, 14))

# ── 會考 111-15（原圖 1313×408，座標是原圖像素）──
A = "111-15"
g1 = ring(603, 55, 132, 82); g2 = ring(630, 160, 124, 80); cC = ring(928, 6, 38, 42)
q1 = hl(862, 168, 256, 64); q2 = hl(84, 106, 520, 40); q3 = hl(84, 153, 360, 40)
dA, bB, jia, ding = ring(1134, 8, 40, 42), ring(938, 318, 42, 44), ring(1177, 100, 40, 42), ring(1088, 318, 42, 44)
A4 = [dA, bB, jia, ding]
dl = line(862, 228, 256, 8); ul = line(862, 163, 255, 8)
at(196, 3, cap(A))
at(200, 3, cap(A, [g1]), .2); at(200, 3, cap(A, [g1, g2]), .5); at(200, 3, cap(A, [g1, g2, cC]), .8)
at(201, 3, cap(A, [q1])); at(201, 3, cap(A, [q1, q2]), .45); at(201, 3, cap(A, [q2] + A4), .65); at(201, 3, cap(A, [q3] + A4), .85)
at(202, 3, cap(A, [q2, q3]))
at(203, 3, cap(A, [ding, dl])); at(204, 3, cap(A, [ding, dl, q1])); at(204, 3, cap(A, [ding, dl], ["D"]), .8)
at(205, 3, cap(A, [dA], ["D"]))
rA = ring(1070, 92, 60, 34); rB = ring(936, 166, 60, 32)
at(206, 3, cap(A, [dA, rA], ["D"])); at(206, 3, cap(A, [dA, rA], ["A", "D"]), .75)
at(207, 3, cap(A, [bB, rB], ["A", "D"])); at(207, 3, cap(A, [bB, rB], ["A", "B", "D"]), .75)
NO = ["A", "B", "D"]
at(208, 3, cap(A, [q1], NO))
at(209, 3, cap(A, [q1, jia, ul], NO), .35); at(209, 3, cap(A, [jia, ul], NO, True), .75)
at(210, 3, cap(A, [ul, cC], NO, True))
at(212, 3, cap(A, [jia, ul], NO, True))
# ── 會考 114-6（原圖 1328×492）──
B = "114-6"
t1 = hl(548, 58, 330, 38); t2 = hl(86, 102, 330, 38)
pa, pb, pc, pd = ring(92, 200, 276, 74), ring(404, 200, 278, 74), ring(712, 200, 304, 74), ring(1052, 200, 250, 74)
xb, xc, xd = x(398, 195, 290, 284), x(702, 195, 322, 284), x(1042, 195, 270, 284)
at(213, 3, cap(B))
at(214, 3, cap(B, [t1]), .45); at(214, 3, cap(B, [t1, t2]), .75)
at(215, 3, cap(B, [pa]), .25); at(215, 3, cap(B, [pb]), .5); at(215, 3, cap(B, [pc]), .75)
at(216, 3, cap(B)); at(217, 3, cap(B, [pd]), .55)
at(218, 3, cap(B, [xb], ["B"]), .6)
at(219, 3, cap(B, [xb, pc], ["B"])); at(219, 3, cap(B, [xb, xc], ["B", "C"]), .8)
at(220, 3, cap(B, [xb, xc, pd], ["B", "C"]))
at(221, 3, cap(B, [xb, xc, xd], ["B", "C", "D"]))
at(222, 3, cap(B, [xb, xc, xd, pa], ["B", "C", "D"]))
at(224, 3, cap(B, [xb, xc, xd, pa], ["B", "C", "D"], True), .75)

# ── 產生 ──
acts_tab = [[], [], [], []]
at_, acts_ = {}, {}
for n, r, tab, act in sorted(S, key=lambda s: (s[0], s[1])):
    L = acts_tab[tab]
    if act not in L: L.append(act)
    step = L.index(act) + 1
    if r: acts_.setdefault(str(n), []).append([r, "btn-tab-%d" % tab, None, step])
    else: at_[str(n)] = ["btn-tab-%d" % tab, None, step]

cfgp = REPO / "tools/voice/lesson_studio/lessons/earth_water_1.json"
cfg = json.loads(cfgp.read_text("utf-8"))
cfg.update({"_note": "earth_water_1（2027-01-02 v2）：分鏡在 tools/voice/lesson_studio/story/earth_water_1_story.py，改那裡再重新產生，不要手改 at／acts。",
            "expect_lines": 229, "expect_chorus": [7, 229],
            "steps": {"btn-tab-%d" % i: len(a) for i, a in enumerate(acts_tab)}, "at": at_, "acts": acts_})
cfgp.write_text(json.dumps(cfg, ensure_ascii=False, indent=1) + "\n", "utf-8")
js = REPO / "earth_water_1_voice_v1.js"
body = "  var ACTS = [\n" + ",\n".join("    " + json.dumps(a, ensure_ascii=False, separators=(",", ":")) for a in acts_tab) + "\n  ];\n"
src = js.read_text("utf-8")
src, k = re.subn(r"(/\* ACTS-BEGIN[^\n]*\*/\n).*?(  /\* ACTS-END \*/)", lambda m: m.group(1) + body + m.group(2), src, flags=re.S)
assert k == 1
js.write_text(src, "utf-8")
print("at", len(at_), "acts", len(acts_), "steps", [len(a) for a in acts_tab])
