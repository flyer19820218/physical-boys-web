#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Biology SVG diagrams and tables for the 50-question CAP Mock Exam (Books 1-2)."""

def fig(svg_body, caption, w=420, h=120, vb=None):
    if vb is None:
        vb = f"0 0 {w} {h}"
    return f"""
    <div class="cap-fig">
      <svg viewBox="{vb}" width="{w}" height="{h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#666" stroke-width="1"/>
          </pattern>
          <pattern id="water" width="12" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 3 Q3 1 6 3 T12 3" fill="none" stroke="#999" stroke-width="0.7"/>
          </pattern>
          <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L10 5 L0 9 Z" fill="#111"/>
          </marker>
        </defs>
        <style>
          text {{ font-family: "PingFang TC", "Noto Sans TC", sans-serif; fill: #111; font-size: 10.5px; }}
          .b {{ font-weight: 700; }}
          .sm {{ font-size: 9.2px; }}
          .xs {{ font-size: 8.2px; }}
          .s {{ stroke: #111; fill: none; stroke-width: 1.35; }}
          .thin {{ stroke: #333; fill: none; stroke-width: 0.95; }}
          .dash {{ stroke: #555; fill: none; stroke-width: 0.95; stroke-dasharray: 4,3; }}
          .grid {{ stroke: #d4d4d8; stroke-width: 0.75; }}
        </style>
        {svg_body}
      </svg>
      <div class="cap-caption">{caption}</div>
    </div>
    """

# Q1: Microscope field of view (cell at upper-right under low power)
F_Q1 = fig("""
  <g transform="translate(26,6)">
    <circle cx="52" cy="48" r="42" fill="#fff" stroke="#111" stroke-width="1.5"/>
    <line x1="10" y1="48" x2="94" y2="48" class="dash"/>
    <line x1="52" y1="6" x2="52" y2="90" class="dash"/>
    <!-- target cell at upper-right -->
    <rect x="64" y="20" width="16" height="10" rx="2" fill="#fff" stroke="#111"/>
    <circle cx="72" cy="25" r="2" fill="#111"/>
    <text x="52" y="104" text-anchor="middle" class="sm b">低倍鏡（100×）視野</text>
  </g>
  <line x1="142" y1="54" x2="206" y2="54" class="s" marker-end="url(#arr)"/>
  <text x="174" y="46" text-anchor="middle" class="xs b">移至中央並</text>
  <text x="174" y="68" text-anchor="middle" class="xs b">換高倍鏡 (400×)</text>
  <g transform="translate(226,6)">
    <circle cx="52" cy="48" r="42" fill="#fff" stroke="#111" stroke-width="1.5"/>
    <rect x="28" y="34" width="48" height="28" rx="4" fill="#fff" stroke="#111" stroke-width="1.4"/>
    <circle cx="52" cy="48" r="4.5" fill="#111"/>
    <text x="52" y="104" text-anchor="middle" class="sm b">高倍鏡（400×）目標視野</text>
  </g>
""", "圖(一)", w=350, h=116)

# Q2: Digestion curves of starch (甲), protein (乙), lipid (丙)
F_Q2 = fig("""
  <g transform="translate(10,4)">
    <line x1="48" y1="16" x2="310" y2="16" class="grid"/>
    <line x1="48" y1="56" x2="310" y2="56" class="grid"/>
    <line x1="48" y1="10" x2="48" y2="96" class="s"/>
    <line x1="48" y1="96" x2="318" y2="96" class="s"/>
    <text x="43" y="20" text-anchor="end" class="xs">100%</text>
    <text x="43" y="60" text-anchor="end" class="xs">50%</text>
    <text x="43" y="99" text-anchor="end" class="xs">0%</text>
    <text x="12" y="54" text-anchor="middle" transform="rotate(-90 12 54)" class="xs b">未消化比例</text>
    <!-- organs -->
    <text x="74" y="109" text-anchor="middle" class="xs b">口腔</text>
    <text x="126" y="109" text-anchor="middle" class="xs b">食道</text>
    <text x="180" y="109" text-anchor="middle" class="xs b">胃</text>
    <text x="244" y="109" text-anchor="middle" class="xs b">小腸</text>
    <text x="296" y="109" text-anchor="middle" class="xs b">大腸</text>
    <line x1="100" y1="12" x2="100" y2="96" class="dash"/>
    <line x1="152" y1="12" x2="152" y2="96" class="dash"/>
    <line x1="208" y1="12" x2="208" y2="96" class="dash"/>
    <line x1="274" y1="12" x2="274" y2="96" class="dash"/>
    <!-- 甲 starch: drops in mouth, flat in esophagus/stomach, drops to 0 in small intestine -->
    <polyline points="50,16 100,40 208,40 264,92" fill="none" stroke="#111" stroke-width="2"/>
    <text x="124" y="36" class="xs b">甲</text>
    <!-- 乙 protein: flat till stomach, drops in stomach, drops to 0 in small intestine -->
    <polyline points="50,18 152,18 208,52 268,94" fill="none" stroke="#111" stroke-width="1.6" stroke-dasharray="5,2"/>
    <text x="182" y="34" class="xs b">乙</text>
    <!-- 丙 lipid: flat till small intestine, drops in small intestine -->
    <polyline points="50,20 208,20 270,92" fill="none" stroke="#666" stroke-width="1.6" stroke-dasharray="2,2"/>
    <text x="234" y="28" class="xs b">丙</text>
  </g>
""", "圖(二)", w=340, h=118)

