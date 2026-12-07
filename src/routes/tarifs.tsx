import { createFileRoute, Link } from "@tanstack/react-router";
import { PageIntro } from "@/components/site-chrome";

export const Route = createFileRoute("/tarifs")({
  head: () => ({
    meta: [
      { title: "Tarifs et offres — E-DFE" },
      { name: "description", content: "Diagnostic gratuit, prestation de préparation et de suivi, offres partenaires et entreprises. Frais officiels toujours séparés." },
      { property: "og:title", content: "Tarifs et offres — E-DFE" },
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

const services = [
  { name: "Diagnostic", price: "Gratuit" },
  { name: "Profil fiscal numérique", price: "Gratuit" },
  { name: "Passeport fiscal basique", price: "Gratuit" },
  { name: "Immatriculation simple", price: "10 000 FCFA" },
  { name: "Immatriculation complexe", price: "25 000 FCFA" },
  { name: "Modification simple", price: "10 000 FCFA" },
  { name: "Modification complexe", price: "25 000 FCFA" },
  { name: "Attestation", price: "Dès 5 000 FCFA" },
  { name: "Cessation", price: "Dès 25 000 FCFA" },
  { name: "Pack informel", price: "Dès 5 000 FCFA" },
  { name: "Consultation", price: "Dès 15 000 FCFA" },
];

const plans = [
  { name: "FREE", price: "0 FCFA", unit: "/ mois" },
  { name: "ESSENTIAL", price: "2 500 FCFA", unit: "/ mois" },
  { name: "BUSINESS", price: "10 000 FCFA", unit: "/ mois" },
  { name: "PARTNER", price: "Dès 50 000 FCFA", unit: "/ mois" },
  { name: "ENTERPRISE / GOVERNMENT", price: "Sur devis", unit: "" },
];

function Tarifs() {
  return (
    <>
      <PageIntro eyebrow="Tarifs" title="Nos prestations, jamais mélangées aux frais officiels.">
        Taxes applicables et frais administratifs sont affichés à part, selon les informations officielles vérifiées.
      </PageIntro>
      <section className="mx-auto grid max-w-7xl gap-4 px-6 pt-12 sm:grid-cols-2 lg:grid-cols-4">
        {offers.map((o) => (
          <div key={o.name} className="flex flex-col rounded-md border border-border bg-card p-6">
            <h2 className="text-xl font-semibold">{o.name}</h2>
            <p className="mt-2 font-display text-2xl text-primary">{o.price}</p>
            <p className="mt-3 text-sm text-muted-foreground">{o.text}</p>
          </div>
        ))}
      </section>
      <section className="mx-auto max-w-7xl px-6 pt-14">
        <h2 className="text-2xl font-semibold">Prestations à l’acte</h2>
        <p className="mt-1 text-sm text-muted-foreground">Honoraires indicatifs LEGALIS AFRICA, hors frais administratifs officiels.</p>
        <div className="mt-5 divide-y divide-border rounded-md border border-border bg-card">
          {services.map((s) => (
            <div key={s.name} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 px-5 py-3">
              <span className="min-w-0">{s.name}</span>
              <span className="shrink-0 font-semibold text-primary">{s.price}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 pt-14">
        <h2 className="text-2xl font-semibold">Abonnements</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {plans.map((p) => (
            <div key={p.name} className="rounded-md border border-border bg-card p-5">
              <h3 className="text-sm font-semibold tracking-wide">{p.name}</h3>
              <p className="mt-2 font-display text-xl text-primary">{p.price}</p>
              {p.unit ? <p className="text-sm text-muted-foreground">{p.unit.replace("/ ", "par ")}</p> : null}
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Si l’accompagnement fiscal a déjà été réglé via SANKOFA ONE, il n’est pas facturé une seconde fois.</p>
      </section>
      <section className="mx-auto max-w-7xl px-6 pt-10">
        <p className="text-sm text-muted-foreground">Les offres post-immatriculation SANKOFA ONE restent optionnelles : aucun abonnement imposé, et la remise d’un original dû n’en dépend jamais.</p>
        <Link to="/diagnostic" className="mt-6 inline-block rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground">Commencer par le diagnostic</Link>
      </section>
    </>
  );
}
