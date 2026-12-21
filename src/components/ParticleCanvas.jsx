import { useEffect, useRef } from 'react';

/**
 * Lightweight 2D canvas overlay rendering drifting golden citrus dust
 * and luminous amber bokeh motes behind the hero & pinned scroll sequence.
 */
export default function ParticleCanvas({ reducedMotion = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = width < 768 ? 34 : 68;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 2.8,
      vx: (Math.random() - 0.5) * 0.24,
      vy: -0.18 - Math.random() * 0.42,
      alpha: 0.16 + Math.random() * 0.48,
      hue: 28 + Math.random() * 20,
      pulse: Math.random() * Math.PI * 2,
      blur: Math.random() > 0.72,
    }));

    const drawFrame = (t) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (!reducedMotion) {
          p.x += p.vx + Math.sin(t * 0.0007 + p.pulse) * 0.12;
          p.y += p.vy;
          if (p.y < -20) {
            p.y = height + 20;
            p.x = Math.random() * width;
          }
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
        }
        const twinkle = reducedMotion ? 1 : 0.72 + Math.sin(t * 0.002 + p.pulse) * 0.28;
        const a = p.alpha * twinkle;

        const rad = p.blur ? p.r * 3.2 : p.r * 1.4;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
        grad.addColorStop(0, `hsla(${p.hue}, 100%, 72%, ${a})`);
        grad.addColorStop(0.45, `hsla(${p.hue - 4}, 98%, 54%, ${a * 0.48})`);
        grad.addColorStop(1, `hsla(${p.hue - 6}, 95%, 45%, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    if (reducedMotion) {
      drawFrame(0);
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="particles-overlay" aria-hidden="true" />;
}