# Q3: Woody dicot stem cross section (high-craft textbook line art + vector callouts)
F_Q3 = fig("""
  <image href="file:///Users/lvyanjun/.gemini/antigravity/brain/f5f9beb4-ec94-45f8-805a-42681be7da96/q03_stem_1797382358344.jpg" x="16" y="4" width="128" height="128"/>
  <!-- leader lines pointing cleanly to phloem (甲), cambium (乙), xylem rings (丙) -->
  <line x1="128" y1="36" x2="176" y2="24" class="s" marker-start="url(#arr)"/>
  <text x="182" y="28" class="sm b">甲（外層樹皮內側）</text>
  <line x1="124" y1="68" x2="176" y2="68" class="s" marker-start="url(#arr)"/>
  <text x="182" y="72" class="sm b">乙（環狀形成層細胞）</text>
  <line x1="104" y1="92" x2="176" y2="108" class="s" marker-start="url(#arr)"/>
  <text x="182" y="112" class="sm b">丙（內部木材區，具年輪）</text>
""", "圖(三)　多年生木本植物莖橫切面示意圖", w=348, h=136)

# Q4: Reflex arc + brain pathway
F_Q4 = fig("""
  <g transform="translate(10,8)">
    <rect x="6" y="42" width="58" height="26" rx="4" fill="#fff" stroke="#111"/>
    <text x="35" y="59" text-anchor="middle" class="xs b">手部受器</text>
    <line x1="64" y1="55" x2="108" y2="55" class="s" marker-end="url(#arr)"/>
    <text x="86" y="49" text-anchor="middle" class="xs b">甲</text>
    <rect x="110" y="38" width="54" height="34" rx="4" fill="#fff" stroke="#111" stroke-width="1.5"/>
    <text x="137" y="59" text-anchor="middle" class="sm b">脊髓</text>
    <line x1="137" y1="38" x2="137" y2="18" class="s" marker-end="url(#arr)"/>
    <rect x="108" y="-4" width="58" height="22" rx="4" fill="#fff" stroke="#111"/>
    <text x="137" y="11" text-anchor="middle" class="sm b">大腦</text>
    <text x="152" y="30" class="xs b">丙</text>
    <line x1="164" y1="55" x2="210" y2="55" class="s" marker-end="url(#arr)"/>
    <text x="187" y="49" text-anchor="middle" class="xs b">乙</text>
    <rect x="212" y="42" width="66" height="26" rx="4" fill="#fff" stroke="#111"/>
    <text x="245" y="59" text-anchor="middle" class="xs b">手臂肌肉</text>
  </g>
""", "圖(四)　手觸熱鍋縮回之神經傳導示意圖", w=300, h=88)

# Q5: Inhalation vs exhalation chest model (high-craft textbook line art)
F_Q5 = fig("""
  <image href="file:///Users/lvyanjun/.gemini/antigravity/brain/f5f9beb4-ec94-45f8-805a-42681be7da96/q05_breathing_1797382331394.jpg" x="18" y="2" width="294" height="165"/>
  <text x="98" y="176" text-anchor="middle" class="sm b">狀態甲（橫膈下降）</text>
  <text x="234" y="176" text-anchor="middle" class="sm b">狀態乙（橫膈上升）</text>
""", "圖(五)", w=330, h=184)

# Q6: Asexual (Bryophyllum) vs Sexual (Pea flower & pod)
F_Q6 = fig("""
  <image href="file:///Users/lvyanjun/.gemini/antigravity/brain/f5f9beb4-ec94-45f8-805a-42681be7da96/q06_reproduction_1797382335351.jpg" x="10" y="2" width="340" height="191"/>
  <line x1="180" y1="10" x2="180" y2="184" class="dash"/>
  <text x="94" y="203" text-anchor="middle" class="sm b">甲：落地生根葉緣長新芽</text>
  <text x="266" y="203" text-anchor="middle" class="sm b">乙：豌豆授粉結出種子</text>
""", "圖(六)", w=360, h=212)

# Q7: Sedimentary rock strata with fossils
F_Q7 = fig("""
  <image href="file:///Users/lvyanjun/.gemini/antigravity/brain/f5f9beb4-ec94-45f8-805a-42681be7da96/q07_fossils_1797382333703.jpg" x="8" y="2" width="276" height="155"/>
  <text x="292" y="38" class="sm b">← 甲層（最上層）</text>
  <text x="292" y="52" class="xs">　 哺乳類化石</text>
  <text x="292" y="82" class="sm b">← 乙層（中層）</text>
  <text x="292" y="96" class="xs">　 恐龍與菊石化石</text>
  <text x="292" y="128" class="sm b">← 丙層（最底層）</text>
  <text x="292" y="142" class="xs">　 三葉蟲化石</text>
""", "圖(七)　未經地層倒轉之沉積岩剖面", w=408, h=162)

