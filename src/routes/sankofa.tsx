import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { PageIntro } from "@/components/site-chrome";
import { getSankofaStatus } from "@/lib/sankofa.functions";

const status = queryOptions({ queryKey: ["sankofa", "status"], queryFn: () => getSankofaStatus(), staleTime: 300_000 });

export const Route = createFileRoute("/sankofa")({
  loader: ({ context }) => context.queryClient.ensureQueryData(status),
  head: () => ({
    meta: [
      { title: "Synchronisation SANKOFA ONE — E-DFE" },
      { name: "description", content: "Comment E-DFE réutilise les données de SANKOFA ONE, sans ressaisie et avec votre accord." },
      { property: "og:title", content: "Synchronisation SANKOFA ONE — E-DFE" },
      { property: "og:description", content: "Les données de création de SANKOFA ONE alimentent votre dossier fiscal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => <p className="mx-auto max-w-7xl px-6 py-20">Cette page n’a pas pu se charger.</p>,
  notFoundComponent: () => <p className="mx-auto max-w-7xl px-6 py-20">Page introuvable.</p>,
  component: Sankofa,
});

const flows = [
  ["Catalogue des 54 pays", "Guichets officiels, étapes et documents remis à la création, affichés sur chaque page pays.", "Actif"],
  ["Entreprises autorisées", "Les entreprises dont le dirigeant a autorisé E-DFE : identité légale et état des démarches.", "Avec les comptes clients"],
  ["Envoi de dossiers", "Transmission d’un dossier à préparer, avec la preuve du consentement de la personne.", "Avec les comptes clients"],
  ["Alertes en temps réel", "Notification quand une démarche avance sur SANKOFA ONE.", "Avec les comptes clients"],
];

function Sankofa() {
  const { data } = useSuspenseQuery(status);
  return (
    <>
      <PageIntro eyebrow="Écosystème" title="SANKOFA ONE crée l’entreprise. E-DFE gère son existence fiscale.">
        Les informations passent d’un service à l’autre selon votre autorisation, sans ressaisie.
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
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">{s}</p>
              <h2 className="mt-2 text-2xl font-semibold text-primary">{t}</h2>
              <p className="mt-2 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <Link to="/pays" className="mt-10 inline-block rounded-md bg-primary px-6 py-3.5 font-semibold text-primary-foreground">Voir les pays synchronisés</Link>
      </section>
    </>
  );
}
