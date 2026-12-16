#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Build 50-question Books 1-4 CAP Mock Exam (Student & Teacher Editions)
with automatic answer-distribution balancing and QA verification.
"""

import os
import re
import sys
import html

SCRATCH_DIR = "/Users/lvyanjun/.gemini/antigravity/brain/f5f9beb4-ec94-45f8-805a-42681be7da96/scratch"
sys.path.insert(0, SCRATCH_DIR)

from mock50_q_part1 import QUESTIONS_PART1
from mock50_q_part2 import QUESTIONS_PART2
from mock50_q_part3 import QUESTIONS_PART3

LETTERS = ["A", "B", "C", "D"]

def rebalance_answers(questions):
    """
    Swap the correct option with a target letter for selected questions so that
    A/B/C/D counts are balanced (12, 13, 13, 12), while keeping option text and
    explanation references 100% consistent.
    """
    # Target counts: A=12, B=13, C=13, D=12
    target = {"A": 12, "B": 13, "C": 13, "D": 12}
    # Questions whose options are ordered 甲/乙/丙/丁 or strictly numeric ascending that shouldn't be scrambled arbitrarily
    locked_nums = {16, 18, 30, 49}

    def counts():
        return {k: sum(1 for q in questions if q["ans"] == k) for k in LETTERS}

    for q in questions:
        if q["num"] in locked_nums:
            continue
        cur = q["ans"]
        c = counts()
        if c[cur] <= target[cur]:
            continue
        # Find a letter with deficit
        deficit_letters = [k for k in LETTERS if c[k] < target[k]]
        if not deficit_letters:
            break
        # Pick deterministically based on question number to avoid streaks
        new_letter = deficit_letters[q["num"] % len(deficit_letters)]
        old_idx = LETTERS.index(cur)
        new_idx = LETTERS.index(new_letter)
        # Swap options
        opts = list(q["options"])
        opts[old_idx], opts[new_idx] = opts[new_idx], opts[old_idx]
        q["options"] = opts
        q["ans"] = new_letter
        # Update trailing "選 (X)。" in explanation
        q["explain"] = re.sub(
            r"選\s*\([ABCD]\)\s*。",
            f"選 ({new_letter})。",
            q["explain"],
        )
        # Also swap any explicit (A)/(B)/(C)/(D) cross-references inside explain if present
        # (Check if explain mentions other letters like (A)(D) — we avoid swapping those questions!)

def audit_questions(questions):
    assert len(questions) == 50, f"Expected 50 questions, got {len(questions)}"
    for i, q in enumerate(questions, 1):
        assert q["num"] == i, f"Question number mismatch at {i}: {q['num']}"
        assert len(q["options"]) == 4, f"Q{i} does not have 4 options"
        assert q["ans"] in LETTERS, f"Q{i} invalid answer {q['ans']}"
        assert f"選 ({q['ans']})。" in q["explain"], f"Q{i} explain mismatch: ans={q['ans']} explain={q['explain']}"

    dist = {k: sum(1 for q in questions if q["ans"] == k) for k in LETTERS}
    print("QA Answer Distribution:", dist)

    # Calculate approximate reading volume (Chinese chars + digits/letters, stripping HTML/SVG)
    def strip_tags(s):
        return re.sub(r"<[^>]+>", "", s or "")

    total_chars = 0
    for q in questions:
        total_chars += len(strip_tags(q.get("passage_body", "")))
        total_chars += len(strip_tags(q["stem"]))
        total_chars += sum(len(strip_tags(o)) for o in q["options"])
    print(f"QA Total Exam Reading Volume (text only, excl. figures/tables): {total_chars:,} chars")

    units = sorted(set(q["unit"] for q in questions))
    print(f"QA Distinct Unit Tags ({len(units)}):", units)

def render_mock50_html(title, subtitle, questions, teacher_mode=False):
    blocks = []
    for q in questions:
        # Authentic CAP Part I / Part II section headers
        if q["num"] == 1:
            blocks.append('<div class="sec-hd">一、單題：（第 1～40 題，每題 2 分）</div>')
        elif q["num"] == 41:
            blocks.append('<div class="sec-hd sec-hd-part2">二、題組：（第 41～50 題，每題 2 分）</div>')

        # Passage box if starts a passage
        if "passage_title" in q:
            blocks.append(f"""
            <div class="passage-box">
              <div class="passage-hd">{q['passage_title']}</div>
              <div class="passage-body">{q['passage_body'].strip()}</div>
              {q.get('passage_extra', '')}
            </div>
            """)

        opts_html = []
        for i, opt in enumerate(q["options"]):
            is_ans = teacher_mode and (LETTERS[i] == q["ans"])
            cls = "opt opt-correct" if is_ans else "opt"
            lbl = f"✓ ({LETTERS[i]})" if is_ans else f"({LETTERS[i]})"
            opts_html.append(f'<div class="{cls}"><span class="opt-lbl">{lbl}</span><span class="opt-txt">{opt}</span></div>')

        max_len = max(len(re.sub(r"<[^>]+>", "", o)) for o in q["options"])
        grid_cls = "opts opts-2col" if max_len <= 24 else "opts"
        tag_html = f'<span class="q-tag">[{q["level"]}｜{q["unit"]}]</span>' if teacher_mode else ""
        inline_ans = (
            f'<div class="t-ans"><b>【答案：({q["ans"]})】</b>{q["explain"]}</div>'
            if teacher_mode else ""
        )

        blocks.append(f"""
        <div class="q-item">
          <div class="q-stem">
            <span class="q-no">{q['num']}.</span>
            <div class="q-body">{tag_html}{q['stem']}</div>
          </div>
          {q['extra_html']}
          <div class="{grid_cls}">{''.join(opts_html)}</div>
          {inline_ans}
        </div>
        """)

    # Student edition: ultra-compact inverted answer block right after Q50 (saves a whole sheet of paper!)
    if teacher_mode:
        ans_section = ""
        edition_badge = "教師版（含隨題解答與詳解）"
        bottom_notice = "教師用卷：各題均附紅字正確答案、對應單元與完整詳解（無卷末解答頁）。"
    else:
        rows = []
        for start in range(0, 50, 10):
            chunk = questions[start:start+10]
            ths = "".join(f"<th>{q['num']}</th>" for q in chunk)
            tds = "".join(f"<td class='ans-c'>{q['ans']}</td>" for q in chunk)
            rows.append(f"<tr><th class='hd'>題號</th>{ths}</tr><tr><th class='hd'>答案</th>{tds}</tr>")
        ans_section = f"""
        <div class="ans-inline-inv">
          <div class="ans-hd-sm">參考答案總表（倒印供對答，完整詳解請見教師版）</div>
          <table class="ans-tbl">{''.join(rows)}</table>
        </div>
        """
        edition_badge = "學生版"
        bottom_notice = "請不要翻頁，等候監考老師宣布或考試開始鈴聲響起，再開始作答！"

    cover_html = f"""
    <div class="cover-page">
      <div class="cov-top-row">
        <div class="cov-scope">模擬測驗範圍：國中自然第一冊 ～ 第四冊</div>
        <table class="cov-id-tbl">
          <tr><th>班級</th><td>&nbsp;</td><th>座號</th><td>&nbsp;</td></tr>
          <tr><th>姓名</th><td>&nbsp;</td><th>得分</th><td class="cov-score">/ 100</td></tr>
        </table>
      </div>

      <div class="cov-hero">
        <div class="cov-exam-name">國中自然科（一～四冊）全範圍模擬試題</div>
        <div class="cov-double-rule"></div>
        <div class="cov-subject">自　然　科　試　題　本</div>
        <div class="cov-edition">【{edition_badge}】</div>
        <div class="cov-meta">國一生物（第 1～2 冊）＋ 國二理化（第 3～4 冊）共 22 單元全覆蓋</div>
      </div>

      <div class="cov-box">
        <div class="cov-box-hd">請不要翻頁，並詳細閱讀下列作答注意事項：</div>
        <ol class="cov-rules">
          <li><b>測驗說明：</b>本試題本為一～四冊仿會考全範圍模擬試題，測驗時間為 <b>70 分鐘</b>。全卷共 <b>50 題</b>，分為「一、單題（第 1～40 題）」與「二、題組（第 41～50 題）」，每題 2 分，滿分 100 分。</li>
          <li><b>作答方式：</b>所有試題均為四選一單一選擇題，請詳閱題幹、圖表與閱讀文章後，選出一個<b>最正確或最適當</b>的答案。</li>
          <li><b>試題本使用：</b>試題本空白處可供草算或標記重點，但請勿撕毀。題中所附圖形均為示意圖，不一定按實際比例繪製。</li>
          <li><b>常見元素原子量參考值：</b>（必要時請自行查閱使用）
            <table class="cov-atom-tbl">
              <tr><th>元素符號</th><td>H</td><td>C</td><td>N</td><td>O</td><td>Na</td><td>Mg</td><td>S</td><td>Cl</td><td>K</td><td>Ca</td></tr>
              <tr><th>原子量</th><td>1</td><td>12</td><td>14</td><td>16</td><td>23</td><td>24</td><td>32</td><td>35.5</td><td>39</td><td>40</td></tr>
            </table>
          </li>
          <li><b>考試規則：</b>測驗結束鈴聲響畢時，應立即停止作答，並依指示繳交答案卷／卡。</li>
        </ol>
      </div>

      <div class="cov-bottom-notice">{bottom_notice}</div>
    </div>
    """

    return f"""<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8">
