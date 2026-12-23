# 瑪爾斯（March）角色圖來源

| 檔案 | 來源 | 說明 |
|---|---|---|
| `full_right.png` | 老師自製角色（Physical-Boys 原創角色「瑪爾斯」） | 全身側視、朝右，1024×1536 透明底；2026-12-16 老師提供 |
| `full_front.png` | 老師自製角色（同上） | 全身正面；2026-12-16 老師提供，暫未使用 |
| `full_right_web_1216_v1.png` | 由 `full_right.png` 裁切縮圖 | 裁原圖 x 344～638、y 13～1505（頭頂到鞋底，alpha<60 的外圍光暈去掉），縮成 138×700。錨點：頭頂 y＝0、鞋底 y＝700、眼睛 x≈106（原圖 x 570）、眼睛中心 y≈76（原圖 y 175）。用於 `optics_basic_1_fullbody_1215_v1.js`（身高 160 cm、眼高 142 cm） |
| `whirl_1223_v1.png` | 由 `full_front.png`、`full_right.png`、`victory.png` 合成 | 瑪爾斯站著、右側手臂高舉握拳（甩繩子用），307×900 透明底。身體＝full_front；高舉的手臂＝full_right 的手臂轉向後放大 1.12 倍；拳頭＝victory 的拳頭。錨點：拳頭握繩點 (275, 15)、兩腳中間 x≈162、鞋底 y＝900。用於 `newton_4_force_1223_v1.js` 第 1 步 |
