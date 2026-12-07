import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { rccmLabel } from "@/lib/cases";
import { openPrivateFile } from "@/lib/private-files";

type C = { id: string; kind: string; rccm_status: string; rccm_number: string | null; rccm_document_id: string | null; rccm_note: string | null; rccm_verified_at: string | null };
type D = { id: string; name: string; storage_path: string };

// Prerequisite business registration (RCCM): client declares number + proof, staff verify. Filing is blocked in DB until verified.
export function RccmStep({ c, docs, mode }: { c: C; docs: D[]; mode: "client" | "staff" }) {
  const qc = useQueryClient();
  const [num, setNum] = useState(c.rccm_number ?? "");
  const [doc, setDoc] = useState(c.rccm_document_id ?? "");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const ok = () => { setErr(""); qc.invalidateQueries({ queryKey: ["case", c.id] }); qc.invalidateQueries({ queryKey: ["staff"] }); };
  const send = useMutation({
    mutationFn: async () => { const { error } = await supabase.rpc("client_set_rccm", { _case_id: c.id, _number: num, _doc_id: doc }); if (error) throw error; },
    onSuccess: ok, onError: () => setErr(!num.trim() || !doc ? "Indiquez le numéro RCCM et choisissez la pièce justificative." : "L’envoi a échoué. Réessayez dans un instant."),
  });
  const decide = useMutation({
    mutationFn: async (approve: boolean) => { const { error } = await supabase.rpc("staff_verify_rccm", { _case_id: c.id, _approve: approve, _note: note }); if (error) throw error; },
    onSuccess: () => { setNote(""); ok(); }, onError: (_e, approve) => setErr(!approve && !note.trim() ? "Pour refuser, indiquez un motif." : "La décision n’a pas pu être enregistrée. Réessayez."),
  });
  if (c.kind !== "REGISTRATION") return null;
  const proof = docs.find((d) => d.id === c.rccm_document_id);
  const view = async (path: string) => { try { await openPrivateFile(path); } catch { setErr("Impossible d’ouvrir le document."); } };
  const tone = c.rccm_status === "VERIFIED" ? "bg-accent/15" : c.rccm_status === "REJECTED" ? "bg-destructive/10 text-destructive" : "bg-muted";
  return (
    <section className="mt-6 rounded-lg border border-border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-primary">Étape préalable : immatriculation au RCCM</p>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{rccmLabel(c.rccm_status)}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Le dépôt fiscal n’est possible qu’après vérification du RCCM par l’équipe.</p>
      {c.rccm_number ? <p className="mt-3 text-sm">N° RCCM : <b translate="no">{c.rccm_number}</b>{proof ? <> · preuve : <button onClick={() => view(proof.storage_path)} className="text-primary underline" translate="no">{proof.name}</button></> : null}</p> : null}
      {c.rccm_status === "VERIFIED" ? <p className="mt-2 text-sm text-primary">RCCM vérifié : les autres prérequis, dont le centre fiscal compétent, restent à contrôler avant le dépôt.</p> : null}
      {c.rccm_status === "PENDING" && mode === "client" ? <p className="mt-2 text-sm text-muted-foreground">Votre RCCM est en cours de vérification par l’équipe.</p> : null}
      {c.rccm_status === "REJECTED" && c.rccm_note ? <p role="alert" className="mt-2 text-sm text-destructive">Motif du refus : <span translate="no">{c.rccm_note}</span></p> : null}
      {mode === "client" && (c.rccm_status === "MISSING" || c.rccm_status === "REJECTED") ? (
        <form className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]" onSubmit={(e) => { e.preventDefault(); send.mutate(); }}>
          <input aria-label="Numéro RCCM" placeholder="CI-ABJ-2026-B-12345" value={num} onChange={(e) => setNum(e.target.value)} className="min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm" />
          <select aria-label="Pièce justificative RCCM" value={doc} onChange={(e) => setDoc(e.target.value)} className="min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm">
            <option value="">Choisir la pièce (extrait RCCM)…</option>
            {docs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <button disabled={send.isPending} className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-50">Envoyer pour vérification</button>
          {docs.length === 0 ? <p className="text-xs text-muted-foreground sm:col-span-3">Déposez d’abord l’extrait RCCM dans « Déposer un document ».</p> : null}
        </form>
      ) : null}
      {mode === "staff" && c.rccm_status === "PENDING" ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <input aria-label="Motif du refus RCCM" placeholder="Motif (si refus)" value={note} onChange={(e) => setNote(e.target.value)} className="min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm" />
          <button onClick={() => decide.mutate(true)} className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">Valider le RCCM</button>
          <button onClick={() => decide.mutate(false)} className="rounded-md border border-destructive px-4 py-2 text-sm font-semibold text-destructive">Refuser</button>
        </div>
      ) : null}
      {err ? <p className="mt-2 text-sm text-destructive">{err}</p> : null}
    </section>
  );
}
