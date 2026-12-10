/* concerntration_4_tour_1207_v1.js ｜ 第四課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式（showAir、showO2Step、showCo2Step、moveDryIceTo），不改動畫。 */
(function () {
  const $ = id => document.getElementById(id);
  const ok = fn => () => { try { return fn(); } catch (e) { return true; } };
  const air = k => () => showAir(k, $('btn-air-' + k));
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
        reset: () => { if (window.C4O2Lab) C4O2Lab.reset(); if (window.W5 && W5.info('o2') && window.EL_TOUR.current() === 'tab2') W5.start('o2'); },
        steps: [
          ...[['裝入二氧化錳，加少量水蓋過固體', 'Put in MnO₂ and just cover it with water'],
              ['裝上薊頭漏斗形成液封，再接好導管與水槽', 'Fit the thistle funnel (liquid seal), then connect the tube and trough'],
              ['倒入雙氧水，二氧化錳是催化劑，很快冒出氧氣', 'Add hydrogen peroxide; MnO₂ is the catalyst and oxygen bubbles out'],
              ['先排掉裝置內的空氣，再用排水集氣法收集', 'Let the trapped air out first, then collect over water'],
              ['用點燃的線香檢驗：在氧氣中燒得更旺', 'Test with a glowing splint: it burns more fiercely in oxygen']]
            .map((t, i) => ({ zh: t[0], en: t[1], act: () => W5.go('o2', i + 1), until: () => W5.isPaused('o2'), wait: 3, scroll: '#cvs-o2' })),
          { zh: '動手做：把裝置組起來', en: 'Hands-on: assemble the apparatus', act: () => { if (window.C4O2Lab) C4O2Lab.demo(); }, until: () => !window.C4O2Lab || !C4O2Lab.busy(), wait: 3, scroll: '#lab-o2' }
        ]
      },
      tab3: {
        reset: () => { if (window.C4Co2Lab) C4Co2Lab.reset(); if (window.W5 && W5.info('co2') && window.EL_TOUR.current() === 'tab3') W5.start('co2'); },
        steps: [
          ...[['同一套裝置，固體換成大理石', 'Same apparatus, now with marble'],
              ['加入稀鹽酸，碳酸鈣反應產生二氧化碳', 'Add dilute HCl: calcium carbonate releases carbon dioxide'],
              ['可以用排水集氣法，也可以用向上排氣法收集', 'Collect it over water, or by upward delivery'],
              ['檢驗：線香熄滅，澄清石灰水變混濁', 'Test: the splint goes out and limewater turns cloudy'],
              ['比一比：氧氣助燃，二氧化碳不助燃也不可燃', 'Compare: oxygen supports burning; carbon dioxide does not burn or support burning']]
            .map((t, i) => ({ zh: t[0], en: t[1], act: () => W5.go('co2', i + 1), until: () => W5.isPaused('co2'), wait: 3, scroll: '#cvs-co2' })),
          { zh: '動手做：辨認三瓶未知氣體', en: 'Hands-on: identify the three unknown gases', act: () => { if (window.C4Co2Lab) C4Co2Lab.demo(); }, until: () => !window.C4Co2Lab || !C4Co2Lab.busy(), wait: 3, scroll: '#lab-co2' }
        ]
      },
      tab4: {
        reset: () => { if (window.setSub4) setSub4('ice'); dry(375, 230)(); if (window.W5 && W5.info('ice') && window.EL_TOUR.current() === 'tab4') W5.start('ice'); },
        steps: [
          ...[['冰塊熔化變成水；乾冰是固態二氧化碳，直接變小、不留液體', 'Ice melts into water; dry ice is solid CO₂ and shrinks without leaving liquid'],
              ['乾冰由固態直接變成氣體，這叫昇華，過程中吸收大量熱', 'Dry ice turns straight from solid to gas: sublimation, which absorbs heat'],
              ['空氣中的水蒸氣遇冷凝結成小水滴，這就是白霧', 'Water vapor in the air condenses into tiny droplets: that is the mist'],
              ['白霧又冷又重，所以貼著桌面往下流', 'The cold mist is dense, so it flows downward'],
              ['乾冰可以冷藏運送、製造舞台白霧，但不能直接用手拿', 'Dry ice keeps goods cold and makes stage fog; never touch it with bare hands']]
            .map((t, i) => ({ zh: t[0], en: t[1], act: () => { setSub4('ice'); W5.go('ice', i + 1); }, until: () => W5.isPaused('ice'), wait: 3, scroll: '#cvs-ice' })),
          { zh: '動手做：把乾冰往左移，白霧跟著它走', en: 'Hands-on: move the dry ice left and the mist follows', act: () => { setSub4('ice'); dry(300, 232)(); }, wait: 6, scroll: '#dryIceCanvas' },
          { zh: '再移到右邊：看得見的白霧是液態小水滴，不是二氧化碳氣體', en: 'Now to the right: the visible mist is liquid droplets, not CO₂ gas', act: dry(450, 232), wait: 6, scroll: '#dryIceCanvas' },
          ...[['惰性氣體很安定，以單一原子的形式存在', 'Noble gases are very stable and exist as single atoms'],
              ['氦氣很輕又不會燃燒，所以用來灌氣球', 'Helium is light and does not burn, so it fills balloons'],
              ['氖氣通電會發出橘紅色的光，用在霓虹燈', 'Neon glows orange-red when electrified: neon signs'],
              ['氬氣在焊接時擋住空氣，保護高溫的金屬', 'Argon keeps air away from hot metal during welding'],
              ['整理：惰性氣體安定，用途都和不易反應有關', 'Summary: noble gases are stable, and their uses rely on that']]
            .map((t, i) => ({ zh: t[0], en: t[1], act: () => { setSub4('noble'); W5.go('noble', i + 1); }, until: () => W5.isPaused('noble'), wait: 3, scroll: '#cvs-noble' }))
        ]
      }
    },
    resetAll: () => { ['tab1', 'tab2', 'tab3', 'tab4'].forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
