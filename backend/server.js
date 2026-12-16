import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { dbQuery, dbRun, dbReady } from './database.js';
import { isAdmin, requireAdmin, login } from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Render / Vercel passent par un proxy : nécessaire pour obtenir la vraie IP (limitation des connexions)
app.set('trust proxy', 1);

app.use(cors());
app.use(express.json());

// Servir les fichiers statiques du frontend (React compilé)
app.use(express.static(path.join(__dirname, '../dist')));

// ==========================================
// ROUTES : AUTHENTIFICATION ADMIN
// ==========================================
app.post('/api/auth/login', login);

app.get('/api/auth/me', requireAdmin, (req, res) => {
  res.json({ ok: true });
});

// ==========================================
// ROUTES : ACTUALITÉS (NEWS)
// ==========================================
app.get('/api/news', async (req, res) => {
  try {
    // Le public ne voit que les articles publiés ; l'admin voit aussi les brouillons
    const news = isAdmin(req)
      ? await dbQuery('SELECT * FROM news ORDER BY id DESC')
      : await dbQuery("SELECT * FROM news WHERE status = 'Publié' ORDER BY id DESC");
    res.json(news);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/news', requireAdmin, async (req, res) => {
  const { title, category, date, excerpt, content, image, status } = req.body;
  try {
    const result = await dbRun(
      'INSERT INTO news (title, category, date, excerpt, content, image, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, category, date, excerpt, content, image, status]
    );
    res.status(201).json({ id: result.id, message: 'Article créé' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// ROUTES : PROGRAMMES
// ==========================================
app.get('/api/programs', async (req, res) => {
  try {
    const programs = isAdmin(req)
      ? await dbQuery('SELECT * FROM programs ORDER BY id DESC')
      : await dbQuery("SELECT * FROM programs WHERE status NOT IN ('Brouillon', 'Brouillon / À venir') ORDER BY id DESC");
    res.json(programs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/programs', requireAdmin, async (req, res) => {
  const { title, cohort, capacity, participants, status } = req.body;
  try {
    const result = await dbRun(
      'INSERT INTO programs (title, cohort, capacity, participants, status) VALUES (?, ?, ?, ?, ?)',
      [title, cohort, capacity, participants || 0, status]
    );
    res.status(201).json({ id: result.id, message: 'Programme créé' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// ROUTES : TALENTS
// ==========================================
app.get('/api/talents', async (req, res) => {
  try {
    const talents = isAdmin(req)
      ? await dbQuery('SELECT * FROM talents ORDER BY id DESC')
      : await dbQuery("SELECT * FROM talents WHERE visibility = 'Publique' ORDER BY id DESC");
    res.json(talents);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/talents', requireAdmin, async (req, res) => {
  const { name, author, role, visibility, description, link, image } = req.body;
  try {
    const result = await dbRun(
      'INSERT INTO talents (name, author, role, visibility, description, link, image) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, author, role, visibility || 'Masqué', description, link, image || null]
    );
    res.status(201).json({ id: result.id, message: 'Talent créé' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// ROUTES : BÉNÉVOLES (VOLUNTEERS)
// ==========================================
// Données personnelles (emails, motivations) : réservé à l'admin
app.get('/api/volunteers', requireAdmin, async (req, res) => {
  try {
    const volunteers = await dbQuery('SELECT * FROM volunteers ORDER BY id DESC');
    res.json(volunteers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/volunteers', async (req, res) => {
  const { name, role, expertise, email, motivation } = req.body;
  const date = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  try {
    const result = await dbRun(
      'INSERT INTO volunteers (name, role, expertise, email, motivation, date, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, role || 'Mentor', expertise, email || null, motivation || null, date, 'Nouveau']
    );
    res.status(201).json({ id: result.id, message: 'Candidature reçue' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// ROUTES : MODIFICATION & SUPPRESSION (ADMIN)
// ==========================================
// Seuls les champs listés peuvent être modifiés pour chaque table.
const EDITABLE_FIELDS = {
  news: ['title', 'category', 'date', 'excerpt', 'content', 'image', 'status'],
  programs: ['title', 'cohort', 'capacity', 'participants', 'status'],
  talents: ['name', 'author', 'role', 'description', 'link', 'image', 'visibility'],
  volunteers: ['status'],
};

for (const [table, fields] of Object.entries(EDITABLE_FIELDS)) {
  app.put(`/api/${table}/:id`, requireAdmin, async (req, res) => {
    const updates = fields.filter((field) => req.body[field] !== undefined);
    if (!updates.length) return res.status(400).json({ error: 'Aucun champ à modifier' });
    try {
      const result = await dbRun(
        `UPDATE ${table} SET ${updates.map((field) => `${field} = ?`).join(', ')} WHERE id = ?`,
        [...updates.map((field) => req.body[field]), req.params.id]
      );
      if (!result.changes) return res.status(404).json({ error: 'Élément introuvable' });
      res.json({ message: 'Modifié' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete(`/api/${table}/:id`, requireAdmin, async (req, res) => {
    try {
      const result = await dbRun(`DELETE FROM ${table} WHERE id = ?`, [req.params.id]);
      if (!result.changes) return res.status(404).json({ error: 'Élément introuvable' });
      res.json({ message: 'Supprimé' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
}

// ==========================================
// ROUTE FALLBACK (POUR REACT ROUTER)
// ==========================================
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist', 'index.html'));
});

// Démarrage : on attend que la base soit prête (tables créées) avant d'accepter des requêtes
dbReady
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Serveur CLIC Backend en cours d'exécution sur http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Impossible d'initialiser la base de données :", err.message);
    process.exit(1);
  });
