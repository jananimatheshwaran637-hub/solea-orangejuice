import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export default function FinalCTA({ onExploreJuice, reducedMotion }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.cta-anim', {
        y: 36,
        opacity: 0,
        duration: 0.95,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });

      gsap.to('.cta-slice-left', {
        y: -50,
        rotation: 28,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.cta-slice-right', {
        y: 45,
        rotation: -32,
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
    <section ref={sectionRef} className="cta-section">
      <img
        src="/images/orange-slice.png"
        alt=""
        aria-hidden="true"
        className="cta-slice-deco cta-slice-left"
        loading="lazy"
      />
      <img
        src="/images/orange-slice.png"
        alt=""
        aria-hidden="true"
        className="cta-slice-deco cta-slice-right"
        loading="lazy"
      />

      <div className="container">
        <div className="cta-inner">
          <span className="eyebrow cta-anim">First Harvest Allocation</span>
          <h2 className="cta-heading cta-anim">
            TASTE THE
            <br />
            <span>FRESHNESS</span>
          </h2>
          <p className="cta-copy cta-anim">
            Pressed to order in Valencia, shipped chilled in recyclable glass. Experience
            the quiet brilliance of pure cold-pressed citrus at your table.
          </p>
          <div className="cta-anim">
            <button type="button" className="btn-primary" onClick={onExploreJuice}>
              <span>Explore Our Juice</span>
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
