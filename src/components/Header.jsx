import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    closeMenu();
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="site-header-wrapper" onKeyDown={(event) => { if (event.key === 'Escape') closeMenu(); }}>
      <nav aria-label="Navigation principale" className={`floating-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <Link to="/" className="nav-brand" aria-label="CLIC - Accueil" onClick={closeMenu}>
          <img src="/Logo officiel CLIC.png" alt="Logo CLIC" className="nav-logo-img" />
          <span className="sticker s-noir nav-brand-sticker" style={{ '--cut': '3px' }}>
            <span><span className="text-or">&lt;/</span>CLIC<span className="text-or">&gt;</span></span>
          </span>
        </Link>

        <ul className="nav-links-desktop">
          <li>
            <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              Accueil
            </NavLink>
          </li>
          <li>
            <NavLink to="/education" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              Programmes
            </NavLink>
          </li>
          <li>
            <NavLink to="/talents" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              Talents
            </NavLink>
          </li>
          <li>
            <NavLink to="/actualites" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              Actualités
            </NavLink>
          </li>
        </ul>

        <div className="nav-actions">
          <Link to="/benevolat" className="btn-nav-cta">
            <span>Nous rejoindre</span>
            <span aria-hidden="true" className="cta-arrow">→</span>
          </Link>
          <button
            type="button"
            className="menu-toggle-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? '✕' : 'Menu'}
          </button>
        </div>
      </nav>

      {/* Menu Mobile */}
      <div id="mobile-nav-menu" className={`mobile-nav-drawer ${menuOpen ? 'is-open' : ''}`}>
        <ul className="mobile-nav-list">
          <li><NavLink to="/" end onClick={closeMenu}>Accueil</NavLink></li>
          <li><NavLink to="/education" onClick={closeMenu}>Programmes & Ateliers</NavLink></li>
          <li><NavLink to="/talents" onClick={closeMenu}>Talents & Réalisations</NavLink></li>
          <li><NavLink to="/actualites" onClick={closeMenu}>Actualités du CLIC</NavLink></li>
          <li className="mobile-cta-item">
            <Link to="/benevolat" className="btn btn-primary" style={{ width: '100%' }} onClick={closeMenu}>
              Nous rejoindre →
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}

export default Header;

