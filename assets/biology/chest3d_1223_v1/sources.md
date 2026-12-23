# 胸腔呼吸 3D 動畫：來源、授權與改作說明（2026-12-23）

用在 `biology_respiration.html`「誰把胸腔撐開？」分頁，取代原本整張縮放的插圖。全部由開源解剖網格改作並預先渲染，**不是課本圖像、不是 AI 生成圖，也不是實拍或醫學影像**。

| 檔案 | 說明 |
|---|---|
| `f00.webp`～`f24.webp` | 25 格，900×840；`f00`＝平靜呼氣末，`f24`＝吸氣末，中間等分。底色已合成為面板色 |
| `anchors.js` | 每格的 2D 錨點（橫膈線、箭頭、標籤、氣道、放鬆時的肋骨輪廓），由同一台相機投影同一組網格點自動產生，不要手改 |

## 來源與授權

- 資料集：Svitylo **3D Anatomy Atlas** 資料包 1.2.0（<https://github.com/authorOd/3d-anatomy-atlas>，commit `4704dc6`，`packages/data/releases/1.2.0`，`standard` 品質）。只用資料，沒有用該專案的程式碼。
- 上游：**Z-Anatomy**（<https://github.com/Z-Anatomy/Models-of-human-anatomy>），再上游 **BodyParts3D**（The Database Center for Life Science）。
- 授權：**CC BY-SA 4.0**（<https://creativecommons.org/licenses/by-sa/4.0/>）。本資料夾的畫格與錨點是衍生作品，同樣以 CC BY-SA 4.0 提供。
- 署名：

> “Z-Anatomy — The libre 3D atlas of anatomy”, CC BY-SA 4.0, based on “BodyParts3D, © The Database Center for Life Science”, licensed under CC Attribution 4.0 International (CC BY-SA 2.1 Japan when Z-Anatomy adapted it). Adapted for Svitylo 3D Anatomy Atlas.

資料集是 preview 版，沒有完整的解剖學審查；解剖正確性仍請老師把關。

## 使用的結構

肋骨 12 對、肋軟骨 10 對、胸骨（柄、體、劍突）、脊椎 C5～L3 與椎間盤、左右肺五葉、氣管、左右主支氣管、橫膈。

## 本站的改作

1. **挑選**上述結構、合併重複頂點、統一面的朝向、補起肺門開口、細分平滑。
2. **呼吸動作是本站加上的**，資料集只有一個靜態姿勢（當作平靜呼氣末）：
   - 每根肋骨是剛體，繞自己的脊柱端轉動（前端上舉、側面上舉、下位肋骨向外張開）；胸骨跟著第 1～6 肋的前端上舉並向前；肋軟骨在肋骨端與胸骨端之間連續變形，不脫節。
   - 橫膈周邊附著緣跟著下位肋骨、肋軟骨、劍突與腰椎；穹頂下降並變平。
   - 肺的外側面跟著胸壁、下緣跟著橫膈；氣管分叉處略為下移。
3. **材質、顏色、打光**由本站設定；為了一眼看出橫膈與肋骨的動作，肺、肋軟骨、胸骨與肋骨前段畫得很淡，只留橫膈、脊椎與肋骨側面清楚（2026-12-23 依老師回饋調整，視角也改成接近正面）。這是教學上的取捨，不代表這些構造真的透明。
4. 用 Blender Cycles 渲染成畫格，網頁依吸氣程度取格並淡化相鄰兩格。

## 簡化與不確定處

- 幅度是教學放大值，不是量測資料：橫膈穹頂最多下降約 45 mm（平靜呼吸約 15 mm）；第 7、8 肋側面約上舉 18～22 mm、向外 12～14 mm，胸骨上舉約 13 mm，都比平靜呼吸大得多。
- 橫膈的**腱中心**（淺色部分）在資料集沒有分開，範圍依穹頂位置近似，肌纖維走向是程式紋理。
- 沒有畫心臟、大血管、肋間肌、鎖骨、肩胛骨與腹部器官，所以兩肺之間看起來是空的。
- 肺表面的細紋是程式紋理；肺葉間裂來自資料集。
- 橘色虛線是放鬆時（`f00`）肋骨籠左右外緣的投影輪廓。
- 黃線是橫膈與「通過穹頂的冠狀面」的交線，隨同一批網格點移動；為了看清楚，它畫在肺與肋骨前面。

## 重做方法

```
npm i @gltf-transform/core @gltf-transform/extensions meshoptimizer        # 裝在暫存資料夾
node tools/anatomy/extract_chest_parts.mjs --data <releases/1.2.0> --out <mesh> --modules <node_modules>
python tools/anatomy/chest_breathing_rig.py <mesh>                          # 穿模與脫節檢查（需要 pip install bpy scipy pillow）
python tools/anatomy/render_chest_breathing.py --mesh <mesh> --work <暫存> --out assets/biology/chest3d_1223_v1 --samples 26
```

- 2026-12-23：肺的濃度提高，並在合成時沿肺的投影外形描粉紅框，方便看出肺跟著擴張（教學用標示，非解剖構造）。
