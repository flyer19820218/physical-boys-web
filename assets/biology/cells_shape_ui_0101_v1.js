/* ==================================================================
   cells_shape_ui_0101_v1.js｜「看形狀，想功能」：動態示意／構造示意／真實照片 切換（2027-01-01）
   外層加法：照片、拖曳縮放、構造示意圖仍由 cells_photographs_v4.js 負責，這裡只多一張動態畫布。
   載入順序：cells_photographs_v4.js 之後、chapter1_compact 之前。
   ================================================================== */
(()=>{
'use strict';
const $=id=>document.getElementById(id),core=globalThis.CellsCore,tr=globalThis.CellsKit.tr;
const bench=$('shapeBench'),wrap=bench.querySelector('.lens-wrap'),old=$('neuronMediaChoices'),slider=$('muscleAmount'),control=$('muscleControl');
const title=document.createElement('p');title.className='lens-title cell-anim-title';
const cv=document.createElement('canvas');cv.id='shapeAnim';cv.className='cell-anim-canvas';cv.width=globalThis.CellsShapes.W;cv.height=globalThis.CellsShapes.H;cv.setAttribute('role','img');
wrap.append(title,cv,control);
let mode='anim';
const anim=globalThis.CellsShapes.create(cv,{onAmount:v=>{slider.value=String(Math.round(v));}});
const bar=document.createElement('div');bar.id='shapeAnimMode';bar.className='cell-media-tabs';
const defs=[['anim','動態示意','Animation'],['diagram','構造示意','Structural diagram'],['photo','真實照片','Real photograph']];
const btns=defs.map(d=>{const b=document.createElement('button');b.type='button';b.className='action-btn';b.dataset.zh=d[1];b.dataset.en=d[2];b.addEventListener('click',()=>{mode=d[0];if(mode==='diagram')old.querySelectorAll('button')[0].click();if(mode==='photo'&&core.shape[0]==='neuron')old.querySelectorAll('button')[1].click();sync();});bar.append(b);return b;});
old.before(bar);
function sync(){
  const s=core.shape,neuron=s[0]==='neuron';if(mode==='diagram'&&!neuron)mode='photo';
  if(mode==='anim'&&neuron&&!old.querySelectorAll('button')[0].classList.contains('active'))old.querySelectorAll('button')[0].click();
  if(mode==='photo'&&neuron&&!old.querySelectorAll('button')[1].classList.contains('active'))old.querySelectorAll('button')[1].click();
  bench.dataset.anim=mode==='anim'?'on':'off';bench.dataset.shape=s[0];
  btns.forEach((b,i)=>{const on=defs[i][0]===mode;b.textContent=tr(defs[i][1],defs[i][2]);b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});btns[1].hidden=!neuron;
  title.textContent=tr('動態示意 · 非實拍、不按比例','Animation · Not a photograph, not to scale');cv.setAttribute('aria-label',tr(s[1]+'動態示意',s[2]+' animation'));
  control.hidden=!(mode==='anim'&&s[0]==='muscle');
  if(mode==='anim'){const h=document.createElement('h4'),p=document.createElement('p');h.textContent=tr(s[3],s[4]);p.textContent=tr(s[5],s[6]);$('shapeInfo').replaceChildren(h,p);anim.setType(s[0]);}
  core.wake();
}
const feats=['body','nucleus','fiber'];
bench.querySelectorAll('.neuron-feature-controls button').forEach((b,i)=>b.addEventListener('click',()=>{anim.setFeature(feats[i]);sync();}));
$('shapeChoices').addEventListener('click',()=>{anim.setFeature('');sync();});
for(const n of [$('langZh'),$('langEn'),...document.querySelectorAll('.scope-language')])n.addEventListener('click',sync);
slider.addEventListener('input',()=>anim.setAmount(slider.value));
cv.addEventListener('click',()=>anim.poke());
globalThis.CellsShapeUI={anim,setMode(m){mode=m;sync();},get mode(){return mode;}};
core.setShapeAnim({active:()=>mode==='anim',tick:dt=>anim.tick(dt)});
sync();
})();
