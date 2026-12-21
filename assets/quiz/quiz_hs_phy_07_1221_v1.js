// Three original quantitative checks per topic. The shared renderer shuffles choices.
(()=>{
  'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  const q=(zh,en,values,key,hz,he,sz,se)=>Q(P(zh,en),values.map(v=>P(v,v)),key,P(sz,se),P(hz,he));
  addStatic('hs_phy_07',{
    '#tab1':[
      q('某小行星繞太陽的半長軸是 4 AU，它的週期是多少？','An asteroid has a semi-major axis of 4 AU around the Sun. What is its period?',
        ['8 年','16 年','4 年','12 年'],0,
        '用 T² = a³，單位是年與 AU。','Use T² = a³ with years and AU.',
        'T = 4^(3/2) = 8 年。','T = 4^(3/2) = 8 years.'),
      q('行星近日點距離 0.5 AU、遠日點距離 2 AU。近日點與遠日點的速率比 v近 : v遠 是多少？','A planet is 0.5 AU from the Sun at perihelion and 2 AU at aphelion. What is v(perihelion) : v(aphelion)?',
        ['4 : 1','2 : 1','1 : 4','1 : 2'],0,
        '兩處速度都垂直於連線，r v 相同。','At both points the velocity is perpendicular to the line, so r v is the same.',
        'v 與 r 成反比，速率比 = 2 : 0.5 = 4 : 1。','v is inversely proportional to r, so the ratio is 2 : 0.5 = 4 : 1.'),
      q('若行星軌道的半長軸變成原來的 9 倍，週期變成原來的幾倍？','If a planet’s semi-major axis became 9 times larger, how many times longer would its period be?',
        ['27 倍','81 倍','3 倍','9 倍'],0,
        'T 與 a 的 3/2 次方成正比。','T is proportional to a to the power 3/2.',
        '9^(3/2) = 27，週期變 27 倍。','9^(3/2) = 27, so the period is 27 times longer.')
    ],
    '#tab2':[
      q('兩物體間的引力為 F。保持質量不變，把距離變成 3 倍，引力變成多少？','The gravitational force between two bodies is F. Keeping the masses, the distance becomes 3 times larger. What is the new force?',
        ['F / 9','F / 3','F / 6','F / 27'],0,
        '引力與距離平方成反比。','Gravity is inversely proportional to distance squared.',
        '3² = 9，所以力變成 F / 9。','3² = 9, so the force becomes F / 9.'),
      q('兩物體的質量各變成 2 倍，距離也變成 2 倍。引力變成原來的幾倍？','Both masses double and the distance also doubles. By what factor does the force change?',
        ['1 倍','2 倍','4 倍','1/2 倍'],0,
        '質量乘積變 4 倍，距離平方也變 4 倍。','The mass product grows 4 times and the squared distance also grows 4 times.',
        'F′ = 4 / 4 × F = F，沒有改變。','F′ = 4 / 4 × F = F, so it is unchanged.'),
      q('月球質量約是地球的 1/81。地球吸引月球的力大小，和月球吸引地球的力大小相比如何？','The Moon’s mass is about 1/81 of Earth’s. How does Earth’s pull on the Moon compare with the Moon’s pull on Earth?',
        ['一樣大','前者大 81 倍','前者小 81 倍','前者大 9 倍'],0,
        '它們是一對作用力與反作用力。','They are an action–reaction pair.',
        '作用力與反作用力大小相等；不同的是加速度。','Action and reaction are equal in size; only the accelerations differ.')
    ],
    '#tab3':[
      q('地面的重力加速度是 9.8 m/s²。在離地面高度等於地球半徑 R 處，g 約是多少？','Surface gravity is 9.8 m/s². At a height equal to Earth’s radius R above the ground, what is g?',
        ['2.45 m/s²','4.9 m/s²','3.27 m/s²','1.09 m/s²'],0,
        '距球心變成 2R。','The distance from the center becomes 2R.',
        'g = 9.8 / 2² = 2.45 m/s²。','g = 9.8 / 2² = 2.45 m/s².'),
      q('某星球質量是地球的 1/4，半徑是地球的 1/2。表面的 g 是多少？','A planet has 1/4 of Earth’s mass and 1/2 of its radius. What is its surface g?',
        ['9.8 m/s²','4.9 m/s²','19.6 m/s²','2.45 m/s²'],0,
        'g = GM / R²，分別代入比例。','g = GM / R². Substitute the ratios.',
        'g 比例 = (1/4) / (1/2)² = 1，所以仍是 9.8 m/s²。','The ratio is (1/4) / (1/2)² = 1, so g is still 9.8 m/s².'),
      q('★ 假設地球密度均勻。在半徑一半（r = R/2）處，g 是多少？','★ Assume Earth has uniform density. What is g at half the radius (r = R/2)?',
        ['4.9 m/s²','2.45 m/s²','9.8 m/s²','19.6 m/s²'],0,
        '內部 g 與 r 成正比。','Inside, g is proportional to r.',
        'g = g₀ × (1/2) = 4.9 m/s²。','g = g₀ × (1/2) = 4.9 m/s².')
    ],
    '#tab4':[
      q('衛星的軌道半徑變成 4 倍，圓軌道的速率變成原來的多少？','If a satellite’s orbit radius becomes 4 times larger, what happens to its circular-orbit speed?',
        ['1/2','1/4','2 倍','1/16'],0,
        'v = √(GM/r)。','v = √(GM/r).',
        'v 與 1/√r 成正比，√4 = 2，所以速率變 1/2。','v is proportional to 1/√r and √4 = 2, so the speed halves.'),
      q('衛星的軌道半徑變成 4 倍，週期變成原來的幾倍？','If a satellite’s orbit radius becomes 4 times larger, how many times longer is its period?',
        ['8 倍','16 倍','2 倍','64 倍'],0,
        'T 與 r 的 3/2 次方成正比。','T is proportional to r to the power 3/2.',
        '4^(3/2) = 8。','4^(3/2) = 8.'),
      q('國際太空站內的太空人會漂浮，主要原因是什麼？','What mainly makes astronauts float inside the International Space Station?',
        ['人與太空站都在自由落下','太空站內已經沒有重力','太空站離地球非常遙遠','太空站內有向上的力'],0,
        '想想視重與支撐力。','Think about apparent weight and support force.',
        '太空站高度的 g 仍約 8.6 m/s²；人與站有相同加速度，彼此沒有擠壓。','At the station g is still about 8.6 m/s². The person and station share the same acceleration and do not press on each other.')
    ],
    '#tab5':[
      q('地球同步衛星距地心約是地球半徑的幾倍？','About how many Earth radii from Earth’s center is a geostationary satellite?',
        ['約 6.6 倍','約 3.3 倍','約 13 倍','約 1.1 倍'],0,
        'r = 42164 km，R = 6371 km。','r = 42164 km and R = 6371 km.',
        '42164 / 6371 ≈ 6.6。','42164 / 6371 ≈ 6.6.'),
      q('第一宇宙速度約 7.9 km/s。地球表面附近的脫離速率約是多少？','The first cosmic speed is about 7.9 km/s. About what is the escape speed near Earth’s surface?',
        ['11.2 km/s','15.8 km/s','8.9 km/s','22.4 km/s'],0,
        '脫離速率是圓軌道速率的 √2 倍。','Escape speed is √2 times the circular-orbit speed.',
        '7.9 × √2 ≈ 11.2 km/s。','7.9 × √2 ≈ 11.2 km/s.'),
      q('★ 圓軌道上的衛星突然把速率增為 √2 倍，之後它會怎麼運動？','★ A satellite in a circular orbit suddenly raises its speed by a factor of √2. What happens next?',
        ['沿拋物線離開，不再回來','變成較大的圓軌道','變成較小的橢圓軌道','很快落回地面'],0,
        '算算新的總能量 E。','Work out the new total energy E.',
        'K 變 2 倍，E = K + U = 2K − 2K = 0，恰好脫離。','K doubles and E = K + U = 2K − 2K = 0, so it just escapes.')
    ]
  });
})();
