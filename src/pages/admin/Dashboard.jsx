import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminFetch } from '../../adminApi';
import { volunteerBadgeStyle } from './VolunteersAdmin';

const HIDDEN_PROGRAM_STATUSES = ['Brouillon', 'Brouillon / À venir', 'Terminé'];

const loadJson = async (url) => {
  const response = await adminFetch(url);
  if (!response.ok) throw new Error(`Chargement impossible (${url})`);
  return response.json();
};

function StatCard({ label, value, detail, color, to }) {
  return (
    <Link to={to} className="card" style={{ padding: 'var(--space-4)', borderLeft: `4px solid ${color}`, textDecoration: 'none', color: 'inherit' }}>
      <p className="text-sm text-muted" style={{ margin: '0 0 8px 0', textTransform: 'uppercase', fontWeight: 600 }}>{label}</p>
      <p className="font-mono" style={{ fontSize: '2rem', margin: 0, fontWeight: 700, color: 'var(--color-noir-digital)' }}>{value}</p>
      {detail && <p className="text-xs text-muted" style={{ margin: '4px 0 0' }}>{detail}</p>}
    </Link>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all(['/api/news', '/api/programs', '/api/talents', '/api/volunteers'].map(loadJson))
      .then(([news, programs, talents, volunteers]) => setData({ news, programs, talents, volunteers }))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p role="alert" style={{ color: '#D32F2F' }}>Le tableau de bord ne peut pas être chargé : {error}</p>;
  if (!data) return <p role="status" className="text-muted">Chargement des statistiques…</p>;

  const { news, programs, talents, volunteers } = data;
  const published = news.filter((a) => a.status === 'Publié').length;
  const drafts = news.length - published;
  const newVolunteers = volunteers.filter((v) => v.status === 'Nouveau').length;
  const activePrograms = programs.filter((p) => !HIDDEN_PROGRAM_STATUSES.includes(p.status));
  const enrolled = activePrograms.reduce((sum, p) => sum + (Number(p.participants) || 0), 0);
  const capacity = activePrograms.reduce((sum, p) => sum + (Number(p.capacity) || 0), 0);
  const publicTalents = talents.filter((t) => t.visibility === 'Publique').length;
  const latestVolunteers = volunteers.slice(0, 5);

  const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;

  return (
    <div>
      {/* Statistiques clés (cliquables vers la rubrique concernée) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <StatCard to="/admin/news" color="var(--color-primary-inst)" label="Articles publiés" value={published} detail={plural(drafts, 'brouillon')} />
        <StatCard to="/admin/volunteers" color="var(--color-accent-or)" label="Nouvelles candidatures" value={newVolunteers} detail={`${plural(volunteers.length, 'candidature')} au total`} />
        <StatCard to="/admin/programs" color="var(--color-accent-turq)" label="Inscrits en formation" value={enrolled} detail={`${plural(activePrograms.length, 'programme')} actif${activePrograms.length > 1 ? 's' : ''}${capacity ? ` · ${capacity} places` : ''}`} />
        <StatCard to="/admin/talents" color="var(--color-primary-profond)" label="Talents en vitrine" value={publicTalents} detail={`${talents.length - publicTalents} masqué${talents.length - publicTalents > 1 ? 's' : ''}`} />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-6)', alignItems: 'flex-start' }}>
        {/* Dernières candidatures */}
        <div className="card" style={{ padding: 'var(--space-4)', flex: '2 1 420px', minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 'var(--space-4)', borderBottom: '1px solid var(--color-gris-bordure)', paddingBottom: 'var(--space-2)' }}>
            <h4 style={{ margin: 0 }}>Dernières candidatures bénévoles</h4>
            <Link to="/admin/volunteers" className="text-sm" style={{ color: 'var(--color-primary-inst)', fontWeight: 600 }}>Tout voir →</Link>
          </div>
          {latestVolunteers.length === 0 ? (
            <p className="text-muted text-sm">Aucune candidature pour le moment.</p>
          ) : (
            <div className="table-responsive"><table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--text-sm)' }}>
              <thead>
                <tr style={{ color: 'var(--color-gris-texte)', borderBottom: '1px solid var(--color-gris-bordure)' }}>
                  <th style={{ padding: '12px 8px' }}>Nom</th>
                  <th style={{ padding: '12px 8px' }}>Type</th>
                  <th style={{ padding: '12px 8px' }}>Expertise</th>
                  <th style={{ padding: '12px 8px' }}>Date</th>
                  <th style={{ padding: '12px 8px' }}>Statut</th>
                </tr>
              </thead>
              <tbody>
                {latestVolunteers.map((vol) => (
                  <tr key={vol.id} style={{ borderBottom: '1px solid var(--color-gris-clair)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 600 }}>{vol.name}</td>
                    <td style={{ padding: '12px 8px' }}>{vol.role}</td>
                    <td style={{ padding: '12px 8px' }}>{vol.expertise}</td>
                    <td style={{ padding: '12px 8px', fontFamily: 'var(--font-mono)' }}>{vol.date}</td>
                    <td style={{ padding: '12px 8px' }}><span className="badge" style={volunteerBadgeStyle(vol.status)}>{vol.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          )}
        </div>

        {/* Actions rapides : ouvrent directement le formulaire de création */}
        <div className="card" style={{ padding: 'var(--space-4)', flex: '1 1 240px' }}>
          <h4 style={{ marginBottom: 'var(--space-4)', borderBottom: '1px solid var(--color-gris-bordure)', paddingBottom: 'var(--space-2)' }}>Actions rapides</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <button type="button" className="btn btn-primary" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={() => navigate('/admin/news', { state: { openForm: true } })}>+ Rédiger un article</button>
            <button type="button" className="btn btn-outline" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={() => navigate('/admin/talents', { state: { openForm: true } })}>+ Ajouter un talent</button>
            <button type="button" className="btn btn-outline" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={() => navigate('/admin/programs', { state: { openForm: true } })}>+ Nouveau programme</button>
          </div>
          {drafts > 0 && (
            <p className="text-sm text-muted" style={{ margin: 'var(--space-4) 0 0' }}>
              📝 {plural(drafts, 'article')} en brouillon — <Link to="/admin/news" style={{ color: 'var(--color-primary-inst)' }}>à relire</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
