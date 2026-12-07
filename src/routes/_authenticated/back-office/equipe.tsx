import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { TaxAgentsAdmin } from "@/components/tax-agents-admin";

export const Route = createFileRoute("/_authenticated/back-office/equipe")({
  head: () => ({ meta: [{ title: "Gestion de l’équipe — Back-office E-DFE" }, { name: "description", content: "Gestion privée des membres par les administrateurs." }, { property: "og:title", content: "Gestion de l’équipe — Back-office E-DFE" }, { property: "og:description", content: "Membres et rôles de l’équipe habilitée." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: async () => {
    const { data: u } = await supabase.auth.getUser();
    const { data } = await supabase.rpc("has_role", { _user_id: u.user?.id ?? "", _role: "admin" });
    if (!data) throw redirect({ to: "/back-office" });
  },
  component: Equipe,
});

const roleLabel: Record<string, string> = { admin: "Administrateur", staff: "Conseiller" };
type Role = "admin" | "staff";

function Equipe() {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("staff");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const me = useQuery({ queryKey: ["me"], queryFn: async () => (await supabase.auth.getUser()).data.user?.id ?? null });
  const team = useQuery({ queryKey: ["staff", "team"], queryFn: async () => {
    const { data, error } = await supabase.rpc("admin_list_team");
    if (error) throw error; return data;
  } });
  const done = (text: string) => { setMsg({ ok: true, text }); qc.invalidateQueries({ queryKey: ["staff", "team"] }); };
  const fail = (text: string) => () => setMsg({ ok: false, text });

  const invite = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("admin_invite_member", { _email: email, _role: role });
      if (error) throw error; return data;
    },
    onSuccess: (r) => { setEmail(""); done(r === "granted" ? "Accès accordé au compte existant." : "Invitation enregistrée : l’accès sera actif dès que la personne créera son compte avec cette adresse."); },
    onError: fail("Adresse e-mail invalide ou action non autorisée."),
  });
  const setMemberRole = useMutation({
    mutationFn: async (v: { id: string; role: Role }) => { const { error } = await supabase.rpc("admin_set_member_role", { _user_id: v.id, _role: v.role }); if (error) throw error; },
    onSuccess: () => done("Rôle mis à jour."), onError: fail("Impossible de modifier ce rôle."),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.rpc("admin_remove_member", { _user_id: id }); if (error) throw error; },
    onSuccess: () => done("Membre retiré."), onError: fail("Impossible de retirer ce membre (au moins un administrateur doit rester)."),
  });
  const cancel = useMutation({
    mutationFn: async (e: string) => { const { error } = await supabase.rpc("admin_cancel_invite", { _email: e }); if (error) throw error; },
    onSuccess: () => done("Invitation annulée."), onError: fail("Impossible d’annuler l’invitation."),
  });

  const rows = team.data ?? [];
  return (
    <>
      <h1 className="mt-2 text-3xl font-bold text-primary">Équipe</h1>
      <p className="mt-1 text-sm text-muted-foreground">Administrateur : gère l’équipe et les dossiers. Conseiller : consulte les dossiers, vérifie les pièces et fait avancer les statuts.</p>

      <form className="mt-6 grid gap-3 rounded-lg border border-border bg-card p-6 sm:grid-cols-[minmax(0,1fr)_auto_auto]" onSubmit={(e) => { e.preventDefault(); if (email) invite.mutate(); }}>
        <input type="email" required aria-label="E-mail du membre" placeholder="prenom.nom@cabinet.com" value={email} onChange={(e) => setEmail(e.target.value)} className="min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm" />
        <select aria-label="Rôle" value={role} onChange={(e) => setRole(e.target.value as Role)} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
          <option value="staff">Conseiller</option><option value="admin">Administrateur</option>
        </select>
        <button disabled={invite.isPending} className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-50">Inviter</button>
      </form>
      {msg ? <p role="status" className={`mt-4 rounded-md p-3 text-sm ${msg.ok ? "bg-accent/15" : "bg-destructive/10 text-destructive"}`}>{msg.text}</p> : null}

      <div className="mt-6 overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground"><tr><th className="p-3">E-mail</th><th className="p-3">Rôle</th><th className="p-3">État</th><th className="p-3 text-right">Actions</th></tr></thead>
          <tbody>
            {rows.map((r) => {
              const self = r.user_id === me.data;
              return (
                <tr key={`${r.kind}-${r.email}`} className="border-t border-border">
                  <td className="p-3">{r.email}{self ? " (vous)" : ""}</td>
                  <td className="p-3">
                    {r.kind === "member" && !self && r.user_id ? (
                      <select aria-label={`Rôle de ${r.email}`} value={r.role} onChange={(e) => setMemberRole.mutate({ id: r.user_id!, role: e.target.value as Role })} className="rounded-md border border-border bg-background px-2 py-1">
                        <option value="staff">Conseiller</option><option value="admin">Administrateur</option>
                      </select>
                    ) : roleLabel[r.role] ?? r.role}
                  </td>
                  <td className="p-3">{r.kind === "member" ? "Actif" : "Invitation en attente"}</td>
                  <td className="p-3 text-right">
                    {r.kind === "invite" ? <button onClick={() => cancel.mutate(r.email)} className="text-destructive underline">Annuler</button>
                      : !self && r.user_id ? <button onClick={() => { if (confirm(`Retirer l’accès de ${r.email} ?`)) remove.mutate(r.user_id!); }} className="text-destructive underline">Retirer</button> : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {team.isPending ? <p className="p-4 text-muted-foreground">Chargement…</p> : null}
      </div>
      <TaxAgentsAdmin />
    </>
  );
}
