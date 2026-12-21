import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus } from 'lucide-react';
import { PRODUCTS } from '../data/products';

gsap.registerPlugin(ScrollTrigger);

export default function ProductShowcase({ onAddToBag, onSelectProduct, reducedMotion }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.showcase-anim', {
        y: 38,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="showcase" ref={sectionRef} className="showcase-section">
      <div className="container">
        <div className="section-header-center">
          <span className="eyebrow showcase-anim">The Collection</span>
          <h2 className="section-heading showcase-anim">
            THREE VESSELS, <em>one harvest</em>
          </h2>
          <p className="section-lead showcase-anim">
            Poured straight into heavy recyclable flint glass with brushed aluminum
            screw caps to lock in volatile citrus perfume.
          </p>
        </div>

        <div className="products-grid">
          {PRODUCTS.map((product) => (
            <article
              key={product.id}
              className={`product-card showcase-anim ${product.featured ? 'featured' : ''}`}
            >
              <span className="product-badge">{product.badge}</span>

              <div className="product-visual">
                <img
                  src={product.image}
                  alt={`SOLÉA ${product.volume} ${product.name}`}
                  loading="lazy"
                />
              </div>

              <div className="product-meta-top">
                <span className="product-volume">{product.volume}</span>
                <span className="product-price">${product.price.toFixed(2)}</span>
              </div>

              <h3 className="product-name">{product.name}</h3>
              <p className="product-subtitle">{product.subtitle}</p>

              <div className="product-specs">
                <span>{product.oranges}</span>
                <span>{product.servings}</span>
              </div>

              <div className="product-actions">
                <button
                  type="button"
                  className="btn-add"
                  onClick={() => onAddToBag(product)}
                >
                  <Plus size={15} />
                  <span>Add to Bag</span>
                </button>
                <button
                  type="button"
                  className="btn-details"
                  onClick={() => onSelectProduct(product)}
                >
                  Details
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
