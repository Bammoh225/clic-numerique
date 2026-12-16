import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function Education() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch('/api/programs').then((response) => {
      if (!response.ok) throw new Error('Impossible de charger les programmes');
      return response.json();
    }).then((data) => setPrograms(data.filter((program) => !['Brouillon', 'Brouillon / À venir'].includes(program.status))))
      .catch(() => setError(true)).finally(() => setLoading(false));
  }, []);

  return <div className="editorial-page">
    <section className="editorial-intro"><div className="container editorial-intro-inner"><span className="eyebrow">APPRENDRE · COMPRENDRE · CRÉER</span><h1>Le numérique<br /><em>à la portée de tous.</em></h1><p>Des parcours pour découvrir les usages numériques et développer des compétences utiles, adaptés aux informations publiées par CLIC.</p><Link to="/benevolat" className="btn btn-primary">Échanger avec CLIC <span aria-hidden="true">↗</span></Link></div><span className="intro-index">02 — PROGRAMMES</span></section>
    <section className="section"><div className="container"><div className="editorial-section-head"><div><span className="eyebrow">LES PARCOURS DISPONIBLES</span><h2>Programmes & cohortes</h2></div><p>Consultez les formations actuellement présentées par l’équipe CLIC.</p></div>
      {loading ? <p role="status">Chargement des programmes…</p> : error ? <p role="alert">Les programmes ne peuvent pas être chargés pour le moment.</p> : programs.length ? <div className="editorial-cards">{programs.map((program, index) => <article className="editorial-card program-page-card" key={program.id}><div className={`editorial-card-art tone-${index % 3}`} aria-hidden="true"><span>CLIC / FORMATION</span><b>0{index + 1}</b></div><div className="editorial-card-body"><span className="program-status">{program.status}</span><h3>{program.title}</h3><p className="card-cohort">{program.cohort}</p><div className="card-facts"><span>Capacité : {program.capacity || '—'}</span><span>Participants : {program.participants ?? '—'}</span></div><Link to="/benevolat" className="text-link">Se renseigner <span aria-hidden="true">→</span></Link></div></article>)}</div> : <div className="empty-state"><h3>Les prochaines cohortes seront annoncées ici.</h3><p>En attendant, découvrez les actualités et les actions de CLIC.</p><Link to="/actualites" className="text-link">Voir les actualités →</Link></div>}
    </div></section>
    <section className="editorial-cta"><div className="container editorial-cta-inner"><span className="eyebrow">PARTAGER LE SAVOIR</span><h2>Vous souhaitez contribuer<br />à la culture numérique ?</h2><Link to="/benevolat" className="btn btn-light">Rejoindre CLIC <span aria-hidden="true">↗</span></Link></div></section>
  </div>;
}

export default Education;
