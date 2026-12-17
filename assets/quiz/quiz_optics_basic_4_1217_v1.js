// 光學四（光與顏色）會考題。真題（110 第 9 題、114 第 14 題、106 第 21 題）題幹與選項取自 cap_exam_bank 原卷，未改寫；
// 標「原創會考題型」的三題（色散、色光混合、虹與霓）為本課自編，不是歷屆真題。
// 真題答案由推導得出，待與官方解答核對（cap_exam_bank/README 解答待補）。
// 顯示順序已配合 lesson_quiz_static 的決定性洗牌：下面陣列是「洗牌前」的順序，畫面上選項順序＝A～D（真題＝原卷順序）。
(() => {
  const {P, Q, addStatic} = window.LessonQuiz;
  addStatic('optics_basic_4_exam', {
    // 原創會考題型｜色散（原創）
    '#ex-orig-prism': [Q(
      P("白光通過三稜鏡後，在光屏上形成一條彩色光帶。下列敘述何者正確？", "White light passes through a prism and forms a colored band on a screen. Which statement is correct?"),
      [P("紅光在玻璃中速率較慢，偏折較多", "Red is slower in glass and bends more"),
       P("各色光在玻璃中速率相同，方向不同", "Speeds are equal but exit directions differ"),
       P("三稜鏡替白光染上各種色彩", "The prism dyes white light with many colors"),
       P("紫光在玻璃中速率較慢，偏折較多", "Violet is slower in glass and bends more")], 3,
      P("各色光在玻璃中速率不同，紫光最慢、偏折最多；紅光最快、偏折最少。", "Colors travel at different speeds in glass: violet is slowest and bends most; red is fastest and bends least."),
      P("偏折程度和速率有關。", "Bending depends on speed."))],
    // 原創會考題型｜色光混合（原創）
    '#ex-orig-rgb': [Q(
      P("手機螢幕上，只有紅色與綠色的子像素亮到最強，藍色子像素不亮。眼睛看到的是哪一種顏色？", "On a phone screen only the red and green subpixels are fully lit and the blue one is off. What color does the eye see?"),
      [P("洋紅色", "Magenta"),
       P("白色", "White"),
       P("黃色", "Yellow"),
       P("青色", "Cyan")], 2,
      P("紅光加綠光，進入眼睛後混成黃色。", "Red light plus green light mix into yellow in the eye."),
      P("這是色光的加法混色。", "This is additive mixing of lights."))],
    // 110 年會考｜自然第 9 題（原卷）
    '#ex-110-q9': [Q(
      P("以白光照射一張單色圖卡，圖卡反射紅光，吸收其他顏色的光。若改以藍光照射此圖卡，則關於此時圖卡上的色光吸收或反射情形，下列何者最有可能發生？", "A single-color card is lit by white light: it reflects red light and absorbs other colors. If it is lit by blue light instead, which of the following is most likely to happen to the light on the card?"),
      [P("反射藍光", "It reflects blue light"),
       P("吸收紅光", "It absorbs red light"),
       P("反射綠光", "It reflects green light"),
       P("吸收藍光", "It absorbs blue light")], 3,
      P("圖卡只反射紅光，其他色光都被吸收；藍光照上去就被吸收，圖卡看起來接近黑色。", "The card reflects only red and absorbs every other color, so blue light is absorbed and the card looks nearly black."),
      P("藍光裡有沒有紅光可以反射？", "Is there any red in blue light to reflect?"))],
    // 114 年會考｜自然第 14 題（原卷）
    '#ex-114-q14': [Q(
      P("有三顆小球，在紅光照射下，觀察到小球分別呈現紅色、紅色、黑色，關於這三顆小球在白光照射下所呈現顏色的推論，下列何者最合理？", "Three balls look red, red and black under red light. Which inference about the colors of the three balls under white light is most reasonable?"),
      [P("最多有兩顆白球", "At most two are white balls"),
       P("至少有一顆黑球", "At least one is a black ball"),
       P("最多有兩顆綠球", "At most two are green balls"),
       P("至少有一顆紅球", "At least one is a red ball")], 0,
      P("紅光下呈紅色的球可能是紅或白；呈黑色的球一定不是紅或白。所以白球最多兩顆。", "A ball that looks red under red light may be red or white; a ball that looks black cannot be red or white. So at most two are white."),
      P("紅光下看起來紅，球可能是什麼顏色？看起來黑呢？", "What colors can a ball be if it looks red under red light? And if it looks black?"))],
    // 106 年會考｜自然第 21 題（原卷）
    '#ex-106-q21': [Q(
      P("如圖(十三)所示，在白光的照射下，阿舍所看見圖卡中藍色、紅色、綠色、白色部分的面積分別為 8 cm²、4 cm²、2 cm²、2 cm²。用下列哪一種顏色的光照射圖卡，阿舍最可能看見黑色部分的面積為 10 cm²？", "In the figure, under white light Ashe sees blue, red, green and white parts with areas 8 cm², 4 cm², 2 cm² and 2 cm². Under which color of light will Ashe most likely see a black part of 10 cm²?"),
      [P("紅光", "A red light"),
       P("白光", "White light"),
       P("綠光", "A green light"),
       P("藍光", "A blue light")], 0,
      P("紅光下，藍色與綠色部分沒有紅光可反射變黑：8 ＋ 2 ＝ 10 cm²。", "Under red light the blue and green parts have no red to reflect and turn black: 8 + 2 = 10 cm²."),
      P("哪些顏色的部分，在這種光下反射不到光？", "Which parts reflect nothing under this light?"))],
    // 原創會考題型｜虹與霓（原創）
    '#ex-orig-rainbow': [Q(
      P("雨後天空出現兩道彩虹，內側的較亮，外側的較暗。關於這兩道彩虹的光在雨滴內的反射次數，下列何者正確？", "After rain two rainbows appear: the inner one is brighter and the outer one fainter. How many internal reflections do their light rays make in a raindrop?"),
      [P("內側反射兩次，外側反射一次", "Inner: two reflections; outer: one reflection"),
       P("內側反射一次，外側反射兩次", "Inner: one reflection; outer: two reflections"),
       P("兩道都只反射一次，色序相同", "Both bows: one reflection each, same order"),
       P("兩道都反射兩次，色序相同", "Both bows: two reflections each, same order")], 1,
      P("內側的虹在雨滴內反射一次，外側的霓反射兩次，所以比較暗。", "The inner (primary) bow reflects once inside the drop; the outer (secondary) bow reflects twice, so it is fainter."),
      P("多反射一次，光會變強還是變弱？", "Does an extra reflection make light stronger or weaker?"))]
  });
})();
