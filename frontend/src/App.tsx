import { useState } from "react";
import Login from "./components/Login";
import DashboardSecretaire from "./components/DashboardSecretaire";
import DashboardMedecin from "./components/DashboardMedecin";

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<"secretaire" | "medecin" | null>(null);

  const handleLogin = (loggedInUser: any, userRole: string) => {
    setUser(loggedInUser);
    setRole(userRole as "secretaire" | "medecin");
  };

  const handleLogout = () => {
    setUser(null);
    setRole(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  if (role === "secretaire") {
    return <DashboardSecretaire user={user} onLogout={handleLogout} />;
  }

  if (role === "medecin") {
    return <DashboardMedecin user={user} onLogout={handleLogout} />;
  }

  return <div>Erreur: Rôle inconnu</div>;
}
