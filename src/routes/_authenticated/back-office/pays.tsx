import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { countries } from "@/lib/countries";
import { validationLabel } from "@/lib/cases";

export const Route = createFileRoute("/_authenticated/back-office/pays")({
  head: () => ({ meta: [{ title: "Validation des pays — Back-office E-DFE" }, { name: "description", content: "Vérification privée des procédures locales avant dépôt." }, { property: "og:title", content: "Validation des pays — Back-office E-DFE" }, { property: "og:description", content: "Procédures à valider par les spécialistes locaux." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Pays,
});

function Pays() {
  const q = useQuery({ queryKey: ["staff", "validations"], queryFn: async () => {
    const { data, error } = await supabase.from("country_validations").select("country_code, status, specialist_name, updated_at");
    if (error) throw error; return data;
  } });
  const by = new Map((q.data ?? []).map((v) => [v.country_code, v]));
  const done = (q.data ?? []).filter((v) => v.status === "VALIDATED").length;
  return (
    <>
      <h1 className="mt-2 text-3xl font-bold text-primary">Vérification par pays</h1>
      <p className="mt-1 text-sm text-muted-foreground">{done} / {countries.length} pays validés. Tant qu’un pays n’est pas validé par un spécialiste local, ses dossiers ne peuvent pas être déposés auprès de l’administration.</p>
      <div className="mt-6 overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground"><tr><th className="p-3">Pays</th><th className="p-3">Procédure</th><th className="p-3">Spécialiste</th><th className="p-3">État</th></tr></thead>
          <tbody>
            {countries.map((c) => {
              const v = by.get(c.code);
              const st = v?.status ?? "DRAFT";
              return (
                <tr key={c.code} className="border-t border-border hover:bg-muted/50">
                  <td className="p-3"><Link to="/back-office/pays/$code" params={{ code: c.code }} className="font-medium text-primary underline">{c.flag} {c.name}</Link></td>
                  <td className="p-3 text-muted-foreground">{c.brand} — {c.procedure}</td>
                  <td className="p-3">{v?.specialist_name ?? "—"}</td>
                  <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${st === "VALIDATED" ? "bg-accent/20" : st === "SUBMITTED" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{validationLabel(st)}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
