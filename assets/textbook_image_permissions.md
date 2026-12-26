# 教科書圖像使用紀錄

## 康軒｜2026-10-08 老師回報

老師表示已向康軒教科書工作人員詢問，對方同意使用課本圖片；網站完成後計畫掛於康軒官網，反應良好可能再討論合作分潤。

後續教材優先使用老師提供、屬上述授權範圍的康軒原圖，保留出版社、書名／版本、頁碼與圖片來源；不把課本原圖標成 AI 原創或公共領域，不因其他出版社的考題相似而套用本項同意。AI 原創圖片補充缺少的封面與情境。

目前依據是老師在本對話的回報，尚未附授權訊息或書面文件。取得文件後再記錄適用的書籍、公開網站、官網刊載、圖像編修與商業合作範圍；未將「可能分潤」記為已成立的合作。此檔只記錄素材使用方向與授權依據，不作法律結論。

## 3D 解剖模型（血液循環重製）｜2026-11-22 開發登記

血液循環重製用的真實 3D 解剖網格，抽自開源資料集 Svitylo 3D Anatomy Atlas 資料包 1.2.0（上游為 Z-Anatomy，再上游為 BodyParts3D；腎臟為 Human Reference Atlas）。主要授權 CC BY-SA 4.0，腎臟 CC BY 4.0；不是課本圖像，也不是 AI 原創或公共領域，不適用康軒的同意說明。

成品放在 `assets/biology/anatomy3d/`：兩個 glb 與 `si_parts_v1.json` 是衍生資料，須維持 CC BY-SA 4.0、保留署名與改作說明，頁面上放可見的署名與授權連結。資料版本、commit、署名原文、改作（挑選、合併、空腸與迴腸切分、簡化）與 ShareAlike 注意事項見該資料夾的 `sources.md`；資料集本身是 preview 版，授權稽核尚未完成。此檔只記錄素材使用方向與授權依據，不作法律結論。

## 胸腔呼吸 3D 動畫（呼吸與氣體）｜2026-12-23 開發登記

`biology_respiration.html`「誰把胸腔撐開？」的胸腔畫格 `assets/biology/chest3d_1223_v1/`（25 格 WebP 與 `anchors.js`），由同一份開源資料集（Svitylo 3D Anatomy Atlas 1.2.0，上游 Z-Anatomy、BodyParts3D）的肋骨、胸骨、脊椎、肺、氣管與橫膈改作並預先渲染，呼吸動作為本站所加。衍生成品維持 CC BY-SA 4.0，頁面「圖像來源」有署名與授權連結；不是課本圖像，也不是 AI 生成圖。改作說明與簡化處見 [來源](biology/chest3d_1223_v1/sources.md)。原插圖 `respiration_ai_1019/chest_diaphragm.png` 保留，不再顯示。

## 排泄與排遺 3D 圖（排泄與水分）｜2026-12-24 開發登記

`biology_excretion_water.html`「都是排出去，一樣嗎？」的 `assets/biology/excretion_waste3d_1224_v1/`（WebP 與 `anchors.js`）：全身圖與大腸由開源資料集 Svitylo 3D Anatomy Atlas 1.2.0（上游 Z-Anatomy、BodyParts3D；腎臟為 Human Reference Atlas，CC BY 4.0）改作並預先渲染，大腸網格取自本站 `assets/biology/digestion3d/`（同源）。衍生成品維持 CC BY-SA 4.0，頁面「圖像來源」有署名與授權連結；不是課本圖像，也不是 AI 生成圖。例外：`colon_cut.webp`、`residue.webp` 為本站程式建模的示意；`skin_section.webp` 是 AI 教學插圖 `temperature_ai_1018/skin_section.png` 的改色副本，原檔不動。同分頁另沿用 `chest3d_1223_v1/`、`urinary3d_1224_v1/`。改作說明見 [來源](biology/excretion_waste3d_1224_v1/sources.md)。

## 手部姿勢庫（原創 3D 建模渲染）｜2026-11-28 開發登記

`assets/hands/hands_1128_v1/`：10 個姿勢 × 4 視角的透明底卡通手與接觸點標記（anchors.json），由 `tools/hands/` 的腳本用 Blender（bpy）渲染。**本站原創**，不是課本圖像、不是照片，沒有第三方素材；來源與製作說明見該資料夾的 `sources.md`、`README.md`。老師 2026-11-28 指示：以後手部動作一律用這套（`AGENTS.md` 3.2「手的畫法」）；目前還沒有任何一課實際貼上。

## 歷屆會考附圖（optics_basic_1 會考題解析卡）｜2026-12-15 開發登記

