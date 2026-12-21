import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HARVEST_TIMELINE } from '../data/products';

gsap.registerPlugin(ScrollTrigger);

export default function OurStory({ orchardImage = null, pressImage = null, reducedMotion }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.story-anim', {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 74%',
          once: true,
        },
      });

      gsap.to('.story-parallax-fast', {
        y: -32,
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
    <section id="story" ref={sectionRef} className="story-section">
      <div className="container">
        <div className="story-top-grid">
          <div>
            <span className="eyebrow eyebrow-dark story-anim">Our Story</span>
            <h2 className="section-heading story-anim">
              SUN, SOIL &amp; <em>restraint</em>
            </h2>
            <p className="section-lead story-anim">
              Born in a third-generation coastal grove outside Valencia, Soléa was built
              on a single obsession: what does orange juice taste like when nothing
              stands between the tree and the glass?
            </p>
            <p className="section-lead story-anim" style={{ marginTop: '1rem' }}>
              No industrial evaporators. No months-long aseptic storage. Only slow
              hydraulic pressing at dawn temperatures, bottled the very same afternoon.
            </p>
            <blockquote className="story-quote story-anim">
              “We don’t manufacture flavor. We simply stop before anything gets in the way
              of the orchard.”
            </blockquote>
          </div>

          <div className="story-media-stack story-anim">
            <div className="story-photo-card tall">
              <img
                src={orchardImage || '/images/showcase-1000.jpg'}
                alt="Sun-drenched Valencia orange groves at dawn"
                loading="lazy"
              />
              <div className="story-photo-caption">Alzira Coastal Grove · Dawn</div>
            </div>
            <div className="story-photo-card short story-parallax-fast">
              <img
                src={pressImage || '/images/showcase-250.jpg'}
                alt="Small-batch cold-pressed orange juice bottling"
                loading="lazy"
              />
              <div className="story-photo-caption">Cold-Pressed · 2°C</div>
            </div>
          </div>
        </div>

        <div className="harvest-timeline">
          {HARVEST_TIMELINE.map((step) => (
            <div key={step.time} className="story-anim">
              <div className="timeline-step-time">{step.time}</div>
              <h3 className="timeline-step-title">{step.title}</h3>
              <p className="timeline-step-detail">{step.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
