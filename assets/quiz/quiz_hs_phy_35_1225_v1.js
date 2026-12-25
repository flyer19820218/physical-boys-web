// 熱學：每分頁三題原創練習（選項順序由測驗元件打散）。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const same = s => P(s, s);
  addStatic('hs_phy_35', {
    '#tab1': [
      Q(P("某液體質量固定，密度由 900 kg/m³ 降為 750 kg/m³，原體積 5 m³。體積增加多少？", "A fixed mass of liquid drops in density from 900 to 750 kg/m³. It was 5 m³. By how much does the volume grow?"),
        [same("1.0 m³"), same("0.83 m³"), same("6.0 m³"), same("1.2 m³")], 0,
        P("900 × 5 = 750 × V，V = 6 m³，增加 1.0 m³。", "900 × 5 = 750 × V gives V = 6 m³, an increase of 1.0 m³."),
        P("先求後來的體積。", "Find the new volume first.")),
      Q(P("液柱在 0°C 長 4.0 cm，100°C 長 24.0 cm，且隨溫度直線變化。35°C 時多長？", "A column is 4.0 cm at 0°C and 24.0 cm at 100°C and is linear in temperature. How long is it at 35°C?"),
        [same("11.0 cm"), same("7.0 cm"), same("8.4 cm"), same("15.0 cm")], 0,
        P("每 1°C 長 0.20 cm，4.0 + 0.20 × 35 = 11.0 cm。", "It grows 0.20 cm per °C: 4.0 + 0.20 × 35 = 11.0 cm."),
        P("別忘了 0°C 時原本就有長度。", "It already has some length at 0°C.")),
      Q(P("金屬球加熱膨脹後，下列哪一個量不變？", "A metal ball expands on heating. Which quantity stays the same?"),
        [P("球的質量", "The mass"), P("球的體積", "The size"), P("球的密度", "The density"), P("球的直徑", "The width")], 0,
        P("原子數目不變，所以質量不變。", "The number of atoms is unchanged, so the mass is too."),
        P("想想原子的數目。", "Think about the number of atoms."))
    ],
    '#tab2': [
      Q(P("500 g 的某金屬吸收 600 cal 後升溫 20°C，它的比熱是多少 cal/(g·°C)？", "500 g of a metal absorbs 600 cal and warms 20°C. What is its specific heat in cal/(g·°C)?"),
        [same("0.060"), same("0.60"), same("0.024"), same("0.17")], 0,
        P("c = 600 ÷ (500 × 20) = 0.060。", "c = 600 ÷ (500 × 20) = 0.060."),
        P("Q = mcΔT。", "Use Q = mcΔT.")),
      Q(P("合金含金 200 g（比熱 0.03）與銀 100 g（比熱 0.05），熱容量是多少？", "An alloy has 200 g gold (0.03) and 100 g silver (0.05). What is its heat capacity?"),
        [same("11 cal/°C"), same("12 cal/°C"), same("24 cal/°C"), same("14 cal/°C")], 0,
        P("200 × 0.03 + 100 × 0.05 = 11 cal/°C。", "200 × 0.03 + 100 × 0.05 = 11 cal/°C."),
        P("各成分的 mc 相加。", "Add each mc.")),
      Q(P("100 g、80°C 的水和 300 g、20°C 的水混合，沒有熱量散失，末溫為何？", "Mix 100 g of water at 80°C with 300 g at 20°C with no heat loss. Final temperature?"),
        [same("35°C"), same("50°C"), same("65°C"), same("40°C")], 0,
        P("100(80 − T) = 300(T − 20)，T = 35°C。", "100(80 − T) = 300(T − 20), so T = 35°C."),
        P("冷水比較多，末溫靠近哪一邊？", "There is more cold water, so which side is the result nearer?"))
    ],
    '#tab3': [
      Q(P("將 50 g、0°C 的冰完全熔化成 0°C 的水，需要多少熱量？", "How much heat melts 50 g of ice at 0°C into water at 0°C?"),
        [same("4000 cal"), same("50 cal"), same("400 cal"), same("5000 cal")], 0,
        P("Q = 50 × 80 = 4000 cal。", "Q = 50 × 80 = 4000 cal."),
        P("冰的熔化熱是 80 cal/g。", "Latent heat of ice is 80 cal/g.")),
      Q(P("穩定加熱下，2 kg 的水 4 分鐘升高 8°C。同樣火力熔化 0.5 kg 的 0°C 冰要多久？", "A steady source warms 2 kg of water by 8°C in 4 min. How long to melt 0.5 kg of ice at 0°C?"),
        [P("10 分鐘", "10 min"), P("20 分鐘", "20 min"), P("40 分鐘", "40 min"), P("16 分鐘", "16 min")], 0,
        P("功率 2 × 1 × 8 ÷ 4 = 4 kcal/min，融冰需 40 kcal，花 10 分鐘。", "Power = 16 kcal ÷ 4 min = 4 kcal/min; melting needs 40 kcal, so 10 min."),
        P("先求每分鐘給多少熱。", "Find the heat per minute first.")),
      Q(P("冰水混合物持續吸熱，在冰融完之前會如何？", "Ice water keeps absorbing heat. What happens before all the ice melts?"),
        [P("溫度不變，冰的量減少", "Same temperature, less ice"), P("溫度上升，冰的量減少", "Rising temperature, less ice"), P("溫度不變，冰的量不變", "Same temperature, same ice"), P("溫度下降，冰的量減少", "Falling temperature, less ice")], 0,
        P("熱量用來熔化冰，溫度維持 0°C。", "The heat melts ice, so the temperature stays at 0°C."),
        P("想想加熱曲線的水平段。", "Think of the flat part of the curve."))
    ],
    '#tab4': [
      Q(P("21 J 的功全部變成熱，相當於幾卡？（1 cal = 4.2 J）", "21 J of work all becomes heat. How many calories? (1 cal = 4.2 J)"),
        [same("5.0 cal"), same("88 cal"), same("17 cal"), same("0.20 cal")], 0,
        P("21 ÷ 4.2 = 5.0 cal。", "21 ÷ 4.2 = 5.0 cal."),
        P("1 卡比 1 焦耳大。", "A calorie is bigger than a joule.")),
      Q(P("水從 84 m 高落下，位能全部變成水的熱能，升溫多少？（g = 10，c = 4200 J/(kg·K)）", "Water falls 84 m and all the potential energy heats it. Temperature rise? (g = 10, c = 4200 J/(kg·K))"),
        [same("0.20°C"), same("0.02°C"), same("2.0°C"), same("0.84°C")], 0,
        P("ΔT = gh/c = 840 ÷ 4200 = 0.20°C。", "ΔT = gh/c = 840 ÷ 4200 = 0.20°C."),
        P("質量會消掉。", "The mass cancels.")),
      Q(P("瀑布高度不變、流下的水量加倍，在同樣的轉換比例下，水溫升高量如何？", "Same waterfall height, twice as much water, same conversion fraction. What happens to the temperature rise?"),
        [P("維持不變", "Stays put"), P("變成兩倍", "Doubles"), P("變成一半", "Halves it"), P("變成四倍", "4 times")], 0,
        P("位能和需要的熱量都加倍，ΔT 不變。", "Both the energy and the heat needed double, so ΔT is unchanged."),
        P("寫出 ηmgh = mcΔT。", "Write ηmgh = mcΔT."))
    ],
    '#tab5': [
      Q(P("對 0°C 附近的冰加壓，它的熔點會如何？", "Pressure is applied to ice near 0°C. What happens to its melting point?"),
        [P("略為下降", "Falls a bit"), P("略為上升", "Rises a bit"), P("維持不變", "Unchanged"), P("大幅上升", "Soars high")], 0,
        P("冰熔化時體積變小，加壓有利於熔化。", "Ice shrinks on melting, so pressure favours melting."),
        P("冰和水哪一個體積小？", "Which takes less volume, ice or water?")),
      Q(P("燒開水時，熱源放在容器底部最容易讓整鍋水變熱，主要原因是？", "Heating a pot from the bottom warms all the water most easily. Why?"),
        [P("熱水上升形成對流", "Warm water rises and circulates"), P("熱水下沉形成對流", "Warm water sinks and circulates"), P("水的傳導能力很好", "Water conducts very well"), P("熱輻射穿透整鍋水", "Radiation passes right through")], 0,
        P("熱水密度小往上，冷水補下來。", "Less dense warm water rises and cold water replaces it."),
        P("比較冷熱水的密度。", "Compare the densities.")),
      Q(P("天氣極冷時雪不易捏成球，原因是？", "Why is it hard to make snowballs when it is extremely cold?"),
        [P("接觸處融不出液態水", "No water forms at contacts"), P("雪花的質量變得太小", "The flakes become too light"), P("分子間的引力消失了", "Molecular forces disappear"), P("加壓使熔點大幅升高", "Pressure raises the melting point")], 0,
        P("離熔點太遠，壓力和手溫不足以讓雪融出水。", "Too far below melting for pressure and hand warmth to make water."),
        P("雪球是靠什麼黏住的？", "What binds a snowball?"))
    ]
  });
})();
