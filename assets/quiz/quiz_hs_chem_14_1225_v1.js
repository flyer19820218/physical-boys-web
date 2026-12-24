// hs_chem_14 化學鍵、分子結構與分子間力：每分頁兩題原創練習（四選一）。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const q = (zh, en, optZh, optEn, key, hz, he, sz, se) =>
    Q(P(zh, en), optZh.map((z, i) => P(z, optEn[i])), key, P(sz, se), P(hz, he));

  addStatic('hs_chem_14', {
    '#tab1': [
      q('下列哪一種物質同時含有離子鍵與共價鍵？', 'Which substance contains both ionic and covalent bonds?',
        ['NaOH', 'MgCl₂', 'CO₂', 'Mg'], ['NaOH', 'MgCl₂', 'CO₂', 'Mg'], 0,
        '找含有原子團的離子化合物。', 'Look for an ionic compound with a polyatomic ion.',
        'NaOH：Na⁺ 與 OH⁻ 以離子鍵結合，OH⁻ 內是共價鍵。', 'NaOH: Na⁺ and OH⁻ are ionic; O and H inside OH⁻ are covalent.'),
      q('固態金屬能導電，主要是因為什麼？', 'Why does a solid metal conduct electricity?',
        ['有能夠自由移動的電子群', '有可以自由移動的陰離子', '有整齊排列的共用電子對', '有方向固定不動的離子鍵'],
        ['Electrons in it move freely', 'Its anions can move freely', 'Its shared pairs are orderly', 'Its ionic bonds stay rigid'], 0,
        '想想金屬鍵的「電子海」。', 'Recall the electron sea of metallic bonding.',
        '金屬的價電子為整塊金屬共享，能自由移動。', 'Valence electrons are shared by the whole metal and can move.')
    ],
    '#tab2': [
      q('下列分子中，哪一個含有參鍵？', 'Which molecule contains a triple bond?',
        ['N₂', 'O₂', 'F₂', 'H₂O'], ['N₂', 'O₂', 'F₂', 'H₂O'], 0,
        '缺幾顆電子就共用幾對。', 'Share as many pairs as electrons are missing.',
        '氮有 5 顆價電子，缺 3 顆，兩個氮共用三對。', 'Nitrogen has 5 valence electrons and needs 3, so N₂ shares three pairs.'),
      q('在 H₂O、OF₂、CO₂、H₂O₂ 中，氧的氧化數為正值的是哪一個？', 'Among H₂O, OF₂, CO₂ and H₂O₂, where is oxygen positive?',
        ['OF₂', 'H₂O', 'CO₂', 'H₂O₂'], ['OF₂', 'H₂O', 'CO₂', 'H₂O₂'], 0,
        '誰吸引電子的能力比氧還強？', 'Which element attracts electrons more strongly than oxygen?',
        '氟是 −1，兩個氟共 −2，所以氧是 +2。', 'Each F is −1, so oxygen is +2.')
    ],
    '#tab3': [
      q('NH₃ 分子的形狀是哪一種？', 'What is the shape of NH₃?',
        ['三角錐形', '平面三角形', '正四面體形', '直線形'],
        ['Pyramid-like', 'Triangular', 'Tetrahedral', 'Straight line'], 0,
        '氮上面還有一對孤對電子。', 'Nitrogen still has one lone pair.',
        '3 組鍵加 1 對孤對電子，原子排成三角錐。', 'Three bonds plus one lone pair give a trigonal pyramid.'),
      q('石墨能導電，金剛石不能，最主要的原因是什麼？', 'Why does graphite conduct while diamond does not?',
        ['石墨有能在層內移動的電子', '石墨的碳原子比金剛石的輕', '石墨含有可移動的碳陽離子', '石墨層與層之間以離子鍵相連'],
        ['Graphite has electrons mobile in sheets', 'Graphite atoms are lighter than diamond’s', 'Graphite holds mobile carbon cations', 'Graphite sheets are joined ionically'], 0,
        '比較每個碳接幾個鄰居。', 'Compare how many neighbours each carbon has.',
        '石墨每個碳只接 3 個，第 4 顆價電子可在層內移動。', 'Each carbon bonds to 3 others; the fourth electron moves within the sheet.')
    ],
    '#tab4': [
      q('水沸騰變成水蒸氣時，主要被打斷的是什麼？', 'What is mainly broken when water boils?',
        ['水分子之間的氫鍵', '水分子內的共價鍵', '氫原子內的原子核', '氧與氫間的離子鍵'],
        ['The H-bonds between molecules', 'Covalent bonds inside molecules', 'Nuclei inside hydrogen atoms', 'Ionic bonds between O and H'], 0,
        '水蒸氣的粒子還是水分子嗎？', 'Are the particles in steam still water molecules?',
        '沸騰只讓分子分開，分子本身沒有斷。', 'Boiling separates molecules without breaking them.'),
      q('純水中的分子之間可形成氫鍵，下列哪一種分子之間也能？', 'Which of these also hydrogen-bonds to itself?',
        ['HF', 'CH₄', 'H₂', 'CO₂'], ['HF', 'CH₄', 'H₂', 'CO₂'], 0,
        '氫要接在 N、O 或 F 上。', 'H must be attached to N, O or F.',
        'HF 的氫接在氟上，能和另一個 HF 的氟形成氫鍵。', 'In HF, H is on fluorine and attracts another molecule’s F.')
    ],
    '#tab5': [
      q('某固體熔點 1600°C、不溶於水、固態與熔融態都不導電，最可能屬於哪一類？', 'A solid melts at 1600 °C, is insoluble, and never conducts, even molten. What type is it?',
        ['網狀固體', '離子固體', '分子固體', '金屬固體'],
        ['Network solid', 'Ionic solid', 'Molecular solid', 'Metallic solid'], 0,
        '熔融後仍不導電，代表沒有離子。', 'No conduction when molten means no ions.',
        '熔點極高又完全沒有可移動電荷，是共價網狀固體。', 'Very high melting point and no mobile charge: network covalent.'),
      q('下列哪一個是電解質？', 'Which of these is an electrolyte?',
        ['氯化氫', '銅', '石墨', '葡萄糖'], ['HCl gas', 'Copper', 'Graphite', 'Glucose'], 0,
        '電解質要是化合物，溶水能導電。', 'An electrolyte is a compound whose solution conducts.',
        'HCl 溶水解離出 H⁺ 和 Cl⁻。銅與石墨是元素，葡萄糖不解離。', 'HCl ionises in water. Cu and graphite are elements; glucose does not ionise.')
    ]
  });
})();
