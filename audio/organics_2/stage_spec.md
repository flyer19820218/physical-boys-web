# magnetism_1 stage 規格

由 `tools/voice/lesson_studio/build_lesson.py` 從稿子自動產生，請改稿子或腳本，不要手改 `stage.json`。

- `page`：課程頁 `magnetism_1.html`。
- `cuts`：播到 `＊切頁：<標題>` 時，點 `.tab-button[data-tab=tab]`，再點 `.sub-tab-btn[data-sub=sub]`。標題必須與稿子完全一致（共 5 個）。
- `at`：播到第 N 句（說話行編號，兩位數，與 manifest 的 `id` 相同）時，切到指定 tab／sub（共 50 個）。
- `subs`：該句的字幕顯示字。只放字幕和念的字不同的句子：N 極／S 極（恩極→N 極、艾斯極→S 極）與國字數字轉阿拉伯數字（五十牛頓→50 牛頓），其餘字不變；`pins` 是釘選黃條同樣的轉換（共 49 句）。沒列在 `subs` 的句子，字幕直接顯示 `text`。

句號有兩種寫法，不要混用：`id`／`stage.json` 的 key 是兩位數（01–106）；音檔檔名是三位數（`001_yanjun.mp3`–`106_...`），說話者對應 彥君=yanjun、曉臻=xiaozhen、合聲=hesheng。

## cuts

- 原油黑漆漆一桶，怎麼變出瓦斯、汽油和瀝青？ → `tab1` / `hydro`
- 瓦斯爐火平常是藍的，為什麼有時變黃還燻黑鍋底？ → `tab2` / `burn`
- 酒精和醋結構裡都有 OH，為什麼醋是酸的、酒精不是？ → `tab3` / `alcohol`
- 刺鼻的醋酸加上醇類，怎麼變出香蕉的水果香？ → `tab4` / `ester`
- 豬油在室溫會凝固、沙拉油卻是液態，油脂也是酯類嗎？ → `tab5` / `fats`

## at

- 第 01 句 → `tab1` / `hydro`
- 第 07 句 → `tab1` / `hydro`
- 第 12 句 → `tab1` / `hydro`
- 第 17 句 → `tab1` / `hydro`
- 第 20 句 → `tab1` / `hydro`
- 第 23 句 → `tab1` / `tower`
- 第 25 句 → `tab1` / `tower`
- 第 26 句 → `tab1` / `tower`
- 第 28 句 → `tab1` / `tower`
- 第 30 句 → `tab1` / `tower`
- 第 32 句 → `tab1` / `tower`
- 第 34 句 → `tab2` / `burn`
- 第 37 句 → `tab2` / `burn`
- 第 39 句 → `tab2` / `burn`
- 第 41 句 → `tab2` / `burn`
- 第 42 句 → `tab2` / `fuels`
- 第 45 句 → `tab2` / `fuels`
- 第 47 句 → `tab2` / `fuels`
- 第 48 句 → `tab2` / `fuels`
- 第 50 句 → `tab2` / `fuels`
- 第 51 句 → `tab2` / `fuels`
- 第 52 句 → `tab3` / `alcohol`
- 第 55 句 → `tab3` / `alcohol`
- 第 57 句 → `tab3` / `alcohol`
- 第 59 句 → `tab3` / `alcohol`
- 第 62 句 → `tab3` / `acid`
- 第 65 句 → `tab3` / `acid`
- 第 67 句 → `tab3` / `acid`
- 第 70 句 → `tab3` / `acid`
- 第 72 句 → `tab3` / `acid`
- 第 73 句 → `tab3` / `acid`
- 第 74 句 → `tab4` / `ester`
- 第 76 句 → `tab4` / `ester`
- 第 78 句 → `tab4` / `ester`
- 第 80 句 → `tab4` / `ester`
- 第 81 句 → `tab4` / `esexp`
- 第 82 句 → `tab4` / `esexp`
- 第 84 句 → `tab4` / `esexp`
- 第 86 句 → `tab4` / `esexp`
- 第 87 句 → `tab4` / `esexp`
- 第 88 句 → `tab5` / `fats`
- 第 91 句 → `tab5` / `fats`
- 第 93 句 → `tab5` / `fats`
- 第 95 句 → `tab5` / `fats`
- 第 96 句 → `tab5` / `summary`
- 第 97 句 → `tab5` / `summary`
- 第 98 句 → `tab5` / `summary`
- 第 99 句 → `tab5` / `summary`
- 第 100 句 → `tab5` / `summary`
- 第 101 句 → `tab5` / `summary`
