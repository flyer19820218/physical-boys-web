import {colonCue} from './colon-story.js?v=fat1';
import {uptakeLabels} from './uptake-story.js?v=fat1';
import {villiStage} from './villi.js?v=joint1';
import {returnCue} from './return-story.js?v=fat1';
export const levels=[200,208,216,224,232,240];
export const views=[
 ['環狀皺褶','Circular folds','小腸壁摺成一道道皺褶，朝向腸腔。沿著皺褶的邊緣看，上面還有許多更小的突起。','The wall forms folds facing the lumen. Look for smaller projections along each ridge.',
 '光學切片','Light micrograph','找出彎曲的皺褶，再看邊緣。','Trace a fold. Look at its edge.',[9,567,390,218]],
 ['絨毛群','Villi','密集的絨毛增加了吸收面積。盯著相鄰兩根的頂端，看它們何時縮短、何時又慢慢伸長。','Villi increase the area for absorption. Watch two neighbouring tips. Do they shorten and slowly extend at the same time?',
 '光學切片','Light micrograph','粉紅色來自染色。空白處是絨毛之間的空間。','The pink stain outlines villi. Look at the spaces between them.',[412,567,389,218]],
 ['單根絨毛','One villus','基部連著黏膜，頂端隨伸縮輕擺。等剖面出現，看看表面那層上皮如何跟著內部組織一起動。','The base stays attached as the tip sways. Watch the cutaway to see how the epithelial layer moves with the tissue inside.',
 '光學切片','Light micrograph','沿著一根絨毛，從尖端看到基部。','Trace a villus from its tip to its base.',[412,567,389,218],true],
 ['上皮細胞','Epithelium','放大絨毛表面的一小排吸收細胞。紫色是細胞核，朝向腸腔的一端有一圈像刷子的細邊。','Zoom in on the epithelial cells covering a villus. Purple marks nuclei. Notice the brush border on the side facing the lumen.',
 '構造示意圖','Cell diagram','找出一個細胞頂端的刷狀緣。','Find the brush border of a single cell.',[915,120,154,236]],
 ['微絨毛','Microvilli','一個吸收細胞頂端就有許多微絨毛。每根長約 1 微米，讓細胞與腸內養分接觸的面積更大。','One cell has many microvilli. Each is about 1 micrometre long. These membrane projections increase the area for absorption.',
 '電子顯微照','Electron micrograph','每一條細小突起，都是細胞膜向外延伸的一部分。','Each tiny projection is part of the cell surface.',[814,567,257,218]]
];
export function villusView(get,canvas,request,pause){
 const scale=get('villusScale'),slide=get('villusSlide'),ctx=slide.getContext('2d');
 let image,model,active=-1,compare=true,drag=null,turn=0,tilt=0,dirty=true;
 const moving=()=>active===1||active===2||active>=5;
 let wide=false,overview=false;
 const notice=get('returnLoading'),tag=get('returnTag');
 function deferred(stage,load){
  const state={render:null,failed:false,pending:false};
  state.prepare=()=>{
   if(state.render||state.pending)return;
   state.failed=false;state.pending=true;
   load().then(render=>{
    state.render=render;dirty=true;
    if(active===stage){notice.hidden=true;request()}
   }).catch(error=>{
    console.error(error);state.failed=true;
    if(active===stage)pause();
   }).finally(()=>{state.pending=false});
  };
  return state;
 }
 const flow=deferred(6,()=>import('./return-flow.js?v=joint1').then(m=>m.loadReturn()));
 const colon=deferred(7,()=>import('./colon-flow.js?v=joint1').then(m=>m.loadColon()));
 const current=()=>active===6?flow:active===7?colon:null;
 let lastTime,restoreView;
 function comparePhoto(){
  if(active<0||active>=5||!image?.naturalWidth)return;
  const [,,,,,,,,[x,y,w,h],rotate]=views[active];
  slide.width=rotate?h:w;slide.height=rotate?w:h;
  ctx.save();
  if(rotate){ctx.translate(0,w);ctx.rotate(-Math.PI/2)}
  ctx.drawImage(image,x,y,w,h,0,0,w,h);ctx.restore();
 }
 function labels(next,tr,t){
  const changed=next!==active;
  if(changed){active=next;turn=tilt=0;drag=null;dirty=true}
  if(restoreView){
   const saved=restoreView;restoreView=null;
   if(saved.active===next&&Number.isFinite(saved.turn)&&Number.isFinite(saved.tilt)){
    turn=saved.turn;tilt=saved.tilt;
   }
   compare=saved.compare!==false;wide=!!saved.wide;overview=!!saved.overview;dirty=true;
  }
  const enabled=next>=0,transport=next===6,departing=next===5&&t>=310;
  const distal=next===7;
  if(enabled&&t>=298&&t<339&&(!flow.failed||transport&&changed))flow.prepare();
  if(t>=336&&(!colon.failed||distal&&changed))colon.prepare();
  get('view').style.visibility=departing?'hidden':'';
  get('theater').classList.toggle('transportMode',transport||distal);
  get('theater').classList.toggle('colonMode',distal);
  get('colonSite').hidden=!distal;
  get('returnGuide').hidden=!transport&&!distal;
  if(distal){
   const row=colonCue(t),lining=t>=386&&t<420;
   tag.hidden=true;
   get('colonSite').textContent=tr(row[1],row[2]);
   get('returnHint').textContent=lining?tr('局部放大示意 · 拖曳旋轉','Magnified model · Drag to rotate'):t>=375&&t<386?tr('藍點代表水 · 時間壓縮示意','Blue dots show water · Time compressed'):
    tr('時間壓縮示意 · 拖曳暫停並旋轉','Time compressed · Drag to pause and rotate');
   get('view').textContent=overview?(lining?tr('局部放大','Close-up'):tr('跟著食物','Follow')):tr('全景','Overview');
   get('view').setAttribute('aria-pressed',String(overview));
  }
  if(transport){
   const row=returnCue(t);
   tag.classList.toggle('entry',t<317);
   tag.hidden=!row[5];tag.textContent=tr(row[5],row[6])||'';
   tag.dataset.vessel=t<333?'lymph':'vein';
   get('returnHint').textContent=t>=336?tr('綠色淋巴管匯入藍色靜脈','Green lymphatic duct into blue vein'):
    tr('微粒放大示意 · 拖曳暫停並旋轉','Particles enlarged · Drag to pause and rotate');
   get('view').textContent=wide?tr('跟著脂質','Follow fat'):tr('全景','Overview');
   get('view').setAttribute('aria-pressed',String(wide));
  }
  if(current()){
   notice.hidden=!!current().render;
   notice.textContent=current().failed?tr('載入中斷，點選步驟重試','Select a step to retry'):
    distal?tr('載入腸道模型…','Loading intestines…'):tr('載入循環模型…','Loading circulation…');
  }
  get('theater').classList.toggle('villusMode',enabled);
  get('theater').classList.toggle('withSlide',enabled&&compare&&!transport&&!distal&&!departing);
  get('uptakeGuide').hidden=next!==5||!compare||departing;
  get('reference').hidden=!enabled||!compare||next>=5;get('villusUI').hidden=!enabled||transport||distal;
  if(!enabled||transport||distal)return;
  get('villusHint').textContent=moving()
   ?tr('運動示意 · 拖曳暫停並旋轉','Motion model · Drag to pause and rotate')
   :tr('拖曳旋轉，播放會暫停','Drag to rotate · pauses playback');
  if(departing)return;
  if(next===5){
   uptakeLabels(get,t,tr);
   get('view').textContent=compare?tr('只看模型','Model only'):tr('顯示圖例','Show key');
   get('view').setAttribute('aria-pressed',String(compare));
   return;
  }
  const row=views[next];
  get('photoType').textContent=tr(row[4],row[5]);
  get('photoPrompt').textContent=tr(row[6],row[7]);
  slide.setAttribute('aria-label',tr(row[0],row[1])+' · '+get('photoType').textContent);
  get('view').textContent=compare?tr('只看模型','Model only'):tr('並排對照','Compare');
  get('view').setAttribute('aria-pressed',String(compare));
  if(!image){
   image=new Image();image.onload=comparePhoto;
   image.onerror=()=>{get('photoPrompt').textContent=tr('原圖暫時無法載入','Image unavailable')};
   image.src=new URL('../animal_intestine_openstax_v1.jpg',import.meta.url).href;
  }
  comparePhoto();
 }
 canvas.addEventListener('pointerdown',e=>{
  if(active<0||drag||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);pause();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,turn,tilt};
 });
 canvas.addEventListener('pointermove',e=>{
  if(active<0||e.pointerId!==drag?.id)return;
  const rect=canvas.getBoundingClientRect(),limit=active<3||active>=5?Infinity:active===3?1.02:.68;
  turn=Math.max(-limit,Math.min(limit,drag.turn-(e.clientX-drag.x)*4.5/rect.width));
  tilt=Math.max(-.64,Math.min(active<3?1:.45,drag.tilt+(e.clientY-drag.y)*2/rect.height));
  dirty=true;request();
 });
 const release=e=>{if(e.pointerId===drag?.id)drag=null};
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,release);
 return {labels,waiting:()=>!!current()&&!current().render,
  toggle(){if(active===7)overview=!overview;else if(active===6)wide=!wide;else compare=!compare;dirty=true},
  reset(){turn=tilt=0;dirty=true;if(current()?.failed)current().prepare()},
  snapshot:()=>({active,turn,tilt,wide,overview,compare}),
  restore(saved){restoreView=saved},
  resize(){dirty=true},
  show(renderer,t){
   if(active<0)return false;
   if(dirty||(moving()&&t!==lastTime)){
    if(current()&&!current().render){renderer.clear();return true}
    if(active===7){
     colon.render(renderer,t,overview,turn,tilt);
     dirty=false;lastTime=t;return true;
    }
    if(active===6){
     const p=flow.render(renderer,t,wide,turn,tilt);
     tag.style.left=(50+50*p.x)+'%';tag.style.top=(50-50*p.y)+'%';
     tag.classList.toggle('below',p.y>.48);
     dirty=false;lastTime=t;return true;
    }
    model??=villiStage(renderer);
    model(active,turn,tilt,scale,t);lastTime=t;dirty=false;
   }
   return true;
  }
 };
}
