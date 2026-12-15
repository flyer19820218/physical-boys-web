// 光的直進與反射：歷屆會考原題（未改寫）。題幹與選項取自 cap_exam_bank 原卷。
// 答案由推導得出，待與官方解答核對（cap_exam_bank/README 解答待補）。
// 顯示順序已配合 lesson_quiz_static 的決定性洗牌：下面陣列是「洗牌前」的順序，畫面上選項順序＝原卷 A～D。
// 洗牌對照（key = 'optics_basic_1_exam:<selector>:0'）：
//   #ex-111-q14 [2,1,3,0]  #ex-104-q39 [2,0,1,3]  #ex-108-q47 [2,0,3,1]
//   #ex-112-q9  [0,2,3,1]  #ex-115-q5  [3,0,1,2]  #ex-103-q3  [3,2,1,0]
(() => {
  const {P, Q, addStatic} = window.LessonQuiz;
  addStatic('optics_basic_1_exam', {
    // 111 年第 14 題，原卷 A 正解
    '#ex-111-q14': [Q(
      P("下列選項中的四個活動，光線經過「」中的裝置後，哪一個不會改變光的傳播方向？", "In the four activities below, light passes through the device in quotation marks. Which one does NOT change the direction in which the light travels?"),
      [P("利用「三稜鏡」將陽光分散成七種不同顏色的光", "Using a \"prism\" to split sunlight into seven colors of light"),
       P("利用「放大鏡」觀察校園中的花朵", "Using a \"magnifying glass\" to look at flowers on campus"),
       P("利用「針孔」成像觀察日食", "Using a \"pinhole\" to form an image of the solar eclipse"),
       P("利用「汽車後照鏡」觀察後方的車輛位置", "Using a car's \"rear-view mirror\" to see vehicles behind")], 2,
      P("針孔成像靠光沿直線前進，光穿過小孔後方向不變。", "A pinhole image relies on light travelling in straight lines; light keeps its direction through the hole."),
      P("先分辨哪些裝置靠折射或反射「轉彎」，哪一個只是讓光直直通過。", "Sort the devices that bend light by refraction or reflection from the one that lets light pass straight through."))],
    // 104 年第 39 題，原卷 C 正解
    '#ex-104-q39': [Q(
      P("桌面上由左至右擺放著紅色、白色、綠色三張相鄰的圖卡，左端放置一平面鏡與桌面垂直，圖卡間相鄰位置與平面鏡上 P 點的角度關係，如圖(二十二)所示。今將藍色光線以入射角 X 度入射在平面鏡 P 點，看見光線反射後落在圖卡上形成藍色光點，依上述條件推論，下列何者最可能為 X 的數值？",
        "Red, white and green cards lie side by side on a table from left to right, with a plane mirror at the left end standing perpendicular to the table. The angles between the cards and point P on the mirror are shown in the figure. A blue ray hits the mirror at P with angle of incidence X degrees, and after reflection you see a blue spot on a card. Which value of X is most likely?"),
      [P("40", "40"),
       P("50", "50"),
       P("35", "35"),
       P("75", "75")], 1,
      P("藍光只在白卡上看得見，所以反射光與鏡面夾角在 30° 到 45° 之間，入射角在 45° 到 60° 之間。", "Blue light is visible only on the white card, so the reflected ray makes 30° to 45° with the mirror, which puts the angle of incidence between 45° and 60°."),
      P("藍光照在哪一種顏色的卡上才看得見？再想入射角是對法線量的。", "On which card color can you see blue light? Remember that the angle of incidence is measured from the normal."))],
    // 108 年第 47 題，原卷 A 正解
    '#ex-108-q47': [Q(
      P("圖(二十五)中的入射光線經反射器反射後照射於接收器上，則此時法線應為圖上的哪一條虛線？", "In the figure, the incident ray is reflected by the reflector onto the receiver. Which dashed line is the normal at this moment?"),
      [P("L₂", "L₂"),
       P("L₄", "L₄"),
       P("L₁", "L₁"),
       P("L₃", "L₃")], 2,
      P("法線垂直於反射面，並平分入射光線與反射光線的夾角。", "The normal is perpendicular to the reflecting surface and bisects the angle between the incident and reflected rays."),
      P("法線要同時滿足兩件事：垂直反射面，且落在入射光線與反射光線的正中間。", "The normal must do two things: stand perpendicular to the surface and lie midway between the incident and reflected rays."))],
    // 112 年第 9 題，原卷 C 正解
    '#ex-112-q9': [Q(
      P("舞臺劇演出時，通常會讓周遭的環境昏暗，再用聚光燈來照射演員，讓觀眾能看見演員的表演。有關觀眾能看見演員表演的敘述，下列何者最合理？", "In a stage play the surroundings are usually dimmed and a spotlight shines on the actors so the audience can see the performance. Which statement about why the audience can see the actors is most reasonable?"),
      [P("聚光燈發出的光線照射在演員上，演員吸收這些光線，因此觀眾能看見演員", "Light from the spotlight hits the actors, and the actors absorb this light, so the audience can see them"),
       P("觀眾眼睛發出的光線照射在演員上，演員折射這些光線，因此觀眾能看見演員", "Light from the audience's eyes hits the actors, and the actors refract this light, so the audience can see them"),
       P("聚光燈發出的光線照射在演員上，演員折射這些光線，因此觀眾能看見演員", "Light from the spotlight hits the actors, and the actors refract this light, so the audience can see them"),
       P("聚光燈發出的光線照射在演員上，演員反射這些光線，因此觀眾能看見演員", "Light from the spotlight hits the actors, and the actors reflect this light, so the audience can see them")], 3,
      P("演員不發光，靠反射聚光燈的光進入觀眾眼睛，才被看見。", "Actors do not emit light; we see them because they reflect spotlight light into our eyes."),
      P("想想看，物體本身不發光時，光要怎樣才會進到你的眼睛？", "If an object gives off no light, how does light from it reach your eyes?"))],
    // 115 年第 5 題，原卷 C 正解
    '#ex-115-q5': [Q(
      P("如圖(二)，在水平地面上畫上正方形的方格，平面鏡與牆壁互相垂直，且均豎立於地面上。若持雷射筆在方格上S點或T點，令雷射光沿著水平面分別照射平面鏡上的P、Q、R三點，則以下列何種方式照射，其反射的雷射光不會照射到牆壁上？",
        "In the figure, square grid lines are drawn on a level floor, and a plane mirror and a wall stand upright on the floor, perpendicular to each other. A laser pointer is held at point S or T on the grid and aimed horizontally at point P, Q or R on the mirror. Which way of aiming gives a reflected laser beam that does NOT hit the wall?"),
      [P("S → P", "S → P"),
       P("T → R", "T → R"),
       P("T → P", "T → P"),
       P("S → Q", "S → Q")], 1,
      P("用鏡後的像延長出反射光，T → R 的反射光到牆壁那一排時已超出牆壁的範圍。", "Extending the reflected ray from the image behind the mirror shows that for T → R it reaches the wall's row beyond the wall's end."),
      P("用鏡後的像，把反射光延長到牆壁那一排", "Use the image behind the mirror and extend the reflected ray to the row of the wall."))],
    // 103 年第 3 題，原卷 C 正解
    '#ex-103-q3': [Q(
      P("如圖(一)所示，在一面鉛直立著的平面鏡左方水平放置一個九格的棋盤，平面鏡右方表示鏡中所成的像，將一顆棋子「馬」由圖中甲處移至乙處，則平面鏡中所顯示的棋子「馬」，其移動的路徑為下列何者？",
        "In the figure, a nine-square board lies flat to the left of an upright plane mirror, and the area to the right of the mirror shows the images. A chess piece \"馬\" is moved from position 甲 to position 乙. Which path does the piece \"馬\" shown in the mirror follow?"),
      [P("R → Q", "R → Q"),
       P("S → P", "S → P"),
       P("Q → R", "Q → R"),
       P("P → S", "P → S")], 1,
      P("像與物對稱於鏡面：甲的像在 S，乙的像在 P。", "The image is symmetric to the object about the mirror: the image of 甲 is at S and the image of 乙 is at P."),
      P("先分別找出甲、乙各離鏡面幾格、在哪一列，再找它們的像。", "First find how many squares 甲 and 乙 are from the mirror and which row each is in, then locate their images."))]
  });
})();
