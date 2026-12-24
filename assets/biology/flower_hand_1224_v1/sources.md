# 開花植物生殖：程式手繪插圖（2026-12-24）

- 性質：本站原創教學插圖，以程式碼逐一繪製（形狀、光影、細胞紋理都由程式算出），不是照片，也不是 AI 生成圖；沒有描摹或讀入任何參考圖片。大小、顏色與比例為示意。
- 產生方式：`tools/art/flower_1224/render_all.sh`（Python：numpy、scipy、Pillow；共用畫筆 `kit.py`、花的零件 `parts.py`）。
- 動畫端：`assets/biology/flower_art_1224_v1.js`。圖檔為 2 倍尺寸，程式內座標一律用 1 倍。

| 檔案 | 內容 | 用在 |
|---|---|---|
| peach.webp | 桃花縱切：4 片花瓣（前方 1 片已切除）、雄蕊、雌蕊、萼片、花托；子房縱切見 1 枚胚珠 | 花的構造、授粉、子房變果實 |
| pistil.webp | 雌蕊縱切，8 枚胚珠 | 花粉管、多粒種子 |
| single.webp、ovule.webp、ovuleCoat.webp | 單胚珠子房、倒生胚珠、變成種皮的狀態 | 一條管，找一顆胚珠（單胚珠） |
| multi.webp、multiFruit.webp | 5 枚胚珠的子房、發育成果實的狀態 | 一條管，找一顆胚珠（多胚珠） |
| ovuleModel.webp | 胚珠放大示意（卵與極核由動畫畫上） | 胚珠放大 |
| lily.webp、lilyAnther.webp、grainLily.webp | 百合（花被 6、雄蕊 6、柱頭 3 裂）、花藥、花粉 | 觀察實驗、做玻片 |
| blossom.webp、bee.webp、beePollen.webp、wing.webp | 整朵花、蜜蜂、蜂身上的花粉、翅 | 蟲媒模型 |
| marigold.webp、marigoldUV.webp | 驢蹄草型的黃花：一般光、紫外光示意 | 紫外光路標 |
| cornTassel.webp、cornEar.webp | 玉米雄花穗（莖頂）、雌花穗與玉米鬚（莖中段） | 風媒模型 |
| tweezers.webp、scalpel.webp | 鑷子、解剖刀 | 觀察實驗 |
| grain.webp | 花粉粒 | 全課 |
