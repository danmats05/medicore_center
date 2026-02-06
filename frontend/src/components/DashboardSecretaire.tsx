import * as React from "react";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import Patients from "./Patients";
import RendezVous from "./RendezVous";
import Medecins from "./Medecins";
import { getPatients, getRendezVous, getMedecins } from "@/lib/api";

interface DashboardSecretaireProps {
  user: any;
  onLogout: () => void;
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

export default function DashboardSecretaire({
  user,
  onLogout,
}: DashboardSecretaireProps) {
  const [view, setView] = useState<
    "dashboard" | "patients" | "rendezvous" | "medecins"
  >("dashboard");
  const [stats, setStats] = useState({ patients: 0, medecins: 0, rdvToday: 0 });
  const [chartData, setChartData] = useState<any[]>([]);
  const [specialtyData, setSpecialtyData] = useState<any[]>([]);
  const [allRendezVous, setAllRendezVous] = useState<any[]>([]);

  useEffect(() => {
    if (view === "dashboard") {
      loadStats();
    }
  }, [view]);

  const loadStats = async () => {
    try {
      const patients = await getPatients();
      const rdv = await getRendezVous();
      const medecins = await getMedecins();

      setAllRendezVous(rdv);

      const today = new Date();
      const todayStr = today.toLocaleDateString("fr-CA"); // YYYY-MM-DD format

      const todayRdv = rdv.filter((r: any) => {
        const rDate = new Date(r.daterv).toLocaleDateString("fr-CA");
        return rDate === todayStr;
      }).length;

      setStats({
        patients: patients.length,
        medecins: medecins.length,
        rdvToday: todayRdv,
      });

      // Data for BarChart (next 7 days)
      const days = [];
      const dayNames = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
      for (let i = 0; i < 7; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        const dateStr = d.toLocaleDateString("fr-CA"); // YYYY-MM-DD

        const count = rdv.filter((r: any) => {
          const rDate = new Date(r.daterv).toLocaleDateString("fr-CA");
          return rDate === dateStr;
        }).length;

        days.push({
          name: dayNames[d.getDay()],
          rdv: count,
        });
      }
      setChartData(days);

      // Data for PieChart (Doctors by specialty)
      const specs: { [key: string]: number } = {};
      medecins.forEach((m: any) => {
        const s = m.specialite || "Inconnue";
        specs[s] = (specs[s] || 0) + 1;
      });
      const specData = Object.keys(specs).map((key) => ({
        name: key,
        value: specs[key],
      }));
      setSpecialtyData(specData);
    } catch (error) {
      console.error("Erreur chargement stats", error);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r p-6 flex flex-col">
        <h1 className="text-2xl font-bold text-primary mb-8">
          MediCore Center
        </h1>
        <nav className="flex-1 space-y-4">
          <Button
            variant={view === "dashboard" ? "default" : "ghost"}
            className="w-full justify-start"
            onClick={() => setView("dashboard")}
          >
            Tableau de bord
          </Button>
          <Button
            variant={view === "patients" ? "default" : "ghost"}
            className="w-full justify-start"
            onClick={() => setView("patients")}
          >
            Patients
          </Button>
          <Button
            variant={view === "medecins" ? "default" : "ghost"}
            className="w-full justify-start"
            onClick={() => setView("medecins")}
          >
            Médecins
          </Button>
          <Button
            variant={view === "rendezvous" ? "default" : "ghost"}
            className="w-full justify-start"
            onClick={() => setView("rendezvous")}
          >
            Rendez-vous
          </Button>
        </nav>
        <div className="pt-6 border-t">
          <p className="mb-4 text-sm text-gray-500">
            Connecté en tant que <br />{" "}
            <span className="font-semibold">
              {user.prenom} {user.nom}
            </span>
          </p>
          <Button variant="destructive" className="w-full" onClick={onLogout}>
            Déconnexion
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        {view === "dashboard" && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">Vue d'ensemble</h2>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Patients Total
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-primary">
                    {stats.patients}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Médecins
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-secondary">
                    {stats.medecins}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    RDV Aujourd'hui
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-orange-500">
                    {stats.rdvToday}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Salle d'attente (Waiting Room) section for Secretary */}
            <div className="grid grid-cols-1 gap-6">
              <Card className="border-orange-200 bg-orange-50/30">
                <CardHeader>
                  <CardTitle className="text-lg font-medium flex items-center gap-2 text-orange-700">
                    <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping"></span>
                    Salle d'attente : Patients arrivés
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-4">
                    {allRendezVous.filter(
                      (r) => r.arrive === 1 && r.statut === 0,
                    ).length === 0 ? (
                      <p className="text-sm text-orange-600 italic">
                        Aucun patient n'attend actuellement.
                      </p>
                    ) : (
                      allRendezVous
                        .filter((r) => r.arrive === 1 && r.statut === 0)
                        .map((r) => (
                          <div
                            key={r.id_rv}
                            className="bg-white border border-orange-200 p-3 rounded-lg shadow-sm flex items-center gap-3"
                          >
                            <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-700 font-bold">
                              {r.pat_prenom[0]}
                            </div>
                            <div>
                              <div className="text-sm font-bold">
                                {r.pat_prenom} {r.pat_nom}
                              </div>
                              <div className="text-[10px] text-muted-foreground uppercase">
                                Attend Dr. {r.med_nom}
                              </div>
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="text-lg font-medium">
                    Activité de la semaine
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-0 h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip cursor={{ fill: "#f1f5f9" }} />
                      <Bar
                        dataKey="rdv"
                        fill="hsl(var(--primary))"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="p-6">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="text-lg font-medium">
                    Spécialités de l'équipe
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-0 h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={specialtyData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) =>
                          `${name} ${(percent * 100).toFixed(0)}%`
                        }
                      >
                        {specialtyData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Consultations Done Table */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  Dernières consultations validées
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Médecin</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Heure pr.</TableHead>
                      <TableHead>Observation (Compte-rendu)</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allRendezVous.filter((r) => r.statut === 1).length ===
                    0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="text-center py-4 text-muted-foreground"
                        >
                          Aucune consultation validée aujourd'hui
                        </TableCell>
                      </TableRow>
                    ) : (
                      allRendezVous
                        .filter((r) => r.statut === 1)
                        .slice(0, 5)
                        .map((r) => (
                          <TableRow key={r.id_rv}>
                            <TableCell className="font-medium">
                              Dr. {r.med_nom}
                            </TableCell>
                            <TableCell>
                              {r.pat_prenom} {r.pat_nom}
                            </TableCell>
                            <TableCell>{r.heure}</TableCell>
                            <TableCell className="max-w-[200px] truncate italic text-muted-foreground text-xs">
                              {r.compte_rendu || "Aucune note"}
                            </TableCell>
                            <TableCell>
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                Terminé
                              </span>
                            </TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            {/* Visit Stats Table */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium flex items-center gap-2 text-primary">
                  Historique de fréquentation (Consultations par binôme)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Médecin</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead className="text-center">
                        Nbre de visites
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(() => {
                      const counts: {
                        [key: string]: {
                          med: string;
                          pat: string;
                          count: number;
                        };
                      } = {};
                      allRendezVous
                        .filter((r) => r.statut === 1)
                        .forEach((r) => {
                          const key = `${r.med_nom}-${r.pat_nom}`;
                          if (!counts[key]) {
                            counts[key] = {
                              med: r.med_nom,
                              pat: `${r.pat_prenom} ${r.pat_nom}`,
                              count: 0,
                            };
                          }
                          counts[key].count++;
                        });
                      const data = Object.values(counts);

                      if (data.length === 0) {
                        return (
                          <TableRow>
                            <TableCell
                              colSpan={3}
                              className="text-center py-4 text-muted-foreground"
                            >
                              Aucune donnée de fréquentation disponible
                            </TableCell>
                          </TableRow>
                        );
                      }

                      return data.map((item, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-medium">
                            Dr. {item.med}
                          </TableCell>
                          <TableCell>{item.pat}</TableCell>
                          <TableCell className="text-center">
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-bold">
                              {item.count}
                            </span>
                          </TableCell>
                        </TableRow>
                      ));
                    })()}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {view === "patients" && <Patients />}
        {view === "medecins" && <Medecins />}
        {view === "rendezvous" && <RendezVous />}
      </main>
    </div>
  );
}
