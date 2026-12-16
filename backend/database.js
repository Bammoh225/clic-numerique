import { createClient } from '@libsql/client';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==========================================
// CONNEXION
// ==========================================
// - En production (Render) : base Turso distante, persistante entre les redéploiements.
//   Variables à définir : TURSO_DATABASE_URL (libsql://...) et TURSO_AUTH_TOKEN.
// - En local : fichier SQLite backend/data/clic.sqlite (comme avant).
const remoteUrl = process.env.TURSO_DATABASE_URL;
const isRemote = Boolean(remoteUrl);

let url = remoteUrl;
if (!isRemote) {
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
  url = `file:${path.join(dataDir, 'clic.sqlite')}`;
}

if (!isRemote && process.env.NODE_ENV === 'production') {
  console.warn('⚠️  TURSO_DATABASE_URL non défini : utilisation du fichier SQLite local, effacé à chaque redéploiement sur Render.');
}

const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

// Données de démonstration : par défaut uniquement en local, jamais dans la base de production
// (sauf si SEED_DEMO_DATA=true est défini explicitement).
const shouldSeed = process.env.SEED_DEMO_DATA ? process.env.SEED_DEMO_DATA === 'true' : !isRemote;

// ==========================================
// REQUÊTES (même interface qu'avant)
// ==========================================
// libSQL refuse `undefined` : comme l'ancien driver sqlite3, on le convertit en NULL.
const toArgs = (params) => params.map((value) => (value === undefined ? null : value));

// Les lignes libSQL sont converties en objets simples pour res.json().
export const dbQuery = async (sql, params = []) => {
  const result = await client.execute({ sql, args: toArgs(params) });
  return result.rows.map((row) => Object.fromEntries(result.columns.map((column) => [column, row[column]])));
};

export const dbRun = async (sql, params = []) => {
  const result = await client.execute({ sql, args: toArgs(params) });
  return {
    id: result.lastInsertRowid !== undefined ? Number(result.lastInsertRowid) : undefined,
    changes: result.rowsAffected,
  };
};

// ==========================================
// SCHÉMA & DONNÉES INITIALES
// ==========================================
const count = async (table) => Number((await dbQuery(`SELECT COUNT(*) AS count FROM ${table}`))[0].count);

async function initDb() {
  await client.batch([
    `CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      excerpt TEXT,
      content TEXT,
      image TEXT,
      status TEXT DEFAULT 'Brouillon'
    )`,
    `CREATE TABLE IF NOT EXISTS programs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      cohort TEXT NOT NULL,
      capacity TEXT,
      participants INTEGER DEFAULT 0,
      status TEXT DEFAULT 'Brouillon'
    )`,
    `CREATE TABLE IF NOT EXISTS talents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      author TEXT NOT NULL,
      role TEXT NOT NULL,
      description TEXT,
      link TEXT,
      image TEXT,
      avatar TEXT,
      visibility TEXT DEFAULT 'Masqué'
    )`,
    `CREATE TABLE IF NOT EXISTS volunteers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      expertise TEXT,
      email TEXT,
      motivation TEXT,
      date TEXT,
      status TEXT DEFAULT 'Nouveau'
    )`,
  ], 'write');

  // Ajoute les colonnes de contact aux anciennes bases locales qui ne les ont pas encore.
  const columns = new Set((await dbQuery('PRAGMA table_info(volunteers)')).map((column) => column.name));
  if (!columns.has('email')) await dbRun('ALTER TABLE volunteers ADD COLUMN email TEXT');
  if (!columns.has('motivation')) await dbRun('ALTER TABLE volunteers ADD COLUMN motivation TEXT');

  if (!shouldSeed) return;

  if ((await count('news')) === 0) {
    console.log('Insertion des données de démonstration (Actualités)...');
    const sql = 'INSERT INTO news (title, category, date, excerpt, image, status) VALUES (?, ?, ?, ?, ?, ?)';
    await client.batch([
      { sql, args: ["Lancement de CLIC en Côte d'Ivoire", 'Événement', '15 Jan 2026', "Une nouvelle ère pour l'inclusion numérique s'ouvre à Abidjan.", 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80', 'Publié'] },
      { sql, args: ['Hackathon : Code ton Avenir', 'Compétition', '02 Fév 2026', 'Retour sur notre premier événement rassemblant 50 jeunes talents.', 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80', 'Publié'] },
      { sql, args: ['Nouveau partenariat', 'Institutionnel', '24 Sept 2026', 'Signature pour accompagner plus de jeunes.', 'https://images.unsplash.com/photo-1543269865-cbf427effbad?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80', 'Brouillon'] },
    ], 'write');
  }

  if ((await count('programs')) === 0) {
    console.log('Insertion des données de démonstration (Programmes)...');
    const sql = 'INSERT INTO programs (title, cohort, capacity, participants, status) VALUES (?, ?, ?, ?, ?)';
    await client.batch([
      { sql, args: ['Bootcamp Développement Web', 'Cohorte 4', '50', 45, 'Inscriptions Ouvertes'] },
      { sql, args: ['Initiation Cybersécurité', 'Cohorte 1', '30', 30, 'En Cours'] },
    ], 'write');
  }

  if ((await count('volunteers')) === 0) {
    console.log('Insertion des données de démonstration (Bénévoles)...');
    const sql = 'INSERT INTO volunteers (name, role, expertise, date, status) VALUES (?, ?, ?, ?, ?)';
    await client.batch([
      { sql, args: ['Kouassi Marc', 'Mentor', 'Cybersécurité', '21 Sept. 2026', 'Nouveau'] },
      { sql, args: ['Sarah Diomandé', 'Formateur', 'UI/UX Design', '19 Sept. 2026', "En attente d'entretien"] },
      { sql, args: ['Yannick B.', 'Staff', 'Organisation', '18 Sept. 2026', 'Validé'] },
    ], 'write');
  }
}

// Le serveur attend cette promesse avant d'accepter des requêtes.
export const dbReady = initDb().then(
  () => console.log(isRemote ? 'Connecté à la base Turso.' : `Connecté à la base SQLite locale (${url}).`)
);
