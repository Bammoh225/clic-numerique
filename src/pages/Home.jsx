import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const actions = [
  {
    number: '01',
    category: 'Accès',
    tagClass: 's-violet',
    title: 'Accéder au numérique',
    text: 'Découvrir les outils essentiels et acquérir les bases pour prendre toute sa place dans un monde connecté.',
    icon: '💻'
  },
  {
    number: '02',
    category: 'Pratique',
    tagClass: 's-or',
    title: 'Apprendre en pratiquant',
    text: 'Développer des compétences techniques solides (Code, IA, Design) à travers des parcours intensifs et concrets.',
    icon: '⚡'
  },
  {
    number: '03',
    category: 'Impact',
    tagClass: 's-turq',
    title: 'Créer et transmettre',
    text: 'Faire du numérique un puissant levier d’émancipation économique, d’innovation locale et d’inclusion citoyenne.',
    icon: '🚀'
  },
];

const programFilters = ['Tous', 'Web & Mobile', 'Intelligence Artificielle', 'Inclusion'];

function Home() {
  const [programs, setPrograms] = useState([]);
  const [latestNews, setLatestNews] = useState([]);
  const [activeFilter, setActiveFilter] = useState('Tous');

  useEffect(() => {
    Promise.all([
      fetch('/api/programs').then((res) => (res.ok ? res.json() : [])),
      fetch('/api/news').then((res) => (res.ok ? res.json() : [])),
    ])
      .then(([programData, newsData]) => {
        setPrograms(
          programData.filter(
            (p) => p.status !== 'Brouillon' && p.status !== 'Brouillon / À venir'
          )
        );
        setLatestNews(newsData.filter((article) => article.status === 'Publié').slice(0, 2));
      })
      .catch((err) => console.error('Erreur chargement Home:', err));
  }, []);

  const filteredPrograms = programs.slice(0, 3);

  return (
    <div className="home-page">
      {/* ====================================================================
          HERO SECTION (Palette officielle CLIC : Violet, Or, Turquoise)
          ==================================================================== */}
      <section className="home-hero">
        <div className="container home-hero-grid">
          <div className="home-hero-copy">
            {/* Live Status Pill */}
            <div className="hero-live-pill">
              <span className="live-dot" />
              <span>Inscriptions ouvertes · Ateliers 100% gratuits & citoyens</span>
            </div>

            {/* Titre Display Massif avec Marker Or Ivoirien */}
            <h1>
              Le numérique,<br />
              une chance <span className="marker" style={{ '--mk': 'rgba(212, 168, 71, 0.35)' }}>pour tous</span>
              <span className="text-or">.</span>
            </h1>

            {/* Sous-titre */}
            <p className="home-lead">
              Le Centre pour l’Inclusion et la Culture du Numérique (CLIC) forme la jeunesse ivoirienne
              aux métiers de demain : développement web, automatisation IA, et citoyenneté responsable.
            </p>

            {/* Boutons d'action en pilule */}
            <div className="home-hero-actions">
              <Link to="/education" className="btn btn-primary" style={{ backgroundColor: 'var(--violet-profond)' }}>
                Découvrir nos programmes <span aria-hidden="true">→</span>
              </Link>
              <Link to="/benevolat" className="btn btn-outline">
                S'engager avec nous ↓
              </Link>
            </div>

            {/* Compteurs d'Impact */}
            <dl className="hero-stats-grid">
              <div>
                <dt className="stat-item-num">5 000+</dt>
                <dd className="stat-item-label">Jeunes & femmes sensibilisés et formés</dd>
              </div>
              <div>
                <dt className="stat-item-num" style={{ color: 'var(--violet)' }}>15+</dt>
                <dd className="stat-item-label">Ateliers, Hackathons et Bootcamps</dd>
              </div>
              <div>
                <dt className="stat-item-num" style={{ color: 'var(--turq)' }}>100%</dt>
                <dd className="stat-item-label">Gratuit, bénévole et citoyen</dd>
              </div>
            </dl>
          </div>

          {/* Visuel Hero façon Polaroid & Stickers aux couleurs CLIC */}
          <div className="hero-visual-wrapper">
            <div className="hero-photo-box">
              {/* Stickers flottants avec rotations légères */}
              <span className="sticker s-violet sticker-float-top" style={{ '--r': '-4deg' }}>
                Web & Cloud 💻
              </span>
              <span className="sticker s-or sticker-float-mid" style={{ '--r': '3.5deg' }}>
                IA & Automatisation ⚡
              </span>
              <span className="sticker s-turq sticker-float-bot" style={{ '--r': '-3deg' }}>
                Insertion Pro 🚀
              </span>

              {/* Photo avec cadre sticker */}
              <img
                src="https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                alt="Formation numérique CLIC à Abidjan"
                className="hero-photo-img"
              />

              {/* Légende de la photo */}
              <div className="hero-photo-caption">
                <span className="live-dot" />
                <span>En direct du terrain · <strong>Abidjan, Côte d'Ivoire</strong></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 01 : NOTRE MISSION & ENGAGEMENTS
          ==================================================================== */}
      <section className="section section-paper" id="mission">
        <div className="container">
          <div style={{ maxWidth: '820px' }}>
            <span className="sticker s-violet-profond" style={{ '--r': '2deg', marginBottom: '20px' }}>
              01 · NOTRE MISSION
            </span>
            <h2>
              Faire du numérique un <span className="marker" style={{ '--mk': 'rgba(30, 202, 200, 0.35)' }}>bien commun</span> pour chaque citoyen.
            </h2>
            <p className="text-lg text-muted" style={{ marginTop: '16px', lineHeight: '1.7' }}>
              Dans une Afrique en pleine effervescence technologique, personne ne doit rester au bord du chemin.
              CLIC s'engage concrètement pour vulgariser les compétences numériques, démystifier l’intelligence artificielle,
              et accompagner chaque talent vers l'autonomie.
            </p>

            {/* Badges d'engagements 100% Charte CLIC */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '28px' }}>
              <span className="sticker s-violet" style={{ '--r': '-1deg' }}>Inclusion numérique</span>
              <span className="sticker s-turq" style={{ '--r': '2deg' }}>Formations 100% gratuites</span>
              <span className="sticker s-or" style={{ '--r': '-2deg' }}>Éducation citoyenne</span>
              <span className="sticker s-violet-profond" style={{ '--r': '1.5deg' }}>Tech for Good</span>
              <span className="sticker s-blanc" style={{ '--r': '-1.5deg' }}>Abidjan & Régions</span>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 02 : NOS 3 PILIERS D'ACTION
          ==================================================================== */}
      <section className="section section-blanc">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '24px', marginBottom: '40px' }}>
            <div>
              <span className="sticker s-noir" style={{ '--r': '-2deg', marginBottom: '16px' }}>
                02 · CE QUE NOUS MENONS
              </span>
              <h2 style={{ margin: 0 }}>
                Des actions concrètes pour <span className="marker" style={{ '--mk': 'var(--jaune)' }}>agir</span>.
              </h2>
            </div>
            <p className="text-muted" style={{ maxWidth: '380px', margin: 0 }}>
              Du premier clic jusqu'à la création d'applications et la maîtrise de l'IA, nous accompagnons chaque étape.
            </p>
          </div>

          <div className="action-grid">
            {actions.map((act) => (
              <article className="action-card" key={act.number}>
                <div>
                  <div className="action-card-top">
                    <span className={`sticker ${act.tagClass}`} style={{ fontSize: '0.8rem', padding: '4px 12px' }}>
                      {act.category}
                    </span>
                    <span style={{ fontSize: '1.6rem' }}>{act.icon}</span>
                  </div>
                  <h3>{act.title}</h3>
                  <p>{act.text}</p>
                </div>
                <div className="action-card-arrow" aria-hidden="true">
                  →
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 03 : PROGRAMMES & ATELIERS (Avec filtres stickers)
          ==================================================================== */}
      <section className="section section-paper programs-section">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px', marginBottom: '32px' }}>
            <div>
              <span className="sticker s-violet-profond" style={{ '--r': '2deg', marginBottom: '16px' }}>
                03 · PROGRAMMES & ATELIERS
              </span>
              <h2 style={{ margin: 0 }}>
                Se former avec <span className="marker" style={{ '--mk': 'rgba(212, 168, 71, 0.35)' }}>CLIC</span>.
              </h2>
            </div>
            <Link to="/education" className="btn btn-outline" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
              Tous les programmes ↗
            </Link>
          </div>

          {/* Filtres façon stickers cliquables */}
          <div className="filter-rail">
            {programFilters.map((filt) => (
              <button
                key={filt}
                type="button"
                className={`filter-sticker-btn ${activeFilter === filt ? 'is-active' : ''}`}
                onClick={() => setActiveFilter(filt)}
              >
                {filt}
              </button>
            ))}
          </div>

          {filteredPrograms.length > 0 ? (
            <div className="program-grid">
              {filteredPrograms.map((prog, idx) => {
                const tones = ['tone-violet', 'tone-turq', 'tone-or'];
                const toneClass = tones[idx % tones.length];
                return (
                  <article className="program-card-tuo" key={prog.id || idx}>
                    <div className={`program-card-banner ${toneClass}`}>
                      <span className="sticker s-violet-profond" style={{ fontSize: '0.8rem', padding: '4px 12px' }}>
                        {prog.status || 'Actif'}
                      </span>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem', color: 'rgba(48,37,111,0.25)' }}>
                        0{idx + 1}
                      </span>
                    </div>
                    <div className="program-card-body">
                      <div>
                        <span className="text-xs" style={{ fontFamily: 'var(--font-mono)', color: 'var(--violet)', fontWeight: 700 }}>
                          {prog.cohort || 'Promotion en cours'}
                        </span>
                        <h3>{prog.title}</h3>
                        <p>{prog.description || 'Formation pratique axée sur les projets réels et l’employabilité.'}</p>
                      </div>
                      <Link to="/education" className="btn btn-outline" style={{ width: '100%', justifyContent: 'space-between' }}>
                        <span>Détails du programme</span>
                        <span>→</span>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="program-grid">
              <article className="program-card-tuo">
                <div className="program-card-banner tone-violet">
                  <span className="sticker s-violet" style={{ fontSize: '0.8rem', padding: '4px 12px' }}>
                    <span className="live-dot" /> En cours
                  </span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem', color: 'rgba(48,37,111,0.25)' }}>
                    01
                  </span>
                </div>
                <div className="program-card-body">
                  <div>
                    <span className="text-xs" style={{ fontFamily: 'var(--font-mono)', color: 'var(--violet)', fontWeight: 700 }}>
                      Session Week-end
                    </span>
                    <h3>Bootcamp Web & Mobile</h3>
                    <p>Apprenez à concevoir des applications complètes avec React, Node.js et les outils cloud modernes.</p>
                  </div>
                  <Link to="/education" className="btn btn-outline" style={{ width: '100%', justifyContent: 'space-between' }}>
                    <span>Détails du programme</span>
                    <span>→</span>
                  </Link>
                </div>
              </article>

              <article className="program-card-tuo">
                <div className="program-card-banner tone-or">
                  <span className="sticker s-or" style={{ fontSize: '0.8rem', padding: '4px 12px' }}>
                    Nouveau
                  </span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem', color: 'rgba(48,37,111,0.25)' }}>
                    02
                  </span>
                </div>
                <div className="program-card-body">
                  <div>
                    <span className="text-xs" style={{ fontFamily: 'var(--font-mono)', color: 'var(--or)', fontWeight: 700 }}>
                      Atelier Mensuel
                    </span>
                    <h3>IA & Automatisation Métier</h3>
                    <p>Maîtrisez les workflows n8n, les modèles de langage (LLM) et créez des agents pour automatiser les tâches.</p>
                  </div>
                  <Link to="/education" className="btn btn-outline" style={{ width: '100%', justifyContent: 'space-between' }}>
                    <span>Détails du programme</span>
                    <span>→</span>
                  </Link>
                </div>
              </article>

              <article className="program-card-tuo">
                <div className="program-card-banner tone-turq">
                  <span className="sticker s-turq" style={{ fontSize: '0.8rem', padding: '4px 12px' }}>
                    Citoyen
                  </span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem', color: 'rgba(48,37,111,0.25)' }}>
                    03
                  </span>
                </div>
                <div className="program-card-body">
                  <div>
                    <span className="text-xs" style={{ fontFamily: 'var(--font-mono)', color: 'var(--turq)', fontWeight: 700 }}>
                      Tous publics
                    </span>
                    <h3>Inclusion & Sécurité Digitale</h3>
                    <p>Sensibilisation aux usages responsables, protection des données personnelles et hygiène numérique.</p>
                  </div>
                  <Link to="/education" className="btn btn-outline" style={{ width: '100%', justifyContent: 'space-between' }}>
                    <span>Détails du programme</span>
                    <span>→</span>
                  </Link>
                </div>
              </article>
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          SECTION 04 : BANNIÈRE D'APPEL À L'ACTION (Aux Couleurs CLIC)
          ==================================================================== */}
      <section className="section" style={{ padding: '0 0 clamp(60px, 8vw, 100px)' }}>
        <div className="container">
          <div className="cta-banner-tuo">
            <div className="cta-banner-grid">
              <div>
                <span className="sticker s-or" style={{ '--r': '-3deg', marginBottom: '20px' }}>
                  REJOINDRE LA MISSION
                </span>
                <h2>
                  Construisons ensemble l'Afrique connectée.
                </h2>
                <p>
                  Que vous soyez formateur bénévole, développeur, entreprise partenaire ou étudiant motivé,
                  votre place est parmi nous.
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', alignItems: 'flex-start' }}>
                <Link to="/benevolat" className="btn btn-primary" style={{ backgroundColor: 'var(--or)', color: 'var(--noir)', width: '100%', justifyContent: 'center' }}>
                  Devenir bénévole / Partenaire →
                </Link>
                <Link to="/talents" className="btn btn-outline" style={{ borderColor: 'rgba(255, 255, 255, 0.4)', color: 'var(--blanc)', width: '100%', justifyContent: 'center' }}>
                  Découvrir les talents CLIC ↗
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 05 : ACTUALITÉS DU CLIC
          ==================================================================== */}
      <section className="section section-paper" style={{ borderTop: '1.5px solid rgba(10,10,15,0.06)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px', marginBottom: '32px' }}>
            <div>
              <span className="sticker s-violet-profond" style={{ '--r': '2deg', marginBottom: '14px' }}>
                LE JOURNAL
              </span>
              <h2 style={{ margin: 0 }}>
                Dernières <span className="marker" style={{ '--mk': 'rgba(30, 202, 200, 0.35)' }}>actualités</span>.
              </h2>
            </div>
            <Link to="/actualites" className="btn btn-outline" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
              Toutes les actualités →
            </Link>
          </div>

          {latestNews.length > 0 ? (
            <div className="news-grid">
              {latestNews.map((art) => (
                <article className="news-card-tuo" key={art.id}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="sticker s-or" style={{ fontSize: '0.8rem', padding: '4px 12px' }}>
                        {art.category || 'Événement'}
                      </span>
                      <span className="text-xs text-muted" style={{ fontFamily: 'var(--font-mono)' }}>
                        {art.date}
                      </span>
                    </div>
                    <h3>{art.title}</h3>
                    <p>{art.excerpt}</p>
                  </div>
                  <Link to={`/article/${art.id}`} className="btn btn-outline" style={{ alignSelf: 'flex-start' }}>
                    Lire l’article →
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="news-grid">
              <article className="news-card-tuo">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="sticker s-or" style={{ fontSize: '0.8rem', padding: '4px 12px' }}>
                      Lancement
                    </span>
                    <span className="text-xs text-muted" style={{ fontFamily: 'var(--font-mono)' }}>
                      Octobre 2026
                    </span>
                  </div>
                  <h3>Lancement officiel de la nouvelle promotion CLIC à Abidjan</h3>
                  <p>Plus de 150 jeunes sélectionnés pour 3 mois de formation intensive au développement web et aux technologies d'automatisation.</p>
                </div>
                <Link to="/actualites" className="btn btn-outline" style={{ alignSelf: 'flex-start' }}>
                  Lire l’article →
                </Link>
              </article>

              <article className="news-card-tuo">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="sticker s-turq" style={{ fontSize: '0.8rem', padding: '4px 12px' }}>
                      Hackathon
                    </span>
                    <span className="text-xs text-muted" style={{ fontFamily: 'var(--font-mono)' }}>
                      Novembre 2026
                    </span>
                  </div>
                  <h3>Tech for Good : Retour sur les projets citoyens récompensés</h3>
                  <p>Découvrez les 5 prototypes d'applications à fort impact social conçus par nos apprenants lors du dernier hackathon civique.</p>
                </div>
                <Link to="/actualites" className="btn btn-outline" style={{ alignSelf: 'flex-start' }}>
                  Lire l’article →
                </Link>
              </article>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Home;

