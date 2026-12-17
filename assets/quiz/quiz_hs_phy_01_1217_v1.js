// Original bilingual questions. The shared quiz module shuffles each set of four.
(() => {
  const {P,Q,addStatic}=window.LessonQuiz;
  function item(stem,options,answer,why,hint){
    const pair=s=>P(...(s.includes('|')?s.split('|'):[s,s]));
    return Q(pair(stem),options.map(pair),answer,pair(why),pair(hint));
  }
  addStatic('hs_phy_01',{
    '#tab1':[
      item('0.003040 m 有幾位有效數字？|How many significant figures are in 0.003040 m?',
        ['2','3','4','5'],2,'從 3 開始，3、0、4、0 都有效。|Starting at 3, count 3, 0, 4 and 0.','分辨定位用的零與測量末位的零。|Separate leading zeros from trailing zeros.'),
      item('12.00 mm 加上 0.3 mm，結果應寫成多少？|How should you report 12.00 mm plus 0.3 mm?',
        ['12.0 mm','12.3 mm','12.30 mm','12.300 mm'],1,'0.3 mm 只記到十分位，和也取到十分位。|The least precise decimal place is tenths.','加法要看兩個數各自記到哪一位。|Compare the last decimal place of each term.'),
      item('長 3.20 cm、寬 2.1 cm，面積要保留幾位有效數字？|A rectangle measures 3.20 cm by 2.1 cm. How many significant figures should its area have?',
        ['2','1','3','4'],0,'乘積 6.72 cm² 取兩位，寫成 6.7 cm²。|Round 6.72 cm² to two figures, giving 6.7 cm².','哪個因數的有效位數較少？|Which factor has fewer significant figures?')
    ],
    '#tab2':[
      item('主尺一格 1 mm，游標 50 格跨主尺 49 格。解析度是多少？|Fifty vernier divisions span 49 main divisions of 1 mm each. What is the resolution?',
        ['0.01 mm','0.02 mm','0.05 mm','0.10 mm'],1,'每格差 1 − 49 ÷ 50 ＝ 0.02 mm。|The difference is 1 − 49 ÷ 50 = 0.02 mm.','先算游標一格的長度。|Find the length of one vernier division.'),
      item('游標零線剛越過 16 mm，第 13 格對齊。解析度為 0.05 mm，讀值是多少？|Vernier zero lies between 16 and 17 mm. Mark 13 aligns. What is the reading at 0.05 mm resolution?',
        ['16.13 mm','16.35 mm','16.60 mm','16.65 mm'],3,'16 ＋ 13 × 0.05 ＝ 16.65 mm。|16 + 13 × 0.05 = 16.65 mm.','將對齊的格數乘以解析度。|Multiply the matching index by the resolution.'),
      item('儀表四捨五入到 0.10 V。若捨入誤差均勻分布，標準不確定度約為多少？|A display rounds to the nearest 0.10 V. What is the standard uncertainty for uniform rounding error?',
        ['0.014 V','0.058 V','0.050 V','0.029 V'],3,'半寬 0.05 V 除以 √3，約為 0.029 V。|Divide the half-width 0.05 V by √3.','先找捨入區間的半寬。|Find half the width of the rounding interval.')
    ],
    '#tab3':[
      item('九次獨立測量的樣本標準差是 0.12 mm，平均值的 A 類標準不確定度為何？|Nine independent readings have a sample standard deviation of 0.12 mm. Find the Type A standard uncertainty of the mean.',
        ['0.01 mm','0.03 mm','0.04 mm','0.12 mm'],2,'0.12 ÷ √9 ＝ 0.04 mm。|0.12 ÷ √9 = 0.04 mm.','分母是次數的平方根。|Use the square root of the sample size.'),
      item('若散布不變，要把平均值的標準不確定度降為原來的三分之一，原本 4 次要增加到幾次？|With the same scatter, how many readings in total reduce uncertainty of the mean to one third of its four-reading value?',
        ['12','16','24','36'],3,'測量總次數要變成 3² 倍，即 4 × 9 ＝ 36。|Multiply the sample size by 3² to get 36.','平均值的不確定度與 √n 成反比。|The uncertainty scales as 1 over √n.'),
      item('卡尺閉合時顯示 −0.10 mm，測量平均為 15.25 mm。修正後的平均值是多少？|Closed jaws read −0.10 mm. The mean reading is 15.25 mm. What is the corrected mean?',
        ['15.15 mm','15.25 mm','15.35 mm','15.45 mm'],2,'15.25 − (−0.10) ＝ 15.35 mm。|15.25 − (−0.10) = 15.35 mm.','從平均讀值扣除帶正負號的偏差。|Subtract the signed offset from the mean.')
    ],
    '#tab4':[
      item('兩個互相獨立的標準不確定度分量為 0.03 和 0.04 mm，合成後是多少？|Independent standard uncertainty components are 0.03 and 0.04 mm. What is their combined value?',
        ['0.01 mm','0.035 mm','0.05 mm','0.07 mm'],2,'√(0.03² ＋ 0.04²) ＝ 0.05 mm。|√(0.03² + 0.04²) = 0.05 mm.','先把兩個分量各自平方。|Square each component before adding.'),
      item('直徑的相對標準不確定度為 0.20%。用同一個直徑計算球體積，體積的相對標準不確定度約為多少？|The relative standard uncertainty in diameter is 0.20%. Estimate that of the sphere volume.',
        ['0.20%','0.35%','0.40%','0.60%'],3,'體積正比於直徑的三次方，取 3 × 0.20%。|Volume scales as the cube of diameter. Use 3 × 0.20%.','公式中的三個 d 都來自同一筆資料。|All three factors of d share one estimate.'),
      item('圓面積 A ＝ πr²。若半徑的相對標準不確定度是 0.5%，面積的約為多少？|For A = πr², the radius has a relative standard uncertainty of 0.5%. Estimate that of the area.',
        ['1.00%','0.50%','0.25%','1.50%'],0,'(1＋ε)² ≈ 1＋2ε，所以約為 1%。|(1 + ε)² ≈ 1 + 2ε, giving about 1%.','展開半徑平方，保留一次項。|Expand the square and keep the linear term.')
    ],
    '#tab5':[
      item('g 是重力加速度，t 是時間。哪一項具有長度因次？|With acceleration g and time t, which expression has dimensions of length?',
        ['gt','g²t','gt²','g²t²'],2,'加速度乘以時間平方，時間因次恰好消去。|Multiplying acceleration by time squared cancels both powers of time.','把 g 寫成 L 除以 T²。|Replace g by L divided by T².'),
      item('若 h ＝ Cgt²，單靠因次能判定 C 是多少嗎？|If h = Cgt², what can dimensions alone tell us about C?',
        ['一定等於1|C must equal 1','一定等於½|C must equal ½','一定等於2|C must equal 2','為無因次量|C has no units'],3,'h 與 gt² 都是長度，兩者的比是無因次量。|Both h and gt² are lengths. Their ratio is dimensionless.','比較 h 和 gt² 的因次。|Compare the dimensions of h and gt².'),
      item('同一地點從靜止自由落下，忽略空氣阻力。經過 2.0 s 的落下距離是經過 1.0 s 的幾倍？|For a drop from rest at constant g without drag, how many times as far has the ball fallen at 2.0 s as at 1.0 s?',
        ['2','3','4','8'],2,'落下距離正比於時間平方，2² ＝ 4。|Distance scales as time squared, so the ratio is 2² = 4.','兩次都從放手瞬間開始計時。|Both times start at release.')
    ]
  });
})();
