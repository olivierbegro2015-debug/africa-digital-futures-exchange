import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { countries, findCountry } from "@/lib/countries";

// Admin-only: link tax-office agents (by e-mail) to the one country they serve.
export function TaxAgentsAdmin() {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("ci");
  const [err, setErr] = useState("");
  const list = useQuery({ queryKey: ["staff", "tax-agents"], queryFn: async () => {
    const { data, error } = await supabase.from("tax_agents").select("email,country_code,created_at").order("created_at");
    if (error) throw error; return data;
  } });
  const refresh = () => qc.invalidateQueries({ queryKey: ["staff", "tax-agents"] });
  const add = useMutation({
    mutationFn: async () => { const { error } = await supabase.rpc("admin_add_tax_agent", { _email: email, _country: code }); if (error) throw error; },
    onSuccess: () => { setEmail(""); setErr(""); refresh(); }, onError: () => setErr("Ajout impossible."),
  });
  const remove = useMutation({
    mutationFn: async (e: string) => { const { error } = await supabase.rpc("admin_remove_tax_agent", { _email: e }); if (error) throw error; },
    onSuccess: refresh,
  });
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold text-primary">Agents des administrations fiscales</h2>
      <p className="mt-1 text-sm text-muted-foreground">Chaque agent voit uniquement les dossiers déposés de son pays, dans l’espace « Administration ». L’accès s’active quand il se connecte avec cette adresse.</p>
      <form className="mt-4 grid gap-3 rounded-lg border border-border bg-card p-6 sm:grid-cols-[minmax(0,1fr)_auto_auto]" onSubmit={(e) => { e.preventDefault(); if (email) add.mutate(); }}>
        <input type="email" required aria-label="E-mail de l’agent" placeholder="agent@impots.gouv.ci" value={email} onChange={(e) => setEmail(e.target.value)} className="min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm" />
        <select aria-label="Pays de l’agent" value={code} onChange={(e) => setCode(e.target.value)} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
          {countries.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name} — {c.authority}</option>)}
        </select>
        <button disabled={add.isPending} className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-50">Ajouter l’agent</button>
      </form>
      {err ? <p className="mt-2 text-sm text-destructive">{err}</p> : null}
      <ul className="mt-4 divide-y divide-border rounded-lg border border-border bg-card text-sm">
        {(list.data ?? []).map((a) => (
          <li key={a.email} className="flex flex-wrap items-center justify-between gap-2 p-3">
            <span className="min-w-0 break-all">{a.email} · {findCountry(a.country_code)?.flag} {findCountry(a.country_code)?.authority}</span>
            <button onClick={() => remove.mutate(a.email)} className="text-destructive underline">Retirer</button>
          </li>
        ))}
        {list.data?.length === 0 ? <li className="p-3 text-muted-foreground">Aucun agent pour l’instant.</li> : null}
      </ul>
    </section>
  );
}
