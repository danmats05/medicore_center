export const API_URL = "http://localhost:3000";

export async function login(credentials: {
  login: string;
  password: string;
  type: "secretaire" | "medecin";
}) {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return res.json();
}

export async function getPatients() {
  const res = await fetch(`${API_URL}/patients`);
  return res.json();
}

export async function createPatient(data: any) {
  const res = await fetch(`${API_URL}/patients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updatePatient(id: number, data: any) {
  const res = await fetch(`${API_URL}/patients/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deletePatient(id: number) {
  const res = await fetch(`${API_URL}/patients/${id}`, {
    method: "DELETE",
  });
  return res.json();
}

export async function getRendezVous(medecinId?: number) {
  let url = `${API_URL}/rendezvous`;
  if (medecinId) {
    url += `?medecin=${medecinId}`;
  }
  const res = await fetch(url);
  return res.json();
}

export async function createRendezVous(data: any) {
  const res = await fetch(`${API_URL}/rendezvous`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function getMedecins() {
  const res = await fetch(`${API_URL}/medecins`);
  return res.json();
}

export async function createMedecin(data: any) {
  const res = await fetch(`${API_URL}/medecins`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateMedecin(id: number, data: any) {
  const res = await fetch(`${API_URL}/medecins/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteMedecin(id: number) {
  const res = await fetch(`${API_URL}/medecins/${id}`, {
    method: "DELETE",
  });
  return res.json();
}

export async function updateRendezVous(id: number, data: any) {
  const res = await fetch(`${API_URL}/rendezvous/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteRendezVous(id: number) {
  const res = await fetch(`${API_URL}/rendezvous/${id}`, {
    method: "DELETE",
  });
  return res.json();
}
