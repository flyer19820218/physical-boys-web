#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Physics & Chemistry SVG diagrams and tables for the 50-question CAP Mock Exam (Books 3-4)."""

from mock50_svgs_bio import fig

# Q9: M-V graph (same pure substance on same line through origin)
F_Q9 = fig("""
  <g transform="translate(22,4)">
    <line x1="44" y1="14" x2="236" y2="14" class="grid"/>
    <line x1="44" y1="38" x2="236" y2="38" class="grid"/>
    <line x1="44" y1="62" x2="236" y2="62" class="grid"/>
    <line x1="44" y1="86" x2="236" y2="86" class="grid"/>
    <line x1="44" y1="8" x2="44" y2="110" class="s"/>
    <line x1="44" y1="110" x2="244" y2="110" class="s"/>
    <text x="39" y="113" text-anchor="end" class="xs">0</text>
    <text x="39" y="89" text-anchor="end" class="xs">20</text>
    <text x="39" y="65" text-anchor="end" class="xs">40</text>
    <text x="39" y="41" text-anchor="end" class="xs">60</text>
    <text x="39" y="17" text-anchor="end" class="xs">80</text>
    <text x="12" y="60" text-anchor="middle" transform="rotate(-90 12 60)" class="xs b">質量 M (g)</text>
    <text x="92" y="122" text-anchor="middle" class="xs">10</text>
    <text x="140" y="122" text-anchor="middle" class="xs">20</text>
    <text x="188" y="122" text-anchor="middle" class="xs">30</text>
    <text x="236" y="122" text-anchor="middle" class="xs">40</text>
    <text x="142" y="135" text-anchor="middle" class="xs b">體積 V (cm³)</text>
    <!-- Points: 甲(10, 40) D=4; 乙(20, 40) D=2; 丙(30, 60) D=2; 丁(40, 40) D=1 -->
    <line x1="44" y1="110" x2="212" y2="26" class="dash"/>
    <circle cx="92" cy="62" r="3.5" fill="#111"/><text x="98" y="59" class="xs b">甲(10, 40)</text>
    <circle cx="140" cy="62" r="3.5" fill="#111"/><text x="144" y="75" class="xs b">乙(20, 40)</text>
    <circle cx="188" cy="38" r="3.5" fill="#111"/><text x="194" y="36" class="xs b">丙(30, 60)</text>
    <circle cx="236" cy="62" r="3.5" fill="#111"/><text x="220" y="76" class="xs b">丁(40, 40)</text>
  </g>
""", "圖(八)", w=290, h=140)

# Q10: Filtration setup (glass rod pouring + funnel tip touching beaker wall)
F_Q10 = fig("""
  <g transform="translate(26,6)">
    <!-- stand -->
    <line x1="30" y1="8" x2="30" y2="96" class="s"/>
    <line x1="12" y1="96" x2="108" y2="96" class="s"/>
    <line x1="30" y1="42" x2="62" y2="42" class="s"/>
    <!-- funnel -->
    <polygon points="54,28 86,28 73,50 73,68 67,68 67,50" fill="#fff" stroke="#111" stroke-width="1.3"/>
    <!-- glass rod -->
    <line x1="98" y1="10" x2="72" y2="42" stroke="#111" stroke-width="1.6"/>
    <!-- receiving beaker touching funnel tip -->
    <path d="M56 62 L56 95 L98 95 L98 62" class="s"/>
    <rect x="57" y="80" width="40" height="14" fill="url(#water)"/>
    <text x="166" y="24" class="sm b">① 玻璃棒引流（尖脣緊貼玻棒）</text>
    <text x="166" y="48" class="sm b">② 漏斗頸下端緊靠燒杯內壁</text>
    <text x="166" y="72" class="sm b">③ 濾液倒入蒸發皿加熱結晶</text>
  </g>
""", "圖(九)　食鹽與細沙分離過濾示意圖", w=350, h=106)

# Q11: Transverse rope wave (wavelength 40 cm, amplitude 6 cm)
F_Q11 = fig("""
  <g transform="translate(14,8)">
    <line x1="34" y1="44" x2="310" y2="44" class="dash"/>
    <line x1="34" y1="10" x2="34" y2="78" class="s"/>
    <text x="29" y="18" text-anchor="end" class="xs">+6</text>
    <text x="29" y="47" text-anchor="end" class="xs">0</text>
    <text x="29" y="76" text-anchor="end" class="xs">-6</text>
    <text x="10" y="44" text-anchor="middle" transform="rotate(-90 10 44)" class="xs b">位移(cm)</text>
    <!-- 1.5 waves: 0 to 60 cm, each 20 cm = 84px -->
    <path d="M34 44 Q76 -12 118 44 T202 44 T286 44" fill="none" stroke="#111" stroke-width="2"/>
    <text x="118" y="57" text-anchor="middle" class="xs">20</text>
    <text x="202" y="57" text-anchor="middle" class="xs">40</text>
    <text x="286" y="57" text-anchor="middle" class="xs">60 (cm)</text>
    <line x1="34" y1="84" x2="202" y2="84" class="thin" marker-start="url(#arr)" marker-end="url(#arr)"/>
    <text x="118" y="96" text-anchor="middle" class="xs b">一個完整波長＝40 cm</text>
  </g>
""", "圖(十)　頻率 2 Hz 繩波於某瞬間之波形", w=330, h=106)

