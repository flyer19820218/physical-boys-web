# 人類與環境（三課）動畫重做設計規劃（2026-10-24 草案 v1）

三課檔案（檔名不變）：`biology_environmental_diversity.html`、`biology_environmental_threats.html`、`biology_environmental_conservation.html`。
做法和「生物圈與生態關係」四課一樣：**整課重做，每個觀察都是「連續播放＋步驟鈕」的自動動畫，圖是 AI 插圖＋程式畫的符號。** 動畫由 Opus 一次一個（`AGENTS.md` 13.5），其餘（文字、頁面、圖片處理、檢查、git）由 Sonnet。
規則沿用：不放課本頁碼、圖號、出版社名；標題不加章號；測驗只出選擇題（舊頁的「我的觀察紀錄」文字框拿掉）；畫面上每一種東西都要有名字；AI 圖標「AI 教學插圖，非實拍」；封面無字。

---

## 0. 這份文件怎麼用

| 誰 | 讀哪裡 |
|---|---|
| 老師 | §1 設計總覽、§2～§4 三課的分頁與動畫、§7 待老師決定 |
| Antigravity（生圖） | **§5 生圖清單與 prompts**（一條一張，整段貼上即可）；機器可讀版 `environment_ai_manifest_1024.jsonl` |
| Sonnet | §6 工作流程與主程式要做的事 |
| Opus（動畫） | 自己那一個動畫的段落＋§8「給動畫代理的共同規則」 |

---

## 1. 設計總覽

### 1.1 現況與問題

舊版三課共 13 個分頁，來源是 `environment_lessons_1010_v1.js`：每個分頁是「共用的 3D 小模型（`ecosphere_models`）＋課本原圖瀏覽＋一段長文字」。問題和生態第 4 課舊版相同：
1. 模型是符號堆疊（色塊、方塊、可旋轉的小地景），學生看不出「為什麼是這樣」，沒有因果步驟；
2. 要學生自己在文字、模型、原圖之間跳來跳去，認知負荷高；
3. 文字很長、很多「保留問題、不預填答案」的語句，學生沒有東西可以動手看；
4. 與已重做的單元（遺傳、地球上的生物、生物圈與生態）風格斷開。

**舊檔全部保留不刪**（`environment_lessons_1010_v1.js`、`environment_originals_1010_v1/`）。課本原圖（真實照片）**仍然保留**在每個分頁的「照片」檢視，當作觀察證據（`AGENTS.md` 第九定律之二：有真圖用真圖）；AI 插圖與動畫只負責「解釋機制、尺度與動態」。

### 1.2 整個單元的主線

> **多樣性是什麼 → 它怎麼被改變 → 怎麼知道保護有沒有用。**
> 三課各一個動詞：**看懂（比較）→ 追問（機制與證據）→ 驗證（追蹤成效）**。

| 課 | 主問題 | 一句話 | 全課貫穿的動作 |
|---|---|---|---|
| 第 1 課 多樣性 | 「很多」和「很不一樣」是同一件事嗎？ | 多樣性＝差異，不是數量 | **比**：個體內、物種間、生態系間 |
| 第 2 課 威脅 | 一個壓力，改變了生命的哪一個條件？ | 壓力→機制→證據 | **追**：從原因一路追到後果 |
| 第 3 課 保育 | 做了措施，怎麼知道有效？ | 措施≠成效，要追蹤 | **驗**：用同樣方法重複記錄 |

### 1.3 和前面單元、三課之間「不重複」

