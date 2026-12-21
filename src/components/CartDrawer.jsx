import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';

export default function CartDrawer({ isOpen, items, onClose, onUpdateQty, onRemove, onClear }) {
  const [checkedOut, setCheckedOut] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      onClear();
      setCheckedOut(false);
      onClose();
    }, 2400);
  };

  return (
    <div
      className="overlay-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-panel">
        <div className="drawer-header">
          <div>
            <span className="eyebrow">Your Bag</span>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', marginTop: '0.2rem' }}>
              Chilled Allocation
            </h3>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close bag">
            <X size={18} />
          </button>
        </div>

        {checkedOut ? (
          <div style={{ margin: 'auto 0', textAlign: 'center', padding: '2rem 1rem' }}>
            <CheckCircle2 size={46} color="#ffa01a" style={{ margin: '0 auto 1rem' }} />
            <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem' }}>
              Order Reserved
            </h4>
            <p style={{ marginTop: '0.6rem', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              Your chilled Valencia bottles will be pressed fresh at dawn. Thank you for
              tasting Soléa.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div style={{ margin: 'auto 0', textAlign: 'center', padding: '2rem 1rem' }}>
            <p style={{ color: 'var(--ink-muted)', marginBottom: '1.25rem' }}>
              Your bag is empty. Add a chilled vessel from the collection.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                onClose();
                document.querySelector('#showcase')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Browse Collection
            </button>
          </div>
        ) : (
          <>
            <div className="bag-items">
              {items.map((item) => (
                <div key={item.id} className="bag-item">
                  <div className="bag-thumb">
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--orange-bright)', letterSpacing: '0.16em' }}>
                      {item.volume}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{item.name}</div>
                    <div className="qty-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQty(item.id, -1)}
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ fontSize: '0.84rem', minWidth: '18px', textAlign: 'center' }}>
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQty(item.id, 1)}
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                      ${(item.price * item.qty).toFixed(2)}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.name}`}
                      style={{
                        marginTop: '0.5rem',
                        background: 'none',
                        border: 'none',
                        color: 'var(--ink-dim)',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bag-footer">
              <div className="bag-total-row">
                <span style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
                  Subtotal (Chilled courier)
                </span>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800 }}>
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%' }}
                onClick={handleCheckout}
              >
                Complete Chilled Order
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
