import * as React from "react";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Search,
  ChevronDown,
  ChevronUp,
  History,
  User,
  MapPin,
  Phone,
} from "lucide-react";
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
  getPatients,
  createPatient,
  updatePatient,
  deletePatient,
  getMedecins,
  getRendezVous,
} from "@/lib/api";

export default function Patients() {
  const [patients, setPatients] = useState<any[]>([]);
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [allRdvs, setAllRdvs] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<any>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    age: "",
    sexe: "Homme",
    tel: "",
    service_souhaite: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [pData, mData, rData] = await Promise.all([
        getPatients(),
        getMedecins(),
        getRendezVous(),
      ]);
      setPatients(pData);
      setAllRdvs(rData);

      const uniqueSpecs = Array.from(
        new Set(mData.map((m: any) => m.specialite).filter(Boolean)),
      ) as string[];
      setSpecialties(uniqueSpecs);
    } catch (error) {
      console.error(error);
    }
  };

  const resetForm = () => {
    setFormData({
      nom: "",
      prenom: "",
      age: "",
      sexe: "Homme",
      tel: "",
      service_souhaite: "",
    });
    setEditingPatient(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingPatient) {
        await updatePatient(editingPatient.id_patient, formData);
      } else {
        await createPatient(formData);
      }
      setOpen(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleEdit = (patient: any, e: React.MouseEvent) => {
    e.stopPropagation(); // Empêcher l'expansion de la ligne
    setEditingPatient(patient);
    setFormData({
      nom: patient.nom,
      prenom: patient.prenom,
      age: patient.age || "",
      sexe: patient.sexe || "Homme",
      tel: patient.tel || "",
      service_souhaite: patient.service_souhaite || "",
    });
    setOpen(true);
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Supprimer ce patient ?")) {
      await deletePatient(id);
      loadData();
    }
  };

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const filteredPatients = patients.filter((p) => {
    const search = searchTerm.toLowerCase();
    return (
      p.nom?.toLowerCase().includes(search) ||
      p.prenom?.toLowerCase().includes(search) ||
      p.tel?.toLowerCase().includes(search) ||
      p.service_souhaite?.toLowerCase().includes(search)
    );
  });

  const getPatientHistory = (patientId: number) => {
    return allRdvs.filter((r) => r.id_patient === patientId && r.statut === 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">
          Gestion des Patients
        </h2>
        <Dialog
          open={open}
          onOpenChange={(val) => {
            setOpen(val);
            if (!val) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>Nouveau Patient</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingPatient ? "Modifier le patient" : "Ajouter un patient"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nom</Label>
                  <Input
                    value={formData.nom}
                    onChange={(e) =>
                      setFormData({ ...formData, nom: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Prénom</Label>
                  <Input
                    value={formData.prenom}
                    onChange={(e) =>
                      setFormData({ ...formData, prenom: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Age</Label>
                  <Input
                    type="number"
                    value={formData.age}
                    onChange={(e) =>
                      setFormData({ ...formData, age: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Sexe</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.sexe}
                    onChange={(e) =>
                      setFormData({ ...formData, sexe: e.target.value })
                    }
                  >
                    <option value="Homme">Homme</option>
                    <option value="Femme">Femme</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Service souhaité</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.service_souhaite}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      service_souhaite: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Choisir un service</option>
                  {specialties.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Téléphone</Label>
                <Input
                  value={formData.tel}
                  onChange={(e) =>
                    setFormData({ ...formData, tel: e.target.value })
                  }
                />
              </div>
              <Button type="submit" className="w-full">
                {editingPatient ? "Mettre à jour" : "Enregistrer"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-10 h-12 text-lg shadow-sm"
          placeholder="Rechercher un patient par nom, prénom, téléphone ou service..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Registre des patients</CardTitle>
          <p className="text-sm text-muted-foreground italic">
            Cliquez sur un patient pour voir son dossier complet et son
            historique médical.
          </p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10"></TableHead>
                <TableHead>Nom & Prénom</TableHead>
                <TableHead>Age / Sexe</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Téléphone</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPatients.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-8 text-muted-foreground"
                  >
                    Aucun patient trouvé
                  </TableCell>
                </TableRow>
              ) : (
                filteredPatients.map((p) => {
                  const isExpanded = expandedId === p.id_patient;
                  const history = getPatientHistory(p.id_patient);

                  return (
                    <React.Fragment key={p.id_patient}>
                      <TableRow
                        className="cursor-pointer hover:bg-slate-50 transition-colors"
                        onClick={() => toggleExpand(p.id_patient)}
                      >
                        <TableCell>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </TableCell>
                        <TableCell className="font-bold text-primary">
                          {p.nom} {p.prenom}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{p.age} ans</div>
                          <div className="text-xs text-muted-foreground">
                            {p.sexe}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {p.service_souhaite || "-"}
                          </span>
                        </TableCell>
                        <TableCell>{p.tel}</TableCell>
                        <TableCell className="space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => handleEdit(p, e)}
                          >
                            Modifier
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={(e) => handleDelete(p.id_patient, e)}
                          >
                            Supprimer
                          </Button>
                        </TableCell>
                      </TableRow>

                      {/* LIGNE D'EXPANSION : Dossier Médical (Idée 3) */}
                      {isExpanded && (
                        <TableRow className="bg-slate-50/50">
                          <TableCell colSpan={6} className="p-0">
                            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8 border-l-4 border-primary">
                              {/* Colonne INFOS */}
                              <div className="space-y-4">
                                <h4 className="font-bold flex items-center gap-2 text-slate-700">
                                  <User className="h-4 w-4" /> Profil Patient
                                </h4>
                                <div className="bg-white p-4 rounded-lg shadow-sm space-y-2 text-sm">
                                  <p className="flex justify-between border-b pb-1">
                                    <span>Sexe:</span>{" "}
                                    <span className="font-semibold">
                                      {p.sexe}
                                    </span>
                                  </p>
                                  <p className="flex justify-between border-b pb-1">
                                    <span>Âge:</span>{" "}
                                    <span className="font-semibold">
                                      {p.age} ans
                                    </span>
                                  </p>
                                  <p className="flex justify-between border-b pb-1">
                                    <span>Téléphone:</span>{" "}
                                    <span className="font-semibold flex items-center gap-1">
                                      <Phone className="h-3 w-3" /> {p.tel}
                                    </span>
                                  </p>
                                  <p className="flex justify-between border-b pb-1">
                                    <span>Service:</span>{" "}
                                    <span className="font-semibold">
                                      {p.service_souhaite}
                                    </span>
                                  </p>
                                </div>
                              </div>

                              {/* Colonne HISTORIQUE (Idée 1 & 3) */}
                              <div className="md:col-span-2 space-y-4">
                                <h4 className="font-bold flex items-center gap-2 text-slate-700">
                                  <History className="h-4 w-4" /> Historique des
                                  Consultations
                                </h4>
                                <div className="space-y-3">
                                  {history.length === 0 ? (
                                    <div className="bg-white p-6 rounded-lg shadow-sm text-center text-muted-foreground italic text-sm">
                                      Aucune consultation passée pour ce
                                      patient.
                                    </div>
                                  ) : (
                                    history.map((h, i) => (
                                      <div
                                        key={i}
                                        className="bg-white p-4 rounded-lg shadow-sm border-l-2 border-green-500"
                                      >
                                        <div className="flex justify-between items-start mb-2">
                                          <div>
                                            <span className="text-xs font-bold text-slate-400 uppercase">
                                              {new Date(
                                                h.daterv,
                                              ).toLocaleDateString()}
                                            </span>
                                            <h5 className="font-bold">
                                              Dr. {h.med_nom}{" "}
                                              <span className="text-xs font-normal text-muted-foreground">
                                                ({h.specialite})
                                              </span>
                                            </h5>
                                          </div>
                                          <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">
                                            TERMINE
                                          </span>
                                        </div>
                                        {h.compte_rendu ? (
                                          <div className="mt-2 p-3 bg-slate-50 rounded text-sm text-slate-600 italic whitespace-pre-wrap">
                                            "{h.compte_rendu}"
                                          </div>
                                        ) : (
                                          <p className="text-xs text-muted-foreground italic">
                                            Aucune note saisie pour cette
                                            consultation.
                                          </p>
                                        )}
                                      </div>
                                    ))
                                  )}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