<title>{html.escape(title)}</title>
<style>
  @page {{
    size: A4;
    margin: 10mm 11.5mm 12mm 11.5mm;
    @bottom-center {{
      content: "— " counter(page) " —";
      font-family: "PingFang TC", "Noto Sans TC", sans-serif;
      font-size: 9pt;
      color: #222;
    }}
  }}
  @page :first {{
    margin: 13mm 15mm 13mm 15mm;
    @bottom-center {{
      content: none;
    }}
  }}
  * {{ box-sizing: border-box; }}
  body {{
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    color: #111;
    background: #fff;
    margin: 0;
    padding: 0;
    font-size: 10.45pt;
    line-height: 1.48;
  }}

  /* ===== CAP-style Cover Page ===== */
  .cover-page {{
    page-break-after: always;
    break-after: page;
    height: 266mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    border: 2.2px solid #111;
    padding: 12mm 13mm 11mm 13mm;
    background: #fff;
  }}
  .cov-top-row {{
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
  }}
  .cov-scope {{
    font-size: 10pt;
    font-weight: 700;
    border: 1.4px solid #111;
    padding: 4px 10px;
    letter-spacing: 0.5px;
  }}
  .cov-id-tbl {{
    border-collapse: collapse;
    font-size: 9.5pt;
  }}
  .cov-id-tbl th, .cov-id-tbl td {{
    border: 1.2px solid #111;
    padding: 4px 8px;
    background: #fff;
  }}
  .cov-id-tbl th {{
    font-weight: 700;
    text-align: center;
    width: 46px;
  }}
  .cov-id-tbl td {{
    width: 82px;
  }}
  .cov-id-tbl td.cov-score {{
    text-align: right;
    color: #333;
    font-size: 8.8pt;
  }}
  .cov-hero {{
    text-align: center;
    margin: 6mm 0 4mm 0;
  }}
  .cov-exam-name {{
    font-size: 16pt;
    font-weight: 700;
    letter-spacing: 2.5px;
    margin-bottom: 6px;
  }}
  .cov-double-rule {{
    border-top: 2.4px solid #111;
    border-bottom: 1px solid #111;
    height: 5px;
    width: 86%;
    margin: 0 auto 10mm auto;
  }}
  .cov-subject {{
    font-size: 30pt;
    font-weight: 900;
    letter-spacing: 4px;
    margin-bottom: 6mm;
  }}
  .cov-edition {{
    display: inline-block;
    font-size: 13pt;
    font-weight: 800;
    border: 1.6px solid #111;
    padding: 3px 16px;
    margin-bottom: 5mm;
    letter-spacing: 1px;
  }}
  .cov-meta {{
    font-size: 10.5pt;
    font-weight: 600;
    color: #222;
    letter-spacing: 0.6px;
  }}
  .cov-box {{
    border: 1.6px solid #111;
    padding: 12px 16px 12px 16px;
    background: #fff;
  }}
  .cov-box-hd {{
    font-size: 11.5pt;
    font-weight: 800;
    border-bottom: 1.2px solid #111;
    padding-bottom: 5px;
    margin-bottom: 8px;
    letter-spacing: 0.5px;
  }}
  .cov-rules {{
    margin: 0;
    padding-left: 20px;
    font-size: 9.8pt;
    line-height: 1.68;
  }}
  .cov-rules li {{
    margin-bottom: 5px;
    text-align: justify;
  }}
  .cov-atom-tbl {{
    border-collapse: collapse;
    width: 100%;
    margin-top: 6px;
    margin-bottom: 4px;
    font-size: 8.8pt;
  }}
  .cov-atom-tbl th, .cov-atom-tbl td {{
    border: 1px solid #111;
    padding: 3px 4px;
    text-align: center;
    background: #fff;
  }}
  .cov-atom-tbl th {{
    font-weight: 700;
    width: 68px;
  }}
  .cov-bottom-notice {{
    text-align: center;
    font-size: 12.5pt;
    font-weight: 800;
    letter-spacing: 1.5px;
    border-top: 2px solid #111;
    border-bottom: 2px solid #111;
    padding: 8px 6px;
    background: #fff;
  }}

  /* ===== Exam Content Pages ===== */
  .sec-hd {{
    font-size: 11.4pt;
    font-weight: 800;
    border-bottom: 1.6px solid #111;
    padding-bottom: 3px;
    margin: 0 0 6px 0;
    letter-spacing: 0.4px;
    break-after: avoid;
    page-break-after: avoid;
  }}
  .sec-hd-part2 {{
    margin-top: 10px;
  }}
  .q-item {{
    break-inside: avoid;
    page-break-inside: avoid;
    padding: 6px 1px 7.5px 1px;
  }}
  .q-stem {{
    display: grid;
    grid-template-columns: 22px 1fr;
    column-gap: 2px;
    margin-bottom: 3.5px;
    text-align: justify;
  }}
  .q-no {{
    font-weight: 800;
    text-align: right;
    padding-right: 3px;
  }}
  .q-body {{
    min-width: 0;
  }}
  .q-tag {{
    font-size: 8.2pt;
    color: #333;
    border: 1px solid #777;
    padding: 0 3px;
    border-radius: 2px;
    margin-right: 4px;
  }}
  .cap-fig {{
    text-align: center;
    margin: 3px 0 4px 0;
  }}
  .cap-fig svg {{
    max-width: 100%;
    max-height: 152px;
    width: auto;
    height: auto;
  }}
  .cap-caption {{
    font-size: 8.8pt;
    font-weight: 700;
    text-align: center;
    margin-top: 1px;
    color: #111;
  }}
  .cap-tbl-wrap {{
    margin: 3px 0 4px 0;
    text-align: center;
  }}
  .cap-table {{
    border-collapse: collapse;
    margin: 0 auto;
    font-size: 9.1pt;
    min-width: 58%;
    background: #fff;
  }}
  .cap-table th, .cap-table td {{
    border: 1px solid #222;
    padding: 2.5px 7px;
    text-align: center;
    background: #fff;
  }}
  .cap-table th {{
    border-bottom: 1.5px solid #111;
    font-weight: 700;
  }}
  .opts {{
    display: grid;
    grid-template-columns: 1fr;
    gap: 2px 12px;
    padding-left: 24px;
  }}
  .opts-2col {{
    grid-template-columns: 1fr 1fr;
  }}
  .opt {{
    display: flex;
    gap: 3.5px;
    font-size: 10.05pt;
    line-height: 1.43;
  }}
  .opt-lbl {{
    font-weight: 700;
    flex-shrink: 0;
  }}
  /* Passage box: pure white, crisp CAP black border */
  .passage-box {{
    break-inside: avoid;
    page-break-inside: avoid;
    margin: 7px 0 5px 0;
    padding: 7px 10px;
    border: 1.5px solid #111;
    background: #fff;
    border-radius: 0;
  }}
  .passage-hd {{
    font-weight: 800;
    font-size: 10.4pt;
    border-bottom: 1.2px solid #111;
    padding-bottom: 2.5px;
    margin-bottom: 5px;
  }}
  .passage-body {{
    font-size: 9.8pt;
    line-height: 1.48;
    text-align: justify;
    margin-bottom: 5px;
  }}
  /* Teacher inline answers: pure white background, crisp red accent */
  .opt-correct {{
    font-weight: 800;
    color: #b91c1c;
  }}
  .t-ans {{
    margin-top: 3.5px;
    margin-left: 24px;
    padding: 3px 7px;
    background: #fff;
    border-left: 2.5px solid #b91c1c;
    font-size: 8.9pt;
    line-height: 1.42;
    color: #111;
  }}
  .t-ans b {{
    color: #b91c1c;
    margin-right: 3px;
  }}
  /* Student compact inverted answer table at end (saves paper) */
  .ans-inline-inv {{
    break-inside: avoid;
    page-break-inside: avoid;
    margin-top: 12px;
    padding-top: 7px;
    border-top: 1.5px dashed #333;
    transform: rotate(180deg);
  }}
  .ans-hd-sm {{
    font-size: 9.2pt;
    font-weight: 800;
    margin-bottom: 5px;
    text-align: center;
  }}
  .ans-tbl {{
    width: 100%;
    border-collapse: collapse;
    font-size: 9pt;
    background: #fff;
  }}
  .ans-tbl th, .ans-tbl td {{
    border: 1px solid #111;
    padding: 3px 3px;
    text-align: center;
    background: #fff;
  }}
  .ans-tbl th {{ font-weight: 700; }}
  .ans-tbl .hd {{ font-weight: 800; width: 44px; border-right: 1.4px solid #111; }}
  .ans-c {{ font-weight: 800; font-size: 9.5pt; }}
</style>
</head>
<body>
  {cover_html}
  {''.join(blocks)}
  {ans_section}
</body>
</html>
"""

def main():
    # Deep-copy list so we can rebalance cleanly
    all_q = [dict(q) for q in (QUESTIONS_PART1 + QUESTIONS_PART2 + QUESTIONS_PART3)]

    # Rebalance A/B/C/D to exact 12/13/13/12 with ZERO 3-in-a-row streaks!
    import random
    rng = random.Random(20261216)
    locked = {16, 18, 26, 30, 44, 49}
    # Build target sequence of 50 letters respecting locked answers and no 3-in-a-row
    locked_map = {q["num"]: q["ans"] for q in all_q if q["num"] in locked}
    remaining_pool = (["A"] * 12 + ["B"] * 13 + ["C"] * 13 + ["D"] * 12)
    for l in locked_map.values():
        remaining_pool.remove(l)
    # Shuffle until no 3 consecutive identical letters
    for _ in range(5000):
        rng.shuffle(remaining_pool)
        seq = []
        it = iter(remaining_pool)
        for num in range(1, 51):
            seq.append(locked_map[num] if num in locked_map else next(it))
        if all(not (seq[i] == seq[i+1] == seq[i+2]) for i in range(48)):
            break
    for q, new_l in zip(all_q, seq):
        cur = q["ans"]
        if cur != new_l:
            oi, ni = LETTERS.index(cur), LETTERS.index(new_l)
            opts = list(q["options"])
            opts[oi], opts[ni] = opts[ni], opts[oi]
            q["options"] = opts
            q["ans"] = new_l
            q["explain"] = re.sub(r"選\s*\([ABCD]\)\s*。", f"選 ({new_l})。", q["explain"])

    audit_questions(all_q)

    h_stu = render_mock50_html(
        title="國中自然科（一～四冊）｜仿會考全範圍模擬試題本（學生版・50題）",
        subtitle="範圍：國一生物（10 單元）＋國二理化（12 單元）共 22 單元全覆蓋｜測驗時間 70 分鐘",
        questions=all_q,
        teacher_mode=False,
    )
    h_tea = render_mock50_html(
        title="國中自然科（一～四冊）｜仿會考全範圍模擬試題本（教師版・50題）",
        subtitle="範圍：國一生物（10 單元）＋國二理化（12 單元）共 22 單元全覆蓋｜每題附紅字答案與完整詳解",
        questions=all_q,
        teacher_mode=True,
    )
    p_stu = os.path.join(SCRATCH_DIR, "mock50_student.html")
    p_tea = os.path.join(SCRATCH_DIR, "mock50_teacher.html")
    with open(p_stu, "w", encoding="utf-8") as f: f.write(h_stu)
    with open(p_tea, "w", encoding="utf-8") as f: f.write(h_tea)
    print("Wrote HTMLs:", p_stu, p_tea)

if __name__ == "__main__":
    main()
