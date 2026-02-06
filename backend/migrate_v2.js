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
    console.log(
      "Connexion à la base de données pour migration (Idées 1 & 2)...",
    );

    // Ajout de la colonne compte_rendu (Idée 1)
    try {
      await db.query("ALTER TABLE RendezVous ADD COLUMN compte_rendu TEXT");
      console.log("Colonne 'compte_rendu' ajoutée !");
    } catch (e) {
      console.log("La colonne 'compte_rendu' existe peut-être déjà.");
    }

    // Ajout de la colonne arrived (Idée 2)
    try {
      await db.query("ALTER TABLE RendezVous ADD COLUMN arrive INT DEFAULT 0");
      console.log("Colonne 'arrive' ajoutée !");
    } catch (e) {
      console.log("La colonne 'arrive' existe peut-être déjà.");
    }

    await db.end();
  } catch (err) {
    console.error("Erreur de migration :", err.message);
    process.exit(1);
  }
}

migrate();
