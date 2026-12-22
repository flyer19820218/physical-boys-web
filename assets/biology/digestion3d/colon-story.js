// Presentation clock. The preceding detour returns to the same duodenal meal.
export const colonTimes=[376,397,409,426,442,459];
export const colonNames=[
 ['穿過小腸','Small intestine'],['進入大腸','Into the colon'],['大腸吸水','Water uptake'],
 ['糞便成形','Stool forms'],['直腸與排遺','Defecation']
];
// Time, anatomical landmark, headline, explanation. These are also the
// boundaries for direct seeks, so the caption never runs ahead of the model.
const cues=[
 [376,'十二指腸','Duodenum','繼續跟著食糜','Back on the move',
  '剛才跟著養分離開了消化管。現在回到腸腔，看看這一口雞肉飯還留下什麼。',
  'We followed absorbed nutrients out of the digestive tract. Now follow what remains of the same bite.'],
 [379,'空腸','Jejunum','小腸也吸收水分','Water enters the body here, too',
  '食糜沿著小腸前進，小腸一邊消化食物，一邊吸收養分。消化道裡大部分的水也在小腸被吸收。',
  'Digestion and absorption continue as chyme moves along. The small intestine also absorbs most of the water in the digestive tract.'],
 [387,'迴腸','Ileum','還剩下什麼？','What is left?',
  '人體的消化酵素無法分解纖維素。看看這些殘渣和剩餘的水，沿著彎曲的小腸往哪裡走。',
  'Our digestive enzymes cannot break down cellulose. Follow the remaining material and water through the loops of the small intestine.'],
 [397,'迴腸末端','End of the ileum','小腸在哪裡接上大腸？','Where do the intestines meet?',
  '看小腸末端從側面接入大腸。留意下方那條細長的闌尾，食物殘渣會沿著哪條路前進？',
  'The ileum joins the side of the large intestine. Find the narrow appendix below. Which way will the contents move?'],
 [400,'盲腸','Cecum','穿過迴盲瓣','Through the ileocecal valve',
  '內容物通過迴盲瓣進入盲腸。迴盲瓣能幫助防止大腸裡的內容物倒流回小腸。',
  'The contents cross the ileocecal valve into the cecum. The valve helps keep them from flowing back into the small intestine.'],
 [403,'升結腸','Ascending colon','為什麼能往上走？','How can it move upwards?',
  '看內容物後方的腸壁，收縮的位置逐漸往上移。腸壁肌肉推動內容物，即使往上也能前進。',
  'Watch the wall contract behind the contents. Contractions of the intestinal muscles can push the contents upwards.'],
 [409,'升結腸','Ascending colon','大腸再吸收水分','Recovering more water',
  '藍點代表水。小腸已經吸收大部分的水，大腸接著吸收剩下的一部分。看藍點怎麼進入腸壁。',
  'Blue dots represent water. Most has already been absorbed in the small intestine. Watch more water enter the wall of the colon.'],
 [414,'橫結腸','Transverse colon','從身體右側走到左側','Across the abdomen',
  '內容物沿橫結腸前進。水分逐漸減少，原本容易流動的內容物慢慢變得濃稠。',
  'As the contents move across the abdomen, the colon absorbs more water. Watch how the mixture gradually thickens.'],
 [420,'橫結腸','Transverse colon','腸道細菌也參與消化','Gut bacteria at work',
  '大腸裡的細菌能分解部分膳食纖維。還沒被分解的殘渣和水會繼續往前。',
  'Bacteria in the colon can break down some dietary fibre. The remaining material and water continue onwards.'],
 [426,'降結腸','Descending colon','糞便逐漸成形','Stool takes shape',
  '隨著水分減少，殘渣逐漸聚成較成形的糞便。比較一下，它和剛進大腸時的食糜有什麼不同？',
  'As more water is absorbed, the contents form stool. How does it differ from the mixture that entered the large intestine?'],
 [435,'乙狀結腸','Sigmoid colon','糞便裡只有食物殘渣嗎？','What else is in stool?',
  '糞便還含有水、細菌和腸壁脫落的細胞。看看它如何轉過這段彎曲的結腸。',
  'Stool also contains water, bacteria and cells shed from the lining of the intestine. Follow it around the bend.'],
 [442,'直腸','Rectum','直腸暫時儲存糞便','Temporary storage',
  '糞便進入直腸，使直腸壁擴張，引起便意。這時肛門仍然閉合。',
  'Stool stretches the rectal wall, triggering the urge to defecate. The anus is still closed.'],
 [451,'肛管','Anal canal','括約肌放鬆','The sphincters relax',
  '排便時，直腸收縮，肛門括約肌放鬆，糞便經過肛管，從肛門排出體外。',
  'During defecation the rectum contracts and the anal sphincters relax. Stool passes through the anal canal and exits through the anus.'],
 [457,'肛門','Anus','排遺和排泄有什麼不同？','Egestion or excretion?',
  '未被消化吸收的殘渣隨糞便排出，叫作排遺。細胞代謝產生的廢物排出體外，像尿素隨尿液排出，叫作排泄。',
  'Passing undigested material in stool is egestion. Removing metabolic waste, such as urea in urine, is excretion.']
];
export const colonCue=t=>cues.findLast(row=>row[0]<=t);
