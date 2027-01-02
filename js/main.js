/* ==========================================================================
   AVIRAAJ DIGITECH — LIQUID GLASS & PHYSICS ENGINE
   1. Clear glass lens sliding pill that softly bends icons as it slides
   2. Progressive header blur (CSS layered mask 0 -> 20px)
   3. Velocity-aware flick snap carousel
   4. Device tilt-sensor specular glass highlight (with pointer fallback)
   5. Squash-and-stretch droplet switch knob (Theme toggle)
   6. Category filters, particle canvas, phone preview, counters, contact form
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  injectLensSvgFilter();
  initThemeDropSwitch();
  initNavbar();
  initGlassLensBars();
  initPortfolioFilter();
  initFlickCarousels();
  initGlassTiltSensor();
  initHero3DCanvas();
  initPhoneSimulator();
  initStatsCounters();
  initContactForm();
});

/* Hidden SVG filter used briefly while the glass lens slides (subtle refraction bend) */
function injectLensSvgFilter() {
  if (document.getElementById('liquid-lens-filter')) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.position = 'absolute';
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `
    <defs>
      <filter id="liquid-lens-filter" x="-10%" y="-20%" width="120%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.015 0.045" numOctaves="2" result="noise"/>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs>
  `;
  document.body.appendChild(svg);
}

/* --------------------------------------------------------------------------
   1. SQUASH & STRETCH DROPLET THEME SWITCH
   -------------------------------------------------------------------------- */
function initThemeDropSwitch() {
  const saved = localStorage.getItem('aviraaj-theme');
  if (saved === 'obsidian' || saved === 'light') {
    document.documentElement.setAttribute('data-theme', saved);
  }

  document.querySelectorAll('.drop-switch').forEach(btn => {
    const syncAria = () => {
      const dark = document.documentElement.getAttribute('data-theme') === 'obsidian';
      btn.setAttribute('aria-checked', String(dark));
    };
    syncAria();

    // Squash while touching/pressing down
    const squash = () => btn.classList.add('is-squashed');
    const unsquash = () => btn.classList.remove('is-squashed');
    btn.addEventListener('pointerdown', squash);
    btn.addEventListener('pointerup', unsquash);
    btn.addEventListener('pointerleave', unsquash);
    btn.addEventListener('pointercancel', unsquash);

    btn.addEventListener('click', () => {
      const currentlyDark = document.documentElement.getAttribute('data-theme') === 'obsidian';
      const next = currentlyDark ? 'light' : 'obsidian';

      btn.classList.remove('anim-right', 'anim-left', 'is-squashed');
      void btn.offsetWidth; // restart keyframe cleanly
      btn.classList.add(next === 'obsidian' ? 'anim-right' : 'anim-left');

      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('aviraaj-theme', next);
      document.querySelectorAll('.drop-switch').forEach(other => {
        other.setAttribute('aria-checked', String(next === 'obsidian'));
      });
    });
  });
}

/* --------------------------------------------------------------------------
   2. NAVBAR SCROLL & MOBILE TOGGLE
   -------------------------------------------------------------------------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobileToggle');
  const navShell = document.getElementById('navPillShell');

  if (navbar) {
    const onScroll = () => {
      if (window.scrollY > 24 || navbar.dataset.alwaysScrolled) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (mobileToggle && navShell) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = navShell.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      const icon = mobileToggle.querySelector('i');
      if (icon) icon.className = isOpen ? 'fas fa-times' : 'fas fa-bars';
    });

    navShell.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navShell.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        const icon = mobileToggle.querySelector('i');
        if (icon) icon.className = 'fas fa-bars';
      });
    });
  }
}

/* --------------------------------------------------------------------------
   3. CLEAR GLASS LENS SLIDING PILL (Navbar + Filter Bars)
   -------------------------------------------------------------------------- */
function initGlassLensBars() {
  setupLensContainer('.nav-pill-shell', '.nav-link', '.nav-link.active', true);
  setupLensContainer('.filter-bar', '.filter-btn', '.filter-btn.active', false);
}

