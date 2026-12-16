import React, { useState, useEffect } from 'react';
import { adminFetch, adminSend } from '../../adminApi';

const STATUSES = ['Nouveau', "En attente d'entretien", 'Validé', 'Refusé'];
const STATUS_COLORS = {
  Nouveau: { backgroundColor: '#FFF9C4', color: '#8D6E00' },
  Validé: { backgroundColor: '#E8F5E9', color: '#388E3C' },
  Refusé: { backgroundColor: '#FFEBEE', color: '#C62828' },
};
const DEFAULT_STATUS_COLOR = { backgroundColor: '#E3F2FD', color: '#1976D2' };
export const volunteerBadgeStyle = (status) => STATUS_COLORS[status] || DEFAULT_STATUS_COLOR;

function VolunteersAdmin() {
  const [volunteers, setVolunteers] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState('');

  const changeStatus = async (vol, status) => {
    if (!status || status === vol.status) return;
    try {
      await adminSend(`/api/volunteers/${vol.id}`, 'PUT', { status });
      setVolunteers((list) => list.map((item) => (item.id === vol.id ? { ...item, status } : item)));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (vol) => {
    if (!window.confirm(`Supprimer définitivement la candidature de ${vol.name} ?\nSes données personnelles seront effacées.`)) return;
    try {
      await adminSend(`/api/volunteers/${vol.id}`, 'DELETE');
      setVolunteers((list) => list.filter((item) => item.id !== vol.id));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchVolunteers = async () => {
    try {
      const response = await adminFetch('/api/volunteers');
      const data = await response.json();
      setVolunteers(data);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  useEffect(() => {
    fetchVolunteers();
  }, []);

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <p className="text-muted">Gérez les candidatures reçues via le formulaire de bénévolat.</p>
      </div>

      {error && <p role="alert" style={{ color: '#D32F2F', marginBottom: 'var(--space-3)' }}>{error}</p>}

      <div className="card">
         <div className="table-responsive"><table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--text-sm)' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--color-gris-bg)', color: 'var(--color-gris-texte)', borderBottom: '1px solid var(--color-gris-bordure)' }}>
              <th style={{ padding: '16px' }}>Candidat</th>
              <th style={{ padding: '16px' }}>Type de Bénévolat</th>
              <th style={{ padding: '16px' }}>Expertise</th>
              <th style={{ padding: '16px' }}>Date</th>
              <th style={{ padding: '16px' }}>Statut</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {volunteers.length === 0 && (
              <tr>
                <td colSpan="6" style={{ padding: '16px', textAlign: 'center', color: 'var(--color-gris-texte)' }}>Aucune candidature trouvée.</td>
              </tr>
            )}
            {volunteers.map((vol) => (
              <React.Fragment key={vol.id}>
                <tr style={{ borderBottom: openId === vol.id ? 'none' : '1px solid var(--color-gris-clair)' }}>
                  <td style={{ padding: '16px', fontWeight: 600 }}>{vol.name}</td>
                  <td style={{ padding: '16px' }}>{vol.role}</td>
                  <td style={{ padding: '16px' }}>{vol.expertise}</td>
                  <td style={{ padding: '16px', fontFamily: 'var(--font-mono)' }}>{vol.date}</td>
                  <td style={{ padding: '16px' }}>
                    <span className="badge" style={volunteerBadgeStyle(vol.status)}>{vol.status}</span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button type="button" aria-expanded={openId === vol.id} onClick={() => setOpenId(openId === vol.id ? null : vol.id)} style={{ border: 'none', background: 'transparent', color: 'var(--color-primary-inst)', cursor: 'pointer', fontWeight: 600, marginRight: '16px' }}>
                      {openId === vol.id ? 'Fermer' : 'Voir profil'}
                    </button>
                    <select aria-label={`Statut de ${vol.name}`} value={vol.status} onChange={(e) => changeStatus(vol, e.target.value)} style={{ border: '1px solid var(--color-gris-bordure)', borderRadius: '4px', padding: '4px 8px', fontSize: '12px', marginRight: '16px' }}>
                      {!STATUSES.includes(vol.status) && <option>{vol.status}</option>}
                      {STATUSES.map((status) => <option key={status}>{status}</option>)}
                    </select>
                    <button type="button" onClick={() => handleDelete(vol)} style={{ border: 'none', background: 'transparent', color: '#D32F2F', cursor: 'pointer', fontWeight: 600 }}>Supprimer</button>
                  </td>
                </tr>
                {openId === vol.id && (
                  <tr style={{ borderBottom: '1px solid var(--color-gris-clair)', backgroundColor: 'var(--color-gris-bg)' }}>
                    <td colSpan="6" style={{ padding: '16px' }}>
                      <p style={{ margin: '0 0 8px' }}>
                        <strong>Email : </strong>
                        {vol.email ? <a href={`mailto:${vol.email}`}>{vol.email}</a> : <span className="text-muted">non renseigné</span>}
                      </p>
                      <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                        <strong>Motivation : </strong>
                        {vol.motivation || <span className="text-muted">non renseignée</span>}
                      </p>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}

export default VolunteersAdmin;
