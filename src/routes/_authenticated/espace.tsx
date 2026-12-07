import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { FolderOpen, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { findCountry } from "@/lib/countries";
import { PENDING_KEY, progressStep, statusLabel, statusOrder } from "@/lib/cases";
import { parseDiagnosticHandoff, type DiagnosticHandoff } from "@/lib/diagnostic-handoff";
import { Button } from "@/components/ui/button";
import type { Json } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/espace")({
  head: () => ({ meta: [{ title: "Mon espace — E-DFE" }, { name: "description", content: "Vos dossiers et leur avancement." }, { property: "og:title", content: "Mon espace — E-DFE" }, { property: "og:description", content: "Espace client." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Espace,
});

const casesQuery = { queryKey: ["cases"], queryFn: async () => {
  const { data, error } = await supabase.from("cases").select("id, country_code, procedure, company_name, status, outcome, created_at").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
} };

function AgentLink() {
  const q = useQuery({ queryKey: ["agent", "country"], queryFn: async () => {
    const { data: u } = await supabase.auth.getUser();
    const { data } = await supabase.rpc("agent_country", { _user_id: u.user?.id ?? "" });
    return (data as string | null) ?? null;
  } });
  if (!q.data) return null;
  return <Link to="/administration" className="mt-4 inline-block rounded-md border border-primary px-4 py-2 text-sm font-semibold text-primary">Ouvrir le guichet administration fiscale</Link>;
}

function Espace() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const casesQ = useQuery(casesQuery);
  const { data: cases = [], isPending } = casesQ;
  const [pending, setPending] = useState<DiagnosticHandoff | null>(null);
  const create = useMutation({
    mutationFn: async (p: DiagnosticHandoff) => {
      const c = findCountry(p.country);
      // Reuse the same owner-scoped id after a lost response instead of opening a duplicate.
      const existing = await supabase.from("cases").select("id").eq("id", p.caseId).maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data) return existing.data.id;
      const { data, error } = await supabase.from("cases").insert({ id: p.caseId, country_code: p.country.toLowerCase(), procedure: c?.procedure ?? "Immatriculation fiscale", outcome: p.outcome, diagnostic: p.answers as { [key: string]: Json } }).select("id").single();
      if (error) throw error;
      return data.id;
    },
    onSuccess: (id) => {
      try { sessionStorage.removeItem(PENDING_KEY); } catch { /* The stable id prevents duplicate retries. */ }
      setPending(null); qc.invalidateQueries({ queryKey: ["cases"] }); navigate({ to: "/dossiers/$id", params: { id } });
    },
  });
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    try {
      const raw = sessionStorage.getItem(PENDING_KEY);
      const value = raw ? parseDiagnosticHandoff(raw) : null;
      if (!value) return;
      setPending(value); create.mutate(value);
    } catch { /* Storage is optional; the diagnostic remains on its original page. */ }
  }, [create]);

  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Espace client</p>
          <h1 className="mt-2 text-4xl font-bold text-primary">Mes dossiers</h1>
          <AgentLink />
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline"><Link to="/paiements">Mes commandes Wave</Link></Button>
          <Link to="/entreprises" className="rounded-md border border-border px-5 py-3 font-medium">Mes entreprises</Link>
          <Link to="/coffre" className="rounded-md border border-border px-5 py-3 font-medium">Coffre-fort</Link>
          <Link to="/diagnostic" className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground"><Plus className="h-4 w-4" />Nouveau dossier</Link>
          <button onClick={async () => { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); navigate({ to: "/auth", replace: true }); }} className="rounded-md border border-border px-5 py-3 font-medium">Se déconnecter</button>
        </div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat n={cases.length} l="Dossiers" />
        <Stat n={cases.filter((c) => c.status === "DOCUMENTS_PENDING").length} l="Pièces attendues" />
        <Stat n={cases.filter((c) => c.status === "DELIVERED").length} l="Remis" />
      </div>
      {create.isPending ? <p className="mt-8 text-muted-foreground">Ouverture de votre dossier…</p> : null}
      {create.isError && pending ? <div role="alert" className="mt-6 border-l-4 border-destructive bg-secondary p-4"><p>L’ouverture du dossier a échoué. Votre diagnostic est conservé pour réessayer.</p><Button className="mt-3" onClick={() => create.mutate(pending)}>Réessayer l’ouverture</Button></div> : null}
      {casesQ.isError ? <div role="alert" className="mt-8"><p>Vos dossiers n’ont pas pu être chargés.</p><Button variant="outline" className="mt-3" onClick={() => casesQ.refetch()}>Réessayer</Button></div> : isPending ? <p className="mt-8 text-muted-foreground">Chargement…</p> : cases.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-border p-10 text-center">
          <FolderOpen className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-medium">Aucun dossier pour l’instant</p>
          <p className="text-sm text-muted-foreground">Faites le diagnostic gratuit, consultez les tarifs, puis choisissez d’ouvrir un dossier préparatoire.</p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-3">
          {cases.map((c) => {
            const country = findCountry(c.country_code);
            const idx = progressStep(c.status);
            return (
              <li key={c.id}>
                <Link to="/dossiers/$id" params={{ id: c.id }} className="grid gap-3 rounded-lg border border-border bg-card p-5 hover:border-primary sm:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0">
                    <p className="font-semibold text-primary">{country?.flag} {country?.brand} · {country?.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{c.procedure} — ouvert le {new Date(c.created_at).toLocaleDateString("fr-FR")}</p>
                    <div className="mt-3 h-1.5 w-full max-w-md rounded-full bg-muted"><div className="h-1.5 rounded-full bg-accent" style={{ width: `${((idx + 1) / statusOrder.length) * 100}%` }} /></div>
                  </div>
                  <span className="self-start rounded-full bg-secondary px-3 py-1 text-sm font-medium text-primary">{statusLabel(c.status)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Stat({ n, l }: { n: number; l: string }) {
  return <div className="rounded-lg border border-border bg-card p-5"><p className="text-3xl font-bold text-primary">{n}</p><p className="text-sm text-muted-foreground">{l}</p></div>;
}
