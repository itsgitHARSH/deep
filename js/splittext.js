/* ============================
   SPLIT TEXT & SCROLL REVEALS MODULE
   Character-level, line-level text animations
   triggered by scroll via IntersectionObserver.
   ============================ */

const TextReveal = (() => {

  function splitChars(el) {
    const text = el.textContent;
    el.innerHTML = '';
    el.setAttribute('aria-label', text);
    text.split('').forEach((char) => {
      const wrap = document.createElement('span');
      wrap.className = 'char-wrap';
      const inner = document.createElement('span');
      inner.className = 'char';
      inner.textContent = char === ' ' ? '\u00A0' : char;
      wrap.appendChild(inner);
      el.appendChild(wrap);
    });
    return el.querySelectorAll('.char');
  }

  function splitLines(el) {
    const words = el.textContent.trim().split(' ');
    el.innerHTML = '';
    el.setAttribute('aria-label', words.join(' '));
    // Group into visual lines using a temp hidden element
    const lineWrap = document.createElement('span');
    lineWrap.className = 'line-wrap';
    const lineInner = document.createElement('span');
    lineInner.className = 'line-inner';
    lineInner.textContent = words.join(' ');
    lineWrap.appendChild(lineInner);
    el.appendChild(lineWrap);
    return el.querySelectorAll('.line-inner');
  }

  function animateChars(chars, delay = 0) {
    chars.forEach((char, i) => {
      char.style.transitionDelay = `${delay + i * 0.03}s`;
      char.style.transition = `transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)`;
      char.style.transform = 'translateY(0%)';
    });
  }

  function animateLines(lines, delay = 0) {
    lines.forEach((line, i) => {
      line.style.transitionDelay = `${delay + i * 0.1}s`;
      line.style.transition = `transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)`;
      line.style.transform = 'translateY(0%)';
    });
  }

  function init() {
    // Hero headline — char split
    const heroHeadlines = document.querySelectorAll('[data-split="chars"]');
    const heroLineEls = document.querySelectorAll('[data-split="lines"]');
    const fadeEls = document.querySelectorAll('[data-fade]');

    heroHeadlines.forEach(el => {
      const chars = splitChars(el);
      // Trigger immediately or on scroll
      if (el.dataset.immediate !== undefined) {
        requestAnimationFrame(() => {
          setTimeout(() => animateChars(chars, 0), parseInt(el.dataset.delay || 0));
        });
      } else {
        observeEl(el, () => animateChars(chars, 0));
      }
    });

    heroLineEls.forEach(el => {
      const lines = splitLines(el);
      const delay = parseFloat(el.dataset.delay || 0);
      if (el.dataset.immediate !== undefined) {
        requestAnimationFrame(() => {
          setTimeout(() => animateLines(lines, delay), 0);
        });
      } else {
        observeEl(el, () => animateLines(lines, delay));
      }
    });

    // Simple fade-up elements
    fadeEls.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(32px)';
      el.style.transition = `opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${el.dataset.delay || '0'}s, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${el.dataset.delay || '0'}s`;
      if (el.dataset.immediate !== undefined) {
        requestAnimationFrame(() => {
          setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
          }, 100);
        });
      } else {
        observeEl(el, () => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        });
      }
    });

    // Card stagger
    const cardGroups = document.querySelectorAll('[data-stagger]');
    cardGroups.forEach(group => {
      const cards = group.querySelectorAll('[data-stagger-item]');
      cards.forEach((card, i) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(40px)';
        card.style.transition = `opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.1}s, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.1}s`;
      });
      observeEl(group, () => {
        cards.forEach(card => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        });
      });
    });
  }

  function observeEl(el, cb, threshold = 0.15) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          cb();
          obs.unobserve(el);
        }
      });
    }, { threshold, rootMargin: '0px 0px -5% 0px' });
    obs.observe(el);
  }

  return { init, observeEl };
})();