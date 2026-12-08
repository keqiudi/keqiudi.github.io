/*
 * Yuyu API Dark Mode + Interactive Flow-Field Deep-Sea Currents & Colorful Floating Tags
 * - Enforces dark mode cleanly (light mode disabled)
 * - Curl/harmonic 2D flow-field stardust currents with interactive cursor water-stirring
 * - Rising micro-bubbles & click water ripples
 * - 24 real clickable blog tags floating in multicolor bioluminescent glass pills on both sides
 * - 520px underwater cursor glow + per-card 1px spotlight borders
 * - Blur-to-sharp entrance, 6-post blur-slide vertical carousel, odometer stats, sliding category pill
 */
(() => {
  const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let recTimer = null;
  let spotlightBound = false;
  let cursorGlowBound = false;
  let deepSeaBound = false;
  let cachedTags = [];

  const pad2 = n => String(n).padStart(2, '0');

  /* 0. Always enforce dark mode */
  function enforceDarkTheme() {
    document.documentElement.setAttribute('data-theme', 'dark');
    try {
      if (window.saveToLocal && typeof window.saveToLocal.set === 'function') {
        window.saveToLocal.set('theme', 'dark', 2);
      }
    } catch (_) {}
  }

  /* Collect real blog tags from embedded JSON (fallback to sidebar DOM) */
  function collectTags() {
    const dataEl = document.querySelector('#yy-tags-data');
    if (dataEl) {
      try {
        const parsed = JSON.parse(dataEl.textContent || '[]');
        if (Array.isArray(parsed) && parsed.length) {
          cachedTags = parsed.filter(t => t && t.name);
          return cachedTags;
        }
      } catch (_) {}
    }
    const links = Array.from(document.querySelectorAll('#aside-content .cyber-rail-taxonomy--tags .cyber-rail-tag-list a'));
    if (links.length) {
      cachedTags = links.map(a => {
        const nameEl = a.querySelector('b');
        const countEl = a.querySelector('small');
        return {
          name: (nameEl ? nameEl.textContent : a.textContent || '').trim(),
          count: countEl ? countEl.textContent.trim() : '',
          href: a.getAttribute('href') || '/tags/',
          title: a.getAttribute('title') || ''
        };
      }).filter(t => t.name);
    }
    return cachedTags;
  }

  /* 1. 520px underwater bioluminescent cursor spotlight */
  function initCursorGlow() {
    if (reducedMotion() || cursorGlowBound) return;
    if (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    cursorGlowBound = true;

    let glow = document.querySelector('.yy-cursor-glow');
    if (!glow) {
      glow = document.createElement('div');
      glow.className = 'yy-cursor-glow';
      glow.setAttribute('aria-hidden', 'true');
      document.body.appendChild(glow);
    }

    let raf = 0;
    let targetX = -999;
    let targetY = -999;

    document.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX - 260;
      targetY = event.clientY - 260;
      glow.classList.add('is-visible');
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        glow.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`;
      });
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      glow.classList.remove('is-visible');
    });
  }

  /* 1b. Interactive Flow-Field Deep-Sea Currents + Multicolor Bioluminescent Floating Tags */
  function initDeepSea() {
    if (reducedMotion() || deepSeaBound) return;
    deepSeaBound = true;

    if (!document.querySelector('.yy-ocean-rays')) {
      const rays = document.createElement('div');
      rays.className = 'yy-ocean-rays';
      rays.setAttribute('aria-hidden', 'true');
      document.body.prepend(rays);
    }

    let canvas = document.querySelector('.yy-deepsea-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'yy-deepsea-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.prepend(canvas);
    }

    const staleWeave = document.querySelector('.yy-profile-weave-canvas');
    if (staleWeave) staleWeave.remove();

    let tagLayer = document.querySelector('.yy-floating-tags');
    if (!tagLayer) {
      tagLayer = document.createElement('nav');
      tagLayer.className = 'yy-floating-tags';
      tagLayer.setAttribute('aria-label', '深海漂浮标签');
      document.body.appendChild(tagLayer);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 1440;
    let height = 900;
    let rafId = 0;
    let lastTime = performance.now();

    // Pointer state with velocity so dragging cursor physically stirs the flow-field water
    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };

    let zones = {
      leftMin: 12,
      leftMax: 150,
      rightMin: 1290,
      rightMax: 1428,
      leftUsable: 138,
      rightUsable: 138
    };

    // Deep-sea flow-field ribbon colors (cool bioluminescent blues & aqua)
    const flowPalette = [
      [56, 189, 248],
      [96, 165, 250],
      [94, 234, 212],
      [129, 140, 248],
      [147, 197, 253]
    ];

    // 8 vibrant yet harmonious bioluminescent colors for the 24 floating tags
    const tagThemes = [
      { hex: '#38bdf8', rgb: '56, 189, 248', text: '#e0f2fe' },   // 冰蓝
      { hex: '#2dd4bf', rgb: '45, 212, 191', text: '#ccfbf1' },   // 青碧
      { hex: '#a78bfa', rgb: '167, 139, 250', text: '#ede9fe' },  // 紫罗兰
      { hex: '#fb7185', rgb: '251, 113, 133', text: '#ffe4e6' },  // 珊瑚粉
      { hex: '#fbbf24', rgb: '251, 191, 36', text: '#fef3c7' },   // 琥珀金
      { hex: '#34d399', rgb: '52, 211, 153', text: '#d1fae5' },   // 翡翠绿
      { hex: '#60a5fa', rgb: '96, 165, 250', text: '#dbeafe' },   // 皇室蓝
      { hex: '#e879f9', rgb: '232, 121, 249', text: '#fae8ff' }   // 樱紫
    ];

    const flowParticles = [];
    const bubbles = [];
    const ripples = [];
    const floatingTags = [];

    function updateZones() {
      const container = document.querySelector('#home_top, #content-inner, main.layout');
      if (container) {
        const rect = container.getBoundingClientRect();
        const leftGap = Math.max(0, rect.left);
        const rightGap = Math.max(0, width - rect.right);
        zones.leftMin = 12;
        zones.leftMax = Math.max(12, leftGap - 10);
        zones.rightMin = Math.min(width - 12, rect.right + 10);
        zones.rightMax = width - 12;
        zones.leftUsable = Math.max(0, zones.leftMax - zones.leftMin);
        zones.rightUsable = Math.max(0, zones.rightMax - zones.rightMin);
      } else {
        zones.leftMin = 12;
        zones.leftMax = Math.max(120, width * 0.14);
        zones.rightMin = Math.min(width - 120, width * 0.86);
        zones.rightMax = width - 12;
        zones.leftUsable = zones.leftMax - zones.leftMin;
        zones.rightUsable = zones.rightMax - zones.rightMin;
      }

      const hasRoom = width >= 960 && Math.max(zones.leftUsable, zones.rightUsable) >= 84;
      tagLayer.classList.toggle('is-hidden', !hasRoom);
    }

    function pickFlowSpawnX(sidePreference) {
      const leftSpan = Math.max(150, zones.leftMax + 55);
      const rightStart = Math.min(width - 150, zones.rightMin - 55);
      if (sidePreference === 'left') return Math.random() * leftSpan;
      if (sidePreference === 'right') return rightStart + Math.random() * Math.max(40, width - rightStart);
      return Math.random() * width;
    }

    function resize() {
      width = window.innerWidth || 1440;
      height = window.innerHeight || 900;
      // Background soft flow currents render at 1x CSS pixels (2.25x less fill rate)
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      updateZones();
      for (const ft of floatingTags) {
        ft.w = ft.el.offsetWidth || 88;
      }
    }

    /* --- 2D Smooth Harmonic Curl Flow Field --- */
    function sampleFlowAngle(x, y, t) {
      const nx = x * 0.0024;
      const ny = y * 0.0024;
      const n1 = Math.sin(nx * 1.4 + t * 0.28) * Math.cos(ny * 1.2 - t * 0.22);
      const n2 = Math.sin((nx * 2.3 - ny * 1.8) + t * 0.36) * 0.55;
      const n3 = Math.cos((nx * 0.9 + ny * 2.1) - t * 0.19) * 0.4;
      // Gentle prevailing upward-sweeping underwater current with organic eddies
      return -Math.PI * 0.5 + (n1 + n2 + n3) * 1.05;
    }

    function createFlowParticle(index, randomLife) {
      const roll = index % 10;
      const pref = roll < 4 ? 'left' : roll < 8 ? 'right' : 'any';
      const x = pickFlowSpawnX(pref);
      const y = randomLife ? Math.random() * height : (Math.random() < 0.72 ? height + 10 + Math.random() * 40 : Math.random() * height);
      const color = flowPalette[Math.floor(Math.random() * flowPalette.length)];
      const maxLife = 4.2 + Math.random() * 5.2;
      return {
        pref,
        x,
        y,
        vx: 0,
        vy: -30,
        speed: 34 + Math.random() * 42,
        life: randomLife ? Math.random() * maxLife : 0,
        maxLife,
        width: 0.85 + Math.random() * 1.15,
        alpha: 0.3 + Math.random() * 0.42,
        brightHead: Math.random() < 0.45,
        maxTrail: 8 + Math.floor(Math.random() * 4),
        trail: [{ x, y }],
        color
      };
    }

    function resetFlowParticle(p) {
      const x = pickFlowSpawnX(p.pref);
      const y = Math.random() < 0.65 ? height + 12 + Math.random() * 30 : Math.random() * height;
      p.x = x;
      p.y = y;
      p.vx = 0;
      p.vy = -p.speed;
      p.life = 0;
      p.maxLife = 4.2 + Math.random() * 5.2;
      p.trail = [{ x, y }];
    }

    function updateAndDrawFlow(dt, time) {
      for (const p of flowParticles) {
        p.life += dt;
        const angle = sampleFlowAngle(p.x, p.y, time);
        const targetVx = Math.cos(angle) * p.speed;
        const targetVy = Math.sin(angle) * p.speed;

        // Smooth velocity steering along the underwater flow field
        p.vx += (targetVx - p.vx) * Math.min(1, dt * 3.4);
        p.vy += (targetVy - p.vy) * Math.min(1, dt * 3.4);

        // Interactive cursor stirring: dragging mouse swirls & pushes nearby currents
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          const radius = 165;
          if (distSq < radius * radius && distSq > 4) {
            const dist = Math.sqrt(distSq);
            const strength = (1 - dist / radius);
            const falloff = strength * strength;
            // Wake drag along pointer motion + subtle tangential swirl
            p.vx += (pointer.vx * 0.42 + (-dy / dist) * 58) * falloff * dt * 5.5;
            p.vy += (pointer.vy * 0.42 + (dx / dist) * 58) * falloff * dt * 5.5;
          }
        }

        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Respawn smoothly at end of lifetime or when leaving viewport
        if (p.life >= p.maxLife || p.x < -40 || p.x > width + 40 || p.y < -50 || p.y > height + 70) {
          resetFlowParticle(p);
          continue;
        }

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > p.maxTrail) p.trail.shift();
        if (p.trail.length < 2) continue;

        // Smooth fade-in and fade-out over particle life
        const lifeNorm = p.life / p.maxLife;
        const env = Math.sin(lifeNorm * Math.PI);
        const baseAlpha = p.alpha * env;
        if (baseAlpha <= 0.01) continue;

        const [r, g, b] = p.color;
        const len = p.trail.length;

        // Draw silky ribbon in 2 batched polyline paths instead of per-segment strokes (12x faster)
        const mid = Math.max(1, Math.floor(len * 0.55));
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(baseAlpha * 0.28).toFixed(2)})`;
        ctx.lineWidth = p.width * 0.62;
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let i = 1; i <= mid; i++) ctx.lineTo(p.trail[i].x, p.trail[i].y);
        ctx.stroke();

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(baseAlpha * 0.82).toFixed(2)})`;
        ctx.lineWidth = p.width * 1.1;
        ctx.beginPath();
        ctx.moveTo(p.trail[mid - 1].x, p.trail[mid - 1].y);
        for (let i = mid; i < len; i++) ctx.lineTo(p.trail[i].x, p.trail[i].y);
        ctx.stroke();

        // Tiny glowing stardust head spark
        if (p.brightHead) {
          const headAlpha = Math.min(0.92, baseAlpha * 1.45);
          ctx.fillStyle = `rgba(224, 242, 254, ${headAlpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.width * 0.95, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    /* --- Subtle Rising Micro-Bubbles --- */
    function createBubble(randomY) {
      const side = Math.random() < 0.5 ? 'left' : 'right';
      return {
        x: pickFlowSpawnX(side),
        y: randomY ? Math.random() * height : height + 10 + Math.random() * 30,
        r: 1.3 + Math.random() * 2.1,
        vy: -(12 + Math.random() * 16),
        swayAmp: 5 + Math.random() * 12,
        swaySpeed: 0.5 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + Math.random() * 0.2
      };
    }

    /* --- Multicolor Bioluminescent Floating Tags --- */
    function buildFloatingTags() {
      const tags = collectTags();
      if (!tags.length || floatingTags.length) return;

      const leftList = [];
      const rightList = [];
      tags.forEach((tag, idx) => {
        if (idx % 2 === 0) leftList.push(tag);
        else rightList.push(tag);
      });

      const mountSide = (list, side) => {
        const total = Math.max(1, list.length);
        const span = Math.max(height + 240, total * 92);

        list.forEach((tag, idx) => {
          const a = document.createElement('a');
          a.className = 'yy-float-tag';
          a.href = tag.href;
          if (tag.title) a.title = tag.title;

          const theme = tagThemes[(idx * 3 + (side === 'right' ? 2 : 0)) % tagThemes.length];
          const depthRoll = idx % 3;
          const scale = depthRoll === 0 ? 1.0 : depthRoll === 1 ? 0.93 : 0.87;
          const opacity = depthRoll === 0 ? 0.92 : depthRoll === 1 ? 0.78 : 0.64;
          const speed = depthRoll === 0 ? 17 : depthRoll === 1 ? 13 : 10;

          a.style.setProperty('--tag-dot', theme.hex);
          a.style.setProperty('--tag-rgb', theme.rgb);
          a.style.setProperty('--tag-text', theme.text);
          a.style.setProperty('--tag-opacity', String(opacity));

          const label = document.createElement('span');
          label.textContent = tag.name;
          a.appendChild(label);

          if (tag.count) {
            const count = document.createElement('span');
            count.className = 'yy-float-tag-count';
            count.textContent = tag.count;
            a.appendChild(count);
          }

          tagLayer.appendChild(a);

          const entry = {
            el: a,
            side,
            laneFrac: (idx % 3 === 0 ? 0.2 : idx % 3 === 1 ? 0.55 : 0.82),
            y: (idx / total) * span - 40,
            span,
            vy: -(speed + (idx % 4) * 1.4),
            swayAmp: 10 + (idx % 3) * 6,
            swaySpeed: 0.42 + (idx % 4) * 0.14,
            phase: idx * 1.15 + (side === 'right' ? 2.1 : 0),
            scale,
            hovered: false,
            w: a.offsetWidth || 88
          };

          a.addEventListener('mouseenter', () => { entry.hovered = true; });
          a.addEventListener('mouseleave', () => { entry.hovered = false; });
          a.addEventListener('focus', () => { entry.hovered = true; });
          a.addEventListener('blur', () => { entry.hovered = false; });

          floatingTags.push(entry);
        });
      };

      mountSide(leftList, 'left');
      mountSide(rightList, 'right');
    }

    function updateFloatingTags(dt, time) {
      if (tagLayer.classList.contains('is-hidden')) return;

      for (const ft of floatingTags) {
        if (!ft.hovered) {
          ft.y += ft.vy * dt;
          if (ft.y < -52) ft.y += ft.span;
        }

        // Skip DOM transform writes while a tag is offscreen below viewport
        if (ft.y > height + 36) continue;

        const isLeft = ft.side === 'left';
        const minX = isLeft ? zones.leftMin : zones.rightMin;
        const maxX = Math.max(minX, (isLeft ? zones.leftMax : zones.rightMax) - ft.w);
        const avail = Math.max(0, maxX - minX);
        const baseX = minX + avail * ft.laneFrac;
        const sway = Math.sin(time * ft.swaySpeed + ft.phase) * Math.min(ft.swayAmp, avail * 0.45 + 6);
        const x = Math.max(minX, Math.min(maxX, baseX + sway));
        const sc = ft.hovered ? ft.scale * 1.09 : ft.scale;

        ft.el.style.transform = `translate3d(${x.toFixed(1)}px, ${ft.y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
      }
    }

    function spawnRipple(x, y, maxR, alpha) {
      if (ripples.length > 10) ripples.shift();
      ripples.push({ x, y, r: 4, maxR, alpha });
    }

    resize();
    buildFloatingTags();

    const flowCount = width < 768 ? 38 : 78;
    for (let i = 0; i < flowCount; i++) flowParticles.push(createFlowParticle(i, true));
    const bubbleCount = width < 768 ? 10 : 18;
    for (let i = 0; i < bubbleCount; i++) bubbles.push(createBubble(true));

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('pjax:complete', () => {
      updateZones();
      if (!floatingTags.length) buildFloatingTags();
    });

    document.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      if (pointer.active) {
        pointer.vx = Math.max(-420, Math.min(420, (event.clientX - pointer.x) * 14));
        pointer.vy = Math.max(-420, Math.min(420, (event.clientY - pointer.y) * 14));
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    });

    document.addEventListener('pointerdown', event => {
      spawnRipple(event.clientX, event.clientY, 104, 0.26);
    }, { passive: true });

    function tick(now) {
      rafId = 0;
      if (document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const time = now * 0.001;

      // Gently decay pointer velocity when stationary
      pointer.vx *= Math.pow(0.08, dt);
      pointer.vy *= Math.pow(0.08, dt);

      ctx.clearRect(0, 0, width, height);

      // 1. Silky 2D Flow-Field Stardust Currents
      updateAndDrawFlow(dt, time);

      // 2. Subtle Rising Micro-Bubbles
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        b.y += b.vy * dt;
        const drawX = b.x + Math.sin(time * b.swaySpeed + b.phase) * b.swayAmp;
        if (b.y < -16) {
          bubbles[i] = createBubble(false);
          continue;
        }
        ctx.strokeStyle = `rgba(125, 211, 252, ${b.alpha.toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(drawX, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(224, 242, 254, ${(b.alpha * 0.7).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(drawX - b.r * 0.28, b.y - b.r * 0.28, b.r * 0.26, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Click Water Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 54 * dt;
        const progress = rp.r / rp.maxR;
        if (progress >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        const a = rp.alpha * (1 - progress) * (1 - progress);
        ctx.strokeStyle = `rgba(125, 211, 252, ${a.toFixed(3)})`;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 4. Multicolor Bioluminescent Floating Tags
      updateFloatingTags(dt, time);

      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (!rafId && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        startLoop();
      }
    });

    startLoop();
  }

  /* 2. Staggered blur-to-sharp entrance */
  function initEntrance() {
    if (reducedMotion()) return;
    const targets = [
      document.querySelector('#home_top .cyber-profile-card'),
      document.querySelector('#home_top #random-banner'),
      document.querySelector('#home_top .cyber-recommendation-panel'),
      ...document.querySelectorAll('#home_top .cyber-quick-links > a'),
      document.querySelector('#category-bar'),
      document.querySelector('.yy-console-card'),
      document.querySelector('.yy-sonar-card')
    ].filter(Boolean);

    targets.forEach((el, index) => {
      if (el.dataset.yyRisen === '1') return;
      el.dataset.yyRisen = '1';
      el.style.setProperty('--yy-i', String(index));
      el.classList.add('yy-rise');
    });
  }

  /* 2b. Deep-Sea Sidebar Console uptime & Sonar bar chart interactive readout */
  function initDeepSeaWidgets() {
    const daysEl = document.querySelector('[data-yy-days]');
    if (daysEl) {
      const startIso = daysEl.getAttribute('data-start') || '2022-12-01T00:00:00+08:00';
      const days = Math.max(1, Math.floor((Date.now() - Date.parse(startIso)) / 86400000));
      daysEl.textContent = `${days} 天`;
    }

    document.querySelectorAll('[data-sonar-widget]').forEach(widget => {
      if (widget.dataset.yySonarBound === '1') return;
      widget.dataset.yySonarBound = '1';
      const readout = widget.querySelector('[data-sonar-readout]');
      if (!readout) return;
      const defaultText = readout.getAttribute('data-default') || readout.textContent;
      const bars = widget.querySelectorAll('[data-sonar-bar]');
      bars.forEach(bar => {
        const label = bar.getAttribute('data-label') || '';
        bar.addEventListener('mouseenter', () => {
          if (label) readout.textContent = label;
        });
        bar.addEventListener('focus', () => {
          if (label) readout.textContent = label;
        });
      });
      widget.addEventListener('mouseleave', () => {
        readout.textContent = defaultText;
      });
      widget.addEventListener('focusout', event => {
        if (!widget.contains(event.relatedTarget)) readout.textContent = defaultText;
      });
    });
  }

  /* 3. Curated terminal blur-slide vertical carousel */
  function initRecCarousel() {
    if (recTimer) {
      window.clearInterval(recTimer);
      recTimer = null;
    }
    const panel = document.querySelector('[data-rec-carousel]');
    if (!panel || panel.dataset.yyRecBound === '1') return;

    const slides = Array.from(panel.querySelectorAll('[data-rec-slide]'));
    const dots = Array.from(panel.querySelectorAll('[data-rec-dot]'));
    const counter = panel.querySelector('[data-rec-counter]');
    if (slides.length <= 1) return;

    panel.dataset.yyRecBound = '1';
    const DURATION = 3200;
    let active = 0;
    let paused = false;

    const setFocusability = (slide, isActive) => {
      slide.querySelectorAll('a, button').forEach(el => {
        if (isActive) el.removeAttribute('tabindex');
        else el.setAttribute('tabindex', '-1');
      });
    };

    const goTo = nextIdx => {
      const targetIdx = (nextIdx + slides.length) % slides.length;
      if (targetIdx === active) return;
      const prevSlide = slides[active];
      const nextSlide = slides[targetIdx];
      active = targetIdx;

      slides.forEach(s => s.classList.remove('is-leaving'));
      if (prevSlide) {
        prevSlide.classList.remove('is-active');
        prevSlide.classList.add('is-leaving');
        prevSlide.setAttribute('aria-hidden', 'true');
        setFocusability(prevSlide, false);
      }

      if (nextSlide) {
        nextSlide.style.transition = 'none';
        nextSlide.classList.remove('is-leaving', 'is-active');
        void nextSlide.offsetHeight;
        nextSlide.style.transition = '';
        nextSlide.classList.add('is-active');
        nextSlide.setAttribute('aria-hidden', 'false');
        setFocusability(nextSlide, true);
      }

      dots.forEach((dot, idx) => {
        const isCurrent = idx === active;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-selected', String(isCurrent));
        if (isCurrent) {
          const fill = dot.querySelector('.cyber-rec-seg-fill');
          if (fill) {
            fill.style.animation = 'none';
            void fill.offsetWidth;
            fill.style.animation = '';
          }
        }
      });

      if (counter) counter.textContent = ` ${pad2(active + 1)}/${pad2(slides.length)}`;
    };

    const stop = () => {
      if (recTimer) {
        window.clearInterval(recTimer);
        recTimer = null;
      }
    };

    const start = () => {
      stop();
      if (reducedMotion() || paused) return;
      recTimer = window.setInterval(() => {
        if (!panel.isConnected) {
          stop();
          return;
        }
        if (document.hidden) return;
        goTo(active + 1);
      }, DURATION);
    };

    const setPaused = val => {
      paused = val;
      panel.classList.toggle('is-paused', paused);
      if (paused) stop();
      else start();
    };

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        goTo(idx);
        start();
      });
    });

    panel.addEventListener('mouseenter', () => setPaused(true));
    panel.addEventListener('mouseleave', () => setPaused(false));
    panel.addEventListener('focusin', () => setPaused(true));
    panel.addEventListener('focusout', e => {
      if (!panel.contains(e.relatedTarget)) setPaused(false);
    });

    start();
  }

  /* 4. Cursor-tracking spotlight border */
  function initSpotlight() {
    const selector = [
      '#recent-posts > .recent-post-item',
      '#home_top .cyber-quick-links > a',
      '#home_top #random-banner',
      '.yy-console-card',
      '.yy-sonar-card'
    ].join(', ');

    document.querySelectorAll(selector).forEach(el => el.classList.add('yy-spotlight'));

    if (spotlightBound) return;
    spotlightBound = true;

    let raf = 0;
    document.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || reducedMotion()) return;
      const card = event.target && event.target.closest ? event.target.closest('.yy-spotlight') : null;
      if (!card) return;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = 0;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        card.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(1)}px`);
        card.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(1)}px`);
      });
    }, { passive: true });
  }

  /* 5. Odometer rolling digits on profile stats */
  function initOdometer() {
    if (reducedMotion()) return;
    document.querySelectorAll('.cyber-profile-card .cyber-profile-stat-value').forEach((el, statIdx) => {
      if (el.dataset.yyOdo === '1') return;
      const raw = (el.textContent || '').trim();
      if (!/^\d+$/.test(raw)) return;
      el.dataset.yyOdo = '1';
      el.setAttribute('aria-label', raw);

      const wrapper = document.createElement('span');
      wrapper.className = 'yy-odo';
      wrapper.setAttribute('aria-hidden', 'true');

      const strips = [];
      for (const ch of raw) {
        const digit = Number(ch);
        const col = document.createElement('span');
        col.className = 'yy-odo-col';
        const strip = document.createElement('span');
        strip.className = 'yy-odo-strip';
        for (let d = 0; d <= 9; d++) {
          const item = document.createElement('span');
          item.className = 'yy-odo-digit';
          item.textContent = String(d);
          strip.appendChild(item);
        }
        col.appendChild(strip);
        wrapper.appendChild(col);
        strips.push({ strip, digit });
      }

      el.textContent = '';
      el.appendChild(wrapper);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          strips.forEach(({ strip, digit }, i) => {
            strip.style.transitionDelay = `${statIdx * 70 + i * 55}ms`;
            strip.style.transform = `translateY(${-digit * 1.25}em)`;
          });
        });
      });
    });
  }

  /* 6. Sliding royal-blue pill thumb in #category-bar */
  function initCategoryThumb() {
    const bar = document.querySelector('#category-bar');
    const list = bar ? bar.querySelector('#category-bar-items') : null;
    if (!bar || !list || bar.dataset.yyThumbBound === '1') return;

    const items = Array.from(list.querySelectorAll('.catalog-list-item'));
    if (!items.length) return;

    bar.dataset.yyThumbBound = '1';
    bar.classList.add('has-yy-thumb');

    let thumb = list.querySelector('.yy-cat-thumb');
    if (!thumb) {
      thumb = document.createElement('span');
      thumb.className = 'yy-cat-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      list.prepend(thumb);
    }

    const getSelected = () => list.querySelector('.catalog-list-item.select, .catalog-list-item.selected') || items[0];

    const moveTo = item => {
      if (!item) return;
      const link = item.querySelector('a') || item;
      const listRect = list.getBoundingClientRect();
      const targetRect = link.getBoundingClientRect();
      if (!targetRect.width || !targetRect.height) return;

      const x = targetRect.left - listRect.left + list.scrollLeft;
      const y = targetRect.top - listRect.top + list.scrollTop;

      thumb.style.width = `${targetRect.width.toFixed(1)}px`;
      thumb.style.height = `${targetRect.height.toFixed(1)}px`;
      thumb.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      thumb.style.opacity = '1';

      items.forEach(it => it.classList.toggle('yy-thumb-active', it === item));
    };

    items.forEach(item => {
      item.addEventListener('mouseenter', () => moveTo(item));
      item.addEventListener('focusin', () => moveTo(item));
    });

    list.addEventListener('mouseleave', () => moveTo(getSelected()));
    window.addEventListener('resize', () => moveTo(getSelected()), { passive: true });
    requestAnimationFrame(() => moveTo(getSelected()));
  }

  /* 7. Safe lazy-image recovery after PJAX navigation */
  function hydrateLazyImages() {
    if (window.lazyLoadInstance && typeof window.lazyLoadInstance.update === 'function') {
      try {
        window.lazyLoadInstance.update();
      } catch (_) {}
    }
    document.querySelectorAll('img[data-lazy-src]').forEach(img => {
      const lazySrc = img.getAttribute('data-lazy-src');
      if (!lazySrc) return;
      const current = img.getAttribute('src') || '';
      if (!current || current.startsWith('data:image/gif')) {
        img.setAttribute('src', lazySrc);
      }
    });
  }

  function boot() {
    enforceDarkTheme();
    initDeepSea();
    initDeepSeaWidgets();
    initCursorGlow();
    initEntrance();
    initRecCarousel();
    initSpotlight();
    initOdometer();
    initCategoryThumb();
    hydrateLazyImages();
  }

  enforceDarkTheme();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  document.addEventListener('pjax:send', () => {
    if (recTimer) {
      window.clearInterval(recTimer);
      recTimer = null;
    }
  });
  document.addEventListener('pjax:complete', boot);
})();
