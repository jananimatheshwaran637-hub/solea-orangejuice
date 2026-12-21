import { Plus, X } from 'lucide-react';

export default function ProductModal({ product, onClose, onAddToBag }) {
  if (!product) return null;

  return (
    <div
      className="overlay-backdrop center"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} details`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <button
          type="button"
          className="icon-close-btn"
          onClick={onClose}
          aria-label="Close product details"
          style={{ position: 'absolute', top: '1.25rem', right: '1.25rem' }}
        >
          <X size={18} />
        </button>

        <div className="modal-grid">
          <div className="product-visual" style={{ marginBottom: 0 }}>
            <img
              src={product.image}
              alt={`SOLÉA ${product.volume} ${product.name}`}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          <div>
            <span className="eyebrow">{product.volume} · {product.badge}</span>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.7rem, 3vw, 2.2rem)',
                fontWeight: 800,
                marginTop: '0.5rem',
              }}
            >
              {product.name}
            </h3>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.5rem',
                color: 'var(--orange-gold)',
                marginTop: '0.35rem',
              }}
            >
              ${product.price.toFixed(2)}
            </div>
            <p style={{ marginTop: '0.9rem', fontSize: '0.92rem', color: 'var(--ink-muted)', lineHeight: 1.65 }}>
              {product.description}
            </p>

            <div className="nutrition-table">
              <div
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'var(--orange-bright)',
                  paddingBottom: '0.55rem',
                  paddingTop: '0.75rem',
                }}
              >
                Nutrition Facts (Per Bottle)
              </div>
              {product.nutrition.map((row) => (
                <div key={row.label} className="nutrition-row">
                  <span style={{ color: 'var(--ink-muted)' }}>{row.label}</span>
                  <span style={{ fontWeight: 600 }}>{row.value}</span>
                </div>
              ))}
            </div>

            <p style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--ink-dim)' }}>
              <strong style={{ color: 'var(--ink-muted)' }}>Origin:</strong> {product.origin}
              <br />
              <strong style={{ color: 'var(--ink-muted)' }}>Storage:</strong> {product.shelfLife}
            </p>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', marginTop: '1.35rem' }}
              onClick={() => {
                onAddToBag(product);
                onClose();
              }}
            >
              <Plus size={16} />
              <span>Add to Bag — ${product.price.toFixed(2)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
