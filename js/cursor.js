/* ============================
   CURSOR MODULE
   High-performance custom cursor with LERP trailing,
   state morphing, and magnetic button effect.
   ============================ */

const Cursor = (() => {
  let dot, ring;
  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  let rafId = null;
  const LERP = 0.12; // ring follow speed

  function init() {
    dot = document.getElementById('cursor-dot');
    ring = document.getElementById('cursor-ring');
    if (!dot || !ring) return;

    // Move dot instantly
    document.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    });

    // State: hover on interactive elements
    setupHoverStates();

    // Magnetic buttons
    setupMagnetic();

    // Start animation loop
    tick();
  }

  function onMouseMove(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    // Dot follows instantly (via transform directly for no jank)
    dot.style.transform = `translate(${mouseX - 3}px, ${mouseY - 3}px)`;
  }

  function tick() {
    // LERP ring toward cursor
    ringX += (mouseX - ringX) * LERP;
    ringY += (mouseY - ringY) * LERP;

    ring.style.transform = `translate(${ringX - 18}px, ${ringY - 18}px)`;

    rafId = requestAnimationFrame(tick);
  }

  function setupHoverStates() {
    // On buttons / nav cta
    const hoverTargets = document.querySelectorAll(
      '.btn-primary, .btn-secondary, .nav-cta, .form-submit'
    );
    hoverTargets.forEach(el => {
      el.addEventListener('mouseenter', () => {
        dot.classList.add('hover');
        ring.classList.add('hover');
      });
      el.addEventListener('mouseleave', () => {
        dot.classList.remove('hover');
        ring.classList.remove('hover');
      });
    });

    // On links / cards
    const linkTargets = document.querySelectorAll(
      'a:not(.nav-cta), .portfolio-card, .service-card, .testimonial-card, .bento-card'
    );
    linkTargets.forEach(el => {
      el.addEventListener('mouseenter', () => {
        dot.classList.add('link-hover');
        ring.classList.add('link-hover');
      });
      el.addEventListener('mouseleave', () => {
        dot.classList.remove('link-hover');
        ring.classList.remove('link-hover');
      });
    });
  }

  function setupMagnetic() {
    const magnetics = document.querySelectorAll('[data-magnetic]');
    magnetics.forEach(el => {
      const strength = parseFloat(el.dataset.magnetic) || 0.4;

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) * strength;
        const dy = (e.clientY - cy) * strength;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });

      el.addEventListener('mouseleave', () => {
        // Spring back
        el.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
        el.style.transform = 'translate(0, 0)';
        setTimeout(() => {
          el.style.transition = '';
        }, 500);
      });

      el.addEventListener('mouseenter', () => {
        el.style.transition = 'transform 0.1s linear';
      });
    });
  }

  function destroy() {
    if (rafId) cancelAnimationFrame(rafId);
  }

  return { init, destroy };
})();