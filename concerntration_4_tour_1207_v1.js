/* concerntration_4_tour_1207_v1.js ｜ 第四課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式（showAir、showO2Step、showCo2Step、moveDryIceTo），不改動畫。 */
(function () {
  const $ = id => document.getElementById(id);
  const ok = fn => () => { try { return fn(); } catch (e) { return true; } };
  const air = k => () => showAir(k, $('btn-air-' + k));
  const o2 = n => () => showO2Step(n);
  const co2 = n => () => showCo2Step(n);
  const O2S = ['放入二氧化錳（催化劑）', '加水蓋過固體', '裝上薊頭漏斗', '接好側管與裝置', '漏斗加入雙氧水', '開始排水集氣'];
  const O2E = ['Add MnO₂ (the catalyst)', 'Cover the solid with water', 'Fit the thistle funnel', 'Connect the delivery tube and setup', 'Add hydrogen peroxide through the funnel', 'Begin collecting gas over water'];
  const C2S = ['放入大理石', '加水蓋過固體', '裝上薊頭漏斗', '接好側管與裝置', '漏斗加入稀鹽酸', '開始排水集氣'];
  const C2E = ['Add marble', 'Cover the solid with water', 'Fit the thistle funnel', 'Connect the delivery tube and setup', 'Add dilute hydrochloric acid through the funnel', 'Begin collecting gas over water'];
  const dry = (x, y) => () => moveDryIceTo(x, y);
  window.EL_TOUR = {
    tabFn: 'switchTab',
    hold: /^/,
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'tab1'; },
    tabs: {
      tab1: {
        reset: () => { showAir('n2', $('btn-air-n2')); if (window.W5 && W5.info('air') && window.EL_TOUR.current() === 'tab1') W5.start('air'); },
        steps: [
          ...[['看不見的空氣，放大看是很多種分子', 'Magnify invisible air: many kinds of molecules'],
              ['一百份體積裡：氮氣約 78 份、氧氣約 21 份、其他約 1 份', 'In 100 parts by volume: about 78 nitrogen, 21 oxygen, 1 other'],
              ['氮氣性質安定，可用來充填食品包裝', 'Nitrogen is stable, so it fills food packages'],
              ['氧氣性質活潑：燃燒、生鏽、呼吸都需要它', 'Oxygen is reactive: burning, rusting and breathing need it'],
              ['剩下約 1%：氬氣、二氧化碳等；水氣會隨天氣改變', 'The last 1%: argon, CO₂ and more; water vapor varies with the weather']]
            .map((t, i) => ({ zh: t[0], en: t[1], act: () => W5.go('air', i + 1), until: () => W5.isPaused('air'), wait: 3, scroll: '#cvs-air' })),
          { zh: '再看一次圓餅圖：氮氣占最大的一塊', en: 'Check the pie chart: nitrogen takes the biggest slice', act: air('n2'), wait: 6, scroll: '#airPie' }
        ]
      },
      tab2: {
        reset: o2(1),
        steps: [
          { zh: '原理：雙氧水加二氧化錳（催化劑）會很快分解出氧氣', en: 'Principle: hydrogen peroxide with MnO₂ (a catalyst) quickly releases oxygen', wait: 5, scroll: '.concept-box' },
          ...O2S.map((s, i) => ({ zh: `步驟 ${i + 1}：${s}`, en: `Step ${i + 1}: ${O2E[i]}`, act: o2(i + 1), wait: 3.5, until: i === 5 ? ok(() => gasCollectionProgress.O2 >= 1) : undefined, scroll: '#o2ApparatusCanvas' })),
          { zh: '氧氣不易溶於水，所以用排水集氣法收集；收滿後在水中蓋上玻璃片，取出正放', en: 'Oxygen is not very soluble, so it is collected over water; when the jar is full, cover it under water and keep it upright', wait: 4, scroll: '#o2ApparatusCanvas' }
        ]
      },
      tab3: {
        reset: co2(1),
        steps: [
          { zh: '原理：大理石的碳酸鈣加稀鹽酸，產生二氧化碳', en: 'Principle: calcium carbonate in marble plus dilute HCl gives carbon dioxide', wait: 5, scroll: '.concept-box' },
          ...C2S.map((s, i) => ({ zh: `步驟 ${i + 1}：${s}`, en: `Step ${i + 1}: ${C2E[i]}`, act: co2(i + 1), wait: 3.5, until: i === 5 ? ok(() => gasCollectionProgress.CO2 >= 1) : undefined, scroll: '#co2Canvas' })),
          { zh: '收集後用石灰水檢驗：二氧化碳會使石灰水變混濁', en: 'Test with limewater: carbon dioxide turns it cloudy', act: () => showCo2Step('test', $('btn-co2-test')), wait: 7, scroll: '#co2Canvas' }
        ]
      },
      tab4: {
        reset: dry(375, 230),
        steps: [
          { zh: '乾冰是固態二氧化碳，常溫下直接昇華成氣體並吸收大量熱', en: 'Dry ice is solid CO₂; at room temperature it sublimes straight to gas and absorbs a lot of heat', wait: 5, scroll: '.concept-box' },
          { zh: '乾冰放在培養皿中，周圍的水氣被冷卻成小水滴，形成白霧', en: 'Dry ice sits in a petri dish; the cold turns nearby water vapor into droplets, forming mist', act: dry(375, 230), wait: 7, scroll: '#dryIceCanvas' },
          { zh: '把乾冰往左移，白霧跟著它移動', en: 'Move the dry ice left — the mist follows it', act: dry(300, 232), wait: 6, scroll: '#dryIceCanvas' },
          { zh: '再移到右邊，白霧是液態小水滴，不是二氧化碳氣體', en: 'Now to the right — the mist is liquid droplets, not carbon dioxide gas', act: dry(450, 232), wait: 6, scroll: '#dryIceCanvas' }
        ]
      }
    },
    resetAll: () => { ['tab1', 'tab2', 'tab3', 'tab4'].forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
