import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/site-chrome";
import { withUiTranslation } from "@/lib/dom-translate";

export const Route = createFileRoute("/parcours")({
  head: () => ({
    meta: [
      { title: "Parcours et suivi du dossier — E-DFE" },
      { name: "description", content: "Les 12 étapes de votre dossier DFE et la signification de chaque statut de suivi." },
      { property: "og:title", content: "Parcours et suivi du dossier — E-DFE" },
      { property: "og:description", content: "Du diagnostic à la remise de l’original : chaque étape, chaque statut." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://dfe.legalisafrica1.com/parcours" }],
  }),
  component: withUiTranslation(Parcours),
});

const steps = [
  "Diagnostic de la situation fiscale",
  "Identification du contribuable et vérification du mandat",
  "Préremplissage et collecte ciblée",
  "Import, lecture automatique et contrôle des pièces",
  "Génération des formulaires préparatoires",
  "Précontrôle réglementaire et humain",
  "Votre approbation explicite et paiement éventuel",
  "Transmission par canal autorisé",
  "Référence de dépôt et instruction",
  "Compléments, décision et réception officielle",
  "Vérification, classement et restitution",
  "Activation optionnelle des services SANKOFA ONE",
];

const phases = [
  { name: "Préparation", owner: "Vous et LEGALIS AFRICA", items: [["Brouillon", "Dossier ouvert"], ["Informations requises", "Il nous manque des données"], ["Pièces attendues", "Documents à fournir"], ["Prêt pour contrôle", "Pièces déposées ; complétude à vérifier par l’équipe"]] },
  { name: "Contrôle", owner: "LEGALIS AFRICA", items: [["En contrôle", "Juriste-fiscaliste en revue"], ["En attente de votre accord", "Vous validez avant dépôt"], ["Prêt à déposer", "Accord reçu"]] },
  { name: "Administration", owner: "Administration compétente", items: [["Dépôt en cours", "Transmission lancée"], ["Déposé", "Dépôt effectué"], ["Accusé reçu", "Référence officielle obtenue"], ["En instruction", "Délais de l’administration"], ["Approuvé officiellement", "Uniquement sur décision vérifiée"]] },
  { name: "Restitution", owner: "LEGALIS AFRICA", items: [["Remis", "Original vérifié, archivé et remis"]] },
];

const exceptions = ["Revue humaine nécessaire", "Informations complémentaires demandées", "Refus officiel", "Décision inconnue", "Échec de transmission", "Déjà immatriculé", "En pause", "Annulé"];

function Parcours() {
  return (
    <>
      <PageIntro eyebrow="Parcours E-DFE" title="Douze étapes, un dossier traçable de bout en bout.">
        Diagnostic gratuit, prix à confirmer, compte, pièces et contrôle avant dépôt. Aucun paiement intégré à ce stade. Les délais internes sont distincts de ceux de l’administration.
      </PageIntro>
      <section className="mx-auto max-w-7xl px-6 pt-12">
        <ol className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s} className="bg-card p-5">
              <span className="font-display text-3xl text-accent">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-2 font-medium">{s}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="mx-auto max-w-7xl px-6 pt-20">
        <h2 className="text-3xl font-semibold">Les statuts de votre dossier</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {phases.map((p) => (
            <div key={p.name} className="rounded-md border border-border bg-card p-5">
              <h3 className="text-xl font-semibold text-primary">{p.name}</h3>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{p.owner}</p>
              <ul className="mt-4 space-y-3">
                {p.items.map(([n, d]) => (
                  <li key={n} className="border-l-2 border-accent pl-3">
                    <p className="font-medium">{n}</p>
                    <p className="text-sm text-muted-foreground">{d}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-md bg-secondary p-6">
          <h3 className="text-lg font-semibold">Situations particulières</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {exceptions.map((e) => <span key={e} className="rounded-full border border-border bg-background px-3 py-1 text-sm">{e}</span>)}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Une interruption ne fait jamais perdre votre dossier ni ne déclenche un double dépôt ; l’historique et les pièces remplacées sont conservés.</p>
        </div>
      </section>
    </>
  );
}
