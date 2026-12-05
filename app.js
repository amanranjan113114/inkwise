(function () {
  const data = window.INKWISE_DATA || {
    appName: 'InkWise',
    microsoftStoreUrl: 'https://apps.microsoft.com/detail/9PG41QXWQKGT',
    githubRepoUrl: 'https://github.com/amanranjan113114/inkwise',
    formspreeEndpoint: '',
    feedbackEmail: 'team.inkwise@gmail.com',
  };

  // Light theme default + toggle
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

  // Scroll-reactive floating glass header (matches Notewise video transition)
  const siteHeader = document.getElementById('siteHeader');
  const syncHeaderScroll = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  syncHeaderScroll();
  window.addEventListener('scroll', syncHeaderScroll, { passive: true });

  document.querySelectorAll('.js-store-link').forEach((el) => {
    el.setAttribute('href', data.microsoftStoreUrl);
  });
  const androidVer = data.androidVersion || '1.0.0';
  const androidSize = data.androidApkSize || '1.6 MB';
  const androidFilename = data.androidApkUrl ? data.androidApkUrl.split('/').pop() : `InkWise-Tablet-v${androidVer}.apk`;

  document.querySelectorAll('.js-android-link').forEach((el) => {
    if (data.androidApkUrl) {
      el.setAttribute('href', data.androidApkUrl);
      el.setAttribute('download', androidFilename);
    }
  });
  document.querySelectorAll('.js-android-meta').forEach((el) => {
    el.textContent = `v${androidVer} Signed APK • ${androidSize} • Android 8.0+ Tablets`;
  });
  document.querySelectorAll('.js-android-cta').forEach((el) => {
    el.textContent = `Android Tablet APK (${androidSize})`;
  });
  document.querySelectorAll('.js-android-short').forEach((el) => {
    el.textContent = `v${androidVer} • ${androidSize} Direct APK`;
  });
  document.querySelectorAll('.js-android-size').forEach((el) => {
    el.textContent = androidSize;
  });

  // Header Download Free dropdown (Windows Store + Android Tablet APK)
  const downloadWrap = document.getElementById('headerDownloadWrap');
  const downloadBtn = document.getElementById('headerDownloadBtn');
  const downloadMenu = document.getElementById('headerDownloadMenu');
  if (downloadWrap && downloadBtn && downloadMenu) {
    const setMenuOpen = (open) => {
      downloadMenu.hidden = !open;
      downloadBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    downloadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setMenuOpen(downloadMenu.hidden);
    });
    downloadMenu.querySelectorAll('a').forEach((item) => {
      item.addEventListener('click', () => setMenuOpen(false));
    });
    document.addEventListener('click', (e) => {
      if (!downloadMenu.hidden && !downloadWrap.contains(e.target)) {
        setMenuOpen(false);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !downloadMenu.hidden) {
        setMenuOpen(false);
      }
    });
  }
  const yearEl = document.getElementById('year');
  const ghFooter = document.getElementById('footerGithubLink');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  if (ghFooter && data.githubRepoUrl) ghFooter.setAttribute('href', data.githubRepoUrl);

  // =========================================================================
  // 1. TOP ANIMATED SHOWREEL (ONE FEATURE AT A TIME, AUTO-ADVANCES LIKE VIDEO)
  // =========================================================================
  const reelKeys = ['scribble', 'laser', 'pressure', 'papers', 'shapes'];
  const reelMeta = {
    scribble: {
      title: 'InkWise Studio - Scribble to Erase',
      html: `
        <div class="reel-scene">
          <svg viewBox="0 0 640 280" fill="none" class="demo-svg-anim">
            <rect x="0" y="0" width="640" height="280" rx="12" fill="#ffffff"/>
            <g stroke="#e2e8f0" stroke-width="1">
              <line x1="24" y1="68" x2="616" y2="68"/><line x1="24" y1="116" x2="616" y2="116"/>
              <line x1="24" y1="164" x2="616" y2="164"/><line x1="24" y1="212" x2="616" y2="212"/>
            </g>
            <text x="48" y="60" fill="#64748b" font-size="14" font-weight="600" font-family="Aspekta, Inter, sans-serif">Physics Formulas - Wave Velocity</text>
            <text x="48" y="108" fill="#0f172a" font-size="22" font-weight="700" font-family="Fraunces, Georgia, serif">v = f × λ</text>
            <g class="anim-ink-target">
              <path d="M52 152 C110 120, 162 178, 224 138 C264 118, 304 176, 358 144" stroke="#1d6fe8" stroke-width="6" stroke-linecap="round"/>
              <text x="382" y="156" fill="#0f172a" font-size="22" font-weight="700" font-family="Aspekta, Inter, sans-serif">wrong draft</text>
            </g>
            <path pathLength="100" class="anim-scribble-path" d="M44 156 C62 104, 88 104, 82 158 C76 194, 108 192, 128 134 C146 94, 172 96, 166 156 C160 194, 196 192, 218 134 C236 94, 260 96, 254 156 C248 194, 288 190, 310 134 C328 94, 354 98, 348 156 C342 192, 384 188, 404 134 C422 96, 448 100, 444 156 C440 190, 484 182, 514 128" stroke="#ef4444" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      `,
    },
    laser: {
      title: 'InkWise Studio - Click-Activated Laser Pointer',
      html: `
        <div class="reel-scene">
          <svg viewBox="0 0 640 280" fill="none" class="demo-svg-anim">
            <rect x="0" y="0" width="640" height="280" rx="12" fill="#ffffff"/>
            <rect x="44" y="42" width="200" height="190" rx="14" stroke="#cbd5e1" stroke-width="2" fill="#f8fafc"/>
            <rect x="396" y="42" width="200" height="190" rx="14" stroke="#cbd5e1" stroke-width="2" fill="#f8fafc"/>
            <path d="M244 137 H396" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6 4"/>
            <text x="144" y="96" text-anchor="middle" fill="#0f172a" font-size="16" font-weight="700" font-family="Aspekta, Inter, sans-serif">Key Diagram</text>
            <text x="496" y="96" text-anchor="middle" fill="#0f172a" font-size="16" font-weight="700" font-family="Aspekta, Inter, sans-serif">Summary Note</text>
            <rect x="74" y="124" width="140" height="14" rx="7" fill="#e2e8f0"/>
            <rect x="426" y="124" width="140" height="14" rx="7" fill="#e2e8f0"/>
            <path pathLength="100" class="anim-laser-trail" d="M92 165 C170 72, 270 205, 360 112 C425 56, 488 182, 540 95" stroke="#ef4444" stroke-width="5.5" stroke-linecap="round"/>
            <g class="anim-laser-dot-wide">
              <circle cx="0" cy="0" r="17" fill="rgba(239,68,68,0.24)"/>
              <circle cx="0" cy="0" r="6.5" fill="#ef4444"/>
            </g>
            <rect x="190" y="238" width="260" height="28" rx="14" fill="rgba(239,68,68,0.1)"/>
            <text x="320" y="256" text-anchor="middle" fill="#ef4444" font-size="12" font-weight="700" font-family="Aspekta, Inter, sans-serif">Visible only while clicked • Fades cleanly</text>
          </svg>
        </div>
      `,
    },
    pressure: {
      title: 'InkWise Studio - Stylus Pressure Sensitivity',
      html: `
        <div class="reel-scene">
          <svg viewBox="0 0 640 280" fill="none" class="demo-svg-anim">
            <rect x="0" y="0" width="640" height="280" rx="12" fill="#ffffff"/>
            <text x="44" y="54" fill="#64748b" font-size="14" font-weight="700" font-family="Aspekta, Inter, sans-serif">Fountain &amp; Brush Pressure Modulation</text>
            <g class="anim-pressure-ribbon">
              <path d="M54 176 C125 90, 185 88, 240 132 C315 190, 385 182, 462 114 C506 76, 548 78, 582 112 C548 81, 507 82, 464 122 C387 198, 312 208, 234 142 C182 96, 125 93, 55 178 Z" fill="url(#pressureGrad)"/>
            </g>
            <defs>
              <linearGradient id="pressureGrad" x1="54" y1="130" x2="582" y2="130" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#1d6fe8"/>
                <stop offset="55%" stop-color="#4f46e5"/>
                <stop offset="100%" stop-color="#0ea5e9"/>
              </linearGradient>
            </defs>
            <rect class="anim-pressure-pill" x="394" y="34" width="196" height="32" rx="16" fill="rgba(29,111,232,0.1)"/>
            <text class="anim-pressure-pill" x="492" y="55" text-anchor="middle" fill="#1d6fe8" font-size="13" font-weight="700" font-family="Aspekta, Inter, sans-serif">Light (0.3×) → Heavy (1.8×)</text>
          </svg>
        </div>
      `,
    },
    papers: {
      title: 'InkWise Studio - Multiple Paper Styles',
      html: `
        <div class="reel-scene" style="padding:20px;">
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px;height:240px;">
            <div class="paper-swatch paper-blank ps-1" style="height:100%;font-size:12px;padding:14px;">
              <div style="font-size:11px;color:#64748b;margin-top:24px;">Freeform</div>
              <span>Blank</span>
            </div>
            <div class="paper-swatch paper-lined ps-2" style="height:100%;font-size:12px;padding:14px;">
              <div style="font-size:11px;color:#64748b;margin-top:24px;">Ruled Notes</div>
              <span>Lined</span>
            </div>
            <div class="paper-swatch paper-grid ps-3" style="height:100%;font-size:12px;padding:14px;">
              <div style="font-size:11px;color:#64748b;margin-top:24px;">Graphs &amp; Math</div>
              <span>Grid</span>
            </div>
            <div class="paper-swatch paper-dotted ps-4" style="height:100%;font-size:12px;padding:14px;">
              <div style="font-size:11px;color:#92400e;margin-top:24px;">Cream Paper</div>
              <span>Dotted</span>
            </div>
            <div class="paper-swatch paper-dark ps-5" style="height:100%;font-size:12px;padding:14px;">
              <div style="font-size:11px;color:#94a3b8;margin-top:24px;">Dark Mode</div>
              <span>Dark</span>
            </div>
          </div>
        </div>
      `,
    },
    shapes: {
      title: 'InkWise Studio - Hold to Draw Shapes',
      html: `
        <div class="reel-scene">
          <svg viewBox="0 0 640 280" fill="none" class="demo-svg-anim">
            <rect x="0" y="0" width="640" height="280" rx="12" fill="#ffffff"/>
            <path pathLength="100" class="anim-rough-shape" d="M248 138 C246 72, 312 62, 368 84 C416 106, 404 196, 332 204 C264 210, 242 172, 248 138" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
            <circle class="anim-hold-pulse" cx="248" cy="138" r="14" fill="rgba(29,111,232,0.28)" stroke="#1d6fe8" stroke-width="3"/>
            <g class="anim-snapped-shapes">
              <circle cx="320" cy="134" r="72" stroke="#1d6fe8" stroke-width="5" fill="rgba(29,111,232,0.1)"/>
              <text x="320" y="139" text-anchor="middle" fill="#1d6fe8" font-size="14" font-weight="700" font-family="Aspekta, Inter, sans-serif">Snapped Circle ✓</text>
            </g>
            <text x="320" y="254" text-anchor="middle" fill="#64748b" font-size="13" font-weight="600" font-family="Aspekta, Inter, sans-serif">Pause briefly at end of stroke → Auto-snaps to crisp geometry</text>
          </svg>
        </div>
      `,
    },
  };

  const reelScreen = document.getElementById('showreelScreen');
  const reelCaption = document.getElementById('showreelCaption');
  const reelProgress = document.getElementById('showreelProgress');
  const reelWindow = document.getElementById('showreelWindow');
  let activeReelIdx = 0;
  let reelStart = performance.now();
  let reelPaused = false;
  const REEL_DURATION = 5000;

  const selectReel = (idx) => {
    activeReelIdx = ((idx % reelKeys.length) + reelKeys.length) % reelKeys.length;
    const key = reelKeys[activeReelIdx];
    const item = reelMeta[key];
    if (reelScreen && item) reelScreen.innerHTML = item.html;
    if (reelCaption && item) reelCaption.textContent = item.title;
    document.querySelectorAll('.showreel-tab').forEach((btn) => {
      const match = btn.getAttribute('data-reel') === key;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    reelStart = performance.now();
  };

  selectReel(0);
  document.querySelectorAll('.showreel-tab').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      selectReel(idx);
    });
  });

  if (reelWindow) {
    reelWindow.addEventListener('mouseenter', () => {
      reelPaused = true;
    });
    reelWindow.addEventListener('mouseleave', () => {
      reelPaused = false;
      reelStart = performance.now();
    });
  }

  const tickReel = (now) => {
    if (!reelPaused) {
      const elapsed = now - reelStart;
      if (reelProgress) {
        reelProgress.style.width = `${Math.min(100, (elapsed / REEL_DURATION) * 100)}%`;
      }
      if (elapsed >= REEL_DURATION) {
        selectReel(activeReelIdx + 1);
      }
    }
    requestAnimationFrame(tickReel);
  };
  requestAnimationFrame(tickReel);

  // =========================================================================
  // 2. LOWER INTERACTIVE TEST BOX (Scribble, Laser, Pressure, Paper Styles)
  // =========================================================================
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

  const initScribbleDemo = () => {
    const canvas = document.getElementById('demoCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupHiDpiCanvas(canvas);
    if (!ctx) return;

    const makeSampleStrokes = () => [
      { id: 1, color: '#1d6fe8', points: [{ x: 48, y: 78 }, { x: 96, y: 54 }, { x: 145, y: 84 }, { x: 196, y: 58 }] },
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
        for (let i = 1; i < st.points.length - 1; i++) {
          const midX = (st.points[i].x + st.points[i + 1].x) / 2;
          const midY = (st.points[i].y + st.points[i + 1].y) / 2;
          ctx.quadraticCurveTo(st.points[i].x, st.points[i].y, midX, midY);
        }
        const lastPt = st.points[st.points.length - 1];
        ctx.lineTo(lastPt.x, lastPt.y);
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
      current = { id: Date.now(), color: '#1d6fe8', points: [ptFrom(e)] };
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
        statusMsg = erased > 0 ? `Scribble detected - erased ${erased} stroke(s)!` : 'Scribble over an existing stroke to erase it';
      } else {
        strokes.push(current);
        statusMsg = 'Stroke added - now scribble back-and-forth across it to erase!';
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
      ctx.font = '700 13px "Aspekta", sans-serif';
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
        ctx.strokeStyle = '#1d6fe8';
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
            <span style="font-size:12px;font-weight:700;color:var(--danger);">Click and drag anywhere below - laser beam appears only while clicked and fades cleanly</span>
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

  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal-card');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el, idx) => {
      el.style.transitionDelay = `${idx * 65}ms`;
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Feedback Section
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

  const recentContainer = document.getElementById('recentFeedback');
  const allFeedbackLink = document.getElementById('allFeedbackLink');
  const refreshFeedbackBtn = document.getElementById('refreshFeedbackBtn');

  const getGithubOwnerRepo = () => {
    const raw = (data.githubRepoUrl || '').trim().replace(/\/+$/, '');
    const m = raw.match(/github\.com\/([^/]+)\/([^/]+)/i);
    return m ? { owner: m[1], repo: m[2], url: `https://github.com/${m[1]}/${m[2]}` } : null;
  };

  const repoInfo = getGithubOwnerRepo();
  if (allFeedbackLink && repoInfo) {
    allFeedbackLink.setAttribute('href', `${repoInfo.url}/issues`);
  }

  const extractBodyPreview = (rawBody) => {
    if (!rawBody) return '';
    const cleaned = rawBody
      .split(/\r?\n/)
      .filter((line) => !line.startsWith('**Rating:**') && !line.startsWith('**Category:**'))
      .join(' ')
      .trim();
    return cleaned.length > 140 ? `${cleaned.slice(0, 140)}...` : cleaned;
  };

  const loadPublicFeedback = async () => {
    if (!recentContainer) return;
    if (!repoInfo) {
      recentContainer.innerHTML =
        '<div class="recent-feedback-item" style="color:var(--text-muted);">Set a GitHub repository URL in data.js to display shared community feedback.</div>';
      return;
    }

    recentContainer.innerHTML =
      '<div class="recent-feedback-item" style="color:var(--text-muted);">Loading shared community feedback...</div>';

    try {
      const apiUrl = `https://api.github.com/repos/${repoInfo.owner}/${repoInfo.repo}/issues?state=all&per_page=8&sort=created&direction=desc`;
      const res = await fetch(apiUrl, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) {
        if (res.status === 404) {
          recentContainer.innerHTML =
            '<div class="recent-feedback-item" style="color:var(--text-muted);">Shared feedback feed will appear here as soon as the GitHub repository <code>' +
            escapeHtml(`${repoInfo.owner}/${repoInfo.repo}`) +
            '</code> is public and receives its first feedback.</div>';
          return;
        }
        throw new Error(`HTTP ${res.status}`);
      }

      const rawItems = await res.json();
      const issues = Array.isArray(rawItems) ? rawItems.filter((it) => !it.pull_request) : [];
      if (issues.length === 0) {
        recentContainer.innerHTML =
          '<div class="recent-feedback-item" style="color:var(--text-muted);">No shared feedback yet - be the first to post an idea!</div>';
        return;
      }

      recentContainer.innerHTML = issues
        .map((it) => {
          const ratingMatch = (it.body || '').match(/\*\*Rating:\*\*\s*([★]+)/);
          const stars = ratingMatch ? ratingMatch[1] : '';
          const snippet = extractBodyPreview(it.body || '');
          const isOpen = it.state === 'open';
          const dateStr = it.created_at ? new Date(it.created_at).toLocaleDateString() : '';
          const author = it.user && it.user.login ? `@${it.user.login}` : 'user';
          return `
            <a class="recent-feedback-item" href="${escapeHtml(it.html_url)}" target="_blank" rel="noopener noreferrer">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
                <span class="feed-badge ${isOpen ? 'feed-badge-open' : 'feed-badge-closed'}">${isOpen ? 'Open' : 'Resolved'}</span>
                ${stars ? `<span style="color:#f59e0b;font-size:12px;">${escapeHtml(stars)}</span>` : ''}
              </div>
              <div style="font-weight:700;color:var(--text);">${escapeHtml(it.title || 'Feedback')}</div>
              ${snippet ? `<div style="color:var(--text-secondary);margin-top:3px;font-size:12px;">${escapeHtml(snippet)}</div>` : ''}
              <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:var(--text-muted);">
                <span>${escapeHtml(author)} • ${escapeHtml(dateStr)}</span>
                <span>${Number(it.comments || 0)} repl${Number(it.comments || 0) === 1 ? 'y' : 'ies'}</span>
              </div>
            </a>
          `;
        })
        .join('');
    } catch {
      recentContainer.innerHTML =
        '<div class="recent-feedback-item" style="color:var(--text-muted);">Unable to load shared GitHub feedback right now. Try refreshing or view directly on GitHub.</div>';
    }
  };
  void loadPublicFeedback();

  if (refreshFeedbackBtn) {
    refreshFeedbackBtn.addEventListener('click', () => {
      void loadPublicFeedback();
    });
  }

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

  const openGitHubFeedbackIssue = (p) => {
    const issueTitle = encodeURIComponent(`[${p.type}] ${p.title || 'InkWise Feedback'}`);
    const issueBody = encodeURIComponent(
      `**Rating:** ${'★'.repeat(p.rating)} (${p.rating}/5)\n**Category:** ${p.type}\n\n${p.message}`
    );
    const base = repoInfo ? repoInfo.url : (data.githubRepoUrl || 'https://github.com').replace(/\/$/, '');
    window.open(`${base}/issues/new?title=${issueTitle}&body=${issueBody}`, '_blank', 'noopener,noreferrer');
  };

  if (feedbackForm) {
    feedbackForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = getFormPayload();

      if (data.formspreeEndpoint) {
        try {
          await fetch(data.formspreeEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload),
          });
        } catch {
          // Non-fatal
        }
      }

      openGitHubFeedbackIssue(payload);
      showStatus('Opened GitHub Issue form - submit it there, then click Refresh to see it live for all users!');
      feedbackForm.reset();
      rating = 5;
      syncStars();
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