# Q8: Binomial nomenclature table
T_Q8 = """
<div class="cap-tbl-wrap">
  <table class="cap-table">
    <tr><th>代號</th><th>俗名</th><th>學名（拉丁文斜體）</th></tr>
    <tr><td>甲</td><td>家貓</td><td><i>Felis catus</i></td></tr>
    <tr><td>乙</td><td>斑貓</td><td><i>Felis silvestris</i></td></tr>
    <tr><td>丙</td><td>獅子</td><td><i>Panthera leo</i></td></tr>
    <tr><td>丁</td><td>灰狼</td><td><i>Canis lupus</i></td></tr>
  </table>
  <div class="cap-caption">表(一)</div>
</div>
"""

# Q19: Osmosis in RBC vs Plant cell (high-craft textbook microscopy vector illustration)
F_Q19 = fig("""
  <defs>
    <radialGradient id="rbcSwell" cx="42%" cy="38%" r="58%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#e4e4e7"/>
      <stop offset="100%" stop-color="#a1a1aa"/>
    </radialGradient>
    <radialGradient id="rbcShrink" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#9ca3af"/>
      <stop offset="45%" stop-color="#e5e7eb"/>
      <stop offset="85%" stop-color="#a1a1aa"/>
      <stop offset="100%" stop-color="#71717a"/>
    </radialGradient>
    <radialGradient id="vacGrad" cx="45%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="80%" stop-color="#f4f4f5"/>
      <stop offset="100%" stop-color="#e4e4e7"/>
    </radialGradient>
    <clipPath id="fov1"><circle cx="68" cy="56" r="46"/></clipPath>
    <clipPath id="fov2"><circle cx="206" cy="56" r="46"/></clipPath>
    <clipPath id="fov3"><circle cx="344" cy="56" r="46"/></clipPath>
  </defs>

  <!-- Panel 1: 甲溶液（紅血球脹破 - Hypotonic hemolysis） -->
  <circle cx="68" cy="56" r="48" fill="#fff" stroke="#222" stroke-width="1.3"/>
  <circle cx="68" cy="56" r="46" fill="#fafafa" stroke="#888" stroke-width="0.6"/>
  <g clip-path="url(#fov1)">
    <!-- Background swollen RBC -->
    <circle cx="40" cy="34" r="13" fill="url(#rbcSwell)" stroke="#333" stroke-width="1.1"/>
    <ellipse cx="39" cy="34" rx="5.5" ry="4.5" fill="none" stroke="#888" stroke-width="0.7" stroke-dasharray="2,2"/>
    <!-- Main ruptured RBC in center -->
    <path d="M52,44 C44,50 43,64 51,73 C59,82 74,82 82,73 C86,69 88,63 87,57 L81,55 L85,49 L77,48 L79,41 C71,37 59,38 52,44 Z"
          fill="url(#rbcSwell)" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/>
    <!-- Inner faded dimple & tear highlight -->
    <path d="M56,53 C53,58 55,66 61,69 C67,72 74,69 76,64" fill="none" stroke="#666" stroke-width="0.9" stroke-dasharray="2.5,2"/>
    <!-- Torn membrane shards & bursting cytoplasm droplets -->
    <path d="M84,42 L91,37 L89,45 Z" fill="#d4d4d8" stroke="#111" stroke-width="0.9"/>
    <path d="M89,52 L96,50 L93,56 Z" fill="#d4d4d8" stroke="#111" stroke-width="0.9"/>
    <line x1="83" y1="45" x2="94" y2="35" stroke="#333" stroke-width="0.8"/>
    <line x1="87" y1="53" x2="99" y2="48" stroke="#333" stroke-width="0.8"/>
    <line x1="86" y1="60" x2="97" y2="63" stroke="#333" stroke-width="0.8"/>
    <circle cx="95" cy="41" r="1.4" fill="#444"/>
    <circle cx="101" cy="53" r="1.2" fill="#555"/>
    <circle cx="93" cy="66" r="1.1" fill="#555"/>
    <circle cx="88" cy="34" r="1.0" fill="#666"/>
    <circle cx="99" cy="45" r="0.9" fill="#666"/>
    <!-- Small ruptured ghost fragment bottom-left -->
    <path d="M32,74 C29,79 31,86 37,88 C42,89 46,87 48,83 L43,81 L45,76 C41,72 35,71 32,74 Z"
          fill="#f4f4f5" stroke="#555" stroke-width="0.9" stroke-dasharray="3,1.5"/>
  </g>
  <text x="68" y="118" text-anchor="middle" class="sm b">甲溶液（紅血球脹破）</text>

  <!-- Panel 2: 乙溶液（紅血球萎縮 - Hypertonic crenation / echinocytes） -->
  <circle cx="206" cy="56" r="48" fill="#fff" stroke="#222" stroke-width="1.3"/>
  <circle cx="206" cy="56" r="46" fill="#fafafa" stroke="#888" stroke-width="0.6"/>
  <g clip-path="url(#fov2)">
    <!-- Center prominent crenated spiky RBC -->
    <g transform="translate(206,57)">
      <path d="M0,-20 L4,-13 L12,-17 L11,-9 L20,-10 L14,-3 L21,3 L13,6 L17,14 L9,12 L9,20 L2,14 L-4,21 L-6,13 L-15,16 L-11,8 L-20,7 L-13,1 L-20,-6 L-12,-7 L-15,-16 L-7,-12 L-5,-20 L-1,-14 Z"
            fill="url(#rbcShrink)" stroke="#111" stroke-width="1.25" stroke-linejoin="round"/>
      <!-- Shriveled surface folds -->
      <path d="M-7,-5 Q0,-10 7,-4 Q9,3 4,7 Q-2,10 -7,5 Q-10,0 -7,-5 Z" fill="#9ca3af" fill-opacity="0.45" stroke="#444" stroke-width="0.8"/>
      <path d="M-4,-1 Q0,3 5,-1" fill="none" stroke="#333" stroke-width="0.7"/>
      <path d="M-3,4 Q1,1 4,4" fill="none" stroke="#333" stroke-width="0.7"/>
    </g>
    <!-- Upper-left smaller crenated RBC -->
    <g transform="translate(178,34) scale(0.58) rotate(20)">
      <path d="M0,-20 L4,-13 L12,-17 L11,-9 L20,-10 L14,-3 L21,3 L13,6 L17,14 L9,12 L9,20 L2,14 L-4,21 L-6,13 L-15,16 L-11,8 L-20,7 L-13,1 L-20,-6 L-12,-7 L-15,-16 L-7,-12 L-5,-20 L-1,-14 Z"
            fill="url(#rbcShrink)" stroke="#222" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="6" fill="#9ca3af" fill-opacity="0.5" stroke="#444" stroke-width="1"/>
    </g>
    <!-- Lower-right smaller crenated RBC -->
    <g transform="translate(232,80) scale(0.62) rotate(-15)">
      <path d="M0,-20 L4,-13 L12,-17 L11,-9 L20,-10 L14,-3 L21,3 L13,6 L17,14 L9,12 L9,20 L2,14 L-4,21 L-6,13 L-15,16 L-11,8 L-20,7 L-13,1 L-20,-6 L-12,-7 L-15,-16 L-7,-12 L-5,-20 L-1,-14 Z"
            fill="url(#rbcShrink)" stroke="#222" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="6" fill="#9ca3af" fill-opacity="0.5" stroke="#444" stroke-width="1"/>
    </g>
  </g>
  <text x="206" y="118" text-anchor="middle" class="sm b">乙溶液（紅血球萎縮）</text>

  <!-- Panel 3: 甲溶液（植物細胞 - Turgid plant mesophyll cell with cell wall, large vacuole, chloroplasts, nucleus） -->
  <circle cx="344" cy="56" r="48" fill="#fff" stroke="#222" stroke-width="1.3"/>
  <circle cx="344" cy="56" r="46" fill="#fafafa" stroke="#888" stroke-width="0.6"/>
  <g clip-path="url(#fov3)">
    <!-- Neighboring partial cell walls for realistic tissue view -->
    <path d="M294,30 L314,30 L314,82 L294,82" fill="#f4f4f5" stroke="#666" stroke-width="1.6"/>
    <path d="M394,30 L374,30 L374,82 L394,82" fill="#f4f4f5" stroke="#666" stroke-width="1.6"/>
    <path d="M314,8 L314,30 L374,30 L374,8" fill="#f4f4f5" stroke="#666" stroke-width="1.6"/>
    <path d="M314,104 L314,82 L374,82 L374,104" fill="#f4f4f5" stroke="#666" stroke-width="1.6"/>
    <!-- Central prominent plant cell: thick outer cell wall -->
    <rect x="313" y="29" width="62" height="54" rx="5" fill="#d4d4d8" stroke="#111" stroke-width="2.0"/>
    <!-- Inner cell wall / plasma membrane tightly pressed against wall (turgid) -->
    <rect x="317" y="33" width="54" height="46" rx="4" fill="#efefef" stroke="#222" stroke-width="1.0"/>
    <!-- Huge swollen central vacuole -->
    <path d="M325,40 C335,36 355,36 363,41 C367,48 367,64 362,71 C353,75 335,75 326,71 C321,64 321,47 325,40 Z"
          fill="url(#vacGrad)" stroke="#555" stroke-width="0.9"/>
    <!-- Nucleus pushed to side -->
    <ellipse cx="324" cy="43" rx="6" ry="4.5" transform="rotate(-25 324 43)" fill="#a1a1aa" stroke="#111" stroke-width="0.9"/>
    <circle cx="324" cy="43" r="1.7" fill="#222"/>
    <!-- Peripheral chloroplasts (oval with grana lines) -->
    <g fill="#71717a" stroke="#111" stroke-width="0.7">
      <ellipse cx="342" cy="36" rx="4.2" ry="2.2"/>
      <ellipse cx="358" cy="37" rx="4.0" ry="2.1" transform="rotate(15 358 37)"/>
      <ellipse cx="367" cy="52" rx="2.2" ry="4.2"/>
      <ellipse cx="366" cy="68" rx="3.8" ry="2.1" transform="rotate(-35 366 68)"/>
      <ellipse cx="347" cy="76" rx="4.2" ry="2.1"/>
      <ellipse cx="330" cy="75" rx="4.0" ry="2.1" transform="rotate(12 330 75)"/>
      <ellipse cx="321" cy="60" rx="2.1" ry="4.0"/>
    </g>
    <!-- Tiny grana stripes inside chloroplasts -->
    <g stroke="#fff" stroke-width="0.5">
      <line x1="340" y1="36" x2="344" y2="36"/>
      <line x1="345" y1="76" x2="349" y2="76"/>
      <line x1="367" y1="50" x2="367" y2="54"/>
      <line x1="321" y1="58" x2="321" y2="62"/>
    </g>
  </g>
  <text x="344" y="118" text-anchor="middle" class="sm b">甲溶液（植物細胞膨脹）</text>
""", "圖(十六)", w=412, h=126)

