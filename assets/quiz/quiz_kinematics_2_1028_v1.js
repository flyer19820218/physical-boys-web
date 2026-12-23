/* Multiple-choice practice for kinematics_2.html (2026-10-28): question, hint (shown when wrong), answer (shown when right).
 * Rendered by ../biology/lesson_quiz_static_1026_v1.js. Option order is a fixed shuffle of the order written here. */
(()=>{'use strict';
const LQ=window.LessonQuiz;if(!LQ||!LQ.addStatic)return;const {P,Q}=LQ;
LQ.addStatic('kinematics_2',{
 '#box-q1':[
  Q(P(`百米賽跑距離固定，小妤 12 秒、小杰 13 秒、小芳 12.5 秒，誰跑得最快？`,`In a fixed 100 m race, Yu takes 12 s, Jie 13 s and Fang 12.5 s. Who is fastest?`),
   [P(`小妤跑最快`,`Yu is fastest`),P(`小杰跑最快`,`Jie is fastest`),P(`小芳跑最快`,`Fang is fastest`),P(`三人一樣快`,`All are equal`)],0,
   P(`距離固定時，花的時間越短，運動越快。`,`With the same distance, less time means faster motion.`),
   P(`距離相同，比較時間。`,`Same distance, so compare the times.`))],
 '#box-q2':[
  Q(P(`限時 10 秒，小妤跑 90 公尺、小杰 80 公尺、小芳 85 公尺，誰跑得最快？`,`In a fixed 10 s race, Yu runs 90 m, Jie 80 m and Fang 85 m. Who is fastest?`),
   [P(`小杰跑最快`,`Jie is fastest`),P(`小妤跑最快`,`Yu is fastest`),P(`小芳跑最快`,`Fang is fastest`),P(`三人一樣快`,`All are equal`)],1,
   P(`時間固定時，跑得越遠，運動越快。`,`With the same time, greater distance means faster motion.`),
   P(`時間相同，比較距離。`,`Same time, so compare the distances.`))],
 '#ex-105':[
  Q(P(`智耀的平均速率是多少？`,`What is Zhi-Yao’s average speed?`),
   [P(`3 m/s，不寫方向`,`3 m/s, no direction`),P(`0.33 m/s，不寫方向`,`0.33 m/s, no direction`),P(`3 m/s，方向向西`,`3 m/s, to the west`),P(`0.33 m/s，方向向西`,`0.33 m/s, to the west`)],0,
   P(`路徑長 = 10＋10＋10＋10＋5 = 45 m，平均速率 = 45 ÷ 15 = 3 m/s。速率是純量，不寫方向。`,`Path = 10+10+10+10+5 = 45 m, so 45 ÷ 15 = 3 m/s. Speed is a scalar with no direction.`),
   P(`平均速率要用實際走過的每一段路徑長相加。`,`Add up every stretch actually run.`))],
 '#ex-112':[
  Q(P(`哪一項必定最大？`,`Which must be the largest?`),
   [P(`平均速率`,`Average speed`),P(`平均速度`,`Average velocity`),P(`最大速率`,`Maximum speed`),P(`最大速度`,`Maximum velocity`)],0,
   P(`每人的路徑長都是 400 m，最先跑完的人時間最短，所以平均速率最大。起跑點到終點的位移可能不同；過程中的最大值則無法判斷。`,`Everyone runs 400 m, so the shortest time gives the greatest average speed. Displacements can differ, and peak values cannot be known.`),
   P(`大家的路徑長相同，時間不同。`,`Same path length, different times.`))],
 '#ex-108':[
  Q(P(`哪一個敘述正確？`,`Which statement is correct?`),
   [P(`兩者位移相同`,`Same displacement`),P(`路徑長度相同`,`Same path length`),P(`平均速度相同`,`Same average velocity`),P(`平均速率相同`,`Same average speed`)],0,
   P(`起點和終點相同，位移就相同。路徑長 4.5 公里和 2.3 公里不同；時間不同，平均速度和平均速率也不同。`,`Same start and end means the same displacement. The paths (4.5 km, 2.3 km) and times differ, so the other three differ.`),
   P(`位移只看起點和終點。`,`Displacement depends only on start and end.`))],
 '#ex-107':[
  Q(P(`S<sub>1</sub>：S<sub>2</sub> 為何？`,`What is S1 : S2?`),
   [P(`1：1`,`1 : 1`),P(`1：2`,`1 : 2`),P(`1：4`,`1 : 4`),P(`1：5`,`1 : 5`)],1,
   P(`位移大小 = S1，路徑長 = S1＋2×S2。時間相同，所以 S1 ÷ (S1＋2×S2) = 3 ÷ 15 = 1/5，得 S2 = 2×S1，比為 1：2。`,`Displacement = S1 and path = S1 + 2×S2. With the same time, S1 ÷ (S1 + 2×S2) = 3/15 = 1/5, so S2 = 2×S1: 1 : 2.`),
   P(`兩個平均值用的是同一段時間，比一比位移和路徑長。`,`Both averages share one time: compare displacement with path.`))],
 '#ex-111':[
  Q(P(`哪一個敘述正確？`,`Which statement is correct?`),
   [P(`甲、乙兩車的距離保持不變`,`The A–B gap stays the same`),P(`丙、丁兩車的距離保持不變`,`The C–D gap stays the same`),P(`甲、丙兩車的距離愈來愈近`,`The A–C gap keeps shrinking`),P(`乙、丁兩車的距離愈來愈遠`,`The B–D gap keeps widening`)],3,
   P(`乙的速度一直是 0，停在原地；丁的速度是負的，一直往反方向離開，所以兩車愈來愈遠。甲、丙方向相反也愈離愈遠；丙、丁有固定的速度差，距離一直改變。`,`B stays put (v = 0) while D keeps moving away backwards. A and C move opposite ways, and C and D differ by a fixed velocity, so their gap changes.`),
   P(`先看每台車速度的正負：正的往前，0 停著，負的往後。`,`Check each sign: positive forward, zero at rest, negative backward.`))],
 '#ex-109':[
  Q(P(`志興家最可能在何處？`,`Where is his home most likely to be?`),
   [P(`車站與書局之間`,`Between station and books`),P(`書局與銀行之間`,`Between books and bank`),P(`銀行與超商之間`,`Between bank and store`),P(`超商與醫院之間`,`Between store and hospital`)],1,
   P(`圖下面積就是走的距離：三角形 100 m ＋ 長方形 200 m ＋ 三角形 50 m = 350 m。書局距車站 300 m、銀行 400 m，所以家在兩者之間。`,`Area = 100 m + 200 m + 50 m = 350 m. The bookshop is 300 m and the bank 400 m from the station, so home is between them.`),
   P(`算出圖線和時間軸圍起來的面積。`,`Find the area between the line and the time axis.`))]
});
})();
