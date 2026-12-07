import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { withUiTranslation } from "@/lib/dom-translate";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Nouveau mot de passe — E-DFE" }, { name: "description", content: "Choisissez un nouveau mot de passe." }, { property: "og:title", content: "Nouveau mot de passe — E-DFE" }, { property: "og:description", content: "Réinitialisation du mot de passe." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: withUiTranslation(Reset),
});

function Reset() {
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) setMsg("Lien expiré ou mot de passe trop court. Redemandez un lien.");
    else navigate({ to: "/espace" });
  };
  return (
    <section className="mx-auto max-w-md px-6 py-20">
      <h1 className="text-3xl font-bold text-primary">Nouveau mot de passe</h1>
      <form onSubmit={submit} className="mt-6 grid gap-3">
        <input required type="password" minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} aria-label="Nouveau mot de passe" placeholder="Nouveau mot de passe" className="h-11 rounded-md border border-input px-3" />
        <Button type="submit" className="h-11">Enregistrer</Button>
      </form>
      {msg ? <p role="alert" className="mt-4 text-sm text-destructive">{msg}</p> : null}
    </section>
  );
}
