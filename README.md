# MediCore Center - Gestion Hospitalière

MediCore Center est une application web moderne de gestion de centre médical, conçue pour fluidifier la communication entre secrétariat et corps médical.

## 🚀 Fonctionnalités Implémentées

### 👨‍⚕️ Pour les Médecins

- **Tableau de Bord Personnel** : Vue d'ensemble des consultations du jour et statistiques de fréquentation.
- **Salle d'Attente Interactive** : Alerte visuelle (badge clignotant) dès qu'un patient est signalé "Arrivé" par la secrétaire.
- **Dossier Médical & Notes** : Saisie de comptes-rendus et diagnostics directement durant la consultation.
- **Historique** : Accès rapide au nombre total de patients reçus.

### 📋 Pour le Secrétariat

- **Gestion des Rendez-vous** : Création, modification et annulation des RDV.
- **Signalement d'Arrivée** : Bouton dédié pour marquer un patient comme présent, mettant à jour instantanément la vue du médecin.
- **Vue d'Ensemble** : Monitoring de la salle d'attente directement depuis l'accueil.
- **Historique de Fréquentation** : Statistiques croisées entre médecins et patients.

### 👥 Gestion des Patients

- **Dossiers Détaillés** : Navigation sans changement de page via des lignes extensibles.
- **Historique Complet** : Accès à tous les anciens RDV d'un patient et aux notes laissées par les médecins précédents.
- **Recherche Intelligente** : Filtrage en temps réel par nom, téléphone ou service dans toutes les listes.

### 🔒 Sécurité & UX

- **Connexion par Rôles** : Interfaces distinctes et adaptées pour Secrétaire et Médecin.
- **Protection Autofill** : Champs de connexion isolés pour éviter les suggestions erronées du navigateur.

---

## 🛠 Installation et Démarrage

### 1. Base de données

Assurez-vous d'avoir exécuté le script `database/init.sql` dans votre gestionnaire MySQL.
Ensuite, exécutez le script de migration v2 pour activer les nouvelles fonctionnalités (notes et salle d'attente) :

```bash
cd backend
node migrate_v2.js
```

### 2. Lancer le projet

Lancez **deux terminaux** différents :

**Terminal 1 (Backend)** :

```bash
cd backend
node app.js
```

_Le serveur tourne sur http://localhost:3000_

**Terminal 2 (Frontend)** :

```bash
cd frontend
npm run dev
```

_Accessible sur http://localhost:5173_

---

## 🔑 Comptes de test

**Secrétaire** :

- Login : `sophie` | Password : `admin`

**Médecin** :

- Login : `jean` | Password : `1234`
- Login : `marie` | Password : `1234`
