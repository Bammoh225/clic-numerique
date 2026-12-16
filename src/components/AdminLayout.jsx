import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { adminFetch, clearToken, getToken, loginAdmin, LOGOUT_EVENT } from '../adminApi';

function AdminLogin({ onSuccess }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await loginAdmin(password);
      onSuccess();
    } catch (err) {
      setError(err.message);
      setPassword('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-primary-profond)', padding: 'var(--space-4)' }}>
      <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '380px', backgroundColor: 'var(--color-blanc-pur)', borderRadius: 'var(--radius-md, 12px)', padding: 'var(--space-6)', boxShadow: 'var(--shadow-sm)' }}>
        <img src="/Logo officiel CLIC.png" alt="CLIC" style={{ height: '40px', marginBottom: 'var(--space-4)' }} />
        <h1 style={{ fontSize: 'var(--text-xl)', margin: '0 0 8px', fontFamily: 'var(--font-ui)' }}>Espace administration</h1>
        <p className="text-muted text-sm" style={{ margin: '0 0 var(--space-4)' }}>Accès réservé à l'équipe CLIC.</p>
        <label htmlFor="admin-password" style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: 'var(--text-sm)' }}>Mot de passe</label>
        <input id="admin-password" type="password" autoComplete="current-password" autoFocus required value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid var(--color-gris-bordure)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-ui)', fontSize: 'var(--text-base)', boxSizing: 'border-box' }} />
        {error && <p role="alert" style={{ color: '#D32F2F', fontSize: 'var(--text-sm)', margin: '12px 0 0' }}>{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%', marginTop: 'var(--space-4)', justifyContent: 'center' }}>
          {submitting ? 'Connexion…' : 'Se connecter'}
        </button>
        <NavLink to="/" className="text-sm" style={{ display: 'block', textAlign: 'center', marginTop: 'var(--space-4)', color: 'var(--color-primary-inst)' }}>← Retour au site public</NavLink>
      </form>
    </main>
  );
}

function AdminLayout() {
  const location = useLocation();
  // 'checking' | 'in' | 'out'
  const [session, setSession] = useState(getToken() ? 'checking' : 'out');

  useEffect(() => {
    const onLogout = () => setSession('out');
    window.addEventListener(LOGOUT_EVENT, onLogout);
    if (getToken()) {
      adminFetch('/api/auth/me')
        .then((res) => setSession(res.ok ? 'in' : 'out'))
        .catch(() => setSession('out'));
    }
    return () => window.removeEventListener(LOGOUT_EVENT, onLogout);
  }, []);

  if (session === 'checking') return <p role="status" style={{ padding: 'var(--space-6)' }}>Vérification de la session…</p>;
  if (session === 'out') return <AdminLogin onSuccess={() => setSession('in')} />;

  const getPageTitle = () => {
    if (location.pathname === '/admin') return 'Tableau de Bord';
    if (location.pathname === '/admin/news') return 'Gestion des Actualités';
    if (location.pathname === '/admin/programs') return 'Programmes & Cohortes';
    if (location.pathname === '/admin/talents') return 'Vitrine des Talents';
    if (location.pathname === '/admin/volunteers') return 'Candidatures Bénévoles';
    return 'Administration';
  };

  return (
    <div className="admin-layout">
      
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div style={{ padding: 'var(--space-4)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <img src="/Logo officiel CLIC.png" alt="CLIC Logo" style={{ height: '32px', filter: 'brightness(0) invert(1)' }} />
          <p className="font-mono text-xs" style={{ color: 'var(--color-accent-turq)', marginTop: '8px' }}>ADMINISTRATION</p>
        </div>

        <nav style={{ padding: 'var(--space-4) 0', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <NavLink to="/admin" end className={({isActive}) => isActive ? "admin-link active" : "admin-link"}>
            📊 Vue d'ensemble
          </NavLink>
          <NavLink to="/admin/news" className={({isActive}) => isActive ? "admin-link active" : "admin-link"}>
            📰 Actualités & Blog
          </NavLink>
          <NavLink to="/admin/programs" className={({isActive}) => isActive ? "admin-link active" : "admin-link"}>
            🎓 Programmes & Cohortes
          </NavLink>
          <NavLink to="/admin/talents" className={({isActive}) => isActive ? "admin-link active" : "admin-link"}>
            🌟 Vitrine des Talents
          </NavLink>
          <NavLink to="/admin/volunteers" className={({isActive}) => isActive ? "admin-link active" : "admin-link"}>
            🤝 Candidatures Bénévoles
          </NavLink>
        </nav>

        <div style={{ padding: 'var(--space-4)', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <NavLink to="/" style={{ color: 'var(--color-blanc-pur)', fontSize: 'var(--text-sm)', textDecoration: 'underline' }}>← Retour au site public</NavLink>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-content">
        
        {/* Topbar */}
        <header style={{ backgroundColor: 'var(--color-blanc-pur)', height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 var(--space-6)', borderBottom: '1px solid var(--color-gris-bordure)', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontSize: 'var(--text-xl)', margin: 0, color: 'var(--color-noir-digital)', fontFamily: 'var(--font-ui)', fontWeight: 600 }}>{getPageTitle()}</h2>
          <button type="button" className="btn btn-outline" onClick={clearToken}>
            Se déconnecter
          </button>
        </header>

        {/* Content */}
        <main style={{ padding: 'var(--space-6)', flexGrow: 1, overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>
      
    </div>
  );
}

export default AdminLayout;
