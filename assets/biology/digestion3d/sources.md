# 食物的旅程 1A｜食道下段與胃入口

[獨立試片](https://physical-boys-web.flyer19820218.workers.dev/biology_digest_1a) · [製作計畫](../../../docs/biology_animal_nutrition_3d_plan.md)

## cardia.glb

- 食道取自 [Svitylo 3D Anatomy Atlas 1.2.0，adult-male preview](https://github.com/authorOd/3d-anatomy-atlas/tree/4704dc61f7f9929e119ec19a57d4c497e093ddb4/packages/data/releases/1.2.0)，standard/visceral/digestive_system.glb，visceral.oesophagus，網格 2317。胃取自本站 [si_scene_v1.glb](../anatomy3d/si_scene_v1.glb) 的 visceral.stomach，來源與改作見[血液循環模型紀錄](../anatomy3d/sources.md)。兩者來自同一圖譜與人體座標。未加入腎臟、血管或其他模型。
- 上游 [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy/tree/e38ea5e6c7e22d229a975f3fde563a5aca52099e) 與 [Svitylo 署名紀錄](https://github.com/authorOd/3d-anatomy-atlas/blob/4704dc61f7f9929e119ec19a57d4c497e093ddb4/packages/data/releases/1.2.0/ATTRIBUTION.md)。上游已對胃壁教學窗與食道接合處做[幾何修正](https://github.com/authorOd/3d-anatomy-atlas/blob/4704dc61f7f9929e119ec19a57d4c497e093ddb4/packages/data/releases/1.2.0/reports/COVERAGE.md)。
- 本次改作沿食道下段外壁保留原表面，去除內層回折面，依空間最近點對齊食道末端 18 點與胃入口 25 點，細分接面並共用頂點。全表面平滑細分一次，得到 5,867 點與 11,612 個三角形。座標保留公尺、Y 向上、Z 向前。兩個開放端在食道上方截面和胃出口，賁門處無開放邊。
- 外部剖視與跟拍共用這個單層網格，腔內面、黏膜光澤與紋理為教學示意。transit.js 以賁門附近為局部原點，以毫米計算。中心路徑、金色測試食團、大小變化及 10 秒播放時間只為通行驗證，無法由此推論人體實際管徑、食團速度或壓力。圖譜仍是預覽資料，未經臨床審定。

> “Z-Anatomy — The libre 3D atlas of anatomy”, CC BY-SA 4.0, based on “BodyParts3D, © The Database Center for Life Science”, licensed under CC Attribution 4.0 International (CC BY-SA 2.1 Japan when Z-Anatomy adapted it). Adapted for Svitylo 3D Anatomy Atlas.

Physical Boys 再改作的 cardia.glb 與衍生路徑以 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。使用本站已有的 [Three.js](../../vendor/three/LICENSE) 呈現。生理背景可參考 [NIDDK 的消化系統介紹](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works)。

## 1B、1C｜[消化系統 3D 醫學版](https://physical-boys-web.flyer19820218.workers.dev/biology_digest_3d)

上述 Z-Anatomy、BodyParts3D、Svitylo 與 Physical Boys 署名同樣適用於以下六個 GLB 和衍生路徑。圖譜沿用上述 1.2.0 版與提交，改作以 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。僅擷取結構，未移植檢視器。圖譜為預覽版，供課堂辨認空間關係。

| 檔案 | 網格與改作 |
| --- | --- |
| mouth.glb | standard/skeletal/laryngeal_cartilages--teeth.glb 的 1115–1142 共 28 顆牙，搭配 standard/visceral/digestive_system.glb 的牙齦。以下未另註的臟器均取自後者。 |
| neck.glb | 舌、軟顎、懸雍垂、口咽與喉咽，會厭軟骨取自 economy/visceral/endocrine_glands--respiratory_system.glb 的 2379。頭頸和軀幹外形沿用本站 brain_scene_v1_lite.glb 與 si_scene_v1.glb。 |
| foregut.glb | 同 1A 的食道及本站胃模型，延伸到咽部。賁門對齊頂點，分開著色。另含十二指腸、胰管。 |
| glands.glb | 三對主要唾腺、副腮腺、腮腺管與下頷下腺管，肝、膽囊、膽管與胰。 |
| bowel.glb | 圖譜的 jejunum 網格包含空腸和迴腸。另含闌尾及 economy/muscular/scapulohumeral_muscles--diaphragm.glb 的 912、913 肛門括約肌部分。 |
| colon.glb | 升、橫、降、乙狀結腸原網格，保留圖譜合併於兩端的盲腸與直腸、肛管區域，名稱分界僅供定位。 |

各圖層以毫米配準。與 1A 不同，此頁是分件外觀，並未把所有接點焊成可供內視鏡通行的單一管腔。口唇、口腔底、氣管與吞嚥動作未呈現。食物流線、唾液出口、膽囊到膽管和胰管進入十二指腸處為示意，省略肝內膽管等細分支。膽汁例子從膽囊排出開始，肝臟才是製造處。未模擬流量與實際所需時間。

### 小腸檢查

在空迴腸兩個開口指定 0 和 1，以網格邊長倒數加權求解調和座標。依等值截線取中心、平滑取樣為 loops.json 的 601 點。原模型的五處急彎有表面交疊，沿原截面向中心局部收窄，共調整 5,532 個頂點中的 634 個，未重畫腸管。內容物中心逐段線性內插，畫面只呈現局部食糜。

執行 `node tools/anatomy/check_digest_path.mjs` 直接讀取發佈的 GLB 和 JSON，檢查 600 段線段與全部空迴腸三角面，交點 0 個、最長一步 3.81 mm 以內。此檢查不涵蓋其他器官或生理精度。

## 五站連播與管腔透視

- 直接使用經典版的 animal_nutrition_story_data_1012_v2、AnimalPolymer、EnzymesGeometry、AnimalDraw 與絨毛吸收模型。主畫面採用口腔、食道、胃、小腸、大腸與排遺五站。咀嚼、舌頭、食道與胃壁的位移是原網格的教學動作。食物由小塊組成，不是掃描或流體模擬。食物口腔位置、咽部與迴盲接點為示意。
- 執行 `node tools/anatomy/bake_digest_clearance.mjs` 會以實際發佈網格重新檢查食道至直腸的 6,741 個取樣值。路徑或模型有改時，用 `--write` 重建 clearance.json。每個字元減 63 是以 0.2 mm 向下取整的最近面距離，上限 12.4 mm。顯示時再扣除沿中心線離取樣點的距離，限制每個食物小塊的大小。取樣來自靜態模型，不構成動態碰撞保證。
- 膽囊、膽管、胰管及腮腺管沿用原網格的內縮面呈現液體。膽囊儲存段補上肝臟出口到膽囊管附近缺少的一小段肝管，分泌和流入腸腔的接點採示意。為便於辨別，膽汁用綠色，胰液用藍色，唾液用淡紫色。腺體局部變色表示正在分泌，並非生理色彩或細胞層次的模擬。先分開再一起觀察，並非人體依固定順序分泌。分子與絨毛放大畫面仍是經典版的二維示意。

## 2A｜[跟著食物走・口腔](https://physical-boys-web.flyer19820218.workers.dev/biology_digest_journey)

第二分頁直接讀取上述 mouth.glb、neck.glb 與 glands.glb 的牙齒、牙齦、舌、軟顎與唾腺導管。同樣適用頁首的原作者署名及 CC BY-SA 4.0。保留毫米比例，改以雙側臼齒之間為觀察原點。依網格連通性分離上下牙列，平滑細分，以下顎轉動和側移示範咀嚼。口周與臉頰內襯、舌面動作及唾液光澤為補充示意。

湯匙、飯粒與雞肉由本站以三維幾何產生。每粒飯分成三節，每束雞肉分成五節，依咀嚼週期逐漸分散，再聚攏成食團。以兩側咬合面的高度估計可用空間，沒有模擬每一小塊的碰撞、流體力學或酵素反應速率。唾液可在進食前就已分泌，特寫放大了液滴並凸顯混合時刻。展示時間與咀嚼次數僅供觀察。

外部剖視及跟拍共用同一個時鐘。口腔段在吞嚥前結束，連播時接到下方 2B。

## 2B｜吞嚥與食道

- 延用 2A 的米粒、雞肉與唾液，在第 30 秒保留各碎粒的相對位置。咽、會厭、軟顎、舌及頭部輪廓取自 neck.glb。氣管 trachea.glb 擷取自上表同一個 Svitylo economy/visceral/endocrine_glands--respiratory_system.glb 的 2414，依原圖譜位置換算成毫米、合併相同頂點，署名及 CC BY-SA 4.0 同上。喉入口至氣管間的接面與閉合為補充示意。藍綠色區分呼吸道，金色表示會厭。
- 食道及胃沿用 foregut.glb。蠕動依食團在管內的位置調整圖譜網格，管內視角沿用 1A 的黏膜材質、賁門路徑與最後 10 秒的時序。為便於辨認，放慢吞嚥、突出收縮，並調整食團形狀及大小。沒有模擬壓力、呼吸氣流或食團體積守恆。
- 生理動作參考 [Anatomy, Head and Neck, Swallowing](https://www.ncbi.nlm.nih.gov/books/NBK554405/)。翻轉限於操作畫面模型，改變觀看方向，維持同一條位置與時間曲線。

## 3A｜胃內攪拌與分批排空

- 沿用上述 foregut.glb 的胃及十二指腸，保留原始檔。執行時細分兩端，將幽門兩側的邊界頂點配對，依同一時鐘調整局部截面。保留上述圖譜署名與 CC BY-SA 4.0 授權。
- 由第 66 秒的同一團米飯與雞肉碎片開始，胃液從胃內表面附近混入。胃液以淡藍色區分。以可變形表面及碎粒示意混合，食糜形成後跟拍其中一小部分。時間經壓縮，波速、份量、回流與排空次數均供觀察，未模擬完整流體動力、酸鹼度或質量守恆。
- 顯微層次另以本站原創 3D 示意模型呈現胃上皮、含碳酸氫根的黏液和氫離子。組織與粒子分別放大，粒子相遇表示中和，省略反應產物。概念沿用本站 animal_nutrition_data_v1.js，生理機制參考 [OpenStax Anatomy and Physiology §23.4 The Stomach](https://openstax.org/books/anatomy-and-physiology/pages/23-4-the-stomach)。

## 3B｜十二指腸、乳化與水解

- 接續第 114 秒通過幽門的同一批食糜。沿用 glands.glb 的肝、膽囊、膽管及胰臟，與 foregut.glb 的胰管及十二指腸。沿用前述圖譜署名與 CC BY-SA 4.0。未更動原始模型。以導管網格內縮的表面顯示流動，沿用第一頁補出的肝管短段。膽囊容積變化、導管開口與混合為示意，綠色代表膽汁，藍色代表胰液。分開播放是為了辨識路徑，實際分泌可重疊。
- 分子層次沿用 animal_nutrition_polymer_1012_v2.js。脂質圖示範完全水解，另提示胰脂肪酶的主要產物。澱粉及蛋白質圖概括小腸內多步驟的酵素作用。學生操作以等體積理想球比較表面積。半徑改為 1/n，顆數為 n³，總表面積為原來的 n 倍。簡化油滴、膽鹽與分子大小分別放大。
- 生理參考 [NIDDK · Your Digestive System & How It Works](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works) 及 [OpenStax · Chemical Digestion and Absorption](https://openstax.org/books/anatomy-and-physiology/pages/23-7-chemical-digestion-and-absorption-a-closer-look)。

## 4A｜從皺褶到微絨毛

- 接續第二頁第 200 秒。這是獨立的局部靜態黏膜教學模型。沿用原旅程及圖譜，補建圖譜沒有的微觀層次。皺褶、絨毛、上皮和刷狀緣的外觀及顏色為示意，並非從影像分割而得。單根視野移開近鄰方便觀察。細胞層選取一小排吸收細胞，略去其他細胞及深部組織。遠景減少微絨毛數量，近景呈現約 1 µm 長、0.1 µm 寬的突起。
- 比例尺對應 3D 模型的中央焦平面。對照圖依可用寬高等比縮放，各自倍率不同。[原教材圖檔](../animal_intestine_openstax_v1.jpg) 沿用 [OpenStax College, Histology of the Small Intestine](https://commons.wikimedia.org/wiki/File:2418_Histology_Small_IntestinesN.jpg) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。顯微影像 b–d 由 Regents of the University of Michigan Medical School © 2012 提供。原檔保留，顯示時截取 a 右側吸收細胞示意、b/c 光學切片及 d 電子顯微影像。單根視野將 c 逆時針旋轉 90° 便於對照。
- 構造與尺度參考 [University of Leeds Histology Guide](https://histology.leeds.ac.uk/home/digestive/small_intestine/)、[OpenStax §23.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-5-the-small-and-large-intestines)、[Exploring the villus](https://pmc.ncbi.nlm.nih.gov/articles/PMC6040026/) 及 [Intermediate Filaments and Polarization in the Intestinal Epithelium](https://pmc.ncbi.nlm.nih.gov/articles/PMC5040974/)。

## 4B｜絨毛伸縮與輕擺

- 第二頁 3:28–3:44 的絨毛群及單根視角使用動態網格。基部留在黏膜，伸縮與側彎沿高度逐步增加。各根依位置取得不同的節奏、幅度與起始時間。外層和剖面共用同一批頂點，內部顏色用來辨別上皮與深部組織，省略血管和乳糜管。切片保持靜態。上皮細胞上的微絨毛沒有加上拍打動作。
- 參照 [On the Movements of the Intestinal Villi of the Dog (1970)](https://doi.org/10.2170/jjphysiol.20.465) 的快縮、慢伸及相鄰絨毛節奏差異。動作為教學示意，時間、幅度和側彎方向不是人體量測值。另參考 [Intravital imaging of intestinal lacteals unveils lipid drainage through contractility (2015)](https://www.jci.org/articles/view/76509) 的小鼠觀察，絨毛整體動作與乳糜管本身收縮應分開解讀。

## 4C　絨毛內的養分吸收

- [Histology Guide · Lacteals](https://histologyguide.org/EM-view/EM-313-lacteals/10-photo-1.html) 作為絨毛內部相對位置的參考。模型沿用 4B 的絨毛表面和運動，增加上皮細胞、周邊微血管網和頂端封閉的中央乳糜管。網路的分支數、顏色和粗細為示意，省略其他細胞及深部構造。
- [OpenStax Anatomy and Physiology 2e · Chapter 23](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-chapter-review) 作為養分吸收途徑的參考。葡萄糖、胺基酸穿過上皮後進入微血管。脂質選長鏈脂肪酸與單酸甘油酯重新組裝、形成乳糜微粒並進入淋巴的路徑。略去膜運輸蛋白、胞器及其他脂質途徑。
- 比例尺適用於絨毛模型。為追蹤位置，分子與乳糜微粒以放大的彩色符號表示，中心沿管腔移動。澱粉鏈和單顆葡萄糖分開示範，時間和移動速度經過調整。以上資料只用於核對結構和教學內容，沒有複製網站影像。

## 4D　脂質經淋巴進入血液

- 與[本站 3D 血液循環](../anatomy3d/sources.md)共用小腸輕量圖譜 `si_scene_v1_lite.glb`。本段只追蹤長鏈脂質包成的乳糜微粒，抵達頸部靜脈後回到腸腔。葡萄糖和胺基酸經肝門靜脈先到肝的途徑在吸收段簡述。
- [Svitylo 1.2.0 的 manifest](https://github.com/authorOd/3d-anatomy-atlas/blob/4704dc61f7f9929e119ec19a57d4c497e093ddb4/packages/data/releases/1.2.0/manifest.json) 與本頁前述圖譜同版同授權。`lymph-parts.json` 擷取 standard/lymphoid/root.glb 的腸繫膜淋巴結（3056、3058）與 economy/cardiovascular/systemic_veins.2.glb 的左頸內靜脈及左鎖骨下靜脈（2206、2232）。合併重疊頂點，換算毫米，儲存三角形與座標，顯示時重算法線。這份改作及其衍生路徑沿用上方 Z-Anatomy、BodyParts3D、Svitylo 署名，依 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 分享。
- 沿用[原淋巴課](../human_transport_lymph_journey_1013_v1.js)的流向。圖譜欠缺乳糜管至頸部的連續管道，因此另建教學示意，沿腸繫膜淋巴結接入腸淋巴幹、胸管，取常見的左靜脈角開口。左頭臂靜脈內的運動依圖譜斷面定位。淋巴管的彎曲、粗細和分支簡化，粒子放大且移動加速。
- 構造與流向核對參考 NCBI Bookshelf 的 [肝門靜脈系統](https://www.ncbi.nlm.nih.gov/books/NBK554589/) 及 [胸管](https://www.ncbi.nlm.nih.gov/books/NBK513227/)。

## 5A　腸道運送、大腸吸水與排遺

- 第二頁重用本目錄的 `foregut.glb`、`bowel.glb`、`colon.glb` 與五站版的 `loops.json`、`clearance.json`。圖譜來源、改作與 CC BY-SA 4.0 授權同上。無新增人體模型下載。
- 沿原有腸腔取樣，依管壁距離限制內容物大小。圖譜缺少可動的迴盲瓣，且肛管末端封閉，局部補上瓣口、末端開口與環狀肌肉示意，保留原有括約肌網格。空腸和迴腸之間、各段結腸之間的分界供定位用。
- 時間壓縮，腸壁收縮、含水量變化與內容物形狀為教學示意。水的藍點依圖譜表面定位，粒數不代表水量，畫面呈現一小批內容物。直腸暫存時停留供觀察。
- 生理依據見 [NIDDK 消化系統](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works) 與 [OpenStax Anatomy and Physiology 2e §23.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-5-the-small-and-large-intestines)。

### 膽汁的儲存與釋放

- 兩個分頁共用原圖譜的膽囊、膽囊管與總膽管。配合原網格補上總肝管連接處和末端至十二指腸壁的短接面。局部放大的奧狄氏括約肌與管端肌肉環共用同一個形變網格。省略膽道與胰管出口的個體差異和週期性收縮。
- 兩餐間出口阻力較大，放鬆的膽囊可接收並濃縮部分膽汁。餐後膽囊收縮，括約肌放鬆，膽囊管內的流向改變。動畫追蹤一部分膽汁，未將空腹狀態視為完全封閉，顏色、口徑、壓差、收縮幅度與時間為示意。
- 生理依據見 [Shaffer, Control of gall-bladder motor function](https://pubmed.ncbi.nlm.nih.gov/10902995/)、[NCBI, Physiology, Biliary](https://www.ncbi.nlm.nih.gov/books/NBK537107/) 及 [Sphincter of Oddi](https://www.ncbi.nlm.nih.gov/books/NBK551515/)。

### 大腸黏膜與細菌（6:26–7:00）

- 在原本的橫結腸處暫停巨觀運送。依據 [Indiana University](https://vmicro.iusm.iu.edu/hs_vm/docs/lab12_10.htm) 和 [Duke University](https://histology.oit.duke.edu/MBS/Videos/Histo/2015-Histo-GI-1/2015-Histo-GI-1_2-NOTES.pdf) 的組織學教材，補上圖譜未涵蓋的局部剖面與細胞層級示意。結腸無絨毛，吸收細胞頂端具有短微絨毛。杯狀細胞分泌黏液，上皮細胞持續更新。
- [CDC 大腸桿菌](https://www.cdc.gov/ecoli/about/kinds-of-ecoli.html) 與 [NCBI 糞便組成](https://www.ncbi.nlm.nih.gov/books/NBK539732/)。顏色、相對尺寸、數量及動作速度為教學示意。大腸桿菌僅是多種腸道細菌中的一例。

## 管子與接頭重製（*_v2.glb，2026-12-25）

- 三個 3D 頁面改讀 `neck_v2`、`foregut_v2`、`bowel_v2`、`colon_v2`、`glands_v2`、`vessels_v2`、`cardia_v2`（`.glb`）與 `loops_v2.json`。上文各節所列的原檔都保留未改，作為重建的來源。`mouth.glb`、`trachea.glb` 沿用原檔。署名同上，改作以 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。
- 重建方式：`tools/anatomy/digest_joints/build.sh`。咽、食道、胃、十二指腸、小腸、結腸先接成一體的管壁，在接縫附近重新布點並平滑，再依器官切開。相鄰器官共用同一圈頂點，`joints.js` 讓兩側的法線一致，顏色和透明度漸層過渡。
- 小腸依原圖譜的中心線與口徑重新放樣，去除急彎處互相穿插的皺褶。少數髮夾彎略微放寬（中心線最多移動約 12 mm），食物路徑隨之更新。檢查結果為交點 0 個，路徑離腸壁最近 3.3 mm。
- 胰管主幹沿用圖譜走向，側支位置取自原網格，改為由粗漸細、末端收圓的示意形狀。肝管上端補成左、右肝管的短分支，沒入肝臟。膽總管與胰管末段改由胰頭側會合，開口移到十二指腸內側壁，即原網格留有小孔的位置。先前的開口落在前壁。乳頭隆起與括約肌為示意。
- 肛管與肛門括約肌、迴盲瓣為平滑的示意形狀。頸部靜脈、上腔靜脈、主動脈與腸繫膜上動脈依 `si_scene_v1_lite.glb`、`lymph-parts.json` 的中心線和口徑重建為連續血管，未納入的分支以淡出表示。
- 重建改變的是外觀與接點，不增加圖譜的精度，仍不可作為臨床量測。
