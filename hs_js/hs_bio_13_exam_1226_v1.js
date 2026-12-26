// 基因與醫學｜臺中一中科學班歷屆試題 18 題（原題、原選項；113 學年度無官方答案）
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => L(s, s);
  const LETTERS = 'ABCDE';
  const OFFICIAL = L('答案與臺中一中公布的官方答案相同。', 'Matches the official answer published by the school.');
  const OWN = L('113 學年度沒有公布官方答案，這是逐項推算的結果，待老師核對。', 'No official key was published for 2024 (ROC 113); this is our own working, pending the teacher’s check.');
  const tag = (y, n, multi) => L(`${y} 學年度｜生物科｜第 ${n} 題${multi ? '（複選）' : ''}`, `ROC ${y} · Biology · Q${n}${multi ? ' (multiple)' : ''}`);
  const lang = () => (window.tr ? tr('zh', 'en') : 'zh');
  const t = o => o[lang()];
  /* ── 生詞 ── */
  document.addEventListener('click', e => {
    const t = e.target.closest('.term');
    if (!t) return;
    const open = t.getAttribute('aria-expanded') === 'true';
    const old = t.nextElementSibling;
    if (old && old.classList.contains('term-def')) old.remove();
    t.setAttribute('aria-expanded', String(!open));
    if (!open) {
      const d = document.createElement('span');
      d.className = 'term-def';
      d.textContent = tr(t.dataset.dz, t.dataset.de);
      t.after(d);
    }
  });

  const GROUP = {};
  const DATA = {
 "tab1-a": [
  {
   "id": "q115_02",
   "y": 115,
   "n": 2,
   "multi": false,
   "q": {
    "zh": "依據上文資料α、β、δ、γ鏈基因座何者製造出最多的血紅素單體？",
    "en": "Which of the α, β, δ and γ loci produces the most haemoglobin subunits?"
   },
   "opts": [
    {
     "zh": "α",
     "en": "α"
    },
    {
     "zh": "β",
     "en": "β"
    },
    {
     "zh": "δ",
     "en": "δ"
    },
    {
     "zh": "γ",
     "en": "γ"
    }
   ],
   "ans": "A",
   "hint": {
    "zh": "三種血紅素的組成裡，哪一條鏈每次都出現？",
    "en": "Which chain appears in all three haemoglobins?"
   },
   "sol": [
    {
     "zh": "(A) 對：HbA、HbA2、HbF 都含 2 條 α 鏈，而且 α 有兩個基因座（共 4 個基因）。",
     "en": "(A) True: HbA, HbA2 and HbF all contain two α chains, and α has two loci (four genes)."
    },
    {
     "zh": "(B) 錯：β 只出現在 HbA，量雖多，仍少於 α 的總量。",
     "en": "(B) False: β is only in HbA, so there is less of it than α."
    },
    {
     "zh": "(C)(D) 錯：δ 只占 2～3%，γ 在出生 6 個月後約 1%。",
     "en": "(C)(D) False: δ is 2–3%; γ is about 1% after six months."
    }
   ]
  },
  {
   "id": "q115_03",
   "y": 115,
   "n": 3,
   "multi": false,
   "q": {
    "zh": "依據上文，完全健康者（不帶任何上述貧血基因）共有幾種血紅素？",
    "en": "According to the text, how many kinds of haemoglobin does a completely healthy person have?"
   },
   "opts": [
    {
     "zh": "2 種",
     "en": "2"
    },
    {
     "zh": "3 種",
     "en": "3"
    },
    {
     "zh": "4 種",
     "en": "4"
    },
    {
     "zh": "6 種",
     "en": "6"
    }
   ],
   "ans": "B",
   "hint": {
    "zh": "找「三種類型血紅素」那一段。",
    "en": "Find the paragraph about the three types."
   },
   "sol": [
    {
     "zh": "(B) 對：文章明寫健康成人體內常見 HbA、HbA2、HbF 三種。",
     "en": "(B) True: the text lists HbA, HbA2 and HbF."
    },
    {
     "zh": "α、β、δ、γ 是四種「肽鏈」，不是四種血紅素。",
     "en": "α, β, δ, γ are four chains, not four haemoglobins."
    }
   ]
  },
  {
   "id": "q115_04",
   "y": 115,
   "n": 4,
   "multi": true,
   "q": {
    "zh": "關於甲型地中海型貧血敘述，下列哪些敘述正確？",
    "en": "Which statements about α thalassaemia are correct?"
   },
   "opts": [
    {
     "zh": "會造成兩種異常的血紅素",
     "en": "It can produce two abnormal haemoglobins"
    },
    {
     "zh": "典型的帶因者紅血球大小屬正常值",
     "en": "A typical carrier has normal-sized red cells"
    },
    {
     "zh": "會提高胎兒血紅素（HbF）進行代償",
     "en": "It compensates by raising fetal haemoglobin (HbF)"
    },
    {
     "zh": "「地中海貧血基因」相對於「正常製造α鏈血紅素單體基因」，「地中海貧血基因」為隱性；「正常製造α鏈血紅素單體基因」為顯性",
     "en": "The thalassaemia gene is recessive and the normal α gene dominant"
    },
    {
     "zh": "貧血症狀輕微者可由其他生理機制代償，使臨床判斷幾乎無症狀",
     "en": "Mild cases can be compensated by other body mechanisms and seem almost symptom-free"
    }
   ],
   "ans": "ABE",
   "hint": {
    "zh": "看甲型的 (1)～(4)：哪幾級出現了「四條相同的鏈」？HbF 裡有沒有 α？",
    "en": "Look at grades (1)–(4): which show four identical chains? Does HbF contain α?"
   },
   "sol": [
    {
     "zh": "(A) 對：三個缺失時有 β 四聚體，四個缺失時有 γ 四聚體。",
     "en": "(A) True: a β tetramer with three losses, a γ tetramer with four."
    },
    {
     "zh": "(B) 對：文章寫「接近正常值下限」，仍屬正常範圍。",
     "en": "(B) True: “close to the lower limit of normal” is still normal."
    },
    {
     "zh": "(C) 錯：HbF＝α<sub>2</sub>γ<sub>2</sub>，也需要 α 鏈，缺 α 時不能靠它代償。",
     "en": "(C) False: HbF is α<sub>2</sub>γ<sub>2</sub> and needs α too."
    },
    {
     "zh": "(D) 錯：缺 1 個、2 個、3 個症狀逐步加重，是基因劑量效應，不能簡單分成顯性與隱性。",
     "en": "(D) False: severity rises with each lost gene (dosage), not a simple dominant/recessive pair."
    },
    {
     "zh": "(E) 對：第 (2) 級可透過心肺功能鍛鍊呈現好的體能。",
     "en": "(E) True: grade (2) can do well with heart–lung training."
    }
   ]
  }
 ],
 "tab1-b": [
  {
   "id": "q115_05",
   "y": 115,
   "n": 5,
   "multi": true,
   "q": {
    "zh": "關於乙型地中海型貧血下列哪些敘述正確？",
    "en": "Which statements about β thalassaemia are correct?"
   },
   "opts": [
    {
     "zh": "會出現 3 種異常的血紅素",
     "en": "Three abnormal haemoglobins appear"
    },
    {
     "zh": "乙型地中海型貧血共有5 種基因型",
     "en": "β thalassaemia has five genotypes"
    },
    {
     "zh": "輕症時HbA2 含量會高於 3％",
     "en": "In mild cases HbA2 is above 3%"
    },
    {
     "zh": "中、重症時會抑制 BCL11A 基因的表現",
     "en": "In intermediate and severe cases BCL11A expression is suppressed"
    },
    {
     "zh": "重症時隨著年齡的增加，BCL11A 基因的表現也會增強，須終身輸血維持生命",
     "en": "In severe cases BCL11A expression rises with age, so lifelong transfusion is needed"
    }
   ],
   "ans": "BCDE",
   "hint": {
    "zh": "數一數文章列出的基因型；重症者的 HbF 隨年齡怎麼變？",
    "en": "Count the genotypes listed; how does HbF change with age in severe cases?"
   },
   "sol": [
    {
     "zh": "(A) 錯：增加的是 HbA2 和 HbF，它們本來就是正常的血紅素。",
     "en": "(A) False: what rises is HbA2 and HbF, both normal haemoglobins."
    },
    {
     "zh": "(B) 對：β<sup>+</sup>/β、β<sup>0</sup>/β、β<sup>+</sup>/β<sup>+</sup>、β<sup>+</sup>/β<sup>0</sup>、β<sup>0</sup>/β<sup>0</sup>，共 5 種。",
     "en": "(B) True: β<sup>+</sup>/β, β<sup>0</sup>/β, β<sup>+</sup>/β<sup>+</sup>, β<sup>+</sup>/β<sup>0</sup>, β<sup>0</sup>/β<sup>0</sup>."
    },
    {
     "zh": "(C) 對：文章寫輕型 HbA2 為 3.5～7%。",
     "en": "(C) True: the text gives 3.5–7%."
    },
    {
     "zh": "(D) 官方列為正確：中型可見 HbF 代償增加。不過文章沒有直接寫身體會抑制 BCL11A，這個選項的依據較弱。",
     "en": "(D) The official key says true (HbF compensates in intermediate cases), though the text never says the body suppresses BCL11A, so support is weak."
    },
    {
     "zh": "(E) 對：HbF 隨年齡減少，代表 BCL11A 的抑制作用增強。",
     "en": "(E) True: HbF falls with age, so BCL11A suppression is growing."
    }
   ]
  },
  {
   "id": "q115_06",
   "y": 115,
   "n": 6,
   "multi": true,
   "q": {
    "zh": "依照上文內容推論，CRISPR/Cas9 基因療法破壞BCL11A 基因，為何無法治療甲型地中海型貧血？",
    "en": "Why can disrupting BCL11A with CRISPR/Cas9 not treat α thalassaemia?"
   },
   "opts": [
    {
     "zh": "甲型地中海型貧血為α蛋白鏈缺失，與其他種類的血紅素單體無關",
     "en": "α thalassaemia is a lack of α chains, unrelated to the other subunits"
    },
    {
     "zh": "α蛋白鏈基因無轉錄因子",
     "en": "The α genes have no transcription factors"
    },
    {
     "zh": "增加γ蛋白鏈製造無助造出正常的血紅素四聚體",
     "en": "Making more γ chains does not help build a normal tetramer"
    },
    {
     "zh": "α蛋白鏈基因和其他血紅素單體基因位在不同染色體上",
     "en": "The α genes are on a different chromosome from the other globin genes"
    },
    {
     "zh": "α蛋白鏈所含胺基酸數量較少",
     "en": "The α chain has fewer amino acids"
    }
   ],
   "ans": "AC",
   "hint": {
    "zh": "缺的是哪一條鏈？破壞 BCL11A 多出來的又是哪一條？",
    "en": "Which chain is missing, and which one does the therapy add?"
   },
   "sol": [
    {
     "zh": "(A) 對：問題在缺 α，其他種類的鏈再多也不能代替它。",
     "en": "(A) True: the problem is missing α; other chains cannot replace it."
    },
    {
     "zh": "(B) 錯：文章沒有這樣說，任何基因的轉錄都需要轉錄因子。",
     "en": "(B) False: transcription always needs transcription factors."
    },
    {
     "zh": "(C) 對：HbF＝α<sub>2</sub>γ<sub>2</sub>，沒有 α，γ 再多也組不出正常血紅素。",
     "en": "(C) True: HbF needs α<sub>2</sub>; extra γ alone cannot make it."
    },
    {
     "zh": "(D) 錯：位在不同染色體是事實，但這不是療法無效的原因。",
     "en": "(D) False as a reason: true location, but not why the therapy fails."
    },
    {
     "zh": "(E) 錯：與胺基酸數目無關。",
     "en": "(E) False: length is irrelevant."
    }
   ]
  },
  {
   "id": "q115_07",
   "y": 115,
   "n": 7,
   "multi": true,
   "q": {
    "zh": "中、輕度貧血可以那些方式減緩貧血造成的不適症狀？",
    "en": "In mild or intermediate anaemia, what can ease the symptoms?"
   },
   "opts": [
    {
     "zh": "形成四個γ蛋白鏈的四聚體血紅素",
     "en": "Forming a tetramer of four γ chains"
    },
    {
     "zh": "形成四個β蛋白鏈的四聚體血紅素",
     "en": "Forming a tetramer of four β chains"
    },
    {
     "zh": "HbA2 增加",
     "en": "More HbA2"
    },
    {
     "zh": "HbF 增加",
     "en": "More HbF"
    },
    {
     "zh": "心肺功能鍛鍊",
     "en": "Heart–lung training"
    }
   ],
   "ans": "BCDE",
   "hint": {
    "zh": "文章哪些地方寫了「協助攜帶氧氣」「代償」「鍛鍊」？",
    "en": "Find “help carry oxygen”, “compensate” and “training” in the text."
   },
   "sol": [
    {
     "zh": "(A) 錯：γ 四聚體無法攜帶氧氣。",
     "en": "(A) False: the γ tetramer cannot deliver oxygen."
    },
    {
     "zh": "(B) 對（依文章）：β 四聚體「略可協助攜帶氧氣」。補充：它抓氧太緊、放氧差，幫助很有限。",
     "en": "(B) True per the text (“helps a little”). Extra: it holds oxygen too tightly, so the help is very limited."
    },
    {
     "zh": "(C)(D) 對：乙型以 HbA2、HbF 增加來代償。",
     "en": "(C)(D) True: β thalassaemia compensates with HbA2 and HbF."
    },
    {
     "zh": "(E) 對：甲型輕型患者可靠心肺鍛鍊。",
     "en": "(E) True: mild α cases benefit from training."
    }
   ]
  },
  {
   "id": "q115_08",
   "y": 115,
   "n": 8,
   "multi": true,
   "q": {
    "zh": "已知甲、乙型地中海型貧血為不同基因座的變異，是起源於不同地區。兩類貧血症狀均有輕微的形式，可兼顧生命活與抗瘧疾的特性。這樣的結果具有哪些演化特性？",
    "en": "α and β thalassaemia are variants of different loci that arose in different places; both have mild forms that survive and resist malaria. What does this show about evolution?"
   },
   "opts": [
    {
     "zh": "在瘧疾流行地區因天擇的結果，貧血基因在該地區的族群中比率會增加",
     "en": "Where malaria is common, selection raises the frequency of the gene"
    },
    {
     "zh": "在瘧疾流行地區，天擇會使重症貧血患者活率增加",
     "en": "Where malaria is common, selection raises survival of severe cases"
    },
    {
     "zh": "天擇會選擇症狀較重的基因型式保留貧血基因",
     "en": "Selection keeps the gene through the severer genotypes"
    },
    {
     "zh": "天擇會選擇症狀較輕的基因型式保留貧血基因",
     "en": "Selection keeps the gene through the milder genotypes"
    },
    {
     "zh": "兩類貧血症狀均具有抗瘧疾特性，屬於趨同演化現象(如鯨豚與硬骨魚因活於水域環境，兩者的尾部各由不同來源演化成尾鰭)",
     "en": "Both resist malaria: convergent evolution (like the tail fins of whales and bony fish)"
    }
   ],
   "ans": "ADE",
   "hint": {
    "zh": "誰活得下來又能生小孩？兩種基因的來源一樣嗎？",
    "en": "Who survives and has children? Do the two have the same origin?"
   },
   "sol": [
    {
     "zh": "(A) 對：抗瘧疾的人留下較多後代，基因比例上升。",
     "en": "(A) True: resistant people leave more offspring."
    },
    {
     "zh": "(B)(C) 錯：重症者難以存活與生育，天擇不偏好重症。",
     "en": "(B)(C) False: severe cases rarely survive to reproduce."
    },
    {
     "zh": "(D) 對：輕症者兼顧生存與抗瘧。",
     "en": "(D) True: mild forms combine survival and resistance."
    },
    {
     "zh": "(E) 對：不同基因座、不同起源，得到相似功能。",
     "en": "(E) True: different loci and origins, similar function."
    }
   ]
  }
 ],
 "tab2": [
  {
   "id": "q113_01",
   "y": 113,
   "n": 1,
   "multi": true,
   "q": {
    "zh": "關於 DNA 編輯技術之相關敘述與概念，哪些正確？",
    "en": "Which statements about DNA editing are correct?"
   },
   "opts": [
    {
     "zh": "運用重組DNA技術，利用載體將外源基因送入生物體內表現，就是一種DNA編輯技術",
     "en": "Using a vector to express a foreign gene is a form of DNA editing"
    },
    {
     "zh": "DNA編輯技術相當於更正藍圖，可達到根治疾病的效果",
     "en": "Editing corrects the blueprint and can cure disease"
    },
    {
     "zh": "在2012年以前並沒有DNA編輯相關技術的研發",
     "en": "No DNA editing was developed before 2012"
    },
    {
     "zh": "DNA編輯技術可針對基因加以改變或置換",
     "en": "Editing can change or replace a gene"
    },
    {
     "zh": "DNA編輯技術至今已發展成熟，可依照科學家需求，無限制地進行DNA編輯",
     "en": "Editing is mature and can be used without limits"
    }
   ],
   "ans": "BD",
   "hint": {
    "zh": "文章怎麼描述「編輯」？先定位、剪斷、再插入或移除。",
    "en": "How does the text define editing? Locate, cut, then insert or remove."
   },
   "sol": [
    {
     "zh": "(A) 推算為錯：依文章，編輯要先定位並剪開目標基因；只把外源基因送進去表現是基因轉殖。此項說法可能有爭議。",
     "en": "(A) We judge it false: editing means locating and cutting a target; adding a foreign gene is genetic engineering. This is arguable."
    },
    {
     "zh": "(B) 對：第一段寫要根治最好直接更正藍圖。",
     "en": "(B) True: the first paragraph says so."
    },
    {
     "zh": "(C) 錯：2012 年以前已有 ZFN、TALEN。",
     "en": "(C) False: ZFN and TALEN existed."
    },
    {
     "zh": "(D) 對：剪斷後可插入或移除。",
     "en": "(D) True: after cutting, sequence can be added or removed."
    },
    {
     "zh": "(E) 錯：仍有效率、脫靶、法規與倫理限制。",
     "en": "(E) False: efficiency, off-target, legal and ethical limits remain."
    }
   ],
   "own": true
  },
  {
   "id": "q113_02",
   "y": 113,
   "n": 2,
   "multi": true,
   "q": {
    "zh": "關於 CRISPR/Cas 系統之敘述，哪些正確？",
    "en": "Which statements about CRISPR/Cas are correct?"
   },
   "opts": [
    {
     "zh": "Cas 為一種核酸酶，可用來剪斷 DNA",
     "en": "Cas is a nuclease that can cut DNA"
    },
    {
     "zh": "CRISPR 內具有病毒部分的 DNA 片段",
     "en": "CRISPR holds pieces of virus DNA"
    },
    {
     "zh": "CRISPR/Cas 系統相當於病毒的免疫系統，可用來阻擋細菌的攻擊",
     "en": "It is the immune system of viruses against bacteria"
    },
    {
     "zh": "CRISPR/Cas 系統利用特定蛋白質標定，辨識 DNA 位置後再利用 FokI 核酸酶剪斷要編輯的基因",
     "en": "It marks the site with a special protein and cuts with FokI"
    },
    {
     "zh": "CRISPR/Cas9 系統所需要用到的核酸酶有 8 種，可大幅提升精準度",
     "en": "CRISPR/Cas9 uses eight nucleases for high precision"
    }
   ],
   "ans": "AB",
   "hint": {
    "zh": "誰是誰的免疫系統？FokI 是哪兩種工具在用的？",
    "en": "Whose immune system is it? Which tools use FokI?"
   },
   "sol": [
    {
     "zh": "(A) 對：文章寫 Cas 是一種核酸酶。",
     "en": "(A) True: the text calls Cas a nuclease."
    },
    {
     "zh": "(B) 對：spacer 就是病毒留下的 DNA 片段。",
     "en": "(B) True: spacers are virus DNA."
    },
    {
     "zh": "(C) 錯：講反了，是細菌抵抗病毒。",
     "en": "(C) False: it is bacteria defending against viruses."
    },
    {
     "zh": "(D) 錯：那是 ZFN、TALEN 的做法。",
     "en": "(D) False: that describes ZFN and TALEN."
    },
    {
     "zh": "(E) 錯：需要 8 種的是 Type I、III；Cas9 只要 1 種。",
     "en": "(E) False: Types I and III need eight; Cas9 is one."
    }
   ],
   "own": true
  },
  {
   "id": "q113_03",
   "y": 113,
   "n": 3,
   "multi": false,
   "q": {
    "zh": "CRISPR/Cas9 系統厲害的地方在哪裡？",
    "en": "What is special about CRISPR/Cas9?"
   },
   "opts": [
    {
     "zh": "對於動物細胞內 DNA 之編輯效率高，極適合應用於人體",
     "en": "It edits animal DNA very efficiently and suits human use"
    },
    {
     "zh": "可能治癒多基因遺傳之疾病",
     "en": "It might cure diseases involving many genes"
    },
    {
     "zh": "屬於 type II 的 CRISPR/Cas9，精準度高於 type I、type III",
     "en": "As Type II it is more precise than Types I and III"
    },
    {
     "zh": "可以精準地一次編輯一個基因",
     "en": "It precisely edits one gene at a time"
    }
   ],
   "ans": "B",
   "hint": {
    "zh": "和 ZFN、TALEN 比，文章強調它能一次改幾個基因？",
    "en": "Compared with ZFN and TALEN, how many genes can it change?"
   },
   "sol": [
    {
     "zh": "(A) 錯：文章說用在人類身上效率還太低。",
     "en": "(A) False: efficiency in humans is still low."
    },
    {
     "zh": "(B) 對：可同時編修多個基因，才有機會處理多基因疾病。",
     "en": "(B) True: editing several genes opens that possibility."
    },
    {
     "zh": "(C) 錯：文章只說它需要的 Cas 種類少，沒比較精準度。",
     "en": "(C) False: the text compares the number of Cas proteins, not precision."
    },
    {
     "zh": "(D) 錯：「一次只能改一個」是 ZFN、TALEN 的限制。",
     "en": "(D) False: one-at-a-time is the limit of ZFN and TALEN."
    }
   ],
   "own": true
  },
  {
   "id": "q113_04",
   "y": 113,
   "n": 4,
   "multi": true,
   "q": {
    "zh": "在不違反法規和醫學倫理的前題下，DNA 編輯技術可應用於何處？",
    "en": "Within the law and medical ethics, where can DNA editing be applied?"
   },
   "opts": [
    {
     "zh": "訂製一個高智商的胎兒",
     "en": "Designing a high-IQ baby"
    },
    {
     "zh": "訂製一個不會感染愛滋病的胎兒",
     "en": "Designing a baby immune to HIV"
    },
    {
     "zh": "疾病治療",
     "en": "Treating disease"
    },
    {
     "zh": "開發新藥物",
     "en": "Developing new drugs"
    },
    {
     "zh": "疫苗的研發",
     "en": "Developing vaccines"
    }
   ],
   "ans": "CDE",
   "hint": {
    "zh": "哪些選項是在「訂製嬰兒」？",
    "en": "Which options design a baby?"
   },
   "sol": [
    {
     "zh": "(A)(B) 錯：編輯胚胎來訂製嬰兒，改變會遺傳給後代，違反倫理與法規。",
     "en": "(A)(B) False: designing babies changes the germ line and breaks ethics and law."
    },
    {
     "zh": "(C)(D)(E) 對：治療、藥物與疫苗研發是正當應用。",
     "en": "(C)(D)(E) True: therapy, drugs and vaccines are legitimate."
    }
   ],
   "own": true
  }
 ],
 "tab3": [
  {
   "id": "q113_05",
   "y": 113,
   "n": 5,
   "multi": true,
   "q": {
    "zh": "下列對於淋巴管生成的相關敘述，何者正確？",
    "en": "Which statements about lymphatic growth are correct?"
   },
   "opts": [
    {
     "zh": "脂肪酸 β-氧化作用會被抑制",
     "en": "Fatty acid β-oxidation is inhibited"
    },
    {
     "zh": "代謝物可影響淋巴管生成",
     "en": "Metabolites can affect lymphatic growth"
    },
    {
     "zh": "p300 會在細胞質中影響淋巴管生成基因的表現",
     "en": "p300 affects the genes in the cytoplasm"
    },
    {
     "zh": "LECs 無法進行脂肪酸 β-氧化作用",
     "en": "LECs cannot carry out β-oxidation"
    },
    {
     "zh": "淋巴管太多或太少均有可能造成疾病",
     "en": "Too many or too few lymphatics can cause disease"
    }
   ],
   "ans": "BE",
   "hint": {
    "zh": "組蛋白在細胞的哪裡？",
    "en": "Where in the cell are histones?"
   },
   "sol": [
    {
     "zh": "(A)(D) 錯：LECs 靠 β-氧化發育淋巴管。",
     "en": "(A)(D) False: LECs rely on β-oxidation."
    },
    {
     "zh": "(B) 對：乙醯輔酶 A 這個代謝物影響基因表現。",
     "en": "(B) True: acetyl CoA affects gene expression."
    },
    {
     "zh": "(C) 錯：組蛋白乙醯化發生在細胞核。",
     "en": "(C) False: histone acetylation is in the nucleus."
    },
    {
     "zh": "(E) 對：第一段明寫兩種狀況。",
     "en": "(E) True: the first paragraph says both."
    }
   ],
   "own": true
  },
  {
   "id": "q113_06",
   "y": 113,
   "n": 6,
   "multi": false,
   "q": {
    "zh": "若將 CPT1A 在淋巴管中進行抑制，可能會提升下列何種情況的發生？",
    "en": "If CPT1A is inhibited in lymphatics, what becomes more likely?"
   },
   "opts": [
    {
     "zh": "淋巴水腫的機會",
     "en": "Lymphoedema"
    },
    {
     "zh": "發炎的機會",
     "en": "Inflammation"
    },
    {
     "zh": "p300 基因的表現",
     "en": "Expression of the p300 gene"
    },
    {
     "zh": "乙醯輔酶 A 的產量",
     "en": "Acetyl CoA output"
    }
   ],
   "ans": "A",
   "hint": {
    "zh": "CPT1A 被抑制 → 乙醯輔酶 A 變少 → 淋巴管呢？",
    "en": "Less CPT1A → less acetyl CoA → and the vessels?"
   },
   "sol": [
    {
     "zh": "(A) 對：淋巴管生成不足會導致淋巴水腫。",
     "en": "(A) True: too little growth causes lymphoedema."
    },
    {
     "zh": "(B) 錯：過多生成才和發炎有關。",
     "en": "(B) False: inflammation goes with too much growth."
    },
    {
     "zh": "(C) 錯：文章沒說 CPT1A 控制 p300 基因。",
     "en": "(C) False: nothing links CPT1A to the p300 gene."
    },
    {
     "zh": "(D) 錯：產量會下降。",
     "en": "(D) False: output falls."
    }
   ],
   "own": true
  },
  {
   "id": "q113_07",
   "y": 113,
   "n": 7,
   "multi": true,
   "q": {
    "zh": "將可以表現乙醯輔酶 A 的基因轉殖進入沒有 CPT1A 的 LECs 中，使乙醯輔酶 A 累積，則下列哪些情形可能發生？",
    "en": "LECs lacking CPT1A are given genes that make acetyl CoA accumulate. What may happen?"
   },
   "opts": [
    {
     "zh": "重新再獲得 CPT1A",
     "en": "CPT1A is regained"
    },
    {
     "zh": "提升脂肪酸 β-氧化作用",
     "en": "β-oxidation increases"
    },
    {
     "zh": "提升組蛋白乙醯化",
     "en": "Histone acetylation increases"
    },
    {
     "zh": "增加淋巴管生成基因的表現",
     "en": "Lymphatic genes are expressed more"
    },
    {
     "zh": "抑制 p300 與 PROX1 的交互作用",
     "en": "The p300–PROX1 interaction is inhibited"
    }
   ],
   "ans": "CD",
   "hint": {
    "zh": "補上的是「下游」的產物，上游缺的東西會不會回來？",
    "en": "You supply a downstream product: does the upstream part come back?"
   },
   "sol": [
    {
     "zh": "(A)(B) 錯：補乙醯輔酶 A 不會讓 CPT1A 回來，β-氧化仍缺這個酵素。",
     "en": "(A)(B) False: adding the product does not restore CPT1A or β-oxidation."
    },
    {
     "zh": "(C)(D) 對：p300 有原料可用，乙醯化增加，基因表現上升。",
     "en": "(C)(D) True: p300 gets its supply, so acetylation and expression rise."
    },
    {
     "zh": "(E) 錯：文章沒有這種關係。",
     "en": "(E) False: no such link."
    }
   ],
   "own": true
  },
  {
   "id": "q113_08",
   "y": 113,
   "n": 8,
   "multi": true,
   "q": {
    "zh": "關於 p300 的敘述及相關功能，何者正確？",
    "en": "Which statements about p300 and its function are correct?"
   },
   "opts": [
    {
     "zh": "將輔酶 A 乙醯化，有利乙醯輔酶 A 生合成",
     "en": "It acetylates coenzyme A to make acetyl CoA"
    },
    {
     "zh": "參與脂肪酸 β-氧化作用",
     "en": "It takes part in β-oxidation"
    },
    {
     "zh": "與 PROX1 相互作用將特定區域組蛋白乙醯化",
     "en": "With PROX1 it acetylates histones in specific regions"
    },
    {
     "zh": "促進 CPT1A 的表現，進而增加乙醯輔酶 A 產量",
     "en": "It boosts CPT1A expression and acetyl CoA"
    },
    {
     "zh": "造成淋巴管生成基因的組蛋白乙醯化，進而增加淋巴管生成基因的表現",
     "en": "It acetylates histones at lymphatic genes and raises their expression"
    }
   ],
   "ans": "CE",
   "hint": {
    "zh": "p300 是「用」乙醯輔酶 A 的，還是「做」它的？",
    "en": "Does p300 use acetyl CoA or make it?"
   },
   "sol": [
    {
     "zh": "(A)(B) 錯：p300 是利用乙醯輔酶 A 的酵素。",
     "en": "(A)(B) False: p300 uses acetyl CoA."
    },
    {
     "zh": "(C)(E) 對：文章後半的兩句。",
     "en": "(C)(E) True: stated in the text."
    },
    {
     "zh": "(D) 錯：促進 CPT1A 表現的是 PROX1。",
     "en": "(D) False: it is PROX1 that boosts CPT1A."
    }
   ],
   "own": true
  }
 ],
 "tab4": [
  {
   "id": "q112_02",
   "y": 112,
   "n": 2,
   "multi": false,
   "q": {
    "zh": "下列關於端粒與端粒酶的敘述，何者正確？",
    "en": "Which statement about telomeres and telomerase is correct?"
   },
   "opts": [
    {
     "zh": "不同物種生物之端粒序列與重複數目不一定相同，同種生物不同細胞具有相同的端粒序列與重複數目",
     "en": "Species may differ, but all cells of one organism have the same sequence and number"
    },
    {
     "zh": "人類許多細胞的端粒可隨著分裂次數的增加而逐漸縮短",
     "en": "Telomeres in many human cells shorten with each division"
    },
    {
     "zh": "增加端粒的長度，會造成細胞衰老",
     "en": "Longer telomeres cause senescence"
    },
    {
     "zh": "抑制端粒酶的活性，可以增加細胞的分裂次數",
     "en": "Inhibiting telomerase lets cells divide more"
    }
   ],
   "ans": "B",
   "hint": {
    "zh": "神經組織和皮膜組織的重複次數一樣嗎？",
    "en": "Do nervous and epithelial tissue have the same number?"
   },
   "sol": [
    {
     "zh": "(A) 錯：文章說人體不同組織的重複數目有明顯差異。",
     "en": "(A) False: the numbers differ between tissues."
    },
    {
     "zh": "(B) 對：許多體細胞缺端粒酶，端粒越分越短。",
     "en": "(B) True: many body cells lack telomerase."
    },
    {
     "zh": "(C) 錯：縮短才會衰老。",
     "en": "(C) False: shortening causes senescence."
    },
    {
     "zh": "(D) 錯：抑制端粒酶，端粒更容易用完，分裂次數減少。",
     "en": "(D) False: it would reduce the number of divisions."
    }
   ]
  },
  {
   "id": "q112_03",
   "y": 112,
   "n": 3,
   "multi": false,
   "q": {
    "zh": "下列有關端粒酶與 DNA 聚合酶的敘述，何者正確？",
    "en": "Which statement about telomerase and DNA polymerase is correct?"
   },
   "opts": [
    {
     "zh": "年輕的細胞具有 DNA 聚合酶，老化細胞具有端粒酶",
     "en": "Young cells have DNA polymerase; old cells have telomerase"
    },
    {
     "zh": "所有細胞都具有端粒酶，只有某些細胞具有 DNA 聚合酶",
     "en": "All cells have telomerase; only some have DNA polymerase"
    },
    {
     "zh": "端粒酶和 DNA 聚合酶皆可合成 DNA",
     "en": "Both can synthesise DNA"
    },
    {
     "zh": "端粒酶的成分為 RNA，DNA 聚合酶的成分為蛋白質",
     "en": "Telomerase is made of RNA; DNA polymerase of protein"
    }
   ],
   "ans": "C",
   "hint": {
    "zh": "端粒酶的結構裡有幾種成分？",
    "en": "How many kinds of component does telomerase have?"
   },
   "sol": [
    {
     "zh": "(A)(B) 錯：會分裂的細胞要有 DNA 聚合酶；端粒酶只在部分細胞活躍。",
     "en": "(A)(B) False: dividing cells need DNA polymerase; telomerase is active only in some."
    },
    {
     "zh": "(C) 對：兩者都能合成 DNA，端粒酶用自帶 RNA 當模版。",
     "en": "(C) True: both make DNA; telomerase uses its own RNA template."
    },
    {
     "zh": "(D) 錯：端粒酶是蛋白質加 RNA。",
     "en": "(D) False: telomerase is protein plus RNA."
    }
   ]
  }
 ],
 "tab5": [
  {
   "id": "q111_10",
   "y": 111,
   "n": 10,
   "multi": true,
   "q": {
    "zh": "下列相關敘述，何者正確？",
    "en": "Which statements are correct?"
   },
   "opts": [
    {
     "zh": "已知人體的腎臟會產生較多的紅血球生成素，則此時腎臟細胞的 HIF-1α 為低濃度",
     "en": "When the kidneys make more erythropoietin, their HIF-1α is low"
    },
    {
     "zh": "細胞氧氣充足時，VHL蛋白會與 HIF-1α結合",
     "en": "With enough oxygen, VHL binds HIF-1α"
    },
    {
     "zh": "癌細胞的 HIF-1α濃度應會提高",
     "en": "HIF-1α should be high in cancer cells"
    },
    {
     "zh": "HIF-1α進入細胞核應可促進基因轉錄作用",
     "en": "HIF-1α in the nucleus should promote transcription"
    },
    {
     "zh": "若能發展出標靶藥物進入癌細胞，關閉其與 HIF-1α結合的基因，應有治療效果",
     "en": "A targeted drug that shuts off HIF-1α target genes in cancer cells should help"
    }
   ],
   "ans": "BCDE",
   "hint": {
    "zh": "紅血球生成素什麼時候要多做？看附圖左半的 VHL。",
    "en": "When is more erythropoietin needed? See VHL on the left of the figure."
   },
   "sol": [
    {
     "zh": "(A) 錯：多做紅血球是因為缺氧，缺氧時 HIF-1α 是高濃度。",
     "en": "(A) False: more red cells are needed in hypoxia, when HIF-1α is high."
    },
    {
     "zh": "(B) 對：有氧時 HIF-1α 掛上 −OH，被 VHL 認出。",
     "en": "(B) True: hydroxylated HIF-1α is recognised by VHL."
    },
    {
     "zh": "(C) 對：腫瘤長得快、內部缺氧。",
     "en": "(C) True: fast-growing tumours are short of oxygen."
    },
    {
     "zh": "(D) 對：它啟動缺氧相關基因。",
     "en": "(D) True: it switches genes on."
    },
    {
     "zh": "(E) 對：可阻止血管新生，切斷腫瘤的氧氣供應。",
     "en": "(E) True: it would block new vessels that feed the tumour."
    }
   ]
  }
 ]
};
  Object.values(DATA).flat().forEach(q => { q.tag = tag(q.y, q.n, q.multi); });

  const picked = {}, checked = {};
  function card(q) {
    const sel = picked[q.id] || (picked[q.id] = new Set());
    const done = checked[q.id];
    const multi = /複選/.test(q.tag.zh);
    let h = `<article class="exq" data-id="${q.id}"><div class="exq-tag">${t(q.tag)}</div>`;
    if (q.stem) h += `<p class="exq-stem">${t(q.stem)}</p>`;
    h += `<p>${t(q.q)}</p>`;
    if (q.figure) h += q.figure();
    h += '<div class="exq-opts">' + q.opts.map((o, i) => {
      const L_ = LETTERS[i];
      let cls = sel.has(L_) ? 'sel' : '';
      if (done && q.ans.includes(L_)) cls += ' right';
      else if (done && sel.has(L_)) cls += ' wrong';
      return `<button type="button" class="${cls}" data-opt="${L_}" aria-pressed="${sel.has(L_)}">(${L_}) ${t(o)}</button>`;
    }).join('') + '</div>';
    h += `<button type="button" class="exq-check">${tr(multi ? '對答案（可複選）' : '對答案', multi ? 'Check (multiple)' : 'Check')}</button>`;
    let msg = '';
    if (done) {
      const ok = [...sel].sort().join('') === q.ans;
      msg = ok ? tr('答對了！', 'Correct!') : tr('正確答案：', 'Answer: ') + q.ans.split('').join('、');
    }
    h += `<span class="exq-result" role="status">${msg}</span>`;
    h += `<details><summary>${tr('提示', 'Hint')}</summary><p>${t(q.hint)}</p></details>`;
    h += `<details class="exq-sol"><summary>${tr('看解析', 'Show solution')}</summary>`;
    h += '<ol>' + q.sol.map(s => `<li>${t(s)}</li>`).join('') + `</ol><p class="exq-hint">${t(q.own ? OWN : OFFICIAL)}</p></details></article>`;
    return h;
  }

  const find = id => Object.values(DATA).flat().find(q => q.id === id);
  function render() {
    Object.entries(DATA).forEach(([tab, list]) => {
      const host = document.getElementById('exam-' + tab);
      if (!host) return;
      const open = [...host.querySelectorAll('details')].map(d => d.open);
      host.innerHTML = `<h3>${tr('歷屆試題解析｜臺中一中科學班', 'Past exams · Taichung First Senior High science class')}</h3><p class="exq-hint">${tr('先選答案按「對答案」，再展開解析。', 'Choose, press Check, then open the solution.')}</p>` + (GROUP[tab] ? GROUP[tab]() : '') + list.map(card).join('');
      host.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    });
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.exq button');
    if (!btn) return;
    const id = btn.closest('.exq').dataset.id, q = find(id);
    if (!q) return;
    const sel = picked[id];
    if (btn.dataset.opt) {
      const o = btn.dataset.opt;
      if (!/複選/.test(q.tag.zh)) { sel.clear(); sel.add(o); } else if (sel.has(o)) sel.delete(o); else sel.add(o);
      checked[id] = false;
    } else if (btn.classList.contains('exq-check')) {
      if (!sel.size) return;
      checked[id] = true;
    }
    const art = btn.closest('.exq'), open = [...art.querySelectorAll('details')].map(d => d.open);
    const box = document.createElement('div');
    box.innerHTML = card(q);
    const next = box.firstElementChild;
    next.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    art.replaceWith(next);
  });
  document.addEventListener('langchange', render);
  window.HSB13Exam = {data: DATA, render};
  render();
})();
