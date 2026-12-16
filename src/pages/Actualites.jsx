import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

function Actualites() {
  const [articles, setArticles] = useState([]);
  const [filter, setFilter] = useState('Tout');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    fetch('/api/news').then((response) => { if (!response.ok) throw new Error('Chargement impossible'); return response.json(); })
      .then((data) => setArticles(data.filter((article) => article.status === 'Publié')))
      .catch(() => setError(true)).finally(() => setLoading(false));
  }, []);
  const categories = useMemo(() => ['Tout', ...new Set(articles.map((article) => article.category).filter(Boolean))], [articles]);
  const visibleArticles = filter === 'Tout' ? articles : articles.filter((article) => article.category === filter);

  return <div className="editorial-page"><section className="editorial-intro"><div className="container editorial-intro-inner"><span className="eyebrow">LE JOURNAL DE CLIC</span><h1>Actualités &<br /><em>idées en mouvement.</em></h1><p>Les nouvelles, initiatives et histoires publiées par le Centre pour l’Inclusion et la Culture du Numérique.</p></div><span className="intro-index">03 — ACTUALITÉS</span></section>
    <section className="section"><div className="container"><div className="filter-list" aria-label="Filtrer les actualités">{categories.map((category) => <button key={category} type="button" className={`filter-chip ${filter === category ? 'selected' : ''}`} aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}</button>)}</div>
      {loading ? <p role="status">Chargement des actualités…</p> : error ? <p role="alert">Les actualités ne peuvent pas être chargées pour le moment.</p> : visibleArticles.length ? <div className="news-grid editorial-news-grid">{visibleArticles.map((article) => <article className="news-card" key={article.id}>{article.image && <div className="news-image"><img src={article.image} alt="" loading="lazy" /></div>}<span className="news-meta">{article.category} <span>·</span> {article.date}</span><h3>{article.title}</h3><p>{article.excerpt}</p><Link to={`/article/${article.id}`} className="text-link">Lire l’article <span aria-hidden="true">→</span></Link></article>)}</div> : <div className="empty-state"><h3>{articles.length ? 'Aucune actualité dans cette catégorie.' : 'Aucune actualité publiée pour le moment.'}</h3>{filter !== 'Tout' && <button type="button" className="text-link button-link" onClick={() => setFilter('Tout')}>Afficher toutes les actualités →</button>}</div>}
    </div></section></div>;
}

export default Actualites;
