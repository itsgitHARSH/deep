/* ============================
   PARALLAX & SCROLL EFFECTS MODULE
   Covers: parallax depth, velocity-based skew,
   counter animations, scroll-bound transforms.
   ============================ */

const ParallaxSystem = (() => {
  let scrollY = 0;
  let velocity = 0;
  let prevScroll = 0;
  let rafId = null;
  let parallaxEls = [];
  let velocityEls = [];
  let countersDone = new Set();

  function init() {
    // Collect parallax elements
    document.querySelectorAll('[data-parallax]').forEach(el => {
      parallaxEls.push({
        el,
        speed: parseFloat(el.dataset.parallax) || 0.3,
        startY: el.getBoundingClientRect().top + window.scrollY,
      });
    });

    // Velocity / skew elements
    document.querySelectorAll('[data-velocity-skew]').forEach(el => {
      velocityEls.push({ el });
    });

    // Subscribe to smooth scroll
    if (window.SmoothScroll) {
      SmoothScroll.on(({ scroll, velocity: vel }) => {
        scrollY = scroll;
        velocity = vel;
        updateParallax();
        updateVelocitySkew();
        checkCounters();
      });
    } else {
      // Fallback to native scroll
      window.addEventListener('scroll', () => {
        scrollY = window.scrollY;
        velocity = scrollY - prevScroll;
        prevScroll = scrollY;
        updateParallax();
        updateVelocitySkew();
        checkCounters();
      }, { passive: true });
    }

    // Service card mouse tracking
    setupCardMouseTrack();

    // Direction-aware hover buttons
    setupDirectionAwareHover();

    // Bento grid spotlight
    setupBentoSpotlight();
  }

  function updateParallax() {
    const vh = window.innerHeight;
    parallaxEls.forEach(({ el, speed }) => {
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const offset = (center - vh / 2) * speed;
      el.style.transform = `translate3d(0, ${offset}px, 0)`;
    });
  }

  function updateVelocitySkew() {
    const skewAmount = Math.min(Math.abs(velocity) * 0.25, 8);
    const sign = velocity > 0 ? -1 : 1;
    velocityEls.forEach(({ el }) => {
      el.style.transform = `skewY(${sign * skewAmount}deg)`;
    });
  }

  function checkCounters() {
    document.querySelectorAll('[data-counter]').forEach(el => {
      if (countersDone.has(el)) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9) {
        countersDone.add(el);
        animateCounter(el);
      }
    });
  }

  function animateCounter(el) {
    const target = parseFloat(el.dataset.counter);
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const start = performance.now();
    const isFloat = el.dataset.float !== undefined;

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out expo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = target * eased;
      el.textContent = (isFloat ? current.toFixed(1) : Math.round(current)) + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  function setupCardMouseTrack() {
    document.querySelectorAll('.service-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', `${x}%`);
        card.style.setProperty('--my', `${y}%`);
      });
    });
  }

  function setupDirectionAwareHover() {
    document.querySelectorAll('.da-btn').forEach(btn => {
      let fill = btn.querySelector('.da-btn-fill');
      if (!fill) {
        fill = document.createElement('div');
        fill.className = 'da-btn-fill';
        btn.appendChild(fill);
      }

      btn.addEventListener('mouseenter', (e) => {
        const dir = getDirection(e, btn);
        const origin = getOriginFromDir(dir);
        fill.style.transform = `translate(${origin.x}%, ${origin.y}%)`;
        fill.style.transition = 'none';
        // Force reflow
        fill.offsetHeight;
        fill.style.transition = 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)';
        fill.style.transform = 'translate(0%, 0%)';
      });

      btn.addEventListener('mouseleave', (e) => {
        const dir = getDirection(e, btn);
        const exit = getOriginFromDir(dir);
        fill.style.transition = 'transform 0.35s cubic-bezier(0.65, 0, 0.35, 1)';
        fill.style.transform = `translate(${exit.x}%, ${exit.y}%)`;
      });
    });
  }

  function getDirection(e, el) {
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const angle = Math.atan2(y, x) * (180 / Math.PI);
    if (angle > -45 && angle <= 45) return 'right';
    if (angle > 45 && angle <= 135) return 'bottom';
    if (angle > 135 || angle <= -135) return 'left';
    return 'top';
  }

  function getOriginFromDir(dir) {
    const map = {
      top: { x: 0, y: -110 },
      bottom: { x: 0, y: 110 },
      left: { x: -110, y: 0 },
      right: { x: 110, y: 0 },
    };
    return map[dir] || { x: 0, y: -110 };
  }

  function setupBentoSpotlight() {
    document.querySelectorAll('.bento-card').forEach(card => {
      let spotlight = card.querySelector('.bento-spotlight');
      if (!spotlight) {
        spotlight = document.createElement('div');
        spotlight.className = 'bento-spotlight';
        card.appendChild(spotlight);
      }

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  return { init };
})();