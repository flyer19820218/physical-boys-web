/* 107 年國中教育會考自然科第 34 題改寫。 */
(()=>{
 'use strict';
 const LQ=window.LessonQuiz;
 if(!LQ?.addStatic)return;
 const {P,Q}=LQ;
 LQ.addStatic('thermo_2_exam',{
  '#mixQuestion':[
   Q(P('把三杯水全倒進隔熱容器，混合後恰好是 50°C。每杯都有水，水量可以不同。忽略容器吸熱，哪一組初溫有可能？','Three cups of water are poured into an insulated vessel. The final temperature is 50°C. Every cup contains water, but the masses may differ. Ignore heat absorbed by the vessel. Which set of initial temperatures is possible?'),
    [P('0、50、50°C','0, 50, 50°C'),P('20、90、95°C','20, 90, 95°C'),P('10、15、25°C','10, 15, 25°C'),P('50、60、70°C','50, 60, 70°C')],1,
    P('20°C 的水可以吸收 90°C 和 95°C 的水放出的熱量。調整三杯的水量，就能讓吸熱與放熱相等。','Water at 20°C can absorb the heat released by the water at 90°C and 95°C. Adjust the masses to balance the heat gained and lost.'),
    P('想想看，要在 50°C 達到平衡，哪一杯能放熱？哪一杯能吸熱？','To reach 50°C, which cup could release heat and which could absorb it?'))
  ]
 });
})();

/* 原創熱平衡練習。保留原先的會考題與選項順序。 */
(()=>{
 'use strict';
 const LQ=window.LessonQuiz;
 if(!LQ?.addStatic||(typeof document!=='undefined'&&!document.getElementById('lossQuestion')))return;
 const {P,Q}=LQ;
 LQ.addStatic('thermo_2_loss',{
  '#lossQuestion':[
   Q(P('把 100 g、80°C 的熱水和 100 g、20°C 的冷水混合，實測末溫為 46°C。忽略容器吸熱與蒸發，散失到環境的熱量是多少？','Mix 100 g of water at 80°C with 100 g at 20°C. The measured final temperature is 46°C. Ignore heat absorbed by the cup and evaporation. How much heat escaped to the surroundings?'),
   [P('400 cal','400 cal'),P('2,600 cal','2,600 cal'),P('800 cal','800 cal'),P('3,400 cal','3,400 cal')],2,
   P('熱水放出 100 × (80 − 46) = 3,400 cal，冷水吸收 100 × (46 − 20) = 2,600 cal。兩者相差 800 cal，這部分傳給了環境。','Hot water releases 100 × (80 − 46) = 3,400 cal. Cold water gains 100 × (46 − 20) = 2,600 cal. The remaining 800 cal goes to the surroundings.'),
   P('分別算出熱水降了幾度、冷水升了幾度。熱水多放出的那一部分去了哪裡？','Find the drop and rise in temperature separately. Where did the extra heat released by the hot water go?'))
  ],
  '#lossPractice':[
   Q(P('200 g、80°C 的熱水和 100 g、20°C 的冷水混合。若有 900 cal 散失到環境，最後水溫是多少？','Mix 200 g of hot water at 80°C with 100 g of cold water at 20°C. If 900 cal escapes to the surroundings, what is the final temperature?'),
   [P('57°C','57°C'),P('60°C','60°C'),P('63°C','63°C'),P('47°C','47°C')],0,
   P('理想末溫為 (200 × 80 + 100 × 20) ÷ 300 = 60°C。300 g 的水少了 900 cal，末溫低了 900 ÷ 300 = 3°C，所以是 57°C。','Without loss the final temperature is (200 × 80 + 100 × 20) ÷ 300 = 60°C. Losing 900 cal lowers the temperature of all 300 g by 3°C, giving 57°C.'),
   P('先求沒有散熱時的末溫，再用散失的熱量除以混合後的總質量。','First find the temperature with no loss. Divide the heat lost by the total mass to find the temperature drop.')),
   Q(P('把 100 g、80°C 的熱水倒入 20°C 的冷水中，混合後為 40°C。若有 1,000 cal 散失到環境，原有冷水多少公克？','Pour 100 g of water at 80°C into cold water at 20°C. The mixture reaches 40°C and 1,000 cal escapes. What was the mass of the cold water?'),
   [P('100 g','100 g'),P('200 g','200 g'),P('250 g','250 g'),P('150 g','150 g')],3,
   P('熱水放出 100 × (80 − 40) = 4,000 cal，冷水只吸收 4,000 − 1,000 = 3,000 cal。每公克冷水升高 20°C 需要 20 cal，故冷水有 150 g。','Hot water releases 4,000 cal. Cold water gains 4,000 − 1,000 = 3,000 cal. Each gram needs 20 cal to warm by 20°C, so there were 150 g.'),
   P('先從熱水放出的熱量扣掉環境吸收的部分，剩下的才是冷水吸熱。','Subtract the heat that escaped from the heat released by the hot water. The rest warmed the cold water.')),
   Q(P('某次混合實驗中，熱水放出 4,500 cal，冷水吸收 3,700 cal，杯子也吸收了 300 cal。若其餘熱量都傳給室內空氣，空氣吸收多少熱量？','In a mixing experiment, hot water releases 4,500 cal. Cold water absorbs 3,700 cal and the cup absorbs 300 cal. If all remaining heat enters the air, how much does the air gain?'),
   [P('800 cal','800 cal'),P('500 cal','500 cal'),P('300 cal','300 cal'),P('1,100 cal','1,100 cal')],1,
   P('熱水放出的熱量由冷水、杯子和空氣分攤。空氣吸收 4,500 − 3,700 − 300 = 500 cal。','Cold water, the cup and the air share the heat released. The air gains 4,500 − 3,700 − 300 = 500 cal.'),
   P('熱水與冷水的熱量差包含兩部分。扣掉杯子吸收的熱量，還剩多少？','The difference includes heat gained by the cup and the air. Subtract the heat gained by the cup.'))
  ]
 });
})();
