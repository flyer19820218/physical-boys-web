// All cues, particles and camera shots use the player's absolute clock.
export const uptakeTimes=[240,250,264,278,298,310];
export const uptakeNames=[
 ['絨毛透視','Inside a villus'],['葡萄糖','Glucose'],['胺基酸','Amino acid'],
 ['脂質','Lipids'],['澱粉對照','Starch test']
];
// time, particle label, observation, narration, highlighted structure
const script=[
 [240,'單根絨毛','One villus','透過上皮看內部','Beneath the surface',
 '回到剛才那根絨毛。朝向腸腔的表面只有一層上皮細胞，吸收的養分要先穿過這一層。',
 'Back to the same villus. Nutrients first cross the single layer of epithelial cells facing the intestinal lumen.',0],
 [243,'單根絨毛','One villus','靠近表面的血管網','A network near the surface',
 '沿著紅色小血管看。微血管在上皮下方分支相連，形成包圍絨毛內部的網。',
 'Follow the red blood vessels. The capillaries branch and connect in a network just below the epithelium.',1],
 [246.5,'單根絨毛','One villus','中央的乳糜管','The central lacteal',
 '綠色的乳糜管是淋巴管，頂端封閉。轉動絨毛，看看它和周圍的微血管是不是相通。',
 'The green lacteal is a lymphatic vessel with a closed tip. Rotate the villus to see how it is separate from the capillaries.',2],
 [250,'葡萄糖','Glucose','從腸腔靠近上皮','In the lumen',
 '米飯中的澱粉消化後產生葡萄糖。盯著左邊的黃色六角形，看它從哪裡進入絨毛。',
 'Digestion of rice starch releases glucose. Follow the yellow hexagon on the left towards the villus.',-1],
 [253,'葡萄糖','Glucose','穿過上皮細胞','Across the epithelium',
 '葡萄糖由朝向腸腔的一側進入吸收細胞，再從另一側離開，進入細胞間的組織液。',
 'Glucose enters a cell from the lumen, then leaves the opposite side and enters the tissue fluid.',0],
 [256.5,'葡萄糖','Glucose','進入微血管','Into a capillary',
 '葡萄糖穿過微血管壁，隨血液往絨毛基部移動。它接下來會隨血液前往肝臟。',
 'Glucose crosses the capillary wall and travels in the blood towards the base of the villus, on its way to the liver.',1],
 [264,'胺基酸','Amino acid','從另一側靠近','A second nutrient',
 '雞肉中的蛋白質消化後產生胺基酸。這次跟著右側的紫色小球，猜猜它最後會進入哪一種管道。',
 'Digestion of chicken protein releases amino acids. Follow the purple sphere on the right. Which vessel will it enter?',-1],
 [267,'胺基酸','Amino acid','穿過上皮細胞','Across the epithelium',
 '胺基酸也要先穿過小腸上皮。留意它離開細胞後，靠近的是哪一種管道。',
 'The amino acid crosses the epithelium. Which vessel is nearby when it leaves the cell?',0],
 [270.5,'胺基酸','Amino acid','進入微血管','Into a capillary',
 '和葡萄糖一樣，這個胺基酸從組織液進入微血管，接著隨血液運送。',
 'Like glucose, this amino acid passes from tissue fluid into a capillary and travels in the blood.',1],
 [278,'脂質消化產物','Lipid products','從腸腔靠近上皮','In the lumen',
 '以長鏈脂肪為例。跟著橘色的長鏈脂肪酸和單酸甘油酯，看它們進入上皮細胞。',
 'Follow the orange long-chain fatty acids and monoglyceride as they enter an epithelial cell.',-1],
 [282,'脂質消化產物','Lipid products','在細胞內重新合成','Reassembly in the cell',
 '進入上皮細胞後，這些消化產物重新合成三酸甘油酯。注意它們還在細胞裡。',
 'Inside the epithelial cell, the products are reassembled into triglycerides. Watch where this happens.',0],
 [285,'乳糜微粒','Chylomicron','包裝成乳糜微粒','Packaging the fat',
 '三酸甘油酯和其他脂質、蛋白質一起組成乳糜微粒。看外面多出的一層淺色外殼。',
 'Triglycerides, other lipids and proteins form a chylomicron. Look for its pale outer coat.',0],
 [288,'乳糜微粒','Chylomicron','離開上皮細胞','Leaving the cell',
 '乳糜微粒離開細胞，經過組織液，從側壁進入中央的乳糜管。',
 'The chylomicron leaves the cell, crosses the tissue fluid and enters the central lacteal through its side.',-1],
 [291.5,'乳糜微粒','Chylomicron','進入乳糜管','Into the lacteal',
 '乳糜微粒隨淋巴液往絨毛基部移動。這條路徑之後才會匯入血液循環。',
 'The chylomicron travels down the lacteal in lymph. This route joins the bloodstream later.',2],
 [298,'澱粉和葡萄糖','Starch and glucose','哪一個能通過？','Which can cross?',
 '一串相連的六角形代表尚未消化的澱粉，單獨一顆代表葡萄糖。觀察兩者在上皮旁的去向。',
 'Linked hexagons represent undigested starch. A single hexagon represents glucose. Watch both at the epithelium.',-1],
 [302,'澱粉和葡萄糖','Starch and glucose','澱粉留在腸腔','Starch stays outside',
 '完整的澱粉鏈無法直接被吸收。澱粉要先經過消化，分解成葡萄糖後才能被吸收。',
 'An intact starch chain cannot be absorbed directly. Starch must first be digested into glucose.',0],
 [306,'澱粉和葡萄糖','Starch and glucose','消化與吸收','Digestion and absorption',
 '澱粉分解成葡萄糖是消化。葡萄糖穿過上皮進入體內是吸收。再看一次，哪一串還留在腸腔？',
 'Breaking starch into glucose is digestion. Moving glucose across the lining into the body is absorption. Which chain remains in the lumen?',1]
];
export const uptakeCue=t=>script.findLast(row=>row[0]<=t);
export function uptakeLabels(get,t,tr){
 const row=uptakeCue(t),[,zh,en]=row,key=row[7];
 get('cargo').textContent=tr(zh,en);
 get('cargo').dataset.kind=t<250?'villus':t<264?'sugar':t<278?'amino':t<285?'fat':t<298?'particle':'starch';
 [...get('vesselKey').children].forEach((el,i)=>el.classList.toggle('lit',i===key));
}
