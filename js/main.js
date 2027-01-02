/* ==========================================================================
   AVIRAAJ DIGITECH - LIGHTWEIGHT INTERACTIVE SCRIPT
   Fast, passive-listener Vanilla JS with reduced-motion support,
   portfolio category filtering, smooth counters, and phone preview.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initPortfolioFilter();
  initHero3DCanvas();
  initPhoneSimulator();
  initStatsCounters();
  initContactForm();
});

/* --------------------------------------------------------------------------
   1. NAVBAR SCROLL & MOBILE TOGGLE
   -------------------------------------------------------------------------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  if (navbar) {
    const onScroll = () => {
      if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
      } else if (!navbar.dataset.alwaysScrolled) {
        navbar.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      const icon = mobileToggle.querySelector('i');
      if (icon) icon.className = isOpen ? 'fas fa-times' : 'fas fa-bars';
    });

    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        const icon = mobileToggle.querySelector('i');
        if (icon) icon.className = 'fas fa-bars';
      });
    });
  }
}

/* --------------------------------------------------------------------------
   2. PORTFOLIO & BLOG CATEGORY FILTER
   -------------------------------------------------------------------------- */
function initPortfolioFilter() {
  const filterBars = document.querySelectorAll('[data-filter-bar]');
  filterBars.forEach(bar => {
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
          const match = filter === 'all' || cats.includes(filter);
          item.classList.toggle('hidden-filter', !match);
        });
      });
    });
  });
}

/* --------------------------------------------------------------------------
   3. LIGHTWEIGHT HERO PARTICLE CANVAS (No shadowBlur, auto-pause hidden tab)
   -------------------------------------------------------------------------- */
function initHero3DCanvas() {
  const canvas = document.getElementById('hero-3d-canvas');
  if (!canvas) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.innerWidth < 768) return; // Keep mobile CPU/battery silky fast

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  let rafId = null;
  let running = true;
  const mouse = { targetX: 0, targetY: 0 };

  function resize() {
    const parent = canvas.parentElement;
    width = canvas.width = (parent && parent.offsetWidth) || 460;
    height = canvas.height = (parent && parent.offsetHeight) || 460;
    const count = Math.min(Math.max(Math.floor((width * height) / 14000), 22), 38);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.2 + 1.4,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      z: (Math.random() * 2 - 1) * 0.5,
      gold: Math.random() > 0.38
    }));
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('mousemove', (e) => {
    mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 24;
    mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 24;
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running && !rafId) loop();
  });

  function loop() {
    if (!running) {
      rafId = null;
      return;
    }
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      const px = p.x + mouse.targetX * p.z;
      const py = p.y + mouse.targetY * p.z;

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 11000) {
          const alpha = (1 - Math.sqrt(d2) / 105) * 0.22;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(212, 175, 55, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.moveTo(px, py);
          ctx.lineTo(q.x + mouse.targetX * q.z, q.y + mouse.targetY * q.z);
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold ? 'rgba(212, 175, 55, 0.55)' : 'rgba(2, 132, 199, 0.45)';
      ctx.fill();
    }

    rafId = requestAnimationFrame(loop);
  }

  resize();
  loop();
}

/* --------------------------------------------------------------------------
   4. INTERACTIVE PHONE SIMULATOR
   -------------------------------------------------------------------------- */
function initPhoneSimulator() {
  const phoneNavItems = document.querySelectorAll('.phone-nav-item');
  const balanceEl = document.getElementById('phoneBalance');
  const growthEl = document.getElementById('phoneGrowth');
  const chartPath = document.getElementById('phoneChartPath');
  const chartArea = document.getElementById('phoneChartArea');

  if (!phoneNavItems.length) return;

  const tabData = {
    markets: {
      balance: '₹ 2,45,890.00',
      growth: '+14.85% Today (Bullish)',
      path: 'M 0 60 Q 50 10, 100 40 T 200 20 T 300 5',
      area: 'M 0 60 Q 50 10, 100 40 T 200 20 T 300 5 L 300 80 L 0 80 Z'
    },
    portfolio: {
      balance: '₹ 8,12,450.50',
      growth: '+28.40% Virtual P&L',
      path: 'M 0 50 Q 70 80, 140 30 T 240 10 T 300 15',
      area: 'M 0 50 Q 70 80, 140 30 T 240 10 T 300 15 L 300 80 L 0 80 Z'
    },
    algo: {
      balance: '₹ 54,200.00',
      growth: 'Demo Strategy Active',
      path: 'M 0 70 Q 60 30, 120 50 T 220 15 T 300 2',
      area: 'M 0 70 Q 60 30, 120 50 T 220 15 T 300 2 L 300 80 L 0 80 Z'
    },
    wallet: {
      balance: '₹ 1,50,000.00',
      growth: '100% Virtual Coins',
      path: 'M 0 40 Q 80 20, 150 45 T 250 25 T 300 30',
      area: 'M 0 40 Q 80 20, 150 45 T 250 25 T 300 30 L 300 80 L 0 80 Z'
    }
  };

  phoneNavItems.forEach(item => {
    item.addEventListener('click', () => {
      phoneNavItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      const d = tabData[item.getAttribute('data-tab')];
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
   5. ANIMATED STAT COUNTERS (IntersectionObserver + Decimal Support)
   -------------------------------------------------------------------------- */
function initStatsCounters() {
  const counters = document.querySelectorAll('.stat-counter');
  if (!counters.length) return;

  const animate = (el) => {
    const raw = el.getAttribute('data-target') || '0';
    const target = parseFloat(raw);
    const decimals = raw.includes('.') ? raw.split('.')[1].length : 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const start = performance.now();
    const duration = 900;

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = target * eased;
      el.textContent = val.toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals) + suffix;
    }
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    counters.forEach(c => io.observe(c));
  } else {
    counters.forEach(animate);
  }
}

/* --------------------------------------------------------------------------
   6. CONTACT FORM HANDLER (Fixed email -> official@aviraajdigitech.com)
   -------------------------------------------------------------------------- */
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
      alertBox.innerHTML = `
        <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid #10B981; color: #065F46; padding: 1rem; border-radius: 12px; margin-top: 1rem; font-size: 0.92rem;">
          <strong>Thank you, ${safeName}!</strong> Opening your email app to send your message directly to <b>official@aviraajdigitech.com</b>.
        </div>
      `;
    }

    setTimeout(() => {
      window.location.href = mailtoUrl;
    }, 600);
  });
}
