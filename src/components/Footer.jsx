import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="site-footer" style={{ backgroundColor: 'var(--noir)', color: 'var(--blanc)', padding: '80px 0 40px' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '48px', paddingBottom: '60px' }}>
          {/* Marque & Mission */}
          <div>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none', marginBottom: '20px' }}>
              <img src="/Logo officiel CLIC.png" alt="CLIC" style={{ height: '40px', filter: 'brightness(0) invert(1)' }} />
              <span className="sticker s-blanc" style={{ fontSize: '0.85rem', padding: '4px 12px' }}>
                &lt;/CLIC&gt;
              </span>
            </Link>
            <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.95rem', lineHeight: '1.7', maxWidth: '340px' }}>
              Centre pour l’Inclusion et la Culture du Numérique en Côte d’Ivoire.
              Parce que le savoir technologique doit être partagé et accessible à toutes et tous.
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '20px' }}>
              <span className="sticker s-bleu" style={{ fontSize: '0.78rem', padding: '4px 10px', '--r': '-2deg' }}>Abidjan</span>
              <span className="sticker s-jaune" style={{ fontSize: '0.78rem', padding: '4px 10px', '--r': '2deg' }}>Non-profit</span>
              <span className="sticker s-vert" style={{ fontSize: '0.78rem', padding: '4px 10px', '--r': '-1deg' }}>Tech4Good</span>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', marginBottom: '18px', color: 'var(--blanc)' }}>
              Navigation
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li><Link to="/" style={{ color: 'rgba(255, 255, 255, 0.75)', textDecoration: 'none' }}>Accueil</Link></li>
              <li><Link to="/education" style={{ color: 'rgba(255, 255, 255, 0.75)', textDecoration: 'none' }}>Programmes & Ateliers</Link></li>
              <li><Link to="/talents" style={{ color: 'rgba(255, 255, 255, 0.75)', textDecoration: 'none' }}>Talents de la communauté</Link></li>
              <li><Link to="/actualites" style={{ color: 'rgba(255, 255, 255, 0.75)', textDecoration: 'none' }}>Actualités & Blog</Link></li>
            </ul>
          </div>

          {/* S'engager & Réseaux */}
          <div>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', marginBottom: '18px', color: 'var(--blanc)' }}>
              Rejoindre l'aventure
            </p>
            <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem', marginBottom: '18px' }}>
              Participez comme mentor, proposez un atelier ou devenez entreprise partenaire.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <Link to="/benevolat" className="sticker s-or" style={{ textDecoration: 'none' }}>
                Devenir bénévole ↗
              </Link>
              <Link to="/admin" className="sticker s-blanc" style={{ textDecoration: 'none' }}>
                Admin ⚙️
              </Link>
            </div>
          </div>
        </div>

        {/* Barre inférieure */}
        <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.12)', paddingTop: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', fontSize: '0.88rem', color: 'rgba(255, 255, 255, 0.5)' }}>
          <span>© {new Date().getFullYear()} CLIC — Centre pour l'Inclusion et la Culture du Numérique</span>
          <span>Abidjan, Côte d'Ivoire 🇨🇮</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

