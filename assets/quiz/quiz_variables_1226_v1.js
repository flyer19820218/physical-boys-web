/* 實驗三大變因：第一課會考解析卡＋各單元最後一課加練（2026-12-26）。引擎：assets/biology/lesson_quiz_static_1026_v1.js
   每題第一個選項是正解（answer=0），畫面上由引擎固定洗牌。 */
(()=>{'use strict';
const LQ = window.LessonQuiz, P = LQ.P, Q = LQ.Q;
LQ.addStatic("density_1", {
  "#var-cap-chalk": [
    Q(P("哪一張紀錄表的設計，最符合「浸水時間與粉筆斷裂難易度的關係」這個實驗目的？", "Which record table best fits the aim: how soaking time affects how easily chalk breaks?"),
      [P("甲表", "Table P"), P("乙表", "Table Q"), P("丙表", "Table R"), P("丁表", "Table S")], 0,
      P("只有甲表的浸泡時間不同，顏色與長度都相同。", "Only Table P changes soaking time while colour and length stay the same."),
      P("浸泡時間要不同，其他條件都要相同。", "Soaking time must differ; everything else must match.")),
  ],
  "#var-cap-slide": [
    Q(P("下列有關小蘭這個實驗的敘述，何者正確？", "Which statement about Xiaolan’s experiment is correct?"),
      [P("比較編號 1、2 時，石塊重量保持不變", "In runs 1 and 2, the rock’s weight is kept the same"), P("比較編號 3、4 時，斜面長度保持不變", "In runs 3 and 4, the slope’s length is kept the same"), P("編號 2、4 可用來了解夾角 θ 的影響", "Runs 2 and 4 show the effect of the angle θ"), P("編號 1、3 可用來了解斜面長度的影響", "Runs 1 and 3 show the effect of the slope length")], 0,
      P("編號 1、2 的石塊都是 2 kgw，只有斜面長度不同。", "Runs 1 and 2 both use a 2 kgw rock; only the slope length differs."),
      P("逐欄比對兩列，看哪些數字相同、哪些不同。", "Compare the two rows column by column.")),
  ],
});
LQ.addStatic("concerntration_1", {
  "#var-cap-mop": [
    Q(P("哪兩組相互比較，最不可能達到小綺找出影響地板乾燥速率變因的目的？", "Which pair is least useful for finding what affects how fast the floor dries?"),
      [P("第二組和第三組", "Groups 2 and 3"), P("第一組和第二組", "Groups 1 and 2"), P("第一組和第三組", "Groups 1 and 3"), P("第二組和第四組", "Groups 2 and 4")], 0,
      P("第二、三組的水溫和食鹽同時不同，分不出是誰造成的。", "Groups 2 and 3 differ in both temperature and salt, so the cause cannot be told apart."),
      P("找出「一次改了兩個條件」的那一組。", "Find the pair that changes two things at once.")),
  ],
  "#var-cap-carrot": [
    Q(P("關於這個製造氧氣的實驗，下列敘述何者正確？", "Which statement about this oxygen experiment is correct?"),
      [P("探討胡蘿蔔的接觸面積與反應速率的關係", "It tests how carrot surface area affects reaction rate"), P("探討胡蘿蔔的濃度與生成氧氣多寡的關係", "It tests how carrot concentration affects the oxygen made"), P("改變步驟一的水量，表中的數值不受影響", "Changing the water in step 1 would not change the data"), P("胡蘿蔔接觸面積愈大，氧氣總量就愈多", "A larger carrot surface area gives more oxygen in total")], 0,
      P("只改變胡蘿蔔的切法（接觸面積），量 5 分鐘收集的氣體（反應快慢）。", "Only the cut (surface area) changes; the gas collected in 5 minutes shows the rate."),
      P("步驟四改變了什麼？步驟三量了什麼？", "What does step 4 change, and what does step 3 measure?")),
  ],
});
LQ.addStatic("density_3", {
  "#var-drill-density_3": [
    Q(P("【原創會考題型】想探討「鋁塊質量是否影響鋁的密度」，取大小不同的鋁塊測量。操縱變因是什麼？", "[Original] To test whether an aluminium block’s mass affects aluminium’s density, blocks of different sizes are measured. What is the independent variable?"),
      [P("鋁塊的質量", "the block’s mass"), P("鋁塊的材質", "the block’s metal"), P("鋁塊的密度", "the block’s density"), P("鋁塊的溫度", "the block’s heat")], 0,
      P("故意改變的是質量；量出的密度是應變變因。", "Mass is changed on purpose; the density found is the dependent variable."),
      P("操縱變因是「故意改變」的那一項。", "The independent variable is the one you change on purpose.")),
    Q(P("【原創會考題型】想知道「液體種類」是否影響蠟塊的浮沉，哪一種設計最恰當？", "[Original] Which design tests whether the kind of liquid affects if wax floats?"),
      [P("同一蠟塊分別放入水與酒精", "same block in water and in alcohol"), P("大小蠟塊分別放入水與酒精", "two blocks in water and in alcohol"), P("同一蠟塊兩次都放入清水中", "same block in water on both trials"), P("蠟塊放入水中、鐵塊放酒精", "wax in water and iron in alcohol")], 0,
      P("只改變液體種類，蠟塊保持同一個。", "Only the liquid changes; the wax block stays the same."),
      P("兩組之間只能有一項不同，才能比較。", "Two set-ups can be compared only if exactly one thing differs.")),
  ],
});
LQ.addStatic("waves_4", {
  "#var-drill-waves_4": [
    Q(P("【原創會考題型】想探討「弦的長短是否影響音調」，應該如何撥弦比較？", "[Original] How should you test whether string length affects pitch?"),
      [P("改變弦長，粗細與鬆緊相同", "change length; same thickness, tension"), P("改變弦長，同時換成較粗的弦", "change length and also use a thicker one"), P("弦長固定，改變撥弦的力道", "same length; change how hard you pluck"), P("弦長固定，改變弦的鬆緊度", "same length; change the string’s tension")], 0,
      P("只改弦長，才知道音調變化是弦長造成的。", "Only the length changes, so any pitch change is due to length."),
      P("兩組之間只能有一項不同，才能比較。", "Two set-ups can be compared only if exactly one thing differs.")),
    Q(P("【原創會考題型】相同的玻璃瓶裝不同水量，用相同力道吹瓶口比較音調。下列何者是控制變因？", "[Original] Identical bottles hold different amounts of water and are blown equally hard to compare pitch. Which is a controlled variable?"),
      [P("吹氣的力道", "how hard you blow"), P("瓶內的水量", "the water volume"), P("聽到的音調", "the pitch you hear"), P("空氣柱長度", "air column length")], 0,
      P("吹氣力道保持相同；水量不同是刻意的安排。", "Blowing strength is kept the same; the water amount is changed on purpose."),
      P("控制變因是「刻意保持相同」的項目。", "Controlled variables are the things deliberately kept the same.")),
  ],
});
LQ.addStatic("optics_basic_4", {
  "#var-drill-optics_basic_4": [
    Q(P("【原創會考題型】想探討「物距是否影響凸透鏡成像大小」，下列何者必須保持不變？", "[Original] To test how object distance affects image size for a convex lens, what must stay the same?"),
      [P("凸透鏡的焦距", "focal length used"), P("蠟燭的放置處", "candle’s position"), P("紙屏的放置處", "screen position"), P("紙屏上像大小", "image size seen")], 0,
      P("焦距是控制變因，需全程使用同一個透鏡。", "Focal length is controlled: use the same lens throughout."),
      P("控制變因是「刻意保持相同」的項目。", "Controlled variables are the things deliberately kept the same.")),
    Q(P("【原創會考題型】想知道「入射角改變時，折射角如何變化」，操縱變因是什麼？", "[Original] To see how the angle of refraction changes with the angle of incidence, what is the independent variable?"),
      [P("入射角的大小", "angle of incidence"), P("折射角的大小", "angle of refraction"), P("兩種介質種類", "the two materials"), P("光源色光種類", "colour of the light")], 0,
      P("主動改變入射角，再量折射角（應變變因）。", "You set the incidence angle and measure the refraction angle."),
      P("操縱變因是「故意改變」的那一項。", "The independent variable is the one you change on purpose.")),
  ],
});
LQ.addStatic("thermo_5", {
  "#var-drill-thermo_5": [
    Q(P("【原創會考題型】用相同熱源加熱相同時間，比較 100 g 與 200 g 水上升的溫度。應變變因是什麼？", "[Original] 100 g and 200 g of water get the same heater for the same time. What is the dependent variable?"),
      [P("水上升的溫度", "temperature rise"), P("燒杯中水質量", "mass of the water"), P("加熱持續時間", "the heating time"), P("熱源火力強弱", "heater strength")], 0,
      P("改變水的質量，量到的是溫度上升量。", "The mass is changed; the temperature rise is measured."),
      P("應變變因是「跟著改變、要量測」的結果。", "The dependent variable is the result you measure.")),
    Q(P("【原創會考題型】想比較水與食用油哪個升溫較快，下列哪一項「應該」不同？", "[Original] To compare how fast water and cooking oil warm up, which item should differ?"),
      [P("液體的種類", "kind of liquid"), P("液體的質量", "mass of liquid"), P("熱源的火力", "heater strength"), P("加熱的時間", "the heating time")], 0,
      P("液體種類是操縱變因，其餘三項要控制相同。", "The liquid is the independent variable; control the other three."),
      P("操縱變因是「故意改變」的那一項。", "The independent variable is the one you change on purpose.")),
  ],
});
LQ.addStatic("mechanics_5", {
  "#var-drill-mechanics_5": [
    Q(P("【原創會考題型】想探討「液體深度是否影響液體壓力」，哪一種比較方式正確？", "[Original] Which comparison tests whether depth affects liquid pressure?"),
      [P("同一液體中量不同深度", "one liquid, at two different depths"), P("不同液體中量相同深度", "two liquids, one and the same depth"), P("不同液體中量不同深度", "two liquids, two different depths"), P("同一液體中量相同深度", "one liquid, one and the same depth")], 0,
      P("液體種類固定，只改變深度。", "The liquid is fixed; only depth changes."),
      P("兩組之間只能有一項不同，才能比較。", "Two set-ups can be compared only if exactly one thing differs.")),
    Q(P("【原創會考題型】探討「沒入液體的體積是否影響浮力」時，下列何者是控制變因？", "[Original] When testing whether submerged volume affects buoyant force, which is controlled?"),
      [P("液體的種類", "which liquid"), P("沒入的體積", "volume under"), P("測得的浮力", "buoyant force"), P("彈簧秤示數", "scale reading")], 0,
      P("液體種類會改變浮力，所以要保持相同。", "The liquid affects buoyancy, so it must be kept the same."),
      P("控制變因是「刻意保持相同」的項目。", "Controlled variables are the things deliberately kept the same.")),
  ],
});
LQ.addStatic("kinematics_5", {
  "#var-drill-kinematics_5": [
    Q(P("【原創會考題型】一張紙揉成團、一張攤平，從同一高度放手，探討「形狀是否影響落下快慢」。何者應保持相同？", "[Original] One sheet is crumpled and one flat, dropped from the same height, to test whether shape affects falling. What should be the same?"),
      [P("紙張的質量", "paper’s mass"), P("紙張的形狀", "paper’s shape"), P("落下的時間", "time to fall"), P("落下的快慢", "falling speed")], 0,
      P("質量與高度要相同，只讓形狀不同。", "Keep mass and height the same; change only the shape."),
      P("控制變因是「刻意保持相同」的項目。", "Controlled variables are the things deliberately kept the same.")),
    Q(P("【原創會考題型】可忽略空氣阻力時，想知道「質量是否影響落下時間」，應如何設計？", "[Original] Ignoring air resistance, how do you test whether mass affects fall time?"),
      [P("質量不同的兩球同高落下", "different masses, same drop height"), P("質量與高度都不同的兩球", "different masses, different heights"), P("質量相同的兩球不同高落下", "same mass, two different heights"), P("質量相同的兩球同高落下", "same mass, one and the same height")], 0,
      P("只改變質量，高度保持相同。", "Only the mass changes; the height is the same."),
      P("兩組之間只能有一項不同，才能比較。", "Two set-ups can be compared only if exactly one thing differs.")),
  ],
});
LQ.addStatic("newton_5", {
  "#var-drill-newton_5": [
    Q(P("【原創會考題型】探討「力臂長短是否影響轉動扳手所需的力」，操縱變因是什麼？", "[Original] To test whether lever arm affects the force needed to turn a wrench, what is the independent variable?"),
      [P("力臂的長短", "lever arm length"), P("所需的力量", "the force needed"), P("螺帽的鬆緊", "nut tightness"), P("施力的方向", "force direction")], 0,
      P("刻意改變力臂，再量需要多大的力。", "The arm is changed on purpose and the force is measured."),
      P("操縱變因是「故意改變」的那一項。", "The independent variable is the one you change on purpose.")),
    Q(P("【原創會考題型】槓桿左側砝碼固定不動，改變右側掛的位置，找出各位置需掛多重才能水平。應變變因是什麼？", "[Original] The left load on a lever is fixed. The right hanging position is changed, and the weight needed to balance is found. What is the dependent variable?"),
      [P("右側需掛的重量", "right weight needed"), P("右側掛放的位置", "right-side position"), P("左側砝碼的重量", "left-side weight"), P("左側掛放的位置", "left-side position")], 0,
      P("重量隨位置改變而改變，是要量的結果。", "The weight depends on the position; it is what you measure."),
      P("應變變因是「跟著改變、要量測」的結果。", "The dependent variable is the result you measure.")),
  ],
});
LQ.addStatic("work_5", {
  "#var-drill-work_5": [
    Q(P("【改寫自 114 年會考 自然第 38 題】節能標章檢測某類電扇風速時，新增了扇葉離地高度、與牆面距離、扇葉軸線與地面平行等規定。目的最可能是什麼？", "[Adapted from 2025 CAP Science Q38] An energy-label test for fans added rules on blade height, distance to walls and keeping the axis level. What is the most likely purpose?"),
      [P("增加電扇位置的控制變因", "controlling fan’s placement"), P("設立可觀察的對照組", "setting up a control group"), P("增加不同變因的實驗組", "adding more test groups too"), P("訂立電扇位置的操縱變因", "varying the fan’s position")], 0,
      P("位置都固定下來，測出的差異才來自電扇本身。", "With position fixed, differences in results come from the fans themselves."),
      P("控制變因是「刻意保持相同」的項目。", "Controlled variables are the things deliberately kept the same.")),
    Q(P("【原創會考題型】探討「照光角度是否影響太陽能板發電量」，應變變因是什麼？", "[Original] To test whether the light angle affects a solar panel’s output, what is the dependent variable?"),
      [P("測得的發電量", "power produced"), P("照光的角度", "angle of light"), P("太陽能板面積", "size of the panel"), P("光源的亮度", "lamp brightness")], 0,
      P("發電量是改變角度後要量的結果。", "The output is what you measure after changing the angle."),
      P("應變變因是「跟著改變、要量測」的結果。", "The dependent variable is the result you measure.")),
  ],
});
LQ.addStatic("electronics_4", {
  "#var-drill-electronics_4": [
    Q(P("【原創會考題型】想探討「導線長度是否影響電阻」，應選用哪一組導線？", "[Original] Which set of wires tests whether length affects resistance?"),
      [P("材質與粗細相同、長度不同", "same material and width, new lengths"), P("材質與長度相同、粗細不同", "same material and length, new widths"), P("長度與粗細相同、材質不同", "same length and width, new materials"), P("材質、長度、粗細全都不同", "all of material, length, width differ")], 0,
      P("只有長度不同，才能看出長度的影響。", "Only the length differs, so its effect shows."),
      P("兩組之間只能有一項不同，才能比較。", "Two set-ups can be compared only if exactly one thing differs.")),
    Q(P("【原創會考題型】固定使用同一個電阻器，改變串聯電池數並讀取電流。控制變因是什麼？", "[Original] The same resistor is used while the number of cells is changed and current is read. What is controlled?"),
      [P("電阻器的電阻", "the resistance"), P("兩端的電壓值", "the voltage"), P("通過的電流值", "the current"), P("串聯的電池數", "the cell count")], 0,
      P("同一個電阻器，電阻保持不變。", "The same resistor keeps the resistance unchanged."),
      P("控制變因是「刻意保持相同」的項目。", "Controlled variables are the things deliberately kept the same.")),
  ],
});
LQ.addStatic("electromagnetic_induction_4", {
  "#var-drill-electromagnetic_induction_4": [
    Q(P("【原創會考題型】探討「磁棒插入快慢是否影響感應電流大小」，操縱變因是什麼？", "[Original] To test whether magnet speed affects induced current, what is the independent variable?"),
      [P("磁棒插入的快慢", "speed of the magnet"), P("感應電流的大小", "the induced current"), P("線圈纏繞的匝數", "the number of turns"), P("使用磁棒的強弱", "the magnet’s strength")], 0,
      P("主動改變插入快慢，再觀察電流。", "You change the speed and watch the current."),
      P("操縱變因是「故意改變」的那一項。", "The independent variable is the one you change on purpose.")),
    Q(P("【原創會考題型】想知道「線圈匝數是否影響感應電流大小」，哪一種做法正確？", "[Original] Which method tests whether the number of turns affects induced current?"),
      [P("換匝數，磁棒與插入速度相同", "new turns; same magnet, same speed"), P("換匝數，同時換成較強的磁棒", "new turns and also a stronger magnet"), P("匝數相同，改變磁棒插入速度", "same turns; change the magnet speed"), P("匝數相同，改用較強的磁棒做", "same turns; use a stronger magnet")], 0,
      P("只改匝數，其他條件固定。", "Only the number of turns changes."),
      P("兩組之間只能有一項不同，才能比較。", "Two set-ups can be compared only if exactly one thing differs.")),
  ],
});
LQ.addStatic("concerntration_4", {
  "#var-drill-concerntration_4": [
    Q(P("【原創會考題型】探討「雙氧水濃度是否影響產生氧氣的快慢」，操縱變因是什麼？", "[Original] To test whether hydrogen peroxide concentration affects how fast oxygen forms, what is the independent variable?"),
      [P("雙氧水的濃度", "peroxide strength"), P("氧氣產生快慢", "oxygen forming rate"), P("雙氧水的體積", "peroxide volume"), P("二氧化錳用量", "amount of MnO₂")], 0,
      P("改變的是濃度，量的是產氣快慢。", "Concentration is changed; the rate is measured."),
      P("操縱變因是「故意改變」的那一項。", "The independent variable is the one you change on purpose.")),
    Q(P("【原創會考題型】想證明「二氧化錳能加快雙氧水分解」，哪一種設計正確？", "[Original] Which design shows that manganese dioxide speeds up peroxide decomposition?"),
      [P("兩管濃度相同，只有一管加二氧化錳", "same strength; MnO₂ in one tube only"), P("兩管濃度不同，兩管都加二氧化錳", "different strengths; MnO₂ in both"), P("兩管濃度不同，只有一管加二氧化錳", "different strengths; MnO₂ in one only"), P("兩管濃度相同，兩管都不加任何東西", "same strength; nothing in either tube")], 0,
      P("沒加的那管是對照組，兩管只差有沒有二氧化錳。", "The tube without it is the control; only MnO₂ differs."),
      P("兩組之間只能有一項不同，才能比較。", "Two set-ups can be compared only if exactly one thing differs.")),
  ],
});
LQ.addStatic("atomics_4", {
  "#var-drill-atomics_4": [
    Q(P("【原創會考題型】比較鋰、鈉、鉀與水反應的劇烈程度，操縱變因是什麼？", "[Original] Comparing how violently Li, Na and K react with water, what is the independent variable?"),
      [P("金屬的種類", "which metal"), P("金屬的大小", "piece size"), P("水的溫度值", "water temp"), P("反應劇烈度", "vigour seen")], 0,
      P("改變金屬種類，觀察反應劇烈程度。", "The metal is changed and the vigour is observed."),
      P("操縱變因是「故意改變」的那一項。", "The independent variable is the one you change on purpose.")),
    Q(P("【原創會考題型】承上，比較鋰、鈉、鉀與水反應時，下列何者應控制相同？", "[Original] In the same Li, Na and K comparison, which should be kept the same?"),
      [P("金屬顆粒大小", "piece size"), P("金屬元素種類", "which metal"), P("反應劇烈程度", "how violent"), P("放出氣體快慢", "gas speed")], 0,
      P("顆粒大小會影響反應快慢，必須相同。", "Piece size affects the speed, so it must match."),
      P("控制變因是「刻意保持相同」的項目。", "Controlled variables are the things deliberately kept the same.")),
  ],
});
LQ.addStatic("chem_reaction_4", {
  "#var-drill-chem_reaction_4": [
    Q(P("【原創會考題型】鹽酸足量時，探討「大理石質量是否影響生成二氧化碳的質量」，應變變因是什麼？", "[Original] With excess acid, testing whether marble mass affects CO₂ mass, what is the dependent variable?"),
      [P("生成二氧化碳質量", "the mass of CO₂ made"), P("加入的大理石質量", "mass of marble added"), P("使用的鹽酸濃度值", "strength of the acid"), P("實驗時的室內溫度", "the room temperature")], 0,
      P("二氧化碳質量是要量的結果。", "The CO₂ mass is the measured result."),
      P("應變變因是「跟著改變、要量測」的結果。", "The dependent variable is the result you measure.")),
    Q(P("【原創會考題型】每次取 0.1 g 鎂帶，加入不同體積的同濃度鹽酸，測氫氣量。操縱變因是什麼？", "[Original] Each run uses 0.1 g Mg with different volumes of the same acid; H₂ is measured. What is the independent variable?"),
      [P("鹽酸的體積", "acid volume"), P("鎂帶的質量", "mass of Mg"), P("氫氣的體積", "H₂ volume"), P("鹽酸的濃度", "the strength")], 0,
      P("每次只改變鹽酸體積。", "Only the acid volume changes each time."),
      P("操縱變因是「故意改變」的那一項。", "The independent variable is the one you change on purpose.")),
  ],
});
LQ.addStatic("redox_3", {
  "#var-drill-redox_3": [
    Q(P("【原創會考題型】甲：鐵釘＋乾燥空氣。乙：鐵釘＋潮溼空氣。丙：鐵釘浸在煮沸過的水並油封。丁：銅釘＋潮溼空氣。要探討「水是否影響鐵生鏽」，應比較哪兩管？", "[Original] P: iron nail in dry air. Q: iron nail in moist air. R: iron nail in boiled water under oil. S: copper nail in moist air. Which two test whether water affects rusting?"),
      [P("甲管和乙管", "P and Q"), P("甲管和丙管", "P and R"), P("乙管和丙管", "Q and R"), P("乙管和丁管", "Q and S")], 0,
      P("甲、乙都是鐵釘且接觸空氣，只差有沒有水氣。", "P and Q are both iron in air; only moisture differs."),
      P("兩組之間只能有一項不同，才能比較。", "Two set-ups can be compared only if exactly one thing differs.")),
    Q(P("【原創會考題型】用鎂、鋅、銅分別與鹽酸反應比較活性，下列何者是控制變因？", "[Original] Mg, Zn and Cu are each put in acid to compare reactivity. Which is controlled?"),
      [P("鹽酸的濃度值", "acid strength"), P("使用金屬種類", "which metal"), P("冒氣泡的快慢", "bubbling rate"), P("反應劇烈程度", "how violent")], 0,
      P("鹽酸濃度相同，才比得出金屬的差別。", "Same acid strength, so only the metals differ."),
      P("控制變因是「刻意保持相同」的項目。", "Controlled variables are the things deliberately kept the same.")),
  ],
});
LQ.addStatic("electrolyte_4", {
  "#var-drill-electrolyte_4": [
    Q(P("【原創會考題型】用同一鹽酸滴定等體積、不同濃度的氫氧化鈉溶液。操縱變因是什麼？", "[Original] Equal volumes of NaOH of different strengths are titrated with the same HCl. What is the independent variable?"),
      [P("氫氧化鈉的濃度", "strength of NaOH"), P("氫氧化鈉的體積", "volume of NaOH"), P("所需鹽酸的體積", "volume of HCl used"), P("使用鹽酸的濃度", "strength of HCl")], 0,
      P("各組不同的是氫氧化鈉濃度。", "The NaOH strength is what differs between runs."),
      P("操縱變因是「故意改變」的那一項。", "The independent variable is the one you change on purpose.")),
    Q(P("【原創會考題型】比較鹽酸與醋酸的導電性強弱時，下列何者必須相同？", "[Original] To compare the conductivity of hydrochloric and acetic acid, what must be the same?"),
      [P("溶液的濃度", "strength used"), P("溶質的種類", "the acid type"), P("燈泡的亮度", "bulb’s glow"), P("電流的大小", "current size")], 0,
      P("濃度相同，導電性的差別才來自酸的種類。", "At equal concentration, differences come from the acid itself."),
      P("控制變因是「刻意保持相同」的項目。", "Controlled variables are the things deliberately kept the same.")),
  ],
});
LQ.addStatic("chem_reaction_balance_3", {
  "#var-drill-chem_reaction_balance_3": [
    Q(P("【原創會考題型】以大理石和鹽酸探討「溫度是否影響反應速率」，兩組應如何安排？", "[Original] Using marble and HCl, how should two set-ups test whether temperature affects rate?"),
      [P("溫度不同，濃度與顆粒大小相同", "new temp; same acid and chip size"), P("溫度不同，顆粒大小也隨著不同", "new temp and also a new chip size"), P("溫度相同，兩組鹽酸濃度不相同", "same temp; different acid strength"), P("溫度相同，兩組顆粒大小不相同", "same temp; different marble chip size")], 0,
      P("只讓溫度不同，才能看出溫度的影響。", "Only temperature differs, so its effect shows."),
      P("兩組之間只能有一項不同，才能比較。", "Two set-ups can be compared only if exactly one thing differs.")),
    Q(P("【原創會考題型】把裝有二氧化氮的密閉瓶分別放入冰水與熱水，比較顏色。應變變因是什麼？", "[Original] Sealed NO₂ bottles go into ice water and hot water and their colours are compared. What is the dependent variable?"),
      [P("氣體的顏色", "colour of gas"), P("水溫的高低", "water temp"), P("瓶子的大小", "bottle size"), P("裝入氣體量", "amount of gas")], 0,
      P("顏色隨溫度改變，是觀察的結果。", "The colour depends on temperature; it is observed."),
      P("應變變因是「跟著改變、要量測」的結果。", "The dependent variable is the result you measure.")),
  ],
});
LQ.addStatic("organics_4", {
  "#var-drill-organics_4": [
    Q(P("【改寫自 115 年會考 自然第 12 題】四份 30 g 椰子油分別與同體積、濃度 10、20、30、40% 的氫氧化鈉反應到黏稠為止，肥皂質量為 5.1、20.4、19.8、19.2 g。能否得知鹼的濃度與反應速率的關係？", "[Adapted from 2026 CAP Science Q12] Four 30 g samples of coconut oil react with equal volumes of 10, 20, 30, 40% NaOH until thick, giving 5.1, 20.4, 19.8, 19.2 g of soap. Can we tell how concentration affects rate?"),
      [P("不行，因為沒記錄反應時間", "No: the reaction times were not logged"), P("可以，濃度加倍速率變四倍", "Yes: doubling gives four times the rate"), P("可以，濃度愈大速率先增後減", "Yes: the rate rises and then falls off"), P("不行，因為各組鹼濃度不相同", "No: the alkali strengths were different")], 0,
      P("速率要看時間；實驗只量了肥皂質量。", "Rate needs time; only the soap mass was measured."),
      P("想知道反應快慢，必須量到什麼？", "What must be measured to know how fast it is?")),
    Q(P("【原創會考題型】比較肥皂與合成清潔劑在硬水中的起泡情形，下列何者應控制相同？", "[Original] Comparing how soap and detergent foam in hard water, what should be kept the same?"),
      [P("加入的硬水量", "water volume"), P("清潔用品種類", "the cleanser"), P("產生的泡沫量", "amount of foam"), P("沉澱物的多寡", "amount of scum")], 0,
      P("硬水量相同，泡沫差異才來自清潔用品。", "Same water, so foam differences come from the cleanser."),
      P("控制變因是「刻意保持相同」的項目。", "Controlled variables are the things deliberately kept the same.")),
  ],
});
LQ.addStatic("electrolysis_5", {
  "#var-drill-electrolysis_5": [
    Q(P("【改寫自 114 年會考 自然第 25 題】鋅銅電池只改變電極面積。電壓(V)、電流(mA)、電功率(mW)依序為：\n大銅大鋅 0.780、2.03、1.58\n小銅大鋅 0.800、0.78、0.62\n大銅小鋅 0.818、1.68、1.37\n下列說明何者合理？（銅為正極，鋅為負極）", "[Adapted from 2025 CAP Science Q25] A Zn–Cu cell changes only electrode area. Voltage (V), current (mA), power (mW):\nbig Cu, big Zn: 0.780, 2.03, 1.58\nsmall Cu, big Zn: 0.800, 0.78, 0.62\nbig Cu, small Zn: 0.818, 1.68, 1.37\nWhich is reasonable? (Cu is positive, Zn negative.)"),
      [P("面積對電功率的影響：正極大於負極", "Area affects power more at the + electrode"), P("面積對電功率的影響：負極大於正極", "Area affects power more at the − electrode"), P("只換負極時，電壓變化比例大於電流", "Changing only −: voltage shifts more than current"), P("只換正極時，電壓變化比例大於電流", "Changing only +: voltage shifts more than current")], 0,
      P("只縮小銅片，功率 1.58→0.62；只縮小鋅片，1.58→1.37。", "Shrinking only Cu: 1.58→0.62. Shrinking only Zn: 1.58→1.37."),
      P("一次只比較「只有一片電極不同」的兩列。", "Compare rows where only one electrode differs.")),
    Q(P("【原創會考題型】探討「通電時間是否影響鍍上的銅質量」，操縱變因是什麼？", "[Original] To test whether time affects the mass of copper plated, what is the independent variable?"),
      [P("通電的時間", "plating time"), P("鍍上銅質量", "copper gained"), P("電流的大小", "current size"), P("溶液的濃度", "bath strength")], 0,
      P("改變通電時間，再量銅的質量。", "Change the time, then measure the copper mass."),
      P("操縱變因是「故意改變」的那一項。", "The independent variable is the one you change on purpose.")),
  ],
});
})();
