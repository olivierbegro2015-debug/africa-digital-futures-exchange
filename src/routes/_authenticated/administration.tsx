import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { findCountry } from "@/lib/countries";
import { countryStatusLabel } from "@/lib/cases";
import { authorityStats } from "@/lib/authority";
import { useServerFn } from "@tanstack/react-start";
import { actOnCase } from "@/lib/case-actions.functions";
import { LocationPanel } from "@/components/location-panel";
import { setCountryContext } from "@/lib/country-context";
import { openPrivateFile } from "@/lib/private-files";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/administration")({
  head: () => ({ meta: [{ title: "Guichet administration fiscale — E-DFE" }, { name: "description", content: "Réception, compléments et délivrance officielle des dossiers par les agents habilités." }, { property: "og:title", content: "Guichet administration fiscale — E-DFE" }, { property: "og:description", content: "Espace sécurisé des agents fiscaux habilités par pays." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Desk,
});

function Desk() {
  const [open, setOpen] = useState<string | null>(null);
  const agent = useQuery({ queryKey: ["agent", "country"], queryFn: async () => {
    const { data: u, error: identityError } = await supabase.auth.getUser();
    if (identityError || !u.user) throw new Error("Identity unavailable");
    const { data, error } = await supabase.rpc("agent_country", { _user_id: u.user.id });
    if (error) throw error;
    return (data as string | null) ?? null;
  }, retry: false });
  const cases = useQuery({ enabled: !!agent.data, queryKey: ["agent", "cases"], queryFn: async () => {
    const { data, error } = await supabase.from("cases").select("id,company_name,legal_form,status,kind,updated_at,created_at,official_tax_id,authority_note,authority_decided_at,user_id,location_data")
      .eq("country_code", agent.data ?? "").order("updated_at", { ascending: false });
    if (error) throw error; return data;
  } });
  useEffect(() => { if (agent.data) setCountryContext(agent.data); }, [agent.data]);
  if (agent.isPending) return <section className="mx-auto max-w-6xl px-6 py-12">Chargement…</section>;
  if (agent.isError) return <section className="mx-auto max-w-3xl px-6 py-16"><h1 className="text-3xl font-bold text-primary">Guichet administration fiscale</h1><p role="alert" className="mt-3 text-destructive">Votre habilitation n’a pas pu être vérifiée. Aucun dossier n’est affiché.</p><Button variant="outline" className="mt-4" onClick={() => agent.refetch()}>Réessayer la vérification</Button></section>;
  const country = agent.data ? findCountry(agent.data) : undefined;
  if (!country) return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-bold text-primary">Guichet administration fiscale</h1>
      <p className="mt-3 text-muted-foreground">Cet espace est réservé aux agents des administrations fiscales habilités par LEGALIS AFRICA. Votre compte n’est rattaché à aucune administration.</p>
    </section>
  );
  const rows = cases.data ?? [];
  const s = authorityStats(rows);
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{country.flag} {country.name} · Guichet numérique</p>
      <h1 className="mt-2 text-3xl font-bold text-primary">{country.authority}</h1>
      {cases.isPending ? <p className="mt-4 text-muted-foreground">Chargement des dossiers…</p> : null}
      {cases.isError ? <div role="alert" className="mt-4"><p className="text-destructive">Les dossiers n’ont pas pu être chargés.</p><Button className="mt-3" variant="outline" onClick={() => cases.refetch()}>Réessayer le chargement</Button></div> : null}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["À traiter", s.toProcess], ["Compléments demandés", s.infoRequested], ["Délivrés", s.issued], ["Délai moyen de décision", s.avgDays === null ? "—" : `${s.avgDays} j`]].map(([l, v]) => (
          <div key={l as string} className="rounded-lg border border-border bg-card p-4"><p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 text-2xl font-bold text-primary">{v}</p></div>
        ))}
      </div>
      <ul className="mt-8 space-y-3">
        {rows.map((c) => (
          <li key={c.id} className="rounded-lg border border-border bg-card">
            <button onClick={() => setOpen(open === c.id ? null : c.id)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 text-left">
              <span className="min-w-0"><span className="block truncate font-semibold" translate="no">{c.company_name ?? "Sans nom"}</span><span className="text-xs text-muted-foreground">{c.legal_form ?? "—"} · déposé le {new Date(c.updated_at).toLocaleDateString("fr-FR")}</span></span>
              <span className="rounded-full bg-muted px-3 py-1 text-xs">{countryStatusLabel(c.status, country)}</span>
            </button>
            {open === c.id ? <CaseDetail c={c} taxIdLabel={country.taxIdLong} /> : null}
          </li>
        ))}
        {cases.isSuccess && rows.length === 0 ? <li className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">Aucun dossier déposé pour l’instant.</li> : null}
      </ul>
    </section>
  );
}