# Q12: Light ray air -> glass refraction
F_Q12 = fig("""
  <g transform="translate(46,6)">
    <rect x="0" y="48" width="240" height="44" fill="#f0f0f0" stroke="#111" stroke-width="1.3"/>
    <line x1="120" y1="6" x2="120" y2="96" class="dash"/>
    <text x="125" y="16" class="xs b">法線</text>
    <text x="16" y="22" class="sm b">空氣</text>
    <text x="16" y="74" class="sm b">玻璃磚</text>
    <!-- incident ray -->
    <line x1="48" y1="10" x2="120" y2="48" class="s" marker-end="url(#arr)"/>
    <text x="92" y="26" class="xs b">θ₁</text>
    <!-- refracted ray bending toward normal -->
    <line x1="120" y1="48" x2="148" y2="90" class="s" marker-end="url(#arr)"/>
    <text x="126" y="76" class="xs b">θ₂</text>
  </g>
""", "圖(十一)", w=330, h=102)

# Q13: Ice heating curve (solid -> melt -> liquid -> boil)
F_Q13 = fig("""
  <g transform="translate(18,4)">
    <line x1="46" y1="10" x2="46" y2="96" class="s"/>
    <line x1="46" y1="96" x2="310" y2="96" class="s"/>
    <text x="41" y="24" text-anchor="end" class="xs">100</text>
    <text x="41" y="74" text-anchor="end" class="xs">0</text>
    <text x="41" y="94" text-anchor="end" class="xs">-20</text>
    <text x="12" y="54" text-anchor="middle" transform="rotate(-90 12 54)" class="xs b">溫度 (°C)</text>
    <text x="178" y="110" text-anchor="middle" class="xs b">加熱時間 (分)</text>
    <polyline points="48,90 80,70 132,70 218,22 296,22" fill="none" stroke="#111" stroke-width="2"/>
    <text x="64" y="78" class="xs b">甲</text>
    <text x="106" y="65" class="xs b">乙</text>
    <text x="172" y="42" class="xs b">丙</text>
    <text x="256" y="17" class="xs b">丁</text>
  </g>
""", "圖(十二)　冰塊以穩定熱源持續加熱之溫度變化曲線", w=340, h=118)

# Q14: Simplified periodic table with 甲(1A), 乙(2A), 丙(7A), 丁(8A)
F_Q14 = fig("""
  <g transform="translate(46,6)">
    <!-- 4x6 grid simplified -->
    <rect x="0" y="0" width="38" height="22" fill="#fff" stroke="#111"/><text x="19" y="15" text-anchor="middle" class="xs b">1族</text>
    <rect x="38" y="0" width="38" height="22" fill="#fff" stroke="#111"/><text x="57" y="15" text-anchor="middle" class="xs b">2族</text>
    <rect x="76" y="0" width="80" height="22" fill="#fff" stroke="#111"/><text x="116" y="15" text-anchor="middle" class="xs">…</text>
    <rect x="156" y="0" width="38" height="22" fill="#fff" stroke="#111"/><text x="175" y="15" text-anchor="middle" class="xs b">17族</text>
    <rect x="194" y="0" width="38" height="22" fill="#fff" stroke="#111"/><text x="213" y="15" text-anchor="middle" class="xs b">18族</text>
    <!-- row 2 -->
    <rect x="0" y="22" width="38" height="24" fill="#fff" stroke="#111"/><text x="19" y="38" text-anchor="middle" class="sm b">甲</text>
    <rect x="38" y="22" width="38" height="24" fill="#fff" stroke="#111"/><text x="57" y="38" text-anchor="middle" class="sm b">乙</text>
    <rect x="76" y="22" width="80" height="24" fill="#fff" stroke="#111"/>
    <rect x="156" y="22" width="38" height="24" fill="#fff" stroke="#111"/><text x="175" y="38" text-anchor="middle" class="sm b">丙</text>
    <rect x="194" y="22" width="38" height="24" fill="#fff" stroke="#111"/><text x="213" y="38" text-anchor="middle" class="sm b">丁</text>
    <!-- row 3 -->
    <rect x="0" y="46" width="38" height="24" fill="#fff" stroke="#111"/><text x="19" y="62" text-anchor="middle" class="sm b">戊</text>
    <rect x="38" y="46" width="38" height="24" fill="#fff" stroke="#111"/>
    <rect x="76" y="46" width="80" height="24" fill="#fff" stroke="#111"/>
    <rect x="156" y="46" width="38" height="24" fill="#fff" stroke="#111"/>
    <rect x="194" y="46" width="38" height="24" fill="#fff" stroke="#111"/>
  </g>
""", "圖(十三)　簡化元素週期表（第 2、3 週期）", w=324, h=80)

