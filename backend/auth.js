import crypto from 'crypto';

// Mot de passe administrateur : à définir via la variable d'environnement ADMIN_PASSWORD
// (en local : `ADMIN_PASSWORD=monmotdepasse npm run dev`, sur Render : onglet "Environment").
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

// Clé de signature des jetons. Si ADMIN_SECRET n'est pas défini, une clé aléatoire est
// générée au démarrage : les sessions sont alors invalidées à chaque redémarrage du serveur.
const SECRET = process.env.ADMIN_SECRET || crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 heures

// Limitation des tentatives de connexion : 5 échecs par IP sur 15 minutes.
const MAX_FAILED_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map();

if (!ADMIN_PASSWORD) {
  console.warn("⚠️  ADMIN_PASSWORD n'est pas défini : la connexion à l'espace admin est désactivée.");
}

const sign = (value) => crypto.createHmac('sha256', SECRET).update(value).digest('hex');

const safeEqual = (a, b) => {
  const bufA = crypto.createHash('sha256').update(String(a)).digest();
  const bufB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(bufA, bufB);
};

const createToken = () => {
  const expiresAt = String(Date.now() + TOKEN_TTL_MS);
  return { token: `${expiresAt}.${sign(expiresAt)}`, expiresAt: Number(expiresAt) };
};

const verifyToken = (token) => {
  if (typeof token !== 'string') return false;
  const [expiresAt, signature] = token.split('.');
  if (!expiresAt || !signature) return false;
  if (!safeEqual(signature, sign(expiresAt))) return false;
  return Number(expiresAt) > Date.now();
};

const getBearerToken = (req) => {
  const header = req.get('authorization') || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
};

export const isAdmin = (req) => verifyToken(getBearerToken(req));

export const requireAdmin = (req, res, next) => {
  if (isAdmin(req)) return next();
  res.status(401).json({ error: 'Authentification requise' });
};

export const login = (req, res) => {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({ error: "L'espace admin n'est pas configuré (ADMIN_PASSWORD manquant)." });
  }

  const ip = req.ip;
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (entry && now - entry.first > ATTEMPT_WINDOW_MS) failedAttempts.delete(ip);
  const current = failedAttempts.get(ip);
  if (current && current.count >= MAX_FAILED_ATTEMPTS) {
    return res.status(429).json({ error: 'Trop de tentatives. Réessayez dans quelques minutes.' });
  }

  const { password } = req.body || {};
  if (typeof password !== 'string' || !safeEqual(password, ADMIN_PASSWORD)) {
    failedAttempts.set(ip, { first: current?.first ?? now, count: (current?.count ?? 0) + 1 });
    return res.status(401).json({ error: 'Mot de passe incorrect' });
  }

  failedAttempts.delete(ip);
  res.json(createToken());
};
