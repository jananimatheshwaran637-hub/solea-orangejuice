import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Droplets, Leaf, Sparkles, Sun } from 'lucide-react';
import { PROOF_STATS, WHY_FEATURES } from '../data/products';

gsap.registerPlugin(ScrollTrigger);

const ICON_MAP = {
  Sun,
  Leaf,
  Droplets,
  Sparkles,
};

export default function WhyChooseUs({ reducedMotion }) {
  const sectionRef = useRef(null);
  const statRefs = useRef([]);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.why-anim', {
        y: 34,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });

      // Animate proof counters smoothly as soon as strip enters viewport
      PROOF_STATS.forEach((stat, idx) => {
        const el = statRefs.current[idx];
        if (!el) return;
        const counter = { val: 0 };
        gsap.to(counter, {
          val: stat.value,
          duration: 1.25,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.stats-strip',
            start: 'top 98%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(counter.val)}${stat.suffix}`;
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="why-us" ref={sectionRef} className="why-section">
      <div className="container">
        <div className="section-header-center">
          <span className="eyebrow why-anim">Why Choose Soléa</span>
          <h2 className="section-heading why-anim">
            CRAFTED FOR <em>pure radiance</em>
          </h2>
          <p className="section-lead why-anim">
            Most bottled juices travel through heat tunnels and flavor packs. Ours stays
            raw, cold, and vibrantly alive from coastal orchard to glass rim.
          </p>
        </div>

        <div className="why-grid">
          {WHY_FEATURES.map((feat) => {
            const Icon = ICON_MAP[feat.icon] || Sun;
            return (
              <article key={feat.id} className="why-card why-anim">
                <div className="why-icon-wrap">
                  <Icon size={24} strokeWidth={1.8} />
                </div>
                <div className="why-metric">{feat.metric}</div>
                <span className="why-metric-label">{feat.metricLabel}</span>
                <h3 className="why-title">{feat.title}</h3>
                <p className="why-desc">{feat.description}</p>
              </article>
            );
          })}
        </div>

        <div className="stats-strip why-anim">
          {PROOF_STATS.map((stat, idx) => (
            <div key={stat.label}>
              <div
                className="stat-value"
                ref={(el) => {
                  statRefs.current[idx] = el;
                }}
              >
                {reducedMotion ? `${stat.value}${stat.suffix}` : `0${stat.suffix}`}
              </div>
              <p className="stat-label">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
