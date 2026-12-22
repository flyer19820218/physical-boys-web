// The teaching copy and molecular scenes belong to the original two-page lesson.
// One clock drives the organ pose, local contents, close-up and progress bar.
const $=id=>document.getElementById(id),ease=u=>u*u*(3-2*u);
const lerp=(a,b,u)=>a+(b-a)*u;
const mouth=[-6,1528,114,105,-73],throat=[0,1489,65,150,-82],chest=[0,1345,41,343,-30];
const cardia=[15,1200,73,146,-14],stomach=[31,1159,89,222,8],exit=[-20,1120,92,155,-10];
const upper=[-10,1145,87,276,-12],bile=[-19,1133,95,132,-9],join=[-45,1097,82,117,-12],pan=[-43,1098,80,108,-6];
const coils=[3,990,98,286,0],colon=[0,998,66,366,0],pelvis=[0,873,13,166,-20];
const custom={
 'mouth.locate':['雞肉飯進入口腔','Chicken rice enters the mouth','從側面看，舌頭把這一口飯送到上下臼齒之間。','From the side, watch the tongue move the bite between the molars.'],
 'mouth.supply':['唾液潤濕食物','Saliva moistens the bite','唾腺分泌唾液，經導管送入口腔。近中性的環境適合唾液澱粉酶作用。','Saliva reaches the mouth through ducts. Salivary amylase works well in these near-neutral conditions.'],
 'mouth.swallow':['舌頭推送食團','The tongue pushes the bolus','咬碎的食物與唾液混合成柔軟的食團。吞嚥時，舌頭把食團往後推，經咽進入食道。','Chewed food and saliva form a soft bolus. The tongue pushes it through the pharynx into the esophagus.'],
 'stomach.protect':['食糜分批通過幽門','Chyme passes through the pylorus','黏液保護胃壁。食物和胃液混成半流動的食糜，分批進入十二指腸。','Mucus protects the stomach lining. Chyme, a semifluid mixture, leaves through the pylorus in portions.'],
 'small.locate':['食糜進入十二指腸','Chyme enters the duodenum','從胃出來的食糜帶有酸性。十二指腸是小腸的第一段，兩種消化液將在這裡加入。','Acidic chyme enters the first part of the small intestine, where two digestive fluids join it.'],
 'small.liver':['膽汁為什麼流進膽囊？','Why does bile enter the gallbladder?','肝臟持續製造膽汁。兩餐間，通往十二指腸的出口較緊，膽囊放鬆、壓力較低。部分膽汁便經膽囊管流入膽囊，儲存並濃縮。','The liver keeps making bile. Between meals the intestinal outlet resists flow. Lower pressure in the relaxed gallbladder allows some bile in through the cystic duct. The gallbladder concentrates it.'],
 'small.bile':['同一條管，流向反過來','Flow reverses','含脂肪的食糜進入十二指腸後，膽囊收縮，出口的括約肌放鬆。膽汁沿同一條膽囊管流出，再經總膽管進入十二指腸。','When fat enters the duodenum, the gallbladder contracts and the outlet relaxes. Bile flows back through the cystic duct and down the common bile duct into the duodenum.'],
 'small.pancreas':['胰臟分泌胰液','The pancreas secretes juice','胰臟分泌胰液（圖中藍色），經胰管送入十二指腸。碳酸氫根有助於中和胃酸，胰液也帶來多種消化酵素。','Pancreatic juice travels down the duct. Bicarbonate helps neutralize acid, and the juice carries digestive enzymes.'],
 'small.mix':['兩種消化液在這裡會合','Two secretions meet chyme','綠色代表膽汁，藍色代表胰液。兩者都流入十二指腸，食糜留在腸腔裡。','Green represents bile and blue represents pancreatic juice. Both enter the duodenum, while chyme stays in the gut.'],
 'small.intestinal':['小腸壁也參與消化','The intestinal lining helps','小腸壁分泌腸液。腸道內的酵素和上皮表面的酵素接力，把養分分解成可吸收的小分子。','The lining secretes intestinal juice. Enzymes in the lumen and at the epithelial surface work together to finish digestion.'],
 'small.absorb':['養分跨過腸壁','Nutrients cross the wall','葡萄糖和胺基酸進入絨毛的微血管，隨血液經肝門靜脈先到肝臟。多數長鏈脂質則包成乳糜微粒，先走淋巴。','Glucose and amino acids enter capillaries and travel first to the liver via the hepatic portal vein. Most long-chain fats travel in chylomicrons through lymph.'],
 'small.structure':['沿著腸圈前進','Following the intestinal coils','食糜在小腸裡混合、前進。腸壁的皺褶、絨毛與微絨毛讓吸收面積大幅增加。','Folds, villi and microvilli greatly increase the surface available for absorption.'],
 'small.lipase':['脂肪酶分解脂質','Lipase digests fat','脂肪酶作用在油水交界面。圖中採國中簡化模型，實際產物還包括單酸甘油酯。','Lipase acts at the oil–water interface. This simplified model omits other products such as monoglycerides.']
};
// Each cue ends at a named cross-section and camera pose. The next cue
// starts on that same frame. Duct sequences are separated for observation.
const script=[
 [['locate',3.6,1,.08,mouth],['chew',5,1,.12,mouth],['supply',5,1,.14,mouth,'saliva'],['amylase',8,1,.14,mouth],['swallow',4.8,1,1,throat]],
 [['locate',3,2,.14,chest],['wave',7,2,.84,chest],['arrive',3,2,1,cardia]],
 [['locate',5,3,.38,stomach],['acid',5,3,.64,stomach],['protein',8,3,.64,stomach],['protect',5,3,1,exit]],
 [['locate',4,4,.23,upper],['liver',7,4,.25,bile,'store'],['bile',7,4,.39,join,'bile'],
  ['pancreas',7,4,.41,pan,'pancreas'],['mix',6,4,.46,join,'both'],['emulsify',6,4,.49,join],
  ['lipase',8,4,.49,join],['intestinal',6,4,1,coils],['carb',8,5,.006,coils],['protein',8,5,.006,coils],
  ['structure',11,5,.54,coils],['absorb',9,5,.54,coils],['use',10,5,1,coils]],
 [['locate',7,6,.52,colon],['residue',7,6,1,colon],['store',4.5,7,.44,pelvis],['exit',4,7,1,pelvis]]
];
export function journey(){
 const data=window.AnimalStoryData.stops;
 const ctx=$('micro').getContext('2d');ctx.scale(2,2);
 const cues=[],starts=[];let duration=0,pose=mouth,prev=0,section=1;
 script.forEach((group,k)=>{
  starts.push(duration);
  for(const [id,len,part,to,dest,effect] of group){
   const source=data[k===4&&part===7?5:k],original=source.steps.find(a=>a.id===id);
   const override=custom[source.id+'.'+id];
   const label=override?override.slice(0,2):original.label,copy=override?override.slice(2):original.copy;
   const from=section===part?prev:0;
   cues.push({k,id,len,part,from,to,pose,dest,effect,original,label,copy,start:duration});
   duration+=len;prev=to;section=part;pose=dest;
  }
 });
 const find=t=>cues.find(c=>t<c.start+c.len)||cues.at(-1);
 let last='';
 function show(t,en,view){
  const c=find(t),{id,k,part,from,to,start,len,original:st,effect}=c;
  const tr=(z,e)=>en?e:z,f=Math.max(0,Math.min(1,(t-start)/len));
  const close=st&&['polymer','fat','absorb'].includes(st.scene);
  if(last!==start+'-'+en){
   last=start+'-'+en;
   const b=[...$('chapters').children];
   b.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===k)));
   $('chapter').textContent=tr('第 '+(k+1)+' 站','Stop '+(k+1))+'　/　'+b[k].textContent;
   $('caption').textContent=tr(...c.label);$('copy').textContent=tr(...c.copy);
   const ph=k===3&&['locate','liver','bile'].includes(id)?['食糜帶酸性','Acidic chyme']:k===3&&id==='pancreas'?['逐漸中和','Acid neutralization']:data[k].ph;
   $('environment').textContent=ph?tr('消化環境　','Environment · ')+tr(...ph):'';
   $('micro').hidden=!close;
   $('oddiKey').hidden=effect!=='store'&&effect!=='bile';
   $('oddiState').textContent=effect==='store'?tr('較緊，阻力較大','Higher resistance'):tr('放鬆，阻力降低','Lower resistance');
  }
  if(close){
   const p=Math.min(1,f*1.08);
   if(st.scene==='polymer')window.AnimalPolymer.draw(ctx,p,tr,st);
   else if(id==='lipase')window.AnimalPolymer.lipid(ctx,p,tr);
   else if(id==='emulsify')window.AnimalDraw.secretions(ctx,{nutrient:2,fluid:2,fluidProgress:100*p},tr,t-start);
   else window.AnimalDraw.absorption(ctx,{villusView:'model',absorb:'glucose',absorbStage:-1},tr,{},t-start);
   return;
  }
  let u=lerp(from,to,f);
  if(k===2&&id==='acid')u+=.12*Math.sin(4*Math.PI*f);
  const sec=view.sections[part-1];
  let pose=c.pose.map((n,i)=>lerp(n,c.dest[i],ease(f)));
  if(effect==='bile'){
   const zoom=ease(Math.max(0,Math.min(1,(f-.34)/.56)));
   pose=c.pose.map((n,i)=>lerp(n,c.dest[i],zoom));
  }
  // Look toward the pancreatic tail first, then follow the duct to its outlet.
  if(id==='pancreas'){
    const a=[31,1131,76,128,9];
    pose=f<.26?c.pose.map((n,i)=>lerp(n,a[i],ease(f/.26))):a.map((n,i)=>lerp(n,pan[i],ease(Math.min(1,(f-.26)/.6))));
  }
  if(id==='wave'){
    const point={lerpVectors(a,b,r){this.y=lerp(a.y,b.y,r)}};
    sec.sample(u*sec.length,point);
    const q=Math.sin(f*Math.PI)**2;
    pose[1]=lerp(pose[1],point.y,q);pose[3]=lerp(pose[3],159,q);
  }
  const s={guided:true,step:1,food:true,fluid:!!effect,juice:effect==='saliva'?2:effect==='pancreas'?1:0,
   effect,phase:f,cue:id,en,t:sec.start+u*sec.duration,elapsed:t};
  view.follow(pose,part);view.draw(s,sec);
 }
 return {starts,duration,show,station:t=>find(t).k,reset(){last=''}};
}
