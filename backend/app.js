const http = require("http");
const mysql = require("mysql2/promise");

// Configuration Base de données
const dbConfig = {
  host: "localhost",
  user: "root", // À modifier selon configuration utilisateur
  password: "", // À modifier selon configuration utilisateur
  database: "NodeJS",
};

let db;

// Connexion BDD
async function connectDB() {
  try {
    db = await mysql.createPool(dbConfig);
    console.log('Connecté à la base de données MySQL "NodeJS"');
  } catch (err) {
    console.error("Erreur de connexion à la BDD :", err.message);
  }
}

connectDB();

// Utilitaires
const sendResponse = (res, statusCode, data) => {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
};

const getBody = (req) => {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk.toString()));
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        // Si le body est vide, on renvoie un objet vide
        resolve({});
      }
    });
  });
};

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// Serveur
const server = http.createServer(async (req, res) => {
  // CORS
  Object.entries(headers).forEach(([key, value]) => res.setHeader(key, value));
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const { url, method } = req;
  console.log(`${method} ${url}`);

  try {
    // --- AUTHENTIFICATION ---
    if (url === "/login" && method === "POST") {
      const body = await getBody(req);
      const { login, password, type } = body;
      // type = 'secretaire' ou 'medecin'

      if (!login || !password || !type) {
        return sendResponse(res, 400, { error: "Champs manquants" });
      }

      let user = null;
      if (type === "secretaire") {
        const [rows] = await db.query(
          "SELECT * FROM Secretaire WHERE login = ? AND password = ?",
          [login, password],
        );
        user = rows[0];
      } else if (type === "medecin") {
        const [rows] = await db.query(
          "SELECT * FROM Medecin WHERE login = ? AND password = ?",
          [login, password],
        );
        user = rows[0];
      } else {
        return sendResponse(res, 400, { error: "Type utilisateur invalide" });
      }

      if (user) {
        const { password, ...userWithoutPassword } = user;
        return sendResponse(res, 200, {
          success: true,
          user: userWithoutPassword,
          role: type,
        });
      } else {
        return sendResponse(res, 401, { error: "Identifiants incorrects" });
      }
    }

    // --- PATIENTS ---
    if (url.startsWith("/patients")) {
      const parts = url.split("/");
      const id = parts[2] ? parseInt(parts[2]) : null;

      if (method === "GET") {
        if (id) {
          const [rows] = await db.query(
            "SELECT * FROM Patient WHERE id_patient = ?",
            [id],
          );
          return rows.length
            ? sendResponse(res, 200, rows[0])
            : sendResponse(res, 404, { error: "Patient non trouvé" });
        }
        const [rows] = await db.query(
          "SELECT * FROM Patient ORDER BY id_patient DESC",
        );
        return sendResponse(res, 200, rows);
      }
      if (method === "POST") {
        const body = await getBody(req);
        const { nom, prenom, age, sexe, tel, service_souhaite } = body;
        if (!nom || !prenom)
          return sendResponse(res, 400, { error: "Nom et Prénom requis" });

        const [result] = await db.query(
          "INSERT INTO Patient (nom, prenom, age, sexe, tel, service_souhaite) VALUES (?, ?, ?, ?, ?, ?)",
          [nom, prenom, age, sexe, tel, service_souhaite],
        );
        return sendResponse(res, 201, { id: result.insertId, ...body });
      }
      if (method === "PUT" && id) {
        const body = await getBody(req);
        const { nom, prenom, age, sexe, tel, service_souhaite } = body;
        await db.query(
          "UPDATE Patient SET nom = ?, prenom = ?, age = ?, sexe = ?, tel = ?, service_souhaite = ? WHERE id_patient = ?",
          [nom, prenom, age, sexe, tel, service_souhaite, id],
        );
        return sendResponse(res, 200, { success: true });
      }
      if (method === "DELETE" && id) {
        await db.query("DELETE FROM Patient WHERE id_patient = ?", [id]);
        return sendResponse(res, 200, { success: true });
      }
    }

    if (url.startsWith("/medecins")) {
      const parts = url.split("/");
      const id = parts[2] ? parseInt(parts[2]) : null;

      if (method === "GET") {
        const [rows] = await db.query(
          "SELECT id_med, nom, prenom, specialite, login FROM Medecin",
        );
        return sendResponse(res, 200, rows);
      }
      if (method === "POST") {
        const body = await getBody(req);
        const { nom, prenom, specialite, login, password } = body;
        if (!nom || !prenom || !login || !password) {
          return sendResponse(res, 400, {
            error: "Nom, Prénom, Login et Password requis",
          });
        }
        try {
          const [result] = await db.query(
            "INSERT INTO Medecin (nom, prenom, specialite, login, password) VALUES (?, ?, ?, ?, ?)",
            [nom, prenom, specialite, login, password],
          );
          return sendResponse(res, 201, { id: result.insertId, ...body });
        } catch (err) {
          if (err.code === "ER_DUP_ENTRY") {
            return sendResponse(res, 400, {
              error: "Cet identifiant existe déjà",
            });
          }
          throw err;
        }
      }
      if (method === "PUT" && id) {
        const body = await getBody(req);
        const { nom, prenom, specialite, login, password } = body;
        let sql =
          "UPDATE Medecin SET nom = ?, prenom = ?, specialite = ?, login = ?";
        const params = [nom, prenom, specialite, login];

        if (password) {
          sql += ", password = ?";
          params.push(password);
        }

        sql += " WHERE id_med = ?";
        params.push(id);

        await db.query(sql, params);
        return sendResponse(res, 200, { success: true });
      }
      if (method === "DELETE" && id) {
        await db.query("DELETE FROM Medecin WHERE id_med = ?", [id]);
        return sendResponse(res, 200, { success: true });
      }
    }

    // --- RENDEZ-VOUS ---
    if (url.startsWith("/rendezvous")) {
      const parts = url.split("/");
      const id = parts[2] ? parseInt(parts[2]) : null;

      if (method === "GET") {
        // Paramètres de query string simples (ex: ?medecin=1)
        const queryParams = new URLSearchParams(url.split("?")[1]);
        const medecinId = queryParams.get("medecin");

        let sql = `
                    SELECT r.*, p.nom as pat_nom, p.prenom as pat_prenom, m.nom as med_nom, m.specialite, r.statut, r.arrive, r.compte_rendu
                    FROM RendezVous r 
                    JOIN Patient p ON r.id_patient = p.id_patient 
                    LEFT JOIN Medecin m ON r.id_med = m.id_med
                `;
        const params = [];

        if (medecinId) {
          sql += " WHERE r.id_med = ?";
          params.push(medecinId);
        }

        sql += " ORDER BY r.daterv, r.heure";
        const [rows] = await db.query(sql, params);
        return sendResponse(res, 200, rows);
      }
      if (method === "POST") {
        const body = await getBody(req);
        const { daterv, heure, id_med, id_patient, id_sec } = body;
        if (!daterv || !heure || !id_med || !id_patient)
          return sendResponse(res, 400, { error: "Données manquantes" });

        const [result] = await db.query(
          "INSERT INTO RendezVous (daterv, heure, id_med, id_patient, id_sec) VALUES (?, ?, ?, ?, ?)",
          [daterv, heure, id_med, id_patient, id_sec],
        );
        return sendResponse(res, 201, { id: result.insertId, ...body });
      }
      if (method === "PUT" && id) {
        const body = await getBody(req);
        const {
          daterv,
          heure,
          id_med,
          id_patient,
          statut,
          arrive,
          compte_rendu,
        } = body;

        // Mise à jour partielle (ex: juste statut, ou juste arrive)
        const updates = [];
        const params = [];
        if (daterv !== undefined) {
          updates.push("daterv = ?");
          params.push(daterv);
        }
        if (heure !== undefined) {
          updates.push("heure = ?");
          params.push(heure);
        }
        if (id_med !== undefined) {
          updates.push("id_med = ?");
          params.push(id_med);
        }
        if (id_patient !== undefined) {
          updates.push("id_patient = ?");
          params.push(id_patient);
        }
        if (statut !== undefined) {
          updates.push("statut = ?");
          params.push(statut);
        }
        if (arrive !== undefined) {
          updates.push("arrive = ?");
          params.push(arrive);
        }
        if (compte_rendu !== undefined) {
          updates.push("compte_rendu = ?");
          params.push(compte_rendu);
        }

        if (updates.length > 0) {
          params.push(id);
          await db.query(
            `UPDATE RendezVous SET ${updates.join(", ")} WHERE id_rv = ?`,
            params,
          );
        }

        return sendResponse(res, 200, { success: true });
      }
      if (method === "DELETE" && id) {
        await db.query("DELETE FROM RendezVous WHERE id_rv = ?", [id]);
        return sendResponse(res, 200, { success: true });
      }
    }

    // 404
    sendResponse(res, 404, { error: "Route non trouvée" });
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, { error: "Erreur serveur interne" });
  }
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
