import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Building2, Link2, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { countries, findCountry } from "@/lib/countries";
import { legalForms } from "@/lib/requirements";
import { changeKinds, kindLabel, type ChangeKind } from "@/lib/lifecycle";
import { statusLabel } from "@/lib/cases";

export const Route = createFileRoute("/_authenticated/entreprises")({
  head: () => ({ meta: [{ title: "Mes entreprises — E-DFE" }, { name: "description", content: "Gérez vos entreprises, modifications fiscales et passeports fiscaux." }, { property: "og:title", content: "Mes entreprises — E-DFE" }, { property: "og:description", content: "Vos entreprises." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Entreprises,
});

function Entreprises() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", country: "ci", legal: "SARL", taxId: "" });
  const companiesQ = useQuery({ queryKey: ["companies"], queryFn: async () => {
    const { data, error } = await supabase.from("companies").select("id, name, country_code, legal_form, tax_id, created_at").order("created_at");
    if (error) throw error; return data;
  } });
  const casesQ = useQuery({ queryKey: ["cases", "by-company"], queryFn: async () => {
    const { data, error } = await supabase.from("cases").select("id, company_id, kind, status, created_at").not("company_id", "is", null).order("created_at", { ascending: false });
    if (error) throw error; return data;
  } });
  const passQ = useQuery({ queryKey: ["passports"], queryFn: async () => {
    const { data, error } = await supabase.from("fiscal_passports").select("id, company_id, token, expires_at, revoked").eq("revoked", false).order("created_at", { ascending: false });
    if (error) throw error; return data;
  } });

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("companies").insert({ name: form.name.trim(), country_code: form.country, legal_form: form.legal, tax_id: form.taxId.trim() || null });
      if (error) throw error;
    },
    onSuccess: () => { setErr(null); setForm({ ...form, name: "", taxId: "" }); qc.invalidateQueries({ queryKey: ["companies"] }); },
    onError: () => setErr("L’entreprise n’a pas pu être ajoutée. Vérifiez le nom."),
  });
  const open = useMutation({
    mutationFn: async ({ company, kind }: { company: { id: string; name: string; country_code: string; legal_form: string | null }; kind: string }) => {
      const { data, error } = await supabase.from("cases").insert({ company_id: company.id, country_code: company.country_code, kind, company_name: company.name, procedure: kindLabel(kind), outcome: kind === "REGISTRATION" ? "register" : "update", diagnostic: {} }).select("id").single();
      if (error) throw error;
      if (kind === "REGISTRATION" && company.legal_form) await supabase.rpc("client_set_legal_form", { _case_id: data.id, _form: company.legal_form });
      return data.id;
    },
    onSuccess: (id) => { qc.invalidateQueries({ queryKey: ["cases"] }); navigate({ to: "/dossiers/$id", params: { id } }); },
    onError: () => setErr("Le dossier n’a pas pu être ouvert."),
  });
  const share = useMutation({
    mutationFn: async (companyId: string) => { const { error } = await supabase.from("fiscal_passports").insert({ company_id: companyId }); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["passports"] }),
    onError: () => setErr("Le lien n’a pas pu être créé."),
  });
  const revoke = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("fiscal_passports").update({ revoked: true }).eq("id", id); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["passports"] }),
  });

  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <Link to="/espace" className="text-sm text-muted-foreground underline">Mon espace</Link>
      <h1 className="mt-4 text-4xl font-bold text-primary">Mes entreprises</h1>
      <p className="mt-2 text-muted-foreground">Un seul compte pour toutes vos entreprises : immatriculation, modifications et passeport fiscal.</p>

      <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="mt-8 grid gap-3 rounded-lg border border-border bg-card p-6 md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:items-end">
        <label className="text-sm">Nom de l’entreprise<input required minLength={2} maxLength={160} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2" /></label>
        <label className="text-sm">Pays<select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2">{countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
        <label className="text-sm">Forme<select value={form.legal} onChange={(e) => setForm({ ...form, legal: e.target.value })} className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2">{legalForms.map((f) => <option key={f.code} value={f.code}>{f.label}</option>)}</select></label>
        <label className="text-sm">N° fiscal (si existant)<input maxLength={60} value={form.taxId} onChange={(e) => setForm({ ...form, taxId: e.target.value })} className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2" /></label>
        <button type="submit" disabled={add.isPending} className="inline-flex items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 font-semibold text-accent-foreground disabled:opacity-50"><Plus className="h-4 w-4" />Ajouter</button>
      </form>
      {err ? <p className="mt-3 text-sm text-destructive" role="alert">{err}</p> : null}

      <ul className="mt-8 grid gap-4">
        {(companiesQ.data ?? []).map((co) => {
          const country = findCountry(co.country_code);
          const cs = (casesQ.data ?? []).filter((c) => c.company_id === co.id);
          const pass = (passQ.data ?? []).filter((p) => p.company_id === co.id && new Date(p.expires_at) > new Date());
          return (
            <li key={co.id} className="rounded-lg border border-border bg-card p-6">
              <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-lg font-semibold text-primary"><Building2 className="h-5 w-5 shrink-0" /><span translate="no" className="truncate">{co.name}</span></p>
                  <p className="text-sm text-muted-foreground">{country?.flag} {country?.name} · {legalForms.find((f) => f.code === co.legal_form)?.label ?? "Forme à préciser"} · {co.tax_id ? <>{country?.taxId} <span translate="no">{co.tax_id}</span></> : `${country?.taxId ?? "Identifiant"} non encore attribué`}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!co.tax_id ? <button onClick={() => open.mutate({ company: co, kind: "REGISTRATION" })} className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground">Démarrer l’immatriculation</button> : null}
                  <select aria-label={`Déclarer une modification pour ${co.name}`} value="" onChange={(e) => e.target.value && open.mutate({ company: co, kind: e.target.value as ChangeKind })} className="rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="">Déclarer une modification…</option>
                    {changeKinds.map((k) => <option key={k.code} value={k.code}>{k.label}</option>)}
                  </select>
                </div>
              </div>
              {cs.length ? <ul className="mt-4 space-y-1 text-sm">{cs.map((c) => <li key={c.id}><Link to="/dossiers/$id" params={{ id: c.id }} className="underline">{kindLabel(c.kind)}</Link> — {statusLabel(c.status)}</li>)}</ul> : null}
              <div className="mt-4 border-t border-border pt-4">
                <p className="text-sm font-semibold text-primary">Passeport fiscal</p>
                {pass.map((p) => { const url = `${typeof window !== "undefined" ? window.location.origin : ""}/passeport/${p.token}`; return (
                  <div key={p.id} className="mt-2 grid gap-2 text-sm sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
                    <span className="truncate text-muted-foreground" translate="no">{url}</span>
                    <button onClick={() => navigator.clipboard.writeText(url)} className="rounded-md border border-border px-3 py-1">Copier</button>
                    <button onClick={() => revoke.mutate(p.id)} className="rounded-md border border-border px-3 py-1 text-destructive">Révoquer</button>
                  </div>
                ); })}
                <button onClick={() => share.mutate(co.id)} disabled={share.isPending} className="mt-2 inline-flex items-center gap-2 text-sm text-primary underline"><Link2 className="h-4 w-4" />Créer un lien de partage (30 jours)</button>
                <p className="mt-1 text-xs text-muted-foreground">Le lien montre un résumé et la liste des pièces validées, jamais les fichiers.</p>
              </div>
            </li>
          );
        })}
      </ul>
      {companiesQ.data?.length === 0 ? <p className="mt-6 text-muted-foreground">Ajoutez votre première entreprise ci-dessus.</p> : null}
    </section>
  );
}
