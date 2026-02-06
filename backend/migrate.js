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

    await db.query(
      "ALTER TABLE Patient ADD COLUMN service_souhaite VARCHAR(100)",
    );
    console.log("Colonne 'service_souhaite' ajoutée à la table Patient !");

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