function setupLensContainer(containerSel, itemSel, activeSel, isNav) {
  document.querySelectorAll(containerSel).forEach(container => {
    const items = Array.from(container.querySelectorAll(itemSel));
    if (!items.length) return;

    let lens = container.querySelector('.glass-lens');
    if (!lens) {
      lens = document.createElement('span');
      lens.className = 'glass-lens';
      lens.setAttribute('aria-hidden', 'true');
      container.insertBefore(lens, container.firstChild);
    }

    let currentActive = container.querySelector(activeSel) || items[0];
    let bendTimer = null;

    function moveLensTo(el, animateBend) {
      if (!el || container.offsetParent === null) return;
      const cRect = container.getBoundingClientRect();
      const eRect = el.getBoundingClientRect();
      const x = eRect.left - cRect.left;
      const y = eRect.top - cRect.top;

      lens.style.width = `${eRect.width}px`;
      lens.style.height = `${eRect.height}px`;
      lens.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      lens.style.top = '0px';
      lens.style.left = '0px';
      lens.style.opacity = '1';

      items.forEach(it => it.classList.toggle('lens-under', it === el));

      if (animateBend) {
        lens.classList.add('is-bending');
        clearTimeout(bendTimer);
        bendTimer = setTimeout(() => lens.classList.remove('is-bending'), 320);
      }
    }

    // Initial placement without bend flash
    requestAnimationFrame(() => moveLensTo(currentActive, false));
    window.addEventListener('resize', () => moveLensTo(currentActive, false), { passive: true });
    window.addEventListener('load', () => moveLensTo(currentActive, false));

    items.forEach(el => {
      el.addEventListener('mouseenter', () => moveLensTo(el, true));
      el.addEventListener('focus', () => moveLensTo(el, true));
      el.addEventListener('click', () => {
        if (!isNav) currentActive = el;
        moveLensTo(el, true);
      });
    });

    container.addEventListener('mouseleave', () => {
      moveLensTo(currentActive, true);
    });
  });
}

/* --------------------------------------------------------------------------
   4. PORTFOLIO & BLOG CATEGORY FILTER
   -------------------------------------------------------------------------- */
function initPortfolioFilter() {
  document.querySelectorAll('[data-filter-bar]').forEach(bar => {
    const targetSelector = bar.getAttribute('data-filter-target');
    if (!targetSelector) return;
    const container = document.querySelector(targetSelector);
    if (!container) return;

    const buttons = bar.querySelectorAll('.filter-btn');
    const items = container.querySelectorAll('[data-category]');

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        items.forEach(item => {
          const cats = (item.getAttribute('data-category') || '').split(/\s+/);
          item.classList.toggle('hidden-filter', filter !== 'all' && !cats.includes(filter));
        });
      });
    });
  });
}

/* --------------------------------------------------------------------------
   5. VELOCITY-AWARE FLICK SNAP CAROUSEL
   Uses pointer/touch flick speed (px/ms) to project which card it lands on!
   -------------------------------------------------------------------------- */
function initFlickCarousels() {
  document.querySelectorAll('[data-flick-carousel]').forEach(root => {
    const track = root.querySelector('.flick-track');
    const slides = Array.from(root.querySelectorAll('.flick-slide'));
    const dotsWrap = root.querySelector('.flick-dots');
    const prevBtn = root.querySelector('[data-flick-prev]');
    const nextBtn = root.querySelector('[data-flick-next]');
    if (!track || !slides.length) return;

    let currentIndex = 0;
    let currentX = 0;
    let dragging = false;
    let startX = 0;
    let startTranslate = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0; // px per ms
    let movedDist = 0;

    function stepSize() {
      const s0 = slides[0].getBoundingClientRect().width;
      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.gap) || 20;
      return s0 + gap;
    }

    function maxIndex() {
      const vis = Math.max(1, Math.floor(root.clientWidth / stepSize()));
      return Math.max(0, slides.length - vis);
    }

    function goTo(index, durationMs = 460) {
      const clamped = Math.max(0, Math.min(index, maxIndex()));
      currentIndex = clamped;
      currentX = -clamped * stepSize();
      track.style.transition = `transform ${durationMs}ms cubic-bezier(0.18, 1.08, 0.34, 1)`;
      track.style.transform = `translate3d(${currentX}px, 0, 0)`;
      if (dotsWrap) {
        dotsWrap.querySelectorAll('.flick-dot').forEach((d, i) => d.classList.toggle('active', i === clamped));
      }
    }

    // Build pagination dots
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      for (let i = 0; i <= maxIndex(); i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'flick-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(dot);
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

    track.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      movedDist = 0;
      startX = lastX = e.clientX;
      lastT = performance.now();
      velocity = 0;
      startTranslate = currentX;
      track.style.transition = 'none';
      track.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - startX;
      movedDist = Math.max(movedDist, Math.abs(dx));
      const dt = Math.max(1, now - lastT);
      velocity = 0.72 * ((e.clientX - lastX) / dt) + 0.28 * velocity;
      lastX = e.clientX;
      lastT = now;

      const minX = -maxIndex() * stepSize();
      let nextX = startTranslate + dx;
      // Soft rubber-band resistance at edges
      if (nextX > 0) nextX *= 0.35;
      if (nextX < minX) nextX = minX + (nextX - minX) * 0.35;
      currentX = nextX;
      track.style.transform = `translate3d(${currentX}px, 0, 0)`;
    }, { passive: true });

    window.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-dragging');
      // Project landing position using flick speed!
      const projected = currentX + velocity * 340;
      const targetIdx = Math.round(-projected / stepSize());
      const duration = Math.max(300, Math.min(620, 480 - Math.abs(velocity) * 140));
      goTo(targetIdx, duration);
    });

    // Prevent accidental click navigation when user flicked/dragged
    track.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', (e) => {
        if (movedDist > 8) e.preventDefault();
      });
    });

    window.addEventListener('resize', () => goTo(currentIndex, 180), { passive: true });
    goTo(0, 0);
  });
}

