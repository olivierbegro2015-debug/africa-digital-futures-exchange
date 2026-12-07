import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FileText, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { findCountry } from "@/lib/countries";
import { kindLabel } from "@/lib/lifecycle";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/coffre")({
  head: () => ({ meta: [{ title: "Coffre-fort — E-DFE" }, { name: "description", content: "Tous vos documents fiscaux, horodatés et réutilisables." }, { property: "og:title", content: "Coffre-fort — E-DFE" }, { property: "og:description", content: "Vos documents fiscaux." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Coffre,
});

const reviewLabel: Record<string, string> = { ACCEPTED: "Validée", REJECTED: "Refusée", PENDING: "En contrôle" };

function Coffre() {
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const docsQ = useQuery({ queryKey: ["vault"], queryFn: async () => {
    const { data, error } = await supabase.from("case_documents").select("id, name, storage_path, created_at, review_status, case_id, cases!case_documents_case_id_fkey(country_code, kind, company_name)").order("created_at", { ascending: false });
    if (error) throw error; return data;
  } });
  const sigQ = useQuery({ queryKey: ["vault", "sigs"], queryFn: async () => {
    const { data, error } = await supabase.from("case_signatures").select("id, signer_name, signed_at, signature_path, case_id").order("signed_at", { ascending: false });
    if (error) throw error; return data;
  } });
  const open = async (path: string) => {
    const { data, error } = await supabase.storage.from("case-documents").createSignedUrl(path, 120);
    if (error || !data) { setErr("Impossible d’ouvrir le document."); return; }
    window.open(data.signedUrl, "_blank", "noopener");
  };
  const docs = (docsQ.data ?? []).filter((d) => d.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <Link to="/espace" className="text-sm text-muted-foreground underline">Mon espace</Link>
      <h1 className="mt-4 flex items-center gap-3 text-4xl font-bold text-primary"><Lock className="h-8 w-8" />Coffre-fort</h1>
      <p className="mt-2 text-muted-foreground">Tous vos documents, horodatés et stockés de façon privée. Une pièce validée sert pour vos prochaines démarches.</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher un document" placeholder="Rechercher un document…" className="mt-6 w-full max-w-md rounded-md border border-input bg-background px-3 py-2" />
      {err ? <p className="mt-3 text-sm text-destructive" role="alert">{err}</p> : null}
      {docsQ.isError || sigQ.isError ? <div role="alert" className="mt-4"><p>Le coffre-fort n’a pas pu être chargé. Vos documents n’ont pas été supprimés.</p><Button variant="outline" className="mt-2" onClick={() => { void docsQ.refetch(); void sigQ.refetch(); }}>Réessayer</Button></div> : null}
      <ul className="mt-6 divide-y divide-border rounded-lg border border-border bg-card">
        {docs.map((d) => { const c = d.cases; const country = c ? findCountry(c.country_code) : undefined; return (
          <li key={d.id} className="grid gap-2 p-4 text-sm sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
            <button onClick={() => open(d.storage_path)} className="flex min-w-0 items-center gap-2 text-left font-medium text-primary underline"><FileText className="h-4 w-4 shrink-0" /><span className="truncate" translate="no">{d.name}</span></button>
            <span className="text-muted-foreground">{country?.flag} {c ? kindLabel(c.kind) : ""}{c?.company_name ? <> · <span translate="no">{c.company_name}</span></> : null}</span>
            <span className="text-muted-foreground">{reviewLabel[d.review_status] ?? d.review_status} · {new Date(d.created_at).toLocaleString("fr-FR")}</span>
          </li>
        ); })}
        {(sigQ.data ?? []).map((s) => (
          <li key={s.id} className="grid gap-2 p-4 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <button onClick={() => open(s.signature_path)} className="text-left font-medium text-primary underline">Mandat signé par <span translate="no">{s.signer_name}</span></button>
            <span className="text-muted-foreground">{new Date(s.signed_at).toLocaleString("fr-FR")}</span>
          </li>
        ))}
        {docsQ.isSuccess && sigQ.isSuccess && docs.length === 0 && !(sigQ.data ?? []).length ? <li className="p-6 text-muted-foreground">Aucun document pour l’instant.</li> : null}
      </ul>
    </section>
  );
}
