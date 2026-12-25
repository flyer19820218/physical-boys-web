/* hs_chem_17（化學平衡與沉澱溶解）：學生模式一次播一步，並掛上畫布頂端的進度條。
   要接在 work_5_kit、anim_progress_bar 之後、各動畫檔之前；畫圖元件用 window.C01。 */
W5.mode = 'step';
(() => {
  const reg = W5.register;
  W5.register = (name, spec) => {
    const draw = spec.draw, starts = [];
    let total = 0;
    spec.steps.forEach(d => { starts.push(total); total += d; });
    reg(name, {...spec, draw(c, s) { draw(c, s); AnimBar.draw(c, 960, starts, total, s.t); }});
  };
})();
