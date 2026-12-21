import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Sparkles } from 'lucide-react';
import { SCROLL_STAGES } from '../data/products';
import { OrangeJuiceScene } from '../three/OrangeJuiceScene';
import ParticleCanvas from './ParticleCanvas';

gsap.registerPlugin(ScrollTrigger);

/**
 * Helper to interpolate warm obsidian -> amber -> golden studio lighting
 * CSS custom properties matching the exact lighting swings of the reference video.
 */
function interpolateBackdrop(p, backdropEl) {
  if (!backdropEl) return;

  // Color keyframe stops mirroring the reference video:
  // 0.00 = noir dark dip, 0.14 = warm golden amber, 0.48 = rich studio gold macro,
  // 0.65 = deep obsidian-amber spotlight on cap launch, 0.96 = luminous golden cream-amber
  const glowR = Math.round(
    p < 0.16 ? 70 + (p / 0.16) * 165 :
    p < 0.54 ? 235 - ((p - 0.16) / 0.38) * 10 :
    p < 0.68 ? 225 - ((p - 0.54) / 0.14) * 55 :
    170 + ((p - 0.68) / 0.32) * 80
  );
  const glowG = Math.round(
    p < 0.16 ? 32 + (p / 0.16) * 95 :
    p < 0.54 ? 127 + ((p - 0.16) / 0.38) * 16 :
    p < 0.68 ? 143 - ((p - 0.54) / 0.14) * 68 :
    75 + ((p - 0.68) / 0.32) * 82
  );
  const glowB = Math.round(
    p < 0.16 ? 8 + (p / 0.16) * 16 :
    p < 0.54 ? 24 + ((p - 0.16) / 0.38) * 14 :
    p < 0.68 ? 38 - ((p - 0.54) / 0.14) * 28 :
    10 + ((p - 0.68) / 0.32) * 44
  );

  const glowAlpha = (
    p < 0.16 ? 0.34 + (p / 0.16) * 0.32 :
    p < 0.54 ? 0.66 :
    p < 0.68 ? 0.44 :
    0.44 + ((p - 0.68) / 0.32) * 0.32
  ).toFixed(3);

  const edgeLuma = p < 0.14 ? 4 : p < 0.54 ? 26 : p < 0.76 ? 8 : 34;
  const smokeAlpha = p < 0.54 ? 0.58 : p < 0.80 ? 0.72 : 0.42;

  backdropEl.style.setProperty('--stage-glow', `rgba(${glowR}, ${glowG}, ${glowB}, ${glowAlpha})`);
  backdropEl.style.setProperty('--stage-mid', `rgba(${Math.round(glowR * 0.48)}, ${Math.round(glowG * 0.42)}, ${Math.round(glowB * 0.25)}, 0.58)`);
  backdropEl.style.setProperty('--stage-edge', `rgb(${edgeLuma}, ${Math.round(edgeLuma * 0.55)}, ${Math.round(edgeLuma * 0.2)})`);
  backdropEl.style.setProperty('--stage-top', `rgb(${Math.round(edgeLuma * 0.65)}, ${Math.round(edgeLuma * 0.35)}, ${Math.round(edgeLuma * 0.12)})`);
  backdropEl.style.setProperty('--stage-bottom', `rgb(${Math.round(edgeLuma * 0.45)}, ${Math.round(edgeLuma * 0.22)}, ${Math.round(edgeLuma * 0.08)})`);
  backdropEl.style.setProperty('--smoke-opacity', smokeAlpha.toFixed(2));
}

