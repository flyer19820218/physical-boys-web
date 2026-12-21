# 食物的旅程 1A｜食道下段與胃入口

[獨立試片](https://physical-boys-web.flyer19820218.workers.dev/biology_digest_1a) · [製作計畫](../../../docs/biology_animal_nutrition_3d_plan.md)

## cardia.glb

- 食道取自 [Svitylo 3D Anatomy Atlas 1.2.0，adult-male preview](https://github.com/authorOd/3d-anatomy-atlas/tree/4704dc61f7f9929e119ec19a57d4c497e093ddb4/packages/data/releases/1.2.0)，standard/visceral/digestive_system.glb，visceral.oesophagus，網格 2317。胃取自本站 [si_scene_v1.glb](../anatomy3d/si_scene_v1.glb) 的 visceral.stomach，來源與改作見[血液循環模型紀錄](../anatomy3d/sources.md)。兩者來自同一圖譜與人體座標。未加入腎臟、血管或其他模型。
- 上游 [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy/tree/e38ea5e6c7e22d229a975f3fde563a5aca52099e) 與 [Svitylo 署名紀錄](https://github.com/authorOd/3d-anatomy-atlas/blob/4704dc61f7f9929e119ec19a57d4c497e093ddb4/packages/data/releases/1.2.0/ATTRIBUTION.md)。上游已對胃壁教學窗與食道接合處做[幾何修正](https://github.com/authorOd/3d-anatomy-atlas/blob/4704dc61f7f9929e119ec19a57d4c497e093ddb4/packages/data/releases/1.2.0/reports/COVERAGE.md)。
- 本次改作沿食道下段外壁保留原表面，去除內層回折面，依空間最近點對齊食道末端 18 點與胃入口 25 點，細分接面並共用頂點。全表面平滑細分一次，得到 5,867 點與 11,612 個三角形。座標保留公尺、Y 向上、Z 向前。兩個開放端在食道上方截面和胃出口，賁門處無開放邊。
- 外部剖視與跟拍共用這個單層網格，腔內面、黏膜光澤與紋理為教學示意。transit.js 以賁門附近為局部原點，以毫米計算。中心路徑、金色測試食團、大小變化及 10 秒播放時間只為通行驗證，無法由此推論人體實際管徑、食團速度或壓力。圖譜仍是預覽資料，未經臨床審定。

> “Z-Anatomy — The libre 3D atlas of anatomy”, CC BY-SA 4.0, based on “BodyParts3D, © The Database Center for Life Science”, licensed under CC Attribution 4.0 International (CC BY-SA 2.1 Japan when Z-Anatomy adapted it). Adapted for Svitylo 3D Anatomy Atlas.

Physical Boys 再改作的 cardia.glb 與衍生路徑以 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。使用本站已有的 [Three.js](../../vendor/three/LICENSE) 呈現。生理背景可參考 [NIDDK 的消化系統介紹](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works)。
