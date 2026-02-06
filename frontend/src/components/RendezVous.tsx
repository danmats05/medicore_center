import * as React from "react";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, UserCheck, Clock } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  getRendezVous,
  createRendezVous,
  updateRendezVous,
  deleteRendezVous,
  getPatients,
  getMedecins,
} from "@/lib/api";

export default function RendezVous() {
  const [rdvs, setRdvs] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [medecins, setMedecins] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [editingRdv, setEditingRdv] = useState<any>(null);

  // Form data
  const [formData, setFormData] = useState({
    daterv: "",
    heure: "",
    id_med: "",
    id_patient: "",
    id_sec: 1, // Hardcodé pour le prototype
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [r, p, m] = await Promise.all([
        getRendezVous(),
        getPatients(),
        getMedecins(),
      ]);
      setRdvs(r);
      setPatients(p);
      setMedecins(m);
    } catch (error) {
      console.error("Erreur chargement données", error);
    }
  };

  const resetForm = () => {
    setFormData({
      ...formData,
      daterv: "",
      heure: "",
      id_med: "",
      id_patient: "",
    });
    setEditingRdv(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRdv) {
        await updateRendezVous(editingRdv.id_rv, formData);
      } else {
        await createRendezVous(formData);
      }
      setOpen(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleEdit = (rdv: any) => {
    setEditingRdv(rdv);

    // Formater la date pour l'input type="date" (YYYY-MM-DD)
    const date = new Date(rdv.daterv);
    const formattedDate = date.toISOString().split("T")[0];

    setFormData({
      daterv: formattedDate,
      heure: rdv.heure,
      id_med: rdv.id_med.toString(),
      id_patient: rdv.id_patient.toString(),
      id_sec: rdv.id_sec || 1,
    });
    setOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Annuler ce rendez-vous ?")) {
      await deleteRendezVous(id);
      loadData();
    }
  };

  const handleToggleArrive = async (id: number, current: number) => {
    try {
      await updateRendezVous(id, { arrive: current === 1 ? 0 : 1 });
      loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const filteredRdvs = rdvs.filter((r) => {
    const search = searchTerm.toLowerCase();
    const patientName = `${r.pat_nom} ${r.pat_prenom}`.toLowerCase();
    const medName = `dr. ${r.med_nom}`.toLowerCase();
    const dateStr = new Date(r.daterv).toLocaleDateString().toLowerCase();

    return (
      patientName.includes(search) ||
      medName.includes(search) ||
      r.specialite?.toLowerCase().includes(search) ||
      r.heure?.toLowerCase().includes(search) ||
      dateStr.includes(search)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">
          Gestion des Rendez-vous
        </h2>
        <Dialog
          open={open}
          onOpenChange={(val) => {
            setOpen(val);
            if (!val) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>Nouveau Rendez-vous</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingRdv
                  ? "Modifier le rendez-vous"
                  : "Planifier un rendez-vous"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Patient</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.id_patient}
                  onChange={(e) =>
                    setFormData({ ...formData, id_patient: e.target.value })
                  }
                  required
                >
                  <option value="">Sélectionner un patient</option>
                  {patients.map((p) => (
                    <option key={p.id_patient} value={p.id_patient}>
                      {p.nom} {p.prenom}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Médecin</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.id_med}
                  onChange={(e) =>
                    setFormData({ ...formData, id_med: e.target.value })
                  }
                  required
                >
                  <option value="">Sélectionner un médecin</option>
                  {medecins.map((m) => (
                    <option key={m.id_med} value={m.id_med}>
                      Dr. {m.nom} ({m.specialite})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={formData.daterv}
                    onChange={(e) =>
                      setFormData({ ...formData, daterv: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Heure</Label>
                  <Input
                    type="time"
                    value={formData.heure}
                    onChange={(e) =>
                      setFormData({ ...formData, heure: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                {editingRdv ? "Mettre à jour" : "Enregistrer"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-10 h-12 text-lg shadow-sm"
          placeholder="Rechercher un RDV par patient, médecin, spécialité, date ou heure..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Agenda et Salle d'attente</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date & Heure</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Médecin</TableHead>
                <TableHead>Salle d'attente</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRdvs.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-muted-foreground"
                  >
                    Aucun rendez-vous trouvé
                  </TableCell>
                </TableRow>
              ) : (
                filteredRdvs.map((r) => (
                  <TableRow
                    key={r.id_rv}
                    className={r.statut === 1 ? "bg-slate-50 opacity-60" : ""}
                  >
                    <TableCell>
                      <div className="text-sm font-semibold">
                        {new Date(r.daterv).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {r.heure}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {r.pat_nom} {r.pat_prenom}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">Dr. {r.med_nom}</div>
                      <div className="text-xs text-muted-foreground">
                        {r.specialite}
                      </div>
                    </TableCell>
                    <TableCell>
                      {r.statut === 0 ? (
                        <Button
                          variant={r.arrive === 1 ? "default" : "outline"}
                          size="sm"
                          className={
                            r.arrive === 1
                              ? "bg-orange-500 hover:bg-orange-600"
                              : ""
                          }
                          onClick={() => handleToggleArrive(r.id_rv, r.arrive)}
                        >
                          {r.arrive === 1 ? (
                            <UserCheck className="h-4 w-4 mr-2" />
                          ) : null}
                          {r.arrive === 1 ? "Arrivé" : "Signaler arrivée"}
                        </Button>
                      ) : (
                        <span className="text-xs font-semibold text-green-600">
                          Terminé
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(r)}
                        disabled={r.statut === 1}
                      >
                        Modifier
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(r.id_rv)}
                      >
                        {r.statut === 1 ? "Supprimer" : "Annuler"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
