# 網課有聲講解｜給 Muse 的配音交接

分工：Claude 寫稿 → Muse 錄音 → Claude 接進網頁、剪動畫。

## Muse 怎麼做
1. 打開本資料夾裡各課的 `給Muse.md`（程式讀取用 `lines.json`，內容相同）。
2. 一句一個 MP3，檔名照清單，一字不改。念「配音文字」（`tts_text`），不是字幕。
3. 彥君＝Helio 原聲，曉臻＝曉臻老師女聲。上課用，語速比會考短片慢一點。
4. 單聲道 44100 Hz、128 kbps 以上、約 -16 LUFS，無配樂、無混響。
5. 打包上傳到 Drive（flyer19820218@gmail.com）。**每個 zip 不可超過 9 MB**（Claude 的 Drive 連接器上限 10 MB），超過就分成 `<課名>_audio_part1.zip`、`part2`…，MP3 放在 zip 最外層：
   **Physical-Boys 短片庫 / 網課配音_Muse / <課名> /**
   總資料夾：https://drive.google.com/drive/folders/1VN6KmS05EI8a6clY0iXMbvcpGB-Ft9vP
6. 上傳後告訴老師。音檔只放 Drive，不用推 git。

## 進度
| 課 | 檔數 | Drive 資料夾 | 狀態 |
|---|---:|---|---|
| earth_water_1（地球上的水與地下水） | 231 | [earth_water_1](https://drive.google.com/drive/folders/1U_Mn2F_mqef3_cySkPuN5bBXo_kxtzT1) | ✅ 第 2 版可錄 |
