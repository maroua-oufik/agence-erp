# Plateforme de gestion commerciale (ERP léger) pour agences web

Application full-stack permettant à une agence web de gérer ses clients, devis, factures, projets et statistiques commerciales.

**Stack :** React.js (Vite + Tailwind CSS) · Node.js / Express.js · MySQL · JWT

---

## 📁 Structure du projet

```text
agence-erp/
├── backend/          → API REST (Node.js/Express, architecture MVC)
├── frontend/          → Application React (Vite, Tailwind CSS)
└── docs/              → Cahier des charges, MCD/MLD, UML, planning, doc API
```

---

## 🚀 Installation et démarrage

### Prérequis

- Node.js ≥ 18
- MySQL ≥ 8.0
- npm

### 1. Base de données

```bash
mysql -u root -p < backend/database/schema.sql
```

Cela crée la base `agence_erp` et toutes les tables nécessaires.

### 2. Backend

```bash
cd backend
cp .env.example .env
# éditez .env pour renseigner vos identifiants MySQL (DB_USER, DB_PASSWORD, ...)
npm install
npm run dev       # démarre l'API sur http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev       # démarre l'application sur http://localhost:5173
```

Ouvrez http://localhost:5173

---

## 📚 Documentation

Le dossier `docs/` contient :

| Fichier | Contenu |
|---------|---------|
| `01-cahier-des-charges.md` | Analyse fonctionnelle complète et cahier des charges |
| `02-architecture.md` | Architecture logicielle (MVC), structure des dossiers |
| `03-mcd-mld.md` | Modèle Conceptuel et Logique de Données, schéma relationnel |
| `04-api-documentation.md` | Documentation complète de l'API REST |
| `05-uml-diagrams.md` | Diagrammes UML (cas d'utilisation, classes, séquences) |
| `06-plan-developpement.md` | Plan de développement détaillé étape par étape |
| `07-planning.md` | Planning de réalisation du projet |

---

## 🔐 Sécurité

- Authentification par JWT (jetons signés, expiration configurable)
- Mots de passe hashés avec bcrypt
- Contrôle d'accès basé sur les rôles (admin / employé)
- Validation des données côté serveur (express-validator)
- Protection des en-têtes HTTP (helmet)
- Limitation du taux de requêtes (express-rate-limit)
- Requêtes SQL paramétrées (protection contre les injections SQL)

---

## 🧩 Fonctionnalités principales

- Authentification JWT avec rôles Admin / Employé
- Gestion des clients (CRUD, recherche)
- Gestion des devis (lignes dynamiques, calcul automatique TVA/HT/TTC, génération PDF)
- Gestion des factures (création directe ou depuis un devis accepté, PDF)
- Gestion des projets liés aux clients
- Tableau de bord avec statistiques et graphiques (Recharts)
- Notifications automatiques (devis expirés, factures en retard, nouveaux projets)
- Mode clair / sombre, interface responsive