# Q15: Sealed flask Na2CO3 + CaCl2 precipitation mass conservation (AI textbook line art)
F_Q15 = fig("""
  <image href="file:///Users/lvyanjun/.gemini/antigravity/brain/f5f9beb4-ec94-45f8-805a-42681be7da96/q17_mass_conservation_1797383234962.jpg" x="0" y="0" width="340" height="191" preserveAspectRatio="xMidYMid meet"/>
  <!-- Left flask callouts -->
  <line x1="99" y1="73" x2="124" y2="48" stroke="#111" stroke-width="0.9"/>
  <circle cx="99" cy="73" r="1.8" fill="#111"/>
  <text x="126" y="46" font-size="8.5" font-weight="700" fill="#111">氯化鈣水溶液</text>
  <text x="126" y="56" font-size="8" fill="#111">（小試管內）</text>
  <line x1="69" y1="103" x2="48" y2="80" stroke="#111" stroke-width="0.9"/>
  <circle cx="69" cy="103" r="1.8" fill="#111"/>
  <text x="26" y="75" text-anchor="middle" font-size="8.5" font-weight="700" fill="#111">碳酸鈉</text>
  <text x="26" y="85" text-anchor="middle" font-size="8.5" font-weight="700" fill="#111">水溶液</text>
  <!-- Center action label -->
  <text x="170" y="86" text-anchor="middle" font-size="9.5" font-weight="800" fill="#111">傾倒混合</text>
  <!-- Right flask callout -->
  <line x1="274" y1="112" x2="294" y2="90" stroke="#111" stroke-width="0.9"/>
  <circle cx="274" cy="112" r="1.8" fill="#111"/>
  <text x="296" y="88" font-size="8.5" font-weight="700" fill="#111">產生</text>
  <text x="296" y="98" font-size="8.5" font-weight="700" fill="#111">白色沉澱</text>
  <!-- Digital scale LCD readouts -->
  <text x="74" y="155" text-anchor="middle" font-size="9" font-weight="800" font-family="monospace" fill="#111">185.0 g</text>
  <text x="237" y="155" text-anchor="middle" font-size="9" font-weight="800" fill="#111">？ g</text>
  <!-- Bottom state labels -->
  <text x="88" y="191" text-anchor="middle" font-size="9.5" font-weight="800" fill="#111">反應前</text>
  <text x="251" y="191" text-anchor="middle" font-size="9.5" font-weight="800" fill="#111">反應後</text>
""", "圖(十四)　碳酸鈉與氯化鈣密閉混合實驗", w=340, h=196)

# Q16: Redox everyday phenomena table
T_Q16 = """
<div class="cap-tbl-wrap">
  <table class="cap-table">
    <tr><th>代號</th><th>生活現象</th><th>主要化學過程</th></tr>
    <tr><td>甲</td><td>蘋果切開後表面變褐色</td><td>多酚類與空氣中氧氣反應</td></tr>
    <tr><td>乙</td><td>鐵粉暖暖包搓揉後發熱</td><td>鐵粉與氧氣快速反應生鏽</td></tr>
    <tr><td>丙</td><td>過氧化氫漂白衣物</td><td>雙氧水氧化破壞色素分子</td></tr>
    <tr><td>丁</td><td>胃藥（碳酸氫鈉）緩解胃酸</td><td>酸與鹼反應生成鹽、水與 CO<sub>2</sub></td></tr>
  </table>
  <div class="cap-caption">表(二)</div>
</div>
"""

# Q17: Acid-base indicators table
T_Q17 = """
<div class="cap-tbl-wrap">
  <table class="cap-table">
    <tr><th>待測液</th><th>藍色石蕊試紙</th><th>紅色石蕊試紙</th><th>酚酞指示劑</th></tr>
    <tr><td>甲</td><td>變紅</td><td>不變色</td><td>無色</td></tr>
    <tr><td>乙</td><td>不變色</td><td>不變色</td><td>無色</td></tr>
    <tr><td>丙</td><td>不變色</td><td>變藍</td><td>粉紅色</td></tr>
  </table>
  <div class="cap-caption">表(三)</div>
</div>
"""

