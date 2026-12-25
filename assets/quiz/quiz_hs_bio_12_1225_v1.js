// 生2 DNA 到蛋白質：每分頁 3 題原創隨堂練習（共 15 題）；選項順序由測驗元件打散。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  /* q(題幹, 四個選項 [中,英], 正解序號, 解說, 提示) */
  const q = (z, e, o, key, wz, we, hz, he) => Q(P(z, e), o.map(([a, b]) => P(a, b === undefined ? a : b)), key, P(wz, we), P(hz, he));

  addStatic('hs_bio_12', {
    '#tab1': [
      q('某雙股 DNA 中 A 占 30%，G 占多少？', 'In a double-stranded DNA, A is 30%. What is G?',
        [['20%'], ['30%'], ['40%'], ['70%']], 0,
        'A＝T＝30%，剩下 40% 由 G、C 平分。', 'A = T = 30%, so G and C share the other 40%.',
        '哪兩種鹼基的量會相等？', 'Which bases occur in equal amounts?'),
      q('一股為 5′-ATGCC-3′，互補股寫成 5′→3′ 是？', 'One strand is 5′-ATGCC-3′. Its partner, written 5′→3′, is?',
        [['5′-GGCAT-3′'], ['5′-TACGG-3′'], ['5′-ATGCC-3′'], ['5′-CCGTA-3′']], 0,
        '兩股反向：先配對得 3′-TACGG-5′，再倒過來讀。', 'Pair to get 3′-TACGG-5′, then read it backwards.',
        '別忘了兩股方向相反。', 'Remember the strands run opposite ways.'),
      q('長度相同的雙股 DNA，哪一段的氫鍵最多？', 'Equal-length DNA pieces: which has the most hydrogen bonds?',
        [['G、C 比例高的', 'the one rich in G and C'], ['A、T 比例高的', 'the one rich in A and T'], ['A、G 比例高的', 'the one rich in A and G'], ['C、T 比例高的', 'the one rich in C and T']], 0,
        'G–C 有 3 條氫鍵，比 A–T 多一個。', 'A G–C pair has 3 hydrogen bonds, one more than A–T.',
        '兩種配對各有幾個氫鍵？', 'How many bonds does each pair have?')
    ],
    '#tab2': [
      q('半保留複製後，每個新的 DNA 分子含有？', 'After semiconservative copying, each new DNA holds?',
        [['兩股都是舊的', 'two old strands'], ['舊股新股各一', 'one of each age'], ['兩股都是新的', 'two new strands'], ['每股新舊交錯', 'patched strands']], 1,
        '兩股舊股分開，各自當範本。', 'The old strands separate and each serves as a template.',
        '名字裡的「半」指什麼？', 'What does “semi” refer to?'),
      q('¹⁵N 的 DNA 在 ¹⁴N 中複製 3 代，含 ¹⁵N 的分子占多少？', '¹⁵N DNA copies 3 times in ¹⁴N. What share still holds ¹⁵N?',
        [['1/2'], ['1/4'], ['1/8'], ['3/4']], 1,
        '共 8 個分子，只有 2 個帶著原本的舊股。', 'Of 8 molecules, only 2 carry an original strand.',
        '原本的舊股一共有幾條？', 'How many original strands are there?'),
      q('哪一代的結果可以排除「保留式複製」？', 'Which result rules out conservative copying?',
        [['第 0 代只有重帶', 'generation 0: heavy only'], ['第 1 代只有中帶', 'generation 1: middle only'], ['第 2 代仍有輕帶', 'generation 2: a light band'], ['第 3 代輕帶很多', 'generation 3: much light']], 1,
        '保留式在第 1 代會是一重一輕兩條帶。', 'Conservative copying predicts a heavy and a light band at generation 1.',
        '三種假說從哪一代開始不同？', 'When do the hypotheses first disagree?')
    ],
    '#tab3': [
      q('模板股為 3′-TACGGA-5′，轉錄出的 mRNA 是？', 'The template is 3′-TACGGA-5′. The mRNA is?',
        [['5′-ATGCCT-3′'], ['5′-UACGGA-3′'], ['5′-AUGCCU-3′'], ['5′-UCCGUA-3′']], 2,
        '依配對規則抄寫，RNA 用 U 代替 T。', 'Follow base pairing; RNA uses U instead of T.',
        'RNA 裡沒有哪一種鹼基？', 'Which base does RNA lack?'),
      q('真核細胞的 mRNA 出核前，通常會剪掉什麼？', 'Before leaving the nucleus, eukaryotic RNA usually loses?',
        [['外顯子', 'exons'], ['啟動子', 'genes'], ['內含子', 'intron'], ['密碼子', 'codons']], 2,
        '內含子剪掉，外顯子接在一起。', 'Introns are removed and exons are joined.',
        '留下來表現的是哪一段？', 'Which parts are kept?'),
      q('關於 RNA 聚合酶的敘述，何者正確？', 'Which statement about RNA polymerase is right?',
        [['把兩股 DNA 都抄一遍', 'copies both DNA strands'], ['在核糖體上合成蛋白', 'makes protein directly'], ['依照模板股合成 RNA', 'makes RNA on a template'], ['用去氧核苷酸當原料', 'uses DNA nucleotides']], 2,
        '它只讀模板股，原料是核糖核苷酸。', 'It reads the template strand and uses RNA nucleotides.',
        '轉錄的產物是哪一種核酸？', 'Which nucleic acid does transcription make?')
    ],
    '#tab4': [
      q('一段 mRNA 編碼區有 303 個鹼基（含終止密碼子），蛋白質有幾個胺基酸？', 'A coding region has 303 bases, stop codon included. How many amino acids?',
        [['101 個', '101'], ['302 個', '302'], ['303 個', '303'], ['100 個', '100']], 3,
        '101 個密碼子中，最後 1 個只代表停止。', 'Of 101 codons, the last only means stop.',
        '終止密碼子會帶胺基酸嗎？', 'Does a stop codon carry an amino acid?'),
      q('密碼子是 5′-GCU-3′，配對的反密碼子是？', 'Which anticodon pairs with codon 5′-GCU-3′?',
        [['5′-GCU-3′'], ['5′-CGA-3′'], ['5′-UCG-3′'], ['3′-CGA-5′']], 3,
        '反向配對：G 配 C、C 配 G、U 配 A。', 'Antiparallel pairing: G–C, C–G, U–A.',
        '注意 3′、5′ 的方向。', 'Watch the 3′ and 5′ ends.'),
      q('少了一個鹼基常比換掉一個嚴重，主要原因是？', 'Why is losing one base often worse than swapping one?',
        [['整條 DNA 斷掉', 'the whole DNA breaks'], ['核糖體無法結合', 'no ribosome can bind'], ['胺基酸種類變少', 'amino acids run out'], ['之後讀框全移位', 'the frame is shifted']], 3,
        '之後每一組三個字母都換了分法。', 'Every later group of three is regrouped.',
        '三個一組讀，少一個會怎樣？', 'What happens to groups of three?')
    ],
    '#tab5': [
      q('肝細胞會做白蛋白、肌肉細胞不會，最主要因為？', 'Liver cells make albumin but muscle cells do not, mainly because?',
        [['表現的基因不同', 'other genes are used'], ['肌肉少了該基因', 'muscle lost the gene'], ['遺傳密碼不相同', 'their codons differ'], ['核糖體種類不同', 'ribosomes are unlike']], 0,
        '兩者基因幾乎相同，開關狀態不同。', 'Their genes are almost identical; the switches differ.',
        '兩種細胞的 DNA 差很多嗎？', 'Is their DNA very different?'),
      q('組蛋白乙醯化增加，通常會使該區域的基因？', 'More histone acetylation in a region usually makes its genes?',
        [['較容易轉錄', 'easier to transcribe'], ['完全被刪除', 'deleted entirely'], ['改變鹼基序列', 'change base sequence'], ['停止被複製', 'stop being copied']], 0,
        '染色質變鬆，轉錄因子與酵素較好接近。', 'Looser chromatin lets factors and enzymes reach the DNA.',
        '變鬆和變緊，哪個好讀？', 'Which is easier to read, loose or tight?'),
      q('某細胞的 VHL 失去功能，在氧氣充足時會怎樣？', 'A cell loses working VHL. With enough oxygen, what happens?',
        [['HIF-1α 累積起來', 'HIF-1α accumulates'], ['HIF-1α 停止製造', 'HIF-1α is not made'], ['缺氧基因全部關閉', 'hypoxia genes stop'], ['氧氣從此進不了細胞', 'oxygen stays out']], 0,
        'VHL 認不出 HIF-1α，它就不會被分解。', 'Without VHL recognising it, HIF-1α is not destroyed.',
        'VHL 原本負責哪一步？', 'What is VHL’s job?')
    ]
  });
})();