# Q20: Salivary amylase temperature table
T_Q20 = """
<div class="cap-tbl-wrap">
  <table class="cap-table">
    <tr><th>試管</th><th>內容物</th><th>水浴溫度（反應 20 分鐘）</th><th>加本氏液隔水加熱後顏色</th></tr>
    <tr><td>甲</td><td>澱粉液 3 mL ＋ 唾液 2 mL</td><td>0°C（冰水）</td><td>藍色</td></tr>
    <tr><td>乙</td><td>澱粉液 3 mL ＋ 唾液 2 mL</td><td>37°C（溫水）</td><td>橘紅色</td></tr>
    <tr><td>丙</td><td>澱粉液 3 mL ＋ 唾液 2 mL</td><td>90°C（熱水）</td><td>藍色</td></tr>
    <tr><td>丁</td><td>澱粉液 3 mL ＋ 蒸餾水 2 mL</td><td>37°C（溫水）</td><td>藍色</td></tr>
  </table>
  <div class="cap-caption">表(四)</div>
</div>
"""

# Q21: Human heart 4 chambers & vessels (anatomical cutaway + callouts)
F_Q21 = fig("""
  <image href="file:///Users/lvyanjun/.gemini/antigravity/brain/f5f9beb4-ec94-45f8-805a-42681be7da96/q21_heart_1797382351456.jpg" x="112" y="2" width="156" height="156"/>
  <!-- Left side callouts: 甲 (vena cava), 右心房, 右心室 -->
  <line x1="158" y1="36" x2="106" y2="28" class="s" marker-start="url(#arr)"/>
  <text x="102" y="31" text-anchor="end" class="sm b">甲（大靜脈）</text>
  <line x1="158" y1="78" x2="106" y2="78" class="thin" marker-start="url(#arr)"/>
  <text x="102" y="81" text-anchor="end" class="xs">右心房</text>
  <line x1="168" y1="118" x2="106" y2="122" class="thin" marker-start="url(#arr)"/>
  <text x="102" y="125" text-anchor="end" class="xs">右心室</text>
  <!-- Right side callouts: 丁 (aorta), 乙 (pulmonary artery), 丙 (pulmonary vein), 左心室 -->
  <line x1="202" y1="26" x2="274" y2="22" class="s" marker-start="url(#arr)"/>
  <text x="278" y="25" class="sm b">丁（主動脈，往全身）</text>
  <line x1="224" y1="48" x2="274" y2="52" class="s" marker-start="url(#arr)"/>
  <text x="278" y="55" class="sm b">乙（往肺部）</text>
  <line x1="236" y1="72" x2="274" y2="82" class="s" marker-start="url(#arr)"/>
  <text x="278" y="85" class="sm b">丙（來自肺部）</text>
  <line x1="216" y1="112" x2="274" y2="118" class="thin" marker-start="url(#arr)"/>
  <text x="278" y="121" class="xs">左心室（壁較厚）</text>
""", "圖(十七)　人體心臟剖面與相連血管示意圖", w=404, h=162)

