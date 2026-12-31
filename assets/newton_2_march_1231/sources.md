# 牛頓第二運動定律的 March 和 April

## 書櫃

`room.jpg`、`empty.jpg`、`palms.jpg` 和 `march*.webp` 沿用老師看過的 March 推櫃 v2 原創 AI 插圖及姿勢分層。滿櫃的姿勢按施力階段切換。滑動時，兩掌與書櫃共用水平位移，腳步則以地板為基準。

## 投球、購物車、推球和太空座椅

角色造型參照專案內的 `assets/characters/march/` 與 `assets/characters/april/running.png`。沿用專案角色的關節、衣著及臉部繪法，另為 April 製作髮型和可擺動的馬尾。以下圖集依 `tools/hands/build_hand_v2.py` 的手部關節模型和 `assets/hands/hands_1128_v1/anchors.json` 的角度產生，並沿用角色的膚色。每格 336 × 280 px，座標從手腕起算。

- `pitch.webp` 每列 6 格。第 0 到 18 格依球體和手指的深度處理握球、指尖推送及遮擋，第 19 到 32 格接續手指伸展與放鬆，第 33 格為另一手輕握。
- `contact.webp` 每列 5 格。第 0 到 9 格從握把到鬆指，10 到 15 格過渡為自然垂手，16 到 24 格涵蓋推平面、順球面彎指、靠扶手、握繩等姿勢。下半部為同一組遠側手的陰影色。每隻手先定位物件接觸點，再用手腕位置反推手肘。

沒有採用課本翻拍或外部網站的圖片。
