-- Création de la base de données
CREATE DATABASE IF NOT EXISTS NodeJS;
USE NodeJS;

-- Table Patient
CREATE TABLE IF NOT EXISTS Patient (
    id_patient INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(50) NOT NULL,
    prenom VARCHAR(50) NOT NULL,
    age INT,
    sexe VARCHAR(10),
    tel VARCHAR(20)
);

-- Table Médecin
CREATE TABLE IF NOT EXISTS Medecin (
    id_med INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(50) NOT NULL,
    prenom VARCHAR(50) NOT NULL,
    specialite VARCHAR(50),
    login VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL -- En production, hasher les mots de passe !
);

-- Table Secrétaire
CREATE TABLE IF NOT EXISTS Secretaire (
    id_sec INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(50) NOT NULL,
    prenom VARCHAR(50) NOT NULL,
    login VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

-- Table RendezVous
CREATE TABLE IF NOT EXISTS RendezVous (
    id_rv INT AUTO_INCREMENT PRIMARY KEY,
    daterv DATE NOT NULL,
    heure TIME NOT NULL,
    id_med INT,
    id_patient INT,
    id_sec INT,
    FOREIGN KEY (id_med) REFERENCES Medecin(id_med) ON DELETE SET NULL,
    FOREIGN KEY (id_patient) REFERENCES Patient(id_patient) ON DELETE CASCADE,
    FOREIGN KEY (id_sec) REFERENCES Secretaire(id_sec) ON DELETE SET NULL
);

-- Table Dossier
CREATE TABLE IF NOT EXISTS Dossier (
    id_doss INT AUTO_INCREMENT PRIMARY KEY,
    datecreation DATETIME DEFAULT CURRENT_TIMESTAMP,
    observation TEXT,
    id_patient INT,
    FOREIGN KEY (id_patient) REFERENCES Patient(id_patient) ON DELETE CASCADE
);

-- Données de test (Seed)

-- Secrétaire (mdp: admin)
INSERT INTO Secretaire (nom, prenom, login, password) VALUES 
('Dubois', 'Sophie', 'sophie', 'admin');

-- Médecins (mdp: 1234)
INSERT INTO Medecin (nom, prenom, specialite, login, password) VALUES 
('Martin', 'Jean', 'Généraliste', 'jean', '1234'),
('Bernard', 'Marie', 'Cardiologue', 'marie', '1234');

-- Patients
INSERT INTO Patient (nom, prenom, age, sexe, tel) VALUES 
('Dupont', 'Pierre', 45, 'Homme', '0601020304'),
('Durand', 'Alice', 32, 'Femme', '0605060708');

-- RendezVous
INSERT INTO RendezVous (daterv, heure, id_med, id_patient, id_sec) VALUES 
(CURDATE(), '09:00:00', 1, 1, 1),
(CURDATE(), '10:00:00', 2, 2, 1);