# Q22: Potted plant placed horizontally (textbook line art + A/B callouts)
F_Q22 = fig("""
  <image href="file:///Users/lvyanjun/.gemini/antigravity/brain/f5f9beb4-ec94-45f8-805a-42681be7da96/q22_gravitropism_v2_1797382363333.jpg" x="16" y="2" width="276" height="155"/>
  <text x="182" y="92" class="xs b">A（莖上側）</text>
  <text x="182" y="124" class="xs b">B（莖下側）</text>
  <line x1="322" y1="44" x2="322" y2="108" class="s" marker-end="url(#arr)"/>
  <text x="322" y="124" text-anchor="middle" class="sm b">重力方向</text>
""", "圖(十八)　暗室中盆栽橫放一週後生長情形", w=370, h=162)

# Q23: Blood glucose curve after meal
F_Q23 = fig("""
  <g transform="translate(18,4)">
    <line x1="46" y1="10" x2="46" y2="92" class="s"/>
    <line x1="46" y1="92" x2="310" y2="92" class="s"/>
    <line x1="46" y1="62" x2="306" y2="62" class="dash"/>
    <text x="41" y="65" text-anchor="end" class="xs">正常值</text>
    <text x="12" y="52" text-anchor="middle" transform="rotate(-90 12 52)" class="xs b">血糖濃度</text>
    <text x="178" y="106" text-anchor="middle" class="xs b">時間</text>
    <path d="M48 62 L80 62 Q115 16 146 22 Q180 28 214 66 Q244 78 278 62 L304 62" fill="none" stroke="#111" stroke-width="2"/>
    <text x="80" y="84" text-anchor="middle" class="xs b">↑ 進食</text>
    <circle cx="146" cy="22" r="3" fill="#111"/><text x="146" y="15" text-anchor="middle" class="xs b">甲</text>
    <circle cx="242" cy="74" r="3" fill="#111"/><text x="242" y="87" text-anchor="middle" class="xs b">乙</text>
  </g>
""", "圖(十九)", w=340, h=114)