| 已教（不再重教，只用一句橋接） | 在哪一課 | 本單元的接法 |
|---|---|---|
| 森林層次、樣方、捉放法、族群收支與負荷量、演替 | 生態第 1 課 | 第 1 課「數量 vs 種數」只用結果；第 2 課 `harvest` 用「進／出」的水槽，只借用「族群收支」這個想法；第 3 課 `assess`、`monitor` 提到「捉放法、樣方是追蹤用的方法」 |
| 食物鏈／網、能量金字塔、分解者、碳氮循環 | 生態第 2 課 | 第 2 課 `magnify` 是**能量越往上越少、難排除物質濃度越往上越高**的對照，不重講金字塔；`chain` 的「分解者耗氧」只一句；第 1 課 `composition` 的食物網只看「有沒有替代路徑」，不講能量 |
| 互利／片利／寄生／競爭、生物防治、外來種要先評估 | 生態第 3 課 | 第 2 課 `stages` 講的是**外來種怎麼走到「入侵」（到達→建立→擴散→危害）**，不講「引入前評估」；福壽螺只出現在 `stages` 的說明一行；珊瑚白化 `coral` 回扣「共生藻是互利」 |
| 環境條件（雨量、溫度、光、流動、鹽度）、溶氧與水溫、山地隨海拔變冷、公平比較、證據 vs 推論、重複調查 | 生態第 4 課 | 第 1 課 `mosaic` 直接用「條件不同→住的不同」；第 2 課 `chain` 接 `oxygen`；第 2 課 `shift` 接 `mountain`（「山地隨海拔變冷」）；第 1 課 `green`、第 3 課 `track` 接 `fairtest`／`evidence`（公平比較、重複調查） |
| 溫室效應原理、氣候變遷 | 地科「溫室效應與氣候變遷」 | 第 2 課 `shift` 第 2 步只放一張小圖當前提，不再教機制，畫面標「地科學過」 |

---

## 5. 生圖總表（47 條 prompt）

