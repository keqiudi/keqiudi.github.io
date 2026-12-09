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
  let syncTagDockCardFn = null;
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
    const floatingByIdx = new Map();

    const TAG_MODE_KEY = 'yy_deepsea_tags_mode_v2';
    let savedTagPref = 'floating';
    try {
      if (window.localStorage && localStorage.getItem(TAG_MODE_KEY) === 'docked') {
        savedTagPref = 'docked';
      }
    } catch (_) {}

    let hasRoomForTags = false;
    let tagMode = 'docked'; // 'docked' | 'scattering' | 'floating' | 'recalling'
    let collapseTimer = 0;
    let recallCardEl = null;

    function saveTagPref(mode) {
      savedTagPref = mode;
      try {
        if (window.localStorage) window.localStorage.setItem(TAG_MODE_KEY, mode);
      } catch (_) {}
    }

    function applyCardVisual(card, isFloatingVisual, instant) {
      if (!card) return;
      const effectiveFloating = Boolean(isFloatingVisual && hasRoomForTags);
      card.classList.toggle('no-deepsea-room', !hasRoomForTags);
      if (instant) card.classList.add('is-instant');
      card.classList.toggle('is-floating', effectiveFloating);

      const btn = card.querySelector('[data-yy-tags-toggle]');
      const label = card.querySelector('[data-yy-tags-label]');
      const roamBar = card.querySelector('[data-yy-tags-roam-bar]');
      if (btn) btn.setAttribute('aria-pressed', effectiveFloating ? 'true' : 'false');
      if (label) label.textContent = effectiveFloating ? '召回舱内' : '放归深海';
      if (roamBar) roamBar.setAttribute('aria-hidden', effectiveFloating ? 'false' : 'true');

      if (instant) {
        void card.offsetWidth;
        requestAnimationFrame(() => card.classList.remove('is-instant'));
      }
    }

    function finishRecall() {
      tagMode = 'docked';
      tagLayer.classList.add('is-hidden');
      tagLayer.classList.remove('is-flying');
      for (const ft of floatingTags) {
        ft.flight = null;
        ft.el.style.opacity = '';
      }
      if (recallCardEl && recallCardEl.isConnected) {
        recallCardEl.classList.remove('is-recalling', 'is-scattering', 'is-measuring');
        recallCardEl.querySelectorAll('.yy-dock-tag.is-landed').forEach(el => el.classList.remove('is-landed'));
        applyCardVisual(recallCardEl, false, false);
      }
      recallCardEl = null;
    }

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

      hasRoomForTags = width >= 960 && Math.max(zones.leftUsable, zones.rightUsable) >= 84;
      const card = document.querySelector('[data-yy-tags-card]');

      if (!hasRoomForTags) {
        if (tagMode === 'scattering' || tagMode === 'recalling') {
          if (collapseTimer) {
            window.clearTimeout(collapseTimer);
            collapseTimer = 0;
          }
          finishRecall();
        } else {
          tagMode = 'docked';
          tagLayer.classList.add('is-hidden');
          tagLayer.classList.remove('is-flying');
        }
        if (card) applyCardVisual(card, false, true);
      } else {
        if (tagMode === 'docked' && savedTagPref === 'floating') {
          tagMode = 'floating';
        }
        const showLayer = tagMode !== 'docked';
        tagLayer.classList.toggle('is-hidden', !showLayer);
        if (card) {
          card.classList.remove('no-deepsea-room');
          if (tagMode === 'floating') applyCardVisual(card, true, true);
          else if (tagMode === 'docked') applyCardVisual(card, false, true);
        }
      }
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
    function computeFloatX(ft, time) {
      const isLeft = ft.side === 'left';
      const minX = isLeft ? zones.leftMin : zones.rightMin;
      const maxX = Math.max(minX, (isLeft ? zones.leftMax : zones.rightMax) - ft.w);
      const avail = Math.max(0, maxX - minX);
      const baseX = minX + avail * ft.laneFrac;
      const sway = Math.sin(time * ft.swaySpeed + ft.phase) * Math.min(ft.swayAmp, avail * 0.45 + 6);
      return Math.max(minX, Math.min(maxX, baseX + sway));
    }

    function buildFloatingTags() {
      const tags = collectTags();
      if (!tags.length || floatingTags.length) return;

      const leftList = [];
      const rightList = [];
      tags.forEach((tag, globalIdx) => {
        const item = Object.assign({ idx: typeof tag.idx === 'number' ? tag.idx : globalIdx }, tag);
        if (globalIdx % 2 === 0) leftList.push(item);
        else rightList.push(item);
      });

      const mountSide = (list, side) => {
        const total = Math.max(1, list.length);
        const span = Math.max(height + 240, total * 92);

        list.forEach((tag, idx) => {
          const a = document.createElement('a');
          a.className = 'yy-float-tag';
          a.href = tag.href;
          if (tag.title) a.title = tag.title;

          const fallbackTheme = tagThemes[(idx * 3 + (side === 'right' ? 2 : 0)) % tagThemes.length];
          const dotHex = tag.dot || fallbackTheme.hex;
          const rgbStr = tag.rgb || fallbackTheme.rgb;
          const textHex = tag.text || fallbackTheme.text;

          const depthRoll = idx % 3;
          const scale = depthRoll === 0 ? 1.0 : depthRoll === 1 ? 0.93 : 0.87;
          const opacity = depthRoll === 0 ? 0.92 : depthRoll === 1 ? 0.78 : 0.64;
          const speed = depthRoll === 0 ? 17 : depthRoll === 1 ? 13 : 10;

          a.style.setProperty('--tag-dot', dotHex);
          a.style.setProperty('--tag-rgb', rgbStr);
          a.style.setProperty('--tag-text', textHex);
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

          const startY = (idx / total) * span - 40;
          const entry = {
            idx: tag.idx,
            sideIdx: idx,
            sideTotal: total,
            el: a,
            side,
            laneFrac: (idx % 3 === 0 ? 0.2 : idx % 3 === 1 ? 0.55 : 0.82),
            y: startY,
            curX: 0,
            curY: startY,
            span,
            vy: -(speed + (idx % 4) * 1.4),
            swayAmp: 10 + (idx % 3) * 6,
            swaySpeed: 0.42 + (idx % 4) * 0.14,
            phase: idx * 1.15 + (side === 'right' ? 2.1 : 0),
            scale,
            baseOpacity: opacity,
            hovered: false,
            w: a.offsetWidth || 88,
            flight: null
          };

          a.addEventListener('mouseenter', () => { entry.hovered = true; });
          a.addEventListener('mouseleave', () => { entry.hovered = false; });
          a.addEventListener('focus', () => { entry.hovered = true; });
          a.addEventListener('blur', () => { entry.hovered = false; });

          floatingTags.push(entry);
          floatingByIdx.set(entry.idx, entry);
        });
      };

      mountSide(leftList, 'left');
      mountSide(rightList, 'right');
    }

    function scatterTagsToSea(card, triggerEl) {
      if (!hasRoomForTags) return;
      if (!floatingTags.length) buildFloatingTags();
      if (!floatingTags.length) return;

      if (collapseTimer) {
        window.clearTimeout(collapseTimer);
        collapseTimer = 0;
      }

      if (triggerEl) {
        const br = triggerEl.getBoundingClientRect();
        const cx = br.left + br.width * 0.5;
        const cy = br.top + br.height * 0.5;
        spawnRipple(cx, cy, 132, 0.34);
        spawnRipple(cx, cy, 196, 0.16);
      }

      // Single batched layout read of all docked pills before mutating DOM
      const startMap = new Map();
      const wasRecalling = tagMode === 'recalling';
      const cardRect = card.getBoundingClientRect();
      card.querySelectorAll('.yy-dock-tag[data-tag-idx]').forEach(el => {
        const idx = Number(el.getAttribute('data-tag-idx'));
        const r = el.getBoundingClientRect();
        startMap.set(idx, { x: r.left, y: r.top, landed: el.classList.contains('is-landed') });
      });

      recallCardEl = null;
      card.classList.remove('is-recalling', 'is-measuring');
      card.querySelectorAll('.yy-dock-tag.is-landed').forEach(el => el.classList.remove('is-landed'));
      card.classList.add('is-scattering');

      // Show floating layer in flying state so widths can be measured accurately
      tagLayer.classList.remove('is-hidden');
      tagLayer.classList.add('is-flying');

      const nowSec = performance.now() * 0.001;
      const visibleTop = 94;
      const visibleBottom = Math.max(visibleTop + 260, height - 70);
      const visibleSpan = visibleBottom - visibleTop;

      // Sort by tag idx for a clean top-to-bottom stagger bloom out of the dock card
      const ordered = floatingTags.slice().sort((a, b) => a.idx - b.idx);
      ordered.forEach((ft, orderIdx) => {
        ft.w = ft.el.offsetWidth || ft.w || 88;
        ft.hovered = false;
        ft.span = Math.max(height + 240, ft.sideTotal * 92);

        const slot = startMap.get(ft.idx);
        let startX = slot ? slot.x : (cardRect.left + 20);
        let startY = slot ? slot.y : (cardRect.top + 48);
        let startScale = 0.94;
        let startOpacity = 1;

        if (wasRecalling && (!slot || !slot.landed)) {
          startX = ft.curX;
          startY = ft.curY;
          startScale = ft.scale;
          startOpacity = 0.95;
        }

        // Freshly fan out into left & right corridors (majority inside viewport, remainder queued just below)
        const visibleSlots = Math.min(ft.sideTotal, Math.max(6, Math.floor(visibleSpan / 76)));
        let targetY;
        if (ft.sideIdx < visibleSlots) {
          const frac = (ft.sideIdx + 0.35) / visibleSlots;
          targetY = visibleTop + frac * visibleSpan + ((ft.idx % 3) - 1) * 10;
        } else {
          const extraIdx = ft.sideIdx - visibleSlots;
          targetY = height + 18 + extraIdx * 84;
        }

        const delay = orderIdx * 0.018;
        const duration = 0.76 + (ft.idx % 4) * 0.065;
        const arrivalTime = nowSec + delay + duration;
        const endX = computeFloatX(ft, arrivalTime);
        const endY = targetY;

        const mx = (startX + endX) * 0.5;
        const my = (startY + endY) * 0.5;
        const ctrlX = ft.side === 'right'
          ? mx + 32
          : mx - 28;
        const ctrlY = ft.side === 'right'
          ? my - 58 - (ft.idx % 4) * 22
          : my - 40 - (ft.idx % 3) * 18;

        ft.curX = startX;
        ft.curY = startY;
        ft.y = endY;
        ft.flight = {
          kind: 'scatter',
          startX,
          startY,
          ctrlX,
          ctrlY,
          endX,
          endY,
          delay,
          duration,
          elapsed: 0,
          startScale,
          endScale: ft.scale,
          startOpacity,
          endOpacity: ft.baseOpacity,
          done: false
        };

        ft.el.style.opacity = String(startOpacity);
        ft.el.style.transform = `translate3d(${startX.toFixed(1)}px, ${startY.toFixed(1)}px, 0) scale(${startScale.toFixed(3)})`;
      });

      // Immediately flip button text & persist user choice
      saveTagPref('floating');
      const btn = card.querySelector('[data-yy-tags-toggle]');
      const label = card.querySelector('[data-yy-tags-label]');
      if (btn) btn.setAttribute('aria-pressed', 'true');
      if (label) label.textContent = '召回舱内';

      tagMode = 'scattering';

      // Collapse card smoothly into compact 1-line status bar just as tags lift off
      collapseTimer = window.setTimeout(() => {
        collapseTimer = 0;
        if (!card.isConnected || (tagMode !== 'scattering' && tagMode !== 'floating')) return;
        card.classList.remove('is-scattering');
        applyCardVisual(card, true, false);
      }, 150);
    }

    function recallTagsToDock(card, triggerEl) {
      if (collapseTimer) {
        window.clearTimeout(collapseTimer);
        collapseTimer = 0;
      }

      if (triggerEl) {
        const br = triggerEl.getBoundingClientRect();
        spawnRipple(br.left + br.width * 0.5, br.top + br.height * 0.5, 118, 0.28);
      }

      saveTagPref('docked');

      if (!floatingTags.length || tagLayer.classList.contains('is-hidden')) {
        recallCardEl = card;
        finishRecall();
        return;
      }

      // Temporarily measure final expanded pill positions relative to card top-left
      const wasFloating = card.classList.contains('is-floating');
      card.classList.add('is-measuring');
      const expandedCardRect = card.getBoundingClientRect();
      const targetMap = new Map();
      card.querySelectorAll('.yy-dock-tag[data-tag-idx]').forEach(el => {
        const idx = Number(el.getAttribute('data-tag-idx'));
        const r = el.getBoundingClientRect();
        targetMap.set(idx, {
          el,
          relX: r.left - expandedCardRect.left,
          relY: r.top - expandedCardRect.top
        });
      });
      card.classList.remove('is-measuring');

      // Start smooth card body expansion while keeping docked pills invisible until each tag lands
      card.classList.remove('is-scattering');
      if (wasFloating) {
        void card.offsetWidth;
      }
      card.classList.add('is-recalling');
      applyCardVisual(card, false, false);

      recallCardEl = card;
      tagLayer.classList.remove('is-hidden');
      tagLayer.classList.add('is-flying');

      const liveCardRect = card.getBoundingClientRect();
      const ordered = floatingTags.slice().sort((a, b) => a.idx - b.idx);
      const total = ordered.length;

      ordered.forEach((ft, orderIdx) => {
        ft.hovered = false;
        const target = targetMap.get(ft.idx);
        const relX = target ? target.relX : 18;
        const relY = target ? target.relY : 48;

        const offscreen = ft.curY > height + 20 || ft.curY < -44;
        const startX = ft.curX || (ft.side === 'left' ? zones.leftMin + 12 : zones.rightMin + 12);
        const startY = offscreen
          ? (ft.curY < -44 ? 24 : height - 22)
          : ft.curY;
        const startOpacity = offscreen ? 0 : ft.baseOpacity;

        const endX = liveCardRect.left + relX;
        const endY = liveCardRect.top + relY;
        const mx = (startX + endX) * 0.5;
        const my = (startY + endY) * 0.5;
        const ctrlOffsetX = ft.side === 'right' ? 24 : -26;
        const ctrlOffsetY = ft.side === 'right'
          ? -(52 + (ft.idx % 4) * 18)
          : -(34 + (ft.idx % 3) * 16);

        ft.curX = startX;
        ft.curY = startY;
        ft.flight = {
          kind: 'recall',
          startX,
          startY,
          ctrlX: mx + ctrlOffsetX,
          ctrlY: my + ctrlOffsetY,
          relX,
          relY,
          dockEl: target ? target.el : null,
          delay: (total - 1 - orderIdx) * 0.014,
          duration: 0.68 + (ft.idx % 4) * 0.055,
          elapsed: 0,
          startScale: ft.scale,
          endScale: 0.94,
          startOpacity,
          endOpacity: 1,
          done: false
        };
      });

      tagMode = 'recalling';
    }

    function bindTagDockCard() {
      const card = document.querySelector('[data-yy-tags-card]');
      if (!card) return;

      const isFloatingVisual = hasRoomForTags && (tagMode === 'floating' || tagMode === 'scattering');
      applyCardVisual(card, isFloatingVisual, true);

      const btn = card.querySelector('[data-yy-tags-toggle]');
      if (!btn || btn.dataset.yyBound === '1') return;
      btn.dataset.yyBound = '1';

      btn.addEventListener('click', () => {
        if (!hasRoomForTags) return;
        if (tagMode === 'floating' || tagMode === 'scattering') {
          recallTagsToDock(card, btn);
        } else {
          scatterTagsToSea(card, btn);
        }
      });
    }

    syncTagDockCardFn = () => {
      updateZones();
      if (!floatingTags.length) buildFloatingTags();
      bindTagDockCard();
    };

    function updateFloatingTags(dt, time) {
      if (!hasRoomForTags || tagMode === 'docked' || tagLayer.classList.contains('is-hidden')) return;

      if (tagMode === 'scattering') {
        let allDone = true;
        for (const ft of floatingTags) {
          const fl = ft.flight;
          if (!fl || fl.done) {
            if (!ft.hovered) {
              ft.y += ft.vy * dt;
              if (ft.y < -52) ft.y += ft.span;
            }
            if (ft.y > height + 36) continue;
            const x = computeFloatX(ft, time);
            const sc = ft.hovered ? ft.scale * 1.09 : ft.scale;
            ft.curX = x;
            ft.curY = ft.y;
            ft.el.style.transform = `translate3d(${x.toFixed(1)}px, ${ft.y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
            continue;
          }

          fl.elapsed += dt;
          if (fl.elapsed < fl.delay) {
            allDone = false;
            continue;
          }

          const u = Math.min(1, (fl.elapsed - fl.delay) / fl.duration);
          const e = 1 - Math.pow(1 - u, 3);
          const inv = 1 - e;
          const x = inv * inv * fl.startX + 2 * inv * e * fl.ctrlX + e * e * fl.endX;
          const y = inv * inv * fl.startY + 2 * inv * e * fl.ctrlY + e * e * fl.endY;
          const sc = fl.startScale + (fl.endScale - fl.startScale) * e;
          const op = fl.startOpacity + (fl.endOpacity - fl.startOpacity) * e;

          ft.curX = x;
          ft.curY = y;
          ft.el.style.opacity = op.toFixed(3);
          ft.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;

          if (u >= 1) {
            fl.done = true;
            ft.y = fl.endY;
            ft.el.style.opacity = '';
          } else {
            allDone = false;
          }
        }

        if (allDone) {
          tagMode = 'floating';
          tagLayer.classList.remove('is-flying');
          for (const ft of floatingTags) {
            ft.flight = null;
            ft.el.style.opacity = '';
          }
        }
        return;
      }

      if (tagMode === 'recalling') {
        if (!recallCardEl || !recallCardEl.isConnected) {
          finishRecall();
          return;
        }
        const liveCardRect = recallCardEl.getBoundingClientRect();
        let allDone = true;

        for (const ft of floatingTags) {
          const fl = ft.flight;
          if (!fl || fl.done) continue;

          fl.elapsed += dt;
          if (fl.elapsed < fl.delay) {
            allDone = false;
            continue;
          }

          const endX = liveCardRect.left + fl.relX;
          const endY = liveCardRect.top + fl.relY;
          const u = Math.min(1, (fl.elapsed - fl.delay) / fl.duration);
          const e = 1 - Math.pow(1 - u, 3);
          const inv = 1 - e;
          const x = inv * inv * fl.startX + 2 * inv * e * fl.ctrlX + e * e * endX;
          const y = inv * inv * fl.startY + 2 * inv * e * fl.ctrlY + e * e * endY;
          const sc = fl.startScale + (fl.endScale - fl.startScale) * e;
          const op = fl.startOpacity + (fl.endOpacity - fl.startOpacity) * Math.min(1, u * 1.5);

          ft.curX = x;
          ft.curY = y;
          ft.el.style.opacity = op.toFixed(3);
          ft.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;

          if (u >= 1) {
            fl.done = true;
            ft.el.style.opacity = '0';
            if (fl.dockEl) fl.dockEl.classList.add('is-landed');
          } else {
            allDone = false;
          }
        }

        if (allDone) {
          finishRecall();
        }
        return;
      }

      // Steady underwater drifting ('floating')
      for (const ft of floatingTags) {
        if (!ft.hovered) {
          ft.y += ft.vy * dt;
          if (ft.y < -52) ft.y += ft.span;
        }

        // Skip DOM transform writes while a tag is offscreen below viewport
        if (ft.y > height + 36) {
          ft.curY = ft.y;
          continue;
        }

        const x = computeFloatX(ft, time);
        const sc = ft.hovered ? ft.scale * 1.09 : ft.scale;
        ft.curX = x;
        ft.curY = ft.y;

        ft.el.style.transform = `translate3d(${x.toFixed(1)}px, ${ft.y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
      }
    }

    function spawnRipple(x, y, maxR, alpha) {
      if (ripples.length > 10) ripples.shift();
      ripples.push({ x, y, r: 4, maxR, alpha });
    }

    resize();
    buildFloatingTags();
    if (hasRoomForTags && savedTagPref === 'floating') {
      tagMode = 'floating';
      tagLayer.classList.remove('is-hidden');
    } else {
      tagMode = 'docked';
      tagLayer.classList.add('is-hidden');
    }
    bindTagDockCard();

    const flowCount = width < 768 ? 38 : 78;
    for (let i = 0; i < flowCount; i++) flowParticles.push(createFlowParticle(i, true));
    const bubbleCount = width < 768 ? 10 : 18;
    for (let i = 0; i < bubbleCount; i++) bubbles.push(createBubble(true));

    window.addEventListener('resize', resize, { passive: true });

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

  /* 7. Visitor Location Welcome Announcement (zero-key multi-API + session cache) */
  let welcomeGeoPromise = null;

  function initWelcomeAnnouncement() {
    const containers = Array.from(document.querySelectorAll('#welcome-info'));
    if (!containers.length) return;

    // 博主所在坐标（可按需修改为你的常驻城市经纬度）
    const BLOGGER_LOC = { lat: 31.2304, lng: 121.4737 }; // 默认：上海
    const CACHE_KEY = 'yy_welcome_geo_v1';

    const CN_COORDS = {
      '北京': [39.9042, 116.4074], '上海': [31.2304, 121.4737], '天津': [39.0842, 117.2009],
      '重庆': [29.5630, 106.5516], '深圳': [22.5431, 114.0579], '广州': [23.1291, 113.2644],
      '广东': [23.1291, 113.2644], '杭州': [30.2741, 120.1551], '浙江': [30.2741, 120.1551],
      '南京': [32.0603, 118.7969], '苏州': [31.2989, 120.5853], '江苏': [32.0603, 118.7969],
      '成都': [30.5728, 104.0668], '四川': [30.5728, 104.0668], '武汉': [30.5928, 114.3055],
      '湖北': [30.5928, 114.3055], '长沙': [28.2282, 112.9388], '湖南': [28.2282, 112.9388],
      '西安': [34.3416, 108.9398], '陕西': [34.3416, 108.9398], '郑州': [34.7466, 113.6253],
      '河南': [34.7466, 113.6253], '济南': [36.6512, 117.1201], '青岛': [36.0671, 120.3826],
      '山东': [36.6512, 117.1201], '福州': [26.0745, 119.2965], '厦门': [24.4798, 118.0894],
      '福建': [26.0745, 119.2965], '合肥': [31.8206, 117.2272], '安徽': [31.8206, 117.2272],
      '南昌': [28.6829, 115.8582], '江西': [28.6829, 115.8582], '沈阳': [41.8057, 123.4315],
      '大连': [38.9140, 121.6147], '辽宁': [41.8057, 123.4315], '哈尔滨': [45.8038, 126.5349],
      '黑龙江': [45.8038, 126.5349], '长春': [43.8171, 125.3235], '吉林': [43.8171, 125.3235],
      '石家庄': [38.0428, 114.5149], '河北': [38.0428, 114.5149], '太原': [37.8706, 112.5489],
      '山西': [37.8706, 112.5489], '昆明': [25.0389, 102.7183], '云南': [25.0389, 102.7183],
      '贵阳': [26.6470, 106.6302], '贵州': [26.6470, 106.6302], '南宁': [22.8170, 108.3665],
      '广西': [22.8170, 108.3665], '海口': [20.0440, 110.1999], '海南': [20.0440, 110.1999],
      '兰州': [36.0611, 103.8343], '甘肃': [36.0611, 103.8343], '西宁': [36.6171, 101.7782],
      '青海': [36.6171, 101.7782], '银川': [38.4872, 106.2309], '宁夏': [38.4872, 106.2309],
      '乌鲁木齐': [43.8256, 87.6168], '新疆': [43.8256, 87.6168], '拉萨': [29.6500, 91.1000],
      '西藏': [29.6500, 91.1000], '呼和浩特': [40.8426, 111.7492], '内蒙古': [40.8426, 111.7492],
      '香港': [22.3193, 114.1694], '澳门': [22.1987, 113.5439], '台湾': [25.0330, 121.5654]
    };

    const getTimeGreeting = () => {
      const h = new Date().getHours();
      if (h >= 5 && h < 9) return '🌅 早上好，一日之计在于晨！';
      if (h >= 9 && h < 12) return '☀️ 上午好，学习工作顺顺利利~';
      if (h >= 12 && h < 14) return '🍱 中午好，记得按时吃饭呀！';
      if (h >= 14 && h < 18) return '🕒 下午好，饮茶先啦！';
      if (h >= 18 && h < 20) return '🌆 傍晚好，今天辛苦啦~';
      if (h >= 20 && h < 24) return '🌙 晚上好，今天过得怎么样呢？';
      return '🌌 凌晨好，夜深了注意休息~';
    };

    const getRegionGreeting = (province, city) => {
      const p = `${province || ''} ${city || ''}`;
      if (p.includes('深圳')) return '今天你逛商场了嘛~ 🍂';
      if (p.includes('广州')) return '看小蛮腰，喝早茶了嘛~ 🍵';
      if (p.includes('广东')) return '来份煲仔饭，今天也要元气满满~ 🍲';
      if (p.includes('北京')) return '北——京——欢迎你~~~ 🏮';
      if (p.includes('上海')) return '走在外滩，感受魔都的海风吧~ 🌃';
      if (p.includes('天津')) return '讲段相声吧，开心最重要~ 🎭';
      if (p.includes('重庆')) return '老乡，今晚整顿老火锅不？🌶️';
      if (p.includes('浙江')) return '人间天堂，西湖边的风很温柔~ 🌿';
      if (p.includes('江苏')) return '水韵江苏，江南烟雨最迷人~ 🌧️';
      if (p.includes('四川')) return '巴适得很，来杯盖碗茶歇歇~ 🐼';
      if (p.includes('湖北')) return '来碗热干面，过早了没？🍜';
      if (p.includes('湖南')) return '来杯茶颜悦色，恰饭了没？🧋';
      if (p.includes('福建')) return '泡壶功夫茶，听听海浪声~ 🌊';
      if (p.includes('山东')) return '好客山东，海风吹过栈桥~ ⚓';
      if (p.includes('陕西')) return '来碗油泼面，感受长安古韵~ 🏯';
      if (p.includes('河南')) return '老家河南，喝碗胡辣汤暖暖胃~ 🥣';
      if (p.includes('安徽')) return '黄山归来不看岳，欢迎做客~ ⛰️';
      if (p.includes('江西')) return '落霞与孤鹜齐飞，秋水共长天一色~ 🌅';
      if (p.includes('云南')) return '去有风的地方，慢下来看看风景~ ☁️';
      if (p.includes('广西')) return '桂林山水甲天下，来碗螺蛳粉？🍲';
      if (p.includes('海南')) return '椰风海韵，阳光正好~ 🌴';
      if (p.includes('辽宁') || p.includes('吉林') || p.includes('黑龙江')) return '东北老铁来啦，注意保暖呀~ ❄️';
      if (p.includes('香港') || p.includes('澳门') || p.includes('台湾')) return '跨越海峡的海风，欢迎光临~ 🌊';
      return '欢迎潜入深海，祝你逛得开心~ ✨';
    };

    const calcDistanceKm = (lat1, lng1, lat2, lng2) => {
      const toRad = d => (d * Math.PI) / 180;
      const dLat = toRad(lat2 - lat1);
      const dLng = toRad(lng2 - lng1);
      const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
      return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
    };

    const lookupCoords = (province, city) => {
      const text = `${city || ''} ${province || ''}`;
      for (const [key, coords] of Object.entries(CN_COORDS)) {
        if (text.includes(key)) return { lat: coords[0], lng: coords[1] };
      }
      return null;
    };

    const escapeHtml = str => String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const renderWelcome = geo => {
      const timeLine = getTimeGreeting();
      let html = '';
      if (geo && geo.location) {
        const greet = getRegionGreeting(geo.province, geo.city);
        const distHtml = Number.isFinite(geo.distance)
          ? `<div>当前位置距博主约 <span class="yy-w-dist">${geo.distance}</span> 公里！</div>`
          : '';
        const ipHtml = geo.ip
          ? `<div>您的IP地址为：<span class="yy-w-ip">${escapeHtml(geo.ip)}</span></div>`
          : '';
        html = [
          `<div>欢迎 <span class="yy-w-loc">${escapeHtml(geo.location)}</span> 的朋友 💖</div>`,
          `<div class="yy-w-greet">${greet}</div>`,
          distHtml,
          ipHtml,
          `<div class="yy-w-time">${timeLine}</div>`
        ].filter(Boolean).join('');
      } else {
        html = [
          `<div>欢迎来到 <span class="yy-w-loc">THEDI的深海之家</span> 💖</div>`,
          `<div class="yy-w-greet">祝你今天探索愉快，收获满满~</div>`,
          `<div class="yy-w-time">${timeLine}</div>`
        ].join('');
      }

      document.querySelectorAll('#welcome-info').forEach(el => {
        el.innerHTML = html;
      });
    };

    const fetchJsonWithTimeout = (url, ms) => {
      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = ctrl ? window.setTimeout(() => ctrl.abort(), ms) : 0;
      return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .finally(() => {
          if (timer) window.clearTimeout(timer);
        });
    };

    const resolveGeo = async () => {
      try {
        const cached = sessionStorage.getItem(CACHE_KEY);
        if (cached) return JSON.parse(cached);
      } catch (_) {}

      const buildResult = (province, city, district, ip, lat, lng) => {
        const parts = [province, city, district].filter((v, i, arr) => v && arr.indexOf(v) === i);
        const location = parts.join(' ').trim();
        let coords = (Number.isFinite(lat) && Number.isFinite(lng)) ? { lat, lng } : lookupCoords(province, city);
        const distance = coords ? calcDistanceKm(BLOGGER_LOC.lat, BLOGGER_LOC.lng, coords.lat, coords.lng) : null;
        const result = { location, province, city, ip, distance };
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify(result));
        } catch (_) {}
        return result;
      };

      // Provider 1: Vore IPdata (China-friendly, district-level Chinese names, zero key)
      try {
        const d = await fetchJsonWithTimeout('https://api.vore.top/api/IPdata', 3200);
        if (d && d.code === 200 && d.adcode) {
          const p = d.adcode.p || '';
          const c = d.adcode.c || '';
          const dist = d.adcode.d || '';
          const ip = (d.ipinfo && d.ipinfo.text) || '';
          if (p || c) return buildResult(p, c, dist, ip, NaN, NaN);
        }
      } catch (_) {}

      // Provider 2: ipwho.is (Chinese region/city + exact lat/lng, zero key)
      try {
        const d = await fetchJsonWithTimeout('https://ipwho.is/?lang=zh-CN', 3500);
        if (d && d.success !== false && (d.region || d.city || d.country)) {
          return buildResult(d.region || d.country, d.city, '', d.ip, Number(d.latitude), Number(d.longitude));
        }
      } catch (_) {}

      // Provider 3: geojs.io (fast Cloudflare global fallback)
      try {
        const d = await fetchJsonWithTimeout('https://get.geojs.io/v1/ip/geo.json', 3500);
        if (d && (d.region || d.city || d.country)) {
          return buildResult(d.region || d.country, d.city, '', d.ip, Number(d.latitude), Number(d.longitude));
        }
      } catch (_) {}

      return null;
    };

    if (!welcomeGeoPromise) {
      welcomeGeoPromise = resolveGeo();
    }
    welcomeGeoPromise.then(renderWelcome);
  }

  /* 8. Safe lazy-image recovery after PJAX navigation */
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
    if (typeof syncTagDockCardFn === 'function') syncTagDockCardFn();
    initDeepSeaWidgets();
    initCursorGlow();
    initEntrance();
    initRecCarousel();
    initSpotlight();
    initOdometer();
    initCategoryThumb();
    initWelcomeAnnouncement();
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
