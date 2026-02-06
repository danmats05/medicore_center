import * as React from "react";
import { useState } from "react";
import { Stethoscope, UserCog } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { login } from "@/lib/api";

interface LoginFormProps extends React.ComponentPropsWithoutRef<"div"> {
  onLogin: (user: any, role: string) => void;
}

export function LoginForm({ className, onLogin, ...props }: LoginFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"secretaire" | "medecin">("secretaire");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await login({ login: username, password, type: role });
      if (res.success) {
        onLogin(res.user, role);
      } else {
        setError(res.error || "Identifiants incorrects");
      }
    } catch (err) {
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0 border-none shadow-2xl">
        <CardContent className="grid p-0 md:grid-cols-2 min-h-[500px]">
          <form
            className="p-8 md:p-12 flex flex-col justify-center"
            onSubmit={handleSubmit}
          >
            <div className="flex flex-col gap-8">
              <div className="flex flex-col items-center text-center gap-2">
                <div className="flex justify-center mb-2">
                  <img src="/logo.png" alt="Logo" className="h-16 w-auto" />
                </div>
                <h1 className="text-3xl font-medium tracking-tight">
                  MediCore Center
                </h1>
                <p className="text-muted-foreground">Identifiez-vous</p>
              </div>

              <div className="flex justify-center p-1 bg-muted rounded-lg">
                <button
                  type="button"
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-md transition-all",
                    role === "secretaire"
                      ? "bg-background shadow-sm text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  onClick={() => {
                    setRole("secretaire");
                    setUsername("");
                    setPassword("");
                  }}
                >
                  <UserCog className="size-4" />
                  Secrétaire
                </button>
                <button
                  type="button"
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-md transition-all",
                    role === "medecin"
                      ? "bg-background shadow-sm text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  onClick={() => {
                    setRole("medecin");
                    setUsername("");
                    setPassword("");
                  }}
                >
                  <Stethoscope className="size-4" />
                  Médecin
                </button>
              </div>

              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor={`auth-login-${role}`}>Identifiant</Label>
                  <Input
                    id={`auth-login-${role}`}
                    name={`auth-login-${role}`}
                    type="text"
                    placeholder={
                      role === "secretaire"
                        ? "Identifiant secrétaire"
                        : "Identifiant médecin"
                    }
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="h-11"
                    autoComplete="off"
                  />
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor={`auth-password-${role}`}>
                      Mot de passe
                    </Label>
                  </div>
                  <Input
                    id={`auth-password-${role}`}
                    name={`auth-password-${role}`}
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11"
                  />
                </div>

                {error && (
                  <p className="text-sm font-medium text-destructive text-center bg-destructive/10 py-2 rounded">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full h-11 text-base font-medium"
                  disabled={loading}
                >
                  {loading ? "Chargement..." : "Se connecter"}
                </Button>
              </div>
            </div>
          </form>
          <div className="relative hidden bg-slate-900 md:block">
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-primary to-blue-900 p-12 text-white">
              <Stethoscope className="size-24 mb-6 opacity-40 animate-pulse" />
              <div className="text-center space-y-4">
                <h2 className="text-2xl font-medium">
                  Système Hospitalier Centralisé
                </h2>
                <p className="text-blue-100/80 leading-relaxed">
                  MediCore Center est une application web dédiée à la gestion
                  médicale.
                </p>
              </div>
            </div>
            <div className="absolute bottom-6 left-6 right-6">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-xl">
                <p className="text-xs text-blue-50/70 text-center italic">
                  "Le patient au cœur de notre technologie."
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} MediCore Center. Tous droits réservés.
      </div>
    </div>
  );
}