# Q24: Meiosis DNA / chromosome count graph
F_Q24 = fig("""
  <g transform="translate(16,4)">
    <line x1="44" y1="12" x2="44" y2="92" class="s"/>
    <line x1="44" y1="92" x2="306" y2="92" class="s"/>
    <text x="39" y="22" text-anchor="end" class="xs">4a</text>
    <text x="39" y="54" text-anchor="end" class="xs">2a</text>
    <text x="39" y="76" text-anchor="end" class="xs">1a</text>
    <text x="12" y="52" text-anchor="middle" transform="rotate(-90 12 52)" class="xs b">DNA 相對量</text>
    <!-- replication 2a -> 4a, div1 -> 2a, div2 -> 1a -->
    <polyline points="46,52 88,52 124,20 176,20 176,52 224,52 224,74 294,74" fill="none" stroke="#111" stroke-width="2"/>
    <text x="106" y="104" text-anchor="middle" class="xs b">甲</text>
    <text x="176" y="104" text-anchor="middle" class="xs b">乙</text>
    <text x="224" y="104" text-anchor="middle" class="xs b">丙</text>
    <text x="268" y="104" text-anchor="middle" class="xs b">丁（子細胞）</text>
  </g>
""", "圖(二十)　某動物形成配子過程中單一細胞內 DNA 含量變化", w=340, h=112)

# Q25: Mendel pea cross data table
T_Q25 = """
<div class="cap-tbl-wrap">
  <table class="cap-table">
    <tr><th>實驗組別</th><th>親代性狀</th><th>子代高莖株數</th><th>子代矮莖株數</th></tr>
    <tr><td>第一組</td><td>高莖 × 高莖</td><td>304</td><td>98</td></tr>
    <tr><td>第二組</td><td>高莖 × 矮莖</td><td>196</td><td>202</td></tr>
  </table>
  <div class="cap-caption">表(五)</div>
</div>
"""

# Q26: 108-curriculum Geological eras & vascular plant diversity spindle diagram
F_Q26 = fig("""
  <g transform="translate(12,6)">
    <!-- Era columns & dashed dividers -->
    <rect x="42" y="14" width="104" height="90" fill="#fafafa" stroke="none"/>
    <rect x="146" y="14" width="104" height="90" fill="#f4f4f5" stroke="none"/>
    <rect x="250" y="14" width="90" height="90" fill="#fafafa" stroke="none"/>
    <line x1="42" y1="14" x2="42" y2="104" class="s"/>
    <line x1="146" y1="14" x2="146" y2="104" class="dash"/>
    <line x1="250" y1="14" x2="250" y2="104" class="dash"/>
    <line x1="340" y1="14" x2="340" y2="104" class="s"/>
    <line x1="42" y1="104" x2="340" y2="104" class="s"/>
    <line x1="42" y1="14" x2="340" y2="14" class="thin"/>
    <!-- Era labels -->
    <text x="94" y="117" text-anchor="middle" class="sm b">古生代</text>
    <text x="198" y="117" text-anchor="middle" class="sm b">中生代</text>
    <text x="295" y="117" text-anchor="middle" class="sm b">新生代</text>
    <text x="342" y="117" text-anchor="start" class="xs">（現在）</text>
    <!-- Row labels -->
    <text x="36" y="34" text-anchor="end" class="sm b">甲</text>
    <text x="36" y="63" text-anchor="end" class="sm b">乙</text>
    <text x="36" y="92" text-anchor="end" class="sm b">丙</text>
    <!-- Spindle 甲 (Ferns: peaks late Paleozoic, narrows later) -->
    <path d="M58,31 Q100,19 138,23 Q195,28 340,29 L340,33 Q195,34 138,39 Q100,43 58,31 Z"
          fill="#a1a1aa" stroke="#111" stroke-width="1.1"/>
    <!-- Spindle 乙 (Gymnosperms: appears late Paleozoic, peaks Mesozoic, narrows Cenozoic) -->
    <path d="M126,60 Q168,48 206,49 Q254,52 340,56 L340,64 Q254,68 206,71 Q168,72 126,60 Z"
          fill="#d4d4d8" stroke="#111" stroke-width="1.1"/>
    <!-- Spindle 丙 (Angiosperms: appears late Mesozoic, explodes in Cenozoic) -->
    <path d="M214,89 Q250,83 282,78 Q312,75 340,74 L340,104 Q312,103 282,100 Q250,95 214,89 Z"
          fill="#52525b" stroke="#111" stroke-width="1.1"/>
    <!-- Legend note -->
    <text x="191" y="9" text-anchor="middle" class="xs">（色帶寬度越寬，代表該類植物在該年代的物種豐富度越高）</text>
  </g>
""", "圖(二十一)　不同地質年代中甲、乙、丙三類維管束植物物種豐富度示意圖", w=396, h=126)

