import React, { useEffect, useState } from 'react';

function Talents() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    fetch('/api/talents').then((response) => { if (!response.ok) throw new Error('Chargement impossible'); return response.json(); })
      .then((data) => setProjects(data.filter((project) => project.visibility === 'Publique')))
      .catch(() => setError(true)).finally(() => setLoading(false));
  }, []);

  return <div className="editorial-page"><section className="editorial-intro"><div className="container editorial-intro-inner"><span className="eyebrow">LA RELÈVE NUMÉRIQUE</span><h1>Des idées qui<br /><em>prennent forme.</em></h1><p>La vitrine des projets rendus publics par les talents accompagnés par CLIC.</p></div><span className="intro-index">04 — TALENTS</span></section>
    <section className="section"><div className="container"><div className="editorial-section-head"><div><span className="eyebrow">PROJETS À DÉCOUVRIR</span><h2>La créativité en action</h2></div><p>Chaque projet est présenté selon les informations partagées par son auteur.</p></div>
      {loading ? <p role="status">Chargement des projets…</p> : error ? <p role="alert">Les projets ne peuvent pas être chargés pour le moment.</p> : projects.length ? <div className="editorial-cards talent-grid">{projects.map((project, index) => <article className="editorial-card talent-card" key={project.id}><div className={`talent-visual tone-${index % 3}`}>{project.image ? <img src={project.image} alt={`Projet ${project.name}`} loading="lazy" /> : <span aria-hidden="true">{project.name?.slice(0, 1) || 'C'}</span>}</div><div className="editorial-card-body"><span className="program-status">{project.role}</span><h3>{project.name}</h3>{project.author && <p className="talent-author">Par {project.author}</p>}<p>{project.description}</p>{project.link && <a className="text-link" href={project.link} target="_blank" rel="noreferrer">Découvrir le projet <span aria-hidden="true">↗</span></a>}</div></article>)}</div> : <div className="empty-state"><h3>La vitrine se prépare.</h3><p>Les projets seront affichés ici dès qu’ils auront été publiés par l’équipe CLIC.</p></div>}
    </div></section></div>;
}

export default Talents;
