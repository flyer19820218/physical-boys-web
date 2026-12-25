/* 化12 電池、電解與電鍍｜隨堂選擇題 */
(()=>{'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  const q=(zh,en,oz,oe,hz,he,sz,se)=>Q(P(zh,en),oz.map((z,i)=>P(z,oe[i])),0,P(sz,se),P(hz,he));
  const s=a=>[a,a];
  addStatic('hs_chem_23',{
    '#tab1':[
      q('已知 E°：Ag⁺/Ag = +0.80 V、Cu²⁺/Cu = +0.34 V。銅銀電池的電壓是多少？','Given E°: Ag⁺/Ag = +0.80 V, Cu²⁺/Cu = +0.34 V. What is the voltage of a Cu–Ag cell?',
        ...s(['0.46 V','1.14 V','1.26 V','0.34 V']),
        '陰極減陽極，兩個都用還原電位。','Cathode minus anode, both as reduction potentials.',
        '0.80 − 0.34 = 0.46 V。銀的係數乘 2 時，電位不乘。','0.80 − 0.34 = 0.46 V. Doubling the silver half-reaction does not double E°.'),
      q('下列哪一種離子最容易得到電子？','Which ion gains electrons most readily?',
        ...s(['Ag⁺','Na⁺','Zn²⁺','Fe²⁺']),
        '還原電位越大，越容易得電子。','The larger the reduction potential, the more readily it is reduced.',
        'Ag⁺ 的 E° 為 +0.80 V，是四者中最大的。','Ag⁺ has E° = +0.80 V, the largest of the four.'),
      q('標準氫電極在電位表上的角色是什麼？','What is the role of the standard hydrogen electrode?',
        ['0 V 的比較基準','電壓固定最大的陰極','專門提供電子的電源','永遠固定當作的陽極'],['The 0 V reference point','The highest-voltage cathode','The supply of all electrons','The anode in every cell'],
        '單一半電池的電位量不出來，要有比較對象。','A single half-cell cannot be measured alone.',
        '規定標準氫電極 E° = 0.00 V，其他半反應都和它比較。','It is defined as 0.00 V and every other half-reaction is compared with it.')
    ],
    '#sub-dry':[
      q('乾電池放電時，被氧化的物質是哪一個？','Which substance is oxidised when a dry cell discharges?',
        ...s(['Zn','C','MnO₂','NH₄⁺']),
        '找誰的氧化數上升。','Look for the rising oxidation number.',
        'Zn → Zn²⁺ + 2e⁻，鋅殼是陽極。','Zn → Zn²⁺ + 2e⁻: the zinc can is the anode.'),
      q('乾電池中央的碳棒主要功能是什麼？','What is the carbon rod of a dry cell mainly for?',
        ['傳導電子的惰性電極','當作燃料慢慢燒掉','當作電解質溶進糊中','當作氧化劑得到電子'],['An inert conductor of electrons','A fuel that slowly burns away','An electrolyte that dissolves','An oxidiser that gains electrons'],
        '它在反應前後有沒有改變？','Does it change during the reaction?',
        '碳棒只把電子帶進來，得電子的是 MnO₂。','It only carries electrons in; MnO₂ is what gains them.')
    ],
    '#sub-lead':[
      q('鉛蓄電池放電時，下列敘述何者正確？','Which is true while a lead-acid battery discharges?',
        ['兩極質量都增加','兩極質量都減少','硫酸濃度變大','PbO₂ 極是陽極'],['Both electrodes gain mass','Both electrodes lose mass','The acid gets more concentrated','The PbO₂ electrode is the anode'],
        '看兩極的產物是不是固體。','Are the products at both plates solids?',
        '兩極都生成 PbSO₄ 固體附著在板上，硫酸被消耗。','Solid PbSO₄ forms on both plates and the acid is used up.'),
      q('鉛蓄電池充電時，外加電源的正極應接哪裡？','When charging, where does the supply\'s positive terminal go?',
        ['PbO₂ 正極板','Pb 負極板','硫酸溶液正中央處','兩板間隔膜'],['The PbO₂ plate','The Pb plate','The acid itself','The separator'],
        '充電是把放電的反應倒過來。','Charging runs discharge backwards.',
        '正接正、負接負，PbSO₄ 才會變回 PbO₂ 和 Pb。','Positive to positive turns PbSO₄ back into PbO₂ and Pb.')
    ],
    '#tab3':[
      q('用石墨棒電解硫酸銅溶液，陽極產生什麼？','Electrolysing CuSO₄ with graphite rods, what forms at the anode?',
        ...s(['O₂','H₂','Cu','SO₂']),
        '陽極發生氧化，硫酸根不反應。','Oxidation happens at the anode; sulfate does not react.',
        '2H₂O → O₂ + 4H⁺ + 4e⁻，溶液同時變酸。','2H₂O → O₂ + 4H⁺ + 4e⁻, and the solution turns acidic.'),
      q('電解濃食鹽水時，陰極附近的溶液會如何？','In electrolysing brine, what happens near the cathode?',
        ['變成鹼性','變成酸性','析出金屬鈉','變成藍紫色'],['It turns basic','It turns acidic','It gains sodium','It turns blue'],
        '鈉離子在水中很難得到電子。','Sodium ions hardly gain electrons in water.',
        '2H₂O + 2e⁻ → H₂ + 2OH⁻，所以陰極區變鹼。','2H₂O + 2e⁻ → H₂ + 2OH⁻ makes the cathode region basic.'),
      q('用銅棒當兩極電解硫酸銅，溶液顏色如何變化？','With copper rods in CuSO₄, how does the colour change?',
        ['大致不變','越來越淡','越來越深','變黃褐色'],['It stays the same','It turns paler','It slowly darkens','It turns brown'],
        '比較陽極溶出和陰極析出的銅。','Compare copper dissolving and depositing.',
        '陽極溶多少、陰極析多少，Cu²⁺ 濃度不變。','As much copper dissolves as deposits, so [Cu²⁺] stays.')
    ],
    '#tab4':[
      q('以 2.0 A 通電 965 秒，通過的電子是幾莫耳？','2.0 A flows for 965 s. How many moles of electrons pass?',
        ...s(['0.020 mol','0.010 mol','0.040 mol','2.0 mol']),
        '先算庫侖數再除以 96500。','Find coulombs, then divide by 96500.',
        'Q = 2.0 × 965 = 1930 C，1930 ÷ 96500 = 0.020 mol。','Q = 2.0 × 965 = 1930 C and 1930 ÷ 96500 = 0.020 mol.'),
      q('通過 0.20 mol 電子，最多析出幾莫耳銅？','0.20 mol e⁻ passes. How many moles of copper deposit?',
        ...s(['0.10 mol','0.20 mol','0.40 mol','0.05 mol']),
        '銅離子帶幾個正電荷？','What is the charge on a copper ion?',
        'Cu²⁺ + 2e⁻ → Cu，所以 0.20 ÷ 2 = 0.10 mol。','Cu²⁺ + 2e⁻ → Cu gives 0.20 ÷ 2 = 0.10 mol.'),
      q('AgNO₃ 與 CuSO₄ 兩槽串聯，析出 Ag 與 Cu 的莫耳數比為何？','AgNO₃ and CuSO₄ cells are in series. What is mol Ag : mol Cu?',
        ...s(['2 : 1','1 : 1','1 : 2','4 : 1']),
        '兩槽通過的電子一樣多。','Both cells pass the same electrons.',
        '每 2 mol 電子得 2 mol Ag、1 mol Cu。','Two moles of electrons give 2 mol Ag or 1 mol Cu.')
    ],
    '#tab5':[
      q('要在鐵湯匙上鍍銀，鐵湯匙應接哪一極？','To silver-plate an iron spoon, where should the spoon go?',
        ['接負極當陰極','接正極當陽極','不用接電源','接哪一極都可以'],['Negative terminal, as cathode','Positive terminal, as anode','It needs no power supply','Either terminal will work fine'],
        '金屬離子要在它表面得電子。','Metal ions must gain electrons on its surface.',
        'Ag⁺ + e⁻ → Ag 是還原反應，發生在陰極。','Ag⁺ + e⁻ → Ag is a reduction and happens at the cathode.'),
      q('鍍鋅鐵皮刮破後，先被氧化的是哪一個？','When galvanised iron is scratched, what is oxidised first?',
        ...[['鋅','鐵','鉛','金'],['Zinc','Iron','Lead','Gold']],
        '比較兩者的還原電位。','Compare their reduction potentials.',
        '鋅的 E° 比鐵更負，較容易失去電子。','Zinc has the more negative E°, so it loses electrons first.'),
      q('通過 0.040 mol 電子，最多可鍍上多少鋅？（Zn = 65.4）','0.040 mol e⁻ passes. How much zinc can be plated? (Zn = 65.4)',
        ...s(['1.31 g','2.62 g','0.65 g','65.4 g']),
        '每個鋅離子需要 2 個電子。','Each zinc ion needs two electrons.',
        '0.040 ÷ 2 = 0.020 mol，0.020 × 65.4 = 1.31 g。','0.040 ÷ 2 = 0.020 mol and 0.020 × 65.4 = 1.31 g.')
    ]
  });
})();
