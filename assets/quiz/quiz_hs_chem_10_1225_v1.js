// hs_chem_10 溶液與濃度：每分頁 3 題四選一。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const q = (a) => Q(P(a[0], a[1]), a[2].map((z, i) => P(z, a[3][i])), a[4], P(a[7], a[8]), P(a[5], a[6]));
  addStatic('hs_chem_10', {
    '#tab1': [
      q(["將 20 克葡萄糖溶於 180 克水中，此溶液的重量百分率濃度為何？", "20 g of glucose is dissolved in 180 g of water. What is the mass percent?", ["10.0%", "11.1%", "20.0%", "9.0%"], ["10.0%", "11.1%", "20.0%", "9.0%"], 0, "分母是溶液的總質量。", "The denominator is the total solution mass.", "20 ÷ (20 + 180) = 10%。", "20 ÷ (20 + 180) = 10%."]),
      q(["某 NaOH 水溶液 500 mL 中含 NaOH 10 g（式量 40），體積莫耳濃度為何？", "500 mL of solution holds 10 g of NaOH (formula mass 40). What is its molarity?", ["0.50 M", "0.25 M", "2.00 M", "20.0 M"], ["0.50 M", "0.25 M", "2.00 M", "20.0 M"], 0, "先求莫耳數，再除以公升數。", "Find moles, then divide by litres.", "0.25 mol ÷ 0.500 L = 0.50 M。", "0.25 mol ÷ 0.500 L = 0.50 M."]),
      q(["2.0 公斤的水樣中含鉛 0.10 毫克，鉛的濃度是多少 ppm？", "A 2.0 kg water sample contains 0.10 mg of lead. What is the concentration in ppm?", ["0.05 ppm", "0.20 ppm", "0.50 ppm", "50.0 ppm"], ["0.05 ppm", "0.20 ppm", "0.50 ppm", "50.0 ppm"], 0, "1 ppm = 1 mg/kg。", "1 ppm = 1 mg/kg.", "0.10 mg ÷ 2.0 kg = 0.05 ppm。", "0.10 mg ÷ 2.0 kg = 0.05 ppm."]),
    ],
    '#tab2': [
      q(["欲用 6.0 M 鹽酸配製 0.30 M 鹽酸 200 mL，需取原液多少 mL？", "How many mL of 6.0 M HCl are needed to make 200 mL of 0.30 M HCl?", ["10 mL", "20 mL", "40 mL", "90 mL"], ["10 mL", "20 mL", "40 mL", "90 mL"], 0, "稀釋前後溶質莫耳數相等。", "Moles of solute are conserved.", "6.0 × V = 0.30 × 200，V = 10 mL。", "6.0 × V = 0.30 × 200, V = 10 mL."]),
      q(["將 0.20 M NaCl 100 mL 與 0.50 M NaCl 200 mL 混合（體積可相加），濃度為何？", "Mix 100 mL of 0.20 M NaCl with 200 mL of 0.50 M NaCl (volumes add). What is the concentration?", ["0.40 M", "0.35 M", "0.70 M", "0.12 M"], ["0.40 M", "0.35 M", "0.70 M", "0.12 M"], 0, "把兩邊的莫耳數加起來，不是直接平均。", "Add the moles; do not simply average.", "(0.020 + 0.100) mol ÷ 0.300 L = 0.40 M。", "(0.020 + 0.100) mol ÷ 0.300 L = 0.40 M."]),
      q(["0.10 M CaCl₂ 與 0.10 M NaCl 等體積混合後，Cl⁻ 濃度為何？", "Equal volumes of 0.10 M CaCl₂ and 0.10 M NaCl are mixed. What is [Cl⁻]?", ["0.15 M", "0.10 M", "0.20 M", "0.30 M"], ["0.15 M", "0.10 M", "0.20 M", "0.30 M"], 0, "一個 CaCl₂ 解離出兩個 Cl⁻。", "Each CaCl₂ gives two Cl⁻.", "(0.20 + 0.10) ÷ 2 = 0.15 M。", "(0.20 + 0.10) ÷ 2 = 0.15 M."]),
    ],
    '#tab3': [
      q(["某鹽 25°C 的溶解度為 25 g／100 g 水，其飽和溶液的重量百分率濃度為何？", "A salt has solubility 25 g per 100 g water. What is the mass percent of its saturated solution?", ["20%", "25%", "33%", "75%"], ["20%", "25%", "33%", "75%"], 0, "分母要換成溶液質量。", "Use the solution mass as denominator.", "25 ÷ 125 = 20%。", "25 ÷ 125 = 20%."]),
      q(["某鹽在 60°C 溶解度為 110 g，20°C 為 32 g（每 100 g 水）。60°C 飽和溶液 210 g 冷卻到 20°C，析出多少？", "A salt dissolves 110 g per 100 g water at 60°C and 32 g at 20°C. How much crystallizes when 210 g of saturated solution cools to 20°C?", ["78 g", "32 g", "110 g", "142 g"], ["78 g", "32 g", "110 g", "142 g"], 0, "210 g 溶液裡水有 100 g。", "The 210 g of solution holds 100 g of water.", "110 − 32 = 78 g。", "110 − 32 = 78 g."]),
      q(["體積 50 cm³ 的金屬塊完全沒入某溶液，秤的讀數減少 60 g，溶液密度為何？", "A 50 cm³ block fully immersed in a solution appears 60 g lighter. What is the solution density?", ["1.2 g/mL", "0.8 g/mL", "1.1 g/mL", "6.0 g/mL"], ["1.2 g/mL", "0.8 g/mL", "1.1 g/mL", "6.0 g/mL"], 0, "減輕量等於排開溶液的質量。", "The loss equals the displaced mass.", "60 ÷ 50 = 1.2 g/mL。", "60 ÷ 50 = 1.2 g/mL."]),
    ],
    '#tab4': [
      q(["一杯溶液底部有未溶的食鹽，長時間靜置且溫度不變。此時上層溶液為何？", "Undissolved salt rests under a solution at constant temperature for a long time. The solution above is what?", ["飽和溶液", "未飽和溶液", "過飽和溶液", "純水"], ["Saturated now", "Unsaturated", "Oversaturated", "Pure water"], 0, "固體與溶液長時間共存代表什麼？", "What does long coexistence with solid mean?", "已達溶解平衡，是飽和溶液。", "Dissolution equilibrium is reached: saturated."]),
      q(["在過飽和醋酸鈉溶液中加入一小粒晶體，析出結束後的溶液是什麼狀態？", "A seed crystal is added to supersaturated sodium acetate. After crystallization stops, the solution is what?", ["飽和溶液", "未飽和溶液", "仍然過飽和", "只剩純水"], ["Saturated now", "Unsaturated", "Oversaturated", "Water only"], 0, "析出只會把超過的部分丟掉。", "Only the excess comes out.", "超過溶解度的部分析出後，剩下飽和溶液。", "After the excess leaves, a saturated solution remains."]),
      q(["某鹽溶解度 30°C 為 40 g、50°C 為 46 g。含過量鹽的混合物升溫，未溶固體減少 3 g，水有多少？（兩溫度都有剩）", "Solubility is 40 g at 30°C and 46 g at 50°C. With excess salt at both, heating removes 3 g of solid. How much water is there?", ["50 g", "30 g", "60 g", "200 g"], ["50 g", "30 g", "60 g", "200 g"], 0, "每 100 g 水多溶 6 g。", "Each 100 g of water dissolves 6 g more.", "x ÷ 100 × 6 = 3，x = 50 g。", "x ÷ 100 × 6 = 3, x = 50 g."]),
    ],
    '#tab5': [
      q(["水樣稀釋 10 倍後，五天耗氧 3.2 mg/L，空白耗氧 0.2 mg/L。原水樣 BOD 約為多少？", "After 10× dilution a sample uses 3.2 mg/L of oxygen in five days; the blank uses 0.2 mg/L. What is the BOD?", ["30 mg/L", "32 mg/L", "34 mg/L", "3.0 mg/L"], ["30 mg/L", "32 mg/L", "34 mg/L", "3.0 mg/L"], 0, "先扣空白，再乘倍率。", "Subtract the blank first.", "(3.2 − 0.2) × 10 = 30 mg/L。", "(3.2 − 0.2) × 10 = 30 mg/L."]),
      q(["某溶液的透光率 T = 0.10，吸收度 A 為何？", "A solution has transmittance T = 0.10. What is its absorbance?", ["1.00", "0.10", "0.90", "10.0"], ["1.00", "0.10", "0.90", "10.0"], 0, "A = log(1/T)。", "A = log(1/T).", "log 10 = 1.0。", "log 10 = 1.0."]),
      q(["一層濾片讓 50% 的光通過，三層相同濾片疊起來約讓多少光通過？", "One filter passes 50% of the light. About how much do three identical filters pass?", ["12.5%", "16.7%", "25.0%", "0.0%"], ["12.5%", "16.7%", "25.0%", "0.0%"], 0, "每層只擋剩下光的一半。", "Each layer halves what is left.", "0.5³ = 12.5%。", "0.5³ = 12.5%."]),
    ],
  });
})();
