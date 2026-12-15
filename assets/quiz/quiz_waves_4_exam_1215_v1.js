// 109 正考自然 10、111 補考自然 37。保留考點，重新設計題幹與選項。
(() => {
  const {P,Q,addStatic} = window.LessonQuiz;
  addStatic('waves_4_exam', {
    '#ex-loud': [Q(
      P('樂譜從強音 f 逐漸轉為弱音 p。若維持同一音調，錄下的聲波會出現哪種變化？','The score changes from forte (f) to piano (p). As the same note fades, what changes in the recording?'),
      [P('振幅逐漸減小','Amplitude decreases'),P('頻率逐漸降低','Frequency decreases'),
       P('週期逐漸縮短','Period decreases'),P('波速逐漸變慢','Wave speed decreases')],0,
      P('力度記號指示音量。聲音漸弱，波峰逐漸靠近中線。','Dynamics indicate volume. Crests approach the midline as the sound fades.'),
      P('重看「漸弱」，觀察波峰的高度和間隔。','Replay the fade. Compare crest heights and spacing.'))],
    '#ex-pitch': [Q(
      P('表中列出某同學剛好聽得見的最低音量。每次只測一耳，以下哪個聲音聽不見？','The table gives the quietest audible level for each test. Which tone is inaudible to the ear tested?'),
      [P('左耳，125 Hz、30 dB','Left, 125 Hz at 30 dB'),P('右耳，250 Hz、70 dB','Right, 250 Hz at 70 dB'),
       P('右耳，4000 Hz、70 dB','Right, 4000 Hz at 70 dB'),P('左耳，8000 Hz、60 dB','Left, 8,000 Hz at 60 dB')],2,
      P('右耳在 4000 Hz 的聽覺閾值為 80 dB，70 dB 低於閾值。','The right ear needs 80 dB at 4000 Hz. A 70 dB tone is below that threshold.'),
      P('依耳別與 Hz 找到對應的列，再比較 dB。','Match the ear and frequency before comparing levels in dB.'))]
  });
})();