type Row = { id: string; user_id: string; status: string; official_tax_id: string | null; authority_note: string | null; company_name: string | null; location_data: unknown };
function CaseDetail({ c, taxIdLabel }: { c: Row; taxIdLabel: string }) {
  const qc = useQueryClient();
  const action = useServerFn(actOnCase);
  const [note, setNote] = useState("");
  const [taxId, setTaxId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [err, setErr] = useState("");
  const docs = useQuery({ queryKey: ["agent", "docs", c.id], queryFn: async () => {
    const { data, error } = await supabase.from("case_documents").select("id,name,storage_path,doc_type,created_at").eq("case_id", c.id).order("created_at");
    if (error) throw error; return data;
  } });
  const done = () => { setErr(""); qc.invalidateQueries({ queryKey: ["agent"] }); };
  const view = async (path: string) => {
    try { await openPrivateFile(path); setErr(""); }
    catch { setErr("Impossible d’ouvrir le document."); }
  };
  const start = useMutation({ mutationFn: async () => { const { error } = await supabase.rpc("authority_start_review", { _case_id: c.id }); if (error) throw error; }, onSuccess: done, onError: () => setErr("Action impossible.") });
  const ask = useMutation({ mutationFn: async () => { await action({ data: { action: "request-info", caseId: c.id, note } }); }, onSuccess: () => { setNote(""); done(); }, onError: () => setErr("Indiquez le motif du complément.") });
  const issue = useMutation({
    mutationFn: async () => {
      if (!file || !taxId.trim()) throw new Error("missing");
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "pdf";
      const path = `${c.user_id}/${c.id}/officiel-${Date.now()}.${ext}`;
      const up = await supabase.storage.from("case-documents").upload(path, file, { contentType: file.type });
      if (up.error) throw up.error;
      await action({ data: { action: "issue", caseId: c.id, taxId, path } });
    },
    onSuccess: done, onError: () => setErr("Saisissez le numéro et joignez le document officiel (PDF, JPEG ou PNG, 10 Mo max)."),
  });
  const pending = ["SUBMITTED", "ACKNOWLEDGED", "UNDER_AUTHORITY_REVIEW"].includes(c.status);
  return (
    <div className="space-y-5 border-t border-border p-4">
      <LocationPanel caseId={c.id} companyName={c.company_name} stored={c.location_data} readOnly />
      <div>
        <h3 className="text-sm font-semibold">Pièces du dossier</h3>
        {docs.isPending ? <p className="mt-2 text-sm text-muted-foreground">Chargement des pièces…</p> : null}
        {docs.isError ? <div role="alert" className="mt-2 text-sm"><p className="text-destructive">Les pièces n’ont pas pu être chargées.</p><Button className="mt-2" variant="outline" size="sm" onClick={() => docs.refetch()}>Réessayer les pièces</Button></div> : null}
        <ul className="mt-2 space-y-1 text-sm">
          {(docs.data ?? []).map((d) => <li key={d.id}><button onClick={() => view(d.storage_path)} className="text-primary underline" translate="no">{d.name}</button>{d.doc_type === "OFFICIAL" ? " · document officiel" : ""}</li>)}
        </ul>
      </div>
      {c.official_tax_id ? <p className="text-sm">{taxIdLabel} attribué : <b translate="no">{c.official_tax_id}</b></p> : null}
      {c.authority_note && !pending ? <p className="text-sm text-muted-foreground">Complément demandé : {c.authority_note}</p> : null}
      {pending ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {c.status !== "UNDER_AUTHORITY_REVIEW" ? <button onClick={() => start.mutate()} className="rounded-md border border-primary px-4 py-2 text-sm font-semibold text-primary lg:col-span-2 lg:justify-self-start">Prendre en instruction</button> : null}
          <form className="space-y-2 rounded-md border border-border p-3" onSubmit={(e) => { e.preventDefault(); issue.mutate(); }}>
            <p className="text-sm font-semibold">Valider et délivrer</p>
            <input aria-label={`${taxIdLabel} attribué`} placeholder={`${taxIdLabel} attribué`} value={taxId} onChange={(e) => setTaxId(e.target.value)} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
            <input aria-label="Document officiel" type="file" accept="application/pdf,image/jpeg,image/png" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="w-full text-sm" />
            <button disabled={issue.isPending} className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-50">Délivrer</button>
          </form>
          <form className="space-y-2 rounded-md border border-border p-3" onSubmit={(e) => { e.preventDefault(); ask.mutate(); }}>
            <p className="text-sm font-semibold">Demander un complément</p>
            <textarea aria-label="Motif du complément" value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
            <button disabled={ask.isPending} className="rounded-md border border-destructive px-4 py-2 text-sm font-semibold text-destructive disabled:opacity-50">Renvoyer au client</button>
          </form>
        </div>
      ) : null}
      {err ? <p className="text-sm text-destructive">{err}</p> : null}
    </div>
  );
}
