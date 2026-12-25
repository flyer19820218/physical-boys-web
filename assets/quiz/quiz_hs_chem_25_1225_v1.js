// 化14 物質性質、反應與鑑定：每分頁三題原創練習（選項順序由測驗元件打散）。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const O = (...a) => a.map(([zh, en]) => P(zh, en));
  addStatic('hs_chem_25', {
    '#tab1': [
      Q(P("下列哪一組混合後會發生置換反應？", "Which mixture gives a displacement reaction?"),
        O(["Br₂ ＋ KI", "Br₂ + KI"], ["I₂ ＋ KBr", "I₂ + KBr"], ["Br₂ ＋ KCl", "Br₂ + KCl"], ["I₂ ＋ KCl", "I₂ + KCl"]), 0,
        P("氧化力 Br₂ > I₂，能把 I⁻ 氧化。", "Br₂ is a stronger oxidiser than I₂."),
        P("誰的氧化力比較強？", "Which is the stronger oxidiser?")),
      Q(P("加入硝酸銀後產生黃色沉澱，溶液中最可能含有哪個離子？", "A yellow precipitate with AgNO₃ suggests which ion?"),
        O(["I⁻", "I⁻"], ["Cl⁻", "Cl⁻"], ["F⁻", "F⁻"], ["NO₃⁻", "NO₃⁻"]), 0,
        P("AgI 是黃色；AgCl 白色、AgF 可溶。", "AgI is yellow; AgCl white; AgF soluble."),
        P("想想三種鹵化銀的顏色深淺。", "Recall the silver halide colours.")),
      Q(P("漂白水和鹽酸混在一起，會放出哪種有毒氣體？", "Bleach mixed with HCl releases which toxic gas?"),
        O(["氯氣", "chlorine"], ["氫氣", "hydrogen"], ["氨氣", "ammonia"], ["氮氣", "nitrogen"]), 0,
        P("NaClO ＋ 2HCl → NaCl ＋ Cl₂ ＋ H₂O。", "NaClO + 2HCl → NaCl + Cl₂ + H₂O."),
        P("氯原子在兩種藥品裡都有。", "Both chemicals contain chlorine."))
    ],
    '#tab2': [
      Q(P("鋁片放進氫氧化鈉水溶液，放出的氣體是什麼？", "Aluminium in NaOH(aq) releases which gas?"),
        O(["氫氣", "hydrogen"], ["氧氣", "oxygen"], ["氨氣", "ammonia"], ["氯氣", "chlorine"]), 0,
        P("鋁是兩性金屬，與強鹼反應放 H₂。", "Aluminium is amphoteric and releases H₂."),
        P("它能點燃並發出爆鳴聲。", "It pops when lit.")),
      Q(P("1 莫耳 CaH₂ 與足量水反應，可得幾莫耳 H₂？", "1 mol CaH₂ with water gives how many mol H₂?"),
        O(["2", "2"], ["1", "1"], ["3", "3"], ["4", "4"]), 0,
        P("CaH₂ ＋ 2H₂O → Ca(OH)₂ ＋ 2H₂。", "CaH₂ + 2H₂O → Ca(OH)₂ + 2H₂."),
        P("先把方程式平衡。", "Balance the equation first.")),
      Q(P("下列何者遇到金屬鈉不會放出氫氣？", "Which gives no H₂ with sodium?"),
        O(["乙醚", "diethyl ether"], ["酒精", "ethyl alcohol"], ["乙酸", "ethanoic acid"], ["清水", "liquid water"]), 0,
        P("醚沒有 O-H。", "An ether has no O-H."),
        P("看看誰有接在氧上的氫。", "Which has no H on oxygen?"))
    ],
    '#tab3': [
      Q(P("能使濕潤紅色石蕊試紙變藍的氣體是哪一個？", "Which gas turns damp red litmus blue?"),
        O(["NH₃", "NH₃"], ["CO₂", "CO₂"], ["Cl₂", "Cl₂"], ["SO₂", "SO₂"]), 0,
        P("氨氣溶於水呈鹼性。", "Ammonia dissolves to give a base."),
        P("哪個氣體溶於水呈鹼性？", "Which gas is basic in water?")),
      Q(P("焰色試驗呈紫色，樣品最可能含有哪種金屬離子？", "A violet flame indicates which ion?"),
        O(["K⁺", "K⁺"], ["Na⁺", "Na⁺"], ["Ca²⁺", "Ca²⁺"], ["Cu²⁺", "Cu²⁺"]), 0,
        P("鉀的焰色是紫色。", "Potassium burns violet."),
        P("Na 是黃色、Ca 是磚紅。", "Na is yellow and Ca brick-red.")),
      Q(P("白色沉澱加稀鹽酸仍不溶解，最可能是下列何者？", "A white precipitate that survives dilute HCl is likely?"),
        O(["BaSO₄", "BaSO₄"], ["BaCO₃", "BaCO₃"], ["CaCO₃", "CaCO₃"], ["MgCO₃", "MgCO₃"]), 0,
        P("碳酸鹽會溶於酸放出 CO₂。", "Carbonates dissolve in acid releasing CO₂."),
        P("哪一個不是碳酸鹽？", "Which is not a carbonate?"))
    ],
    '#tab4': [
      Q(P("銅和濃硝酸反應，主要放出哪種氣體？", "Copper with concentrated nitric acid mainly releases?"),
        O(["NO₂", "NO₂"], ["NO", "NO"], ["H₂", "H₂"], ["N₂", "N₂"]), 0,
        P("濃硝酸生成紅棕色的 NO₂。", "Concentrated acid gives brown NO₂."),
        P("看到紅棕色氣體。", "A brown gas appears.")),
      Q(P("下列哪種金屬在冷濃硝酸中會鈍化？", "Which metal is passivated by cold concentrated nitric acid?"),
        O(["鐵", "iron"], ["鋅", "zinc"], ["鉛", "lead"], ["錫", "tin"]), 0,
        P("Al、Fe、Cr 表面生成緻密氧化膜。", "Al, Fe and Cr form a dense oxide film."),
        P("想想 Al 的同伴。", "Think of aluminium’s companions.")),
      Q(P("氫氧化鈉水溶液的試劑瓶，不宜使用哪一種瓶塞？", "Which stopper is unsuitable for NaOH solution?"),
        O(["玻璃塞", "glass"], ["橡皮塞", "rubber"], ["塑膠蓋", "plastic"], ["矽膠塞", "silicone"]), 0,
        P("NaOH 會和玻璃中的 SiO₂ 反應，使瓶塞黏住。", "NaOH attacks SiO₂ and the stopper sticks."),
        P("哪一種含有 SiO₂ 且磨口緊密？", "Which contains SiO₂ with a ground joint?"))
    ],
    '#tab5': [
      Q(P("氣密裝置中，想用氣壓把液體壓到下一個瓶子，出液導管應如何放置？", "To push liquid onward with gas pressure, the outlet tube should?"),
        O(["伸到液面下", "dip below the liquid"], ["停在液面上", "stop above the liquid"], ["貼在瓶塞下", "end at the stopper"], ["插入固體旁", "sit beside a solid"]), 0,
        P("氣壓壓著液面，液體由液面下的管口被推出。", "Pressure on the surface pushes liquid up the dipping tube."),
        P("液體要從哪裡離開？", "Where must the liquid leave from?")),
      Q(P("使溴百里酚藍由綠色變黃色的氣體，最可能是哪一個？", "Which gas turns green bromothymol blue yellow?"),
        O(["CO₂", "CO₂"], ["O₂", "O₂"], ["H₂", "H₂"], ["NH₃", "NH₃"]), 0,
        P("CO₂ 溶於水呈酸性。", "CO₂ makes water acidic."),
        P("黃色代表酸性。", "Yellow means acidic.")),
      Q(P("Cu → Cu(NO₃)₂ → Cu(OH)₂ → CuO → CuSO₄ → Cu，理論上最後銅的質量如何？", "After this copper cycle, the ideal mass of copper is?"),
        O(["和原來相同", "same as at the start"], ["比原來增加", "larger than before"], ["比原來減少", "smaller than before"], ["變為原來兩倍", "twice what it was"]), 0,
        P("銅原子守恆。", "Copper atoms are conserved."),
        P("銅原子有沒有跑掉？", "Did any copper atom leave?"))
    ]
  });
})();