# Q18: Hooke's law spring length vs load graph
F_Q18 = fig("""
  <g transform="translate(26,4)">
    <line x1="46" y1="18" x2="236" y2="18" class="grid"/>
    <line x1="46" y1="42" x2="236" y2="42" class="grid"/>
    <line x1="46" y1="66" x2="236" y2="66" class="grid"/>
    <line x1="46" y1="90" x2="236" y2="90" class="grid"/>
    <line x1="46" y1="10" x2="46" y2="108" class="s"/>
    <line x1="46" y1="108" x2="244" y2="108" class="s"/>
    <text x="41" y="93" text-anchor="end" class="xs">10</text>
    <text x="41" y="69" text-anchor="end" class="xs">14</text>
    <text x="41" y="45" text-anchor="end" class="xs">18</text>
    <text x="41" y="21" text-anchor="end" class="xs">22</text>
    <text x="12" y="60" text-anchor="middle" transform="rotate(-90 12 60)" class="xs b">彈簧全長 (cm)</text>
    <text x="94" y="120" text-anchor="middle" class="xs">20</text>
    <text x="142" y="120" text-anchor="middle" class="xs">40</text>
    <text x="190" y="120" text-anchor="middle" class="xs">60</text>
    <text x="236" y="120" text-anchor="middle" class="xs">80</text>
    <text x="142" y="133" text-anchor="middle" class="xs b">砝碼重量 (gw)</text>
    <!-- (0,10)->(20,14)->(40,18)->(60,22) => 5 gw per cm -->
    <polyline points="46,90 94,66 142,42 190,18" fill="none" stroke="#111" stroke-width="2"/>
    <circle cx="94" cy="66" r="3" fill="#111"/>
    <circle cx="142" cy="42" r="3" fill="#111"/>
    <circle cx="190" cy="18" r="3" fill="#111"/>
  </g>
""", "圖(十五)　彈簧全長與所掛砝碼重量關係圖（彈性限度內）", w=290, h=138)

# Q29: 3 immiscible liquids + 2 solid spheres X, Y
F_Q29 = fig("""
  <g transform="translate(86,6)">
    <rect x="40" y="8" width="76" height="96" fill="#fff" stroke="#111" stroke-width="1.5"/>
    <!-- liquid 甲 top -->
    <rect x="41" y="18" width="74" height="28" fill="#fff"/>
    <line x1="40" y1="18" x2="116" y2="18" class="s"/>
    <!-- liquid 乙 mid -->
    <rect x="41" y="46" width="74" height="28" fill="url(#water)"/>
    <line x1="40" y1="46" x2="116" y2="46" class="s"/>
    <!-- liquid 丙 bottom -->
    <rect x="41" y="74" width="74" height="29" fill="url(#hatch)" opacity="0.35"/>
    <line x1="40" y1="74" x2="116" y2="74" class="s"/>
    <!-- Sphere X floating at 甲/乙 interface -->
    <circle cx="78" cy="46" r="8" fill="#e5e5e5" stroke="#111" stroke-width="1.3"/>
    <text x="78" y="49" text-anchor="middle" class="xs b">X</text>
    <!-- Sphere Y sinking at bottom of 丙 -->
    <circle cx="78" cy="94" r="8" fill="#555" stroke="#111" stroke-width="1.3"/>
    <text x="78" y="97" text-anchor="middle" style="fill:#fff;font-size:8.5px;font-weight:700;">Y</text>
    <!-- labels -->
    <text x="128" y="34" class="sm b">液體甲</text>
    <text x="128" y="62" class="sm b">液體乙</text>
    <text x="128" y="90" class="sm b">液體丙</text>
  </g>
""", "圖(二十四)", w=320, h=110)

# Q30: KNO3 solubility curve (60C: 110g/100g water -> 20C: 30g/100g water)
F_Q30 = fig("""
  <g transform="translate(22,4)">
    <!-- Uniform Y scale: 0 at y=114, 30 at y=90, 60 at y=66, 90 at y=42, 120 at y=18 (0.8 px per g) -->
    <line x1="48" y1="18" x2="250" y2="18" class="grid"/>
    <line x1="48" y1="42" x2="250" y2="42" class="grid"/>
    <line x1="48" y1="66" x2="250" y2="66" class="grid"/>
    <line x1="48" y1="90" x2="250" y2="90" class="grid"/>
    <line x1="48" y1="10" x2="48" y2="114" class="s"/>
    <line x1="48" y1="114" x2="258" y2="114" class="s"/>
    <text x="43" y="117" text-anchor="end" class="xs">0</text>
    <text x="43" y="93" text-anchor="end" class="xs">30</text>
    <text x="43" y="69" text-anchor="end" class="xs">60</text>
    <text x="43" y="45" text-anchor="end" class="xs">90</text>
    <text x="43" y="21" text-anchor="end" class="xs">120</text>
    <text x="12" y="64" text-anchor="middle" transform="rotate(-90 12 64)" class="xs b">溶解度(g/100g水)</text>
    <text x="98" y="126" text-anchor="middle" class="xs">20</text>
    <text x="148" y="126" text-anchor="middle" class="xs">40</text>
    <text x="198" y="126" text-anchor="middle" class="xs">60</text>
    <text x="248" y="126" text-anchor="middle" class="xs">80 (°C)</text>
    <!-- Smooth monotonic curve passing exactly through (20°C, 30) -> (98, 90) and (60°C, 110) -> (198, 26) -->
    <path d="M48,104 C70,100 84,96 98,90 C134,74 168,52 198,26 C204,21 209,16 214,11" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"/>
    <circle cx="98" cy="90" r="3" fill="#111"/><text x="104" y="102" class="xs b">(20°C, 30)</text>
    <circle cx="198" cy="26" r="3" fill="#111"/><text x="124" y="28" class="xs b">(60°C, 110)</text>
    <line x1="198" y1="26" x2="198" y2="114" class="dash"/>
    <line x1="98" y1="90" x2="98" y2="114" class="dash"/>
  </g>
""", "圖(二十五)　硝酸鉀溶解度曲線", w=310, h=134)

