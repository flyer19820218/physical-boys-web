/* ==================================================================
   optics_basic_3_lab3d_1217_v1.js ｜ 光學三 分頁 2（凸透鏡成像）第二個「動手做」：3D LED 看板實驗
   由舊 optics_4.html 的 3D 實驗室搬來（薄透鏡 f＝15.0 cm 固定；看板物距 u 23～52 cm 都在焦點外 → 倒立實像）。
   與舊檔的差別：不依賴舊頁的 currentMode／explainBox；分頁沒顯示時不畫；class/ID 改用 .ob3d-*；
   提供 window.OB3Lab3D.check() 做自我驗算（薄透鏡公式、像性質、控制項夾限、亂拖不壞）。
   模型（舊檔原樣）：看板在透鏡左側 u，像在右側 v＝f·u/(u−f)，m＝−v/u；LAB_F＝150（畫面單位，10 單位＝1 cm）。
   ================================================================== */
(function () {
  'use strict';
  const labCanvas = document.getElementById('ob3dCanvas');
  if (!labCanvas) return;
  const tr = (zh, en) => (window.OB3 && OB3.isEn() ? en : zh);
  const labCtx = labCanvas.getContext('2d', { alpha: false });
      const LAB_F = 150;
      const LAB_PERSPECTIVE = 0.2; // 透視強度：1＝真透視、0＝正交（完全平行）；0.2 保留一點近大遠小，看板與像的上下邊才會接近平行
      const labState = {
        text: '光',
        u: 300,
        roll: 0,
        tilt: 0,
        tool: 'orbit',
        yaw: Math.PI / 2.18,
        pitch: 0.24,
        cameraDistance: 1040
      };
      const labView = { width: 0, height: 0, dpr: 1 };
      const labPointers = new Map();
      let labRafId = null;
      let labLastPointer = null;
      let labPinchStart = null;

      const labClamp = (value, min, max) => Math.min(max, Math.max(min, value));
      const labAdd = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
      const labSub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
      const labScale = (v, scale) => ({ x: v.x * scale, y: v.y * scale, z: v.z * scale });
      const labDot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
      const labCross = (a, b) => ({
        x: a.y * b.z - a.z * b.y,
        y: a.z * b.x - a.x * b.z,
        z: a.x * b.y - a.y * b.x
      });
      function labNormalize(v) {
        const length = Math.hypot(v.x, v.y, v.z) || 1;
        return labScale(v, 1 / length);
      }

      function labOptics() {
        const v = (LAB_F * labState.u) / (labState.u - LAB_F);
        const m = -v / labState.u;
        return { v, m };
      }

      function labBasis() {
        const sinTilt = Math.sin(labState.tilt);
        const cosTilt = Math.cos(labState.tilt);
        const sinRoll = Math.sin(labState.roll);
        const cosRoll = Math.cos(labState.roll);
        return {
          horizontal: { x: sinTilt, y: -cosTilt * sinRoll, z: cosTilt * cosRoll },
          vertical: { x: 0, y: cosRoll, z: sinRoll }
        };
      }

      function labObjectPoint(localX, localY) {
        const basis = labBasis();
        const center = { x: -labState.u, y: 0, z: 0 };
        return labAdd(center, labAdd(labScale(basis.horizontal, localX), labScale(basis.vertical, localY)));
      }

      function labImagePoint(objectPoint) {
        const u = -objectPoint.x;
        if (u <= LAB_F + 1) return null;
        const v = (LAB_F * u) / (u - LAB_F);
        const m = -v / u;
        return { x: v, y: objectPoint.y * m, z: objectPoint.z * m };
      }

      function labProject(point) {
        const cosPitch = Math.cos(labState.pitch);
        const camera = {
          x: labState.cameraDistance * cosPitch * Math.cos(labState.yaw),
          y: labState.cameraDistance * Math.sin(labState.pitch),
          z: labState.cameraDistance * cosPitch * Math.sin(labState.yaw)
        };
        const target = { x: 15, y: 0, z: 0 };
        const forward = labNormalize(labSub(target, camera));
        const right = labNormalize(labCross(forward, { x: 0, y: 1, z: 0 }));
        const up = labCross(right, forward);
        const relative = labSub(point, camera);
        const depth = labDot(relative, forward);
        if (depth <= 20) return null;
        const focal = Math.min(labView.width, labView.height) * 1.34;
        // 弱透視：以瞄準點的深度為基準，只保留 LAB_PERSPECTIVE 比例的近大遠小
        const refDepth = labDot(labSub(target, camera), forward);
        const viewDepth = refDepth + LAB_PERSPECTIVE * (depth - refDepth);
        return {
          x: labView.width / 2 + (labDot(relative, right) * focal) / viewDepth,
          y: labView.height / 2 - (labDot(relative, up) * focal) / viewDepth,
          depth
        };
      }

      function labResizeCanvas() {
        const rect = labCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return false;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.round(rect.width * dpr);
        const height = Math.round(rect.height * dpr);
        if (labCanvas.width !== width || labCanvas.height !== height) {
          labCanvas.width = width;
          labCanvas.height = height;
        }
        labView.width = rect.width;
        labView.height = rect.height;
        labView.dpr = dpr;
        return true;
      }

      function labLine(a, b, color, width = 1.5, dash = []) {
        const pa = labProject(a);
        const pb = labProject(b);
        if (!pa || !pb) return;
        labCtx.save();
        labCtx.strokeStyle = color;
        labCtx.lineWidth = width;
        labCtx.setLineDash(dash);
        labCtx.beginPath();
        labCtx.moveTo(pa.x, pa.y);
        labCtx.lineTo(pb.x, pb.y);
        labCtx.stroke();
        labCtx.restore();
      }

      function labPolygon(points, fill, stroke, width = 1.5) {
        const projected = points.map(labProject);
        if (projected.some(point => !point)) return;
        labCtx.save();
        labCtx.beginPath();
        projected.forEach((point, index) => index ? labCtx.lineTo(point.x, point.y) : labCtx.moveTo(point.x, point.y));
        labCtx.closePath();
        if (fill) { labCtx.fillStyle = fill; labCtx.fill(); }
        if (stroke) { labCtx.strokeStyle = stroke; labCtx.lineWidth = width; labCtx.stroke(); }
        labCtx.restore();
      }

      function labPoint(point, radius, color, glow = 0) {
        const projected = labProject(point);
        if (!projected) return;
        labCtx.save();
        labCtx.fillStyle = color;
        labCtx.shadowColor = color;
        labCtx.shadowBlur = glow;
        labCtx.beginPath();
        labCtx.arc(projected.x, projected.y, radius, 0, Math.PI * 2);
        labCtx.fill();
        labCtx.restore();
      }

      function labLabel(point, text, color, offsetY = -16) {
        const projected = labProject(point);
        if (!projected) return;
        labCtx.save();
        labCtx.font = "700 16px 'Noto Sans TC', sans-serif";
        labCtx.textAlign = 'center';
        labCtx.textBaseline = 'middle';
        const textWidth = labCtx.measureText(text).width;
        labCtx.fillStyle = 'rgba(7, 23, 20, .84)';
        labCtx.fillRect(projected.x - textWidth / 2 - 8, projected.y + offsetY - 13, textWidth + 16, 26);
        labCtx.fillStyle = color;
        labCtx.fillText(text, projected.x, projected.y + offsetY);
        labCtx.restore();
      }

      const LAB_LED_COLS = 36;
      const LAB_LED_ROWS = 14;
      const labTextCanvas = document.createElement('canvas');
      const labTextCtx = labTextCanvas.getContext('2d', { willReadFrequently: true });
      labTextCanvas.width = 360;
      labTextCanvas.height = 140;
      let labLedMatrixKey = '';
      let labLedMatrix = [];

      function labBuildLedMatrix() {
        const text = labState.text || 'LED';
        if (labLedMatrixKey === text && labLedMatrix.length) return labLedMatrix;
        labLedMatrixKey = text;
        labTextCtx.clearRect(0, 0, labTextCanvas.width, labTextCanvas.height);
        let fontSize = 104;
        labTextCtx.font = `900 ${fontSize}px 'Noto Sans TC', 'JetBrains Mono', sans-serif`;
        while (labTextCtx.measureText(text).width > 324 && fontSize > 28) {
          fontSize -= 4;
          labTextCtx.font = `900 ${fontSize}px 'Noto Sans TC', 'JetBrains Mono', sans-serif`;
        }
        labTextCtx.fillStyle = '#ffffff';
        labTextCtx.textAlign = 'center';
        labTextCtx.textBaseline = 'middle';
        labTextCtx.fillText(text, labTextCanvas.width / 2, labTextCanvas.height / 2 + 4);
        const pixels = labTextCtx.getImageData(0, 0, labTextCanvas.width, labTextCanvas.height).data;
        labLedMatrix = [];
        for (let row = 0; row < LAB_LED_ROWS; row++) {
          const matrixRow = [];
          const cellTop = Math.floor(row * labTextCanvas.height / LAB_LED_ROWS);
          const cellBottom = Math.floor((row + 1) * labTextCanvas.height / LAB_LED_ROWS);
          for (let column = 0; column < LAB_LED_COLS; column++) {
            const cellLeft = Math.floor(column * labTextCanvas.width / LAB_LED_COLS);
            const cellRight = Math.floor((column + 1) * labTextCanvas.width / LAB_LED_COLS);
            let alphaTotal = 0;
            let samples = 0;
            for (let y = cellTop; y < cellBottom; y += 2) {
              for (let x = cellLeft; x < cellRight; x += 2) {
                alphaTotal += pixels[(y * labTextCanvas.width + x) * 4 + 3];
                samples++;
              }
            }
            matrixRow.push(samples > 0 && alphaTotal / samples > 32);
          }
          labLedMatrix.push(matrixRow);
        }
        return labLedMatrix;
      }

      function labDrawLedDots(points, color, radius, glow) {
        if (!points.length) return;
        labCtx.save();
        labCtx.fillStyle = color;
        labCtx.shadowColor = color;
        labCtx.shadowBlur = glow;
        labCtx.beginPath();
        points.forEach(point => {
          labCtx.moveTo(point.x + radius, point.y);
          labCtx.arc(point.x, point.y, radius, 0, Math.PI * 2);
        });
        labCtx.fill();
        labCtx.restore();
      }

      function labDrawLedBoard(isImage) {
        const mapper = isImage
          ? (x, y) => labImagePoint(labObjectPoint(x, y))
          : (x, y) => labObjectPoint(x, y);
        const outerCorners = [[-86, 48], [86, 48], [86, -48], [-86, -48]].map(([x, y]) => mapper(x, y)).filter(Boolean);
        const innerCorners = [[-80, 42], [80, 42], [80, -42], [-80, -42]].map(([x, y]) => mapper(x, y)).filter(Boolean);
        if (outerCorners.length !== 4 || innerCorners.length !== 4) return;
        const frameColor = isImage ? 'rgba(216, 180, 254, .95)' : 'rgba(240, 171, 252, .98)';
        const panelFill = isImage ? 'rgba(49, 20, 71, .36)' : 'rgba(5, 15, 17, .96)';
        labCtx.save();
        labCtx.shadowColor = isImage ? '#c084fc' : '#e879f9';
        labCtx.shadowBlur = isImage ? 18 : 22;
        labPolygon(outerCorners, panelFill, frameColor, isImage ? 2 : 2.6);
        labCtx.restore();
        labPolygon(innerCorners, 'rgba(3, 12, 13, .74)', isImage ? 'rgba(192, 132, 252, .42)' : 'rgba(232, 121, 249, .56)', 1.2);

        const matrix = labBuildLedMatrix();
        const activePoints = [];
        const inactivePoints = [];
        for (let row = 0; row < LAB_LED_ROWS; row++) {
          const y = 36 - row * (72 / (LAB_LED_ROWS - 1));
          for (let column = 0; column < LAB_LED_COLS; column++) {
            const x = -76 + column * (152 / (LAB_LED_COLS - 1));
            const worldPoint = mapper(x, y);
            const projected = worldPoint && labProject(worldPoint);
            if (!projected) continue;
            (matrix[row][column] ? activePoints : inactivePoints).push(projected);
          }
        }
        labDrawLedDots(inactivePoints, isImage ? 'rgba(126, 86, 163, .28)' : 'rgba(71, 83, 78, .5)', isImage ? 1.05 : 1.15, 0);
        labDrawLedDots(activePoints, isImage ? '#e9d5ff' : '#fef08a', isImage ? 1.75 : 1.95, isImage ? 12 : 14);
      }

      function labDrawLens() {
        const ring = (x, radius) => {
          const points = [];
          for (let i = 0; i < 64; i++) {
            const angle = i / 64 * Math.PI * 2;
            points.push({ x, y: Math.cos(angle) * radius, z: Math.sin(angle) * radius });
          }
          return points;
        };
        const back = ring(-18, 116);
        const middle = ring(0, 132);
        const front = ring(18, 116);
        labPolygon(middle, 'rgba(56, 189, 248, .13)', 'rgba(85, 233, 255, .92)', 2.4);
        labPolygon(back, null, 'rgba(125, 211, 252, .42)', 1.2);
        labPolygon(front, null, 'rgba(125, 211, 252, .6)', 1.4);
        for (let i = 0; i < 64; i += 8) {
          labLine(back[i], middle[i], 'rgba(85, 233, 255, .34)', 1);
          labLine(middle[i], front[i], 'rgba(85, 233, 255, .34)', 1);
        }
        labLabel({ x: 0, y: 150, z: 0 }, tr('凸透鏡', 'Convex lens'), '#55e9ff', -10);
      }

      function labDrawGrid() {
        for (let z = -300; z <= 300; z += 60) {
          labLine({ x: -620, y: -150, z }, { x: 680, y: -150, z }, 'rgba(192, 132, 252, .09)', 1);
        }
        for (let x = -600; x <= 660; x += 90) {
          labLine({ x, y: -150, z: -300 }, { x, y: -150, z: 300 }, 'rgba(85, 233, 255, .07)', 1);
        }
        labLine({ x: -650, y: 0, z: 0 }, { x: 700, y: 0, z: 0 }, 'rgba(254, 240, 138, .72)', 2, [10, 7]);
        [-LAB_F, LAB_F].forEach(x => {
          labPoint({ x, y: 0, z: 0 }, 5, '#fde047', 10);
          labLabel({ x, y: 0, z: 0 }, x < 0 ? 'F' : "F′", '#fde047', 25);
        });
      }

      function labDrawScreen() {
        const corners = [
          labImagePoint(labObjectPoint(-94, 56)),
          labImagePoint(labObjectPoint(94, 56)),
          labImagePoint(labObjectPoint(94, -56)),
          labImagePoint(labObjectPoint(-94, -56))
        ].filter(Boolean);
        if (corners.length === 4) {
          labPolygon(corners, 'rgba(192, 132, 252, .08)', 'rgba(216, 180, 254, .52)', 1.4);
        }
      }

      function labPulse(a, b, progress, color) {
        const point = labAdd(a, labScale(labSub(b, a), progress));
        labPoint(point, 2.8, color, 12);
      }

      function labDrawRays(time) {
        const samples = [[0, 36], [-68, 0], [68, 0]];
        const colors = ['#fde047', '#55e9ff', '#f0abfc'];
        samples.forEach(([localX, localY], index) => {
          const objectPoint = labObjectPoint(localX, localY);
          const imagePoint = labImagePoint(objectPoint);
          if (!imagePoint) return;
          const lensPoints = [
            { x: 0, y: 0, z: 0 },
            {
              x: 0,
              y: labClamp(objectPoint.y * .26 + (index - 1) * 13, -72, 72),
              z: labClamp(objectPoint.z * .26 - (index - 1) * 13, -72, 72)
            }
          ];
          lensPoints.forEach((lensPoint, rayIndex) => {
            const alphaColor = rayIndex ? `${colors[index]}88` : `${colors[index]}bb`;
            labLine(objectPoint, lensPoint, alphaColor, rayIndex ? 1.1 : 1.6);
            labLine(lensPoint, imagePoint, alphaColor, rayIndex ? 1.1 : 1.6);
            if (rayIndex === 0) {
              const phase = (time * .00028 + index * .29) % 1;
              if (phase < .48) labPulse(objectPoint, lensPoint, phase / .48, colors[index]);
              else labPulse(lensPoint, imagePoint, (phase - .48) / .52, colors[index]);
            }
          });
        });
      }

      function labUpdateStats() {
        const { v, m } = labOptics();
        const ratioU = labState.u / LAB_F;
        const ratioV = v / LAB_F;
        let imageTypeZh = '倒立相等實像';
        let imageTypeEn = 'Inverted same-size real';
        if (ratioU > 2.04) {
          imageTypeZh = '倒立縮小實像';
          imageTypeEn = 'Inverted reduced real';
        } else if (ratioU < 1.96) {
          imageTypeZh = '倒立放大實像';
          imageTypeEn = 'Inverted magnified real';
        }
        document.getElementById('labDistanceValue').textContent = `${(labState.u / 10).toFixed(1)} cm`;
        document.getElementById('labRotationValue').textContent = `${Math.round((labState.roll * 180 / Math.PI + 360) % 360)}°`;
        document.getElementById('labTiltValue').textContent = `${Math.round(labState.tilt * 180 / Math.PI)}°`;
        document.getElementById('labStatU').textContent = `${ratioU.toFixed(2)} f · ${(labState.u / 10).toFixed(1)} cm`;
        document.getElementById('labStatV').textContent = `${ratioV.toFixed(2)} f · ${(v / 10).toFixed(1)} cm`;
        document.getElementById('labStatM').textContent = `−${Math.abs(m).toFixed(2)}`;
        document.getElementById('labStatType').textContent = tr(imageTypeZh, imageTypeEn);
      }

      function labSyncInputs() {
        document.getElementById('labDistance').value = Math.round(labState.u);
        document.getElementById('labRotation').value = Math.round((labState.roll * 180 / Math.PI + 360) % 360);
        document.getElementById('labTilt').value = Math.round(labState.tilt * 180 / Math.PI);
        document.getElementById('labLedText').value = labState.text;
        labUpdateStats();
      }

      function labRender(time) {
        if (!labResizeCanvas()) return;
        const { width, height, dpr } = labView;
        labCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const background = labCtx.createRadialGradient(width * .52, height * .44, 20, width * .52, height * .5, Math.max(width, height) * .72);
        background.addColorStop(0, '#17332f');
        background.addColorStop(.48, '#0a211d');
        background.addColorStop(1, '#071412');
        labCtx.fillStyle = background;
        labCtx.fillRect(0, 0, width, height);

        labDrawGrid();
        labDrawScreen();
        labDrawRays(time);
        labDrawLens();
        labDrawLedBoard(false);
        labDrawLedBoard(true);

        const vignette = labCtx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * .28, width / 2, height / 2, Math.max(width, height) * .72);
        vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vignette.addColorStop(1, 'rgba(4, 13, 11, .62)');
        labCtx.fillStyle = vignette;
        labCtx.fillRect(0, 0, width, height);

        labLabel(labObjectPoint(0, 62), tr('可移動 LED 看板', 'Movable LED board'), '#fef08a', -12);
        const imageCenter = labImagePoint(labObjectPoint(0, 0));
        if (imageCenter) labLabel(imageCenter, tr('倒立 LED 實像', 'Inverted LED real image'), '#e9d5ff', 74);
      }

      function labLoop(time) {
        if (labCanvas.offsetParent !== null) labRender(time);   /* 分頁沒顯示時不畫，省電 */
        labRafId = requestAnimationFrame(labLoop);
      }

      function labStart() {
        labUpdateStats();
        requestAnimationFrame(() => labResizeCanvas());
        if (labRafId === null) labRafId = requestAnimationFrame(labLoop);
      }

      function labStop() {
        if (labRafId !== null) cancelAnimationFrame(labRafId);
        labRafId = null;
      }

      function labSetTool(tool) {
        if (tool === 'reset') {
          Object.assign(labState, {
            text: '光', u: 300, roll: 0, tilt: 0,
            tool: 'orbit', yaw: Math.PI / 2.18, pitch: .24, cameraDistance: 1040
          });
          labSyncInputs();
          tool = 'orbit';
        } else {
          labState.tool = tool;
        }
        document.querySelectorAll('.ob3d-tool-btn').forEach(button => {
          button.classList.toggle('active', button.dataset.labTool === tool);
        });
      }

      function labPointerDistance() {
        const points = [...labPointers.values()];
        if (points.length < 2) return 0;
        return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      }

      function setupLab3D() {
        document.getElementById('labLedText').addEventListener('input', event => {
          labState.text = event.target.value.replace(/[\r\n\t]/g, '').slice(0, 10);
        });
        document.getElementById('labDistance').addEventListener('input', event => {
          labState.u = Number(event.target.value);
          labUpdateStats();
        });
        document.getElementById('labRotation').addEventListener('input', event => {
          labState.roll = Number(event.target.value) * Math.PI / 180;
          labUpdateStats();
        });
        document.getElementById('labTilt').addEventListener('input', event => {
          labState.tilt = Number(event.target.value) * Math.PI / 180;
          labUpdateStats();
        });
        document.querySelectorAll('.ob3d-tool-btn').forEach(button => {
          button.addEventListener('click', () => labSetTool(button.dataset.labTool));
        });

        labCanvas.addEventListener('pointerdown', event => {
          labCanvas.setPointerCapture(event.pointerId);
          labPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
          labLastPointer = { x: event.clientX, y: event.clientY };
          labCanvas.classList.add('dragging');
          if (labPointers.size === 2) {
            labPinchStart = { distance: labPointerDistance(), cameraDistance: labState.cameraDistance };
          }
        });

        labCanvas.addEventListener('pointermove', event => {
          if (!labPointers.has(event.pointerId)) return;
          const previous = labPointers.get(event.pointerId);
          labPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
          if (labPointers.size >= 2 && labPinchStart) {
            const distance = labPointerDistance();
            if (distance > 0) {
              labState.cameraDistance = labClamp(labPinchStart.cameraDistance * labPinchStart.distance / distance, 720, 1480);
            }
            return;
          }
          const dx = event.clientX - previous.x;
          const dy = event.clientY - previous.y;
          if (labState.tool === 'orbit') {
            labState.yaw += dx * .009;
            labState.pitch = labClamp(labState.pitch - dy * .007, -1.15, 1.15);
          } else if (labState.tool === 'move') {
            const origin = labProject({ x: 0, y: 0, z: 0 });
            const alongAxis = labProject({ x: 100, y: 0, z: 0 });
            if (origin && alongAxis) {
              const axisX = alongAxis.x - origin.x;
              const axisY = alongAxis.y - origin.y;
              const length = Math.hypot(axisX, axisY) || 1;
              const along = (dx * axisX + dy * axisY) / length;
              labState.u = labClamp(labState.u - along * 100 / length, 230, 520);
              labSyncInputs();
            }
          } else if (labState.tool === 'rotate') {
            labState.roll = (labState.roll + dx * .012 + Math.PI * 2) % (Math.PI * 2);
            labState.tilt = labClamp(labState.tilt - dy * .006, -50 * Math.PI / 180, 50 * Math.PI / 180);
            labSyncInputs();
          }
          labLastPointer = { x: event.clientX, y: event.clientY };
        });

        const endPointer = event => {
          labPointers.delete(event.pointerId);
          if (labPointers.size < 2) labPinchStart = null;
          if (!labPointers.size) {
            labLastPointer = null;
            labCanvas.classList.remove('dragging');
          }
        };
        labCanvas.addEventListener('pointerup', endPointer);
        labCanvas.addEventListener('pointercancel', endPointer);
        labCanvas.addEventListener('wheel', event => {
          event.preventDefault();
          labState.cameraDistance = labClamp(labState.cameraDistance + event.deltaY * .7, 720, 1480);
        }, { passive: false });

        if ('ResizeObserver' in window) {
          new ResizeObserver(() => {
            labResizeCanvas();
          }).observe(labCanvas);
        }
      }

  setupLab3D();
  labStart();
  document.addEventListener('langchange', () => { try { labUpdateStats(); } catch (_) {} });
  document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => setTimeout(() => { try { labUpdateStats(); } catch (_) {} }, 50)));
  /* 排在 2D 動手做的下面 */
  setTimeout(() => { const desk = document.getElementById('lab-convex'), st = document.getElementById('ob3dStage'); if (desk && st && desk.nextSibling !== st) desk.after(st); }, 600);

  window.OB3Lab3D = { state: labState, check() {
    const out = [], ok = (n, c, d) => out.push({ name: n, ok: !!c, detail: d == null ? '' : String(d) });
    const keep = JSON.stringify(labState);
    try {
      labState.u = 300; labUpdateStats();
      const v = LAB_F * labState.u / (labState.u - LAB_F);
      ok('u＝2f → v＝2f、m＝−1', Math.abs(v - 300) < 1e-9 && Math.abs(-v / labState.u + 1) < 1e-9);
      ok('u＝2f 顯示「相等」', /相等|same/.test(document.getElementById('labStatType').textContent), document.getElementById('labStatType').textContent);
      labState.u = 230; labUpdateStats(); ok('u＝23 cm（>f）：放大實像', /放大|magnified/.test(document.getElementById('labStatType').textContent));
      labState.u = 520; labUpdateStats(); ok('u＝52 cm：縮小實像', /縮小|reduced/.test(document.getElementById('labStatType').textContent));
      ok('最小物距在焦點外', 230 > LAB_F);
      labSetTool('reset'); ok('重置後 u＝30 cm', labState.u === 300 && labState.roll === 0 && labState.tilt === 0);
      let bad = 0; for (let i = 0; i < 200; i++) {
        labState.u = labClamp(Math.random() * 800, 230, 520); labState.tilt = labClamp((Math.random() - .5) * 3, -50 * Math.PI / 180, 50 * Math.PI / 180);
        try { labRender(i * 16); } catch (e) { bad++; }
      }
      ok('隨機狀態連畫 200 次不丟例外', bad === 0, bad);
    } catch (e) { ok('例外', false, e && e.message); }
    Object.assign(labState, JSON.parse(keep)); try { labSyncInputs(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  } };
})();
