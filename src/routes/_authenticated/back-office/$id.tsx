import { createFileRoute } from "@tanstack/react-router";
import { RccmStep } from "@/components/rccm-step";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { findCountry } from "@/lib/countries";
import { countryStatusLabel, nextStatuses, noteRequired } from "@/lib/cases";
import { useServerFn } from "@tanstack/react-start";
import { actOnCase } from "@/lib/case-actions.functions";
import { LocationPanel } from "@/components/location-panel";
import { setCountryContext } from "@/lib/country-context";

export const Route = createFileRoute("/_authenticated/back-office/$id")({
  head: () => ({ meta: [{ title: "Dossier équipe — E-DFE" }, { name: "description", content: "Contrôle sécurisé du dossier fiscal par l’équipe LEGALIS AFRICA." }, { property: "og:title", content: "Dossier équipe — E-DFE" }, { property: "og:description", content: "Pièces, décisions et suivi du dossier fiscal." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Detail,
});

const reviewLabel: Record<string, string> = { PENDING: "À vérifier", ACCEPTED: "Acceptée", REJECTED: "Refusée" };

function Detail() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const action = useServerFn(actOnCase);
  const [err, setErr] = useState<string | null>(null);
  const [next, setNext] = useState("");
  const [note, setNote] = useState("");
  const [docNotes, setDocNotes] = useState<Record<string, string>>({});
  const refresh = () => { qc.invalidateQueries({ queryKey: ["staff"] }); qc.invalidateQueries({ queryKey: ["case", id] }); };

  const caseQ = useQuery({ queryKey: ["staff", "case", id], queryFn: async () => {
    const { data, error } = await supabase.from("cases").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const { data: p } = await supabase.from("profiles").select("full_name, company_name").eq("id", data.user_id).maybeSingle();
    return { ...data, profile: p };
  } });
  const docsQ = useQuery({ queryKey: ["staff", "case", id, "docs"], queryFn: async () => {
    const { data, error } = await supabase.from("case_documents").select("*").eq("case_id", id).order("created_at");
    if (error) throw error; return data;
  } });
  const eventsQ = useQuery({ queryKey: ["staff", "case", id, "events"], queryFn: async () => {
    const { data, error } = await supabase.from("case_events").select("*").eq("case_id", id).order("created_at", { ascending: false });
    if (error) throw error; return data;
  } });

  const sigQ = useQuery({ queryKey: ["staff", "case", id, "sigs"], queryFn: async () => {
    const { data, error } = await supabase.from("case_signatures").select("*").eq("case_id", id).order("signed_at", { ascending: false });
    if (error) throw error; return data;
  } });
  const open = async (path: string) => {
    const { data, error } = await supabase.storage.from("case-documents").createSignedUrl(path, 120);
    if (error || !data) { setErr("Impossible d’ouvrir la pièce."); return; }
    window.open(data.signedUrl, "_blank", "noopener");
  };
  const review = useMutation({
    mutationFn: async (v: { doc: string; decision: "ACCEPTED" | "REJECTED" }) => {
      const { error } = await supabase.rpc("staff_review_document", { _doc_id: v.doc, _decision: v.decision, _note: docNotes[v.doc] ?? "" });
      if (error) throw error;
    },
    onSuccess: () => { setErr(null); refresh(); },
    onError: () => setErr("Indiquez le motif du refus avant de refuser une pièce."),
  });
  const advance = useMutation({
    mutationFn: async () => {
      await action({ data: { action: "staff-status", caseId: id, status: next, note } });
    },
    onSuccess: () => { setErr(null); setNext(""); setNote(""); refresh(); },
    onError: () => setErr("Changement refusé : étape non autorisée, référence officielle manquante, ou règles du pays pas encore validées (onglet Pays)."),
  });

  const me = useQuery({ queryKey: ["me"], queryFn: async () => (await supabase.auth.getUser()).data.user?.id ?? null });
  const claim = useMutation({
    mutationFn: async () => { const { error } = await supabase.rpc("staff_claim_case", { _case_id: id }); if (error) throw error; },
    onSuccess: refresh, onError: () => setErr("Impossible de prendre ce dossier en charge."),
  });
  const c = caseQ.data;
  useEffect(() => { if (c?.country_code) setCountryContext(c.country_code); }, [c?.country_code]);
  if (caseQ.isPending) return <p className="mt-6 text-muted-foreground">Chargement…</p>;
  if (!c) return <p className="mt-6">Dossier introuvable.</p>;
  const country = findCountry(c.country_code);
  const options = nextStatuses(c.status);

  return (
    <>
      <h1 className="mt-2 text-3xl font-bold text-primary">{country?.flag} {c.company_name || c.profile?.company_name || "Sans nom"} — {country?.brand}</h1>
      <p className="mt-1 text-muted-foreground">{c.procedure} · Client : {c.profile?.full_name || "—"} · Statut : <strong className="text-foreground">{countryStatusLabel(c.status, country)}</strong></p>
      <p className="mt-2 text-sm">{c.assigned_to === me.data ? "Dossier attribué à vous." : c.assigned_to ? "Dossier attribué à un autre membre de l’équipe." : "Dossier non attribué (attribution automatique dès qu’il est prêt pour contrôle)."}
        {c.assigned_to !== me.data ? <button onClick={() => claim.mutate()} className="ml-3 rounded-md border border-primary px-3 py-1 text-xs font-semibold text-primary">Prendre en charge</button> : null}</p>
      {err ? <p className="mt-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">{err}</p> : null}
      <RccmStep c={c} docs={docsQ.data ?? []} mode="staff" />
      {c.country_code === "ci" ? <LocationPanel caseId={c.id} companyName={c.company_name} stored={c.location_data} readOnly /> : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="rounded-lg border border-border bg-card p-6">
          <p className="font-semibold text-primary">Pièces</p>
          {(sigQ.data ?? []).map((g) => (
            <div key={g.id} className="mt-3 rounded-md border border-accent p-3 text-xs">
              <p className="font-semibold">Mandat signé en ligne par <span translate="no">{g.signer_name}</span> le {new Date(g.signed_at).toLocaleString("fr-FR")}</p>
              <button onClick={() => open(g.signature_path)} className="mt-1 text-primary underline">Voir la signature</button>
            </div>
          ))}
          <ul className="mt-4 space-y-4">
            {(docsQ.data ?? []).map((d) => (
              <li key={d.id} className="rounded-md border border-border p-4">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <button onClick={() => open(d.storage_path)} className="flex min-w-0 items-center gap-2 text-left text-sm font-medium text-primary underline"><FileText className="h-4 w-4 shrink-0" /><span className="truncate">{d.name}</span></button>
                  <span className="shrink-0 text-xs font-semibold">{reviewLabel[d.review_status] ?? d.review_status}</span>
                </div>
                {d.review_note ? <p className="mt-2 text-xs text-muted-foreground">Motif : {d.review_note}</p> : null}
                {(() => { const ai = d.ai_check as { status: string; summary: string; fields: { label: string; value: string }[] } | null; return ai ? (
                  <div className="mt-2 rounded bg-muted p-2 text-xs"><p><span className="font-semibold">Lecture IA ({ai.status}) :</span> <span translate="no">{ai.summary}</span></p>
                    {ai.fields.length ? <ul className="mt-1" translate="no">{ai.fields.map((f) => <li key={f.label}>{f.label} : {f.value}</li>)}</ul> : null}</div>
                ) : null; })()}
                <div className="mt-3 flex flex-wrap gap-2">
                  <input aria-label={`Motif pour ${d.name}`} placeholder="Motif (obligatoire si refus)" value={docNotes[d.id] ?? ""} onChange={(e) => setDocNotes({ ...docNotes, [d.id]: e.target.value })} className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-1.5 text-sm" />
                  <button onClick={() => review.mutate({ doc: d.id, decision: "ACCEPTED" })} className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">Accepter</button>
                  <button onClick={() => review.mutate({ doc: d.id, decision: "REJECTED" })} className="rounded-md border border-destructive px-3 py-1.5 text-sm text-destructive">Refuser</button>
                </div>
              </li>
            ))}
            {docsQ.data?.length === 0 ? <li className="text-sm text-muted-foreground">Aucune pièce déposée.</li> : null}
          </ul>
        </div>

        <div className="space-y-6">
          <div className="rounded-lg border border-border bg-card p-6">
            <p className="font-semibold text-primary">Faire avancer le dossier</p>
            {options.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Dossier clôturé.</p> : (
              <form className="mt-3 space-y-3" onSubmit={(e) => { e.preventDefault(); if (next) advance.mutate(); }}>
                <select aria-label="Nouveau statut" value={next} onChange={(e) => setNext(e.target.value)} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                  <option value="">Choisir l’étape suivante</option>
                  {options.map((s) => <option key={s} value={s}>{countryStatusLabel(s, country)}</option>)}
                </select>
                <textarea aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder={noteRequired(next) ? "Référence officielle (obligatoire)" : "Note (facultative)"} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
                <button disabled={!next || advance.isPending} className="w-full rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-50">Valider le changement</button>
              </form>
            )}
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <p className="font-semibold text-primary">Historique</p>
            <ul className="mt-3 space-y-3">
              {(eventsQ.data ?? []).map((e) => (
                <li key={e.id} className="border-l-2 border-accent pl-3 text-sm">
                  <p className="font-medium">{countryStatusLabel(e.status, country)}</p>
                  {e.note ? <p className="text-muted-foreground">{e.note}</p> : null}
                  <p className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString("fr-FR")}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