export default function HeroAndScrollStage({ onExploreClick, reducedMotion }) {
  const experienceRef = useRef(null);
  const canvasRef = useRef(null);
  const backdropRef = useRef(null);
  const revealSectionRef = useRef(null);
  const stageCardsRef = useRef([]);
  const railFillRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [stageVisible, setStageVisible] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const experienceEl = experienceRef.current;
    const canvasEl = canvasRef.current;
    const revealEl = revealSectionRef.current;
    if (!experienceEl || !canvasEl || !revealEl) return;

    let scene = null;
    try {
      scene = new OrangeJuiceScene(canvasEl, {
        isMobile: window.innerWidth < 768,
        reducedMotion,
      });
      scene.setSliceImageTexture('/images/orange-slice.png');
    } catch (err) {
      console.warn('WebGL unavailable, falling back to studio imagery:', err);
      setWebglFailed(true);
    }

    let rafId = 0;
    const renderLoop = () => {
      if (scene) scene.render();
      rafId = requestAnimationFrame(renderLoop);
    };
    if (scene) rafId = requestAnimationFrame(renderLoop);

    const onResize = () => {
      if (scene) scene.resize();
    };
    const onPointerMove = (e) => {
      if (!scene || reducedMotion) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      scene.setPointer(nx, ny);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Initialize stage lighting
    interpolateBackdrop(0.14, backdropRef.current);

    // Reliably keep 3D stage visible whenever user is above the opaque editorial sections
    const updateStageVisibility = () => {
      const edEl = document.querySelector('.editorial-flow');
      if (!edEl) {
        setStageVisible(true);
        return;
      }
      const rect = edEl.getBoundingClientRect();
      setStageVisible(rect.top > -40);
    };
    updateStageVisibility();
    window.addEventListener('scroll', updateStageVisibility, { passive: true });
    window.addEventListener('resize', updateStageVisibility, { passive: true });

    // Master GSAP context for Hero entrance + Pinned ScrollTrigger Choreography
    const ctx = gsap.context(() => {
      // Hero cinematic entrance animations
      if (!reducedMotion) {
        gsap.from('.hero-anim', {
          y: 34,
          opacity: 0,
          duration: 1.05,
          stagger: 0.12,
          ease: 'power3.out',
          delay: 0.15,
          clearProps: 'transform',
        });
      }

      // Gently fade hero text out as user begins scrolling into pinned 3D stage
      gsap.to('.hero-content', {
        y: -48,
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: '75% top',
          scrub: true,
        },
      });

      // Master pinned scroll-based 3D choreography (~420% viewport height runway)
      const isMobile = window.innerWidth < 768;
      const runDistance = isMobile ? '+=340%' : '+=440%';

      const masterST = ScrollTrigger.create({
        trigger: revealEl,
        start: 'top top',
        end: runDistance,
        pin: true,
        scrub: 0.85,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          if (scene) scene.setScrollProgress(p);
          interpolateBackdrop(p, backdropRef.current);

          if (railFillRef.current) {
            railFillRef.current.style.transform = `scaleY(${p})`;
          }

          // Update visible HUD stage card matching current scroll beat
          let current = 0;
          SCROLL_STAGES.forEach((stage, idx) => {
            const [s, e] = stage.range;
            if (p >= s - 0.02) current = idx;

            const cardEl = stageCardsRef.current[idx];
            if (!cardEl) return;
            const fadeIn = Math.min(1, Math.max(0, (p - s + 0.02) / 0.055));
            const fadeOut = idx === SCROLL_STAGES.length - 1
              ? 1
              : Math.min(1, Math.max(0, (e + 0.025 - p) / 0.055));
            const alpha = Math.min(fadeIn, fadeOut);
            const yShift = (1 - fadeIn) * 28 - (1 - fadeOut) * 22;
            cardEl.style.opacity = alpha.toFixed(3);
            cardEl.style.transform =
              window.innerWidth <= 900
                ? `translate(-50%, ${yShift}px)`
                : `translateY(calc(-50% + ${yShift}px))`;
          });
          setActiveIndex((prev) => (prev !== current ? current : prev));
        },
      });

      // Slight subtle entrance progression during hero scroll before pin kicks in
      ScrollTrigger.create({
        trigger: '.hero-section',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          if (scene && masterST.progress === 0) {
            const heroP = 0.08 + self.progress * 0.1;
            scene.setScrollProgress(heroP);
            interpolateBackdrop(heroP, backdropRef.current);
          }
        },
      });

      // Refresh after fonts settle so pin offsets are exact
      if (document.fonts?.ready) {
        document.fonts.ready.then(() => {
          ScrollTrigger.refresh();
          updateStageVisibility();
        });
      }
    }, experienceEl);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('resize', updateStageVisibility);
      window.removeEventListener('scroll', updateStageVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      ctx.revert();
      if (scene) scene.dispose();
    };
  }, [reducedMotion]);

  return (
    <div ref={experienceRef} className="cinema-experience">
      {/* FIXED FULL-VIEWPORT 3D CINEMA STAGE */}
      <div className={`stage-sticky-layer ${stageVisible ? '' : 'hidden'}`} aria-hidden="true">
        <div ref={backdropRef} className="studio-backdrop" />
        <div className="smoke-layer">
          <div className="smoke-wisp smoke-wisp-1" />
          <div className="smoke-wisp smoke-wisp-2" />
          <div className="smoke-wisp smoke-wisp-3" />
        </div>
        <ParticleCanvas reducedMotion={reducedMotion} />
        <div className="webgl-canvas-wrap">
          {!webglFailed ? (
            <canvas ref={canvasRef} />
          ) : (
            <img
              src="/images/showcase-500.jpg"
              alt="SOLÉA cold-pressed orange juice bottle"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                maxHeight: '86vh',
                margin: '7vh auto 0',
              }}
            />
          )}
        </div>
        <div className="stage-vignette" />
      </div>

      {/* SECTION 1: HERO */}
      <section id="hero" className="hero-section">
        <div className="hero-top-meta hero-anim">
          <span>Valencia Cold-Press · Harvest 2026</span>
          <span>39.4699° N · 0.3763° W</span>
        </div>

        <div className="hero-content">
          <div className="hero-title-block">
            <span className="eyebrow hero-anim">
              <Sparkles size={13} /> Single-Origin Citrus
            </span>
            <h1 className="hero-headline hero-anim">
              PURE
              <br />
              ORANGE.
              <span className="accent-line">
                PURE
                <br />
                ENERGY.
              </span>
            </h1>
          </div>

          <div className="hero-side-block hero-anim">
            <p className="hero-subtitle">
              Six whole sun-ripened Valencia oranges, cold-pressed at 2°C and sealed
              unfiltered in heavy flint glass. Nothing added. Nothing heated.
            </p>
            <div className="hero-cta-row">
              <button
                type="button"
                className="btn-primary"
                onClick={onExploreClick}
              >
                <span>Explore</span>
                <ArrowDownRight size={16} />
              </button>
              <a
                href="#reveal"
                className="btn-ghost"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#reveal')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Watch Film
              </a>
            </div>
          </div>
        </div>

        <div className="hero-bottom-bar hero-anim">
          <div className="scroll-indicator">
            <span className="scroll-line" />
            <span>Scroll to open the bottle</span>
          </div>
          <span>100% Cold-Pressed · 0g Added Sugar</span>
        </div>
      </section>

      {/* SECTION 2: PINNED 3D SCROLL REVEAL (mirrors reference video!) */}
      <section id="reveal" ref={revealSectionRef} className="scroll-reveal-section">
        <div className="reveal-hud">
          {SCROLL_STAGES.map((stage, idx) => (
            <article
              key={stage.id}
              ref={(el) => {
                stageCardsRef.current[idx] = el;
              }}
              className={`reveal-stage-card ${idx % 2 === 1 ? 'align-right' : ''}`}
            >
              <div>
                <span className="stage-index">{stage.index}</span>
                <span className="stage-kicker">{stage.kicker}</span>
              </div>
              <h2 className="stage-title">{stage.title}</h2>
              <p className="stage-copy">{stage.copy}</p>
            </article>
          ))}

          {/* Right-edge vertical scroll progress rail */}
          <div className="scroll-progress-rail" aria-hidden="true">
            <span className="rail-num">{SCROLL_STAGES[activeIndex]?.index}</span>
            <div className="rail-track">
              <div ref={railFillRef} className="rail-fill" />
            </div>
            <span className="rail-label">Scroll Film</span>
          </div>

          <div className="reveal-bottom-caption">
            <span className="live-pulse" />
            <span>{SCROLL_STAGES[activeIndex]?.kicker} · Scroll both directions</span>
          </div>
        </div>
      </section>
    </div>
  );
}