# Q31: Valley echo + resonance
F_Q31 = fig("""
  <g transform="translate(20,8)">
    <!-- cliff -->
    <path d="M276 12 L262 34 L270 58 L256 84 L300 84 L300 12 Z" fill="url(#hatch)" stroke="#111"/>
    <text x="280" y="96" text-anchor="middle" class="xs b">山壁</text>
    <!-- person shouting -->
    <circle cx="48" cy="48" r="7" fill="#fff" stroke="#111"/>
    <line x1="48" y1="55" x2="48" y2="76" class="s"/>
    <line x1="48" y1="76" x2="40" y2="86" class="s"/><line x1="48" y1="76" x2="56" y2="86" class="s"/>
    <text x="48" y="98" text-anchor="middle" class="xs b">小傑</text>
    <!-- sound wave to cliff and back -->
    <line x1="66" y1="42" x2="254" y2="42" class="s" marker-end="url(#arr)"/>
    <text x="160" y="35" text-anchor="middle" class="xs b">去程聲波（v = 340 m/s）</text>
    <line x1="254" y1="56" x2="66" y2="56" class="dash" marker-end="url(#arr)"/>
    <text x="160" y="70" text-anchor="middle" class="xs b">2.5 秒後聽到回聲</text>
  </g>
""", "圖(二十六)", w=340, h=106)

# Q32: Myopia (nearsightedness) eye ray diagram + correction
F_Q32 = fig("""
  <g transform="translate(20,8)">
    <circle cx="96" cy="44" r="32" fill="#fff" stroke="#111" stroke-width="1.4"/>
    <ellipse cx="66" cy="44" rx="4" ry="16" fill="#e5e5e5" stroke="#111"/>
    <polyline points="12,32 66,32 110,44" class="s"/>
    <polyline points="12,56 66,56 110,44" class="s"/>
    <circle cx="110" cy="44" r="2.5" fill="#111"/>
    <text x="96" y="88" text-anchor="middle" class="xs b">未戴眼鏡（成像在視網膜前）</text>
  </g>
  <line x1="168" y1="50" x2="210" y2="50" class="s" marker-end="url(#arr)"/>
  <g transform="translate(216,8)">
    <!-- lens box ? -->
    <rect x="26" y="22" width="16" height="44" fill="#f4f4f5" stroke="#111" stroke-dasharray="3,2"/>
    <text x="34" y="48" text-anchor="middle" class="b">?</text>
    <circle cx="104" cy="44" r="32" fill="#fff" stroke="#111" stroke-width="1.4"/>
    <ellipse cx="74" cy="44" rx="4" ry="16" fill="#e5e5e5" stroke="#111"/>
    <polyline points="4,32 34,32 74,28 136,44" class="s"/>
    <polyline points="4,56 34,56 74,60 136,44" class="s"/>
    <text x="96" y="88" text-anchor="middle" class="xs b">配戴鏡片後（成像於視網膜上）</text>
  </g>
""", "圖(二十七)　遠處平行光進入眼球成像與矯正示意圖", w=380, h=104)

# Q33: Thermal equilibrium table
T_Q33 = """
<div class="cap-tbl-wrap">
  <table class="cap-table">
    <tr><th>實驗組別</th><th>低溫物質（20°C）</th><th>高溫物質（80°C）</th><th>比熱 (cal/g·°C)</th></tr>
    <tr><td>實驗一</td><td>冷水 200 g</td><td>熱水 100 g</td><td>水＝1.0</td></tr>
    <tr><td>實驗二</td><td>冷水 200 g</td><td>熱銅塊 100 g</td><td>銅＝0.1</td></tr>
  </table>
  <div class="cap-caption">表(六)　絕熱容器內兩物質混合達熱平衡實驗</div>
</div>
"""

