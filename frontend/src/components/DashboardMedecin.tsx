import * as React from "react";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getRendezVous, updateRendezVous } from "@/lib/api";
import { UserCheck, Clock, FileText } from "lucide-react";

interface DashboardMedecinProps {
  user: any;
  onLogout: () => void;
}

export default function DashboardMedecin({
  user,
  onLogout,
}: DashboardMedecinProps) {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedRdv, setSelectedRdv] = useState<any>(null);
  const [report, setReport] = useState("");

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const data = await getRendezVous(user.id_med);
      setAppointments(data);
    } catch (error) {
      console.error("Erreur chargement RDV", error);
    }
  };

  const handleStartConsultation = (rdv: any) => {
    setSelectedRdv(rdv);
    setReport(rdv.compte_rendu || "");
  };

  const handleSaveConsultation = async () => {
    if (!selectedRdv) return;
    try {
      await updateRendezVous(selectedRdv.id_rv, {
        statut: 1,
        compte_rendu: report,
      });
      setSelectedRdv(null);
      setReport("");
      loadAppointments();
    } catch (error) {
      console.error("Erreur validation", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-primary">
              Dr. {user.prenom} {user.nom}
            </h1>
            <p className="text-gray-500">Spécialité : {user.specialite}</p>
          </div>
          <Button variant="destructive" onClick={onLogout}>
            Déconnexion
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4" /> Rendez-vous à venir
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-primary">
                {appointments.filter((a) => a.statut === 0).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <UserCheck className="h-4 w-4" /> Patients reçus (Total)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-green-600">
                {appointments.filter((a) => a.statut === 1).length}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Liste des RDV */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Mes Rendez-vous du jour</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Heure</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Arrivée</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointments.filter((a) => a.statut === 0).length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="text-center py-8 text-muted-foreground"
                      >
                        Aucun rendez-vous en attente
                      </TableCell>
                    </TableRow>
                  ) : (
                    appointments
                      .filter((a) => a.statut === 0)
                      .map((rdv) => (
                        <TableRow
                          key={rdv.id_rv}
                          className={
                            selectedRdv?.id_rv === rdv.id_rv
                              ? "bg-primary/5"
                              : ""
                          }
                        >
                          <TableCell className="font-medium">
                            {rdv.heure}
                          </TableCell>
                          <TableCell>
                            {rdv.pat_prenom} {rdv.pat_nom}
                          </TableCell>
                          <TableCell>
                            {rdv.arrive === 1 ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 animate-pulse">
                                En salle d'attente
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground italic">
                                Non arrivé
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant={
                                selectedRdv?.id_rv === rdv.id_rv
                                  ? "default"
                                  : "outline"
                              }
                              size="sm"
                              onClick={() => handleStartConsultation(rdv)}
                            >
                              Consulter
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Dossiers Médicaux / Notes */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" /> Fiche de Consultation
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedRdv ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold">Patient :</p>
                    <p className="text-lg">
                      {selectedRdv.pat_prenom} {selectedRdv.pat_nom}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Notes de consultation / Diagnostic :
                    </label>
                    <Textarea
                      placeholder="Saisissez ici le compte-rendu médical..."
                      className="min-h-[200px]"
                      value={report}
                      onChange={(e) => setReport(e.target.value)}
                    />
                  </div>
                  <Button className="w-full" onClick={handleSaveConsultation}>
                    Terminer et Valider
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full text-xs"
                    onClick={() => setSelectedRdv(null)}
                  >
                    Annuler
                  </Button>
                </div>
              ) : (
                <div className="h-[300px] flex flex-col items-center justify-center text-center text-muted-foreground border-2 border-dashed rounded-lg p-6">
                  <FileText className="h-10 w-10 mb-2 opacity-20" />
                  <p>
                    Sélectionnez un patient dans la liste pour commencer la
                    consultation.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
