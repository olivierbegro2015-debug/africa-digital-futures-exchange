import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { getPassport } from "@/lib/passport.functions";
import { findCountry } from "@/lib/countries";
import { legalForms } from "@/lib/requirements";
import { kindLabel } from "@/lib/lifecycle";
import { statusLabel } from "@/lib/cases";
import { withUiTranslation } from "@/lib/dom-translate";

const passportQuery = (token: string) => queryOptions({ queryKey: ["passport", token], queryFn: () => getPassport({ data: { token } }) });

export const Route = createFileRoute("/passeport/$token")({
  head: () => ({ meta: [{ title: "Passeport fiscal — E-DFE" }, { name: "description", content: "Résumé fiscal partagé par une entreprise." }, { property: "og:title", content: "Passeport fiscal — E-DFE" }, { property: "og:description", content: "Résumé fiscal partagé." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  loader: ({ context, params }) => /^[a-f0-9]{36}$/.test(params.token) ? context.queryClient.ensureQueryData(passportQuery(params.token)) : null,
  errorComponent: () => <p className="mx-auto max-w-3xl px-6 py-16">Ce passeport n’a pas pu être chargé.</p>,
  notFoundComponent: () => <p className="mx-auto max-w-3xl px-6 py-16">Passeport introuvable.</p>,
  component: withUiTranslation(Passport),
});

function Passport() {
  const { token } = Route.useParams();
  const valid = /^[a-f0-9]{36}$/.test(token);
  return valid ? <PassportBody token={token} /> : <Invalid />;
}
function Invalid() { return <section className="mx-auto max-w-3xl px-6 py-16"><h1 className="text-3xl font-bold text-primary">Lien invalide ou expiré</h1><p className="mt-2 text-muted-foreground">Demandez un nouveau lien à l’entreprise.</p></section>; }

function PassportBody({ token }: { token: string }) {
  const { data } = useSuspenseQuery(passportQuery(token));
  if (!data.ok) return <Invalid />;
  const country = findCountry(data.company.country);
  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-accent"><ShieldCheck className="h-4 w-4" />Passeport fiscal E-DFE</p>
      <h1 className="mt-3 text-4xl font-bold text-primary" translate="no">{data.company.name}</h1>
      <dl className="mt-6 grid gap-4 rounded-lg border border-border bg-card p-6 sm:grid-cols-3">
        <div><dt className="text-xs text-muted-foreground">Pays</dt><dd className="font-medium">{country?.flag} {country?.name}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Forme</dt><dd className="font-medium">{legalForms.find((f) => f.code === data.company.legalForm)?.label ?? "Non précisée"}</dd></div>
        <div><dt className="text-xs text-muted-foreground">{country?.taxId ?? "Identifiant fiscal"} déclaré</dt><dd className="font-medium" translate="no">{data.company.taxId ?? "Non renseigné"}</dd></div>
      </dl>
      <h2 className="mt-8 font-semibold text-primary">Pièces validées par LEGALIS AFRICA</h2>
      <ul className="mt-2 space-y-1 text-sm">{data.documents.length ? data.documents.map((d, i) => <li key={i}><span translate="no">{d.name}</span>{d.at ? ` — ${new Date(d.at).toLocaleDateString("fr-FR")}` : ""}</li>) : <li className="text-muted-foreground">Aucune pièce validée.</li>}</ul>
      <h2 className="mt-8 font-semibold text-primary">Démarches</h2>
      <ul className="mt-2 space-y-1 text-sm">{data.cases.map((c, i) => <li key={i}>{kindLabel(c.kind)} — {statusLabel(c.status)} ({new Date(c.at).toLocaleDateString("fr-FR")})</li>)}</ul>
      <p className="mt-8 text-xs text-muted-foreground">Résumé partagé par l’entreprise, valable jusqu’au {new Date(data.expiresAt).toLocaleDateString("fr-FR")}. Ce n’est pas un document officiel : seule l’administration fiscale délivre les attestations officielles. Le numéro fiscal est déclaré par l’entreprise.</p>
    </section>
  );
}
