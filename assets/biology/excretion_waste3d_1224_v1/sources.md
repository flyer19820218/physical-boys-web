# 排泄與排遺 3D 圖：來源、授權與改作說明（2026-12-24）

用在 `biology_excretion_water.html`「都是排出去，一樣嗎？」分頁。除 `skin_section.webp` 外，由開源解剖網格改作或程式建模並預先渲染，**不是課本圖像、不是 AI 生成圖，也不是實拍或醫學影像**。

| 檔案 | 說明 |
|---|---|
| `body_co2／urea／faeces／sweat.webp` | 頭到大腿的身體圖，同一相機，只有器官不同 |
| `colon_bg.webp`、`colon.webp` | 調淡的骨架與小腸；大腸單獨一層 |
| `colon_cut.webp`、`residue.webp` | 大腸一小段縱剖面、一塊食物殘渣：**程式建模的示意圖** |
| `skin_section.webp` | `../temperature_ai_1018/skin_section.png`（AI 教學插圖）的改色副本：藍色靜脈改暗紅，原檔不動；不屬於下面的 CC BY-SA 衍生作品 |
| `anchors.js` | 各圖範圍與路線，自動產生，不要手改 |

同一分頁另外使用 `../chest3d_1223_v1/`、`../urinary3d_1224_v1/`，來源見各自的 `sources.md`。

同一頁「少一點，還是多排？」分頁（`../excretion_balance_1224_v1.js`）也使用 `body_urea`（網頁程式即時在身體輪廓內疊上水位；沒有另存新圖，畫面同樣適用 CC BY-SA 4.0）。

## 來源與授權

- 骨架、體表、肺、氣管、泌尿器官、血管：Svitylo **3D Anatomy Atlas** 資料包 1.2.0（<https://github.com/authorOd/3d-anatomy-atlas>，commit `4704dc6`），上游 **Z-Anatomy**、**BodyParts3D**，**CC BY-SA 4.0**；腎臟為 **Human Reference Atlas**，**CC BY 4.0**。
- 大腸、小腸：本站 `../digestion3d/colon.glb`、`bowel.glb`（同為 Z-Anatomy／BodyParts3D 衍生，CC BY-SA 4.0，見該資料夾 `sources.md`）。
- 本資料夾的 3D 算圖與錨點以 **CC BY-SA 4.0** 提供。

> “Z-Anatomy — The libre 3D atlas of anatomy”, CC BY-SA 4.0, based on “BodyParts3D, © The Database Center for Life Science”, licensed under CC Attribution 4.0 International (CC BY-SA 2.1 Japan when Z-Anatomy adapted it). Adapted for Svitylo 3D Anatomy Atlas.

> Browne K., Schlehlein H., “3D Reference Organ for Kidney, Male, Left v1.3” (doi:10.48539/HBM759.JKKF.434) and “… Right v1.3” (doi:10.48539/HBM364.QTSC.334); “3D Reference Organ for Ureter, Male, Left v1.2” (doi:10.48539/HBM434.VLQJ.299) and “… Right v1.2” (doi:10.48539/HBM852.SVFJ.388); Human Reference Atlas, CC BY 4.0. Adapted for Svitylo 3D Anatomy Atlas.

## 示意與簡化

- 大腸剖面的管徑、壁厚、皺襞間距，以及殘渣的大小、形狀、顏色都是示意。體表調淡，眼睛的缺口補成膚色；下腹到大腿內側抹成平滑表面，不顯示外生殖器（國中課堂投影用）。
- 汗腺旁的微血管由網頁程式加畫；分子、尿滴、汗珠、血球的數量與快慢只表示方向。
- 資料集是 preview 版，沒有完整的解剖學審查；解剖正確性請老師把關。

## 重做方法

```
node tools/anatomy/extract_waste_parts.mjs --data <releases/1.2.0> --out <mesh> --modules <node_modules>
python tools/anatomy/render_waste.py --mesh <mesh> --work <暫存> --out assets/biology/excretion_waste3d_1224_v1 --samples 32
```
