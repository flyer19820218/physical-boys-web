# magnetism_1 stage 規格

由 `tools/voice/lesson_studio/build_lesson.py` 從稿子自動產生，請改稿子或腳本，不要手改 `stage.json`。

- `page`：課程頁 `magnetism_1.html`。
- `cuts`：播到 `＊切頁：<標題>` 時，點 `.tab-button[data-tab=tab]`，再點 `.sub-tab-btn[data-sub=sub]`。標題必須與稿子完全一致（共 4 個）。
- `at`：播到第 N 句（說話行編號，兩位數，與 manifest 的 `id` 相同）時，切到指定 tab／sub（共 66 個）。
- `subs`：該句的字幕顯示字。只放字幕和念的字不同的句子：N 極／S 極（恩極→N 極、艾斯極→S 極）與國字數字轉阿拉伯數字（五十牛頓→50 牛頓），其餘字不變；`pins` 是釘選黃條同樣的轉換（共 64 句）。沒列在 `subs` 的句子，字幕直接顯示 `text`。

句號有兩種寫法，不要混用：`id`／`stage.json` 的 key 是兩位數（01–106）；音檔檔名是三位數（`001_yanjun.mp3`–`106_...`），說話者對應 彥君=yanjun、曉臻=xiaozhen、合聲=hesheng。

## cuts

- 水在哪裡？ → `btn-tab-0` / `None`
- 雨多為什麼缺水？ → `btn-tab-1` / `None`
- 冰融化海面升嗎？ → `btn-tab-2` / `None`
- 井為什麼會乾？ → `btn-tab-3` / `None`

## at

- 第 01 句 → `btn-tab-0` / `None`
- 第 08 句 → `btn-tab-0` / `None`
- 第 14 句 → `btn-tab-0` / `None`
- 第 17 句 → `btn-tab-0` / `None`
- 第 18 句 → `btn-tab-0` / `None`
- 第 22 句 → `btn-tab-0` / `None`
- 第 33 句 → `btn-tab-0` / `None`
- 第 38 句 → `btn-tab-0` / `None`
- 第 40 句 → `btn-tab-0` / `None`
- 第 43 句 → `btn-tab-1` / `None`
- 第 44 句 → `btn-tab-1` / `None`
- 第 50 句 → `btn-tab-1` / `None`
- 第 54 句 → `btn-tab-1` / `None`
- 第 56 句 → `btn-tab-1` / `None`
- 第 62 句 → `btn-tab-1` / `None`
- 第 67 句 → `btn-tab-1` / `None`
- 第 86 句 → `btn-tab-1` / `None`
- 第 91 句 → `btn-tab-1` / `None`
- 第 94 句 → `btn-tab-2` / `None`
- 第 95 句 → `btn-tab-2` / `None`
- 第 99 句 → `btn-tab-2` / `None`
- 第 106 句 → `btn-tab-2` / `None`
- 第 112 句 → `btn-tab-2` / `None`
- 第 116 句 → `btn-tab-2` / `None`
- 第 118 句 → `btn-tab-2` / `None`
- 第 125 句 → `btn-tab-3` / `None`
- 第 126 句 → `btn-tab-3` / `None`
- 第 130 句 → `btn-tab-3` / `None`
- 第 133 句 → `btn-tab-3` / `None`
- 第 137 句 → `btn-tab-3` / `None`
- 第 140 句 → `btn-tab-3` / `None`
- 第 145 句 → `btn-tab-3` / `None`
- 第 147 句 → `btn-tab-3` / `None`
- 第 151 句 → `btn-tab-3` / `None`
- 第 155 句 → `btn-tab-3` / `None`
- 第 157 句 → `btn-tab-3` / `None`
- 第 163 句 → `btn-tab-3` / `None`
- 第 165 句 → `btn-tab-3` / `None`
- 第 167 句 → `btn-tab-3` / `None`
- 第 174 句 → `btn-tab-3` / `None`
- 第 177 句 → `btn-tab-3` / `None`
- 第 179 句 → `btn-tab-3` / `None`
- 第 181 句 → `btn-tab-3` / `None`
- 第 183 句 → `btn-tab-3` / `None`
- 第 185 句 → `btn-tab-3` / `None`
- 第 187 句 → `btn-tab-3` / `None`
- 第 190 句 → `btn-tab-3` / `None`
- 第 192 句 → `btn-tab-3` / `None`
- 第 195 句 → `btn-tab-3` / `None`
- 第 196 句 → `btn-tab-3` / `None`
- 第 201 句 → `btn-tab-3` / `None`
- 第 202 句 → `btn-tab-3` / `None`
- 第 203 句 → `btn-tab-3` / `None`
- 第 204 句 → `btn-tab-3` / `None`
- 第 205 句 → `btn-tab-3` / `None`
- 第 206 句 → `btn-tab-3` / `None`
- 第 207 句 → `btn-tab-3` / `None`
- 第 208 句 → `btn-tab-3` / `None`
- 第 210 句 → `btn-tab-3` / `None`
- 第 212 句 → `btn-tab-3` / `None`
- 第 213 句 → `btn-tab-3` / `None`
- 第 216 句 → `btn-tab-3` / `None`
- 第 219 句 → `btn-tab-3` / `None`
- 第 220 句 → `btn-tab-3` / `None`
- 第 221 句 → `btn-tab-3` / `None`
- 第 222 句 → `btn-tab-3` / `None`