/* --------------------------------------------------------------------------
   6. TILT-SENSOR SPECULAR GLASS HIGHLIGHT (Gyroscope + Pointer Fallback)
   -------------------------------------------------------------------------- */
function initGlassTiltSensor() {
  const targets = document.querySelectorAll('[data-glass-tilt], .device-phone-3d');
  if (!targets.length) return;

  function applyHighlight(nx, ny) {
    // nx, ny in [-1, 1]
    const gx = 50 + nx * 42;
    const gy = 40 + ny * 38;
    const rx = (-ny * 7).toFixed(2);
    const ry = (nx * 8).toFixed(2);
    targets.forEach(el => {
      el.style.setProperty('--glare-x', `${gx.toFixed(1)}%`);
      el.style.setProperty('--glare-y', `${gy.toFixed(1)}%`);
      if (el.classList.contains('device-phone-3d')) {
        el.style.setProperty('--tilt-rx', `${rx}deg`);
        el.style.setProperty('--tilt-ry', `${ry}deg`);
      }
    });
  }

  let hasGyro = false;
  window.addEventListener('deviceorientation', (e) => {
    if (e.gamma === null || e.beta === null) return;
    hasGyro = true;
    const nx = Math.max(-1, Math.min(1, e.gamma / 30));
    const ny = Math.max(-1, Math.min(1, (e.beta - 35) / 35));
    applyHighlight(nx, ny);
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (hasGyro && e.pointerType === 'touch') return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    applyHighlight(nx, ny);
  }, { passive: true });
}

/* --------------------------------------------------------------------------
   7. LIGHTWEIGHT PARTICLE CANVAS
   -------------------------------------------------------------------------- */
