import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TASTING_NOTES } from '../data/products';
import OrangeSliceCanvas from './OrangeSliceCanvas';

gsap.registerPlugin(ScrollTrigger);

export default function FreshIngredients({ ingredientsImage = null, reducedMotion }) {
  const [activeNoteId, setActiveNoteId] = useState(TASTING_NOTES[0].id);
  const sectionRef = useRef(null);

  const activeNote = TASTING_NOTES.find((n) => n.id === activeNoteId) || TASTING_NOTES[0];

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.ing-reveal', {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });

      gsap.to('.ing-parallax-slice', {
        y: -42,
        rotation: 26,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="ingredients" ref={sectionRef} className="ingredients-section">
      <div className="container">
        <div className="ingredients-grid">
          <div>
            <span className="eyebrow ing-reveal">Fresh Ingredients</span>
            <h2 className="section-heading ing-reveal">
              NATURE IN
              <br />
              <em>every drop</em>
            </h2>
            <p className="section-lead ing-reveal">
              We refuse concentrates, ascorbic fillers, and thermal shortcuts. Every
              bottle begins with coastal Valencia oranges harvested only once their
              natural sugars and blossom aromatics hit peak equilibrium.
            </p>

            <div className="tasting-tabs ing-reveal" role="tablist" aria-label="Ingredient highlights">
              {TASTING_NOTES.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  role="tab"
                  aria-selected={activeNoteId === note.id}
                  className={`tasting-chip ${activeNoteId === note.id ? 'active' : ''}`}
                  onClick={() => setActiveNoteId(note.id)}
                >
                  <span className="tasting-chip-stat">{note.stat}</span>
                  <span className="tasting-chip-label">{note.label}</span>
                </button>
              ))}
            </div>

            <div className="tasting-detail-panel ing-reveal" role="tabpanel">
              <strong style={{ color: '#ffd98a', fontWeight: 600 }}>{activeNote.label}: </strong>
              {activeNote.detail}
            </div>
          </div>

          <div className="ingredients-visual-wrap ing-reveal">
            <div className="ingredients-frame">
              {ingredientsImage ? (
                <img
                  src={ingredientsImage}
                  alt="Fresh Valencia oranges bursting with golden cold-pressed juice"
                  loading="lazy"
                />
              ) : (
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    display: 'grid',
                    placeItems: 'center',
                    background:
                      'radial-gradient(circle at 50% 48%, rgba(255,140,22,0.52) 0%, rgba(112,44,4,0.68) 48%, #0e0602 88%)',
                    overflow: 'hidden',
                  }}
                >
                  {/* Layered artistic citrus depth study */}
                  <div
                    className="ing-parallax-slice"
                    style={{
                      position: 'absolute',
                      width: '74%',
                      top: '12%',
                      left: '13%',
                      filter: 'drop-shadow(0 28px 55px rgba(0,0,0,0.65))',
                    }}
                  >
                    <OrangeSliceCanvas size={560} seed={1} style={{ width: '100%', height: 'auto' }} />
                  </div>
                  <div
                    className="ing-parallax-slice"
                    style={{
                      position: 'absolute',
                      width: '44%',
                      bottom: '-4%',
                      right: '-6%',
                      opacity: 0.9,
                      filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.65))',
                    }}
                  >
                    <OrangeSliceCanvas size={380} seed={3} style={{ width: '100%', height: 'auto' }} />
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      width: '32%',
                      top: '-4%',
                      left: '-8%',
                      opacity: 0.72,
                      filter: 'blur(1px)',
                    }}
                  >
                    <OrangeSliceCanvas size={300} seed={2} style={{ width: '100%', height: 'auto' }} />
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'radial-gradient(circle at 50% 50%, transparent 40%, rgba(9,4,1,0.55) 100%)',
                      pointerEvents: 'none',
                    }}
                  />
                </div>
              )}
            </div>

            <div className="floating-ingredient-badge">
              <div className="badge-big">{activeNote.stat}</div>
              <div className="badge-sub">{activeNote.statLabel}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
