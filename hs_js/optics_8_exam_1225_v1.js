/* 物10 幾何光學（面鏡與透鏡）：臺中一中科學班考題解析卡。介面沿用化2／物2 樣板。
   考題附圖裁自原卷切圖，去浮水印後改為粉筆色（assets/optics_8/）。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own.');
  const FIG = (name, w, zh, en) => `<img class="exq-fig" src="assets/optics_8/${name}.png?v=20261225" style="max-width:${w}px" alt="${lang() === 'zh' ? zh : en}">`;

  const DATA = {
    tab1: [{
      id: '114-06', tag: L('114 學年度｜物理科第 6 題', '114 · Physics Q6'), ans: 'A', grid: 3,
      q: L('一般的汽車都會有三個後照鏡，一個在駕駛座與副駕駛座之間，另外兩個分別在車外兩側。若仔細看車外兩側的後照鏡，時常會發現鏡面上有「物體實際距離較鏡中所顯示的近」的字樣，是因為一般的後照鏡為了能呈現較大範圍的像，通常使用哪一種鏡子？',
        'Cars have mirrors inside and on both sides. The side mirrors often say “objects are closer than they appear”. To show a wider view, which kind of mirror is normally used?'),
      opts: [L('凸面鏡', 'convex mirror'), L('凹面鏡', 'concave mirror'), L('凸透鏡', 'convex lens'), L('凹透鏡', 'concave lens'), L('平面鏡', 'plane mirror')],
      hint: L('要看得廣，像必須縮小。哪一種「面鏡」永遠成縮小正立像？', 'A wide view needs a smaller image. Which mirror always gives an upright, reduced image?'),
      sol: [
        L('後照鏡靠反射成像，所以是面鏡，不是透鏡。', 'A rear-view mirror works by reflection, so it is a mirror, not a lens.'),
        L('凸面鏡成正立縮小虛像，視野比平面鏡大；像較小，讓人覺得物體比較遠。故選 <b>A</b>。', 'A convex mirror gives an upright, reduced virtual image with a wider field; the small image looks farther away. Choose <b>A</b>.')]
    }],
    tab2: [{
      id: '115-10', tag: L('115 學年度｜物理科第 10 題（多選）', '115 · Physics Q10 (multiple)'), ans: 'CD',
      q: L('有關透鏡的特性，下列敘述哪些正確？', 'Which statements about lenses are correct?'),
      opts: [L('虛像是指成像為正立的像', 'A virtual image means an upright image.'),
        L('實像是指成像為正立的像', 'A real image means an upright image.'),
        L('理想薄透鏡的兩焦距大小相同', 'An ideal thin lens has two focal lengths of equal size.'),
        L('若有一片理想薄凸透鏡，將物體離焦點越近其成像會越大', 'For an ideal thin convex lens, the closer the object is to the focus, the larger the image.'),
        L('凹凸透鏡是指同時具有凹透鏡及凸透鏡特性的透鏡', 'A concavo-convex lens has the properties of both a concave and a convex lens.')],
      hint: L('「虛像」「實像」是用什麼來定義的？', 'What defines a real or a virtual image?'),
      sol: [
        L('實像由光線實際會聚而成，虛像由反向延長線相交而成；正立、倒立不是定義。(A)、(B) 錯。', 'A real image is where rays actually meet; a virtual one where their backward extensions meet. (A), (B) are wrong.'),
        L('兩側介質相同的理想薄透鏡，兩焦距相等。(C) 對。', 'With the same medium on both sides the two focal lengths are equal. (C) is right.'),
        L('放大率大小 = f／|p − f|，p 愈接近 f 愈大。(D) 對。', 'The size of the magnification is f/|p − f|, growing as p approaches f. (D) is right.'),
        L('凹凸透鏡是指兩面的形狀一凹一凸，整片只會是會聚或發散其中一種。故選 <b>C、D</b>。', 'Concavo-convex describes the two surfaces; the lens is either converging or diverging. Choose <b>C and D</b>.')]
    }, {
      id: '111-02', tag: L('111 學年度｜物理科第 2 題', '111 · Physics Q2'), ans: 'C',
      figure: () => FIG('q111_02', 620, '下半凸透鏡、物點 o 與 p、候選像點 a、b、c、d 與眼睛', 'lower half of a convex lens with points o, p, a, b, c, d and the eye'),
      q: L('將一直徑 8 cm 的圓形凸透鏡，截去上半部，而將下半部豎立起來，如圖。今將一小物體置於「在距離透鏡一倍焦距以內、較透鏡底端高 2 cm」之 o 點處，同時由透鏡另一側之等高處，來望向此物體，則將見其像可能位於何處？',
        'The upper half of an 8 cm convex lens is cut off and the lower half stands upright, as shown. A small object sits at o, inside one focal length and 2 cm above the bottom of the lens. Looking from the other side at the same height, where can its image be?'),
      opts: [same('a'), same('b'), same('c'), same('d'), L('看不到像', 'no image is seen')],
      hint: L('切掉一半後，原本的主軸在哪裡？o 在主軸上方還是下方？', 'Where is the principal axis of the half lens? Is o above or below it?'),
      sol: [
        L('半片透鏡的光心仍在原本圓心，也就是下半片的最上緣；o 在主軸下方 2 cm。', 'The optical centre is at the top edge of the remaining half, so o is 2 cm below the axis.'),
        L('物距小於焦距，成正立放大虛像：像比物離透鏡更遠，離主軸也更遠。', 'Inside the focal length the image is virtual, upright and magnified: farther from the lens and from the axis.'),
        L('所以像在 o 的左下方，即 c 點。故選 <b>C</b>。', 'So it lies lower left of o, at c. Choose <b>C</b>.')]
    }, {
      id: '111-03', tag: L('111 學年度｜物理科第 3 題', '111 · Physics Q3'), ans: 'A',
      stem: L('承第 2 題。', 'Following Q2.'),
      figure: () => FIG('q111_02', 620, '下半凸透鏡、物點 o 與 p、候選像點 a、b、c、d 與眼睛', 'lower half of a convex lens with points o, p, a, b, c, d and the eye'),
      q: L('若將小物體改置於 p 點，由同一處望向此物體，則將見其像可能位於何處？', 'The object is moved to p and viewed from the same place. Where can its image be?'),
      opts: [same('a'), same('b'), same('c'), same('d'), L('看不到像', 'no image is seen')],
      hint: L('p 在主軸的哪一側？再檢查眼睛到像點的連線有沒有穿過透鏡。', 'Which side of the axis is p? Then check that the line from the eye to the image passes through the lens.'),
      sol: [
        L('p 在主軸上方，虛像仍在主軸上方，而且更高、更遠，位置是 a。', 'p is above the axis, so the virtual image is also above it, higher and farther: a.'),
        L('眼睛看向 a 的視線剛好通過下半透鏡靠近上緣處，所以看得到。故選 <b>A</b>。', 'The line of sight from the eye to a still passes through the half lens near its top, so it is visible. Choose <b>A</b>.')]
    }],
    tab3: [{
      id: '114-07', tag: L('114 學年度｜物理科第 7 題', '114 · Physics Q7'), ans: 'B',
      figure: () => FIG('q114_07', 500, '凸透鏡中央切除一小部分，物體 P 在焦點 F 外', 'convex lens with a central strip removed, object P beyond the focus F'),
      q: L('在凸透鏡主軸上放置一物體 P，物距大於焦距。若將透鏡沿平行主軸且上下對稱的方式切除一小部分，如圖中斜線部分，再把上下半截透鏡向原主軸位置合攏。成像情況與原成像相比，下列何者正確？',
        'An object P is on the principal axis of a convex lens, farther than the focal length. A thin central strip parallel to the axis (hatched) is removed and the two halves are pushed together. Compared with the original image, which is correct?'),
      opts: [L('成兩個像，上半截透鏡 A 的成像點往上移，下半截透鏡 B 的成像點往下移', 'Two images: A’s moves up, B’s moves down.'),
        L('成兩個像，上半截透鏡 A 的成像點往下移，下半截透鏡 B 的成像點往上移', 'Two images: A’s moves down, B’s moves up.'),
        L('沒有影響，仍成像在原位置', 'No effect; the image stays put.'),
        L('仍成一個像在主軸上，但不在原位置上', 'Still one image on the axis, but elsewhere.'),
        L('不能成像', 'No image is formed.')],
      hint: L('每半片透鏡都有自己的光心。合攏後，上半片的光心移到哪裡？', 'Each half keeps its own optical centre. Where does the upper one go?'),
      sol: [
        L('上半片往下移，它的光心跑到原主軸下方；下半片的光心跑到原主軸上方。', 'The upper half moves down, so its optical centre drops below the old axis; the lower one’s rises above it.'),
        L('P 對上半片而言在主軸上方，成倒立實像，像落在它的主軸下方，比原像點更低。', 'P is above the upper half’s axis, so its real, inverted image is below that axis, lower than before.'),
        L('下半片相反，像往上移。兩個像，故選 <b>B</b>。', 'The lower half does the opposite. Two images: <b>B</b>.')]
    }],
    tab4: [{
      id: '112-04', tag: L('112 學年度｜物理科第 4 題', '112 · Physics Q4'), ans: 'D', grid: 2,
      figure: () => FIG('q112_04_stem', 460, '基準圖：空氣中的塑膠平凸透鏡使平行光會聚', 'reference: plastic plano-convex lens in air converging parallel light'),
      q: L('當光線由環境射入透鏡，或由透鏡射出至環境，因光速的變化使光線偏折，達成會聚光線或發散光線的功能。若一束光線由空氣進入塑膠透鏡再回到空氣，其光路徑如圖所示。已知介質中光速快慢順序為：空氣＞水＞塑膠＞玻璃，且<b>以上圖為基準</b>，則下列何者正確？',
        'Light bends on entering or leaving a lens because its speed changes. The figure shows the path through a plastic lens in air. Light speed: air > water > plastic > glass. <b>Using this figure as the reference</b>, which diagram is correct?'),
      opts: ['a', 'b', 'c', 'd', 'e'].map(k => ({get zh() { return FIG('q112_04_' + k, 420, '光路圖 ' + k.toUpperCase(), 'ray diagram ' + k.toUpperCase()); }, get en() { return this.zh; }})),
      hint: L('先判斷「透鏡裡的光比外面快還是慢」，再看形狀；最後和基準圖比偏折多寡。', 'Is light faster inside the lens than outside? Then look at the shape, and compare how strongly it bends.'),
      sol: [
        L('凸形且鏡內光速較慢 → 會聚；鏡內光速較快則效果相反。(A) 水透鏡在玻璃中、(E) 空氣透鏡在塑膠中都應發散，圖卻會聚。', 'A convex shape converges when light is slower inside, and the reverse when faster. (A) water in glass and (E) air in plastic should diverge.'),
        L('(C) 凹形透鏡但鏡內（塑膠）比外面（玻璃）快，應會聚，圖卻發散。', '(C) is concave but light is faster inside (plastic in glass), so it should converge; the figure diverges.'),
        L('(B) 水與塑膠光速差距比空氣與塑膠小，偏折應較弱、焦點較遠，圖卻更近。', '(B) The speed contrast water–plastic is smaller than air–plastic, so the focus should be farther, not nearer.'),
        L('(D) 玻璃中光速更慢、弧面也更彎，會聚更強、焦點更近。故選 <b>D</b>。', '(D) Glass slows light more and the surface is more curved, so it focuses more strongly. Choose <b>D</b>.')]
    }]
  };

  const CSS = `
  .scx{margin-top:22px;border:2px solid var(--rule-color);border-radius:12px;background:rgba(9,20,16,.34);padding:18px 22px;font-size:22px;line-height:1.75;overflow-wrap:anywhere;text-align:left}
  .scx>h3{margin:0 0 8px;font-size:28px;color:var(--chalk-yellow,#ffe066)}
  .scx b{color:var(--chalk-yellow,#ffe066)}
  .scx .exq-hint{color:var(--chalk-muted,#a3b8b0);margin:8px 0;font-size:22px}
  .scx .exq{border-top:2px dashed var(--rule-color);padding:18px 0 10px}
  .scx .exq p{margin:10px 0;font-size:22px}
  .scx .exq li{font-size:22px}
  .scx .exq-tag{display:inline-block;font-weight:700;background:#c084fc;color:#11261f;border-radius:16px;padding:1px 14px}
  .scx .exq-stem{border-left:4px solid var(--chalk-teal,#4dd2ff);padding-left:14px}
  .scx .exq-opts{display:grid;gap:8px;margin:12px 0}
  .scx .exq button{font:700 22px/1.6 'Noto Sans TC','JetBrains Mono',sans-serif;min-height:46px;border-radius:10px;border:2px solid var(--rule-color);background:transparent;color:var(--chalk-white,#f6f3ea);text-align:left;padding:6px 16px;cursor:pointer;touch-action:manipulation}
  .scx .exq button.sel{border-color:var(--chalk-yellow,#ffe066);background:rgba(255,224,102,.16)}
  .scx .exq button.right{border-color:var(--chalk-green,#33cc99);background:rgba(51,204,153,.22)}
  .scx .exq button.wrong{border-color:var(--chalk-coral,#ff8040);background:rgba(255,128,64,.2)}
  .scx .exq button.exq-check{border-color:var(--chalk-teal,#4dd2ff);color:var(--chalk-teal,#4dd2ff);text-align:center}
  .scx .exq-result{display:inline-block;margin-left:14px;font-weight:700;color:var(--chalk-yellow,#ffe066)}
  .scx .exq summary{color:var(--chalk-yellow,#ffe066);font-weight:700;min-height:44px;padding:5px 0;cursor:pointer;font-size:22px}
  .scx .exq ol{padding-inline-start:1.4em}
  .scx img.exq-fig{display:block;width:100%;height:auto;margin:12px auto}
  .scx .exq-opts.exq-g3{grid-template-columns:repeat(3,minmax(0,1fr))}
  .scx .exq-opts.exq-g2{grid-template-columns:repeat(2,minmax(0,1fr))}
  .scx .exq-table{border-collapse:collapse;margin:10px auto;max-width:100%;font-size:22px}
  .scx .exq-table th,.scx .exq-table td{border:2px solid var(--rule-color);padding:4px 14px;text-align:center}
  .scx .exq-table caption{color:var(--chalk-teal,#4dd2ff);font-weight:700;padding:4px}
  @media(max-width:640px){.scx{padding:14px 12px}.scx .exq-result{display:block;margin:6px 0}.scx .exq-opts.exq-g3,.scx .exq-opts.exq-g2{grid-template-columns:minmax(0,1fr)}}`;

  const picked = {}, checked = {};
  const lang = () => (/^en/i.test(document.documentElement.lang) ? 'en' : 'zh');
  const word = (zh, en) => (lang() === 'en' ? en : zh);
  const t = o => o[lang()];

  function card(q) {
    const sel = picked[q.id] || (picked[q.id] = new Set());
    const done = checked[q.id];
    const multi = q.ans.length > 1;
    let h = `<article class="exq" data-id="${q.id}"><div class="exq-tag">${t(q.tag)}</div>`;
    if (q.stem) h += `<p class="exq-stem">${t(q.stem)}</p>`;
    if (q.extra) h += q.extra();
    if (q.figure) h += q.figure();
    h += `<p>${t(q.q)}</p><div class="exq-opts${q.grid ? ' exq-g' + q.grid : ''}">` + q.opts.map((o, i) => {
      const letter = LETTERS[i];
      let cls = sel.has(letter) ? 'sel' : '';
      if (done && q.ans.includes(letter)) cls += ' right';
      else if (done && sel.has(letter)) cls += ' wrong';
      return `<button type="button" class="${cls}" data-opt="${letter}" aria-pressed="${sel.has(letter)}">(${letter}) ${t(o)}</button>`;
    }).join('') + '</div>';
    h += `<button type="button" class="exq-check">${word(multi ? '對答案（可複選）' : '對答案', multi ? 'Check (multiple)' : 'Check')}</button>`;
    let msg = '';
    if (done) {
      const ok = [...sel].sort().join('') === q.ans;
      msg = (ok ? word('答對了！', 'Correct! ') : word('正確答案：', 'Answer: ') + q.ans.split('').join('、')) + (q.note ? t(q.note) : '');
    }
    h += `<span class="exq-result" role="status">${msg}</span>`;
    h += `<details><summary>${word('提示', 'Hint')}</summary><p>${t(q.hint)}</p></details>`;
    h += `<details class="exq-sol"><summary>${word('看解析', 'Show solution')}</summary>`;
    h += '<ol>' + q.sol.map(s => `<li>${t(s)}</li>`).join('') + `</ol><p class="exq-hint">${t(q.foot || (q.own ? OWN : OFFICIAL))}</p></details></article>`;
    return h;
  }

  const find = id => Object.values(DATA).flat().find(q => q.id === id);
  function render() {
    Object.entries(DATA).forEach(([tab, list]) => {
      const host = document.getElementById('exam-' + tab);
      if (!host) return;
      const open = [...host.querySelectorAll('details')].map(d => d.open);
      host.innerHTML = `<h3>${word('歷屆試題解析｜臺中一中科學班', 'Past exams · Taichung First Senior High science class')}</h3><p class="exq-hint">${word('先選答案按「對答案」，再展開解析。', 'Choose, press Check, then open the solution.')}</p>` + list.map(card).join('');
      host.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    });
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.scx .exq button');
    if (!btn) return;
    const id = btn.closest('.exq').dataset.id, q = find(id);
    if (!q) return;
    const sel = picked[id];
    if (btn.dataset.opt) {
      const o = btn.dataset.opt;
      if (q.ans.length === 1) { sel.clear(); sel.add(o); } else if (sel.has(o)) sel.delete(o); else sel.add(o);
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
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  window.HSXOptics8Exam = {data: DATA, render};
  render();
})();
