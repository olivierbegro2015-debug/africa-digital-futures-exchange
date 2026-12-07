import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Circle, FileText, UploadCloud } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { findCountry } from "@/lib/countries";
import { RccmStep } from "@/components/rccm-step";
import { countryStatusLabel, progressStep, statusOrder } from "@/lib/cases";
import { useServerFn } from "@tanstack/react-start";
import { analyzeDocument, type AiCheck } from "@/lib/doc-ai.functions";
import { depositCaseDocument } from "@/lib/case-actions.functions";
import { legalForms, missingDocuments, requiredDocuments, type LegalForm } from "@/lib/requirements";
import { nextDeadlines } from "@/lib/tax-calendar";
import { OfficialFormsPanel } from "@/components/official-forms-panel";
import { SignaturePad } from "@/components/signature-pad";
import { changeDocuments, kindLabel, type ChangeKind } from "@/lib/lifecycle";
import { LocationPanel } from "@/components/location-panel";
import { setCountryContext } from "@/lib/country-context";
import { Button } from "@/components/ui/button";
import { signAndApproveCase } from "@/lib/signature.functions";
import { TaxOfficePanel } from "@/components/tax-office-panel";
import { readLocation } from "@/lib/location";

export const Route = createFileRoute("/_authenticated/dossiers/$id")({
  head: () => ({ meta: [{ title: "Mon dossier — E-DFE" }, { name: "description", content: "Pièces et suivi du dossier." }, { property: "og:title", content: "Mon dossier — E-DFE" }, { property: "og:description", content: "Suivi du dossier." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Dossier,
});

const MAX = 10 * 1024 * 1024;
const consentText = (authority: string) => `J’ai vérifié mon dossier et je mandate LEGALIS AFRICA pour le déposer en mon nom auprès de la ${authority}. Je signe électroniquement ce mandat.`;
const TYPES = ["application/pdf", "image/jpeg", "image/png"];

function Dossier() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const [err, setErr] = useState<string | null>(null);
  const [docType, setDocType] = useState("");
  const [sig, setSig] = useState<Blob | null>(null);
  const [signer, setSigner] = useState("");
  const [consent, setConsent] = useState(false);
  const signatureRequest = useRef<string | null>(null);
  const sign = useServerFn(signAndApproveCase);
  const analyze = useServerFn(analyzeDocument);
  const deposit = useServerFn(depositCaseDocument);
  const caseQ = useQuery({ queryKey: ["case", id], queryFn: async () => {
    const { data, error } = await supabase.from("cases").select("*").eq("id", id).maybeSingle();
    if (error) throw error; return data;
  } });
  const docsQ = useQuery({ queryKey: ["case", id, "docs"], queryFn: async () => {
    const { data, error } = await supabase.from("case_documents").select("id, name, storage_path, created_at, review_status, review_note, doc_type, ai_check").eq("case_id", id).order("created_at", { ascending: false });
    if (error) throw error; return data;
  } });
  const eventsQ = useQuery({ queryKey: ["case", id, "events"], queryFn: async () => {
    const { data, error } = await supabase.from("case_events").select("id, status, created_at").eq("case_id", id).order("created_at");
    if (error) throw error; return data;
  } });

  const upload = useMutation({
    mutationFn: async ({ file, type, expected }: { file: File; type: string | null; expected?: string }) => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("auth");
      const safe = file.name.replace(/[^\w.-]+/g, "_").slice(0, 100);
      const path = `${u.user.id}/${id}/${Date.now()}-${safe}`;
      const up = await supabase.storage.from("case-documents").upload(path, file, { contentType: file.type });
      if (up.error) throw up.error;
      const ins = await deposit({ data: { caseId: id, name: file.name.slice(0, 200), path, docType: type } });
      qc.invalidateQueries({ queryKey: ["case", id, "docs"] });
      await analyze({ data: expected ? { docId: ins.id, expected } : { docId: ins.id } }).catch(() => null);
    },
    onSuccess: () => { setErr(null); qc.invalidateQueries({ queryKey: ["case", id] }); qc.invalidateQueries({ queryKey: ["cases"] }); },
    onError: () => setErr("L’envoi a échoué. Réessayez."),
  });

  const onFiles = (files: FileList | null) => {
    if (!files) return;
    for (const f of Array.from(files)) {
      if (!TYPES.includes(f.type)) { setErr("Formats acceptés : PDF, JPG, PNG."); continue; }
      if (f.size > MAX) { setErr("10 Mo maximum par fichier."); continue; }
      const expected = required.find((d) => d.key === docType)?.label;
      upload.mutate(expected ? { file: f, type: docType, expected } : { file: f, type: null });
    }
  };

  const approve = useMutation({
    mutationFn: async () => {
      if (!sig || !consent) throw new Error("sig");
      const signatureId = signatureRequest.current ?? crypto.randomUUID();
      signatureRequest.current = signatureId;
      const bytes = new Uint8Array(await sig.arrayBuffer());
      let binary = ""; for (const byte of bytes) binary += String.fromCharCode(byte);
      await sign({ data: { caseId:id, signatureId, signer:signer.trim(), pngBase64:btoa(binary), consent:true } });
    },
    onSuccess: () => { setErr(null); qc.invalidateQueries({ queryKey: ["case", id] }); qc.invalidateQueries({ queryKey: ["cases"] }); },
    onError: () => setErr("Votre accord n’a pas pu être enregistré. Réessayez."),
  });
  const setForm = useMutation({
    mutationFn: async (form: string) => { const { error } = await supabase.rpc("client_set_legal_form", { _case_id: id, _form: form }); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["case", id] }),
    onError: () => setErr("La forme d’entreprise n’a pas pu être enregistrée."),
  });
  const c = caseQ.data;
  useEffect(() => { if (c?.country_code) setCountryContext(c.country_code); }, [c?.country_code]);
  if (caseQ.isPending) return <p className="mx-auto max-w-7xl px-6 py-12 text-muted-foreground">Chargement…</p>;
  if (caseQ.isError) return <section role="alert" className="mx-auto max-w-7xl px-6 py-12"><p>Votre dossier n’a pas pu être chargé. Réessayez sans créer un nouveau dossier.</p><Button className="mt-3" onClick={() => caseQ.refetch()}>Réessayer</Button></section>;
  if (!c) return <div className="mx-auto max-w-7xl px-6 py-12"><p>Dossier introuvable.</p><Link to="/espace" className="underline">Mes dossiers</Link></div>;
  const country = findCountry(c.country_code);
  const form = (c.legal_form ?? null) as LegalForm | null;
  const isChange = c.kind !== "REGISTRATION";
  const required = country ? (isChange ? changeDocuments(country, c.kind as ChangeKind) : form ? requiredDocuments(country, form) : []) : [];
  const docs = docsQ.data ?? [];
  const missing = missingDocuments(required, docs.filter((d) => d.review_status !== "REJECTED").map((d) => d.doc_type));
  const registered = c.status === "OFFICIALLY_APPROVED" || c.status === "DELIVERED";
  const deadlines = country && registered ? nextDeadlines(country, new Date(c.updated_at), 6) : [];
  const idx = progressStep(c.status);

  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <Link to="/espace" className="text-sm text-muted-foreground underline">Mes dossiers</Link>
      <h1 className="mt-4 text-4xl font-bold text-primary">{country?.flag} {country?.brand} — {country?.name}</h1>
      <p className="mt-2 text-muted-foreground">{c.procedure}{c.company_name ? <> · <span translate="no">{c.company_name}</span></> : null}</p>
      {country && !country.validated ? <p role="status" className="mt-4 border-l-4 border-accent bg-secondary p-3 text-sm">Dossier préparatoire uniquement. Le pays doit être validé localement avant tout dépôt fiscal.</p> : null}
      {docsQ.isError || eventsQ.isError ? <div role="alert" className="mt-4"><p>Les pièces ou l’historique n’ont pas pu être chargés.</p><Button variant="outline" className="mt-2" onClick={() => { void docsQ.refetch(); void eventsQ.refetch(); }}>Réessayer</Button></div> : null}
      <button onClick={() => window.print()} className="mt-3 text-sm text-primary underline print:hidden">Imprimer le rapport du dossier</button>
      {c.official_tax_id ? <p className="mt-4 rounded-md bg-accent/15 p-3 text-sm">{country?.taxIdLong ?? "Numéro fiscal"} délivré par l’administration : <b translate="no">{c.official_tax_id}</b> — le document officiel est dans vos pièces.</p> : null}
      {c.status === "DATA_REQUIRED" && c.authority_note ? <p role="alert" className="mt-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">L’administration fiscale demande un complément : <span translate="no">{c.authority_note}</span></p> : null}

      <div className="mt-8 rounded-lg border border-border bg-card p-6">
        <p className="font-semibold text-primary">Progression</p>
        <ol className="mt-5 grid gap-4 sm:grid-cols-5">
          {statusOrder.map((s, i) => (
            <li key={s} className="flex items-center gap-2 text-sm">
              {i <= idx ? <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" /> : <Circle className="h-5 w-5 shrink-0 text-muted-foreground/40" />}
              <span className={i <= idx ? "font-medium" : "text-muted-foreground"}>{countryStatusLabel(s, country)}</span>
            </li>
          ))}
        </ol>
      </div>
      {missing.length > 0 && ["READY_FOR_REVIEW", "IN_REVIEW"].includes(c.status) ? <p role="status" className="mt-4 border-l-4 border-accent bg-secondary p-3 text-sm">Le contrôle a commencé, mais des pièces restent manquantes. Ce statut ne signifie pas que le dossier est complet ni prêt à déposer.</p> : null}

      <RccmStep c={c} docs={docs} mode="client" />
      <TaxOfficePanel key={c.id} caseId={c.id} countryCode={c.country_code} kind={c.kind} rccmStatus={c.rccm_status} readOnly={registered} legacyOffice={readLocation(c.location_data)?.taxOffice ?? ''} />
      {c.country_code === "ci" && !isChange ? <LocationPanel caseId={c.id} companyName={c.company_name} stored={c.location_data} readOnly={registered} /> : null}
      <OfficialFormsPanel caseId={c.id} countryCode={c.country_code} legalForm={c.legal_form} companyName={c.company_name} {...(country ? { authority: country.authority } : {})} />

      {c.status === "AWAITING_CLIENT_APPROVAL" ? (
        <div className="mt-6 rounded-lg border border-accent bg-accent/10 p-6">
          <p className="font-semibold text-primary">Votre accord est nécessaire</p>
          <p className="mt-1 text-sm text-muted-foreground">Notre équipe a contrôlé votre dossier. Donnez votre accord pour que nous le déposions auprès de la {country?.authority}.</p>
          <div className="mt-4 grid gap-3 sm:max-w-xl">
            <label className="text-sm">Nom et prénom du signataire
              <input value={signer} onChange={(e) => { setSigner(e.target.value); signatureRequest.current = null; }} className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2" />
            </label>
            <SignaturePad onChange={(blob) => { setSig(blob); signatureRequest.current = null; }} />
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1" />
              <span>{consentText(country?.authority ?? "l’administration")}</span>
            </label>
            <Button onClick={() => approve.mutate()} disabled={approve.isPending || !sig || !consent || signer.trim().length < 2}>Signer et donner mon accord</Button>
          </div>
        </div>
      ) : null}

      <div className="mt-6 rounded-lg border border-border bg-card p-6">
        <p className="font-semibold text-primary">Pièces exigées pour votre entreprise</p>
        {isChange ? <p className="mt-1 text-sm text-muted-foreground">{kindLabel(c.kind)}</p> : <label className="mt-3 block text-sm">Forme de l’entreprise
          <select value={form ?? ""} onChange={(e) => e.target.value && setForm.mutate(e.target.value)} disabled={setForm.isPending} className="mt-1 block w-full max-w-sm rounded-md border border-input bg-background px-3 py-2">
            <option value="">Choisir…</option>
            {legalForms.map((f) => <option key={f.code} value={f.code}>{f.label}</option>)}
          </select>
        </label>}
        {required.length ? (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {required.map((d) => { const ok = !missing.some((m) => m.key === d.key); return (
              <li key={d.key} className="flex items-start gap-2 text-sm">{ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50" />}<span className={ok ? "" : "text-muted-foreground"}>{d.label}</span></li>
            ); })}
          </ul>
        ) : <p className="mt-3 text-sm text-muted-foreground">Choisissez la forme pour voir la liste exigée dans votre pays.</p>}
        {required.length ? <p className="mt-3 text-xs text-muted-foreground">{missing.length ? `${missing.length} pièce(s) manquante(s).` : "Toutes les pièces exigées sont déposées."}{country?.validated ? "" : " Liste indicative, en cours de validation par un spécialiste local."}</p> : null}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-6">
          <p className="font-semibold text-primary">Déposer un document</p>
          {required.length ? (
            <label className="mt-3 block text-sm">Cette pièce correspond à
              <select value={docType} onChange={(e) => setDocType(e.target.value)} className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2">
                <option value="">Autre document</option>
                {required.map((d) => <option key={d.key} value={d.key}>{d.label}</option>)}
              </select>
            </label>
          ) : null}
          <label className="mt-4 flex cursor-pointer flex-col items-center rounded-lg border-2 border-dashed border-border p-8 text-center hover:border-primary"
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}>
            <UploadCloud className="h-8 w-8 text-primary" />
            <span className="mt-2 text-sm">Glissez vos fichiers ici ou cliquez pour importer</span>
            <span className="text-xs text-muted-foreground">PDF, JPG, PNG — 10 Mo max.</span>
            <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => onFiles(e.target.files)} />
          </label>
          {upload.isPending ? <p className="mt-3 text-sm text-muted-foreground">Envoi et lecture automatique en cours…</p> : null}
          {err ? <p className="mt-3 text-sm text-destructive" role="alert">{err}</p> : null}
          <ul className="mt-4 space-y-2">
            {docs.map((d) => { const ai = d.ai_check as AiCheck | null; return <li key={d.id} className="text-sm"><div className="flex flex-wrap items-start gap-2"><FileText className="h-4 w-4 shrink-0 text-muted-foreground" /><span className="min-w-0 flex-1 break-words" translate="no">{d.name}</span>{d.review_status === "ACCEPTED" ? <span className="text-xs text-primary">Acceptée</span> : d.review_status === "REJECTED" ? <span className="w-full break-words text-xs text-destructive">Refusée{d.review_note ? <> : <span translate="no">{d.review_note}</span></> : null}</span> : null}</div>{ai && ai.status !== "manual" ? <p className={`ml-6 text-xs ${ai.status === "ok" ? "text-muted-foreground" : "text-destructive"}`}>Lecture automatique : {ai.status === "ok" ? "lisible" : ai.status === "unreadable" ? "illisible, merci de redéposer" : ai.status === "warning" ? "à vérifier" : "indisponible"} — <span translate="no">{ai.summary}</span></p> : null}</li>; })}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">La lecture automatique est une aide : seule notre équipe accepte ou refuse une pièce.</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-6">
          <p className="font-semibold text-primary">Historique</p>
          <ul className="mt-4 space-y-3">
            {(eventsQ.data ?? []).map((e) => (
              <li key={e.id} className="border-l-2 border-accent pl-3 text-sm">
                <p className="font-medium">{countryStatusLabel(e.status, country)}</p>
                <p className="text-muted-foreground">{new Date(e.created_at).toLocaleString("fr-FR")}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs text-muted-foreground">Le statut avance automatiquement. « Approuvé officiellement » n’apparaît que sur preuve de l’administration.</p>
        </div>
      </div>

      {registered ? (
        <div className="mt-6 rounded-lg border border-border bg-card p-6">
          <p className="font-semibold text-primary">Calendrier fiscal — {country?.name}</p>
          <ul className="mt-4 space-y-2">
            {deadlines.map((d) => <li key={d.date.toISOString() + d.label} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-3 text-sm"><span className="font-medium">{d.date.toLocaleDateString("fr-FR", { timeZone: "UTC" })}</span><span>{d.label}</span></li>)}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">Échéances indicatives auprès de la {country?.authority}{country?.validated ? "" : ", à confirmer par un spécialiste local"}. Vérifiez toujours le calendrier officiel.</p>
        </div>
      ) : null}
    </section>
  );
}