# Q34: 4 microscopic particle models
F_Q34 = fig("""
  <!-- 甲: pure element (O2) -->
  <g transform="translate(8,6)">
    <rect x="0" y="0" width="90" height="72" fill="#fff" stroke="#111"/>
    <circle cx="26" cy="24" r="6" fill="#fff" stroke="#111"/><circle cx="38" cy="24" r="6" fill="#fff" stroke="#111"/>
    <circle cx="56" cy="48" r="6" fill="#fff" stroke="#111"/><circle cx="68" cy="48" r="6" fill="#fff" stroke="#111"/>
    <text x="45" y="85" text-anchor="middle" class="sm b">甲</text>
  </g>
  <!-- 乙: pure compound (H2O-like) -->
  <g transform="translate(110,6)">
    <rect x="0" y="0" width="90" height="72" fill="#fff" stroke="#111"/>
    <circle cx="32" cy="26" r="7" fill="#555" stroke="#111"/><circle cx="22" cy="18" r="4" fill="#fff" stroke="#111"/><circle cx="42" cy="18" r="4" fill="#fff" stroke="#111"/>
    <circle cx="60" cy="50" r="7" fill="#555" stroke="#111"/><circle cx="50" cy="42" r="4" fill="#fff" stroke="#111"/><circle cx="70" cy="42" r="4" fill="#fff" stroke="#111"/>
    <text x="45" y="85" text-anchor="middle" class="sm b">乙</text>
  </g>
  <!-- 丙: mixture of two elements -->
  <g transform="translate(212,6)">
    <rect x="0" y="0" width="90" height="72" fill="#fff" stroke="#111"/>
    <circle cx="26" cy="24" r="6" fill="#fff" stroke="#111"/><circle cx="38" cy="24" r="6" fill="#fff" stroke="#111"/>
    <circle cx="56" cy="48" r="6" fill="#555" stroke="#111"/><circle cx="68" cy="48" r="6" fill="#555" stroke="#111"/>
    <text x="45" y="85" text-anchor="middle" class="sm b">丙</text>
  </g>
  <!-- 丁: mixture of element + compound -->
  <g transform="translate(314,6)">
    <rect x="0" y="0" width="90" height="72" fill="#fff" stroke="#111"/>
    <circle cx="28" cy="24" r="6" fill="#555" stroke="#111"/><circle cx="40" cy="24" r="6" fill="#fff" stroke="#111"/>
    <circle cx="58" cy="50" r="6" fill="#fff" stroke="#111"/><circle cx="70" cy="50" r="6" fill="#fff" stroke="#111"/>
    <text x="45" y="85" text-anchor="middle" class="sm b">丁</text>
  </g>
""", "圖(二十八)　不同圓球代表不同種類之原子", w=414, h=96)

# Q35: Ammonia synthesis particle box (2 N2 + 3 H2 -> 2 NH3 + 1 N2 left)
F_Q35 = fig("""
  <g transform="translate(26,6)">
    <rect x="0" y="6" width="120" height="72" fill="#fff" stroke="#111" stroke-width="1.4"/>
    <!-- 2 N2 (dark pairs) -->
    <circle cx="28" cy="26" r="6" fill="#444" stroke="#111"/><circle cx="40" cy="26" r="6" fill="#444" stroke="#111"/>
    <circle cx="80" cy="26" r="6" fill="#444" stroke="#111"/><circle cx="92" cy="26" r="6" fill="#444" stroke="#111"/>
    <!-- 3 H2 (white pairs) -->
    <circle cx="24" cy="56" r="4" fill="#fff" stroke="#111"/><circle cx="32" cy="56" r="4" fill="#fff" stroke="#111"/>
    <circle cx="56" cy="56" r="4" fill="#fff" stroke="#111"/><circle cx="64" cy="56" r="4" fill="#fff" stroke="#111"/>
    <circle cx="88" cy="56" r="4" fill="#fff" stroke="#111"/><circle cx="96" cy="56" r="4" fill="#fff" stroke="#111"/>
    <text x="60" y="92" text-anchor="middle" class="xs b">反應前（2 分子 N₂ ＋ 3 分子 H₂）</text>
  </g>
  <line x1="160" y1="42" x2="210" y2="42" class="s" marker-end="url(#arr)"/>
  <text x="185" y="34" text-anchor="middle" class="xs b">完全反應</text>
  <g transform="translate(222,6)">
    <rect x="0" y="6" width="120" height="72" fill="#f4f4f5" stroke="#111" stroke-width="1.4"/>
    <text x="60" y="46" text-anchor="middle" class="b" style="font-size:15px;">？</text>
    <text x="60" y="92" text-anchor="middle" class="xs b">反應後（N₂＋3H₂ → 2NH₃）</text>
  </g>
""", "圖(二十九)", w=370, h=104)

# Q36: Mg burning in CO2 jar (textbook line art + callouts)
F_Q36 = fig("""
  <image href="file:///Users/lvyanjun/.gemini/antigravity/brain/f5f9beb4-ec94-45f8-805a-42681be7da96/q36_mg_co2_1797382349448.jpg" x="14" y="2" width="184" height="138"/>
  <text x="208" y="34" class="sm b">集氣瓶內裝滿 CO₂</text>
  <text x="208" y="56" class="sm">• 鎂帶劇烈燃燒發出強白光</text>
  <text x="208" y="76" class="sm">• 瓶壁出現白色粉末（MgO）</text>
  <text x="208" y="96" class="sm">• 並附著黑色斑點（碳粒 C）</text>
""", "圖(三十)　點燃的鎂帶伸入二氧化碳集氣瓶", w=380, h=144)