`assets/exam/optics_basic_1/`：從 103、104、108、115 年國中教育會考自然科原卷裁出的 4 張附圖（103 年第 3 題、104 年第 39 題、108 年第 47 題、115 年第 5 題）。來源為國立臺灣師範大學心理與教育測驗研究發展中心（https://cap.rcpet.edu.tw/examination.html），使用時標明出處；不是課本圖像，不適用康軒的同意說明，也不是 AI 原創或公共領域。圖未改動內容，只裁切與轉成 16 色灰階。逐張來源（年度、題號、原卷檔案）見該資料夾 `sources.md`。使用原則（老師 2026-12-26 確認）：標明出處即可；依著作權法第 9 條第 1 項第 5 款，依法令舉行之考試試題不得為著作權之標的。

## 太空世界第一課｜2026-12-17

`assets/astronomy/scale_1217/` 的深空星系群與銀河系俯視重建為本站使用 OpenAI 圖像生成工具製作的教學示意圖。未使用課本或第三方照片。詳見同資料夾的 `sources.md`。

## 第三分頁銀河系 3D 模型｜2026-12-17

`assets/astronomy/scale_1217/PIA10748.jpg` 為 NASA/JPL-Caltech 的銀河系俯視概念圖，保留原始 JPEG，教材於 3D 模型下方標示 Courtesy NASA/JPL-Caltech. 來源、使用說明及程式模擬部分見該資料夾的 `sources.md`。

## 高中力學｜測量與不確定度

封面與首頁共用本站 AI 生成的卡尺與鋼珠情境圖，刻度教學與實驗由原創程式繪製。詳見 [來源](hs_phy_01/sources.md)。

## 高中力學｜直線運動

封面及首頁使用本站 AI 生成的俯視道路圖。課內座標圖與實驗為原創程式繪製，詳見 [來源](hs_phy_02/sources.md)。

## 高中力學｜平面運動與拋體

籃球封面與課程縮圖為本站 AI 生成情境圖。向量圖、軌跡與渡河示意由程式繪製，詳見 [來源](hs_phy_03/sources.md)。

## 高中力學｜力學進階應用

滑輪封面與首頁縮圖為本站 AI 生成情境圖。課內裝置、受力圖和兩座實驗台由程式繪製，詳見 [來源](hs_phy_04/sources.md)。

## 高中力學｜圓周運動與簡諧運動

黃銅擺球與圓環封面為本站 AI 生成情境圖。課內模型與曲線均由程式繪製，詳見 [來源](hs_phy_06/sources.md)。

## 高中生物｜細胞的構造與觀察

沿用本站細胞封面與三張已登記的顯微照片。光學、穿透式及掃描式照片保留原檔與各自授權，動畫與探究圖均為自製示意，詳見[圖像與教學來源](hs_bio_01/sources.md)。

## 植物的構造｜2026-12-24 書商圖改為本站手繪

`biology_plant_structure.html` 的 9 張圖改用 `assets/biology/ch4_plant_structure_hand_1224_v1/`（程式手繪、透明背景，原始碼 `tools/art/plant_structure_1224/`）。頁面不再引用 `ch4_plant_structure_1008_v1/` 的教科書圖。

## 植物體內物質的運輸｜2026-12-24 書商圖改為本站手繪

`biology_plant_transport.html` 的 7 張圖改用 `assets/biology/ch4_plant_transport_hand_1224_v1/` 與植物構造的手繪植株剖面。

`biology_reproduction_flowers.html` 的花、雌蕊、胚珠、百合、蜜蜂、玉米與玻片器材插圖改用 `assets/biology/flower_hand_1224_v1/`（程式手繪原創、透明背景，原始碼 `tools/art/flower_1224/`）；課本照片照舊保留。

`biology_asexual_reproduction.html` 的草履蟲、酵母菌、海星、水綿、黑黴菌與青黴菌動畫改用 `assets/biology/asexual_art_1224_v1.js` 與 `assets/biology/asexual_hand_1224_v1/`（程式手繪原創，原始碼 `tools/art/asexual_1224/`）；左側課本照片照舊保留。說明見 [來源](biology/asexual_hand_1224_v1/sources.md)。

## 歷屆會考附圖（climate_ocean_8 聖嬰現象）｜2026-12-26 開發登記

`assets/climate/ocean8_cap107_44_v1.png`：107 年國中教育會考自然科（正考）第 44 題漫畫，由原卷裁出，未改動內容。來源同上一則「歷屆會考附圖」。會考屬依法令舉行之考試，依著作權法第 9 條第 1 項第 5 款，試題不得為著作權之標的；頁面仍註明年度與題號。逐張來源見該資料夾 `sources.md`。
