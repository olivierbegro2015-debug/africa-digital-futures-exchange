import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { findCountry, goLive } from "@/lib/countries";
import { validationLabel } from "@/lib/cases";

export const Route = createFileRoute("/_authenticated/back-office/pays/$code")({
  head: ({ params }) => ({ meta: [{ title: `Validation ${params.code.toUpperCase()} — E-DFE` }, { name: "description", content: "Fiche privée de vérification du parcours fiscal local." }, { property: "og:title", content: `Validation ${params.code.toUpperCase()} — E-DFE` }, { property: "og:description", content: "Contrôle des sources et de la procédure par l’équipe habilitée." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Fiche,
});

function Fiche() {
  const { code } = Route.useParams();
  const c = findCountry(code);
  const qc = useQueryClient();
  const [specialist, setSpecialist] = useState("");
  const [contact, setContact] = useState("");
  const [checked, setChecked] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const isAdmin = useQuery({ queryKey: ["is-admin"], queryFn: async () => {
    const { data: u } = await supabase.auth.getUser();
    const { data } = await supabase.rpc("has_role", { _user_id: u.user?.id ?? "", _role: "admin" });
    return Boolean(data);
  } });
  const q = useQuery({ queryKey: ["staff", "validation", code], queryFn: async () => {
    const { data, error } = await supabase.from("country_validations").select("*").eq("country_code", code).maybeSingle();
    if (error) throw error; return data;
  } });
  useEffect(() => {
    if (!q.data) return;
    setSpecialist(q.data.specialist_name ?? ""); setContact(q.data.specialist_contact ?? ""); setNotes(q.data.notes ?? "");
    setChecked(Array.isArray(q.data.checklist) ? (q.data.checklist as string[]) : []);
  }, [q.data]);
  const refresh = (text: string) => { setMsg({ ok: true, text }); qc.invalidateQueries({ queryKey: ["staff"] }); };

  const save = useMutation({
    mutationFn: async (submit: boolean) => {
      const { error } = await supabase.rpc("staff_save_country_validation", { _code: code, _specialist: specialist, _contact: contact, _checklist: checked, _notes: notes, _submit: submit });
      if (error) throw error; return submit;
    },
    onSuccess: (s) => refresh(s ? "Fiche soumise à un administrateur pour validation." : "Brouillon enregistré."),
    onError: () => setMsg({ ok: false, text: "Enregistrement impossible : indiquez le spécialiste local avant de soumettre." }),
  });
  const decide = useMutation({
    mutationFn: async (approve: boolean) => {
      const { error } = await supabase.rpc("admin_decide_country_validation", { _code: code, _approve: approve, _total: goLive.length });
      if (error) throw error; return approve;
    },
    onSuccess: (a) => refresh(a ? "Pays validé : ses dossiers peuvent désormais être déposés." : "Fiche renvoyée en brouillon."),
    onError: () => setMsg({ ok: false, text: "Validation impossible : tous les points de contrôle doivent être cochés." }),
  });

  if (!c) return <p className="mt-6">Pays inconnu.</p>;
  const status = q.data?.status ?? "DRAFT";
  const locked = status !== "DRAFT";
  return (
    <>
      <Link to="/back-office/pays" className="mt-2 block text-sm text-muted-foreground underline">Tous les pays</Link>
      <h1 className="mt-2 text-3xl font-bold text-primary">{c.flag} {c.name} — {c.brand}</h1>
      <p className="mt-1 text-muted-foreground">État : <strong className="text-foreground">{validationLabel(status)}</strong></p>
      {msg ? <p role="status" className={`mt-4 rounded-md p-3 text-sm ${msg.ok ? "bg-accent/15" : "bg-destructive/10 text-destructive"}`}>{msg.text}</p> : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-6">
          <p className="font-semibold text-primary">Étapes fiscales à confirmer</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="text-muted-foreground">Procédure</dt><dd className="font-medium">{c.procedure}</dd></div>
            <div><dt className="text-muted-foreground">Identifiant délivré</dt><dd className="font-medium">{c.taxId} — {c.taxIdLong}</dd></div>
            <div><dt className="text-muted-foreground">Administration compétente</dt><dd className="font-medium">{c.authority}</dd></div>
            <div><dt className="text-muted-foreground">Langue officielle</dt><dd className="font-medium">{c.lang}</dd></div>
          </dl>
        </div>
        <form className="space-y-4 rounded-lg border border-border bg-card p-6" onSubmit={(e) => { e.preventDefault(); save.mutate(true); }}>
          <p className="font-semibold text-primary">Spécialiste local</p>
          <input disabled={locked} aria-label="Nom du spécialiste" placeholder="Nom et cabinet" value={specialist} onChange={(e) => setSpecialist(e.target.value)} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
          <input disabled={locked} aria-label="Contact du spécialiste" placeholder="E-mail ou téléphone" value={contact} onChange={(e) => setContact(e.target.value)} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
          <fieldset className="space-y-2">
            <legend className="font-semibold text-primary">Points de contrôle</legend>
            {goLive.map((g) => (
              <label key={g} className="flex items-start gap-2 text-sm">
                <input type="checkbox" disabled={locked} checked={checked.includes(g)} onChange={(e) => setChecked(e.target.checked ? [...checked, g] : checked.filter((x) => x !== g))} className="mt-1 shrink-0" />
                {g}
              </label>
            ))}
          </fieldset>
          <textarea disabled={locked} aria-label="Notes" rows={3} placeholder="Notes, sources officielles, frais vérifiés…" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
          {status === "DRAFT" ? (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => save.mutate(false)} className="rounded-md border border-primary px-4 py-2 text-sm font-semibold text-primary">Enregistrer le brouillon</button>
              <button className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">Soumettre pour validation</button>
            </div>
          ) : null}
          {status === "SUBMITTED" && isAdmin.data ? (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => decide.mutate(true)} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Valider le pays</button>
              <button type="button" onClick={() => decide.mutate(false)} className="rounded-md border border-destructive px-4 py-2 text-sm text-destructive">Renvoyer en brouillon</button>
            </div>
          ) : status === "SUBMITTED" ? <p className="text-sm text-muted-foreground">En attente de la décision d’un administrateur.</p> : null}
        </form>
      </div>
    </>
  );
}
