/* 會考原題（選項順序同原卷）。出處：cap_exam_bank/<年>/<年>P_Nature.pdf。 */
(()=>{
const STATIONS=['圖(三十二)為某地的斷層與地震測站示意圖，★代表某次地震發生時的震央位置，粗黑線則是地震後地表發現的斷層破裂位置，甲、乙、丙、丁為四個地震測站。已知此四個地震測站與震央皆位於同一直線上，且地震發生時，四個地震測站中有三個地震測站感受到明顯搖晃，而另一個地震測站雖有儀器紀錄，但搖晃程度很小。','Figure 32 shows a fault and stations 甲–丁. ★ is the epicenter and the thick line is where the fault broke the surface. The stations and epicenter are on one straight line. Three stations shook noticeably; the other only recorded very weak shaking.'];
ExamCards.add('earth_taiwan_quake_4',{
3:[
 {y:'106',no:'54',ans:1,group:true,passage:STATIONS,pfigs:['106_53p'],optFig:'106_54',
  stem:['為了解斷層在地下的分布與震源位置，將甲、乙、丙、丁四個測站的地下構造繪製在剖面示意圖上，下列關於斷層分布與震源位置的示意圖，何者最合理？','Which cross-section under the four stations best shows the fault and the focus?'],
  hint:['震源在斷層面上，震央在震源的正上方。','The focus is on the fault plane and the epicenter is straight above it.'],
  why:[['地表破裂在乙、丙之間，震央在丙附近偏丁側。','The break is between 乙 and 丙; the epicenter is by 丙, toward 丁.'],['斷層面要向震央那側傾斜，震源在斷層面上、★的正下方。','The plane dips toward the epicenter and the focus sits on it below ★.']]}
],
4:[
 {y:'105',no:'10',ans:2,
  stem:['某防災研究單位，將各種不同設計方式的房屋模型，放在一個能模擬地震時搖晃程度的底座上，逐步增加搖晃的大小，直到房屋模型倒塌。此實驗是用來測試各種房屋設計的耐震程度，關於上述實驗中，底座搖晃程度的強弱變化與下列何者代表的意義最接近？','Model houses sit on a table that simulates shaking. The shaking is increased until they collapse, to test earthquake resistance. The strength of the table’s shaking is closest in meaning to which of these?'],
  opts:[['震央位置','Epicenter location'],['震源深度','Focal depth'],['地震強度','Intensity'],['地震規模','Magnitude']],
  hint:['題目說的是某個地方「搖得多厲害」。','It is about how hard one place shakes.'],
  why:[['搖晃程度是地震強度（震度）；規模代表釋放的能量。','How hard the ground shakes is intensity; magnitude is the energy released.']]},
 {y:'107',no:'3',ans:3,optFig:'107_3',
  stem:['某次地震發生後，測站甲、乙、丙、丁測得的震度分別為 6、5、5、4。已知測站與震央距離的大小關係為丁＞丙＞乙＞甲。若將此次地震的震央位置以☆表示，甲、乙、丙、丁代表其測站位置，下列有關此次地震的震度分布及測站的位置圖，何者最合理？','Stations 甲, 乙, 丙, 丁 recorded intensities 6, 5, 5, 4. Distances from the epicenter are 丁 > 丙 > 乙 > 甲. Which map (☆ = epicenter) is most reasonable?'],
  hint:['每個測站落在的色帶要和它的震度一致，再比距離。','Each station’s band must match its intensity; then compare distances.'],
  why:[['甲在 6 級區、乙和丙在 5 級區、丁在 4 級區。','甲 is in the 6 zone, 乙 and 丙 in 5, 丁 in 4.'],['D 同時符合距離丁＞丙＞乙＞甲。','D also gives distances 丁 > 丙 > 乙 > 甲.']]},
 {y:'108',no:'30',ans:1,figs:['108_30'],
  stem:['某新聞網站的記者在地震過後取得的地震資訊與等震度分布情形如圖(十三)所示。若他想在網站刊登地震快報與相關資訊，下列是他構想的四個標題，何者最不符合圖中的資訊？','A reporter has the earthquake data and intensity map in Figure 13. Which of these headlines does NOT match it?'],
  opts:[['13:43 南投地震 規模 6.3 深度 10.0 公里','13:43 Nantou quake: magnitude 6.3, depth 10.0 km'],['13:43 南投地震 最大震度在仁愛鄉 6.3 級','13:43 Nantou quake: maximum intensity 6.3 in Ren’ai'],['中部地震 臺灣全島都有 1 級以上的震度','Central Taiwan quake: intensity 1 or more island-wide'],['中部地震 各地震度 嘉義 4 級 臺北 2 級','Central Taiwan quake: Chiayi 4, Taipei 2']],
  hint:['看清楚 6.3 是哪一個量。','Check what quantity 6.3 is.'],
  why:[['6.3 是芮氏規模，不是震度；圖中最大震度是 5 級。','6.3 is the Richter magnitude, not an intensity; the map’s maximum is 5.']]},
 {y:'109',no:'35',ans:1,
  stem:['本月小麗在家中感受到兩次明顯的地震，她查詢這兩次地震發生時，離她家最近測站的震度，得到第一次地震的震度為 3 級，第二次地震的震度為 2 級。根據上述，這兩次地震造成該測站搖晃程度與地震釋放能量大小之比較，下列何者正確？','The station nearest 小麗’s home recorded intensity 3 for one quake and 2 for another. Which comparison of shaking and released energy is correct?'],
  opts:[['第一次地震的搖晃程度較大，其釋放的能量也較大','The first shook more and released more energy'],['第一次地震的搖晃程度較大，但無法比較釋放能量的差異','The first shook more, but the energies cannot be compared'],['第一次地震釋放的能量較大，但其造成搖晃程度反而較小','The first released more energy but shook less'],['第一次地震釋放的能量較大，但無法比較兩次搖晃程度的差異','The first released more energy, but the shaking cannot be compared']],
  hint:['震度和震源距離也有關。','Intensity also depends on how far away the focus is.'],
  why:[['震度 3 > 2，第一次搖得較大。','Intensity 3 > 2, so the first shook more.'],['能量要看規模；不知道距離和深度，無法由震度推出規模。','Energy is given by magnitude, which intensity alone cannot tell without distance and depth.']]},
 {y:'113',no:'35',ans:2,figs:['113_35'],
  stem:['圖(二十)為某小島發生一次規模為M、震央震度為5弱的震度分布圖，甲、乙、丙為測站位置。表(十)為小方整理這些測站在不同次地震得到的資訊，其中只有一次是圖(二十)地震的資訊。根據上述資訊，M的值或範圍應為下列何者？','Figure 20 maps a magnitude-M quake with intensity 5-lower at the epicenter. Table 10 lists records from different quakes; only one is this quake. What is M?'],
  opts:[['M＝5.2','M = 5.2'],['5.2＜M＜6.1','5.2 < M < 6.1'],['M＝6.1','M = 6.1'],['M＞6.1','M > 6.1']],
  hint:['先在地圖上讀出甲、乙、丙的震度，再和表格比對。','Read the intensities of 甲, 乙 and 丙 from the map, then compare.'],
  why:[['地圖上甲是 4 級、乙是 3 級、丙是 2 級。','On the map 甲 is 4, 乙 is 3 and 丙 is 2.'],['只有地震三（丙 2 級）相符，所以 M＝6.1。','Only quake 3 (丙 at 2) matches, so M = 6.1.']]},
 {y:'106',no:'53',ans:0,group:true,passage:STATIONS,pfigs:['106_53p'],optFig:'106_53',
  stem:['若將此次地震的規模與震度資訊繪製成表格，則下列表格中的紀錄何者最合理？','Which table records the magnitude and intensities of this earthquake most reasonably?'],
  hint:['一次地震只有一個規模（不加「級」）；震度各地不同（用「級」）。','One quake has one magnitude (no “級”); intensity differs by place.'],
  why:[['規模是單一數值 6.2；各測站震度用「級」表示。','Magnitude is a single number, 6.2; intensities are given in levels.'],['甲離震央最遠，震度最小，A 合理。','甲 is farthest and has the lowest intensity, so A fits.']]}
],
5:[
 {y:'115',no:'8',ans:2,figs:['115_8'],
  stem:['以下為裝設在學校的地震預警系統，預警流程簡述：1. 地震發生後，設置在學校的地震儀接收到訊號。2. 估算出學校可能的震度，判斷是否發送警報。3. 在劇烈搖晃前，學校的跑馬燈警示強度幾級的震波將在幾秒後到達。某次地震發生後，某學校跑馬燈的警示如圖(六)。根據上述資訊，我們可以得知下列何者？','A school’s early-warning system: 1) its seismometer detects a quake; 2) it estimates the intensity at the school; 3) before the strong shaking, a display shows the intensity and arrival time. After one quake it showed Figure 6. What can we conclude?'],
  opts:[['地震波到達後，會使學校持續搖晃13秒','The school will shake for 13 s'],['地震波到達後，會使各縣市都有震度4級的搖晃','Every county will have intensity 4'],['在劇烈搖晃前，大約有13秒的時間可以避難','There are about 13 s to take cover before strong shaking'],['在劇烈搖晃前，可得知此地震釋放的能量為規模4','We know the quake is magnitude 4']],
  hint:['分清楚「到達時間」「震度」和「規模」。','Separate arrival time, intensity and magnitude.'],
  why:[['13 秒是震波抵達前剩下的時間。','13 s is the time left before the waves arrive.'],['4 級是這所學校的震度，不是全臺，也不是規模。','4 is the intensity at this school, not everywhere, and not a magnitude.']]},
 {y:'110',no:'3',ans:2,figs:['110_3'],
  stem:['某次高屏地區發生地震，新竹與嘉義各自收到地震警報，其內容與收到訊息的位置如圖(一)所示，圖中★為震央。下列何者最有可能是圖中X、Y的數值？','After a quake in the Kaohsiung–Pingtung area, Hsinchu and Chiayi each received a warning (Figure 1; ★ = epicenter). What are X and Y most likely to be?'],
  opts:[['X為3.2，Y為4','X = 3.2, Y = 4'],['X為4.5，Y為2','X = 4.5, Y = 2'],['X為6.2，Y為2','X = 6.2, Y = 2'],['X為4，Y為3.2','X = 4, Y = 3.2']],
  hint:['兩地收到的是同一次地震。','Both places are warned about the same earthquake.'],
  why:[['同一次地震只有一個規模，X＝6.2。','One quake has one magnitude: X = 6.2.'],['新竹離震央較遠，震度通常較小，Y＝2。','Hsinchu is farther from the epicenter, so its intensity is lower: Y = 2.']]}
]});
})();
