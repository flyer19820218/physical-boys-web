#!/usr/bin/env python3
"""由講解稿產生 Muse 配音清單。
用法：python3 tools/voice/muse/make_muse.py <課名> <中文課名> <Drive 資料夾網址> <破音字字典.py 路徑>
破音字字典.py 在 flyer19820218/physicalboyexamagent。"""
import json, os, re, sys, importlib.util

lesson, title, drive, dict_py = sys.argv[1:5]
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
spec = importlib.util.spec_from_file_location('pz', dict_py)
D = importlib.util.module_from_spec(spec); spec.loader.exec_module(D)
CODE = {'彥君': 'yanjun', '曉臻': 'xiaozhen'}
out, errs, chorus, n, chars = [], [], [], 0, 0
with open(f'{root}/tools/voice/lesson_studio/scripts/{lesson}_script.txt', encoding='utf-8') as fh:
    for ln in fh:
        m = re.match(r'(彥君|曉臻|合聲)： *(.*)', ln.strip())
        if not m:
            continue
        n += 1
        sp, t = m.groups()
        chars += len(re.sub(r'[，。、？！：；「」]', '', t))
        if re.match(r'看', t):
            errs.append(f'第 {n} 句用「看」開頭')
        if sp == '合聲':
            chorus.append(n)
        for who in (['彥君', '曉臻'] if sp == '合聲' else [sp]):
            f = f'{n:03d}_hesheng_{CODE[who]}.mp3' if sp == '合聲' else f'{n:03d}_{CODE[who]}.mp3'
            row = {'file': f, 'speaker': who, 'subtitle': t, 'tts_text': D.tts_text(t, speaker=who)}
            out.append(row)
            errs += D.validate_line(dict(row, id=f), f)

d = f'{root}/tools/voice/muse/{lesson}/'
os.makedirs(d, exist_ok=True)
json.dump({'lesson': lesson, 'drive_folder': drive, 'zip_name': f'{lesson}_audio_partN.zip', 'lines': out},
          open(d + 'lines.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
md = [f'# {title}｜Muse 配音稿', '', '## 交檔規格（完整規範見 `../錄音規範.md`）',
      f'- 一句一個 MP3，共 {len(out)} 檔；檔名照下面清單，一字不改（播放器靠檔名對畫面）。',
      '- 單聲道 44100 Hz、128 kbps 以上，約 -16 LUFS；兩位老師音量一致，無配樂、無混響。',
      '- 彥君＝Helio 原聲；曉臻＝曉臻老師女聲。這是上課，語速比會考短片慢一點、講清楚。',
      '- 只念「配音文字」欄。停頓不用自己加，播放器會處理。',
      f'- 第 {"、".join("%03d" % c for c in chorus) or "（無）"} 句是兩人合聲：兩人各錄一檔，之後由程式混音。',
      '- 含「轉」的字照老師規定直接剪接正確讀音。',
      f'- 打包成多個 zip，**每個抓 9 MB 以內，絕不可超過 10 MB**：`{lesson}_audio_part1.zip`、`part2`…（MP3 放在 zip 最外層），上傳到 Drive（flyer19820218@gmail.com）：',
      f'  **Physical-Boys 短片庫 / 網課配音_Muse / {lesson} /**', f'  {drive}', '',
      '| 檔名 | 聲音 | 配音文字 |', '|---|---|---|']
md += [f"| {r['file']} | {r['speaker']} | {r['tts_text']} |" for r in out]
open(d + '給Muse.md', 'w', encoding='utf-8').write('\n'.join(md) + '\n')
print(f'{lesson}: {n} 句、{len(out)} 檔、{chars} 字；問題 {len(errs)} 項', errs[:10])