# Q27: Dichotomous key for plants
F_Q27 = fig("""
  <g transform="translate(6,6)">
    <rect x="4" y="34" width="66" height="24" fill="#fff" stroke="#111"/>
    <text x="37" y="50" text-anchor="middle" class="xs b">維管束植物</text>
    <polyline points="70,42 96,20 116,20" class="s" marker-end="url(#arr)"/>
    <text x="92" y="16" class="xs">無種子</text>
    <rect x="118" y="8" width="54" height="24" fill="#fff" stroke="#111"/>
    <text x="145" y="24" text-anchor="middle" class="sm b">甲</text>
    <polyline points="70,50 96,68 116,68" class="s" marker-end="url(#arr)"/>
    <text x="92" y="80" class="xs">有種子</text>
    <rect x="118" y="56" width="60" height="24" fill="#fff" stroke="#111"/>
    <text x="148" y="72" text-anchor="middle" class="xs b">是否開花</text>
    <polyline points="178,64 206,44 226,44" class="s" marker-end="url(#arr)"/>
    <text x="202" y="40" class="xs">否</text>
    <rect x="228" y="32" width="50" height="24" fill="#fff" stroke="#111"/>
    <text x="253" y="48" text-anchor="middle" class="sm b">乙</text>
    <polyline points="178,72 206,82 226,82" class="s" marker-end="url(#arr)"/>
    <text x="202" y="92" class="xs">是</text>
    <rect x="228" y="70" width="62" height="24" fill="#fff" stroke="#111"/>
    <text x="259" y="86" text-anchor="middle" class="xs b">平行脈/網狀脈</text>
    <line x1="290" y1="76" x2="322" y2="66" class="s" marker-end="url(#arr)"/>
    <text x="334" y="69" class="sm b">丙（平行脈）</text>
    <line x1="290" y1="86" x2="322" y2="92" class="s" marker-end="url(#arr)"/>
    <text x="334" y="96" class="sm b">丁（網狀脈）</text>
  </g>
""", "圖(二十二)", w=420, h=106)

# Q28: Carbon cycle schematic
F_Q28 = fig("""
  <g transform="translate(20,6)">
    <rect x="112" y="4" width="116" height="26" rx="4" fill="#fff" stroke="#111" stroke-width="1.4"/>
    <text x="170" y="21" text-anchor="middle" class="sm b">大氣中的 CO₂</text>
    <!-- arrows -->
    <path d="M120 30 Q74 44 68 68" class="s" marker-end="url(#arr)"/>
    <text x="64" y="46" class="xs b">甲</text>
    <path d="M88 68 Q108 46 144 32" class="s" marker-end="url(#arr)"/>
    <text x="122" y="54" class="xs b">乙</text>
    <rect x="14" y="70" width="90" height="26" rx="4" fill="#fff" stroke="#111"/>
    <text x="59" y="87" text-anchor="middle" class="sm b">綠色植物</text>
    <line x1="104" y1="83" x2="156" y2="83" class="s" marker-end="url(#arr)"/>
    <rect x="158" y="70" width="76" height="26" rx="4" fill="#fff" stroke="#111"/>
    <text x="196" y="87" text-anchor="middle" class="sm b">動物</text>
    <line x1="196" y1="70" x2="184" y2="32" class="s" marker-end="url(#arr)"/>
    <text x="198" y="54" class="xs b">丙</text>
    <rect x="260" y="70" width="84" height="26" rx="4" fill="#fff" stroke="#111"/>
    <text x="302" y="87" text-anchor="middle" class="sm b">化石燃料</text>
    <line x1="296" y1="70" x2="218" y2="30" class="s" marker-end="url(#arr)"/>
    <text x="278" y="46" class="xs b">丁（燃燒）</text>
  </g>
""", "圖(二十三)　自然界碳循環簡圖", w=380, h=106)

