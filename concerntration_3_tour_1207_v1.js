/* concerntration_3_tour_1207_v1.js ｜ 第三課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   每個分頁先依序播 5 步 W5 動畫（按第 n 步、等播完），再示範動手做（糖水預測、溫度拉桿、降溫析出）。
   只呼叫動畫的 W5.go 與動手做面板的按鈕／狀態，不改動畫。 */
(function () {
  const $ = id => document.getElementById(id);
  const ok = fn => () => { try { return fn(); } catch (e) { return true; } };
  /* 按第 n 步、等這一步播完（W5 學生模式播完會停住） */
  const w5 = (name, n, zh, en) => ({ zh, en, act: () => { if (window.W5) W5.go(name, n); }, wait: 3, until: ok(() => !window.W5 || W5.isPaused(name)), scroll: '#cvs-' + name });
  const lab = k => (window.W5Lab && window.W5Lab[k]) || null;
  const click = id => () => { const b = $(id); if (b) b.click(); };
  const labDone = k => ok(() => { const l = lab(k); return !l || l._state().phase === 'done' || l._state().phase === undefined; });
  const setT = t => () => { const l = lab('curve'); if (l) { l.S.T = t; l.request(); } };
  const setW = w => () => { const l = lab('cryst'); if (l) { l.S.W = w; l.request(); } };
  window.EL_TOUR = {
    tabFn: 'switchTab',
    hold: /^(animate|frame)$/,
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'tab1'; },
    tabs: {
      tab1: {
        reset: () => { },
        steps: [
          w5('sol', 1, '加 15 g 糖：全部溶解，還沒到上限', 'Add 15 g of sugar: it all dissolves, below the limit'),
          w5('sol', 2, '加 36 g 糖：剛好飽和，達到溶解度上限', 'Add 36 g of sugar: just saturated, at the solubility limit'),
          w5('sol', 3, '加 50 g 糖：只溶 36 g，杯底剩 14 g', 'Add 50 g of sugar: only 36 g dissolves, 14 g stays at the bottom'),
          w5('sol', 4, '水減半：溶解度上限跟著減半，變成 18 g', 'Half the water: the limit halves too, to 18 g'),
          w5('sol', 5, '分清楚：溶解度是上限，溶解量是實際溶進去的公克數', 'Solubility is the limit; the dissolved amount is what actually dissolves'),
          { zh: '自己動手：先預測，再看糖水結果', en: 'Hands-on: predict first, then watch the result', act: click('solBtn_pLeft'), wait: 9, until: labDone('sol'), scroll: '#lab-sol' }
        ]
      },
      tab2: {
        reset: () => { },
        steps: [
          w5('wt', 1, '空燒杯放上秤先歸零，沿玻璃棒倒 100 g 水，再加 36 g 糖攪拌到剛好飽和：溶解度的分母只有水，每 100 g 水最多溶 36 g 糖', 'Put the empty beaker on the scale and tare it, pour 100 g of water along the glass rod, then stir in 36 g of sugar until just saturated: the denominator of solubility is only the water, at most 36 g per 100 g of water'),
          w5('wt', 2, '秤上讀數 136 g 就是整杯糖水：水 100 g 加糖 36 g', 'The scale reads 136 g, the whole solution: 100 g of water plus 36 g of sugar'),
          w5('wt', 3, '飽和濃度的分母是整杯溶液：36 除以 136', 'The saturated concentration divides by the whole solution: 36 / 136'),
          w5('wt', 4, '約 26.5%，不是 36%', 'About 26.5%, not 36%'),
          w5('wt', 5, '換一杯：空燒杯放上秤再歸零一次，倒 50 g 水、加 18 g 糖剛好飽和，濃度還是 26.5%', 'New cup: tare the empty beaker again, pour 50 g of water, add 18 g of sugar to saturate; the percentage stays 26.5%')
        ]
      },
      tab3: {
        reset: setT(20),
        steps: [
          w5('curve', 1, '硝酸鉀：水越熱，溶得越多', 'Potassium nitrate: the hotter the water, the more dissolves'),
          w5('curve', 2, '食鹽：溫度幾乎沒影響', 'Salt: temperature barely matters'),
          w5('curve', 3, '氫氧化鈣：水越熱，溶得越少', 'Calcium hydroxide: the hotter the water, the less dissolves'),
          w5('curve', 4, '氣體：水越熱，溶解度越低', 'Gases: the hotter the water, the lower the solubility'),
          w5('curve', 5, '四條曲線總整理', 'All four curves together'),
          { zh: '自己拉桿：水溫 60°C，硝酸鉀大幅上升，食鹽幾乎不變', en: 'Slide to 60 °C: potassium nitrate jumps, salt barely moves', act: setT(60), wait: 5, scroll: '#lab-curve' },
          { zh: '拉到 0°C：硝酸鉀的溶解度降到最低', en: 'Slide to 0 °C: potassium nitrate is at its lowest', act: setT(0), wait: 5, scroll: '#lab-curve' }
        ]
      },
      tab4: {
        reset: setW(100),
        steps: [
          w5('cryst', 1, '60°C 時，100 g 水最多溶 110 g 硝酸鉀', 'At 60 °C, 100 g of water dissolves up to 110 g of potassium nitrate'),
          w5('cryst', 2, '降到 20°C：上限只剩 30 g', 'Cool to 20 °C: the limit is only 30 g'),
          w5('cryst', 3, '多出來的 80 g 變成晶體析出', 'The extra 80 g crystallizes out'),
          w5('cryst', 4, '水量加倍：析出也加倍，160 g', 'Double the water: the crystals double, 160 g'),
          w5('cryst', 5, '速算：析出量＝（110 − 30）÷ 100 × 水量', 'Quick formula: crystals = (110 − 30) / 100 × water mass'),
          { zh: '自己動手：降溫到 20°C，看晶體長出來', en: 'Hands-on: cool to 20 °C and watch the crystals grow', act: click('crystBtn_cool'), wait: 8, scroll: '#lab-cryst' },
          { zh: '水量加到 200 g：析出 160 g', en: '200 g of water: 160 g of crystals', act: setW(200), wait: 6, scroll: '#lab-cryst' }
        ]
      },
      tab5: {
        reset: () => { },
        steps: [
          w5('gas', 1, '開瓶前：瓶內壓力大，二氧化碳溶得多', 'Sealed: high pressure, lots of CO₂ dissolved'),
          w5('gas', 2, '開瓶：壓力驟降，二氧化碳跑出來變氣泡', 'Opened: pressure drops, CO₂ escapes as bubbles'),
          w5('gas', 3, '變熱：溫度越高，氣體越容易跑掉', 'Warmer: the hotter it is, the more gas escapes'),
          w5('gas', 4, '深潛：水壓大，氮氣溶進血液', 'Deep dive: high water pressure, nitrogen dissolves into the blood'),
          w5('gas', 5, '急速上浮：壓力驟降，氮氣變氣泡堵住血管', 'Rapid ascent: pressure drops, nitrogen bubbles block the vessels')
        ]
      }
    },
    resetAll: () => { ['tab3', 'tab4'].forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
