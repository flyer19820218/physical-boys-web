// 108P_Nature.pdf p.12 Q48. The original key is A. LessonQuiz shuffles display order.
(() => {
  'use strict';
  const {Q,P,addStatic}=window.LessonQuiz;
  addStatic('thermo_4_exam',{
    '#vacuumExam':[
      Q(P('太陽能接收器用玻璃外殼包住不鏽鋼管。將兩層之間的空氣抽成真空，主要能減少哪些散熱方式？',
          'A solar receiver has a glass cover around a steel tube. Which forms of heat loss are mainly reduced by evacuating the gap?'),
        [P('傳導與對流','Conduction and convection'),P('對流與輻射','Convection and radiation'),
         P('傳導與輻射','Conduction and radiation'),P('三種都減少','All three forms of transfer')],0,
        P('真空夾層裡幾乎沒有粒子相互作用，也沒有流體可以循環，因此能大幅減少傳導和對流。電磁波仍能穿過真空，所以輻射仍可傳熱。',
          'With almost no particles in the gap, there is little conduction and no bulk flow for convection. Electromagnetic waves can still cross the vacuum.'),
        P('太陽和地球之間幾乎是真空。哪一種傳熱方式仍然行得通？','Which form of heat transfer can still carry energy from the Sun to Earth?'))
    ]
  });
})();
