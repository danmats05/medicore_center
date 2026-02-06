import * as React from "react";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search } from "lucide-react";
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
  getMedecins,
  createMedecin,
  updateMedecin,
  deleteMedecin,
} from "@/lib/api";

export default function Medecins() {
  const [medecins, setMedecins] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<any>(null);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    specialite: "",
    login: "",
    password: "",
  });

  useEffect(() => {
    loadMedecins();
  }, []);

  const loadMedecins = async () => {
    try {
      const data = await getMedecins();
      setMedecins(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (editingMed) {
        await updateMedecin(editingMed.id_med, formData);
      } else {
        const res = await createMedecin(formData);
        if (res.error) {
          setError(res.error);
          return;
        }
      }
      setOpen(false);
      resetForm();
      loadMedecins();
    } catch (error) {
      console.error(error);
      setError("Erreur lors de l'enregistrement");
    }
  };

  const resetForm = () => {
    setFormData({
      nom: "",
      prenom: "",
      specialite: "",
      login: "",
      password: "",
    });
    setEditingMed(null);
  };

  const handleEdit = (med: any) => {
    setEditingMed(med);
    setFormData({
      nom: med.nom,
      prenom: med.prenom,
      specialite: med.specialite,
      login: med.login,
      password: "", // On ne remplit pas le mdp par sécurité
    });
    setOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Supprimer ce médecin ?")) {
      await deleteMedecin(id);
      loadMedecins();
    }
  };

  const filteredMedecins = medecins.filter((m) => {
    const search = searchTerm.toLowerCase();
    return (
      m.nom?.toLowerCase().includes(search) ||
      m.prenom?.toLowerCase().includes(search) ||
      m.specialite?.toLowerCase().includes(search) ||
      m.login?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">
          Gestion des Médecins
        </h2>
        <Dialog
          open={open}
          onOpenChange={(val) => {
            setOpen(val);
            if (!val) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>Nouveau Médecin</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingMed ? "Modifier le médecin" : "Ajouter un médecin"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-destructive/10 text-destructive p-2 rounded text-sm text-center">
                  {error}
                </div>
              )}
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
              <div className="space-y-2">
                <Label>Spécialité</Label>
                <Input
                  value={formData.specialite}
                  onChange={(e) =>
                    setFormData({ ...formData, specialite: e.target.value })
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Identifiant (Login)</Label>
                  <Input
                    value={formData.login}
                    onChange={(e) =>
                      setFormData({ ...formData, login: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>
                    Mot de passe{" "}
                    {editingMed && "(laisser vide pour ne pas changer)"}
                  </Label>
                  <Input
                    type="password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    required={!editingMed}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                {editingMed ? "Mettre à jour" : "Enregistrer"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-10 h-12 text-lg shadow-sm"
          placeholder="Rechercher un médecin par nom, prénom, spécialité ou identifiant..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des médecins</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Prénom</TableHead>
                <TableHead>Spécialité</TableHead>
                <TableHead>Login</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMedecins.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-muted-foreground"
                  >
                    Aucun médecin trouvé
                  </TableCell>
                </TableRow>
              ) : (
                filteredMedecins.map((m) => (
                  <TableRow key={m.id_med}>
                    <TableCell className="font-medium">{m.nom}</TableCell>
                    <TableCell>{m.prenom}</TableCell>
                    <TableCell>{m.specialite}</TableCell>
                    <TableCell>{m.login}</TableCell>
                    <TableCell className="space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(m)}
                      >
                        Modifier
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(m.id_med)}
                      >
                        Supprimer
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
