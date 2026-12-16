import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { adminFetch, adminSend } from '../../adminApi';
import { renderInline, toggleMarker, toParagraphs } from '../../inlineFormat';

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80';

function NewsAdmin() {
  const location = useLocation();
  const [showForm, setShowForm] = useState(Boolean(location.state?.openForm));
  const [articles, setArticles] = useState([]);
  
  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Événement');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('Brouillon');
  const [image, setImage] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);
  const contentRef = useRef(null);

  // Gras / italique : entoure la sélection de ** ou * (syntaxe Markdown, rendue sur la page Article)
  const applyFormat = (marker) => {
    const textarea = contentRef.current;
    if (!textarea) return;
    const result = toggleMarker(content, textarea.selectionStart, textarea.selectionEnd, marker);
    setContent(result.value);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(result.start, result.end);
    });
  };

  const handleEditorKeyDown = (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const key = e.key.toLowerCase();
    if (key === 'b' || key === 'i') {
      e.preventDefault();
      applyFormat(key === 'b' ? '**' : '*');
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setTitle('');
    setCategory('Événement');
    setExcerpt('');
    setContent('');
    setStatus('Brouillon');
    setImage('');
    setError('');
    setPreview(false);
  };

  const startEdit = (art) => {
    setEditingId(art.id);
    setTitle(art.title || '');
    setCategory(art.category || 'Événement');
    setExcerpt(art.excerpt || '');
    setContent(art.content || '');
    setStatus(art.status || 'Brouillon');
    setImage(art.image || '');
    setError('');
    setShowForm(true);
  };

  const handleDelete = async (art) => {
    if (!window.confirm(`Supprimer définitivement l'article « ${art.title} » ?`)) return;
    try {
      await adminSend(`/api/news/${art.id}`, 'DELETE');
      fetchNews();
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchNews = async () => {
    try {
      const response = await adminFetch('/api/news');
      const data = await response.json();
      setArticles(data);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleSubmit = async (e, forceStatus) => {
    if (e) e.preventDefault();
    if (!title.trim()) return setError("Le titre de l'article est obligatoire.");
    const payload = { title, category, excerpt, content, image: image.trim() || DEFAULT_IMAGE, status: forceStatus || status };
    try {
      if (editingId) {
        await adminSend(`/api/news/${editingId}`, 'PUT', payload);
      } else {
        await adminSend('/api/news', 'POST', {
          ...payload,
          date: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }),
        });
      }
      resetForm();
      fetchNews();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
        <p className="text-muted">Gérez les articles de blog et actualités affichés sur le site public.</p>
        <button className="btn btn-primary" onClick={() => (showForm ? resetForm() : setShowForm(true))}>
          {showForm ? 'Annuler' : '+ Nouvel article'}
        </button>
      </div>

      {error && <p role="alert" style={{ color: '#D32F2F', marginBottom: 'var(--space-3)' }}>{error}</p>}

      {showForm ? (
        <div className="card" style={{ padding: 'var(--space-6)', backgroundColor: 'var(--color-blanc-pur)' }}>
          <h3 style={{ marginBottom: 'var(--space-4)' }}>{editingId ? "Modifier l'article" : 'Rédiger un article'}</h3>
          <form>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-4)' }}>
              
              <div style={{ marginBottom: 'var(--space-3)' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Titre de l'article</label>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex: Cérémonie de remise des diplômes" style={{ width: '100%', padding: '12px', border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-ui)', fontSize: 'var(--text-base)' }} />
              </div>

              <div style={{ marginBottom: 'var(--space-3)' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Catégorie</label>
                <select value={category} onChange={e => setCategory(e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-ui)', fontSize: 'var(--text-base)', backgroundColor: 'white' }}>
                  <option>Événement</option>
                  <option>Institutionnel</option>
                  <option>Impact</option>
                  <option>Programme</option>
                  <option>Compétition</option>
                </select>
              </div>

            </div>

            <div style={{ marginBottom: 'var(--space-3)' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Image (URL, optionnelle)</label>
              <input type="url" value={image} onChange={e => setImage(e.target.value)} placeholder="https://… (une image par défaut est utilisée si vide)" style={{ width: '100%', padding: '12px', border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-ui)', fontSize: 'var(--text-base)' }} />
            </div>

            <div style={{ marginBottom: 'var(--space-3)' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Extrait (Court résumé pour la carte)</label>
              <textarea value={excerpt} onChange={e => setExcerpt(e.target.value)} rows="2" placeholder="Saisissez un bref résumé..." style={{ width: '100%', padding: '12px', border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-ui)', fontSize: 'var(--text-base)', resize: 'vertical' }}></textarea>
            </div>

            <div style={{ marginBottom: 'var(--space-4)' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Contenu de l'article</label>
              <div style={{ border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                <div role="toolbar" aria-label="Mise en forme" style={{ backgroundColor: 'var(--color-gris-bg)', padding: '8px', borderBottom: '1px solid var(--color-gris-bordure)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button type="button" onClick={() => applyFormat('**')} disabled={preview} title="Gras (Ctrl+B)" aria-label="Gras" style={{ padding: '4px 8px', border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: 'bold' }}>B</button>
                  <button type="button" onClick={() => applyFormat('*')} disabled={preview} title="Italique (Ctrl+I)" aria-label="Italique" style={{ padding: '4px 8px', border: 'none', background: 'transparent', cursor: 'pointer', fontStyle: 'italic' }}>I</button>
                  <button type="button" onClick={() => setPreview(!preview)} aria-pressed={preview} style={{ padding: '4px 8px', border: 'none', background: 'transparent', cursor: 'pointer', marginLeft: 'auto', fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--color-primary-inst)' }}>
                    {preview ? '✎ Modifier' : '👁 Aperçu'}
                  </button>
                </div>
                {preview ? (
                  <div style={{ padding: '12px', minHeight: '240px', fontFamily: 'var(--font-ui)', fontSize: 'var(--text-base)', lineHeight: 1.7 }}>
                    {toParagraphs(content).length
                      ? toParagraphs(content).map((paragraph, index) => <p key={index} style={{ whiteSpace: 'pre-wrap', margin: '0 0 1em' }}>{renderInline(paragraph)}</p>)
                      : <p className="text-muted">Rien à prévisualiser.</p>}
                  </div>
                ) : (
                  <textarea ref={contentRef} value={content} onChange={e => setContent(e.target.value)} onKeyDown={handleEditorKeyDown} rows="10" placeholder="Le corps de l'article..." style={{ width: '100%', padding: '12px', border: 'none', fontFamily: 'var(--font-ui)', fontSize: 'var(--text-base)', resize: 'vertical', outline: 'none' }}></textarea>
                )}
              </div>
              <p className="text-xs text-muted" style={{ margin: '6px 0 0' }}>
                Sélectionnez du texte puis cliquez sur <strong>B</strong> ou <em>I</em> (ou Ctrl+B / Ctrl+I). Laissez une ligne vide entre deux paragraphes.
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', borderTop: '1px solid var(--color-gris-bordure)', paddingTop: 'var(--space-4)' }}>
              <button type="button" className="btn btn-outline" onClick={resetForm}>Annuler</button>
              <button type="button" className="btn" style={{ backgroundColor: 'var(--color-gris-bg)', color: 'var(--color-noir-digital)' }} onClick={(e) => handleSubmit(e, 'Brouillon')}>Enregistrer en brouillon</button>
              <button type="button" className="btn btn-primary" onClick={(e) => handleSubmit(e, 'Publié')}>{editingId && status === 'Publié' ? 'Enregistrer' : "Publier l'article"}</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="card">
           <div className="table-responsive"><table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--text-sm)' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-gris-bg)', color: 'var(--color-gris-texte)', borderBottom: '1px solid var(--color-gris-bordure)' }}>
                <th style={{ padding: '16px' }}>Titre</th>
                <th style={{ padding: '16px' }}>Catégorie</th>
                <th style={{ padding: '16px' }}>Date</th>
                <th style={{ padding: '16px' }}>Statut</th>
                <th style={{ padding: '16px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '16px', textAlign: 'center', color: 'var(--color-gris-texte)' }}>Aucun article trouvé.</td>
                </tr>
              )}
              {articles.map((art) => (
                <tr key={art.id} style={{ borderBottom: '1px solid var(--color-gris-clair)' }}>
                  <td style={{ padding: '16px', fontWeight: 600 }}>{art.title}</td>
                  <td style={{ padding: '16px' }}>{art.category}</td>
                  <td style={{ padding: '16px', fontFamily: 'var(--font-mono)' }}>{art.date}</td>
                  <td style={{ padding: '16px' }}>
                    {art.status === 'Publié' ? (
                      <span className="badge" style={{ backgroundColor: '#E8F5E9', color: '#388E3C' }}>Publié</span>
                    ) : (
                      <span className="badge" style={{ backgroundColor: '#FFF3E0', color: '#F57C00' }}>Brouillon</span>
                    )}
                  </td>
                  <td style={{ padding: '16px', textAlign: 'right' }}>
                    <button type="button" onClick={() => startEdit(art)} style={{ border: 'none', background: 'transparent', color: 'var(--color-primary-inst)', cursor: 'pointer', fontWeight: 600, marginRight: '16px' }}>Éditer</button>
                    <button type="button" onClick={() => handleDelete(art)} style={{ border: 'none', background: 'transparent', color: '#D32F2F', cursor: 'pointer', fontWeight: 600 }}>Supprimer</button>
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

export default NewsAdmin;