# Q37: Two HCl concentrations reacting with equal CaCO3
F_Q37 = fig("""
  <g transform="translate(26,4)">
    <line x1="46" y1="10" x2="46" y2="92" class="s"/>
    <line x1="46" y1="92" x2="290" y2="92" class="s"/>
    <text x="12" y="52" text-anchor="middle" transform="rotate(-90 12 52)" class="xs b">產生 CO₂ 總量</text>
    <text x="168" y="106" text-anchor="middle" class="xs b">反應時間 (s)</text>
    <!-- 甲: faster initial slope, reaches same plateau (CaCO3 is limiting) -->
    <path d="M46 92 Q74 28 118 24 L276 24" fill="none" stroke="#111" stroke-width="2"/>
    <text x="92" y="20" class="xs b">甲組（2 M 鹽酸）</text>
    <!-- 乙: slower slope, reaches same plateau later -->
    <path d="M46 92 Q112 46 196 24 L276 24" fill="none" stroke="#111" stroke-width="1.6" stroke-dasharray="5,2"/>
    <text x="166" y="48" class="xs b">乙組（1 M 鹽酸）</text>
  </g>
""", "圖(三十一)　足量不同濃度鹽酸加入等量碳酸鈣粉末之產氣曲線", w=330, h=114)

# Q38: Na2S2O3 + HCl cross disappearance data table
T_Q38 = """
<div class="cap-tbl-wrap">
  <table class="cap-table">
    <tr><th>實驗次數</th><th>Na<sub>2</sub>S<sub>2</sub>O<sub>3</sub> 濃度 (M)</th><th>鹽酸濃度 (M)</th><th>反應溫度 (°C)</th><th>十字完全遮蔽時間 (s)</th></tr>
    <tr><td>1</td><td>0.1</td><td>1.0</td><td>25</td><td>60</td></tr>
    <tr><td>2</td><td>0.2</td><td>1.0</td><td>25</td><td>30</td></tr>
    <tr><td>3</td><td>0.1</td><td>1.0</td><td>45</td><td>15</td></tr>
  </table>
  <div class="cap-caption">表(七)　硫代硫酸鈉與鹽酸反應速率實驗記錄</div>
</div>
"""

# Q39: Rate vs time reversible exothermic reaction disturbed by heating at t2
F_Q39 = fig("""
  <g transform="translate(22,4)">
    <line x1="46" y1="10" x2="46" y2="96" class="s"/>
    <line x1="46" y1="96" x2="310" y2="96" class="s"/>
    <text x="12" y="54" text-anchor="middle" transform="rotate(-90 12 54)" class="xs b">反應速率</text>
    <text x="314" y="106" text-anchor="end" class="xs b">時間</text>
    <line x1="126" y1="12" x2="126" y2="96" class="dash"/><text x="126" y="106" text-anchor="middle" class="xs">t₁</text>
    <line x1="186" y1="12" x2="186" y2="96" class="dash"/><text x="186" y="106" text-anchor="middle" class="xs">t₂(升溫)</text>
    <line x1="256" y1="12" x2="256" y2="96" class="dash"/><text x="256" y="106" text-anchor="middle" class="xs">t₃</text>
    <!-- forward rate solid: starts high, drops to eq at t1, jumps moderately at t2, rises to new eq at t3 -->
    <path d="M48 24 Q82 54 126 58 L186 58 L186 42 Q218 36 256 34 L300 34" fill="none" stroke="#111" stroke-width="2"/>
    <!-- reverse rate dashed: starts 0, rises to eq at t1, jumps HIGHER at t2, drops to new eq at t3 -->
    <path d="M48 94 Q82 62 126 58 L186 58 L186 18 Q218 28 256 34 L300 34" fill="none" stroke="#111" stroke-width="1.6" stroke-dasharray="5,2"/>
    <text x="74" y="26" class="xs b">正反應速率</text>
    <text x="74" y="88" class="xs b">逆反應速率</text>
  </g>
""", "圖(三十二)　A(g)＋2B(g) ⇌ 2C(g)＋熱量 之正逆反應速率變化圖", w=340, h=118)

# Q40: Hydraulic jack (Pascal's principle)
F_Q40 = fig("""
  <g transform="translate(40,8)">
    <!-- U-shaped hydraulic press -->
    <path d="M34 26 L34 86 L220 86 L220 26" class="s"/>
    <path d="M56 26 L56 66 L146 66 L146 26" class="s"/>
    <!-- oil fill -->
    <path d="M35 42 L55 42 L55 67 L147 67 L147 42 L219 42 L219 85 L35 85 Z" fill="url(#water)"/>
    <!-- pistons -->
    <rect x="35" y="34" width="20" height="8" fill="#555" stroke="#111"/>
    <rect x="147" y="34" width="72" height="8" fill="#555" stroke="#111"/>
    <!-- force F1 -->
    <line x1="45" y1="6" x2="45" y2="32" class="s" marker-end="url(#arr)"/>
    <text x="45" y="4" text-anchor="middle" class="xs b">F₁</text>
    <text x="45" y="100" text-anchor="middle" class="xs b">小活塞 A₁=5 cm²</text>
    <!-- weight W=600 kgw -->
    <rect x="163" y="10" width="40" height="24" fill="#e5e5e5" stroke="#111"/>
    <text x="183" y="26" text-anchor="middle" class="xs b">600 kgw</text>
    <text x="183" y="100" text-anchor="middle" class="xs b">大活塞 A₂=100 cm²</text>
  </g>
""", "圖(三十三)　密閉液壓千斤頂示意圖（不計活塞重量與摩擦）", w=310, h=110)

