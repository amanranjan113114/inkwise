(function () {
  const data = window.INKWISE_DATA || {
    appName: 'InkWise',
    currentVersion: '1.0.0',
    microsoftStoreUrl: 'https://apps.microsoft.com/search?query=InkWise',
    githubRepoUrl: 'https://github.com',
    formspreeEndpoint: '',
    feedbackEmail: 'support@example.com',
    updates: [],
  };

  // Light theme default + dark mode toggle
  const savedTheme = localStorage.getItem('inkwise_site_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  const themeBtn = document.getElementById('themeToggle');
  const syncThemeIcon = () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (themeBtn) themeBtn.textContent = isDark ? '☀' : '☾';
  };
  syncThemeIcon();

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const curr = document.documentElement.getAttribute('data-theme');
      const next = curr === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('inkwise_site_theme', next);
      syncThemeIcon();
    });
  }

  document.querySelectorAll('.js-store-link').forEach((el) => {
    el.setAttribute('href', data.microsoftStoreUrl);
  });
  const yearEl = document.getElementById('year');
  const ghFooter = document.getElementById('footerGithubLink');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  if (ghFooter && data.githubRepoUrl) ghFooter.setAttribute('href', data.githubRepoUrl);

  // Interactive Hero Showcase for ONLY the 5 features
  const studioStage = document.getElementById('studioStage');
  let activeRaf = 0;

  const stopAnim = () => {
    if (activeRaf) {
      cancelAnimationFrame(activeRaf);
      activeRaf = 0;
    }
  };

  const setupHiDpiCanvas = (canvas) => {
    const parent = canvas.parentElement || canvas;
    const rect = parent.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(300, Math.floor(rect.width));
    const h = Math.max(200, Math.floor(rect.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  };

  // 1. Interactive Scribble to Erase Demo
  const initScribbleDemo = () => {
    const canvas = document.getElementById('demoCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupHiDpiCanvas(canvas);
    if (!ctx) return;

    const makeSampleStrokes = () => [
      { id: 1, color: '#4f46e5', points: [{ x: 48, y: 78 }, { x: 96, y: 54 }, { x: 145, y: 84 }, { x: 196, y: 58 }] },
      { id: 2, color: '#0f172a', points: [{ x: 54, y: 152 }, { x: 112, y: 140 }, { x: 168, y: 160 }, { x: 228, y: 144 }] },
      { id: 3, color: '#0ea5e9', points: [{ x: Math.max(270, w * 0.56), y: 105 }, { x: Math.max(330, w * 0.68), y: 72 }, { x: Math.max(390, w * 0.8), y: 114 }] },
    ];

    let strokes = makeSampleStrokes();
    let current = null;
    let statusMsg = 'Draw a stroke or scribble back-and-forth over any colored line to erase it';

    const redraw = () => {
      ctx.clearRect(0, 0, w, h);
      const all = current ? [...strokes, current] : strokes;
      for (const st of all) {
        if (st.points.length < 2) continue;
        ctx.strokeStyle = st.color;
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(st.points[0].x, st.points[0].y);
        for (let i = 1; i < st.points.length; i++) ctx.lineTo(st.points[i].x, st.points[i].y);
        ctx.stroke();
      }
      const badge = document.getElementById('scribbleStatus');
      if (badge) badge.textContent = statusMsg;
    };
    redraw();

    const getBox = (pts) => {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
      return { minX, minY, maxX, maxY };
    };

    const isScribble = (pts) => {
      if (pts.length < 10) return false;
      let reversals = 0;
      let prevDx = 0;
      let len = 0;
      for (let i = 1; i < pts.length; i++) {
        const dx = pts[i].x - pts[i - 1].x;
        const dy = pts[i].y - pts[i - 1].y;
        len += Math.hypot(dx, dy);
        if (Math.abs(dx) > 2) {
          if (prevDx !== 0 && Math.sign(dx) !== Math.sign(prevDx)) reversals++;
          prevDx = dx;
        }
      }
      const b = getBox(pts);
      return reversals >= 3 && len > (b.maxX - b.minX) * 1.9;
    };

    const ptFrom = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      current = { id: Date.now(), color: '#4f46e5', points: [ptFrom(e)] };
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!current) return;
      current.points.push(ptFrom(e));
      redraw();
    });
    const finish = () => {
      if (!current) return;
      if (isScribble(current.points)) {
        const sb = getBox(current.points);
        const before = strokes.length;
        strokes = strokes.filter((s) => {
          const b = getBox(s.points);
          return !(b.maxX >= sb.minX && b.minX <= sb.maxX && b.maxY >= sb.minY && b.minY <= sb.maxY);
        });
        const erased = before - strokes.length;
        statusMsg = erased > 0 ? `Scribble detected — erased ${erased} stroke(s)!` : 'Scribble over an existing stroke to erase it';
      } else {
        strokes.push(current);
        statusMsg = 'Stroke added — now scribble back-and-forth across it to erase!';
      }
      current = null;
      redraw();
    };
    canvas.addEventListener('pointerup', finish);
    canvas.addEventListener('pointercancel', finish);

    const resetBtn = document.getElementById('resetScribbleDemo');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        strokes = makeSampleStrokes();
        statusMsg = 'Draw a stroke or scribble back-and-forth over any colored line to erase it';
        redraw();
      });
    }
  };

  // 2. Interactive Laser Pointer Demo (visible only when clicked)
  const initLaserDemo = () => {
    const canvas = document.getElementById('demoCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupHiDpiCanvas(canvas);
    if (!ctx) return;

    let trail = [];
    let down = false;

    const ptFrom = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, born: performance.now() };
    };

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      down = true;
      canvas.setPointerCapture(e.pointerId);
      trail.push(ptFrom(e));
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!down) return;
      trail.push(ptFrom(e));
    });
    const stopLaser = () => {
      down = false;
    };
    canvas.addEventListener('pointerup', stopLaser);
    canvas.addEventListener('pointercancel', stopLaser);

    const loop = () => {
      const now = performance.now();
      trail = trail.filter((p) => now - p.born < 950);

      ctx.clearRect(0, 0, w, h);
      // Sample diagram under laser
      ctx.save();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.strokeRect(36, 40, 150, 90);
      ctx.strokeRect(Math.max(220, w * 0.48), 96, 170, 90);
      ctx.beginPath();
      ctx.moveTo(186, 85);
      ctx.lineTo(Math.max(220, w * 0.48), 140);
      ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.font = '700 13px "Segoe UI", sans-serif';
      ctx.fillText('Input Signal', 68, 90);
      ctx.fillText('Output Result', Math.max(245, w * 0.48 + 34), 146);
      ctx.restore();

      for (let i = 1; i < trail.length; i++) {
        const alpha = Math.max(0, 1 - (now - trail[i].born) / 950);
        ctx.strokeStyle = `rgba(239, 68, 68, ${alpha})`;
        ctx.lineWidth = 5 * alpha + 1.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        ctx.stroke();
      }
      if (down && trail.length > 0) {
        const last = trail[trail.length - 1];
        ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.beginPath();
        ctx.arc(last.x, last.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(last.x, last.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      activeRaf = requestAnimationFrame(loop);
    };
    activeRaf = requestAnimationFrame(loop);
  };

  // 3. Interactive Pressure Sensitivity Demo
  const initPressureDemo = () => {
    const canvas = document.getElementById('demoCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupHiDpiCanvas(canvas);
    if (!ctx) return;

    let strength = 1.2;
    let segments = [];
    let prevPt = null;

    const drawSampleCurve = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 65; i++) {
        const t = i / 65;
        const x1 = 36 + t * (w * 0.55);
        const y1 = 80 + Math.sin(t * Math.PI * 2) * 24;
        const x2 = 36 + ((i + 1) / 65) * (w * 0.55);
        const y2 = 80 + Math.sin(((i + 1) / 65) * Math.PI * 2) * 24;
        const p = 0.2 + Math.sin(t * Math.PI) * 0.85;
        ctx.strokeStyle = '#4f46e5';
        ctx.lineWidth = Math.max(1.2, 4 * (0.45 + p * 0.9 * strength));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      for (const seg of segments) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = seg.width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
      }
    };
    drawSampleCurve();

    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, p: e.pressure && e.pressure > 0 && e.pressure !== 0.5 ? e.pressure : null, t: performance.now() };
    };

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      prevPt = getPos(e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!prevPt) return;
      const cur = getPos(e);
      const dist = Math.hypot(cur.x - prevPt.x, cur.y - prevPt.y);
      const dt = Math.max(8, cur.t - prevPt.t);
      const velPressure = Math.max(0.2, Math.min(1, 1.05 - (dist / dt) * 0.42));
      const p = cur.p ?? velPressure;
      const width = Math.max(1.2, 5 * (0.35 + p * 0.95 * strength));
      segments.push({ x1: prevPt.x, y1: prevPt.y, x2: cur.x, y2: cur.y, width });
      prevPt = cur;
      drawSampleCurve();
    });
    const endP = () => {
      prevPt = null;
    };
    canvas.addEventListener('pointerup', endP);
    canvas.addEventListener('pointercancel', endP);

    const slider = document.getElementById('pressureSlider');
    const valEl = document.getElementById('pressureVal');
    if (slider) {
      slider.addEventListener('input', () => {
        strength = Number(slider.value);
        if (valEl) valEl.textContent = strength.toFixed(1) + '×';
        drawSampleCurve();
      });
    }
    const clearBtn = document.getElementById('clearPressure');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        segments = [];
        drawSampleCurve();
      });
    }
  };

  // 4. Interactive Multiple Paper Styles Demo
  let paperTpl = 'lined';
  let paperClr = 'white';

  const applyPaperStyle = () => {
    const sheet = document.getElementById('paperPreviewSheet');
    if (!sheet) return;
    const bgMap = { white: '#ffffff', cream: '#fdf8ec', dark: '#161b26' };
    const fgMap = { white: '#0f172a', cream: '#1e293b', dark: '#f8fafc' };
    const lineClr = paperClr === 'dark' ? 'rgba(148,163,184,0.22)' : 'rgba(100,116,139,0.24)';

    sheet.style.backgroundColor = bgMap[paperClr];
    sheet.style.color = fgMap[paperClr];
    sheet.style.paddingLeft = paperTpl === 'cornell' ? '144px' : '34px';

    if (paperTpl === 'blank') {
      sheet.style.backgroundImage = 'none';
      sheet.style.backgroundSize = 'auto';
    } else if (paperTpl === 'lined') {
      sheet.style.backgroundImage = `repeating-linear-gradient(to bottom, transparent, transparent 27px, ${lineClr} 28px)`;
      sheet.style.backgroundSize = '100% 28px';
    } else if (paperTpl === 'grid') {
      sheet.style.backgroundImage = `linear-gradient(to right, ${lineClr} 1px, transparent 1px), linear-gradient(to bottom, ${lineClr} 1px, transparent 1px)`;
      sheet.style.backgroundSize = '24px 24px';
    } else if (paperTpl === 'dotted') {
      sheet.style.backgroundImage = `radial-gradient(${lineClr} 1.5px, transparent 1.5px)`;
      sheet.style.backgroundSize = '20px 20px';
    } else if (paperTpl === 'cornell') {
      sheet.style.backgroundImage = `linear-gradient(to right, transparent 118px, rgba(239,68,68,0.45) 118px, rgba(239,68,68,0.45) 120px, transparent 120px), repeating-linear-gradient(to bottom, transparent, transparent 27px, ${lineClr} 28px)`;
      sheet.style.backgroundSize = '100% 100%, 100% 28px';
    }
  };

  // 5. Interactive Hold-to-Draw Shapes Demo
  const initHoldShapeDemo = () => {
    const canvas = document.getElementById('demoCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupHiDpiCanvas(canvas);
    if (!ctx) return;

    let shapes = [
      { kind: 'circle', x1: 60, y1: 55, x2: 145, y2: 140, color: '#4f46e5' },
      { kind: 'rect', x1: 200, y1: 62, x2: 315, y2: 140, color: '#0ea5e9' },
    ];
    let livePts = null;
    let holdTimer = null;

    const recognizeRough = (pts) => {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
      const start = pts[0];
      const end = pts[pts.length - 1];
      const boxDiag = Math.hypot(maxX - minX, maxY - minY);
      const startEnd = Math.hypot(end.x - start.x, end.y - start.y);
      if (startEnd > boxDiag * 0.72) {
        return { kind: 'line', x1: start.x, y1: start.y, x2: end.x, y2: end.y, color: '#4f46e5' };
      }
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const rx = (maxX - minX) / 2 || 1;
      const ry = (maxY - minY) / 2 || 1;
      let err = 0;
      for (const p of pts) err += Math.abs(Math.hypot((p.x - cx) / rx, (p.y - cy) / ry) - 1);
      if (err / pts.length < 0.22) {
        return { kind: 'circle', x1: minX, y1: minY, x2: maxX, y2: maxY, color: '#0ea5e9' };
      }
      return { kind: 'rect', x1: minX, y1: minY, x2: maxX, y2: maxY, color: '#4f46e5' };
    };

    const drawAll = () => {
      ctx.clearRect(0, 0, w, h);
      for (const sh of shapes) {
        ctx.strokeStyle = sh.color;
        ctx.fillStyle = sh.color + '18';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (sh.kind === 'line') {
          ctx.moveTo(sh.x1, sh.y1);
          ctx.lineTo(sh.x2, sh.y2);
          ctx.stroke();
        } else if (sh.kind === 'circle') {
          const cx = (sh.x1 + sh.x2) / 2;
          const cy = (sh.y1 + sh.y2) / 2;
          ctx.ellipse(cx, cy, Math.abs(sh.x2 - sh.x1) / 2, Math.abs(sh.y2 - sh.y1) / 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          const x = Math.min(sh.x1, sh.x2);
          const y = Math.min(sh.y1, sh.y2);
          ctx.rect(x, y, Math.abs(sh.x2 - sh.x1), Math.abs(sh.y2 - sh.y1));
          ctx.fill();
          ctx.stroke();
        }
      }
      if (livePts && livePts.length > 1) {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(livePts[0].x, livePts[0].y);
        for (let i = 1; i < livePts.length; i++) ctx.lineTo(livePts[i].x, livePts[i].y);
        ctx.stroke();
      }
    };
    drawAll();

    const ptFrom = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      livePts = [ptFrom(e)];
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!livePts) return;
      livePts.push(ptFrom(e));
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        if (!livePts || livePts.length < 5) return;
        shapes.push(recognizeRough(livePts));
        livePts = null;
        const msg = document.getElementById('holdShapeStatus');
        if (msg) msg.textContent = 'Snapped into crisp shape!';
        drawAll();
      }, 450);
      drawAll();
    });
    const endShape = () => {
      clearTimeout(holdTimer);
      if (livePts && livePts.length >= 6) {
        shapes.push(recognizeRough(livePts));
      }
      livePts = null;
      drawAll();
    };
    canvas.addEventListener('pointerup', endShape);
    canvas.addEventListener('pointercancel', endShape);

    const clearBtn = document.getElementById('clearShapeDemo');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        shapes = [];
        drawAll();
      });
    }
  };

  const renderStudioTab = (tabKey) => {
    if (!studioStage) return;
    stopAnim();

    if (tabKey === 'scribble') {
      studioStage.innerHTML = `
        <div class="live-canvas-wrap">
          <div class="live-toolbar">
            <span id="scribbleStatus" style="font-size:12px;font-weight:700;color:var(--accent);">Draw a stroke or scribble back-and-forth over any colored line to erase it</span>
            <button type="button" id="resetScribbleDemo" class="canvas-btn">Reset Ink</button>
          </div>
          <div class="live-paper">
            <canvas id="demoCanvas"></canvas>
            <span class="paper-hint">Interactive Scribble-to-Erase test pad</span>
          </div>
        </div>
      `;
      requestAnimationFrame(initScribbleDemo);
      return;
    }

    if (tabKey === 'laser') {
      studioStage.innerHTML = `
        <div class="live-canvas-wrap">
          <div class="live-toolbar">
            <span style="font-size:12px;font-weight:700;color:var(--danger);">Click and drag anywhere below — laser beam appears only while clicked and fades cleanly</span>
          </div>
          <div class="live-paper">
            <canvas id="demoCanvas"></canvas>
            <span class="paper-hint">Interactive Click-Activated Laser Pointer</span>
          </div>
        </div>
      `;
      requestAnimationFrame(initLaserDemo);
      return;
    }

    if (tabKey === 'pressure') {
      studioStage.innerHTML = `
        <div class="live-canvas-wrap">
          <div class="live-toolbar">
            <div class="tool-group">
              <span style="font-size:12px;font-weight:700;">Pressure Strength: <strong id="pressureVal">1.2×</strong></span>
              <input id="pressureSlider" type="range" min="0.4" max="2.0" step="0.1" value="1.2" />
            </div>
            <button type="button" id="clearPressure" class="canvas-btn">Clear</button>
          </div>
          <div class="live-paper">
            <canvas id="demoCanvas"></canvas>
            <span class="paper-hint">Draw with stylus pressure or vary mouse speed to see line width modulation</span>
          </div>
        </div>
      `;
      requestAnimationFrame(initPressureDemo);
      return;
    }

    if (tabKey === 'papers') {
      studioStage.innerHTML = `
        <div class="live-canvas-wrap">
          <div class="live-toolbar">
            <div class="tool-group">
              ${['blank', 'lined', 'grid', 'dotted', 'cornell']
                .map((t) => `<button type="button" class="canvas-btn js-paper-tpl ${paperTpl === t ? 'active' : ''}" data-tpl="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`)
                .join('')}
            </div>
            <div class="tool-group">
              ${[
                ['white', '#ffffff', 'White'],
                ['cream', '#fdf8ec', 'Cream'],
                ['dark', '#161b26', 'Dark'],
              ]
                .map(([c, hex, label]) => `<button type="button" class="ink-swatch js-paper-clr ${paperClr === c ? 'active' : ''}" data-clr="${c}" style="background:${hex};border:1px solid var(--border);" title="${label} Paper"></button>`)
                .join('')}
            </div>
          </div>
          <div id="paperPreviewSheet" class="live-paper" style="padding:28px 34px;display:flex;flex-direction:column;justify-content:center;">
            <div style="font-size:18px;font-weight:800;">5 Templates × 3 Paper Colors</div>
            <div style="font-size:13px;opacity:0.8;margin-top:6px;">Switch between Blank, Lined, Grid, Dotted, and Cornell across White, Cream, and Dark paper themes on any page.</div>
          </div>
        </div>
      `;
      applyPaperStyle();
      document.querySelectorAll('.js-paper-tpl').forEach((b) => {
        b.addEventListener('click', () => {
          paperTpl = b.getAttribute('data-tpl') || 'lined';
          document.querySelectorAll('.js-paper-tpl').forEach((x) => x.classList.toggle('active', x === b));
          applyPaperStyle();
        });
      });
      document.querySelectorAll('.js-paper-clr').forEach((b) => {
        b.addEventListener('click', () => {
          paperClr = b.getAttribute('data-clr') || 'white';
          document.querySelectorAll('.js-paper-clr').forEach((x) => x.classList.toggle('active', x === b));
          applyPaperStyle();
        });
      });
      return;
    }

    studioStage.innerHTML = `
      <div class="live-canvas-wrap">
        <div class="live-toolbar">
          <span id="holdShapeStatus" style="font-size:12px;font-weight:700;color:var(--accent);">Draw a rough line, rectangle, or circle and pause ~0.5s to snap into a clean shape</span>
          <button type="button" id="clearShapeDemo" class="canvas-btn">Clear</button>
        </div>
        <div class="live-paper">
          <canvas id="demoCanvas"></canvas>
          <span class="paper-hint">Interactive Hold-to-Draw Shape Recognition pad</span>
        </div>
      </div>
    `;
    requestAnimationFrame(initHoldShapeDemo);
  };

  renderStudioTab('scribble');
  document.querySelectorAll('.studio-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tabKey = btn.getAttribute('data-tab') || 'scribble';
      document.querySelectorAll('.studio-tab').forEach((t) => {
        const isTarget = t === btn;
        t.classList.toggle('active', isTarget);
        t.setAttribute('aria-selected', isTarget ? 'true' : 'false');
      });
      renderStudioTab(tabKey);
    });
  });

  // Feedback Rating, Local Log, GitHub Issue & Email Submission
  let rating = 5;
  const starBtns = document.querySelectorAll('.star-btn');
  const syncStars = () => {
    starBtns.forEach((b) => {
      const val = Number(b.getAttribute('data-star'));
      b.classList.toggle('active', val <= rating);
    });
  };
  starBtns.forEach((b) => {
    b.addEventListener('click', () => {
      rating = Number(b.getAttribute('data-star')) || 5;
      syncStars();
    });
  });

  const RECENT_KEY = 'inkwise_recent_feedback';
  const recentContainer = document.getElementById('recentFeedback');
  const loadRecentFeedback = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const renderRecentFeedback = () => {
    if (!recentContainer) return;
    const list = loadRecentFeedback();
    if (list.length === 0) {
      recentContainer.innerHTML =
        '<div class="recent-feedback-item" style="color:var(--text-muted);">No feedback submitted yet. Share an idea on the left!</div>';
      return;
    }
    recentContainer.innerHTML = list
      .slice(0, 5)
      .map(
        (item) => `
        <div class="recent-feedback-item">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
            <strong>${escapeHtml(item.type)}</strong>
            <span style="color:#f59e0b;">${'★'.repeat(item.rating)}</span>
          </div>
          <div style="font-weight:600;">${escapeHtml(item.title)}</div>
          <div style="color:var(--text-secondary);margin-top:2px;">${escapeHtml(item.message)}</div>
        </div>
      `
      )
      .join('');
  };
  renderRecentFeedback();

  const feedbackForm = document.getElementById('feedbackForm');
  const statusEl = document.getElementById('feedbackStatus');

  const getFormPayload = () => {
    const type = document.getElementById('fbType').value;
    const title = document.getElementById('fbTitle').value.trim();
    const message = document.getElementById('fbMessage').value.trim();
    return { type, title, message, rating, createdAt: new Date().toISOString() };
  };

  const showStatus = (msg) => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.hidden = false;
  };

  if (feedbackForm) {
    feedbackForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = getFormPayload();
      const existing = loadRecentFeedback();
      localStorage.setItem(RECENT_KEY, JSON.stringify([payload, ...existing].slice(0, 10)));
      renderRecentFeedback();

      if (data.formspreeEndpoint) {
        try {
          const res = await fetch(data.formspreeEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload),
          });
          if (res.ok) {
            showStatus('Thank you! Your feedback has been sent.');
            feedbackForm.reset();
            rating = 5;
            syncStars();
            return;
          }
        } catch {
          // Fall back below
        }
      }

      showStatus('Feedback saved! Click "Submit via GitHub Issues" or "Send via Email" to send it directly.');
      feedbackForm.reset();
      rating = 5;
      syncStars();
    });
  }

  const ghIssueBtn = document.getElementById('githubIssueBtn');
  if (ghIssueBtn) {
    ghIssueBtn.addEventListener('click', () => {
      const p = getFormPayload();
      const issueTitle = encodeURIComponent(`[${p.type}] ${p.title || 'InkWise Feedback'}`);
      const issueBody = encodeURIComponent(
        `**Rating:** ${'★'.repeat(p.rating)} (${p.rating}/5)\n**Category:** ${p.type}\n\n${p.message}`
      );
      const base = (data.githubRepoUrl || 'https://github.com').replace(/\/$/, '');
      window.open(`${base}/issues/new?title=${issueTitle}&body=${issueBody}`, '_blank', 'noopener,noreferrer');
    });
  }

  const emailBtn = document.getElementById('emailFeedbackBtn');
  if (emailBtn) {
    emailBtn.addEventListener('click', () => {
      const p = getFormPayload();
      const subj = encodeURIComponent(`InkWise Feedback (${p.type}): ${p.title || 'Note'}`);
      const body = encodeURIComponent(`Rating: ${p.rating}/5\n\n${p.message}`);
      window.location.href = `mailto:${data.feedbackEmail}?subject=${subj}&body=${body}`;
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
})();
