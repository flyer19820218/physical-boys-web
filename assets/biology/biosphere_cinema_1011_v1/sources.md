# 生物圈尺度運鏡：影像與比例紀錄

核對日期：2026-10-11。此段為不同來源影像串接的教學模型，不是同一地點、同一生物一路拍到太空的紀錄片。沒有校準比例尺的顯微照片與鴨照片，不可用螢幕像素直接量測生物。

## 原始影像

| 網站素材 | 作者與來源 | 使用條件 | 本教材修改 |
|---|---|---|---|
| `paramecium_1800.jpg`，草履蟲 Paramecium caudatum | MTadey，[Wikimedia Commons 原圖頁](https://commons.wikimedia.org/wiki/File:Param%C3%A9cium_caud%C3%A1tum.jpg)，2019-05-06 自作顯微照片 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)；保留作者、來源、授權連結與修改聲明，不暗示背書 | 3264×2448 等比例縮為 1800×1350；JPEG；播放時裁切、平移、縮放；未重畫生物 |
| `mallard_1920.jpg`，綠頭鴨雌鳥 Anas platyrhynchos | CEKeech，[Wikimedia Commons 原圖頁](https://commons.wikimedia.org/wiki/File:On_a_Golden_Pond,_230821_DSCN1974.jpg)，2023-08-21，Cedar Mill Wetlands | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)；仍保留作者與來源方便查證 | 3088×1737 等比例縮為 1920×1080；JPEG；播放時裁切、平移、縮放；未重畫生物 |
| `earth_july_4096.jpg`，Blue Marble Next Generation，2004 年 7 月 | NASA Earth Observatory / Reto Stöckli，[資料集及署名規範](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/)，[月份底圖](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/) | [NASA 影像使用規範](https://www.nasa.gov/nasa-brand-center/images-and-media/)；按資料集要求標示 NASA Earth Observatory，不暗示 NASA 背書。此規範不可泛化至 NASA 網站上的第三方受保護影像 | 5400×2700 等比例縮為 4096×2048；投影到球面、取景、照明與光暈。這是衛星月合成、去雲的地表資料，不是單張照片或即時影像 |
| `earth_globe_fallback.png` | 由上一項 NASA 紋理及本教材的球面 UV／照明算式產生 | 隨上一項保留 NASA 來源及修改說明 | 原創渲染；只在立體渲染無法使用時提供靜態球體。介面不假稱靜態備援可旋轉 |

原始檔與本機驗證影像另存於本機 `originals/`、`qa/`、`qa_20s_apple/`，不把這些大型工作檔加入學生網頁。公開網頁的「影像來源與尺度說明」已附作者、來源、授權及修改方式。

## 蘋果皮比喻與尺度

- 地球平均半徑約 6,371 km；[NASA Earth Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html)。
- 本教材依老師指定，用海平面上下各約 10 km、總厚約 20 km 比較尺度。這不是生命分布的硬邊界，也不代表各深度都有同樣多的生物。
- 地球模型直徑若為 10 cm = 100 mm，薄層換算為 `20 ÷ (2 × 6371) × 100 = 0.156961… mm ≈ 0.16 mm`。
- 蘋果剖面為本教材程式繪製的原創教學示意，不是實拍。果皮邊緣為了辨識而放大；真正果皮厚度因水果而異，不能把 0.16 mm 說成果皮實測值。
- 局部剖面厚度先放大 4 倍，退到整顆地球後恢復 `±10 / 6371` 的相對半徑；1280×720 畫布中最後的整層約 0.81 px。藍色地球光暈是光影效果，不是生物圈厚度。
- 四鏡頭全程 20 秒；最後停住，讓學生讀比例、旋轉地球或重播。影像上的移動是數位運鏡，不是草履蟲或鴨的錄影動作。

## 2026-12-24 手刻版（`biosphere_cinema_1224_v1.js`／`.css`）

頁面改用 1224 版；1011 版程式與素材原封保留當備援。老師 2026-12-24 指定：草履蟲改為手繪、地球沿用站上 NASA 資料。

- **不再顯示** `paramecium_1800.jpg`（檔案保留給 1011 版）；1224 版的來源清單已移除該照片。
- **沿用**：`mallard_1920.jpg`（未重畫）、`earth_july_4096.jpg`（投影到球面；為了教室投影看得清楚，把海洋與陸地調亮，另加照明與藍色光暈）、`earth_globe_fallback.png`。
- **新增手繪（Canvas 程式繪製，原創，無外部圖片）**：尾草履蟲（改作自本站 `asexual_art_1224_v1.js`）、剖面地形、雲、海水、細菌與真菌孢子、斑頭雁、跳蛛、臺灣黑熊、抹香鯨、鮟鱇魚、小飛象章魚、獅子魚、端足類、透光帶放大窗（海龜、魚、珊瑚、藻類）、蘋果剖面、兩個放大鏡。
- **比例**：剖面高度每公里 28.6 畫布單位，全程按真實比例；拉遠時厚度也一路按比例，不再放大 4 倍，最後 ±10 km 約 0.82 畫布單位。生物大小、水平距離、放大鏡裡的薄層厚度都不按比例。草履蟲、動物的顏色與動作是示意。

| 畫面數字 | 依據 |
|---|---|
| 草履蟲約 0.2～0.3 mm | [Paramecium caudatum](https://en.wikipedia.org/wiki/Paramecium_caudatum)：170～330 µm，多為 200～300 µm |
| 細菌、真菌孢子約 9,000 m | [Georgia Tech 對高空採樣研究的說明](https://biosciences.gatech.edu/node/2254)：約 4～6 英里（約 6.4～9.7 km）；以細菌為主，也有真菌 |
| 斑頭雁約 7,000 m | [衛星追蹤研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC3574432)：最高 7,290 m；多數時間飛得低很多 |
| 跳蛛約 5,500 m | [Euophrys omnisuperstes](https://en.wikipedia.org/wiki/Euophrys_omnisuperstes)：確認的標本 4,400～5,900 m；6,700 m 的紀錄鑑定有疑問，不採用 |
| 臺灣黑熊約 2,000 m、多在 1,000～3,000 m | [林業及自然保育署文件](https://conservation.forest.gov.tw/File.aspx?fno=62676)：250～3,800 m，約八成五在 1,000～3,000 m |
| 鮟鱇魚約 1,500 m | [Humpback anglerfish](https://en.wikipedia.org/wiki/Humpback_anglerfish)：最常見於 200～1,500 m |
| 小飛象章魚約 4,000 m | [Oceana](https://oceana.org/marine-life/dumbo-octopus/)：100～7,000 m，取範圍中段 |
| 獅子魚約 8,300 m | [Natural History Museum](https://nhm.ac.uk/discover/news/2023/april/deepest-ever-fish-filmed-depth-8336-metres.html)：拍攝深度 8,336 m |
| 端足類約 10,900 m | [Hirondellea gigas 研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC6449124)：挑戰者深淵 10,897 m |
| 抹香鯨約 1,000 m | [Alaska Department of Fish and Game](https://www.adfg.alaska.gov/index.cfm%3Fadfg%3Dspermwhale.printerfriendly)：例行約 610 m，可超過 3,000 m；1,000 m 是牠潛得到的深度，不是平均值 |
| 透光帶約 0～200 m | [WHOI Ocean Elevator](https://www.whoi.edu/ocean-elevator/index.html) |

聖母峰 8,849 m、玉山 3,952 m 由老師指定；海溝底有細菌、小飛象章魚與鮟鱇魚的習性描述採通行常識，未逐一開啟來源頁核對。

## 整合與驗證界線

在 `biology_intro.html` 的三個既有 chapter1 adapter 之後載入新 JS，再呼叫 `BiosphereCinema.mount()`。原本的生物圈 `.board` 隱藏保留，所有 ID、原始 SVG 座標及原始 inline JS 未改；其他分頁、酵母實驗、題目及全站首頁樣式未改。

驗證：JS 語法、素材存在、原始來源逐字比對、真實影像的 native Canvas 逐幀像素變化、比例算式，以及模擬 DOM 中的選鏡頭、播放結束、拖曳、重播、雙語、全螢幕進退、非作用分頁暫停與失敗提示。

尚未驗證：真正瀏覽器的 WebGL shader、CSS computed style／版面截圖、瀏覽器字體，以及實機 iPad 觸控與全螢幕。模擬事件或 native Canvas 渲染不等於完成這些驗證。
