/* ============================
   WEBGL / CANVAS EFFECTS MODULE
   1. Hero particle field (Canvas 2D — GPU composited)
   2. WebGL shader distortion on portfolio cards
   ============================ */

const WebGLEffects = (() => {

  /* ---- HERO PARTICLE FIELD ---- */
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [], mouse = { x: -999, y: -999 };
    const PARTICLE_COUNT = 80;
    const CONNECTION_DIST = 140;

    function resize() {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }, { passive: true });

    canvas.addEventListener('mouseleave', () => {
      mouse.x = -999; mouse.y = -999;
    });

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.radius = Math.random() * 2 + 0.5;
        this.alpha = Math.random() * 0.5 + 0.1;
        this.color = Math.random() > 0.5 ? '108,99,255' : '0,212,255';
      }
      update() {
        // Subtle mouse repulsion
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const force = (120 - dist) / 120 * 0.8;
          this.vx += (dx / dist) * force;
          this.vy += (dy / dist) * force;
        }
        // Dampen
        this.vx *= 0.995;
        this.vy *= 0.995;
        this.x += this.vx;
        this.y += this.vy;
        // Wrap
        if (this.x < 0) this.x = W;
        if (this.x > W) this.x = 0;
        if (this.y < 0) this.y = H;
        if (this.y > H) this.y = 0;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color}, ${this.alpha})`;
        ctx.fill();
      }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new Particle());
    }

    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECTION_DIST) {
            const alpha = (1 - dist / CONNECTION_DIST) * 0.12;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(108,99,255,${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    }

    let frameId;
    function loop() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => { p.update(); p.draw(); });
      drawConnections();
      frameId = requestAnimationFrame(loop);
    }
    loop();
  }

  /* ---- PORTFOLIO CARD CANVAS FX ---- */
  function initPortfolioCanvases() {
    document.querySelectorAll('.portfolio-img-placeholder canvas').forEach((canvas) => {
      const ctx = canvas.getContext('2d');
      let W, H;
      let t = 0;
      const hue = Math.floor(Math.random() * 60) + 220; // 220-280 (purple/blue range)

      function resize() {
        W = canvas.width = canvas.offsetWidth || 400;
        H = canvas.height = canvas.offsetHeight || 260;
      }
      resize();

      function draw() {
        t += 0.005;
        ctx.clearRect(0, 0, W, H);

        // Animated gradient background
        const grad = ctx.createRadialGradient(
          W * (0.3 + Math.sin(t) * 0.2),
          H * (0.5 + Math.cos(t * 0.7) * 0.3),
          0,
          W * 0.5,
          H * 0.5,
          W * 0.8
        );
        grad.addColorStop(0, `hsla(${hue}, 70%, 25%, 0.6)`);
        grad.addColorStop(0.5, `hsla(${hue + 40}, 60%, 10%, 0.4)`);
        grad.addColorStop(1, `hsla(240, 30%, 5%, 0.9)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Animated rings
        for (let i = 0; i < 3; i++) {
          const r = (W * 0.3) + Math.sin(t + i * 1.2) * 20;
          ctx.beginPath();
          ctx.arc(
            W * 0.5 + Math.cos(t * 0.5 + i) * 30,
            H * 0.5 + Math.sin(t * 0.3 + i) * 20,
            r, 0, Math.PI * 2
          );
          ctx.strokeStyle = `hsla(${hue}, 80%, 60%, ${0.05 + i * 0.02})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Floating dots
        for (let i = 0; i < 12; i++) {
          const x = W * (0.1 + (i / 12) * 0.8) + Math.sin(t * 0.8 + i) * 15;
          const y = H * 0.5 + Math.cos(t * 0.5 + i * 0.8) * H * 0.3;
          const alpha = 0.2 + Math.sin(t + i) * 0.15;
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${hue + 30}, 80%, 70%, ${alpha})`;
          ctx.fill();
        }

        requestAnimationFrame(draw);
      }
      draw();
    });
  }

  /* ---- NOISE CANVAS (Film Grain) ---- */
  function initNoise() {
    const canvas = document.getElementById('noise-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H;

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', () => {
      setTimeout(resize, 100);
    }, { passive: true });

    let frame = 0;
    function drawNoise() {
      frame++;
      // Only update every 3 frames for performance
      if (frame % 3 !== 0) {
        requestAnimationFrame(drawNoise);
        return;
      }

      const imageData = ctx.createImageData(W, H);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const noise = Math.random() * 255;
        data[i] = noise;
        data[i + 1] = noise;
        data[i + 2] = noise;
        data[i + 3] = 18; // Very subtle
      }
      ctx.putImageData(imageData, 0, 0);
      requestAnimationFrame(drawNoise);
    }
    drawNoise();
  }

  function init() {
    initHeroCanvas();
    initPortfolioCanvases();
    initNoise();
  }

  return { init };
})();