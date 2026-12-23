/* Multiple-choice practice for newton_2.html (2026-12-23 重整；原 5 題保留於 tab2): question, hint (shown when wrong), answer (shown when right).
 * Rendered by ../biology/lesson_quiz_static_1026_v1.js. Option order is a fixed shuffle of the order written here. */
(()=>{'use strict';
const LQ=window.LessonQuiz;if(!LQ||!LQ.addStatic)return;const {P,Q}=LQ;
LQ.addStatic('newton_2',{
 '#tab2':[
  Q(P(`紙帶每 5 點取一段（T＝1/12 s），相鄰兩段長 4.0 cm 與 6.5 cm，滑車加速度是多少？`,`On a tape, every 5 dots form a segment (T = 1/12 s). Adjacent segments are 4.0 cm and 6.5 cm long. What is the cart’s acceleration?`),
   [P(`2.5 m/s²`,`2.5 m/s²`),P(`0.36 m/s²`,`0.36 m/s²`),P(`6.5 m/s²`,`6.5 m/s²`),P(`3.6 m/s²`,`3.6 m/s²`)],3,
   P(`Δs ＝ 2.5 cm ＝ 0.025 m，a ＝ Δs ÷ T² ＝ 0.025 × 144 ＝ 3.6 m/s²。`,`Δs = 2.5 cm = 0.025 m, so a = Δs ÷ T² = 0.025 × 144 = 3.6 m/s².`),
   P(`a ＝ Δs ÷ T²，記得先把 cm 換成 m。`,`a = Δs ÷ T²; convert cm to m first.`)),
  Q(P(`實驗時為何要把砝碼從滑車「移到」吊掛盤，而不是另外加新砝碼？`,`Why are masses moved from the cart to the hanger instead of adding new masses?`),
   [P(`要讓拉力的大小一直不變`,`To keep the pulling force fixed`),P(`要讓摩擦力變得完全為零`,`To make friction become zero`),P(`要讓紙帶打出更多的點`,`To get more dots on the tape`),P(`要讓被拉動的總質量不變`,`To keep the total mass fixed`)],3,
   P(`總質量不變，只有拉力 F 改變，才能單獨看出 a ∝ F。`,`With the total mass fixed, only F changes, so a ∝ F can be seen on its own.`),
   P(`控制變因：F 與 m 不能同時改變。`,`Control variables: F and m must not change together.`)),
  Q(P(`由 a–F 圖讀得 F ＝ 2.0 N 時 a ＝ 2.5 m/s²，被拉動的總質量是多少？`,`From an a–F graph, F = 2.0 N gives a = 2.5 m/s². What is the total mass being pulled?`),
   [P(`5.0 kg`,`5.0 kg`),P(`1.25 kg`,`1.25 kg`),P(`0.5 kg`,`0.5 kg`),P(`0.8 kg`,`0.8 kg`)],3,
   P(`m ＝ F ÷ a ＝ 2.0 ÷ 2.5 ＝ 0.8 kg。`,`m = F ÷ a = 2.0 ÷ 2.5 = 0.8 kg.`),
   P(`把 F ＝ ma 移項成 m ＝ F ÷ a。`,`Rearrange F = ma into m = F ÷ a.`)),
  Q(P(`5 顆砝碼全掛時 a ＝ 5.0 m/s²；移 2 顆回滑車、其餘不變，新的 a 是多少？`,`With all 5 masses hung, a = 5.0 m/s². Two are moved back onto the cart. What is the new a?`),
   [P(`3.0 m/s²`,`3.0 m/s²`),P(`2.0 m/s²`,`2.0 m/s²`),P(`2.5 m/s²`,`2.5 m/s²`),P(`4.0 m/s²`,`4.0 m/s²`)],0,
   P(`總質量不變，拉力變成 3/5，所以 a ＝ 5.0 × 3/5 ＝ 3.0 m/s²。`,`Total mass is unchanged and the pull becomes 3/5, so a = 5.0 × 3/5 = 3.0 m/s².`),
   P(`m 不變時 a 與 F 成正比。`,`With m fixed, a is proportional to F.`)),
  Q(P(`總質量 500 g，吊掛盤掛 100 g 砝碼，取 g ＝ 10 m/s²、不計摩擦，加速度是多少？`,`Total mass 500 g, with a 100 g mass on the hanger, g = 10 m/s², no friction. What is the acceleration?`),
   [P(`2.0 m/s²`,`2.0 m/s²`),P(`0.2 m/s²`,`0.2 m/s²`),P(`5.0 m/s²`,`5.0 m/s²`),P(`1.7 m/s²`,`1.7 m/s²`)],0,
   P(`F ＝ 0.1 × 10 ＝ 1.0 N，m ＝ 0.5 kg，a ＝ 1.0 ÷ 0.5 ＝ 2.0 m/s²。`,`F = 0.1 × 10 = 1.0 N, m = 0.5 kg, so a = 1.0 ÷ 0.5 = 2.0 m/s².`),
   P(`質量要先換成 kg。`,`Convert masses to kg first.`))],
 '#sv-push':[
  Q(P(`物體受到向西的合力時，加速度朝哪裡？`,`The net force points west. Which way is the acceleration?`),
   [P(`朝向西邊`,`Toward west`),P(`朝向東邊`,`Toward east`),P(`朝向上方`,`Toward sky`),P(`沒有方向`,`No heading`)],0,
   P(`加速度方向永遠和合力方向相同。`,`Acceleration follows the net force.`),
   P(`看合力，不是看它往哪裡走。`,`Look at the force, not the motion.`))],
 '#sv-net':[
  Q(P(`5 kg 的物體受右向 25 N、左向 10 N，加速度是多少？`,`A 5 kg object has 25 N right and 10 N left. Find a.`),
   [P(`3 m/s²，向右`,`3 m/s² right`),P(`5 m/s²，向右`,`5 m/s² right`),P(`7 m/s²，向右`,`7 m/s² right`),P(`2 m/s²，向左`,`2 m/s² left`)],0,
   P(`合力 25－10＝15 N 向右，a＝15 ÷ 5＝3 m/s²。`,`Net 15 N right; a = 15 ÷ 5.`),
   P(`先求合力。`,`Find the net force first.`))],
 '#sv-race':[
  Q(P(`同樣的力，甲的質量是乙的 4 倍，甲的加速度是乙的幾倍？`,`Same force; A has 4 times the mass of B. A accelerates how much?`),
   [P(`4 倍`,`4× as much`),P(`1/4 倍`,`1/4 as much`),P(`2 倍`,`2× as much`),P(`1/2 倍`,`1/2 as much`)],1,
   P(`a 與質量成反比。`,`a is inversely proportional to mass.`),
   P(`F 固定時看 a＝F ÷ m。`,`With F fixed, a = F ÷ m.`))],
 '#sv-pitch':[
  Q(P(`200 g 的物體受 4 N 合力，加速度是多少？`,`A 200 g object has a 4 N net force. Find a.`),
   [P(`20 m/s²`,`20 m/s²`),P(`0.02 m/s²`,`0.02 m/s²`),P(`800 m/s²`,`800 m/s²`),P(`50 m/s²`,`50 m/s²`)],0,
   P(`200 g＝0.2 kg，a＝4 ÷ 0.2＝20 m/s²。`,`0.2 kg, a = 20 m/s².`),
   P(`g 要先換成 kg。`,`Convert g to kg.`))],
 '#sv-seat':[
  Q(P(`用 20 N 推一個箱子，量到 0.4 m/s²（忽略摩擦），質量是多少？`,`20 N gives a box 0.4 m/s² (no friction). Mass?`),
   [P(`50 kg`,`50 kg`),P(`8 kg`,`8 kg`),P(`80 kg`,`80 kg`),P(`5 kg`,`5 kg`)],0,
   P(`m＝F ÷ a＝20 ÷ 0.4＝50 kg。`,`m = 20 ÷ 0.4.`),
   P(`把 F＝ma 移項。`,`Rearrange F = ma.`))],
 '#sv-weight':[
  Q(P(`把地球上 12 kg 的行李帶到月球，下列何者正確？`,`A 12 kg bag is taken to the Moon. Which is true?`),
   [P(`質量不變、重量變小`,`Same mass, less weight`),P(`質量變小、重量不變`,`Less mass, same weight`),P(`質量變小、重量變小`,`Less mass, less weight`),P(`質量不變、重量不變`,`Same mass, same weight`)],0,
   P(`物質的量沒變；月球引力較小。`,`Same matter; weaker pull.`),
   P(`分清楚質量和引力。`,`Separate matter from pull.`))]
});
})();
