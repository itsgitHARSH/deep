/* ============================
   MAIN ORCHESTRATOR
   Boot sequence: preloader → smooth scroll → all effects
   ============================ */

(function () {
  'use strict';

  /* ---- PRELOADER ---- */
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.querySelector('.preloader-bar');
  const preloaderCount = document.querySelector('.preloader-count');
  let loadProgress = 0;

  function simulateLoad() {
    const interval = setInterval(() => {
      loadProgress += Math.random() * 18;
      if (loadProgress >= 100) {
        loadProgress = 100;
        clearInterval(interval);
        setTimeout(hidePreloader, 300);
      }
      if (preloaderBar) preloaderBar.style.width = loadProgress + '%';
      if (preloaderCount) preloaderCount.textContent = Math.round(loadProgress) + '%';
    }, 80);
  }

  function hidePreloader() {
    if (!preloader) return;
    preloader.style.transition = 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    preloader.style.opacity = '0';
    setTimeout(() => {
      preloader.style.display = 'none';
      // Boot everything after preloader
      bootSite();
    }, 600);
  }

  window.addEventListener('DOMContentLoaded', simulateLoad);

  /* ---- BOOT SEQUENCE ---- */
  function bootSite() {
    // 1. Smooth Scroll
    SmoothScroll.init();

    // 2. Cursor
    Cursor.init();

    // 3. WebGL / Canvas effects
    WebGLEffects.init();

    // 4. Parallax & scroll effects
    ParallaxSystem.init();

    // 5. Text reveal
    TextReveal.init();

    // 6. Nav scroll state
    initNav();

    // 7. Scroll-to links
    initScrollLinks();

    // 8. Form UX
    initForm();

    // 9. Ticker duplication (for seamless loop)
    initTicker();

    // 10. Tech marquee duplication
    initMarquees();
  }

  /* ---- NAV ---- */
  function initNav() {
    const nav = document.getElementById('nav');
    if (!nav) return;

    SmoothScroll.on(({ scroll }) => {
      if (scroll > 60) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    });
  }

  /* ---- SCROLL LINKS ---- */
  function initScrollLinks() {
    document.querySelectorAll('[data-scroll-to]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const target = el.dataset.scrollTo;
        SmoothScroll.scrollTo(target, { offset: -80 });
      });
    });
  }

  /* ---- TICKER CLONE ---- */
  function initTicker() {
    const track = document.querySelector('.ticker-track');
    if (!track) return;
    const clone = track.cloneNode(true);
    track.parentElement.appendChild(clone);
  }

  /* ---- MARQUEES CLONE ---- */
  function initMarquees() {
    document.querySelectorAll('.tech-marquee').forEach(marquee => {
      const clone = marquee.cloneNode(true);
      marquee.parentElement.appendChild(clone);
    });
  }

  /* ---- FORM UX ---- */
  function initForm() {
    const form = document.querySelector('.contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('.form-submit');
      const original = btn.textContent;
      btn.textContent = 'Sending...';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = '✓ Sent! We\'ll be in touch.';
        btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        setTimeout(() => {
          btn.textContent = original;
          btn.disabled = false;
          btn.style.background = '';
          form.reset();
        }, 3000);
      }, 1500);
    });

    // Label float animation
    form.querySelectorAll('.form-input').forEach(input => {
      input.addEventListener('focus', () => {
        input.parentElement.classList.add('focused');
      });
      input.addEventListener('blur', () => {
        input.parentElement.classList.remove('focused');
      });
    });
  }

})();