# Passage 1 (Q41-42): Tea plantation stomata + food web
F_P1 = fig("""
  <!-- Left: Stomata aperture vs time of day -->
  <g transform="translate(6,4)">
    <line x1="38" y1="10" x2="38" y2="96" class="s"/>
    <line x1="38" y1="96" x2="210" y2="96" class="s"/>
    <text x="12" y="54" text-anchor="middle" transform="rotate(-90 12 54)" class="xs b">氣孔開度</text>
    <text x="64" y="108" text-anchor="middle" class="xs">08:00</text>
    <text x="122" y="108" text-anchor="middle" class="xs">12:00</text>
    <text x="180" y="108" text-anchor="middle" class="xs">16:00</text>
    <path d="M44 76 Q72 20 96 24 Q112 28 124 62 Q138 30 166 28 Q190 42 202 82" fill="none" stroke="#111" stroke-width="2"/>
    <text x="124" y="76" text-anchor="middle" class="xs b">正午烈日缺水</text>
    <text x="166" y="22" text-anchor="middle" class="xs b">午後起霧</text>
  </g>
  <!-- Right: Tea food web -->
  <g transform="translate(230,10)">
    <rect x="52" y="68" width="68" height="22" rx="3" fill="#fff" stroke="#111"/>
    <text x="86" y="83" text-anchor="middle" class="xs b">高山茶樹</text>
    <line x1="86" y1="68" x2="86" y2="50" class="s" marker-end="url(#arr)"/>
    <rect x="44" y="26" width="84" height="22" rx="3" fill="#fff" stroke="#111"/>
    <text x="86" y="41" text-anchor="middle" class="xs b">小綠葉蟬</text>
    <line x1="128" y1="37" x2="152" y2="37" class="s" marker-end="url(#arr)"/>
    <rect x="154" y="26" width="54" height="22" rx="3" fill="#fff" stroke="#111"/>
    <text x="181" y="41" text-anchor="middle" class="xs b">蜘蛛</text>
    <line x1="181" y1="26" x2="154" y2="10" class="s" marker-end="url(#arr)"/>
    <line x1="86" y1="26" x2="112" y2="10" class="s" marker-end="url(#arr)"/>
    <rect x="98" y="-8" width="68" height="20" rx="3" fill="#fff" stroke="#111"/>
    <text x="132" y="6" text-anchor="middle" class="xs b">綠繡眼</text>
  </g>
""", "圖(三十四)　左：茶樹氣孔日變化；右：茶園局部食物網", w=452, h=116)

# Passage 2 (Q43-44): Island bird pedigree + beak thickness bar chart
F_P2 = fig("""
  <!-- Left: Pedigree -->
  <g transform="translate(10,12)">
    <!-- Gen 1: dark male x dark female -->
    <rect x="34" y="4" width="18" height="18" fill="#444" stroke="#111"/>
    <line x1="52" y1="13" x2="78" y2="13" class="s"/>
    <circle cx="87" cy="13" r="9" fill="#444" stroke="#111"/>
    <text x="20" y="17" class="xs b">甲</text><text x="102" y="17" class="xs b">乙</text>
    <!-- vertical to Gen 2 -->
    <line x1="65" y1="13" x2="65" y2="38" class="s"/>
    <line x1="28" y1="38" x2="102" y2="38" class="s"/>
    <line x1="28" y1="38" x2="28" y2="52" class="s"/>
    <line x1="65" y1="38" x2="65" y2="52" class="s"/>
    <line x1="102" y1="38" x2="102" y2="52" class="s"/>
    <!-- Gen 2: white male, dark female, dark male -->
    <rect x="19" y="52" width="18" height="18" fill="#fff" stroke="#111"/>
    <circle cx="65" cy="61" r="9" fill="#444" stroke="#111"/>
    <rect x="93" y="52" width="18" height="18" fill="#444" stroke="#111"/>
    <text x="28" y="83" text-anchor="middle" class="xs b">丙</text>
    <text x="65" y="83" text-anchor="middle" class="xs b">丁</text>
    <text x="102" y="83" text-anchor="middle" class="xs b">戊</text>
    <!-- legend -->
    <rect x="134" y="12" width="10" height="10" fill="#444" stroke="#111"/><text x="148" y="21" class="xs">深羽公鳥</text>
    <circle cx="139" cy="34" r="5" fill="#444" stroke="#111"/><text x="148" y="38" class="xs">深羽母鳥</text>
    <rect x="134" y="46" width="10" height="10" fill="#fff" stroke="#111"/><text x="148" y="55" class="xs">白羽公鳥</text>
  </g>
  <!-- Right: Beak thickness before/after drought -->
  <g transform="translate(226,8)">
    <line x1="36" y1="8" x2="36" y2="82" class="s"/>
    <line x1="36" y1="82" x2="210" y2="82" class="s"/>
    <text x="12" y="45" text-anchor="middle" transform="rotate(-90 12 45)" class="xs b">族群比例</text>
    <!-- Thin beak: before 70%, after 20% -->
    <rect x="52" y="22" width="22" height="60" fill="#fff" stroke="#111"/>
    <rect x="76" y="64" width="22" height="18" fill="#555" stroke="#111"/>
    <text x="75" y="95" text-anchor="middle" class="xs b">細喙</text>
    <!-- Thick beak: before 30%, after 80% -->
    <rect x="128" y="56" width="22" height="26" fill="#fff" stroke="#111"/>
    <rect x="152" y="14" width="22" height="68" fill="#555" stroke="#111"/>
    <text x="151" y="95" text-anchor="middle" class="xs b">厚喙</text>
    <!-- legend -->
    <rect x="114" y="2" width="8" height="8" fill="#fff" stroke="#111"/><text x="125" y="9" class="xs">乾旱前</text>
    <rect x="164" y="2" width="8" height="8" fill="#555" stroke="#111"/><text x="175" y="9" class="xs">乾旱後</text>
  </g>
""", "圖(三十五)　左：島嶼鳥類羽色譜系圖；右：乾旱前後鳥喙族群比例", w=452, h=110)
