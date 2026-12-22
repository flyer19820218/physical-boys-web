// The food remains in the lumen while we follow one chylomicron to a vein.
export const returnTimes=[310,313,323,330,339,342];
export const returnNames=[
 ['乳糜管','Lacteal'],['淋巴管','Lymph vessels'],['沿胸管上行','Thoracic duct'],
 ['匯入靜脈','Into a vein'],['回到腸腔','Back inside']
];
export const macroAt=t=>t>=313&&t<339;
export const lumenAt=t=>t>=339;
// Clock, title, narration, structure next to the moving particle.
const script=[
 [310,'跟著乳糜微粒','Follow a chylomicron',
  '回到絨毛，跟著這顆包裹脂質的乳糜微粒，看它沿著中央的乳糜管移動。',
  'Back in the villus, follow the chylomicron carrying fat down the central lacteal.'],
 [313,'乳糜管也是淋巴管','A lacteal carries lymph',
  '乳糜微粒隨淋巴液離開絨毛，進入較大的淋巴管。找找綠色管道裡的橘色小球。',
  'The chylomicron leaves the villus in lymph. Look for the orange particle in the larger green lymph vessels.',
  '腸繫膜淋巴管','Intestinal lymphatics'],
 [318,'離開小腸','Leaving the intestine',
  '淋巴液沿途流過淋巴結，再匯入較大的管道。這顆乳糜微粒還在淋巴液裡。',
  'Lymph passes through lymph nodes and collects in larger vessels. The chylomicron is still in lymph.',
  '腸淋巴幹','Intestinal trunk'],
 [323,'沿胸管上行','Up the thoracic duct',
  '胸管把淋巴液往上送。留意它到了頸部下方，往身體的左側彎。',
  'Lymph flows up the thoracic duct. Watch it bend towards the person’s left at the base of the neck.',
  '胸管','Thoracic duct'],
 [330,'淋巴在哪裡匯入血液？','Where does lymph enter blood?',
  '看綠色胸管的末端和藍色靜脈交會的地方，就在左側鎖骨附近。',
  'Look where the green thoracic duct meets the blue veins near the left collarbone.',
  '左靜脈角','Left venous angle'],
 [333,'乳糜微粒進入血液','Into the bloodstream',
  '乳糜微粒到這裡才進入血液，接下來隨血液運送。',
  'Only now does the chylomicron enter the bloodstream.',
  '左頭臂靜脈','Left brachiocephalic vein'],
 [336,'脂質先走淋巴','Through lymph first',
  '以長鏈脂質為例，乳糜微粒先進入乳糜管，隨淋巴液流經胸管，最後匯入靜脈。',
  'Chylomicrons carrying long-chain fats enter lacteals and travel in lymph through the thoracic duct into a vein.'],
 [339,'回到原來的食糜','Back to the same chyme',
  '剛才追蹤的脂質已被吸收。回到小腸，看看腸腔裡還留下什麼。',
  'The fat we followed has been absorbed. What remains in the intestinal lumen?']
];
export const returnCue=t=>script.findLast(row=>row[0]<=t);
