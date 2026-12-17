/* optics_basic_4_rainbow_1217_v1.js
 * 「虹與霓」(原 optics_5.html 的 rainbow_lab) 獨立模組。
 * 紅區：繪圖／物理函式與 rainbow_lab 分支皆從 optics_5.html 逐字複製（只改 id 前綴 ob4rb_ 與變數來源的膠水）。
 * API：window.OB4Rainbow = { mount(el), go(sub, step, ms), scenes, stop(), relang(), state() }
 * 宿主頁需提供：全域 LANG（'zh'|'en'）、tr(zh,en)（沒有 tr 時用本檔的後備版本）。
 */
(function () {
  'use strict';

  // ===== 膠水：語言、狀態、容器 =====
  function hostLang() {
    try { return (0, eval)('LANG'); } catch (e) { return window.LANG; }
  }
  function tr(zh, en) {
    let host = null;
    try { host = (0, eval)('typeof tr === "function" ? tr : null'); } catch (e) { host = null; }
    if (host && host !== tr) return host(zh, en);
    return hostLang() === 'en' ? en : zh;
  }
  const currentMode = 'rainbow_lab';
  let rainbowRafId = null;
  let rainbowLastTime = 0;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  let controlsBox = null, visualContainer = null, statsGrid = null, explainBox = null;
  const params = {
    rainbow_lab: { bow: 'primary', progress: 100, playing: false, viewpoint: 'ground', observer: 'a', sunAltitude: 12, scanAngle: 42 }
  };

  // ===== 紅區：逐字複製（optics_5.html 的繪圖輔助與光路計算）=====
      function createSvgEl(tag, attrs) {
        const el = document.createElementNS(SVG_NS, tag);
        if (attrs) { 
          for (let key in attrs) {
            if (key === 'style') el.style.cssText = attrs[key];
            else el.setAttribute(key, attrs[key]);
          }
        }
        return el;
      }

      function addText(parent, x, y, txt, anchor, color, size, weight='normal') {
          const t = createSvgEl('text', { x, y, 'text-anchor': anchor, fill: color, 'font-size': size, 'font-weight': weight, 'font-family': 'Noto Sans TC, sans-serif' });
          t.textContent = txt; 
          parent.appendChild(t);
      }

      function addEmoji(parent, x, y, txt, size, anchor='middle') {
        const t = createSvgEl('text', {
          x, y, 'text-anchor': anchor, 'font-size': size,
          fill: '#f2ecd9',
          'font-family': 'Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif'
        });
        t.textContent = txt;
        parent.appendChild(t);
      }

      function unitVector(vector) {
        const length = Math.hypot(vector.x, vector.y) || 1;
        return { x: vector.x / length, y: vector.y / length };
      }

      function vectorDot(a, b) {
        return a.x * b.x + a.y * b.y;
      }

      function refractVector(incident, normal, ratio) {
        const cosine = -vectorDot(normal, incident);
        const discriminant = 1 - ratio * ratio * (1 - cosine * cosine);
        if (discriminant < 0) return unitVector(incident);
        return unitVector({
          x: ratio * incident.x + (ratio * cosine - Math.sqrt(discriminant)) * normal.x,
          y: ratio * incident.y + (ratio * cosine - Math.sqrt(discriminant)) * normal.y
        });
      }

      function reflectVector(incident, normal) {
        const projection = 2 * vectorDot(incident, normal);
        return unitVector({ x: incident.x - projection * normal.x, y: incident.y - projection * normal.y });
      }

      function nextCircleHit(point, direction, cx, cy) {
        const local = { x: point.x - cx, y: point.y - cy };
        const distance = -2 * vectorDot(local, direction);
        return { x: point.x + direction.x * distance, y: point.y + direction.y * distance };
      }

      function rayEndAtBounds(point, direction, bounds) {
        const candidates = [];
        const addCandidate = (distance) => {
          if (!Number.isFinite(distance) || distance <= 0) return;
          const candidate = { x: point.x + direction.x * distance, y: point.y + direction.y * distance };
          if (candidate.x >= bounds.minX - .1 && candidate.x <= bounds.maxX + .1 && candidate.y >= bounds.minY - .1 && candidate.y <= bounds.maxY + .1) {
            candidates.push({ distance, point: candidate });
          }
        };
        if (Math.abs(direction.x) > 1e-6) {
          addCandidate((bounds.minX - point.x) / direction.x);
          addCandidate((bounds.maxX - point.x) / direction.x);
        }
        if (Math.abs(direction.y) > 1e-6) {
          addCandidate((bounds.minY - point.y) / direction.y);
          addCandidate((bounds.maxY - point.y) / direction.y);
        }
        candidates.sort((a, b) => a.distance - b.distance);
        return candidates.length ? candidates[0].point : point;
      }

      function rainbowIncidenceAngle(reflections, waterBendingValue=1.337) {
        const order = reflections + 1;
        const sineSquared = (order * order - waterBendingValue * waterBendingValue) / (order * order - 1);
        return Math.asin(Math.sqrt(Math.max(0, Math.min(1, sineSquared))));
      }

      function calculateRainbowRay(reflections, waterBendingValue, cx, cy, radius, bounds) {
        const incidence = rainbowIncidenceAngle(reflections);
        const impact = radius * Math.sin(incidence);
        // 採用鏡像等價的入射側，讓虹與霓都朝畫面左下方出射，
        // 與下一張「光進入觀察者眼睛」的圖保持同方向，降低認知負荷。
        const teachingSide = reflections % 2 === 0 ? 1 : -1;
        const entry = { x: cx - Math.sqrt(radius * radius - impact * impact), y: cy + teachingSide * impact };
        const incoming = { x: 1, y: 0 };
        const entryNormal = unitVector({ x: entry.x - cx, y: entry.y - cy });
        let direction = refractVector(incoming, entryNormal, 1 / waterBendingValue);
        let current = entry;
        const reflectionPoints = [];
        const innerPoints = [entry];

        for (let index = 0; index < reflections; index++) {
          current = nextCircleHit(current, direction, cx, cy);
          reflectionPoints.push(current);
          innerPoints.push(current);
          const normal = unitVector({ x: current.x - cx, y: current.y - cy });
          direction = reflectVector(direction, normal);
        }

        const exit = nextCircleHit(current, direction, cx, cy);
        innerPoints.push(exit);
        const exitNormal = unitVector({ x: exit.x - cx, y: exit.y - cy });
        const outgoing = refractVector(direction, { x: -exitNormal.x, y: -exitNormal.y }, waterBendingValue);
        const end = rayEndAtBounds(exit, outgoing, bounds);
        const start = { x: bounds.minX, y: entry.y };
        const viewingAngle = Math.atan2(Math.abs(outgoing.y), -outgoing.x) * 180 / Math.PI;

        return {
          start, entry, exit, outgoing, end, reflectionPoints,
          innerPoints,
          interactionPoints: [entry, ...reflectionPoints, exit],
          coloredPoints: [entry, ...reflectionPoints, exit, end],
          viewingAngle
        };
      }

      function pointsToPath(points) {
        return points.map((point, index) => `${index ? 'L' : 'M'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ');
      }


      function stopRainbowAnimation() {
        if (rainbowRafId !== null) cancelAnimationFrame(rainbowRafId);
        rainbowRafId = null;
        rainbowLastTime = 0;
        params.rainbow_lab.playing = false;
      }

      function rainbowTick(time) {
        if (!params.rainbow_lab.playing || currentMode !== 'rainbow_lab') return stopRainbowAnimation();
        if (!rainbowLastTime) rainbowLastTime = time;
        const delta = Math.min(40, time - rainbowLastTime);
        rainbowLastTime = time;
        params.rainbow_lab.progress = Math.min(100, params.rainbow_lab.progress + delta * 0.035);
        const progressInput = document.getElementById('ob4rb_inp_rainbowProgress');
        const progressValue = document.getElementById('ob4rb_val_rainbowProgress');
        if (progressInput) progressInput.value = Math.round(params.rainbow_lab.progress);
        if (progressValue) progressValue.textContent = `${Math.round(params.rainbow_lab.progress)} %`;
        updateSimulation();
        if (params.rainbow_lab.progress >= 100) {
          stopRainbowAnimation();
          renderControls();
          return;
        }
        rainbowRafId = requestAnimationFrame(rainbowTick);
      }

  // ===== renderControls：addSlider 只改 id 前綴；rainbow_lab 分支逐字複製 =====
  function renderControls() {
    controlsBox.replaceChildren();
    const m = currentMode;
    const p = params[m];

        const addSlider = (id, labelZh, labelEn, min, max, step, val, unit, onChange) => {
          const div = document.createElement('div');
          div.className = 'control';
          div.innerHTML = `
            <label>${tr(labelZh, labelEn)} <span class="val" id="ob4rb_val_${id}">${val} ${unit}</span></label>
            <input type="range" id="ob4rb_inp_${id}" min="${min}" max="${max}" step="${step}" value="${val}">
          `;
          controlsBox.appendChild(div);
          div.querySelector('input').addEventListener('input', (e) => {
            let newVal = parseFloat(e.target.value);
            newVal = onChange(newVal);
            e.target.value = newVal;
            document.getElementById(`ob4rb_val_${id}`).textContent = (unit ? `${newVal} ${unit}` : newVal);
            updateSimulation();
          });
        };

    if (m === 'rainbow_lab') {
          const bowControl = document.createElement('div');
          bowControl.className = 'control';
          bowControl.innerHTML = `<label>${tr('選擇要追蹤的彩虹', 'Choose a bow to trace')}</label><div class="btn-group"><button class="c-btn" type="button" style="background:${p.bow==='primary'?'#fde047':'#263c35'};color:${p.bow==='primary'?'#10221c':'#f2ecd9'}" onclick="setRainbowBow('primary')">🌈 ${tr('虹｜一次反射', 'Primary | One reflection')}</button><button class="c-btn" type="button" style="background:${p.bow==='secondary'?'#c084fc':'#263c35'};color:${p.bow==='secondary'?'#1f102d':'#f2ecd9'}" onclick="setRainbowBow('secondary')">🔮 ${tr('霓｜兩次反射', 'Secondary | Two reflections')}</button></div>`;
          controlsBox.appendChild(bowControl);

          const viewpointControl = document.createElement('div');
          viewpointControl.className = 'control';
          viewpointControl.innerHTML = `<label>${tr('觀察位置：弧還是完整圓？', 'Viewpoint: arc or full circle?')}</label><div class="btn-group"><button class="c-btn" type="button" style="background:${p.viewpoint==='ground'?'#38bdf8':'#263c35'};color:${p.viewpoint==='ground'?'#10221c':'#f2ecd9'}" onclick="setRainbowViewpoint('ground')">🧑🏻‍🔬 ${tr('站在地面', 'On the ground')}</button><button class="c-btn" type="button" style="background:${p.viewpoint==='aircraft'?'#c084fc':'#263c35'};color:${p.viewpoint==='aircraft'?'#1f102d':'#f2ecd9'}" onclick="setRainbowViewpoint('aircraft')">✈️ ${tr('飛機上', 'In an aircraft')}</button></div>`;
          controlsBox.appendChild(viewpointControl);

          const observerControl = document.createElement('div');
          observerControl.className = 'control';
          observerControl.innerHTML = `<label>${tr('換一位觀察者：還是同一圈水滴嗎？', 'Change observer: are the same drops contributing?')}</label><div class="btn-group"><button class="c-btn" type="button" style="background:${p.observer==='a'?'#fde047':'#263c35'};color:${p.observer==='a'?'#10221c':'#f2ecd9'}" onclick="setRainbowObserver('a')">👧🏻 ${tr('小晴', 'Xiaoqing')}</button><button class="c-btn" type="button" style="background:${p.observer==='b'?'#38bdf8':'#263c35'};color:${p.observer==='b'?'#10221c':'#f2ecd9'}" onclick="setRainbowObserver('b')">🧒🏻 ${tr('小宇', 'Xiaoyu')}</button></div>`;
          controlsBox.appendChild(observerControl);

          const playControl = document.createElement('div');
          playControl.className = 'control';
          playControl.innerHTML = `<label>${tr('雨滴內光線動畫', 'Ray animation inside the drop')}</label><button class="c-btn" type="button" onclick="toggleRainbowPlay()">${p.playing ? tr('⏸ 暫停光線', '⏸ Pause ray') : tr('▶ 播放光線', '▶ Play ray')}</button>`;
          controlsBox.appendChild(playControl);
          window.setRainbowBow = (bow) => {
            stopRainbowAnimation();
            p.bow = bow;
            p.scanAngle = bow === 'primary' ? 42 : 51;
            p.progress = 100;
            renderControls();
            updateSimulation();
          };
          window.setRainbowViewpoint = (viewpoint) => { p.viewpoint = viewpoint; renderControls(); updateSimulation(); };
          window.setRainbowObserver = (observer) => { p.observer = observer; renderControls(); updateSimulation(); };
          window.toggleRainbowPlay = () => {
            if (p.playing) {
              stopRainbowAnimation();
              renderControls();
              return;
            }
            if (p.progress >= 100) p.progress = 0;
            p.playing = true;
            rainbowLastTime = 0;
            renderControls();
            rainbowRafId = requestAnimationFrame(rainbowTick);
          };
          addSlider('rainbowScanAngle', '角度探測器（反太陽方向＝0°）', 'Angle Scanner (antisolar direction = 0°)', 30, 60, .5, p.scanAngle, '°', v => { p.scanAngle = v; return v; });
          addSlider('rainbowSunAltitude', '太陽高度（觀察彩虹背對太陽）', 'Sun Altitude (view with Sun behind)', 0, 55, 1, p.sunAltitude, '°', v => { p.sunAltitude = v; return v; });
          addSlider('rainbowProgress', '光線追蹤進度', 'Ray-Trace Progress', 0, 100, 1, Math.round(p.progress), '%', v => { stopRainbowAnimation(); p.progress = v; return v; });
    }
  }

  // ===== updateSimulation：addStat 逐字；rainbow_lab 分支逐字複製 =====
  function updateSimulation() {
    visualContainer.replaceChildren();
    statsGrid.replaceChildren();
    const m = currentMode;

    const addStat = (kZh, kEn, v) => {
      const d = document.createElement('div'); d.className = 'stat';
      d.innerHTML = `<div class="k">${tr(kZh, kEn)}</div><div class="v">${v}</div>`; statsGrid.appendChild(d);
    };

    if (m === 'rainbow_lab') {
          const p = params.rainbow_lab;
          const isPrimary = p.bow === 'primary';
          const reflections = isPrimary ? 1 : 2;
          const rayBounds = { minX: 18, maxX: 462, minY: 36, maxY: 330 };
          const redRay = calculateRainbowRay(reflections, 1.331, 240, 190, 102, rayBounds);
          const violetRay = calculateRainbowRay(reflections, 1.343, 240, 190, 102, rayBounds);
          const guideRay = calculateRainbowRay(reflections, 1.337, 240, 190, 102, rayBounds);
          const redAngle = redRay.viewingAngle;
          const violetAngle = violetRay.viewingAngle;
          const minAngle = Math.min(redAngle, violetAngle);
          const maxAngle = Math.max(redAngle, violetAngle);
          const angleMatches = p.scanAngle >= minAngle - .25 && p.scanAngle <= maxAngle + .25;
          const rainbowColors = ['#ff4d4d','#ff9f43','#fde047','#4ade80','#38bdf8','#6366f1','#c084fc'];
          const observerIsA = p.observer === 'a';
          const observerEmoji = observerIsA ? '👧🏻' : '🧒🏻';
          const observerName = tr(observerIsA ? '小晴' : '小宇', observerIsA ? 'Xiaoqing' : 'Xiaoyu');
          const otherObserverEmoji = observerIsA ? '🧒🏻' : '👧🏻';
          const otherObserverName = tr(observerIsA ? '小宇' : '小晴', observerIsA ? 'Xiaoyu' : 'Xiaoqing');
          const observerShift = observerIsA ? -12 : 12;

          const lab = document.createElement('div');
          lab.className = 'rainbow-lab-grid';
          visualContainer.appendChild(lab);

          const makePanel = (titleZh, titleEn, noteZh, noteEn, wide=false, height=390) => {
            const panel = document.createElement('section');
            panel.className = `rainbow-panel${wide ? ' wide' : ''}`;
            const head = document.createElement('div');
            head.className = 'rainbow-panel-head';
            head.innerHTML = `<div class="rainbow-panel-title">${tr(titleZh,titleEn)}</div><div class="rainbow-panel-note">${tr(noteZh,noteEn)}</div>`;
            panel.appendChild(head);
            const panelSvg = createSvgEl('svg', { viewBox: `0 0 480 ${height}`, role: 'img' });
            panelSvg.style.aspectRatio = `480 / ${height}`;
            panel.appendChild(panelSvg);
            lab.appendChild(panel);
            return panelSvg;
          };

          const addArrowMarker = (defs, id, color) => {
            const marker = createSvgEl('marker', { id, markerWidth: 5, markerHeight: 5, refX: 4.4, refY: 2.5, orient: 'auto', markerUnits: 'strokeWidth' });
            marker.appendChild(createSvgEl('path', { d: 'M 0 0 L 5 2.5 L 0 5 Z', fill: color }));
            defs.appendChild(marker);
          };

          const microSvg = makePanel(
            '① 雨滴顯微鏡｜沿箭頭追光，最後往左下進眼睛',
            '① Drop Microscope | Follow the Arrows Toward the Eye',
            isPrimary ? '虹：一次內部反射；紅、紫光依圓形雨滴分開計算' : '霓：上下鏡像的等價光路；出射方向和下一張「進眼睛」一致',
            isPrimary ? 'Primary: one internal reflection; red and violet are calculated separately in a circular drop' : 'Secondary: an equivalent vertically mirrored path, aligned with the next eye-entry diagram'
          );
          microSvg.setAttribute('aria-label', tr('依圓形雨滴邊界計算的虹與霓光路', 'Calculated primary and secondary ray paths in a circular raindrop'));
          const microTitle = createSvgEl('title');
          microTitle.textContent = tr('光路依雨滴圓周交點、折射方向與反射方向計算', 'Ray paths are calculated from circular intersections, refraction, and reflection');
          microSvg.appendChild(microTitle);
          const microDefs = createSvgEl('defs');
          const dropGradient = createSvgEl('radialGradient', { id: 'calculatedDropFill', cx: '38%', cy: '30%' });
          dropGradient.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': '#dff8ff', 'stop-opacity': .34 }));
          dropGradient.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': '#38bdf8', 'stop-opacity': .10 }));
          microDefs.appendChild(dropGradient);
          addArrowMarker(microDefs, 'microRedArrow', '#ff4d4d');
          addArrowMarker(microDefs, 'microVioletArrow', '#c084fc');
          microSvg.appendChild(microDefs);
          microSvg.appendChild(createSvgEl('rect', { x: 0, y: 0, width: 480, height: 390, fill: '#081d18' }));
          microSvg.appendChild(createSvgEl('circle', { cx: 240, cy: 190, r: 102, fill: 'url(#calculatedDropFill)', stroke: '#8fdcff', 'stroke-width': 4 }));
          microSvg.appendChild(createSvgEl('circle', { cx: 240, cy: 190, r: 3, fill: '#8fdcff', opacity: .72 }));

          guideRay.interactionPoints.forEach(point => {
            microSvg.appendChild(createSvgEl('line', { x1: 240, y1: 190, x2: point.x, y2: point.y, stroke: 'rgba(143,220,255,.28)', 'stroke-width': 1.5, 'stroke-dasharray': '5 6' }));
          });

          microSvg.appendChild(createSvgEl('line', {
            x1: guideRay.start.x, y1: guideRay.start.y, x2: guideRay.entry.x, y2: guideRay.entry.y,
            stroke: '#fff7d6', 'stroke-width': 8, 'stroke-linecap': 'round', style: 'filter:drop-shadow(0 0 5px rgba(255,247,214,.65))'
          }));
          addEmoji(microSvg, 22, Math.max(38, guideRay.entry.y - 13), '☀️', 25, 'start');
          addText(microSvg, 54, Math.max(37, guideRay.entry.y - 14), tr('平行陽光', 'Parallel sunlight'), 'start', '#fff7d6', 17, 'bold');

          const drawCalculatedRay = (ray, color, markerId) => {
            const d = pointsToPath(ray.coloredPoints);
            microSvg.appendChild(createSvgEl('path', { d, fill: 'none', stroke: color, 'stroke-width': 10, opacity: .13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
            const attrs = {
              d, pathLength: 100, fill: 'none', stroke: color, 'stroke-width': 4.5,
              'stroke-linecap': 'round', 'stroke-linejoin': 'round',
              'stroke-dasharray': `${Math.max(0, Math.min(100, p.progress))} 100`,
              style: `filter:drop-shadow(0 0 5px ${color})`
            };
            if (p.progress >= 99.5) attrs['marker-end'] = `url(#${markerId})`;
            microSvg.appendChild(createSvgEl('path', attrs));
          };
          drawCalculatedRay(redRay, '#ff4d4d', 'microRedArrow');
          drawCalculatedRay(violetRay, '#c084fc', 'microVioletArrow');

          microSvg.appendChild(createSvgEl('circle', { cx: guideRay.entry.x, cy: guideRay.entry.y, r: 5, fill: '#8fdcff', stroke: '#e0f7ff', 'stroke-width': 2 }));
          microSvg.appendChild(createSvgEl('circle', { cx: guideRay.exit.x, cy: guideRay.exit.y, r: 5, fill: '#8fdcff', stroke: '#e0f7ff', 'stroke-width': 2 }));
          guideRay.reflectionPoints.forEach((point, index) => {
            const fill = index === 0 ? '#fde047' : '#c084fc';
            microSvg.appendChild(createSvgEl('circle', { cx: point.x, cy: point.y, r: 13, fill, stroke: '#f2ecd9', 'stroke-width': 2 }));
            addText(microSvg, point.x, point.y + 6, `${index + 1}`, 'middle', '#10221c', 18, 'bold');
          });
          addText(microSvg, guideRay.entry.x - 9, guideRay.entry.y - 12, tr('折射進入', 'Refract in'), 'end', '#8fdcff', 16, 'bold');
          addText(microSvg, guideRay.exit.x + (isPrimary ? 10 : -10), guideRay.exit.y + 20, tr('折射離開 → 往觀察者', 'Refract out → observer'), isPrimary ? 'start' : 'end', '#8fdcff', 16, 'bold');
          microSvg.appendChild(createSvgEl('rect', { x: 16, y: 340, width: 448, height: 40, rx: 9, fill: 'rgba(7,28,24,.92)', stroke: 'rgba(143,220,255,.25)' }));
          addText(microSvg, 240, 356, tr('虛線＝雨滴表面的垂直線（法線）', 'Dashed lines = surface normals'), 'middle', '#c9c2ab', 14, 'bold');
          addText(microSvg, 240, 375, `${tr('計算出射角', 'Calculated exit angles')}｜${tr('紅', 'R')} ${redAngle.toFixed(1)}° · ${tr('紫', 'V')} ${violetAngle.toFixed(1)}°`, 'middle', '#fde047', 16, 'bold');

          const angleSvg = makePanel(
            '② 角度雷達｜哪一道光會進眼睛？',
            '② Angle Radar | Which Ray Reaches the Eye?',
            '角度從「反太陽方向」量，不是從地面或地平線量',
            'Measure from the antisolar direction—not from the ground or horizon'
          );
          angleSvg.setAttribute('aria-label', tr('顯示彩虹光從特定角度進入觀察者眼睛的互動角度圖', 'Interactive angle diagram showing rainbow rays entering the observer eye'));
          const angleDefs = createSvgEl('defs');
          addArrowMarker(angleDefs, 'angleRedArrow', '#ff4d4d');
          addArrowMarker(angleDefs, 'angleVioletArrow', '#c084fc');
          addArrowMarker(angleDefs, 'angleScanArrow', angleMatches ? '#4ade80' : '#9fb0a8');
          angleSvg.appendChild(angleDefs);
          angleSvg.appendChild(createSvgEl('rect', { x: 0, y: 0, width: 480, height: 390, fill: '#081d18' }));
          const eye = { x: 92 + observerShift, y: 190 };
          const rayLength = 215;
          angleSvg.appendChild(createSvgEl('line', { x1: eye.x, y1: eye.y, x2: 458, y2: eye.y, stroke: '#f2ecd9', 'stroke-width': 2, 'stroke-dasharray': '8 7', opacity: .72 }));
          addText(angleSvg, 456, 180, tr('反太陽方向＝0°', 'Antisolar direction = 0°'), 'end', '#f2ecd9', 16, 'bold');
          addEmoji(angleSvg, 20, 178, '☀️', 30, 'start');
          addText(angleSvg, 18, 153, tr('太陽在背後', 'Sun behind'), 'start', '#fde047', 15, 'bold');
          addEmoji(angleSvg, eye.x - 24, 244, observerEmoji, 48);
          angleSvg.appendChild(createSvgEl('circle', { cx: eye.x, cy: eye.y, r: 6, fill: '#f2ecd9', stroke: '#38bdf8', 'stroke-width': 3 }));
          addText(angleSvg, eye.x, 272, observerName, 'middle', '#f2ecd9', 16, 'bold');

          const rayPoint = (angle, sign=-1) => {
            const radians = angle * Math.PI / 180;
            return { x: eye.x + Math.cos(radians) * rayLength, y: eye.y + sign * Math.sin(radians) * rayLength };
          };
          const redUpper = rayPoint(redAngle);
          const violetUpper = rayPoint(violetAngle);
          const redLower = rayPoint(redAngle, 1);
          const violetLower = rayPoint(violetAngle, 1);
          const outerUpper = isPrimary ? redUpper : violetUpper;
          const innerUpper = isPrimary ? violetUpper : redUpper;
          const outerLower = isPrimary ? redLower : violetLower;
          const innerLower = isPrimary ? violetLower : redLower;
          angleSvg.appendChild(createSvgEl('path', { d: `M ${eye.x} ${eye.y} L ${outerUpper.x} ${outerUpper.y} L ${innerUpper.x} ${innerUpper.y} Z`, fill: isPrimary ? 'rgba(253,224,71,.13)' : 'rgba(192,132,252,.14)' }));
          angleSvg.appendChild(createSvgEl('path', { d: `M ${eye.x} ${eye.y} L ${outerLower.x} ${outerLower.y} L ${innerLower.x} ${innerLower.y} Z`, fill: isPrimary ? 'rgba(253,224,71,.07)' : 'rgba(192,132,252,.08)' }));

          const drawEyeRay = (point, color, markerId, opacity=1) => {
            angleSvg.appendChild(createSvgEl('line', { x1: point.x, y1: point.y, x2: eye.x, y2: eye.y, stroke: color, 'stroke-width': 4, opacity, 'marker-end': `url(#${markerId})`, style: `filter:drop-shadow(0 0 4px ${color})` }));
            angleSvg.appendChild(createSvgEl('circle', { cx: point.x, cy: point.y, r: 8, fill: '#8fdcff', stroke: color, 'stroke-width': 2, opacity }));
          };
          drawEyeRay(redUpper, '#ff4d4d', 'angleRedArrow');
          drawEyeRay(violetUpper, '#c084fc', 'angleVioletArrow');
          drawEyeRay(redLower, '#ff4d4d', 'angleRedArrow', .32);
          drawEyeRay(violetLower, '#c084fc', 'angleVioletArrow', .32);

          const ringCenterX = (redUpper.x + violetUpper.x) / 2;
          const ringRadiusY = (Math.abs(redUpper.y - eye.y) + Math.abs(violetUpper.y - eye.y)) / 2;
          angleSvg.appendChild(createSvgEl('ellipse', { cx: ringCenterX, cy: eye.y, rx: 17, ry: ringRadiusY, fill: 'none', stroke: 'rgba(143,220,255,.36)', 'stroke-width': 2, 'stroke-dasharray': '6 7' }));
          addText(angleSvg, 456, 32, tr('繞 360° → 圓錐面', 'Rotate 360° → cone surface'), 'end', '#8fdcff', 16, 'bold');

          const scanPoint = rayPoint(p.scanAngle);
          angleSvg.appendChild(createSvgEl('line', {
            x1: scanPoint.x, y1: scanPoint.y, x2: eye.x, y2: eye.y,
            stroke: angleMatches ? '#4ade80' : '#9fb0a8', 'stroke-width': 3,
            'stroke-dasharray': angleMatches ? 'none' : '7 6', 'marker-end': 'url(#angleScanArrow)', opacity: .95
          }));
          angleSvg.appendChild(createSvgEl('circle', { cx: scanPoint.x, cy: scanPoint.y, r: 12, fill: angleMatches ? '#4ade80' : '#263c35', stroke: angleMatches ? '#dcfce7' : '#9fb0a8', 'stroke-width': 2 }));
          addText(angleSvg, scanPoint.x + 13, Math.max(48, scanPoint.y - 8), `${p.scanAngle.toFixed(1)}°`, 'start', angleMatches ? '#4ade80' : '#c9c2ab', 17, 'bold');
          const arcRadius = 54;
          const scanRadians = p.scanAngle * Math.PI / 180;
          const arcEnd = { x: eye.x + Math.cos(scanRadians) * arcRadius, y: eye.y - Math.sin(scanRadians) * arcRadius };
          angleSvg.appendChild(createSvgEl('path', { d: `M ${eye.x + arcRadius} ${eye.y} A ${arcRadius} ${arcRadius} 0 0 0 ${arcEnd.x} ${arcEnd.y}`, fill: 'none', stroke: '#fde047', 'stroke-width': 3 }));
          const halfAngle = scanRadians / 2;
          addText(angleSvg, eye.x + Math.cos(halfAngle) * 75, eye.y - Math.sin(halfAngle) * 75, `${p.scanAngle.toFixed(1)}°`, 'middle', '#fde047', 17, 'bold');
          angleSvg.appendChild(createSvgEl('rect', { x: 272, y: 333, width: 192, height: 43, rx: 9, fill: angleMatches ? 'rgba(74,222,128,.15)' : 'rgba(159,176,168,.10)', stroke: angleMatches ? '#4ade80' : '#9fb0a8', 'stroke-width': 2 }));
          addText(angleSvg, 368, 360, angleMatches ? tr('✓ 色光集中進眼睛', '✓ Ray reaches the eye') : tr('再找找：光線錯過亮帶', 'Outside the bright band'), 'middle', angleMatches ? '#4ade80' : '#c9c2ab', 16, 'bold');
          addText(angleSvg, 18, 374, `${tr('亮帶範圍', 'Bright band')} ${minAngle.toFixed(1)}°–${maxAngle.toFixed(1)}°`, 'start', '#fde047', 16, 'bold');

          const identitySvg = makePanel(
            isPrimary
              ? `③ 同一滴水的雙重身分｜${observerName}虹上的這滴，也可能在${otherObserverName}的霓裡`
              : `③ 同一滴水的雙重身分｜${observerName}霓上的這滴，也可能在${otherObserverName}的虹裡`,
            '③ One Drop, Two Roles | The Same Drop Can Join Both Bows',
            '不是同一束光變身：同一滴同時送出一次與兩次反射光，不同站位的雙眼各自收到',
            'It is not one ray changing identity: the drop sends one- and two-reflection rays toward eyes in different positions',
            true,
            320
          );
          identitySvg.setAttribute('aria-label', tr('同一顆雨滴將虹光與霓光送往不同觀察者的示意圖', 'Diagram of one drop sending primary and secondary rays toward different observers'));
          const identityDefs = createSvgEl('defs');
          const identityDropGradient = createSvgEl('radialGradient', { id: 'identityDropFill', cx: '36%', cy: '30%' });
          identityDropGradient.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': '#e8fbff', 'stop-opacity': .42 }));
          identityDropGradient.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': '#38bdf8', 'stop-opacity': .12 }));
          identityDefs.appendChild(identityDropGradient);
          addArrowMarker(identityDefs, 'identitySunArrow', '#fff7d6');
          addArrowMarker(identityDefs, 'identityPrimaryArrow', '#fde047');
          addArrowMarker(identityDefs, 'identitySecondaryArrow', '#c084fc');
          identitySvg.appendChild(identityDefs);
          identitySvg.appendChild(createSvgEl('rect', { x: 0, y: 0, width: 480, height: 320, fill: '#081d18' }));

          [146, 160, 174].forEach((y, index) => {
            identitySvg.appendChild(createSvgEl('line', {
              x1: 26, y1: y, x2: 325, y2: y,
              stroke: '#fff7d6', 'stroke-width': index === 1 ? 5 : 2.2,
              opacity: index === 1 ? .9 : .48,
              'marker-end': 'url(#identitySunArrow)'
            }));
          });
          addEmoji(identitySvg, 18, 132, '☀️', 26, 'start');
          addText(identitySvg, 52, 130, tr('平行陽光束', 'Parallel sunlight'), 'start', '#fff7d6', 15, 'bold');

          const identityDrop = { x: 380, y: 160, r: 52 };
          const secondaryEye = { x: 282, y: 39 };
          const primaryEye = { x: 282, y: 248 };
          const identityRayStart = (eyePoint) => {
            const direction = unitVector({ x: eyePoint.x - identityDrop.x, y: eyePoint.y - identityDrop.y });
            return { x: identityDrop.x + direction.x * identityDrop.r, y: identityDrop.y + direction.y * identityDrop.r };
          };
          const primaryViewerEmoji = isPrimary ? observerEmoji : otherObserverEmoji;
          const primaryViewerName = isPrimary ? observerName : otherObserverName;
          const secondaryViewerEmoji = isPrimary ? otherObserverEmoji : observerEmoji;
          const secondaryViewerName = isPrimary ? otherObserverName : observerName;
          const drawIdentityRay = (eyePoint, color, markerId, width, opacity) => {
            const start = identityRayStart(eyePoint);
            identitySvg.appendChild(createSvgEl('line', {
              x1: start.x, y1: start.y, x2: eyePoint.x, y2: eyePoint.y,
              stroke: color, 'stroke-width': width, opacity,
              'stroke-linecap': 'round', 'marker-end': `url(#${markerId})`,
              style: `filter:drop-shadow(0 0 5px ${color})`
            }));
            identitySvg.appendChild(createSvgEl('circle', { cx: eyePoint.x, cy: eyePoint.y, r: 6, fill: '#f2ecd9', stroke: color, 'stroke-width': 3 }));
          };

          drawIdentityRay(secondaryEye, '#c084fc', 'identitySecondaryArrow', 3.3, .72);
          drawIdentityRay(primaryEye, '#fde047', 'identityPrimaryArrow', 5, .98);
          identitySvg.appendChild(createSvgEl('circle', { cx: identityDrop.x, cy: identityDrop.y, r: identityDrop.r, fill: 'url(#identityDropFill)', stroke: '#8fdcff', 'stroke-width': 4 }));
          addText(identitySvg, identityDrop.x, 156, tr('同一顆', 'SAME'), 'middle', '#e0f7ff', 16, 'bold');
          addText(identitySvg, identityDrop.x, 177, tr('雨滴', 'DROP'), 'middle', '#8fdcff', 16, 'bold');

          identitySvg.appendChild(createSvgEl('rect', { x: 216, y: 77, width: 186, height: 26, rx: 8, fill: 'rgba(7,28,24,.88)', stroke: 'rgba(192,132,252,.42)' }));
          addEmoji(identitySvg, 214, 57, secondaryViewerEmoji, 34);
          addText(identitySvg, 194, 25, `${secondaryViewerName}${!isPrimary ? tr('（目前）', ' (selected)') : ''}`, 'middle', '#f3e8ff', 15, 'bold');
          addText(identitySvg, 307, 96, tr('兩次反射 → 霓較暗｜約 51°', 'Two reflections → fainter secondary | ~51°'), 'middle', '#d8b4fe', 14, 'bold');
          identitySvg.appendChild(createSvgEl('rect', { x: 216, y: 202, width: 186, height: 26, rx: 8, fill: 'rgba(7,28,24,.88)', stroke: 'rgba(253,224,71,.42)' }));
          addEmoji(identitySvg, 214, 263, primaryViewerEmoji, 34);
          addText(identitySvg, 194, 282, `${primaryViewerName}${isPrimary ? tr('（目前）', ' (selected)') : ''}`, 'middle', '#fff7d6', 15, 'bold');
          addText(identitySvg, 307, 221, tr('一次反射 → 虹較亮｜約 42°', 'One reflection → brighter primary | ~42°'), 'middle', '#fde047', 14, 'bold');
          identitySvg.appendChild(createSvgEl('rect', { x: 18, y: 292, width: 444, height: 22, rx: 8, fill: 'rgba(7,28,24,.94)', stroke: 'rgba(143,220,255,.32)' }));
          addText(identitySvg, 240, 308, tr('同一滴 ≠ 同一束光；它同時送出兩種光路（示意圖，非比例）', 'Same drop ≠ same ray; it sends both paths (schematic, not to scale)'), 'middle', '#c9c2ab', 12, 'bold');

          const skySvg = makePanel(
            '④ 把圓找回來｜地面看到弧，飛機可能看到整圈',
            '④ Recover the Circle | Arc on Ground, Full Circle from the Air',
            `每滴都會處理陽光；亮點只是把所選彩虹送進${observerName}眼睛的那一組水滴`,
            `Every drop processes sunlight; bright dots are the set sending the selected bow to ${observerName}`,
            true,
            430
          );
          skySvg.setAttribute('aria-label', tr('地面彩虹弧與飛機完整圓形彩虹的切換圖', 'Switchable ground arc and full-circle aircraft rainbow view'));
          const skyDefs = createSvgEl('defs');
          const skyGradient = createSvgEl('linearGradient', { id: 'rainbowSkyGradient', x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
          skyGradient.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': '#123f59' }));
          skyGradient.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': '#1b5d65' }));
          skyDefs.appendChild(skyGradient);
          const topClip = createSvgEl('clipPath', { id: 'rainbowAboveHorizon' });
          topClip.appendChild(createSvgEl('rect', { x: 0, y: 0, width: 480, height: 250 }));
          skyDefs.appendChild(topClip);
          const bottomClip = createSvgEl('clipPath', { id: 'rainbowBelowHorizon' });
          bottomClip.appendChild(createSvgEl('rect', { x: 0, y: 250, width: 480, height: 180 }));
          skyDefs.appendChild(bottomClip);
          skySvg.appendChild(skyDefs);
          skySvg.appendChild(createSvgEl('rect', { x: 0, y: 0, width: 480, height: 430, fill: 'url(#rainbowSkyGradient)' }));

          const primaryReference = {
            red: calculateRainbowRay(1, 1.331, 240, 190, 102, rayBounds).viewingAngle,
            violet: calculateRainbowRay(1, 1.343, 240, 190, 102, rayBounds).viewingAngle
          };
          const secondaryReference = {
            red: calculateRainbowRay(2, 1.331, 240, 190, 102, rayBounds).viewingAngle,
            violet: calculateRainbowRay(2, 1.343, 240, 190, 102, rayBounds).viewingAngle
          };
          const drawReferenceRing = (cx, cy, scale, type, opacity, clipId='', dashed=false) => {
            const reference = type === 'primary' ? primaryReference : secondaryReference;
            const colors = type === 'primary' ? rainbowColors : rainbowColors.slice().reverse();
            const fromAngle = type === 'primary' ? reference.red : reference.violet;
            const toAngle = type === 'primary' ? reference.violet : reference.red;
            colors.forEach((color, index) => {
              const ratio = index / (colors.length - 1);
              const angle = fromAngle + (toAngle - fromAngle) * ratio;
              const attrs = { cx, cy, r: angle * scale, fill: 'none', stroke: color, 'stroke-width': dashed ? 2 : 3.2, opacity };
              if (clipId) attrs['clip-path'] = `url(#${clipId})`;
              if (dashed) attrs['stroke-dasharray'] = '7 7';
              if (!dashed) attrs.style = `filter:drop-shadow(0 0 3px ${color})`;
              skySvg.appendChild(createSvgEl('circle', attrs));
            });
          };

          const selectedReference = isPrimary ? primaryReference : secondaryReference;
          const selectedMinAngle = Math.min(selectedReference.red, selectedReference.violet);
          const selectedMaxAngle = Math.max(selectedReference.red, selectedReference.violet);
          const selectedTrackColor = isPrimary ? '#fde047' : '#c084fc';
          const drawSelectionHalo = (cx, cy, scale, clipId='') => {
            const attrs = {
              cx, cy, r: ((selectedMinAngle + selectedMaxAngle) / 2) * scale,
              fill: 'none', stroke: '#f2ecd9', 'stroke-width': 1.8,
              'stroke-dasharray': '4 7', opacity: .92
            };
            if (clipId) attrs['clip-path'] = `url(#${clipId})`;
            skySvg.appendChild(createSvgEl('circle', attrs));
          };

          const dropletField = [];
          for (let row = 0; row < 17; row++) {
            for (let col = 0; col < 20; col++) {
              dropletField.push({
                x: 11 + col * 24 + (row % 2) * 7,
                y: 15 + row * 24 + ((col * 7 + row * 11) % 9) - 4,
                r: 1.35 + ((col * 3 + row * 5) % 3) * .28
              });
            }
          }
          const drawDropletField = (cx, cy, scale, maxY, highlightedPass=false, clipId='') => {
            const innerRadius = selectedMinAngle * scale - 4;
            const outerRadius = selectedMaxAngle * scale + 4;
            dropletField.forEach(drop => {
              if (drop.y > maxY) return;
              const radius = Math.hypot(drop.x - cx, drop.y - cy);
              const contributes = radius >= innerRadius && radius <= outerRadius;
              if (highlightedPass && !contributes) return;
              const attrs = highlightedPass
                ? { cx: drop.x, cy: drop.y, r: 3.7, fill: '#fff7d6', stroke: selectedTrackColor, 'stroke-width': 1.8, opacity: .98, style: `filter:drop-shadow(0 0 4px ${selectedTrackColor})` }
                : { cx: drop.x, cy: drop.y, r: drop.r, fill: '#8fdcff', opacity: .20 };
              if (clipId) attrs['clip-path'] = `url(#${clipId})`;
              skySvg.appendChild(createSvgEl('circle', attrs));
            });
          };

          const observerCenterX = 240 + observerShift * 1.5;

          if (p.viewpoint === 'ground') {
            const horizonY = 250;
            const scale = 3.08;
            const centerY = horizonY + p.sunAltitude * scale;
            skySvg.appendChild(createSvgEl('rect', { x: 0, y: horizonY, width: 480, height: 180, fill: '#173f32' }));
            skySvg.appendChild(createSvgEl('path', { d: 'M 0 278 Q 95 245 180 276 T 350 268 T 480 275 L 480 430 L 0 430 Z', fill: '#24523f', opacity: .92 }));
            drawDropletField(observerCenterX, centerY, scale, horizonY - 2, false, 'rainbowAboveHorizon');
            drawReferenceRing(observerCenterX, centerY, scale, 'secondary', .08, 'rainbowBelowHorizon', true);
            drawReferenceRing(observerCenterX, centerY, scale, 'primary', .10, 'rainbowBelowHorizon', true);
            const primaryOuter = primaryReference.red * scale;
            const secondaryInner = secondaryReference.red * scale;
            skySvg.appendChild(createSvgEl('circle', { cx: observerCenterX, cy: centerY, r: (primaryOuter + secondaryInner) / 2, fill: 'none', stroke: 'rgba(3,12,10,.42)', 'stroke-width': Math.max(8, secondaryInner - primaryOuter - 3), 'clip-path': 'url(#rainbowAboveHorizon)' }));
            drawReferenceRing(observerCenterX, centerY, scale, 'secondary', .34, 'rainbowAboveHorizon');
            drawReferenceRing(observerCenterX, centerY, scale, 'primary', .96, 'rainbowAboveHorizon');
            drawSelectionHalo(observerCenterX, centerY, scale, 'rainbowAboveHorizon');
            drawDropletField(observerCenterX, centerY, scale, horizonY - 2, true, 'rainbowAboveHorizon');
            skySvg.appendChild(createSvgEl('line', { x1: 0, y1: horizonY, x2: 480, y2: horizonY, stroke: '#f2ecd9', 'stroke-width': 2, opacity: .68 }));
            skySvg.appendChild(createSvgEl('line', { x1: observerCenterX, y1: horizonY, x2: observerCenterX, y2: Math.min(414, centerY), stroke: '#fde047', 'stroke-width': 2, 'stroke-dasharray': '6 6' }));
            skySvg.appendChild(createSvgEl('circle', { cx: observerCenterX, cy: Math.min(414, centerY), r: 7, fill: '#fde047', stroke: '#fff7d6', 'stroke-width': 2 }));
            addText(skySvg, observerCenterX + 12, Math.min(410, centerY + 4), tr('反太陽點＝圓心', 'Antisolar point = center'), 'start', '#fde047', 15, 'bold');
            addEmoji(skySvg, 36, 305, observerEmoji, 44);
            addText(skySvg, 18, 334, tr(`${observerName}的地面視野`, `${observerName}'s ground view`), 'start', '#f2ecd9', 16, 'bold');
            addEmoji(skySvg, 18, 38, '☀️', 26, 'start');
            addText(skySvg, 50, 34, tr('太陽在背後（畫面外）', 'Sun behind you (off-screen)'), 'start', '#fde047', 16, 'bold');
            addText(skySvg, 462, 238, tr('地平線', 'Horizon'), 'end', '#f2ecd9', 15, 'bold');
            addText(skySvg, 240, 414, tr('虛線下半圈被地面遮住', 'Dashed lower circle is blocked by the ground'), 'middle', '#c9c2ab', 15, 'bold');
            const selectedOuterAngle = isPrimary ? primaryReference.red : secondaryReference.violet;
            const hidden = p.sunAltitude >= selectedOuterAngle;
            skySvg.appendChild(createSvgEl('rect', { x: 18, y: 52, width: 206, height: 44, rx: 10, fill: hidden ? 'rgba(239,106,90,.18)' : 'rgba(74,222,128,.14)', stroke: hidden ? '#ef6a5a' : '#4ade80', 'stroke-width': 2 }));
            addText(skySvg, 121, 79, hidden ? tr('太陽太高：彩虹沉下去了', 'Sun too high: bow hidden') : tr(`太陽 ${p.sunAltitude}°：仍看得到彩虹弧`, `Sun ${p.sunAltitude}°: arc visible`), 'middle', hidden ? '#ffaaa0' : '#4ade80', 15, 'bold');
            skySvg.appendChild(createSvgEl('rect', { x: 14, y: 348, width: 248, height: 43, rx: 10, fill: 'rgba(7,28,24,.86)', stroke: selectedTrackColor, 'stroke-width': 1.6 }));
            addText(skySvg, 26, 375, tr(`● 標記水滴＝送光進${observerName}眼睛`, `● Marked drops → ${observerName}`), 'start', '#fff7d6', 14, 'bold');
          } else {
            const scale = 2.95;
            const centerX = observerCenterX;
            const centerY = 215;
            drawDropletField(centerX, centerY, scale, 426);
            const primaryOuter = primaryReference.red * scale;
            const secondaryInner = secondaryReference.red * scale;
            skySvg.appendChild(createSvgEl('circle', { cx: centerX, cy: centerY, r: (primaryOuter + secondaryInner) / 2, fill: 'none', stroke: 'rgba(3,12,10,.40)', 'stroke-width': Math.max(8, secondaryInner - primaryOuter - 3) }));
            drawReferenceRing(centerX, centerY, scale, 'secondary', .34);
            drawReferenceRing(centerX, centerY, scale, 'primary', .96);
            drawSelectionHalo(centerX, centerY, scale);
            drawDropletField(centerX, centerY, scale, 426, true);
            addEmoji(skySvg, 35, 94, '✈️', 39, 'start');
            addText(skySvg, 30, 120, tr(`${observerName}的飛機視野`, `${observerName}'s aircraft view`), 'start', '#f2ecd9', 16, 'bold');
            addEmoji(skySvg, 18, 38, '☀️', 26, 'start');
            addText(skySvg, 50, 34, tr('太陽在飛機後方', 'Sun behind the aircraft'), 'start', '#fde047', 16, 'bold');
            skySvg.appendChild(createSvgEl('circle', { cx: centerX, cy: centerY, r: 9, fill: 'rgba(3,12,10,.72)', stroke: '#fde047', 'stroke-width': 2 }));
            addText(skySvg, centerX, centerY + 4, '✈', 'middle', '#071713', 13, 'bold');
            addText(skySvg, centerX, centerY + 31, tr('反太陽點（常在飛機影子附近）', 'Antisolar point (often near the aircraft shadow)'), 'middle', '#fde047', 15, 'bold');
            skySvg.appendChild(createSvgEl('rect', { x: 286, y: 368, width: 176, height: 43, rx: 10, fill: 'rgba(192,132,252,.16)', stroke: '#c084fc', 'stroke-width': 2 }));
            addText(skySvg, 374, 394, tr('下方也有水滴 → 圓補完整', 'Drops below complete it'), 'middle', '#f3e8ff', 15, 'bold');
            skySvg.appendChild(createSvgEl('rect', { x: 14, y: 368, width: 248, height: 43, rx: 10, fill: 'rgba(7,28,24,.86)', stroke: selectedTrackColor, 'stroke-width': 1.6 }));
            addText(skySvg, 26, 395, tr(`● 標記水滴＝送光進${observerName}眼睛`, `● Marked drops → ${observerName}`), 'start', '#fff7d6', 14, 'bold');
          }

          const primaryMark = isPrimary ? '▶ ' : '';
          const secondaryMark = isPrimary ? '' : '▶ ';
          skySvg.appendChild(createSvgEl('rect', { x: 258, y: 12, width: 206, height: 112, rx: 10, fill: 'rgba(7,28,24,.90)', stroke: 'rgba(242,236,217,.24)' }));
          addText(skySvg, 452, 34, tr(`${secondaryMark}霓較暗｜50°～54°`, `${secondaryMark}Fainter secondary | 50°–54°`), 'end', '#c9b8d9', 13, 'bold');
          addText(skySvg, 452, 56, tr('中間｜亞歷山大暗帶', "Between | Alexander's band"), 'end', '#c9c2ab', 13, 'bold');
          addText(skySvg, 452, 78, tr(`${primaryMark}虹較亮｜40°～42°`, `${primaryMark}Brighter primary | 40°–42°`), 'end', '#fff7d6', 13, 'bold');
          addText(skySvg, 452, 102, tr('白虛線＝追蹤，不代表變亮', 'Dash = tracked, not brighter'), 'end', '#8fdcff', 12, 'bold');

          const answer = document.createElement('div');
          answer.className = 'rainbow-answer';
          answer.innerHTML = angleMatches
            ? `<b>${tr('角度探測成功：', 'Angle lock acquired:')}</b>${tr(`你選的 ${p.scanAngle.toFixed(1)}° 落在 ${minAngle.toFixed(1)}°～${maxAngle.toFixed(1)}° 亮帶內；這個角度附近的光線會集中到相近方向。`, `Your ${p.scanAngle.toFixed(1)}° scan lies inside the ${minAngle.toFixed(1)}°–${maxAngle.toFixed(1)}° bright band, where many ray paths bunch into similar directions.`)}<br><b>${tr('每滴都會，不是每滴都被你看見：', 'Every drop does it, but you do not see every drop:')}</b>${tr(`所有小水滴都在讓陽光折射、反射、分色；畫面亮起的水滴，只是剛好把所選彩虹送進${observerName}眼睛的那一組。`, `All drops refract, reflect, and disperse sunlight. The lit markers are just the set sending the selected bow into ${observerName}'s eye.`)}<br><b>${tr('換人為什麼會換一圈？', 'Why does changing observer change the ring?')}</b>${tr('以每個人的眼睛為頂點，同樣角度繞反太陽方向形成各自的圓錐；人一移動，圓錐跟著移動，貢獻彩虹的水滴便主要換成另一組。這不是固定距離的一個水滴圓環，而是角度圓錐投影到天空後看成的圓。', 'Each eye is the tip of its own angular cone. Move the observer and the cone moves, so a mostly different set of drops contributes. It is not one ring of drops at a fixed distance, but the sky projection of an angular cone.')}`
            : `<b>${tr('角度還沒對準：', 'Angle not locked yet:')}</b>${tr(`你選的 ${p.scanAngle.toFixed(1)}° 不在 ${minAngle.toFixed(1)}°～${maxAngle.toFixed(1)}° 亮帶內。繼續拖曳，直到探測器變綠。`, `Your ${p.scanAngle.toFixed(1)}° scan is outside the ${minAngle.toFixed(1)}°–${maxAngle.toFixed(1)}° bright band. Keep dragging until the detector turns green.`)}<br><b>${tr('別誤會暗的地方：', 'Do not misread the dark region:')}</b>${tr('水滴沒有停止折射與反射；只是這個方向沒有那麼多虹或霓的光線集中進眼睛。角度要從反太陽方向量，不是從地面量。', 'The droplets have not stopped refracting or reflecting; fewer primary- or secondary-bow rays concentrate toward the eye in that direction. Measure from the antisolar direction, not the ground.')}`;
          answer.innerHTML += `<br><b>${tr('同一滴水的雙重身分：', 'One drop, two roles:')}</b>${tr('同一顆雨滴可以把一次反射的虹光送進一雙眼睛，同時把兩次反射的霓光送往另一雙眼睛。所以你霓上的某些水滴，可能在別人眼中成為虹上的水滴；不是整條霓直接變成別人的整條虹。', 'One drop can send a one-reflection primary ray into one pair of eyes while sending a two-reflection secondary ray toward another pair. So some drops in your secondary bow may appear in another observer\'s primary bow; your entire secondary does not simply become their entire primary.')}`;
          visualContainer.appendChild(answer);

          addStat('雨滴內部反射', 'Internal Reflections', isPrimary ? tr('1 次', '1') : tr('2 次', '2'));
          addStat('進眼睛的角度（紅／紫）', 'Eye Angle (Red / Violet)', `${redAngle.toFixed(1)}° / ${violetAngle.toFixed(1)}°`);
          addStat('亮度', 'Brightness', isPrimary ? tr('較亮', 'Brighter') : tr('較暗', 'Fainter'));
          addStat('色序', 'Color Order', isPrimary ? tr('紅外、紫內', 'Red outer, violet inner') : tr('紫外、紅內', 'Violet outer, red inner'));
          addStat('目前觀察者與視野', 'Observer and View', p.viewpoint === 'aircraft' ? tr(`${observerName}｜可能看到完整圓`, `${observerName} | possible full circle`) : tr(`${observerName}｜地面只露出弧`, `${observerName} | ground arc`));

          explainBox.innerHTML = tr(`
            <h3>🔮 資優統整：每滴都在做光學，但只有「你的角度圓錐」形成彩虹</h3>
            <p><b>不是只有一圈水滴才會折射：</b>每一顆被陽光照到、近似球形的水滴，都會讓陽光折射、在滴內反射、分色，也會把光送往許多方向。畫面的亮點是「教學標記」，表示這些水滴剛好把所選彩虹送進目前觀察者的眼睛；不是其他水滴沒有發生光學現象。<br>
            <b>為什麼某些角度特別亮：</b>陽光打在同一顆水滴的不同位置，離開時方向不完全相同；但在虹、霓的特定角度附近，許多光路會擠在相近方向，形成光線集中帶，所以眼睛收到的光較強。<br>
            <b>先找基準線：</b>太陽在背後時，從眼睛往太陽正反方向延伸，就是「反太陽方向」，把它定為 0°。這裡的角度<b>不是從地面量</b>。<br>
            <b>虹（主虹）：</b>一次內部反射；本模型算得紅光約 ${primaryReference.red.toFixed(1)}°、紫光約 ${primaryReference.violet.toFixed(1)}°。所以紅色在較外側，紫色在較內側。<br>
            <b>霓（副虹）：</b>兩次內部反射；紅光約 ${secondaryReference.red.toFixed(1)}°、紫光約 ${secondaryReference.violet.toFixed(1)}°。紫光角度更大，因此色序反轉；多反射一次也讓霓更淡。<br>
            <b>亞歷山大暗帶不是「沒有水滴」：</b>虹外緣與霓內緣之間，較少一次或兩次反射的彩虹光線集中朝向觀察者，所以只會<b>相對較暗</b>，不是完全沒有光。圖中虹永遠畫得較亮、霓永遠較暗；白色虛線只表示目前追蹤哪一道，不會改變物理亮度。<br>
            <b>每個人都有自己的彩虹：</b>能以相同角度把色光送進某雙眼睛的水滴，在三維空間形成以那雙眼睛為頂點的圓錐。觀察者一移動，圓錐就移動，貢獻彩虹的水滴也主要換成另一組；甚至同一條彩虹的紅、紫兩色，也分別來自角度稍不同的水滴。<br>
            <b>「你的霓」可能用到「別人的虹」那顆水滴：</b>同一顆雨滴同時接收一整束平行陽光，其中不同的入射光會走一次或兩次內部反射，再朝不同方向離開。因此它可能把霓光送給你，同時把虹光送給另一個站在不同位置的人。這不是同一束光變身，也不是整條霓原封不動地變成別人的虹，而是某些水滴在不同觀察者眼中扮演不同角色。<br>
            <b>圓從哪裡來：</b>同一角度繞反太陽方向一整圈，形成角度圓錐；投影到天空視野後看成圓。這不是固定距離的一個水滴圓環，水滴可以位在圓錐面上的不同距離。地面遮住下半圈，所以平常只見弧；飛機上若視線下方也有水滴，便可能看見完整圓。<br>
            <b>太陽愈高，弧愈低：</b>反太陽點會落到地平線下同樣的角度；主虹在太陽高度接近 42° 時會沉到地平線下。圖中色帶有加粗方便觀察，但紅、紫光路與角度由程式分別計算。</p>
          `, `
            <h3>🔮 Advanced Wrap-Up: Every Drop Does Optics, but Your Cone Selects the Bow</h3>
            <p><b>It is not only one ring of drops that refracts:</b> every sunlit, nearly spherical drop refracts, internally reflects, disperses, and sends light in many directions. The lit dots are teaching markers for drops sending the selected bow into the current observer's eye; unlit dots still process sunlight.<br>
            <b>Why special angles are bright:</b> sunlight entering different places on one drop exits in slightly different directions. Near the rainbow angles, many paths bunch into similar directions, creating a concentration of light and a brighter signal at the eye.<br>
            <b>Find the reference axis:</b> with the Sun behind you, the direction exactly opposite the Sun is the antisolar direction, defined here as 0°. The angle is <b>not measured from the ground</b>.<br>
            <b>Primary rainbow:</b> one internal reflection; this model gives red at about ${primaryReference.red.toFixed(1)}° and violet at ${primaryReference.violet.toFixed(1)}°, placing red outside and violet inside.<br>
            <b>Secondary rainbow:</b> two reflections; red is about ${secondaryReference.red.toFixed(1)}° and violet about ${secondaryReference.violet.toFixed(1)}°. The larger violet angle reverses the order, and the extra reflection makes the bow fainter.<br>
            <b>Alexander's dark band does not mean “no drops”:</b> between the outer edge of the primary and the inner edge of the secondary, fewer one- or two-reflection rainbow rays concentrate toward the observer, so the region is only <b>relatively darker</b>. The primary stays brighter and the secondary stays fainter in this diagram; the dashed white ring only marks the selected bow.<br>
            <b>Each observer has a personal rainbow:</b> drops sending a color at the same angle to one pair of eyes form a cone with those eyes at its tip. Move the observer and the cone moves, so a mostly different set of drops contributes. Even red and violet in one bow come from slightly different angular sets of drops.<br>
            <b>A drop in “your secondary” may also be a drop in “someone else's primary”:</b> one drop receives a whole bundle of parallel sunlight. Different incident rays within that bundle can follow one- or two-reflection paths and leave in different directions. The drop may therefore send a secondary ray to you while sending a primary ray to another person standing elsewhere. This is not one ray changing identity, nor does your whole secondary become their whole primary; some drops play different roles for different observers.<br>
            <b>Why a circle:</b> rotating one angle all the way around the antisolar direction forms an angular cone whose sky projection is a circle. It is not one ring of drops at a fixed distance; contributing drops may lie at different distances along the cone. The ground blocks the lower part; from an aircraft, droplets below the line of sight may complete it.<br>
            <b>Higher Sun, lower arc:</b> the antisolar point lies equally far below the horizon. The primary bow drops below the horizon when the Sun approaches 42° altitude. Bands are thickened for visibility, while the red and violet paths and angles are calculated separately.</p>
          `);

    }
  }

  // ===== 場景（逐字複製 OPT5_SCENES 的 rainbow 四組）與補間（opt5Set/opt5Sync 只留 rainbow）=====
      const RB = (o) => Object.assign({ bow: 'primary', progress: 100, scanAngle: 42, viewpoint: 'ground', observer: 'a', sunAltitude: 12 }, o);
  const OB4_SCENES = {
        rainbow_trace: { steps: [
          { set: RB({ progress: 0 }), zh: '虹：陽光進入雨滴', en: 'Primary: sunlight enters the drop' },
          { set: RB({ progress: 30 }), ms: 2200, zh: '折射進入雨滴，走向另一邊', en: 'Refracts in and crosses the drop' },
          { set: RB({ progress: 100 }), ms: 3200, zh: '沿箭頭追光：一次內部反射', en: 'Follow the ray: one internal reflection' },
          { set: RB({ bow: 'secondary', progress: 0, scanAngle: 51 }), zh: '霓：兩次內部反射', en: 'Secondary: two internal reflections' },
          { set: RB({ bow: 'secondary', progress: 100, scanAngle: 51 }), ms: 3600, zh: '紫光角度更大，色序反轉', en: 'Violet angle is larger: order reversed' } ] },
        rainbow_radar: { steps: [
          { set: RB({ scanAngle: 30 }), zh: '角度不在亮帶：錯過', en: 'Outside the bright band' },
          { set: RB({ scanAngle: 42 }), zh: '虹約 42°：色光集中進眼睛', en: 'Primary ~42°: light reaches the eye' },
          { set: RB({ bow: 'secondary', scanAngle: 51 }), zh: '霓約 51°：比較暗', en: 'Secondary ~51°: fainter' },
          { set: RB({ bow: 'secondary', scanAngle: 46 }), zh: '虹與霓之間：亞歷山大暗帶', en: "Between the bows: Alexander's band" } ] },
        rainbow_identity: { steps: [
          { set: RB({ observer: 'a' }), zh: '小晴看到虹，這滴水也送光給小宇', en: 'Xiaoqing sees the primary bow' },
          { set: RB({ observer: 'b' }), zh: '換成小宇的角度', en: "Xiaoyu's angle" },
          { set: RB({ bow: 'secondary', scanAngle: 51, observer: 'a' }), zh: '小晴的霓：可能用到小宇的虹那滴水', en: "Xiaoqing's secondary" },
          { set: RB({ bow: 'secondary', scanAngle: 51, observer: 'b' }), zh: '同一滴水，不同站位，角色不同', en: 'Same drop, different roles' } ] },
        rainbow_circle: { steps: [
          { set: RB({ sunAltitude: 12 }), zh: '地面只看到弧', en: 'On the ground only an arc' },
          { set: RB({ sunAltitude: 30 }), zh: '太陽升高，弧變低', en: 'Higher Sun, lower arc' },
          { set: RB({ sunAltitude: 45 }), zh: '太陽太高：彩虹沉下去', en: 'Sun too high: bow hidden' },
          { set: RB({ viewpoint: 'aircraft' }), zh: '飛機上可能看到完整圓', en: 'From an aircraft: a full circle' } ] }
  };
  const OB4_TAB = 'rainbow_lab';
  let opt5Tween = 0;
  function opt5Sync(p) {
    const put = (id, v, unit) => { const i = document.getElementById('ob4rb_inp_' + id), l = document.getElementById('ob4rb_val_' + id); if (i) i.value = v; if (l) l.textContent = unit ? v + ' ' + unit : String(v); };
    put('rainbowScanAngle', p.scanAngle, '°'); put('rainbowSunAltitude', p.sunAltitude, '°'); put('rainbowProgress', Math.round(p.progress), '%');
  }
  function opt5Set(sub, step, ms) {
    if (!controlsBox) return;
    const sc = OB4_SCENES[sub]; if (!sc) return;
    const st = sc.steps[Math.max(0, Math.min(sc.steps.length - 1, (step || 1) - 1))];
    const tab = OB4_TAB;
    stopRainbowAnimation();
    opt5Tween++;
    const p = params[tab];
    const from = {}, to = {}; let strChanged = false;
    Object.keys(st.set).forEach(k => {
      if (typeof st.set[k] === 'number') { from[k] = p[k]; to[k] = st.set[k]; }
      else if (p[k] !== st.set[k]) { p[k] = st.set[k]; strChanged = true; }
    });
    if (strChanged) renderControls();
    const tok = ++opt5Tween;
    const apply = (vals) => { Object.keys(vals).forEach(k => p[k] = vals[k]); opt5Sync(p); updateSimulation(); };
    if (!ms || strChanged) { apply(to); return; }
    const t0 = performance.now();
    (function tick(now) {
      if (tok !== opt5Tween) return;
      const f = Math.min(1, (now - t0) / ms), e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      const cur = {};
      Object.keys(to).forEach(k => { const v = from[k] + (to[k] - from[k]) * e; cur[k] = k === 'scanAngle' ? Math.round(v * 10) / 10 : Math.round(v); });
      if (f >= 1) Object.keys(to).forEach(k => cur[k] = to[k]);
      apply(cur);
      if (f < 1) requestAnimationFrame(tick);
    })(t0);
    if (!Object.keys(to).length) updateSimulation();
  }

  // ===== 對外 API =====
  window.OB4Rainbow = {
    // 在 containerEl 內建立 控制區 + 視覺卡 + 統計格 + 統整區（id 皆以 ob4rb_ 開頭）
    mount: function (containerEl) {
      containerEl.replaceChildren();
      controlsBox = document.createElement('div'); controlsBox.className = 'controls'; controlsBox.id = 'ob4rb_controlsBox';
      visualContainer = document.createElement('div'); visualContainer.className = 'visual-card'; visualContainer.id = 'ob4rb_visualContainer';
      statsGrid = document.createElement('div'); statsGrid.className = 'stats-grid'; statsGrid.id = 'ob4rb_statsGrid';
      explainBox = document.createElement('div'); explainBox.className = 'explain-box'; explainBox.id = 'ob4rb_explainBox';
      containerEl.appendChild(controlsBox);
      containerEl.appendChild(visualContainer);
      containerEl.appendChild(statsGrid);
      containerEl.appendChild(explainBox);
      renderControls();
      updateSimulation();
    },
    go: opt5Set,
    scenes: OB4_SCENES,
    stop: function () { opt5Tween++; stopRainbowAnimation(); },
    relang: function () { if (!controlsBox) return; renderControls(); updateSimulation(); },
    state: function () { return JSON.stringify(params.rainbow_lab); }
  };
})();
