/* ============================
   SMOOTH SCROLL MODULE (Lenis-inspired)
   Pure vanilla implementation — no external dep.
   Momentum + rubber-band + scroll velocity tracking.
   ============================ */

const SmoothScroll = (() => {
  let scrollY = 0;
  let targetY = 0;
  let velocity = 0;
  let prevScroll = 0;
  let rafId = null;
  const LERP = 0.085; // lower = smoother / more inertia
  const RUBBER_BAND_STRENGTH = 0.08;
  let maxScroll = 0;
  let subscribers = [];
  let isRunning = false;

  // The fake scroll surface
  let scrollEl = null;
  let contentEl = null;

  function init() {
    scrollEl = document.documentElement;
    contentEl = document.getElementById('smooth-content');
    if (!contentEl) return;

    // Lock native scroll
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';

    // Size the spacer to allow scroll
    resizeSurface();
    window.addEventListener('resize', debounce(resizeSurface, 100));

    // Listen to wheel events on the fixed wrapper
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    // Also support keyboard scroll
    window.addEventListener('keydown', onKeydown, { passive: false });

    isRunning = true;
    tick();
  }

  let touchStartY = 0;
  let touchDelta = 0;

  function onTouchStart(e) {
    touchStartY = e.touches[0].clientY;
    touchDelta = 0;
  }

  function onTouchMove(e) {
    const dy = touchStartY - e.touches[0].clientY;
    targetY = clamp(targetY + dy * 1.5, 0, maxScroll);
    touchStartY = e.touches[0].clientY;
    e.preventDefault();
  }

  function onTouchEnd() { }

  function onKeydown(e) {
    const keyScrollMap = {
      ArrowDown: 80,
      ArrowUp: -80,
      PageDown: window.innerHeight * 0.9,
      PageUp: -window.innerHeight * 0.9,
      Home: -Infinity,
      End: Infinity,
    };
    if (keyScrollMap[e.key] !== undefined) {
      e.preventDefault();
      targetY = clamp(targetY + keyScrollMap[e.key], 0, maxScroll);
    }
  }

  function onWheel(e) {
    e.preventDefault();
    let delta = e.deltaY;
    // Normalize
    if (e.deltaMode === 1) delta *= 28; // Firefox line mode
    if (e.deltaMode === 2) delta *= window.innerHeight;
    targetY = clamp(targetY + delta, 0, maxScroll);
  }

  function resizeSurface() {
    maxScroll = contentEl.scrollHeight - window.innerHeight;
    // Create or update scroll spacer
    let spacer = document.getElementById('scroll-spacer');
    if (!spacer) {
      spacer = document.createElement('div');
      spacer.id = 'scroll-spacer';
      spacer.style.cssText = `
        position: fixed; top: 0; left: 0; width: 1px; height: 1px; opacity: 0;
        pointer-events: none; z-index: -1;
      `;
      document.body.appendChild(spacer);
    }
  }

  function tick() {
    // Rubber band effect at boundaries
    let target = targetY;
    if (targetY < 0) {
      target = targetY * RUBBER_BAND_STRENGTH;
    } else if (targetY > maxScroll) {
      target = maxScroll + (targetY - maxScroll) * RUBBER_BAND_STRENGTH;
    }

    // LERP
    scrollY += (target - scrollY) * LERP;

    // Calculate velocity for skew effects
    velocity = scrollY - prevScroll;
    prevScroll = scrollY;

    // Snap to near zero
    if (Math.abs(velocity) < 0.01) velocity = 0;

    // Apply transform to content
    const rounded = Math.round(scrollY * 100) / 100;
    contentEl.style.transform = `translate3d(0, ${-rounded}px, 0)`;

    // Notify subscribers
    subscribers.forEach(fn => fn({
      scroll: rounded,
      velocity,
      progress: maxScroll > 0 ? rounded / maxScroll : 0
    }));

    if (isRunning) rafId = requestAnimationFrame(tick);
  }

  function on(fn) {
    subscribers.push(fn);
    return () => {
      subscribers = subscribers.filter(s => s !== fn);
    };
  }

  function scrollTo(target, options = {}) {
    const { duration = 1.2, offset = 0 } = options;
    let dest = 0;

    if (typeof target === 'number') {
      dest = target;
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      if (el) dest = el.getBoundingClientRect().top + scrollY + offset;
    } else if (target instanceof HTMLElement) {
      dest = target.getBoundingClientRect().top + scrollY + offset;
    }

    targetY = clamp(dest, 0, maxScroll);
  }

  function getScroll() {
    return scrollY;
  }

  function getVelocity() {
    return velocity;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function debounce(fn, delay) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), delay);
    };
  }

  function destroy() {
    isRunning = false;
    if (rafId) cancelAnimationFrame(rafId);
  }

  return { init, on, scrollTo, getScroll, getVelocity, destroy };
})();