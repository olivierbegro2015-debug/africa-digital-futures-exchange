import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, FileDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { entityType, fieldLabels, fieldsOf, formsFor, type FieldKey } from "@/lib/official-forms";
import { fillOfficialForm } from "@/lib/form-fill";
import { Button } from "@/components/ui/button";

type Props = { caseId: string; countryCode: string; legalForm: string | null; companyName: string | null; authority?: string };

export function OfficialFormsPanel({ caseId, countryCode, legalForm, companyName, authority }: Props) {
  const pack = formsFor(countryCode);
  const qc = useQueryClient();
  const [values, setValues] = useState<Partial<Record<FieldKey, string>>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const q = useQuery({ queryKey: ["case", caseId, "form-data"], enabled: !!pack, queryFn: async () => {
    const { data, error } = await supabase.from("case_form_data").select("data").eq("case_id", caseId).maybeSingle();
    if (error) throw error; return (data?.data ?? {}) as Partial<Record<FieldKey, string>>;
  } });
  useEffect(() => {
    if (q.data) setValues({ raisonSociale: companyName ?? "", formeJuridique: legalForm ?? "", ...q.data });
  }, [q.data, companyName, legalForm]);
  const save = useMutation({
    mutationFn: async () => {
      const current = await supabase.from("case_form_data").select("data").eq("case_id", caseId).maybeSingle();
      if (current.error) throw current.error;
      const stored = (current.data?.data ?? {}) as Record<string, unknown>;
      const { taxOfficeContext: _stale, ...formValues } = values as Record<string, unknown>;
      const data = { ...formValues, ...(stored["taxOfficeContext"] !== undefined ? { taxOfficeContext: stored["taxOfficeContext"] } : {}) };
      const { error } = await supabase.from("case_form_data").upsert({ case_id: caseId, data: data as never, updated_at: new Date().toISOString() });
      if (error) throw error;
    },
    onSuccess: () => { setMsg("Informations enregistrées."); qc.invalidateQueries({ queryKey: ["case", caseId, "form-data"] }); qc.invalidateQueries({ queryKey: ["case", caseId, "tax-office"] }); },
    onError: () => setMsg("L’enregistrement a échoué. Réessayez."),
  });

  if (!pack) {
    return (
      <div className="mt-6 rounded-lg border border-border bg-card p-6">
        <p className="font-semibold text-primary">Formulaires officiels</p>
        <p className="mt-1 text-sm text-muted-foreground">Les formulaires officiels de ce pays sont en cours d’intégration. Notre équipe remplit pour vous les imprimés de {authority ?? "l’administration fiscale"}.</p>
      </div>
    );
  }
  const type = entityType(legalForm);
  const forms = pack.forms.filter((f) => !f.for || f.for === type);
  const fillable = forms.find((f) => f.fill);
  const keys = fillable ? fieldsOf(fillable) : [];

  async function download() {
    if (!fillable) return;
    setMsg(null);
    try {
      await save.mutateAsync();
      const blob = await fillOfficialForm(fillable, values);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `${fillable.id}-pre-rempli.pdf`; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch { setMsg("Le formulaire n’a pas pu être généré. Réessayez."); }
  }

  return (
    <div className="mt-6 rounded-lg border border-border bg-card p-6">
      <p className="font-semibold text-primary">{fillable ? "Formulaires officiels — remplissage automatique" : "Formulaires officiels"}</p>
      {fillable ? <p className="mt-1 text-sm text-muted-foreground">Renseignez ces informations une fois : elles sont reportées sur l’imprimé officiel de {authority ?? "l’administration"}. Vérifiez le document avant signature et dépôt.</p> : null}
      {fillable?.note ? <p className="mt-3 text-sm text-muted-foreground">{fillable.note}</p> : null}
      {fillable ? (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {keys.map((k) => (
              <label key={k} className="text-sm">{fieldLabels[k]}
                <input translate="no" value={values[k] ?? ""} maxLength={120} onChange={(e) => setValues((v) => ({ ...v, [k]: e.target.value }))} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2" />
              </label>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={() => save.mutate()} disabled={save.isPending} variant="outline">Enregistrer</Button>
            <Button onClick={download} disabled={save.isPending || q.isPending || q.isError} className="h-auto whitespace-normal bg-accent py-2.5 text-accent-foreground"><FileDown className="h-4 w-4 shrink-0" />Télécharger « {fillable.title} » pré-rempli</Button>
          </div>
          {msg ? <p className="mt-3 text-sm text-muted-foreground">{msg}</p> : null}
        </>
      ) : null}
      <p className="mt-6 text-sm font-semibold">{fillable ? "Autres imprimés officiels" : "Démarche et imprimés officiels"}</p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {forms.filter((f) => f !== fillable).map((f) => (
          <li key={f.id}><a href={f.source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-primary underline"><Download className="h-4 w-4 shrink-0" />{f.title}</a></li>
        ))}
      </ul>
      <a href={pack.portal} target="_blank" rel="noreferrer" className="mt-4 inline-block text-xs text-muted-foreground underline">Source : portail officiel</a>
    </div>
  );
}