| ID | 畫面 | 型式 | 主體數 | 切出的檔名（左到右） | 用在哪 | 必要？ |
|---|---|---|---|---|---|---|
| BD0 | 封面：潮池裡的許多種生命 | 封面，全幅，不去背 | — | `biology_environmental_diversity_1024_v1.jpg` | 第 1 課封面、首頁卡片 | 必要 |
| BD1a | 異色瓢蟲（一）：三種花色 | 白底去背圖 | 3 | `BD1_ladybird_orange19.png`、`BD1_ladybird_orange0.png`、`BD1_ladybird_black2red.png` | frogs、response | 必要 |
| BD1b | 異色瓢蟲（二）：另外三種花色 | 白底去背圖 | 3 | `BD1_ladybird_black4red.png`、`BD1_ladybird_pale.png`、`BD1_ladybird_patch.png` | frogs、response | 必要 |
| BD2 | 四種稻米（碗裝） | 白底去背圖 | 4 | `BD2_rice_white.png`、`BD2_rice_brown.png`、`BD2_rice_black.png`、`BD2_rice_red.png` | uses（食物、遺傳資源） | 必要 |
| BD3 | 草地四種昆蟲 | 白底去背圖 | 4 | `BD3_honeybee.png`、`BD3_dragonfly.png`、`BD3_swallowtail.png`、`BD3_cricket.png` | count（可選配角）、timing（蜜蜂） | 必要 |
| BD4 | 珊瑚礁與許多魚（數種類用） | 全幅場景，不去背 | — | `BD4_reef.jpg` | count 第 4 步 | 必要 |
| BD5 | 一個地區的許多生態系（斜俯視全景） | 全幅場景，不去背 | — | `BD5_mosaic.jpg` | mosaic、boundary | 必要 |
| BD6 | 森林居民（臺灣） | 白底去背圖 | 4 | `BD6_blue_magpie.png`、`BD6_muntjac.png`、`BD6_swinhoes_pheasant.png`、`BD6_macaque.png` | residents 第 1 步 | 必要 |
| BD7 | 溪流居民（臺灣） | 白底去背圖 | 4 | `BD7_shovel_jaw_fish.png`、`BD7_mayfly_nymph.png`、`BD7_brown_dipper.png`、`BD7_river_snail.png` | residents 第 2 步、fishway（苦花）、casefile | 必要 |
| BD8a | 生活資源（一）：棉、繭、木材 | 白底去背圖 | 3 | `BD8_cotton.png`、`BD8_silk_cocoons.png`、`BD8_timber.png` | uses 第 2 步 | 必要 |
| BD8b | 生活資源（二）：橡膠、紅豆杉、竹筍 | 白底去背圖 | 3 | `BD8_rubber_tapping.png`、`BD8_yew_twig.png`、`BD8_bamboo_shoots.png` | uses 第 2、3 步 | 必要 |
| BD9a | 自然的熱帶雨林樹冠（斜俯視） | 全幅場景，不去背 | — | `BD9a_rainforest.jpg` | green（左） | 必要 |
| BD9b | 整齊的油棕園（斜俯視） | 全幅場景，不去背 | — | `BD9b_palm_plantation.jpg` | green（右） | 必要 |
| TH0 | 封面：暮色的路與森林邊緣的石虎 | 封面，全幅，不去背 | — | `biology_environmental_threats_1024_v1.jpg` | 第 2 課封面、首頁卡片 | 必要 |
| TH1a | 連續森林樹冠（正上方） | 全幅場景，不去背 | — | `TH1a_forest_top.jpg` | edge、fragment、corridor（底圖） | 必要 |
| TH1b | 農地拼塊（正上方） | 全幅場景，不去背 | — | `TH1b_farmland_top.jpg` | edge、fragment、corridor（農地底圖） | 必要 |
| TH2 | 石虎（兩個姿勢） | 白底去背圖 | 2 | `TH2_leopard_cat_stand.png`、`TH2_leopard_cat_walk.png` | fragment、corridor | 必要 |
| TH3 | 森林內部與邊緣的剖面 | 全幅場景，不去背 | — | `TH3_edge_section.jpg` | edge 第 4 步 | 必要 |
| TH4 | 黑鮪（成魚與幼魚） | 白底去背圖 | 2 | `TH4_bluefin_adult.png`、`TH4_bluefin_juvenile.png` | harvest、magnify | 必要 |
| TH5 | 四種外來生物（臺灣常見的例子） | 白底去背圖 | 4 | `TH5_red_eared_slider.png`、`TH5_crayfish.png`、`TH5_green_iguana.png`、`TH5_spot_legged_treefrog.png` | pathway、stages | 必要 |
| TH6 | 藤蔓蓋滿樹冠 | 全幅場景，不去背 | — | `TH6_vine_smother.jpg` | stages 第 5 步 | 必要 |
| TH8 | 同一座池塘：藻華爆發（以 HB5 池塘為底） | 編輯圖（以另一張為底） | — | `TH8_pond_bloom.jpg` | chain 第 3 步（與 HB5 淡入淡出）、judge | 必要 |
| TH10a | 汙染來源（一）：工廠、車流、噴灑的田 | 白底去背圖 | 3 | `TH10_factory.png`、`TH10_traffic.png`、`TH10_sprayer_field.png` | sources | 必要 |
| TH10b | 汙染來源（二）：排水口、魚塭、畜牧場 | 白底去背圖 | 3 | `TH10_drain.png`、`TH10_fish_farm.png`、`TH10_livestock.png` | sources | 必要 |
| TH11 | 海洋食物鏈四成員 | 白底去背圖 | 4 | `TH11_diatoms.png`、`TH11_copepod.png`、`TH11_sardine.png`、`TH11_mackerel.png` | bioacc、magnify | 必要 |
| TH12 | 怕熱的高山代表：櫻花鉤吻鮭與高山杜鵑 | 白底去背圖 | 2 | `TH12_formosan_salmon.png`、`TH12_alpine_rhododendron.png` | shift 第 4 步 | 必要 |
| TH13 | 櫻花盛開、花苞與綠繡眼 | 白底去背圖 | 3 | `TH13_cherry_bloom.png`、`TH13_cherry_buds.png`、`TH13_white_eye.png` | timing | 必要 |
| TH14a | 健康的珊瑚群體 | 全幅場景，不去背 | — | `TH14a_coral_healthy.jpg` | coral（第 1、2 步） | 必要 |
| TH14b | 同一群珊瑚：白化 | 編輯圖（以另一張為底） | — | `TH14b_coral_bleached.jpg` | coral 第 3、4 步（與 TH14a 淡入淡出） | 必要 |
| CV0 | 封面：黎明的沙灘與回海的小海龜 | 封面，全幅，不去背 | — | `biology_environmental_conservation_1024_v1.jpg` | 第 3 課封面、首頁卡片 | 必要 |
| CV1a | 綠蠵龜（成體、帶標籤成體、幼龜） | 白底去背圖 | 3 | `CV1_green_turtle_adult.png`、`CV1_green_turtle_tagged.png`、`CV1_hatchling.png` | turtle、toolbox | 必要 |
| CV1b | 綠蠵龜（亞成體）與沙中卵窩剖面 | 白底去背圖 | 2 | `CV1_juvenile.png`、`CV1_nest_cutaway.png` | turtle | 必要 |
| CV2 | 海龜產卵沙灘（黎明） | 全幅場景，不去背 | — | `CV2_nesting_beach.jpg` | turtle 第 1 步、toolbox 第 2 步 | 必要 |
| CV3 | 近岸海草床與覓食的綠蠵龜 | 全幅場景，不去背 | — | `CV3_seagrass.jpg` | turtle 第 4 步 | 必要 |
| CV5a | 河上有落差的橫向堰 | 全幅場景，不去背 | — | `CV5a_weir.jpg` | fishway 第 1 步 | 必要 |
| CV5b | 同一條河：旁邊加了魚梯 | 編輯圖（以另一張為底） | — | `CV5b_weir_fishway.jpg` | fishway 第 2 步（與 CV5a 淡入淡出） | 必要 |
| CV5c | 魚梯縱剖面 | 全幅場景，不去背 | — | `CV5c_fishway_section.jpg` | fishway 第 4 步 | 必要 |
| CV5d | 洄游水生生物：鰻魚與吻鰕虎 | 白底去背圖 | 2 | `CV5_eel.png`、`CV5_goby.png` | fishway 第 4 步 | 必要 |
| CV6a | 植被覆蓋的陸橋（斜俯視） | 全幅場景，不去背 | — | `CV6a_overpass.jpg` | corridor 第 2 步 | 必要 |
| CV6b | 路下的涵洞通道剖面 | 全幅場景，不去背 | — | `CV6b_underpass.jpg` | corridor 第 3 步 | 必要 |
| CV7a | 自動相機（綁在樹幹上） | 白底去背圖 | 1 | `CV7_camera_trap.png` | monitor | 必要 |
| CV7b | 紅外線夜拍風格的石虎畫面 | 全幅場景，不去背 | — | `CV7b_ir_frame.jpg` | monitor | 必要 |
| CV8a | 生活用品（一）：循環杯、紙杯、購物袋 | 白底去背圖 | 3 | `CV8_reusable_cup.png`、`CV8_paper_cups.png`、`CV8_tote_bag.png` | tradeoff | 必要 |
| CV8b | 生活用品（二）：自行車、公車、餐具組 | 白底去背圖 | 3 | `CV8_bicycle.png`、`CV8_bus.png`、`CV8_meal_set.png` | tradeoff | 必要 |
| CV9 | 野外觀察用具 | 白底去背圖 | 4 | `CV9_notebook.png`、`CV9_binoculars.png`、`CV9_camera.png`、`CV9_hand_lens.png` | citizen（補充） | 可選（補充） |
| CV10 | 飛魚（滑翔與游泳） | 白底去背圖 | 2 | `CV10_flying_fish_glide.png`、`CV10_flying_fish_swim.png` | season | 必要 |
| CV11 | 天然素材四種 | 白底去背圖 | 4 | `CV11_bamboo.png`、`CV11_pandan.png`、`CV11_areca_sheath.png`、`CV11_banana_leaf.png` | materials（補充） | 可選（補充） |
