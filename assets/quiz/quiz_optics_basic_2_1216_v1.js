// 面鏡與折射：歷屆會考原題（未改寫）。題幹與選項取自 cap_exam_bank 原卷。
// 答案由推導得出，待與官方解答核對（cap_exam_bank/README 解答待補）。
(() => {
  const {P, Q, addStatic} = window.LessonQuiz;
  addStatic('optics_basic_2_exam', {
    // 111 年第 14 題，原卷 A 正解
    '#ex-111-q14': [Q(
      P("下列選項中的四個活動，光線經過「」中的裝置後，哪一個不會改變光的傳播方向？", "In the four activities below, light passes through the device in quotation marks. Which one does NOT change the direction in which the light travels?"),
      [P("利用「三稜鏡」將陽光分散成七種不同顏色的光", "Using a \"prism\" to split sunlight into seven colors of light"),
       P("利用「放大鏡」觀察校園中的花朵", "Using a \"magnifying glass\" to look at flowers on campus"),
       P("利用「針孔」成像觀察日食", "Using a \"pinhole\" to form an image of the solar eclipse"),
       P("利用「汽車後照鏡」觀察後方的車輛位置", "Using a car's \"rear-view mirror\" to see vehicles behind")], 2,
      P("針孔成像靠光沿直線前進，光穿過小孔後方向不變。", "A pinhole image relies on light travelling in straight lines; light keeps its direction through the hole."),
      P("先分辨哪些裝置靠折射或反射「轉彎」，哪一個只是讓光直直通過。", "Sort the devices that bend light by refraction or reflection from the one that lets light pass straight through."))]
  });
})();
