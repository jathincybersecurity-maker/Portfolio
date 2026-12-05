// ==========================================================================
// CINEMATIC MONOCHROME PORTFOLIO INTERACTION CONTROLLER
// Provides subtle, physics-based mouse parallax, sticky card deck animation,
// and functional navigation scroll tracking.
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  // 0. Cinematic Glass-Shattering Intro Animation Controller
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroHeadline = document.querySelector('.hero-headline');
  let introActive = !prefersReducedMotion;

  // Wrap headline words into spans for glitch/shiver stagger reveal
  if (heroHeadline && !heroHeadline.dataset.glitched) {
    heroHeadline.dataset.glitched = 'true';
    const originalHTML = heroHeadline.innerHTML;
    const lines = originalHTML.split(/<br\s*[\/]?>/gi);
    let wordIdx = 0;
    const transformedLines = lines.map(line => {
      return line.trim().split(/\s+/).filter(Boolean).map(word => {
        const delay = (0.15 + (wordIdx * 0.10)).toFixed(2);
        wordIdx++;
        return `<span class="headline-word" style="animation-delay: ${delay}s;">${word}</span>`;
      }).join(' ');
    });
    heroHeadline.innerHTML = transformedLines.join('<br>');
  }

  // Glass Shatter Elements
  const glassOverlay = document.getElementById('glassIntroOverlay');
  const glassCanvas = document.getElementById('glassCanvas');
  const glassFlash = document.getElementById('glassFlash');
  const glassGlossy = document.getElementById('glassGlossyTexture');
  const glassAmbient = document.getElementById('glassAmbientReflect');

  // Pre-decode portrait image to guarantee 0ms decode jank
  const portraitImgEl = document.getElementById('portrait-img');
  if (portraitImgEl && typeof portraitImgEl.decode === 'function') {
    portraitImgEl.decode().catch(() => {});
  }

  if (prefersReducedMotion || !glassOverlay || !glassCanvas) {
    if (glassOverlay) glassOverlay.style.display = 'none';
    document.body.classList.remove('glass-intro-active');
    document.body.classList.add('cinematic-intro');
    introActive = false;
  } else {
    initGlassShatterIntro();
  }

  function initGlassShatterIntro() {
    const ctx = glassCanvas.getContext('2d');
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    glassCanvas.width = width * dpr;
    glassCanvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const cx = width * 0.5;
    const cy = height * 0.48;

    // --- ORGANIC CINEMATIC GLASS FRACTURE SYSTEM ---
    // Generates dendritic radial fracture rays and interconnecting spiderweb fissures
    // that shatter into 3D glass facets with optical depth and physical momentum.
    const maxDist = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy)) * 1.15;
    const NUM_RAYS = 24;
    const baseRadii = [0, 24, 56, 108, 185, 290, 430, 620, 880, 1220, 1650, Math.max(2200, maxDist)];
    const rayVertices = [];

    // 1. Generate primary radial jagged rays
    for (let i = 0; i < NUM_RAYS; i++) {
      const baseAngle = (i / NUM_RAYS) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
      const pts = [{ x: cx, y: cy, dist: 0, angle: baseAngle }];
      let currentAngle = baseAngle;

      for (let r = 1; r < baseRadii.length; r++) {
        const angleJitter = (Math.random() - 0.5) * 0.12;
        currentAngle += angleJitter;
        const radiusJitter = baseRadii[r] * (0.94 + Math.random() * 0.14);
        const px = cx + Math.cos(currentAngle) * radiusJitter;
        const py = cy + Math.sin(currentAngle) * radiusJitter;
        pts.push({ x: px, y: py, dist: radiusJitter, angle: currentAngle });
      }
      rayVertices.push(pts);
    }

    // 2. Interconnect rays with spiderweb fissures to form fracture network and shards
    const crackEdges = [];
    const shards = [];

    function addCrack(p1, p2, type = 'radial') {
      const maxD = Math.max(p1.dist, p2.dist);
      crackEdges.push({ p1, p2, dist: maxD, type });
    }

    function addShard(pts) {
      let scx = 0, scy = 0;
      pts.forEach(p => { scx += p.x; scy += p.y; });
      scx /= pts.length;
      scy /= pts.length;

      const localPoly = pts.map(p => ({ x: p.x - scx, y: p.y - scy }));
      const dx = scx - cx;
      const dy = scy - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;

      // Realistic physical kinematics:
      // Inner fragments receive greater explosive kick and fly towards the camera;
      // outer fragments move with heavier inertia and smooth rotational tumbling.
      const speed = (dist < 110 ? 2.6 : 1.4) + Math.random() * 2.6;
      const vz = -(4.0 + Math.random() * 6.5);

      shards.push({
        origX: scx,
        origY: scy,
        x: scx,
        y: scy,
        z: 0,
        vx: nx * speed + (Math.random() - 0.5) * 1.2,
        vy: ny * speed - (0.6 + Math.random() * 1.4),
        vz: vz,
        rotX: (Math.random() - 0.5) * 0.045,
        rotY: (Math.random() - 0.5) * 0.045,
        rotZ: (Math.random() - 0.5) * 0.025,
        angX: (Math.random() - 0.5) * 0.3,
        angY: (Math.random() - 0.5) * 0.3,
        angZ: 0,
        poly: localPoly,
        alpha: 1,
        dist: dist
      });
    }

    // Build radial crack edges
    for (let i = 0; i < NUM_RAYS; i++) {
      const pts = rayVertices[i];
      for (let r = 0; r < pts.length - 1; r++) {
        addCrack(pts[r], pts[r + 1], 'radial');
      }
    }

    // Connect transverse cracks & build polygonal shards
    for (let r = 0; r < baseRadii.length - 1; r++) {
      for (let i = 0; i < NUM_RAYS; i++) {
        const nextI = (i + 1) % NUM_RAYS;
        const pA_in = rayVertices[i][r];
        const pB_in = rayVertices[nextI][r];
        const pA_out = rayVertices[i][r + 1];
        const pB_out = rayVertices[nextI][r + 1];

        if (r === 0) {
          // Center triangular shards
          addCrack(pA_out, pB_out, 'transverse');
          addShard([pA_in, pA_out, pB_out]);
        } else {
          // Sharp wedge shards
          addCrack(pA_out, pB_out, 'transverse');
          if ((i + r) % 2 === 0) {
            addCrack(pA_in, pB_out, 'transverse');
            addShard([pA_in, pB_in, pB_out]);
            addShard([pA_in, pB_out, pA_out]);
          } else {
            addCrack(pB_in, pA_out, 'transverse');
            addShard([pA_in, pB_in, pA_out]);
            addShard([pB_in, pB_out, pA_out]);
          }
        }
      }
    }

    // Micro-fissures in the impact epicenter (r < 75)
    for (let k = 0; k < 18; k++) {
      const a1 = Math.random() * Math.PI * 2;
      const r1 = 6 + Math.random() * 45;
      const a2 = a1 + (Math.random() - 0.5) * 0.8;
      const r2 = r1 + 8 + Math.random() * 26;
      addCrack(
        { x: cx + Math.cos(a1) * r1, y: cy + Math.sin(a1) * r1, dist: r1 },
        { x: cx + Math.cos(a2) * r2, y: cy + Math.sin(a2) * r2, dist: r2 },
        'radial'
      );
    }

    // Micro crystalline sparkles & glass powder
    const sparkles = [];
    for (let i = 0; i < 75; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 6.5;
      sparkles.push({
        x: cx, y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (0.6 + Math.random() * 1.4),
        size: 0.8 + Math.random() * 2.2,
        color: '#ffffff'
      });
    }

    // Helper functions for 3D shard rendering
    function render3DShards() {
      const fov = 500;
      shards.sort((a, b) => b.z - a.z);

      shards.forEach(s => {
        if (s.alpha <= 0) return;
        const scale = fov / Math.max(25, fov + s.z);
        if (scale <= 0) return;

        const projX = cx + (s.x - cx) * scale;
        const projY = cy + (s.y - cy) * scale;

        ctx.save();
        ctx.translate(projX, projY);
        ctx.scale(scale, scale);
        ctx.rotate(s.angZ);

        const specNorm = Math.abs(Math.cos(s.angX) * Math.cos(s.angY));
        const cosY = Math.cos(s.angY);
        const sinX = Math.sin(s.angX);
        const transformedPoly = s.poly.map(p => ({
          x: p.x * cosY,
          y: p.y * Math.cos(s.angX) - (p.x * sinX * 0.2)
        }));

        ctx.beginPath();
        transformedPoly.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();

        // Dark obsidian glass body
        ctx.fillStyle = `rgba(12, 14, 20, ${0.84 * s.alpha})`;
        ctx.fill();

        // Specular sheen across facet face
        if (specNorm > 0.26) {
          const sheenAlpha = (specNorm - 0.26) * 0.95 * s.alpha;
          const grad = ctx.createLinearGradient(-20, -20, 25, 25);
          grad.addColorStop(0, `rgba(255, 255, 255, ${sheenAlpha})`);
          grad.addColorStop(0.45, `rgba(255, 255, 255, ${sheenAlpha * 0.25})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.fill();
        }

        // Polished beveled glass edge highlight
        const edgeAlpha = s.alpha * Math.min(1, specNorm + 0.45);
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.94 * edgeAlpha})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        ctx.restore();
      });
    }

    function renderSparkles(fadeAlpha, dt) {
      sparkles.forEach(sp => {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 0.05 * dt;
        const spAlpha = fadeAlpha * 0.9;
        if (spAlpha <= 0) return;
        ctx.fillStyle = `rgba(255, 255, 255, ${spAlpha * 0.92})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    const startTime = performance.now();
    let heroTriggered = false;
    let animId;
    let lastTime = performance.now();

    function renderFrame(now) {
      const elapsed = now - startTime;
      const dt = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;

      // ==============================================================
      // STAGE 1: 0–700ms — Glass appears
      // Pristine dark glass surface immediately visible from first frame
      // ==============================================================
      if (elapsed < 700) {
        ctx.clearRect(0, 0, width, height);
      }

      // ==============================================================
      // STAGE 2: 700–1600ms — Cracks spread
      // A central impact creates detailed spiderweb cracks spreading gradually
      // ==============================================================
      else if (elapsed >= 700 && elapsed < 1600) {
        ctx.clearRect(0, 0, width, height);

        // Realistic glass stress micro-flash (700ms - 880ms) - avoid cartoon excess
        if (elapsed >= 700 && elapsed < 880 && glassFlash) {
          const flashProg = (elapsed - 700) / 180;
          const flashAlpha = Math.max(0, (1 - flashProg) * 0.75);
          glassFlash.style.opacity = flashAlpha.toFixed(3);
        } else if (glassFlash) {
          glassFlash.style.opacity = '0';
        }

        const crackProg = Math.min((elapsed - 700) / 900, 1);
        const easeCrack = 1 - Math.pow(1 - crackProg, 2.2);
        const currentCrackRadius = maxDist * easeCrack;

        // Glowing impact crater at core (monochrome glass highlight)
        const craterRadius = 22 + 48 * easeCrack;
        const crater = ctx.createRadialGradient(cx, cy, 0, cx, cy, craterRadius);
        crater.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        crater.addColorStop(0.2, 'rgba(255, 255, 255, 0.45)');
        crater.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)');
        crater.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = crater;
        ctx.beginPath();
        ctx.arc(cx, cy, craterRadius, 0, Math.PI * 2);
        ctx.fill();

        // Render spiderweb fracture network
        ctx.save();
        crackEdges.forEach(edge => {
          // Radial rays lead slightly ahead; transverse concentric fissures follow
          const threshold = edge.type === 'radial' ? currentCrackRadius : currentCrackRadius * 0.93;
          if (edge.dist <= threshold) {
            // Subtle pure glass stress refraction glow
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(edge.p1.x, edge.p1.y);
            ctx.lineTo(edge.p2.x, edge.p2.y);
            ctx.stroke();

            // Razor-sharp white crack core
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = edge.dist < 80 ? 1.6 : (edge.dist < 320 ? 1.2 : 0.85);
            ctx.beginPath();
            ctx.moveTo(edge.p1.x, edge.p1.y);
            ctx.lineTo(edge.p2.x, edge.p2.y);
            ctx.stroke();
          }
        });
        ctx.restore();
      }

      // ==============================================================
      // STAGE 3: 1600–2700ms — Glass shatters
      // Glass breaks into realistic fragments moving outward with natural rotation, depth & smooth easing
      // ==============================================================
      else if (elapsed >= 1600 && elapsed < 2700) {
        ctx.clearRect(0, 0, width, height);

        // Update physics
        shards.forEach(s => {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.z += s.vz * dt;
          s.vy += 0.08 * dt; // gentle gravity
          s.vx *= Math.pow(0.985, dt);
          s.vz *= Math.pow(0.982, dt);
          s.angX += s.rotX * dt;
          s.angY += s.rotY * dt;
          s.angZ += s.rotZ * dt;
          s.rotX *= Math.pow(0.993, dt);
          s.rotY *= Math.pow(0.993, dt);
          s.rotZ *= Math.pow(0.993, dt);
          s.alpha = 1.0;
        });

        render3DShards();
        renderSparkles(1.0, dt);
      }

      // ==============================================================
      // STAGE 4: 2700–3500ms — Shards clear & Natural Fade
      // Remaining fragments drift away and fade naturally
      // ==============================================================
      else if (elapsed >= 2700 && elapsed < 3500) {
        ctx.clearRect(0, 0, width, height);

        const clearProg = Math.min((elapsed - 2700) / 800, 1);
        const fadeAlpha = Math.max(0, 1 - Math.pow(clearProg, 1.25));

        // Smoothly fade overlay backdrop and glassy reflections
        if (glassOverlay) glassOverlay.style.opacity = fadeAlpha.toFixed(3);
        if (glassGlossy) glassGlossy.style.opacity = (fadeAlpha * 0.95).toFixed(3);
        if (glassAmbient) glassAmbient.style.opacity = (fadeAlpha * 0.85).toFixed(3);

        shards.forEach(s => {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.z += s.vz * dt;
          s.vy += 0.08 * dt;
          s.vx *= Math.pow(0.985, dt);
          s.vz *= Math.pow(0.982, dt);
          s.angX += s.rotX * dt;
          s.angY += s.rotY * dt;
          s.angZ += s.rotZ * dt;
          s.alpha = fadeAlpha;
        });

        render3DShards();
        renderSparkles(fadeAlpha, dt);
      }

      // ==============================================================
      // 3500ms — Intro Completes: Trigger Entrance Animation Once
      // ==============================================================
      else {
        cancelAnimationFrame(animId);
        ctx.clearRect(0, 0, width, height);
        if (glassOverlay) {
          glassOverlay.classList.add('shatter-done');
          glassOverlay.style.display = 'none';
        }

        if (!heroTriggered) {
          heroTriggered = true;
          document.body.classList.remove('glass-intro-active');
          document.body.classList.add('cinematic-intro');
          introActive = false;
        }
        return;
      }

      animId = requestAnimationFrame(renderFrame);
    }

    animId = requestAnimationFrame(renderFrame);
  }

  // 1. Hero Elements & Parallax
  const portraitWrapper = document.querySelector('.portrait-wrapper');
  const heroName = document.getElementById('hero-name');
  const topNav = document.getElementById('top-nav');
  const navItems = document.querySelectorAll('.nav-item');
  const serviceCards = Array.from(document.querySelectorAll('.service-card'));

  let mouseX = 0;
  let mouseY = 0;
  let currentX = 0;
  let currentY = 0;
  const ease = 0.05; // Cinematic smooth interpolation

  // Track cursor position normalized from center (-1 to 1)
  window.addEventListener('mousemove', (e) => {
    const { innerWidth, innerHeight } = window;
    mouseX = (e.clientX / innerWidth - 0.5) * 2;
    mouseY = (e.clientY / innerHeight - 0.5) * 2;
  });

  // Smooth animation frame loop for parallax (portrait stays completely still)
  function animateParallax() {
    currentX += (mouseX - currentX) * ease;
    currentY += (mouseY - currentY) * ease;

    // Apply parallax to typography only; keep portrait completely still
    if (!introActive && window.scrollY < window.innerHeight) {
      if (heroName) {
        const textMoveX = currentX * 6;
        const textMoveY = currentY * 4;
        heroName.style.transform = `scaleY(1.16) translate3d(${textMoveX}px, ${textMoveY}px, 0)`;
      }
    }

    requestAnimationFrame(animateParallax);
  }

  animateParallax();

  // 2. Sticky Overlapping Service Cards Scroll Physics

  function updateStackedCards() {
    if (prefersReducedMotion || window.innerWidth <= 900) {
      // On mobile screens or reduced motion, reset to natural state
      serviceCards.forEach((card) => {
        card.style.removeProperty('--card-scale');
        card.style.removeProperty('--card-brightness');
        card.style.removeProperty('--card-opacity');
      });
      return;
    }

    const n = serviceCards.length;
    if (n === 0) return;

    // Step 1: Calculate overlap progress for each incoming card j (j = 1 to n-1)
    // progressList[j] measures how much card j has slid up over card j-1 (0 to 1)
    const progressList = new Array(n).fill(0);

    for (let j = 1; j < n; j++) {
      const prevCard = serviceCards[j - 1];
      const incomingCard = serviceCards[j];

      const prevRect = prevCard.getBoundingClientRect();
      const incomingRect = incomingCard.getBoundingClientRect();

      // Overlap travel span: starts when incoming top reaches prev bottom,
      // completes as incoming card locks onto its sticky position.
      const travelDist = (prevCard.offsetHeight || 420) * 0.75;
      const overlapDist = prevRect.bottom - incomingRect.top;

      if (overlapDist > 0) {
        progressList[j] = Math.min(Math.max(overlapDist / travelDist, 0), 1);
      } else {
        progressList[j] = 0;
      }
    }

    // Step 2: For each card i, apply cumulative scaling and dimming from ALL cards j > i
    for (let i = 0; i < n; i++) {
      const card = serviceCards[i];
      let cumulativeOverlap = 0;

      for (let j = i + 1; j < n; j++) {
        cumulativeOverlap += progressList[j];
      }

      // Smooth depth scaling:
      // - scale gently drops (1.0 -> ~0.95 -> ~0.90 -> ~0.86)
      // - brightness dims slightly to create atmospheric layering (1.0 -> ~0.76 -> ~0.56 -> ~0.42)
      // - opacity softens without disappearing (1.0 -> ~0.94 -> ~0.88 -> ~0.82)
      const scale = Math.max(1 - cumulativeOverlap * 0.046, 0.84);
      const brightness = Math.max(1 - cumulativeOverlap * 0.22, 0.42);
      const opacity = Math.max(1 - cumulativeOverlap * 0.06, 0.78);

      card.style.setProperty('--card-scale', scale.toFixed(4));
      card.style.setProperty('--card-brightness', brightness.toFixed(4));
      card.style.setProperty('--card-opacity', opacity.toFixed(4));
    }
  }

  // Entrance reveal observer for second page intro
  const introHeader = document.querySelector('.services-intro-header');
  if (introHeader) {
    if (prefersReducedMotion) {
      introHeader.classList.add('is-visible');
    } else {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      }, { threshold: 0.1 });
      revealObserver.observe(introHeader);
    }
  }

  // 3. Header Scrolled State & RAF Scroll Loop
  let scrollTicking = false;

  function handleScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (topNav) {
      if (scrollY > 50) {
        topNav.classList.add('scrolled');
      } else {
        topNav.classList.remove('scrolled');
      }
    }

    updateStackedCards();
    scrollTicking = false;
  }

  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(handleScroll);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    updateStackedCards();
  });
  handleScroll(); // Initial check

  const urlParams = new URLSearchParams(window.location.search);
  const targetScrollY = urlParams.get('scrollY');
  if (targetScrollY !== null) {
    const yVal = parseInt(targetScrollY, 10);
    window.scrollTo(0, yVal);
    handleScroll();
  }

  // 4. Cinematic Circular Page Transition Portal & Navigation Handlers
  const circularOverlay = document.getElementById('pageCircularOverlay');
  const servicesStage = document.querySelector('.services-stage');
  const heroStage = document.querySelector('.hero-stage');
  const siteFooter = document.querySelector('.site-footer');
  const internalNavLinks = document.querySelectorAll('a[href^="#"]');
  const brandIdentity = document.querySelector('.brand-identity');
  let isPageTransitioning = false;

  function calculateTargetScale() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const diagonal = Math.hypot(w, h);
    // Base circle diameter is 100px.
    // Distance from center to farthest corner is diagonal / 2.
    // Circle diameter must be at least diagonal.
    // Add 15% safety factor to guarantee 100% viewport coverage on any aspect ratio.
    return Math.max(Math.ceil((diagonal * 1.15) / 100), 25);
  }

  function blockScrollDuringTransition(e) {
    e.preventDefault();
  }

  function executeCircularTransition(targetEl, targetHref) {
    if (!targetEl) return;
    const overlay = document.getElementById('pageTransitionOverlay') || document.getElementById('pageCircularOverlay');
    if (!overlay) {
      targetEl.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (isPageTransitioning) return; // Prevent double-clicks
    isPageTransitioning = true;

    // If 3.5s glass intro is still running, cleanly dismiss it
    if (introActive) {
      if (glassOverlay) {
        glassOverlay.classList.add('shatter-done');
        glassOverlay.style.display = 'none';
      }
      document.body.classList.remove('glass-intro-active');
      document.body.classList.add('cinematic-intro');
      introActive = false;
    }

    // Lock user scroll during transition to eliminate stutter / jumps
    window.addEventListener('wheel', blockScrollDuringTransition, { passive: false });
    window.addEventListener('touchmove', blockScrollDuringTransition, { passive: false });

    const blackLayer = overlay.querySelector('.circle-black') || overlay.querySelector('.circular-layer-black');
    const whiteLayer = overlay.querySelector('.circle-white') || overlay.querySelector('.circular-layer-white');

    // Reset any existing transition classes and force synchronous DOM reflow
    overlay.className = 'page-transition-overlay page-circular-overlay';
    if (blackLayer) {
      blackLayer.style.animation = 'none';
      void blackLayer.offsetWidth;
      blackLayer.style.animation = '';
    }
    if (whiteLayer) {
      whiteLayer.style.animation = 'none';
      void whiteLayer.offsetWidth;
      whiteLayer.style.animation = '';
    }

    // STAGE 1: Pure black circle appears at center and expands to cover viewport (600ms)
    overlay.classList.add('active', 'is-active', 'anim-black', 'stage-black');

    // At 600ms: Black circle has completely covered all corners of the viewport
    setTimeout(() => {
      // 1. Move viewport instantaneously to target section while hidden behind solid black
      document.documentElement.style.scrollBehavior = 'auto';
      targetEl.scrollIntoView(true);
      document.documentElement.style.scrollBehavior = '';

      // Immediately refresh header state & sticky cards behind overlay
      handleScroll();

      // Update active navigation item
      navItems.forEach((nav) => {
        if (nav.getAttribute('href') === targetHref) {
          nav.classList.add('active');
        } else {
          nav.classList.remove('active');
        }
      });

      // 2. Trigger target section heading & content stagger animation (subtle upward glide)
      if (targetHref === '#about' || targetHref === '#work') {
        if (servicesStage) {
          servicesStage.classList.remove('reveal-stagger');
          void servicesStage.offsetWidth;
          servicesStage.classList.add('reveal-stagger');
          setTimeout(() => {
            servicesStage.classList.remove('reveal-stagger');
          }, 1400);
        }
      } else if (targetHref === '#home') {
        if (heroStage) {
          heroStage.classList.remove('reveal-stagger');
          void heroStage.offsetWidth;
          heroStage.classList.add('reveal-stagger');
          setTimeout(() => {
            heroStage.classList.remove('reveal-stagger');
          }, 1400);
        }
      } else if (targetHref === '#contact') {
        if (siteFooter) {
          siteFooter.classList.remove('reveal-stagger');
          void siteFooter.offsetWidth;
          siteFooter.classList.add('reveal-stagger');
          setTimeout(() => {
            siteFooter.classList.remove('reveal-stagger');
          }, 1400);
        }
      }

      // STAGE 2: Solid white circle appears from center and expands outward, replacing black (650ms)
      overlay.classList.remove('anim-black', 'stage-black');
      overlay.classList.add('anim-white', 'stage-white');

      // As the white circle expands and covers, smoothly dissolve into the page background
      setTimeout(() => {
        overlay.classList.add('anim-fade-out', 'fade-finish');
      }, 450);

      // Transition complete (total ~1.25s)
      setTimeout(() => {
        overlay.className = 'page-transition-overlay page-circular-overlay';
        window.removeEventListener('wheel', blockScrollDuringTransition);
        window.removeEventListener('touchmove', blockScrollDuringTransition);
        isPageTransitioning = false;
      }, 650);
    }, 600);
  }

  internalNavLinks.forEach((item) => {
    item.addEventListener('click', (e) => {
      const targetHref = item.getAttribute('href');
      if (!targetHref || !targetHref.startsWith('#')) return;

      const targetEl = document.querySelector(targetHref);
      if (!targetEl) return;

      e.preventDefault();
      e.stopPropagation();

      if (isPageTransitioning) return;

      // Execute two-stage circular wipe transition
      executeCircularTransition(targetEl, targetHref);
    }, true);
  });

  if (brandIdentity) {
    brandIdentity.addEventListener('click', (e) => {
      const homeEl = document.getElementById('home');
      if (homeEl) {
        e.preventDefault();
        e.stopPropagation();
        executeCircularTransition(homeEl, '#home');
      }
    }, true);
  }



  // 5. ScrollSpy using IntersectionObserver to update active navigation item
  const sections = [
    { id: 'home', navHref: '#home' },
    { id: 'about', navHref: '#about' },
    { id: 'work', navHref: '#work' },
    { id: 'contact', navHref: '#contact' }
  ];

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navItems.forEach((nav) => {
          if (nav.getAttribute('href') === `#${id}`) {
            nav.classList.add('active');
          } else {
            nav.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(({ id }) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
});