# Passage 3 (Q45-47): Esterification + Saponification table & diagram
F_P3 = """
<div class="cap-tbl-wrap">
  <table class="cap-table">
    <tr><th>實驗項目</th><th>主要反應物</th><th>輔助藥品／條件</th><th>主要有機產物</th><th>物理性質</th></tr>
    <tr><td>實驗甲（酯化）</td><td>乙酸 (MW=60) ＋ 乙醇 (MW=46)</td><td>濃硫酸、隔水加熱</td><td>乙酸乙酯 (MW=88)</td><td>密度 0.90 g/cm³、難溶於水、具果香</td></tr>
    <tr><td>實驗乙（皂化）</td><td>廢食用油 ＋ NaOH 水溶液</td><td>加熱共煮、加飽和食鹽水</td><td>脂肪酸鈉（肥皂）</td><td>水溶液呈鹼性、具親油端與親水端</td></tr>
  </table>
  <div class="cap-caption">表(八)　化學社團兩項有機合成實驗對照表</div>
</div>
""" + fig("""
  <!-- Left: Esterification layering in cold water -->
  <g transform="translate(22,8)">
    <path d="M26 14 L26 78 L98 78 L98 14" class="s"/>
    <rect x="27" y="40" width="70" height="37" fill="url(#water)"/>
    <rect x="27" y="26" width="70" height="14" fill="#fff" stroke="#111"/>
    <text x="62" y="36" text-anchor="middle" class="xs b">上層液體</text>
    <text x="62" y="62" text-anchor="middle" class="xs">下層水溶液</text>
    <text x="62" y="92" text-anchor="middle" class="sm b">實驗甲倒入冷水分層</text>
  </g>
  <!-- Right: Soap molecule micelle -->
  <g transform="translate(186,8)">
    <circle cx="72" cy="46" r="14" fill="#fff" stroke="#111" stroke-width="1.3"/>
    <text x="72" y="50" text-anchor="middle" class="xs b">油汙</text>
    <!-- soap tails pointing inward, heads outward -->
    <line x1="72" y1="32" x2="72" y2="16" class="s"/><circle cx="72" cy="14" r="3.5" fill="#111"/>
    <line x1="72" y1="60" x2="72" y2="76" class="s"/><circle cx="72" cy="78" r="3.5" fill="#111"/>
    <line x1="58" y1="46" x2="42" y2="46" class="s"/><circle cx="40" cy="46" r="3.5" fill="#111"/>
    <line x1="86" y1="46" x2="102" y2="46" class="s"/><circle cx="104" cy="46" r="3.5" fill="#111"/>
    <text x="150" y="38" class="xs b">● 圓頭：端點 X</text>
    <text x="150" y="56" class="xs b">— 碳鏈：端點 Y</text>
    <text x="90" y="92" text-anchor="middle" class="sm b">實驗乙肥皂去汙示意</text>
  </g>
""", "圖(三十六)", w=420, h=104)

# Passage 4 (Q48-50): Deep-sea probe sonar (textbook line art) + temperature profile
F_P4 = fig("""
  <!-- Left: Submersible line art with crisp callouts -->
  <image href="file:///Users/lvyanjun/.gemini/antigravity/brain/f5f9beb4-ec94-45f8-805a-42681be7da96/q48_submersible_1797382349040.jpg" x="4" y="2" width="204" height="153"/>
  <text x="12" y="20" class="xs b">海平面 (0 m)</text>
  <text x="140" y="58" class="xs b">海研號 (深 200 m)</text>
  <text x="136" y="96" class="xs b">聲納來回 1.6 s</text>
  <!-- Right: Water depth vs Temperature profile -->
  <g transform="translate(232,14)">
    <line x1="42" y1="18" x2="196" y2="18" class="s"/>
    <line x1="42" y1="18" x2="42" y2="128" class="s"/>
    <text x="118" y="12" text-anchor="middle" class="xs b">海水溫度 (°C)</text>
    <text x="38" y="24" text-anchor="end" class="xs">0m</text>
    <text x="38" y="74" text-anchor="end" class="xs">500m</text>
    <text x="38" y="124" text-anchor="end" class="xs">1000m</text>
    <text x="64" y="30" class="xs">5°</text>
    <text x="122" y="30" class="xs">15°</text>
    <text x="176" y="30" class="xs">25°</text>
    <!-- thermocline curve -->
    <path d="M178 20 L176 38 Q146 62 74 84 L62 124" fill="none" stroke="#111" stroke-width="2"/>
    <text x="132" y="106" class="xs b">深層水溫穩定約 4°C</text>
  </g>
""", "圖(三十七)　左：深海探測器聲納測深；右：海水溫度隨深度變化圖", w=448, h=160)
