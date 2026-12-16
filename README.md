# CLIC Numérique - Application Fullstack

Ce dépôt contient le code source complet de la plateforme web de **CLIC (Centre pour l'Inclusion et la Culture du Numérique)** en Côte d'Ivoire.

Il s'agit d'une application de type **MERN/SERN** (SQLite, Express, React, Node.js) comprenant un site public et un espace d'administration complet.

## Architecture

* **Frontend** : React.js (Vite), CSS Vanille (système de design et charte graphique CLIC).
* **Backend** : Node.js, Express.
* **Base de données** : SQLite — fichier local en développement, [Turso](https://turso.tech) (SQLite hébergé) en production.

---

## 🚀 Comment lancer l'application pour une Démo ?

Pour pouvoir faire une démo complète de bout en bout (site public + dashboard administrateur), vous devez démarrer les 2 serveurs (Backend et Frontend).

### Étape 1 : Lancer le Backend (API & Base de données)

Ouvrez un terminal et naviguez dans le dossier `backend` :
```bash
cd backend
npm install
cp .env.example .env   # puis choisissez un mot de passe dans ADMIN_PASSWORD
npm run dev
```
*(Le serveur backend démarrera sur `http://localhost:3000` et créera la base de données automatiquement si elle n'existe pas).*

### Étape 2 : Lancer le Frontend (React)

Ouvrez un **deuxième terminal** à la racine du projet (le dossier contenant ce README) :
```bash
npm install
npm run dev
```
*(L'interface web démarrera sur `http://localhost:5173` ou `5174`).*

---

## 💡 Scénario de Démo Suggéré (De bout en bout)

Pour montrer la puissance de la plateforme à votre équipe, suivez ce flux :

1. **Visiteur public** : Allez sur la page **"S'engager" (Bénévolat)** et remplissez le formulaire avec un profil inventé. Validez la soumission.
2. **Espace Admin** : Cliquez sur le lien "Admin" en bas de page et connectez-vous avec le mot de passe défini dans `ADMIN_PASSWORD`.
3. **Validation** : Allez dans la rubrique **"Bénévoles"**. Vous verrez la candidature que vous venez de soumettre s'afficher en temps réel.
4. **Gestion de contenu** : Allez dans **"Actualités"**, rédigez un faux article et choisissez le statut "Publié".
5. **Résultat public** : Retournez sur le site public (page Actualités ou Accueil), l'article apparaîtra immédiatement.

Tout est entièrement connecté et géré de manière persistante par la base de données SQLite (Turso en production) !

---

## 🔒 Accès administrateur

L'espace `/admin` et toutes les opérations d'écriture de l'API sont protégés par mot de passe.

| Variable | Rôle |
| --- | --- |
| `ADMIN_PASSWORD` | **Obligatoire.** Mot de passe de l'espace admin. Sans elle, la connexion est désactivée. |
| `ADMIN_SECRET` | Optionnelle. Clé de signature des sessions (chaîne aléatoire longue). Sans elle, les sessions expirent à chaque redémarrage. |

* **En local** : dans `backend/.env` (jamais commité).
* **En production (Render)** : onglet *Environment* du service backend.

Les sessions durent 8 heures. Après 5 mots de passe erronés, une IP est bloquée 15 minutes.
Côté public, l'API ne renvoie que les contenus publiés ; la liste des bénévoles (données personnelles) est réservée à l'admin.

---

## 🗄️ Base de données en production (Turso)

Sur l'offre gratuite de Render, le disque est effacé à chaque redéploiement : un fichier SQLite local y serait perdu.
En production, le backend utilise donc **Turso**, une base SQLite hébergée (offre gratuite). Le code est le même :
sans variable Turso, il utilise `backend/data/clic.sqlite`.

### Mise en place (une seule fois)

1. Créez un compte sur [turso.tech](https://turso.tech) et installez la CLI :
   ```bash
   curl -sSfL https://get.tur.so/install.sh | bash
   turso auth login
   ```
2. Créez la base :
   * **base vide** : `turso db create clic`
   * **ou à partir de votre base locale** (pour reprendre vos contenus) : `turso db create clic --from-file backend/data/clic.sqlite`
3. Récupérez l'URL et un jeton :
   ```bash
   turso db show clic --url
   turso db tokens create clic
   ```
4. Sur **Render** → service backend → *Environment*, ajoutez :

| Variable | Valeur |
| --- | --- |
| `TURSO_DATABASE_URL` | l'URL `libsql://…` de l'étape 3 |
| `TURSO_AUTH_TOKEN` | le jeton de l'étape 3 |
| `ADMIN_PASSWORD` | le mot de passe de l'espace admin |
| `ADMIN_SECRET` | une longue chaîne aléatoire |

Au démarrage, le backend crée les tables manquantes. Les données de démonstration ne sont **pas** insérées dans Turso
(forcez-les avec `SEED_DEMO_DATA=true` si besoin). Les logs Render doivent afficher « Connecté à la base Turso. ».

> ⚠️ Le jeton Turso donne un accès complet à la base : ne le commitez jamais et ne le mettez pas dans le frontend.
