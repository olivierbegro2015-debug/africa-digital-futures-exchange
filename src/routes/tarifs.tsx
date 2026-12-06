import { createFileRoute, Link } from "@tanstack/react-router";
import { PageIntro } from "@/components/site-chrome";

export const Route = createFileRoute("/tarifs")({
  head: () => ({
    meta: [
      { title: "Tarifs et offres — E-DFE AFRICA" },
      { name: "description", content: "Diagnostic gratuit, prestation de préparation et de suivi, offres partenaires et entreprises. Frais officiels toujours séparés." },
      { property: "og:title", content: "Tarifs et offres — E-DFE AFRICA" },
      { property: "og:description", content: "Nos prestations, toujours séparées des frais administratifs officiels." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Tarifs,
});

const offers = [
  { name: "Diagnostic", price: "Gratuit", text: "Orientation vers la bonne démarche, y compris vers le canal officiel quand c’est le plus simple." },
  { name: "Préparation & suivi", price: "Prix par dossier", text: "Collecte, contrôle des pièces, formulaires, précontrôle humain, dépôt assisté, suivi et remise de l’original." },
  { name: "Dossier complexe", price: "Sur devis", text: "Entreprise étrangère, régularisation, historique ambigu : périmètre et exclusions écrits." },
  { name: "Partenaires & API", price: "Sur contrat", text: "Guichet partenaire, portefeuille de dossiers, intégration ou marque blanche." },
];

function Tarifs() {
  return (
    <>
      <PageIntro eyebrow="Tarifs" title="Nos prestations, jamais mélangées aux frais officiels.">
        Taxes applicables et frais administratifs sont affichés à part, selon les informations officielles vérifiées.
      </PageIntro>
      <section className="mx-auto grid max-w-6xl gap-4 px-5 sm:grid-cols-2 lg:grid-cols-4">
        {offers.map((o) => (
          <div key={o.name} className="flex flex-col rounded-xl border border-border bg-card p-6">
            <h2 className="text-xl font-semibold">{o.name}</h2>
            <p className="mt-2 font-display text-2xl text-primary">{o.price}</p>
            <p className="mt-3 text-sm text-muted-foreground">{o.text}</p>
          </div>
        ))}
      </section>
      <section className="mx-auto max-w-6xl px-5 pt-10">
        <p className="text-sm text-muted-foreground">Les offres post-immatriculation SANKOFA ONE et FISCALIS 360 restent optionnelles : aucun abonnement imposé, et la remise d’un original dû n’en dépend jamais.</p>
        <Link to="/diagnostic" className="mt-6 inline-block rounded-md bg-primary px-5 py-3 font-medium text-primary-foreground">Commencer par le diagnostic</Link>
      </section>
    </>
  );
}
