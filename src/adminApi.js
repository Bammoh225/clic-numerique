// Gestion de la session administrateur (jeton stocké pour la durée de l'onglet).
const TOKEN_KEY = 'clic-admin-token';
export const LOGOUT_EVENT = 'clic-admin-logout';

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token) => sessionStorage.setItem(TOKEN_KEY, token);

export const clearToken = () => {
  sessionStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event(LOGOUT_EVENT));
};

// fetch() authentifié pour l'espace admin : ajoute le jeton et déconnecte si la session a expiré.
export async function adminFetch(url, options = {}) {
  const token = getToken();
  const response = await fetch(url, {
    ...options,
    headers: { ...(options.headers || {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (response.status === 401) clearToken();
  return response;
}

// Envoie une création / modification / suppression et lève une erreur lisible en cas d'échec.
export async function adminSend(url, method, body) {
  const response = await adminFetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "L'opération a échoué");
  return data;
}

export async function loginAdmin(password) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Connexion impossible');
  setToken(data.token);
}
