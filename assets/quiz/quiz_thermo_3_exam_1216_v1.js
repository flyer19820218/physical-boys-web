/* 115 年國中教育會考正考自然第 30 題改寫，圖見課程頁。 */
(()=>{
 'use strict';
 const LQ=window.LessonQuiz;if(!LQ?.addStatic)return;
 const {P,Q}=LQ;
 LQ.addStatic('thermo_3_exam',{
  '#slopeExam':[
   Q(P('甲、乙、丙三塊等質量的金屬，各用相同功率加熱。忽略散熱，根據上圖，三者的比熱大小關係為何？','Three metal blocks have equal masses and receive equal power. Ignore heat loss. Which relationship between their specific heats follows from the graph?'),
   [P('S甲 ＝ S乙 ＜ S丙','S₁ = S₂ < S₃'),P('S甲 ＝ S乙 ＞ S丙','S₁ = S₂ > S₃'),P('S甲 ＜ S乙 ＝ S丙','S₁ < S₂ = S₃'),P('S甲 ＞ S乙 ＝ S丙','S₁ > S₂ = S₃')],0,
   P('甲、乙都升高 60°C，丙只升高 50°C。相同質量吸收相同熱量，升溫較少的丙比熱最大。','Blocks 1 and 2 both warm by 60°C, while block 3 warms by 50°C. For equal mass and heat input, the smallest rise indicates the largest specific heat.'),
   P('別只看終點。先用每條線的末溫減去自己的初溫，哪兩條線平行？','Subtract each initial temperature from its own final temperature. Which two lines are parallel?'))
  ]
 });
})();
