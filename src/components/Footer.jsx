import { useState } from 'react';
import { Instagram, Mail, MapPin, Phone, Twitter, Youtube } from 'lucide-react';
import { BRAND, NAV_LINKS } from '../data/products';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const handleNav = (e, href) => {
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('Please enter a valid email address.');
      return;
    }
    setStatus('Welcome to the grove — your tasting invitation is on the way.');
    setEmail('');
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <a href="#hero" className="brand-mark" onClick={(e) => handleNav(e, '#hero')}>
              <span className="brand-dot" aria-hidden="true" />
              <span>{BRAND.name}</span>
            </a>
            <p className="footer-brand-copy">
              Single-origin Valencia oranges cold-pressed at 2°C and sealed in flint glass.
              Pure orange. Pure energy.
            </p>
            <div className="social-row">
              <a
                href={BRAND.instagram}
                target="_blank"
                rel="noreferrer"
                className="social-link"
                aria-label="SOLÉA on Instagram"
              >
                <Instagram size={17} />
              </a>
              <a
                href={BRAND.youtube}
                target="_blank"
                rel="noreferrer"
                className="social-link"
                aria-label="SOLÉA on YouTube"
              >
                <Youtube size={17} />
              </a>
              <a
                href={BRAND.twitter}
                target="_blank"
                rel="noreferrer"
                className="social-link"
                aria-label="SOLÉA on X"
              >
                <Twitter size={17} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="footer-col-title">Navigation</h4>
            <ul className="footer-list">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={(e) => handleNav(e, link.href)}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer-col-title">Contact</h4>
            <ul className="footer-list">
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Mail size={14} color="#ffa01a" />
                <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Phone size={14} color="#ffa01a" />
                <span>{BRAND.phone}</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
                <MapPin size={14} color="#ffa01a" style={{ flexShrink: 0, marginTop: '3px' }} />
                <span>{BRAND.address}</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-col-title">Harvest Notes</h4>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', lineHeight: 1.6 }}>
              Join the list for limited single-estate press drops and chilled seasonal
              releases.
            </p>
            <form className="newsletter-form" onSubmit={handleSubmit} noValidate>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status) setStatus('');
                }}
                placeholder="you@domain.com"
                className="newsletter-input"
                aria-label="Email address"
              />
              <button type="submit" className="newsletter-submit">
                Join
              </button>
            </form>
            {status && <p className="newsletter-msg">{status}</p>}
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {BRAND.name} Press S.L. All rights reserved.</span>
          <span>100% Cold-Pressed · Valencia, Spain</span>
        </div>
      </div>
    </footer>
  );
}
