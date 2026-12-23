# 泌尿器官 3D 圖：來源、授權與改作說明（2026-12-24）

用在 `biology_excretion_water.html`「尿液不是膀胱做的」分頁。由開源解剖網格改作並預先渲染，**不是課本圖像、不是 AI 生成圖，也不是實拍或醫學影像**。唯一例外是 `kidney_section.webp`（AI 教學插圖的改色副本，見下表）。

| 檔案 | 說明 |
|---|---|
| `over.webp` | 左邊的身體圖（頸部到大腿） |
| `kidney.webp` | 右腎、腎動脈、腎靜脈、主動脈、下腔靜脈 |
| `ureter.webp` | 兩側腎臟、輸尿管、膀胱；血管與骨架調淡 |
| `front.webp`、`bf00`～`bf12.webp` | 骨盆冠狀切面底圖，與由扁到脹的膀胱（透明底，疊在底圖上） |
| `side.webp`、`bs00`～`bs12.webp` | 骨盆正中縱切面（從身體左側看），與同一組膀胱 |
| `wave00`～`wave23.webp` | 輸尿管一小段的縱剖面，蠕動波走一個週期 |
| `kidney_section.webp` | `../excretion_ai_1019/kidney_section.png`（老師以 Google Gemini 生成）的改色副本：藍色靜脈改暗紅，其餘不變；原檔沒有改動。不屬於下面的 CC BY-SA 衍生作品 |
| `anchors.js` | 各圖範圍與血管、輸尿管、尿道中心線等 2D 錨點，由同一批網格自動算出，不要手改 |

同一頁「少一點，還是多排？」分頁（`../excretion_balance_1224_v1.js`）也使用 `ureter`、`bf00`～`bf12`（網頁程式即時遮去 `ureter` 的靜態膀胱、疊上 `bf` 並改尿液顏色；沒有另存新圖，畫面同樣適用 CC BY-SA 4.0）。

## 來源與授權

- 資料集：Svitylo **3D Anatomy Atlas** 資料包 1.2.0（<https://github.com/authorOd/3d-anatomy-atlas>，commit `4704dc6`，`packages/data/releases/1.2.0`，`standard` 品質）。只用資料，沒有用該專案的程式碼。
- 上游：**Z-Anatomy**（<https://github.com/Z-Anatomy/Models-of-human-anatomy>），再上游 **BodyParts3D**。授權 **CC BY-SA 4.0**（<https://creativecommons.org/licenses/by-sa/4.0/>）。
- 腎臟（皮質、腎柱、腎錐體、腎乳頭、腎門）：**Human Reference Atlas**，**CC BY 4.0**（<https://creativecommons.org/licenses/by/4.0/>）。
- 本資料夾的 3D 算圖與錨點是衍生作品，以 **CC BY-SA 4.0** 提供。

> “Z-Anatomy — The libre 3D atlas of anatomy”, CC BY-SA 4.0, based on “BodyParts3D, © The Database Center for Life Science”, licensed under CC Attribution 4.0 International (CC BY-SA 2.1 Japan when Z-Anatomy adapted it). Adapted for Svitylo 3D Anatomy Atlas.

> Browne K., Schlehlein H., “3D Reference Organ for Kidney, Male, Left v1.3” (doi:10.48539/HBM759.JKKF.434) and “… Right v1.3” (doi:10.48539/HBM364.QTSC.334); “3D Reference Organ for Ureter, Male, Left v1.2” (doi:10.48539/HBM434.VLQJ.299) and “… Right v1.2” (doi:10.48539/HBM852.SVFJ.388); Human Reference Atlas, CC BY 4.0. Adapted for Svitylo 3D Anatomy Atlas.

（第二段照資料集原句保留；資料集實際沒有採用 HRA 的輸尿管。）資料集是 preview 版，沒有完整的解剖學審查，授權稽核仍標示 pending；解剖正確性請老師把關。

## 哪些是真實網格、哪些是示意

- **資料集網格**：腎臟與腎盂、輸尿管、膀胱（半滿時的外形）、前列腺、尿道的走向、主動脈、下腔靜脈、腎動靜脈與腎內分支、髂總血管、下段肋骨、脊椎、骨盆、股骨、體表。
- **由網格改作**：`over`、`ureter`、`front`、`side` 的輸尿管或尿道依網格中心線重畫成粗細均勻的管，略為加粗；體表調淡，會陰部體表沒有使用，補同色底；`over` 的下腹到大腿內側再抹成平滑表面（國中課堂投影用）。`side` 的身體外形是體表網格與正中平面的交線，已抹平並補起會陰的缺口。
- **本站示意**：
  - 膀胱由扁到脹的形狀變化與膀胱壁內面。資料集只有一個靜態姿勢；扁與脹兩端由程式變形，不對應任何毫升數。脹大時壁變薄的比例也是示意。
  - `wave` 輸尿管蠕動段整段由程式建模，管徑與收縮幅度都放大；真實的蠕動較慢，尿團也較長。
  - 血球、尿滴、箭頭與流速由網頁程式畫，只表示方向。
  - 膀胱與尿道兩個畫面裡的輸尿管，由網頁程式依網格中心線畫成管，下端跟著膀胱移動。
- 沒有畫括約肌、腎上腺、腸與其他腹部器官、陰莖與陰囊的內部構造，也沒有女性的尿道（較短）。

血色：全站血液與靜脈不畫藍色。動脈與含氧多的血鮮紅，靜脈與含氧少的血暗紅。

## 重做方法

```
npm i @gltf-transform/core @gltf-transform/extensions meshoptimizer        # 裝在暫存資料夾
node tools/anatomy/extract_urinary_parts.mjs --data <releases/1.2.0> --out <mesh> --modules <node_modules>
python tools/anatomy/render_urinary.py --mesh <mesh> --work <暫存> --out assets/biology/urinary3d_1224_v1 --samples 40     # 需要 pip install bpy scipy pillow
```
