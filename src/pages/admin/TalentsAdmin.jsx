import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { adminFetch, adminSend } from '../../adminApi';

function TalentsAdmin() {
  const location = useLocation();
  const [showForm, setShowForm] = useState(Boolean(location.state?.openForm));
  const [projects, setProjects] = useState([]);

  // Form State
  const [name, setName] = useState('');
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('');
  const [link, setLink] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [visibility, setVisibility] = useState('Publique');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setName('');
    setAuthor('');
    setRole('');
    setLink('');
    setDescription('');
    setImage('');
    setVisibility('Publique');
    setError('');
  };

  const startEdit = (proj) => {
    setEditingId(proj.id);
    setName(proj.name || '');
    setAuthor(proj.author || '');
    setRole(proj.role || '');
    setLink(proj.link || '');
    setDescription(proj.description || '');
    setImage(proj.image || '');
    setVisibility(proj.visibility || 'Masqué');
    setError('');
    setShowForm(true);
  };

  const handleDelete = async (proj) => {
    if (!window.confirm(`Retirer définitivement « ${proj.name} » de la vitrine ?\n(Pour le cacher sans le supprimer, éditez-le et choisissez « Masqué ».)`)) return;
    try {
      await adminSend(`/api/talents/${proj.id}`, 'DELETE');
      fetchTalents();
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchTalents = async () => {
    try {
      const response = await adminFetch('/api/talents');
      const data = await response.json();
      setProjects(data);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  useEffect(() => {
    fetchTalents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { name, author, role, link, description, image: image.trim() || null, visibility };
    try {
      if (editingId) {
        await adminSend(`/api/talents/${editingId}`, 'PUT', payload);
      } else {
        await adminSend('/api/talents', 'POST', payload);
      }
      resetForm();
      fetchTalents();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
        <p className="text-muted">Mettez en avant les meilleurs projets réalisés par nos apprenants.</p>
        <button className="btn btn-primary" onClick={() => (showForm ? resetForm() : setShowForm(true))}>
          {showForm ? 'Annuler' : '+ Ajouter un Talent'}
        </button>
      </div>

      {error && <p role="alert" style={{ color: '#D32F2F', marginBottom: 'var(--space-3)' }}>{error}</p>}

      {showForm ? (
        <div className="card" style={{ padding: 'var(--space-6)', backgroundColor: 'var(--color-blanc-pur)' }}>
          <h3 style={{ marginBottom: 'var(--space-4)' }}>{editingId ? 'Modifier le talent' : 'Nouveau profil talent'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-3)' }}>
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Nom du projet / application</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Ex: CLIC Market" style={{ width: '100%', padding: '12px', border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Lien (URL)</label>
                <input type="url" value={link} onChange={e => setLink(e.target.value)} placeholder="https://" style={{ width: '100%', padding: '12px', border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-3)' }}>
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Nom de l'étudiant</label>
                <input type="text" value={author} onChange={e => setAuthor(e.target.value)} required placeholder="Ex: Jean B." style={{ width: '100%', padding: '12px', border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Rôle / Spécialité</label>
                <input type="text" value={role} onChange={e => setRole(e.target.value)} required placeholder="Ex: Développeur Backend" style={{ width: '100%', padding: '12px', border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-3)' }}>
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Image (URL, optionnelle)</label>
                <input type="url" value={image} onChange={e => setImage(e.target.value)} placeholder="https://…" style={{ width: '100%', padding: '12px', border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Visibilité</label>
                <select value={visibility} onChange={e => setVisibility(e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)', backgroundColor: 'white' }}>
                  <option>Publique</option>
                  <option>Masqué</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: 'var(--space-4)' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Description du projet</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} rows="3" placeholder="Description courte des technologies utilisées et de l'impact..." style={{ width: '100%', padding: '12px', border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)', resize: 'vertical' }}></textarea>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', borderTop: '1px solid var(--color-gris-bordure)', paddingTop: 'var(--space-4)' }}>
              <button type="button" className="btn btn-outline" onClick={resetForm}>Annuler</button>
              <button type="submit" className="btn btn-primary">{editingId ? 'Enregistrer les modifications' : 'Ajouter à la vitrine'}</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="card">
           <div className="table-responsive"><table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--text-sm)' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-gris-bg)', color: 'var(--color-gris-texte)', borderBottom: '1px solid var(--color-gris-bordure)' }}>
                <th style={{ padding: '16px' }}>Projet</th>
                <th style={{ padding: '16px' }}>Étudiant</th>
                <th style={{ padding: '16px' }}>Rôle</th>
                <th style={{ padding: '16px' }}>Visibilité</th>
                <th style={{ padding: '16px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '16px', textAlign: 'center', color: 'var(--color-gris-texte)' }}>Aucun talent trouvé.</td>
                </tr>
              )}
              {projects.map((proj) => (
                <tr key={proj.id} style={{ borderBottom: '1px solid var(--color-gris-clair)' }}>
                  <td style={{ padding: '16px', fontWeight: 600 }}>{proj.name}</td>
                  <td style={{ padding: '16px' }}>{proj.author}</td>
                  <td style={{ padding: '16px' }}>{proj.role}</td>
                  <td style={{ padding: '16px' }}>
                    <span className="badge" style={{ backgroundColor: proj.visibility === 'Publique' ? '#E8F5E9' : '#FFF3E0', color: proj.visibility === 'Publique' ? '#388E3C' : '#F57C00' }}>{proj.visibility}</span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'right' }}>
                    <button type="button" onClick={() => startEdit(proj)} style={{ border: 'none', background: 'transparent', color: 'var(--color-primary-inst)', cursor: 'pointer', fontWeight: 600, marginRight: '16px' }}>Éditer</button>
                    <button type="button" onClick={() => handleDelete(proj)} style={{ border: 'none', background: 'transparent', color: '#D32F2F', cursor: 'pointer', fontWeight: 600 }}>Retirer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
      )}
    </div>
  );
}

export default TalentsAdmin;
