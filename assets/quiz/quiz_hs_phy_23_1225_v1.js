/* 物11 直流電路與電功率｜隨堂選擇題 */
(()=>{'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  const q=(zh,en,oz,oe,hz,he,sz,se)=>Q(P(zh,en),oz.map((z,i)=>P(z,oe[i])),0,P(sz,se),P(hz,he));
  const s=a=>[a,a];
  addStatic('hs_phy_23',{
    '#sub-drift':[
      q('電子漂移很慢，為什麼一按開關，燈幾乎立刻亮？','Electrons drift slowly. Why does the lamp light almost at once?',
        ['電場很快傳遍導線，各處電子一起動','開關旁的電子很快就衝到了燈泡裡面','電子在導線中其實是以光速向前漂移','燈泡裡本來存有電荷，開關一按放出'],
        ['The field spreads fast, so electrons everywhere start together','Electrons beside the switch rush quickly all the way to the lamp','Electrons actually drift along the wire at the speed of light','The lamp stores charge inside and releases it when switched on'],
        '燈絲裡本來就有自由電子。','The filament already contains free electrons.',
        '接通後電場幾乎瞬間建立，燈絲裡的電子當場開始漂移。','The field is set up almost instantly, so the filament electrons start drifting on the spot.')
    ],
    '#sub-ohm':[
      q('某元件在 1.0 V 時電流 0.20 A，2.0 V 時 0.30 A。下列何者正確？','A device carries 0.20 A at 1.0 V and 0.30 A at 2.0 V. Which is correct?',
        ['電阻由 5.0 Ω 增加到 6.7 Ω','電阻維持固定，都是 5.0 Ω','電阻由 5.0 Ω 減少到 3.3 Ω','電阻維持固定，都是 6.7 Ω'],
        ['Resistance rises from 5.0 Ω to 6.7 Ω','Resistance stays fixed at 5.0 Ω','Resistance falls from 5.0 Ω to 3.3 Ω','Resistance stays fixed at 6.7 Ω'],
        '兩個狀態分別算 R ＝ V/I。','Work out R = V/I for each state.',
        '1.0/0.20 ＝ 5.0 Ω，2.0/0.30 ≈ 6.7 Ω，電阻改變，不遵守歐姆定律。','1.0/0.20 = 5.0 Ω and 2.0/0.30 ≈ 6.7 Ω, so it does not obey Ohm\'s law.')
    ],
    '#sub-emf':[
      q('電動勢 3.0 V、內電阻 1.0 Ω 的電池接 5.0 Ω 的電阻，端電壓是多少？','A 3.0 V cell with 1.0 Ω internal resistance drives a 5.0 Ω resistor. What is its terminal voltage?',
        ...s(['2.5 V','3.0 V','0.5 V','3.5 V']),
        '電流要用總電阻算。','Use the total resistance for the current.',
        'I ＝ 3.0/6.0 ＝ 0.50 A，端電壓 V ＝ 0.50 × 5.0 ＝ 2.5 V。','I = 3.0/6.0 = 0.50 A, so V = 0.50 × 5.0 = 2.5 V.')
    ],
    '#tab2':[
      q('一條均勻電阻線拉長為原來的 3 倍，體積不變，電阻變為原來的幾倍？','A uniform wire is stretched to 3 times its length at constant volume. Its resistance becomes how many times as large?',
        ...s(['9','3','1/3','6']),
        '長度變長時，截面積也跟著改變。','The area changes along with the length.',
        '長度 ×3、截面積 ÷3，R ∝ L/A，所以 ×9。','Length ×3 and area ÷3; R ∝ L/A, so ×9.'),
      q('同材料的兩條導線：甲長 L、截面積 A，乙長 2L、截面積 2A。電阻關係為何？','Two wires of one material: P has length L and area A, Q has length 2L and area 2A. How do they compare?',
        ['兩者的電阻會相同','乙是甲的 2 倍','甲是乙的 2 倍','乙是甲的 4 倍'],['P and Q are equal','Q is twice P now','P is twice Q now','Q is four times P'],
        '看 L/A 的比值。','Compare the ratio L/A.',
        '2L/2A ＝ L/A，所以電阻相同。','2L/2A = L/A, so they are equal.'),
      q('一般金屬導線溫度升高時，電阻如何改變？主要原因是什麼？','What happens to the resistance of an ordinary metal wire as it warms, and why?',
        ['變大，電子更常受到碰撞阻礙','變小，自由電子數目大量增加','不變，電阻只和形狀尺寸有關','變小，原子振動幫忙推動電子'],
        ['It rises: electrons are scattered more often','It falls: many more free electrons appear','It stays: only shape and size matter','It falls: vibrating atoms push electrons along'],
        '溫度高，金屬中的原子振動得如何？','How do the atoms vibrate when hot?',
        '原子振動變大，電子漂移時更常被打斷，所以電阻變大。','Stronger vibration interrupts the drift more often, so resistance rises.')
    ],
    '#tab3':[
      q('6 Ω 和 3 Ω 兩個電阻並聯，等效電阻是多少？','6 Ω and 3 Ω resistors are in parallel. What is the equivalent resistance?',
        ...s(['2 Ω','9 Ω','4.5 Ω','18 Ω']),
        '並聯的等效電阻比最小的那個還小。','A parallel total is smaller than the smallest one.',
        '1/R ＝ 1/6 ＋ 1/3 ＝ 1/2，R ＝ 2 Ω。','1/R = 1/6 + 1/3 = 1/2, so R = 2 Ω.'),
      q('接在固定電壓的電源上，再並聯一個電阻，總電阻與總電流如何改變？','On a fixed-voltage supply, one more resistor is added in parallel. What happens to total resistance and current?',
        ['總電阻變小，總電流變大','總電阻變大，總電流變小','總電阻變小，總電流不變','總電阻變大，總電流不變'],
        ['Resistance falls and current rises','Resistance rises and current falls','Resistance falls and current stays','Resistance rises and current stays'],
        '多一條路，能通過的電荷變多還是變少？','Does another path let more or less charge through?',
        '多一條支路就多一份電流，I ＝ V/R 變大代表總電阻變小。','An extra branch adds current; with V fixed, a larger I means a smaller R.'),
      q('4 Ω 和 2 Ω 串聯後接 12 V，4 Ω 兩端的電壓是多少？','4 Ω and 2 Ω in series are connected to 12 V. What is the voltage across the 4 Ω?',
        ...s(['8 V','4 V','12 V','6 V']),
        '串聯電流相同，電壓按電阻比例分配。','Series current is shared; voltage divides with resistance.',
        'I ＝ 12/6 ＝ 2 A，V ＝ 2 × 4 ＝ 8 V。','I = 12/6 = 2 A, so V = 2 × 4 = 8 V.')
    ],
    '#tab4':[
      q('用伏特計量燈泡兩端電壓，正確接法是哪一個？','Which is the correct way to measure the voltage across a lamp?',
        ['與燈泡並聯，＋端接高電位側','與燈泡串聯，＋端接高電位側','與燈泡並聯，＋端接低電位側','與燈泡串聯，＋端接低電位側'],
        ['Parallel, + on the higher side','In series, + on the high side','In parallel, + on the low side','In series, + on the lower side'],
        '電壓是兩點之間的差。','Voltage is a difference between two points.',
        '伏特計要跨接在兩點上，正端接高電位。','The voltmeter bridges the two points, with + at the higher potential.'),
      q('不小心把安培計和燈泡並聯，最可能發生什麼事？','An ammeter is wrongly connected in parallel with a lamp. What is most likely?',
        ['燈幾乎不亮，大電流衝過安培計','燈變得更亮，安培計讀數接近零','燈泡不受影響，安培計照常讀數','燈熄滅，整個電路完全沒有電流'],
        ['The lamp goes dim and the meter takes a large current','The lamp gets much brighter and the meter reads about zero','The lamp is left unaffected and the meter reads as usual','The lamp goes out and then no current flows anywhere'],
        '安培計的電阻非常小。','An ammeter has very little resistance.',
        '安培計幾乎等於導線，把燈泡短路，可能燒壞電表。','The meter acts like a wire and shorts out the lamp; it may burn out.'),
      q('串聯電路只有一處斷路，伏特計跨接在斷口兩端，讀數大約是多少？','A series circuit has a single break. What does a voltmeter across the break read?',
        ['接近電源的電壓','零伏特完全沒有','電源電壓的一半','忽大忽小不固定'],['The full source voltage','Exactly zero volts','Half the source voltage','An unsteady value'],
        '沒有電流時，完好的電阻兩端有電壓嗎？','With no current, is there any voltage across a sound resistor?',
        '沒有電流，完好元件的電壓為零，電源電壓全部落在斷口。','With no current the sound parts have none, so the whole source voltage sits across the break.')
    ],
    '#tab5':[
      q('6 Ω 和 12 Ω 的燈泡串聯接電源，哪一顆消耗的功率大？','6 Ω and 12 Ω lamps are in series. Which takes more power?',
        ['12 Ω 的，因為電流相同','6 Ω 的，因為電流比較大','兩顆相同，因為電流相同','6 Ω 的，因為兩端電壓相同'],
        ['The 12 Ω one, as the current is equal','The 6 Ω one, as its current is larger','Both are equal, as the current is equal','The 6 Ω one, as the voltage is equal'],
        '串聯時誰相同？','What is the same in series?',
        '電流相同，P ＝ I²R，電阻大的功率大。','The current is equal and P = I²R, so the larger resistance takes more.'),
      q('標示 110 V、550 W 的電熱器，正常使用時電阻是多少？','A heater is rated 110 V, 550 W. What is its resistance in normal use?',
        ...s(['22 Ω','5.0 Ω','11 Ω','44 Ω']),
        '用 P ＝ V²/R。','Use P = V²/R.',
        'R ＝ 110²/550 ＝ 22 Ω。','R = 110²/550 = 22 Ω.'),
      q('兩條相同的電熱絲由串聯改為並聯，接同一電源，總功率變為原來幾倍？','Two identical heating wires are changed from series to parallel on the same supply. The total power becomes how many times as large?',
        ...s(['4','2','1/2','1/4']),
        '先比較兩種接法的總電阻。','Compare the total resistance first.',
        '總電阻由 2R 變 R/2，P ＝ V²/R，所以變 4 倍。','The total goes from 2R to R/2; with P = V²/R it becomes 4 times.')
    ]
  });
})();
