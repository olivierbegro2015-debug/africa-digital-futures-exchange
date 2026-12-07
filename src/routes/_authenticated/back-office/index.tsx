import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { findCountry } from "@/lib/countries";
import { isLate, SLA_DAYS, statusLabel, statusLabels } from "@/lib/cases";

export const Route = createFileRoute("/_authenticated/back-office/")({
  head: () => ({ meta: [{ title: "Dossiers clients — Back-office E-DFE" }, { name: "description", content: "Liste privée des dossiers à contrôler par l’équipe." }, { property: "og:title", content: "Dossiers clients — Back-office E-DFE" }, { property: "og:description", content: "Contrôle et suivi réservés à l’équipe habilitée." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Liste,
});

function Liste() {
  const [filter, setFilter] = useState("");
  const [mine, setMine] = useState(false);
  const me = useQuery({ queryKey: ["me"], queryFn: async () => (await supabase.auth.getUser()).data.user?.id ?? null });
  const q = useQuery({ queryKey: ["staff", "cases"], queryFn: async () => {
    const { data, error } = await supabase.from("cases").select("id, country_code, procedure, company_name, status, updated_at, assigned_to, case_documents!case_documents_case_id_fkey(review_status)").order("updated_at", { ascending: false });
    if (error) throw error; return data;
  } });
  const all = q.data ?? [];
  const rows = all.filter((c) => (!filter || c.status === filter) && (!mine || c.assigned_to === me.data));
  const stats = [
    ["Dossiers actifs", all.filter((c) => c.status !== "DELIVERED").length],
    ["Pièces à vérifier", all.reduce((n, c) => n + c.case_documents.filter((d) => d.review_status === "PENDING").length, 0)],
    [`En retard (+${SLA_DAYS} j)`, all.filter((c) => isLate(c.status, c.updated_at)).length],
    ["Attribués à moi", all.filter((c) => c.assigned_to === me.data && c.status !== "DELIVERED").length],
  ] as const;
  return (
    <>
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <h1 className="text-3xl font-bold text-primary">Dossiers clients</h1>
        <select aria-label="Filtrer par statut" value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-md border border-border bg-card px-3 py-2 text-sm">
          <option value="">Tous les statuts</option>
          {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        {stats.map(([l, n]) => <div key={l} className="rounded-lg border border-border bg-card p-4"><p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 text-2xl font-bold text-primary">{n}</p></div>)}
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} />Uniquement mes dossiers</label>
      <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground"><tr><th className="p-3">Pays</th><th className="p-3">Entreprise / procédure</th><th className="p-3">Pièces à vérifier</th><th className="p-3">Statut</th><th className="p-3">Mis à jour</th></tr></thead>
          <tbody>
            {rows.map((c) => {
              const country = findCountry(c.country_code);
              const pending = c.case_documents.filter((d) => d.review_status === "PENDING").length;
              return (
                <tr key={c.id} className="border-t border-border hover:bg-muted/50">
                  <td className="p-3">{country?.flag} {country?.name}</td>
                  <td className="p-3"><Link to="/back-office/$id" params={{ id: c.id }} className="font-medium text-primary underline">{c.company_name || "Sans nom"}</Link><p className="text-muted-foreground">{c.procedure}</p></td>
                  <td className="p-3">{pending > 0 ? <span className="rounded-full bg-accent/20 px-2 py-0.5 font-semibold">{pending}</span> : "—"}</td>
                  <td className="p-3">{statusLabel(c.status)}{isLate(c.status, c.updated_at) ? <span className="ml-2 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">En retard</span> : null}{c.assigned_to === me.data ? <span className="ml-2 text-xs text-muted-foreground">(moi)</span> : null}</td>
                  <td className="p-3 text-muted-foreground">{new Date(c.updated_at).toLocaleDateString("fr-FR")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {q.isPending ? <p className="p-4 text-muted-foreground">Chargement…</p> : rows.length === 0 ? <p className="p-4 text-muted-foreground">Aucun dossier.</p> : null}
      </div>
    </>
  );
}
