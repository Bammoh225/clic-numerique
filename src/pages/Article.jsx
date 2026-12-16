import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { renderInline, toParagraphs } from '../inlineFormat';

function Article() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    setLoading(true);
    fetch('/api/news').then((response) => { if (!response.ok) throw new Error('Chargement impossible'); return response.json(); })
      .then((data) => setArticle(data.find((item) => String(item.id) === String(id) && item.status === 'Publié') || null))
      .catch(() => setError(true)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <main className="article-state container" role="status">Chargement de l’article…</main>;
  if (error) return <main className="article-state container" role="alert">L’article ne peut pas être chargé pour le moment.</main>;
  if (!article) return <main className="article-state container"><h1>Article introuvable</h1><p>Il est peut-être encore en brouillon ou n’est plus disponible.</p><Link to="/actualites" className="text-link">Retour aux actualités →</Link></main>;
  const paragraphs = toParagraphs(article.content);
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return <article className="editorial-article"><header className="article-heading container"><Link to="/actualites" className="text-link article-back">← Toutes les actualités</Link><div className="news-meta">{article.category} <span>·</span> {article.date}</div><h1>{article.title}</h1>{article.excerpt && <p className="article-excerpt">{article.excerpt}</p>}</header>
    {article.image && <div className="article-cover container"><img src={article.image} alt="" fetchPriority="high" /></div>}
    <div className="article-body container"><div className="article-copy">{paragraphs.length ? paragraphs.map((paragraph, index) => <p key={index}>{renderInline(paragraph)}</p>) : <p>{article.excerpt || 'Le contenu de cet article sera bientôt disponible.'}</p>}<div className="article-share"><span>Partager</span><a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noreferrer">LinkedIn ↗</a><a href={`https://wa.me/?text=${encodeURIComponent(`${article.title} ${shareUrl}`)}`} target="_blank" rel="noreferrer">WhatsApp ↗</a></div></div><aside className="article-aside"><span className="eyebrow">CLIC · LE JOURNAL</span><p>Actualités et initiatives du Centre pour l’Inclusion et la Culture du Numérique.</p><Link to="/actualites" className="text-link">Voir les autres articles →</Link></aside></div>
  </article>;
}

export default Article;
