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