function initHero3DCanvas() {
  const canvas = document.getElementById('hero-3d-canvas');
  if (!canvas) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.innerWidth < 768) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0, height = 0, particles = [], rafId = null, running = true;
  const mouse = { x: 0, y: 0 };

  function resize() {
    const parent = canvas.parentElement;
    width = canvas.width = (parent && parent.offsetWidth) || 460;
    height = canvas.height = (parent && parent.offsetHeight) || 460;
    const count = Math.min(Math.max(Math.floor((width * height) / 15000), 20), 34);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2 + 1.3,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      z: (Math.random() * 2 - 1) * 0.45,
      gold: Math.random() > 0.42
    }));
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 22;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 22;
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running && !rafId) loop();
  });

  function loop() {
    if (!running) { rafId = null; return; }
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;
      const px = p.x + mouse.x * p.z, py = p.y + mouse.y * p.z;
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d2 = (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
        if (d2 < 10500) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(196, 147, 46, ${(1 - Math.sqrt(d2) / 102) * 0.2})`;
          ctx.lineWidth = 1;
          ctx.moveTo(px, py);
          ctx.lineTo(q.x + mouse.x * q.z, q.y + mouse.y * q.z);
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold ? 'rgba(196, 147, 46, 0.52)' : 'rgba(29, 78, 216, 0.42)';
      ctx.fill();
    }
    rafId = requestAnimationFrame(loop);
  }

  resize();
  loop();
}

/* --------------------------------------------------------------------------
   8. INTERACTIVE PHONE SIMULATOR
   -------------------------------------------------------------------------- */
function initPhoneSimulator() {
  const items = document.querySelectorAll('.phone-nav-item');
  const balanceEl = document.getElementById('phoneBalance');
  const growthEl = document.getElementById('phoneGrowth');
  const chartPath = document.getElementById('phoneChartPath');
  const chartArea = document.getElementById('phoneChartArea');
  if (!items.length) return;

  const data = {
    markets: { balance: '₹ 2,45,890.00', growth: '+14.85% Today (Bullish)', path: 'M 0 60 Q 50 10, 100 40 T 200 20 T 300 5', area: 'M 0 60 Q 50 10, 100 40 T 200 20 T 300 5 L 300 80 L 0 80 Z' },
    portfolio: { balance: '₹ 8,12,450.50', growth: '+28.40% Virtual P&L', path: 'M 0 50 Q 70 80, 140 30 T 240 10 T 300 15', area: 'M 0 50 Q 70 80, 140 30 T 240 10 T 300 15 L 300 80 L 0 80 Z' },
    algo: { balance: '₹ 54,200.00', growth: 'Demo Strategy Active', path: 'M 0 70 Q 60 30, 120 50 T 220 15 T 300 2', area: 'M 0 70 Q 60 30, 120 50 T 220 15 T 300 2 L 300 80 L 0 80 Z' },
    wallet: { balance: '₹ 1,50,000.00', growth: '100% Virtual Coins', path: 'M 0 40 Q 80 20, 150 45 T 250 25 T 300 30', area: 'M 0 40 Q 80 20, 150 45 T 250 25 T 300 30 L 300 80 L 0 80 Z' }
  };

  items.forEach(item => {
    item.addEventListener('click', () => {
      items.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      const d = data[item.getAttribute('data-tab')];
      if (!d) return;
      if (balanceEl) balanceEl.textContent = d.balance;
      if (growthEl) growthEl.innerHTML = `<i class="fas fa-arrow-trend-up"></i> ${d.growth}`;
      if (chartPath) chartPath.setAttribute('d', d.path);
      if (chartArea) chartArea.setAttribute('d', d.area);
    });
  });

  const stockNifty = document.getElementById('stockNifty');
  if (stockNifty) {
    setInterval(() => {
      if (document.hidden) return;
      const newPrice = (25420.5 + (Math.random() - 0.48) * 18).toFixed(2);
      stockNifty.textContent = '₹' + Number(newPrice).toLocaleString('en-IN');
    }, 2800);
  }
}

/* --------------------------------------------------------------------------
   9. ANIMATED STAT COUNTERS & CONTACT FORM
   -------------------------------------------------------------------------- */
function initStatsCounters() {
  const counters = document.querySelectorAll('.stat-counter');
  if (!counters.length) return;
  const run = (el) => {
    const raw = el.getAttribute('data-target') || '0';
    const target = parseFloat(raw);
    const decimals = raw.includes('.') ? raw.split('.')[1].length : 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / 850, 1);
      el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals) + suffix;
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => { if (en.isIntersecting) { run(en.target); obs.unobserve(en.target); } });
    }, { threshold: 0.3 });
    counters.forEach(c => io.observe(c));
  } else counters.forEach(run);
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  const alertBox = document.getElementById('formResponse');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = (document.getElementById('name')?.value || '').trim();
    const email = (document.getElementById('email')?.value || '').trim();
    const service = (document.getElementById('service')?.value || '').trim();
    const message = (document.getElementById('message')?.value || '').trim();
    const safeName = name.replace(/[<>]/g, '');
    const mailtoUrl = `mailto:official@aviraajdigitech.com?subject=${encodeURIComponent('Inquiry from ' + name + ' - ' + service)}&body=${encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\nService: ' + service + '\n\nMessage:\n' + message)}`;
    if (alertBox) {
      alertBox.style.display = 'block';
      alertBox.innerHTML = `<div style="background: rgba(4, 120, 87, 0.1); border: 1px solid #047857; color: #065F46; padding: 1rem; border-radius: 12px; margin-top: 1rem; font-size: 0.92rem;"><strong>Thank you, ${safeName}!</strong> Opening your email app to send to <b>official@aviraajdigitech.com</b>.</div>`;
    }
    setTimeout(() => { window.location.href = mailtoUrl; }, 550);
  });
}
