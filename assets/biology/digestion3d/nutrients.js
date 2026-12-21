// Five station buttons, with shorter cues inside each observation.
export const smallSteps=[114,120,135,146,164];
export const smallNames=[['食糜入腸','Chyme enters'],['膽汁輸送','Bile'],['胰液輸送','Pancreatic juice'],['混合與乳化','Emulsification'],['酵素接力','Enzymes']];
export const finish=200;
const script=[
 [114,'進入十二指腸','Into the duodenum','跟著剛才通過幽門的這一小批食糜。它還帶著胃酸，接下來會在小腸的第一段遇到兩種消化液。','Follow the same portion of acidic chyme into the first part of the small intestine. Two digestive fluids join it here.'],
 [120,'肝臟製造膽汁','The liver makes bile','綠色代表膽汁。肝臟持續製造膽汁。先回看兩餐之間，部分膽汁沿肝管、膽囊管流入膽囊。','Green shows bile. The liver makes it continuously. Between meals, some bile flows through the hepatic and cystic ducts into the gallbladder.'],
 [124,'膽囊儲存與濃縮','Bile is concentrated','膽囊吸收部分水分，讓儲存的膽汁更濃。注意綠色變深的位置。','The gallbladder absorbs water from stored bile. Watch the green deepen as bile becomes more concentrated.'],
 [127,'膽囊收縮','Bile is released','回到吃下雞肉飯之後。含脂肪的食糜進入十二指腸，促使膽囊收縮。膽汁沿膽囊管、總膽管流向腸內。','Back to our meal. Fatty chyme in the duodenum stimulates the gallbladder to contract. Bile passes through the cystic and common bile ducts.'],
 [135,'胰臟分泌胰液','Pancreatic juice','沿著藍色看，胰液由胰臟分泌，經胰管送往十二指腸。它也帶來分解醣類、蛋白質和脂質的酵素。','Follow the blue fluid from the pancreas through the pancreatic duct. It carries enzymes for carbohydrates, proteins and fats.'],
 [141,'胰液幫助中和胃酸','Neutralizing acid','胰液中的碳酸氫根能中和胃酸，讓腸內環境較適合消化酵素作用。','Bicarbonate in pancreatic juice helps neutralize stomach acid, making conditions more suitable for intestinal digestion.'],
 [146,'兩種消化液會合','The fluids meet','綠色膽汁、藍色胰液在腸腔內和食糜混合。看食糜的位置，它一路留在消化道裡。','Green bile and blue pancreatic juice mix with the chyme in the duodenum. The food stays in the digestive tract.'],
 [152,'膽汁乳化油滴','Emulsification','放大看一顆油滴。膽汁中的膽鹽幫助大油滴分散成小油滴，增加接觸面積。綠色小點代表膽鹽，脂質分子仍完整。','Bile salts help disperse large fat droplets into smaller ones. Surface area increases. Green dots represent bile salts. Fat molecules remain intact.'],
 [164,'脂肪酶水解脂質','Fat digestion','現在放大到一個脂質分子。脂肪酶催化水解，切開分子中的連結。圖中用三隻腳代表三條脂肪酸。','Zoom in on a single fat molecule. Lipase catalyzes hydrolysis, breaking chemical bonds. The three legs represent fatty acids.','lipid'],
 [171,'脂肪酶的產物','Products of lipase','圖中示範完全水解。人體內，胰脂肪酶主要把三酸甘油酯分解成單酸甘油酯和脂肪酸。','Complete hydrolysis is shown. In the body, pancreatic lipase mainly yields monoglycerides and fatty acids.','lipid'],
 [174,'澱粉分解成葡萄糖','Starch to glucose','米飯中的澱粉先由胰澱粉酶拆成較短的鏈和麥芽糖等，再由小腸上皮的酵素接力，形成葡萄糖。','Pancreatic amylase breaks starch into shorter chains and maltose. Enzymes on the intestinal surface finish the job, releasing glucose.','starch'],
 [184,'蛋白質分解成胺基酸','Protein digestion','雞肉中的蛋白質已在胃裡初步分解。胰液和小腸的酵素再把短鏈逐步拆小，形成胺基酸等。','Digestion of chicken protein began in the stomach. Pancreatic and intestinal enzymes break the shorter chains down further, releasing amino acids.','protein'],
 [194,'食糜繼續前進','On through the gut','回到同一批食糜。消化和吸收可以同時進行。已經拆小的養分，要怎樣穿過小腸壁呢？','Follow the same chyme. Digestion and absorption can happen at the same time. How do small nutrients cross the intestinal wall?']
];
export const cueAt=t=>script.findLast(c=>t>=c[0]);
export function molecules(canvas){
 const ctx=canvas.getContext('2d');ctx.setTransform(2,0,0,2,0,0);
 // The shared 960 × 660 illustration lets the enzyme briefly cross
 // the caption baseline during release. Back the text on this canvas only.
 const paint=ctx.fillText.bind(ctx);
 ctx.fillText=(text,x,y,...args)=>{
  if(y===588){
   const w=ctx.measureText(text).width+26;
   ctx.save();ctx.fillStyle='#0b211ff5';ctx.beginPath();
   ctx.roundRect(x-w/2,y-20,w,40,10);ctx.fill();ctx.restore();
  }
  paint(text,x,y,...args);
 };
 return (t,tr,force=false)=>{
  const cue=cueAt(t),kind=force?'lipid':cue?.[5];
  if(!kind)return;
  const p=force?t:Math.min(1,(t-(kind==='lipid'?164:cue[0]))/8.4);
  if(kind==='lipid')window.AnimalPolymer.lipid(ctx,p,tr);
  else window.AnimalPolymer.draw(ctx,p,tr,{kind,complete:true});
 };
}
