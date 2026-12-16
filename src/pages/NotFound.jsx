import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const SUGGESTIONS = [
  { to: '/', label: 'Accueil', text: 'Découvrir CLIC et ses missions' },
  { to: '/education', label: 'Formations', text: 'Les programmes et cohortes en cours' },
  { to: '/actualites', label: 'Actualités', text: 'Les dernières nouvelles de CLIC' },
  { to: '/benevolat', label: 'S’engager', text: 'Devenir mentor ou bénévole' },
];

function NotFound() {
  const { pathname } = useLocation();

  return (
    <div className="editorial-page">
      {/* React 19 place automatiquement ces balises dans <head> */}
      <title>Page introuvable — CLIC</title>
      <meta name="robots" content="noindex" />

      <section className="editorial-intro">
        <div className="container editorial-intro-inner">
          <span className="eyebrow">ERREUR 404</span>
          <h1>Cette page s’est<br /><em>déconnectée.</em></h1>
          <p>
            L’adresse <code className="not-found-path">{pathname}</code> ne correspond à aucune page du site.
            Le lien est peut-être erroné, ou la page a été déplacée.
          </p>
        </div>
        <span className="intro-index">404 — INTROUVABLE</span>
      </section>

      <section className="section">
        <div className="container">
          <div className="editorial-section-head">
            <div>
              <span className="eyebrow">CONTINUER LA VISITE</span>
              <h2>Où souhaitez-vous aller ?</h2>
            </div>
          </div>
          <ul className="not-found-links">
            {SUGGESTIONS.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>
                  <strong>{item.label} <span aria-hidden="true">→</span></strong>
                  <span>{item.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default NotFound;
