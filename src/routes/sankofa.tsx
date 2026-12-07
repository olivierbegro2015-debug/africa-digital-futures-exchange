import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { PageIntro } from "@/components/site-chrome";
import { getSankofaStatus } from "@/lib/sankofa.functions";
import { withUiTranslation } from "@/lib/dom-translate";

const status = queryOptions({ queryKey: ["sankofa", "status"], queryFn: () => getSankofaStatus(), staleTime: 300_000 });

export const Route = createFileRoute("/sankofa")({
  loader: ({ context }) => context.queryClient.ensureQueryData(status),
  head: () => ({
    meta: [
      { title: "Synchronisation SANKOFA ONE — E-DFE" },
      { name: "description", content: "État de connexion du catalogue SANKOFA ONE. Les échanges de données client restent soumis à autorisation et activation." },
      { property: "og:title", content: "Synchronisation SANKOFA ONE — E-DFE" },
      { property: "og:description", content: "Catalogue partenaire et échanges de données : état réel de la connexion, limites et autorisations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://dfe.legalisafrica1.com/sankofa" }],
  }),
  errorComponent: () => <p className="mx-auto max-w-7xl px-6 py-20">Cette page n’a pas pu se charger.</p>,
  notFoundComponent: () => <p className="mx-auto max-w-7xl px-6 py-20">Page introuvable.</p>,
  component: withUiTranslation(Sankofa),
});

const flows = [
  ["Catalogue des pays", "Guichets, étapes et documents publiés par SANKOFA ONE, uniquement lorsque la connexion fonctionne.", "catalogue"],
  ["Entreprises autorisées", "Réutilisation prévue de l’identité légale et des démarches, après autorisation du dirigeant.", "Non activé"],
  ["Envoi de dossiers", "Transmission prévue avec la preuve du consentement. Aucune transmission automatique annoncée.", "Non activé"],
  ["Alertes en temps réel", "Notifications partenaires prévues ; aucun suivi automatique client actif à ce stade.", "Non activé"],
];

function Sankofa() {
  const { data } = useSuspenseQuery(status);
  return (
    <>
      <PageIntro eyebrow="Écosystème" title="SANKOFA ONE crée l’entreprise. E-DFE gère son existence fiscale.">
        Le catalogue peut être connecté. Les échanges de dossiers et données client ne sont pas activés à ce stade.
      </PageIntro>
      <section className="mx-auto max-w-7xl px-6 pt-12">
        <div className={data.connected ? "border-l-4 border-accent bg-card p-6 ring-1 ring-border" : "border-l-4 border-muted-foreground bg-card p-6 ring-1 ring-border"}>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">État de la connexion</p>
          <p className="mt-2 text-2xl font-semibold text-primary">
            {data.connected ? `Connecté — ${data.countries} pays synchronisés` : data.reason === "no_key" ? "En attente de la clé d’accès SANKOFA ONE" : "SANKOFA ONE momentanément indisponible"}
          </p>
        </div>
        <div className="mt-10 grid border-t border-l border-border md:grid-cols-2">
          {flows.map(([t, d, s]) => (
            <div key={t} className="border-r border-b border-border p-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">{s === "catalogue" ? data.connected ? "Catalogue connecté" : "Connexion en attente" : s}</p>
              <h2 className="mt-2 text-2xl font-semibold text-primary">{t}</h2>
              <p className="mt-2 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <Link to="/pays" className="mt-10 inline-block rounded-md bg-primary px-6 py-3.5 font-semibold text-primary-foreground">Voir les pages pays</Link>
      </section>
    </>
  );
}
