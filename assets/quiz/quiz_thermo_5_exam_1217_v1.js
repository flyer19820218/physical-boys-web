// Original practice for the new topics and an adaptation of 109P_Nature.pdf, p.10, Q39 (D).
// Source: 國立臺灣師範大學心理與教育測驗研究發展中心, cap_exam_bank/109/109P_Nature.pdf.
// The four illustrated setups are described in words. LessonQuiz shuffles the options.
(()=>{
  'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  addStatic('thermo_5_more',{
    '#tab4':[
      Q(P('一座鋼橋的兩段橋面受熱時都向接縫伸長。哪個時段的接縫通常最窄？','Both halves of a steel bridge expand towards a joint. When is the gap usually narrowest?'),
        [P('寒流來的清晨','A freezing dawn'),P('陽光強的午後','A hot afternoon'),P('氣溫低的半夜','A cold midnight'),P('下冷雨的傍晚','A chilly evening')],1,
        P('鋼梁的溫度上升時，兩側橋面伸長，接縫變窄。','As the steel warms up, the two sections lengthen and the gap narrows.'),
        P('看接縫兩側的白線往哪裡移。','Watch the white marks on either side of the gap.')),
      Q(P('鋼梁受熱後略微伸長，粒子模型應該如何改變？','Which change models a steel beam expanding when heated?'),
        [P('粒子數目略增加','More particles appear'),P('粒子本身變大了','Each particle expands'),P('平均間距略增加','Mean spacing increases'),P('平均間距略減少','Mean spacing decreases')],2,
        P('原有的粒子還在，振動加劇，平均間距略微增加。','The same particles vibrate more strongly and their mean spacing increases.'),
        P('比較加熱前後同一排粒子的中心距離。','Compare distances between particle centres.'))
    ],
    '#tab5':[
      Q(P('冰熔化成水再變成水蒸氣。黃圈裡的分子有什麼改變？','What happens to the marked molecule as ice melts and then vaporizes?'),
        [P('由水分子變成氧分子','It becomes an O₂ molecule'),P('由水分子變成氫分子','It becomes an H₂ molecule'),P('分成三個獨立的原子','It splits into three atoms'),P('始終是完整的水分子','It remains an H₂O molecule')],3,
        P('三態變化屬於物理變化。分子的排列和運動方式不同，組成沒有改變。','The arrangement and motion change, but each molecule remains H₂O.'),
        P('數一數放大圖中和紅球相連的白球。','Count the white spheres attached to the red sphere.')),
      Q(P('純水持續沸騰時，在水中長大並上升的氣泡主要含有什麼？','What mainly fills the growing bubbles in steadily boiling pure water?'),
        [P('氣態的水分子','Water vapour'),P('氣態的氧分子','Oxygen gas'),P('氣態的氫分子','Hydrogen gas'),P('溶解的空氣','Dissolved air')],0,
        P('液體內部也會汽化，持續沸騰時氣泡內主要是水蒸氣。','Water vaporizes within the liquid, forming bubbles of water vapour.'),
        P('觀察氣泡內紅球和白球的組合。','Look for the red and white spheres inside a bubble.'))
    ],
    '#phaseExam':[
      Q(P('一大氣壓下，四杯純水或冰各自達到熱平衡。哪杯的溫度計可能顯示 4°C？','At one atmosphere, each cup has reached thermal equilibrium. Which cup could have a reading of 4°C?'),
        [P('整杯都結成冰','Fully frozen ice'),P('水和大量冰塊','Water and much ice'),P('水和少量冰塊','Water with some ice'),P('只有水沒有冰','Only liquid water')],3,
        P('冰水共存時是 0°C，冰塊多寡不影響這個溫度。只有冰的那杯也無法在 4°C 保持固態，所以只有完全沒有冰的液態水符合。','Ice and water coexist at 0°C regardless of the amount of ice. Pure ice cannot remain solid at 4°C either. Only the all-liquid cup fits.'),
        P('先利用第一段水平線，排除同時有冰和水的兩杯。','Use the first plateau to rule out the cups with both ice and water.'))
    ]
  });
})();
