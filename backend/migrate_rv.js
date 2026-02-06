const mysql = require("mysql2/promise");

const dbConfig = {
  host: "localhost",
  user: "root",
  password: "",
  database: "NodeJS",
};

async function migrate() {
  try {
    const db = await mysql.createConnection(dbConfig);
    console.log("Connexion à la base de données pour migration...");

    // Ajout de la colonne statut (0 = à venir, 1 = terminé)
    await db.query("ALTER TABLE RendezVous ADD COLUMN statut INT DEFAULT 0");
    console.log("Colonne 'statut' ajoutée à la table RendezVous !");

    await db.end();
  } catch (err) {
    if (err.code === "ER_DUP_COLUMN_NAME") {
      console.log("La colonne existe déjà.");
    } else {
      console.error("Erreur de migration :", err.message);
    }
    process.exit(1);
  }
}

migrate();
