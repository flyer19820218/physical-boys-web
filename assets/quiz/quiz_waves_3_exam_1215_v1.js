// Display order accounts for the deterministic shuffle in lesson_quiz_static.
// Adaptations and original problems are identified on the corresponding cards.
(() => {
  const {P, Q, addStatic} = window.LessonQuiz;
  addStatic('waves_3_exam', {
    '#ex-call': [Q(
      P("無風時，小宇朝山壁喊話，又聽到自己的回聲。比較這兩個聲音，哪一項說法有誤？", "On a calm day, you shout at a cliff and hear your echo. Which statement about the two sounds is false?"),
      [P("兩者響度都與振幅有關", "Amplitude affects both volumes."),
       P("兩者都是超聲波的一種", "Both are forms of ultrasound."),
       P("兩者都需要介質傳播", "Both need a medium to travel."),
       P("兩者遇到牆壁都能反射", "Both can reflect off a wall.")], 1,
      P("喊聲和回聲都聽得見。靜止的山壁反射聲音，頻率仍在可聽範圍。", "Both sounds are audible. Reflection from a stationary cliff keeps the frequency in the audible range."),
      P("題目要找有誤的敘述。回想你是否真的聽到了兩個聲音。", "Look for the false claim. Could you hear both sounds?"))],
    '#ex-music': [Q(
      P("樂譜上的 f 和 p 指示演奏者改變音量。若同一個音由強轉弱，聲波的哪個量最直接反映這項變化？", "The musical markings f and p indicate loudness. When a note gets softer, which property most directly reflects that change?"),
      [P("振幅", "Amplitude"),
       P("波速", "Wave speed"),
       P("頻率", "Frequency"),
       P("波長", "Wavelength")], 0,
      P("同一個音漸弱，波形的振幅逐漸減小。", "The amplitude decreases as the note gets softer."),
      P("看上方動畫，分別比較波峰的高度和間距。", "Compare crest height and spacing in the animation above."))],
    '#ex-listener': [Q(
      P("甲、乙和山壁在同一直線上，乙在甲與山壁之間。甲乙相距 68 m，乙距山壁 102 m。甲拍手一次，乙聽到拍手聲與回聲相隔多久？聲速為 340 m/s。", "Bo stands between An and a cliff on a straight line. Bo is 68 m from An and 102 m from the cliff. An claps once. What is the delay between the two sounds Bo hears? Sound speed is 340 m/s."),
      [P("0.2 秒", "0.2 s"),
       P("0.6 秒", "0.6 s"),
       P("0.8 秒", "0.8 s"),
       P("1.0 秒", "1.0 s")], 1,
      P("回聲多走了乙到山壁的往返路程，共 204 m，費時 0.6 秒。", "The echo travels an extra 204 m from Bo to the cliff and back, taking 0.6 s."),
      P("從乙第一次聽見聲音那一刻開始，聲音還要多走哪兩段？", "From the moment Bo hears the direct sound, which two legs are left?"))],
    '#ex-valley': [Q(
      P("人在兩面平行山壁之間拍手，1.5 秒後聽見近山回聲，再過 1.0 秒聽見遠山回聲。若聲速為 340 m/s，兩山壁相距多遠？", "You clap between parallel cliffs. The near echo arrives after 1.5 s. The far echo arrives another 1.0 s later. At 340 m/s, how far apart are the cliffs?"),
      [P("680 m", "680 m"),
       P("850 m", "850 m"),
       P("1360 m", "1360 m"),
       P("425 m", "425 m")], 0,
      P("兩次往返時間分別是 1.5 秒與 2.5 秒，單程距離相加為 680 m。", "The round trips take 1.5 s and 2.5 s. The two one-way distances add up to 680 m."),
      P("畫一條時間軸，標出拍手、第一次回聲、第二次回聲。", "Mark the clap and both echoes on one timeline."))],
    '#ex-boat': [Q(
      P("無風時，一艘船以 20 m/s 等速垂直駛向山壁。船鳴笛一次，4.0 秒後在船上同一位置收到回聲。空氣中聲速為 340 m/s。收到回聲時，船距山壁多遠？", "A boat travels straight toward a cliff at 20 m/s, perpendicular to its face. A horn sounds once. An observer at the horn hears the echo 4.0 s later. In still air sound travels at 340 m/s. How far is the boat from the cliff when the echo arrives?"),
      [P("680 m", "680 m"),
       P("640 m", "640 m"),
       P("600 m", "600 m"),
       P("720 m", "720 m")], 1,
      P("聲音走了 1360 m，去程比回程多 80 m。扣掉多出的 80 m，剩下兩段回程，共 1280 m。", "Sound travels 1360 m. The outward leg is 80 m longer. Remove that extra 80 m and the remaining 1280 m equals two return legs."),
      P("先圈出題目問的是哪一刻。船在等回聲的這段時間，向山壁前進了多少？", "Which instant does the question ask about? How far does the boat travel while waiting?"))],
    '#ex-fish': [Q(
      P("一艘停止不動的漁船向魚群發射聲納脈衝，0.6 秒後接到回波。若魚群位置不變，水中聲速為 1500 m/s，船到魚群的距離約多少？", "A stationary fishing boat sends a sonar pulse toward a school of fish. The echo returns after 0.6 s. The fish stay in place. At 1500 m/s in water, how far away are they?"),
      [P("1800 m", "1800 m"),
       P("150 m", "150 m"),
       P("450 m", "450 m"),
       P("900 m", "900 m")], 2,
      P("聲納脈衝在水中往返 900 m，單程是 450 m。", "The pulse travels 900 m through water on its round trip, so the one-way distance is 450 m."),
      P("先找出脈衝通過的介質，再數一數它走了幾趟。", "Identify the medium and count the legs of the trip."))],
    '#ex-scan': [Q(
      P("產檢時，醫師用超聲波觀察胎兒。只考慮探頭發出的超聲波，孕婦的聽覺感受應如何解釋？", "An ultrasound scan is used to observe a fetus. Considering only the ultrasound emitted by the probe, what would the patient hear and why?"),
      [P("頻率過高，耳朵聽不到", "Its frequency is too high to hear it."),
       P("頻率很高，聽到尖銳聲", "A high frequency gives a shrill tone."),
       P("波速過快，耳朵聽不到", "The wave speed is too high to hear."),
       P("頻率很低，聽到低沉聲", "A low frequency produces a low hum.")], 0,
      P("超聲波頻率高於人耳通常能聽見的上限，約 20,000 Hz。", "Ultrasound exceeds the usual upper hearing limit of about 20,000 Hz."),
      P("回到聽覺範圍那一步，看看橫軸的單位。", "Check the units on the hearing-range axis."))]
  });
})();
