// Adapted from Taiwan CAP regular sittings. Original answers: 112 Q6 A, 109 Q39 D.
// The shared renderer shuffles options, so explanations refer to their meaning.
(()=>{
 'use strict';
 const {P,Q,addStatic}=window.LessonQuiz;
 addStatic('thermo_1_exam',{
  '#cap-probe':[Q(
   P('燒杯底部正在受熱。想測量杯中水溫，溫度計的感溫球應放在哪裡？',
     'A beaker is heated from below. Where should the thermometer bulb be to measure the water temperature?'),
   [P('浸在水中，避開杯壁與杯底','In water, clear of the glass'),
    P('浸在水中，緊貼受熱的杯底','In water, against the base'),
    P('伸入杯內，停在水面正上方','In the air above the water'),
    P('放在杯外，緊靠燒杯的外壁','On the outside wall of the beaker')],0,
   P('讓感溫球浸在水中，避開杯壁和杯底，等讀值穩定。','Immerse the bulb away from the glass and wait for a steady reading.'),
   P('受熱的杯底和水的溫度一定相同嗎？','Must the heated base and the water have the same temperature?')
  )],
  '#cap-ice':[Q(
   P('一大氣壓下，四杯純水或冰各自達到熱平衡。哪一杯的溫度計可能顯示 4°C？',
     'At one atmosphere, four samples of pure water or ice are each in thermal equilibrium. Which could be at 4°C?'),
   [P('整杯都已凍成冰','Solid ice throughout'),
    P('水裡有許多冰塊','Water with lots of ice'),
    P('水裡剩少量冰塊','Water with a few cubes'),
    P('整杯都是液態水','Liquid water, no ice')],3,
   P('4°C 高於冰點，達熱平衡時杯裡只能有液態水。','At 4°C, above the freezing point, only liquid water can remain at equilibrium.'),
   P('冰和水共存時，冰塊的多寡會改變冰點嗎？','Does the amount of ice change the freezing point?')
  )]
 });
})();
