# assets/earth 圖片來源

| 檔案 | 作者／來源 | 使用規範 | 修改 |
|---|---|---|---|
| `blue_marble_july_1024.jpg`（1024×512） | Blue Marble Next Generation，2004 年 7 月。NASA Earth Observatory / Reto Stöckli，[月份底圖](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/) | [NASA 影像使用規範](https://www.nasa.gov/nasa-brand-center/images-and-media/)；標示 NASA Earth Observatory，不暗示 NASA 背書 | 由本站 `assets/biology/biosphere_cinema_1011_v1/earth_july_4096.jpg` 等比例縮小；程式中投影到球面，並調亮海洋與陸地、加上照明與大氣光暈 |

- 使用處：`earth_water_1_dist_1229_v1.js`（地球上的水怎麼分配）。
- 這是衛星資料的月合成、去雲影像，不是單張照片或即時影像。
- 署名文字：`Earth image: NASA Earth Observatory / Reto Stöckli (Blue Marble Next Generation)`

## taiwan_quake_4/（地震警報賽跑，2026-12-30）

| 檔案 | 作者／來源 | 修改 |
|---|---|---|
| `wn_room_hl／wn_room_tp／wn_drill_bg／wn_sprites_1229_v1.webp` | 本站原創 3D 渲染（Blender 程式建模），不含外部素材；人物的手用站內 `tools/hands/build_hand_v2.py` 的模型 | 教室、桌椅、書櫃、學生、窗外街景都是示意，不是真實地點或人物 |
| `wn_map_1229_v1.webp` | 由 `earth_taiwan_quake_4_intensity_1229_v1.js` 算出的地圖存成圖；海岸線 Natural Earth（公有領域） | 山與海底起伏是示意，不是實測網格 |

- `wn_room_tc_1230_v1.webp`：由 `wn_room_tp` 塗掉窗外的臺北 101 而成（本站原創），當臺中教室用。
- 使用處：`earth_taiwan_quake_4_warning_1229_v1.js`。

## plates_2/（板塊、地震、火山世界圖與地球儀，2026-12-30）

| 檔案／資料 | 作者／來源 | 修改 |
|---|---|---|
| `earth_plates_2_evidence_{all,quakes,volcanoes,boundaries}_1230_v1.png` | 本站用真實資料繪製（`tools/geo/plates_maps_1230.py`） | 世界圖只畫規模 5.8 以上地震（去掉核子試爆區）與有全新世紀錄的火山 |
| 地震資料 | USGS 1965–2016 地震目錄（經 [plotly/datasets](https://github.com/plotly/datasets) `earthquakes-23k.csv`） | 地球儀取規模 6.5 以上 |
| 火山資料 | Smithsonian Global Volcanism Program 全新世火山名錄（經 plotly/datasets `volcano_db.csv`） | 地球儀只取有歷史紀錄的火山 |
| 板塊交界 | Bird, P. (2003) PB2002（[fraxen/tectonicplates](https://github.com/fraxen/tectonicplates)，ODC-By） | 小板塊併入課本的大板塊、線條簡化 |
| 海岸線 | Natural Earth（公有領域） | — |

- 使用處：`earth_plates_2.html`、`earth_plates_2_globe_1229_v1.js`、`earth_plates_2_world_1229_v1.js`。
