// 物4 流體原創隨堂題。計算用 g = 9.8 m/s²，取 10 的題目另行標示。
(() => {
  const {P,Q,addStatic}=window.LessonQuiz;
  function q(zh,en,choices,index,hint,tip,solution,why) {
    return Q(P(zh,en),choices.map(c=>Array.isArray(c)?P(c[0],c[1]):P(c,c)),index,P(solution,why),P(hint,tip));
  }
  addStatic('hs_phy_34',{
    '#tab1':[
      q('2 kg 的長方體，三種面的面積是 200、100、50 cm²。哪一面朝下時，對水平桌面的壓力是 3920 Pa？（g = 9.8 m/s²）',
        'A 2 kg block has faces of 200, 100 and 50 cm². Which face down gives 3920 Pa on a level table?',
        [['50 cm² 的面','The 50 cm² face'],['100 cm² 的面','The 100 cm² face'],['200 cm² 的面','The 200 cm² face'],['三種面的任何一面','Any of the three']],0,
        '先算重量，再用 A = F ÷ P。','Find the weight, then A = F ÷ P.',
        'F = 19.6 N，A = 19.6 ÷ 3920 = 0.0050 m² = 50 cm²。','F = 19.6 N and A = 19.6 ÷ 3920 = 0.0050 m² = 50 cm².'),
      q('2.0 kgw/cm² 大約等於多少帕？（g = 9.8 m/s²）','About how many pascals is 2.0 kgw/cm²?',
        ['1.96×10⁴ Pa','1.96×10⁵ Pa','1.96×10³ Pa','2.00×10⁴ Pa'],1,
        'kgw 換 N，cm² 換 m²。','Convert kgw to N and cm² to m².',
        '2.0 × 9.8 N ÷ 10⁻⁴ m² = 1.96×10⁵ Pa。','2.0 × 9.8 N ÷ 10⁻⁴ m² = 1.96×10⁵ Pa.'),
      q('某黏附材料每平方公分可提供 20 N 沿牆向上的力。要讓 80 kg 的人掛住，接觸面積至少多少？（取 g = 10 m/s²）',
        'A material gives 20 N along the wall per cm². What contact area holds an 80 kg person? Use g = 10 m/s².',
        ['4 cm²','16 cm²','40 cm²','400 cm²'],2,
        '黏附力至少要等於體重。','Adhesion must at least equal the weight.',
        '重量 800 N，800 ÷ 20 = 40 cm²。','The weight is 800 N, and 800 ÷ 20 = 40 cm².')
    ],
    '#tab2':[
      q('淡水湖中水深 2.0 m 處，水造成的壓力是多少？（水的密度 1000 kg/m³，g = 9.8 m/s²）',
        'What pressure does fresh water cause at a depth of 2.0 m?',
        ['2000 Pa','9800 Pa','39200 Pa','19600 Pa'],3,
        '用 P = ρgh。','Use P = ρgh.',
        'P = 1000 × 9.8 × 2.0 = 19600 Pa。','P = 1000 × 9.8 × 2.0 = 19600 Pa.'),
      q('三個容器底面積相同、水深相同：一個口寬、一個直筒、一個口窄。哪個底面受到的水力最大？',
        'A flaring, a straight and a narrowing vessel have equal bases and water depths. Which bottom feels the largest water force?',
        [['口寬容器的底面','The flaring one'],['直筒容器的底面','The straight one'],['三者一樣大','All are equal'],['口窄容器的底面','The narrowing one']],2,
        '先比壓力，再乘底面積。','Compare pressures, then multiply by area.',
        '深度相同所以壓力相同，底面積相同，受力也相同。水重不同是由器壁分擔。','Equal depth gives equal pressure, and equal area gives equal force. The walls account for the different water weights.'),
      q('一面長方形水閘，單側蓄水。水深變成原來的 2 倍時，水對閘門的總力變成幾倍？',
        'A rectangular gate holds water on one side. If the depth doubles, the total force becomes how many times larger?',
        ['1 倍','2 倍','4 倍','8 倍'].map((z,i)=>[z,['1×','2×','4×','8×'][i]]),2,
        '平均壓力和受壓面積都會改變。','Both the average pressure and the wetted area change.',
        '平均壓力 2 倍、受壓面積 2 倍，總力 4 倍。','Average pressure doubles and wetted area doubles: four times.')
    ],
    '#tab3':[
      q('大氣壓為 76 cmHg 時做托里切利實驗。把玻璃管稍微傾斜（管頂仍有真空），管內外汞面的鉛直高度差會如何？',
        'In a Torricelli experiment at 76 cmHg, the tube is tilted while a vacuum remains. The vertical height difference will:',
        [['仍是 76 cm','Remain 76 cm'],['小於 76 cm','Be below 76 cm'],['大於 76 cm','Be above 76 cm'],['降為 0 cm','Drop to 0 cm']],0,
        '壓力看鉛直深度。','Pressure depends on vertical depth.',
        '鉛直高度差仍是 76 cm，只是管內汞柱的長度變長。','The vertical difference stays 76 cm; only the slant length grows.'),
      q('U 型管裝水，從一側倒入密度 0.80 g/cm³ 的油，油柱長 20 cm。交界面以上，另一側的水柱高多少？',
        'Oil of density 0.80 g/cm³ is poured into one side of a water U-tube, forming a 20 cm column. How high is the water above the boundary on the other side?',
        ['12 cm','16 cm','20 cm','25 cm'],1,
        '在交界面的水平線上，兩側壓力相等。','Pressures match on the level of the boundary.',
        '0.80 × 20 = 1.0 × h，h = 16 cm。','0.80 × 20 = 1.0 × h, so h = 16 cm.'),
      q('大氣壓 76 cmHg。氣瓶接上 U 型汞壓力計，開口端汞面比氣體端高 10 cm，氣體壓力是多少？',
        'At 76 cmHg, a gas is connected to a mercury manometer. The open side stands 10 cm higher. The gas pressure is:',
        ['10 cmHg','66 cmHg','86 cmHg','76 cmHg'],2,
        '比較氣體端汞面那個水平面。','Compare at the level of the gas-side surface.',
        '氣體壓力 = 76 + 10 = 86 cmHg。','Gas pressure = 76 + 10 = 86 cmHg.')
    ],
    '#tab4':[
      q('體積 500 cm³ 的鐵塊完全沒入水中，受到的浮力是多少？（g = 9.8 m/s²）',
        'A 500 cm³ iron block is fully under water. What is the buoyant force?',
        ['0.49 N','4.9 N','49 N','490 N'],1,
        '算排開的水有多重。','Find the weight of the displaced water.',
        '排開 0.50 kg 的水，F = 0.50 × 9.8 = 4.9 N。','It displaces 0.50 kg of water: F = 4.9 N.'),
      q('密度 0.50 g/cm³ 的球在水中由靜止放開。忽略阻力與周圍水的影響，剛放開時的加速度是？',
        'A ball of density 0.50 g/cm³ is released at rest under water. Ignoring resistance, its initial acceleration is:',
        [['g/2，向上','g/2 upward'],['g，向上','g upward'],['2g，向上','2g upward'],['g，向下','g downward']],1,
        '浮力是重量的幾倍？','How many times the weight is the buoyancy?',
        '浮力是重量的 2 倍，合力等於一個重量、向上，所以 a = g。','Buoyancy is twice the weight, leaving one weight upward: a = g.'),
      q('實心金屬球完全沒入水中後繼續下沉。水的密度視為不變，球受到的浮力如何變化？',
        'A solid metal ball keeps sinking while fully submerged in water of constant density. The buoyancy:',
        [['越來越大','Keeps rising'],['越來越小','Keeps falling'],['保持不變','Stays the same'],['先大後小','Rises then falls']],2,
        '浮力由哪兩個量決定？','Which two quantities set buoyancy?',
        '液體密度和排開體積都不變，浮力不變。','Liquid density and displaced volume are unchanged.')
    ],
    '#tab5':[
      q('質量 200 g 的木塊漂浮在水面，排開水的體積是多少？','A 200 g block floats on water. What volume does it displace?',
        ['100 cm³','300 cm³','400 cm³','200 cm³'],3,
        '漂浮時浮力等於物重。','Buoyancy equals weight when floating.',
        '排開的水重 200 gw，體積 200 cm³。','It displaces 200 gw of water, which is 200 cm³.'),
      q('體積 100 cm³、質量 60 g 的球用細線綁在杯底，全部沒入水中。繩張力是多少？',
        'A 100 cm³, 60 g ball is tied to the bottom of a cup, fully under water. What is the tension?',
        ['40 gw','60 gw','100 gw','160 gw'],0,
        '球受浮力、重力、張力三個力。','Three forces act on the ball.',
        'T = 100 − 60 = 40 gw。','T = 100 − 60 = 40 gw.'),
      q('磅秤上有一杯水。手提細線把體積 100 cm³ 的鐵塊完全浸入水中，鐵塊不碰杯底。磅秤讀數會如何？',
        'A cup of water sits on a scale. A 100 cm³ iron block held by a thread is fully dipped in without touching the bottom. The reading:',
        [['增加 100 gw','Rises 100 gw'],['增加 790 gw','Rises 790 gw'],['和原來完全一樣','Stays the same'],['減少 100 gw','Falls 100 gw']],0,
        '水給鐵塊向上的浮力，鐵塊給水什麼？','Water pushes the block up; what does the block do to the water?',
        '鐵塊給水向下的反作用力，大小等於浮力 100 gw。其餘重量由手提著。','The block pushes down on the water with a force equal to the buoyancy, 100 gw. The hand carries the rest.')
    ]
  });
})();
