import { createFileRoute, Link } from "@tanstack/react-router";
import { FileSearch, ShieldCheck, Workflow, Globe2, Bot, Archive } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "E-DFE AFRICA — Votre existence fiscale, sans ressaisie" },
      { name: "description", content: "Diagnostic, préparation, dépôt assisté et suivi de votre déclaration fiscale d’existence en Côte d’Ivoire." },
      { property: "og:title", content: "E-DFE AFRICA — Votre existence fiscale, sans ressaisie" },
      { property: "og:description", content: "Diagnostic, préparation, dépôt assisté et suivi de votre DFE, avec LEGALIS AFRICA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const intents = [
  "Obtenir ma première immatriculation fiscale",
  "Retrouver ma déclaration ou mon attestation",
  "Vérifier mon identifiant ou mon document",
  "Modifier les informations fiscales de mon entreprise",
  "Déclarer un arrêt, une cessation ou une reprise",
  "Régulariser une situation fiscale existante",
];

const pillars = [
  { icon: FileSearch, title: "Diagnostic d’abord", text: "Nous vérifions si une démarche est vraiment nécessaire avant tout dépôt — jamais de doublon." },
  { icon: Workflow, title: "Zéro ressaisie", text: "Les données venant de SANKOFA ONE sont réutilisées, avec votre accord." },
  { icon: ShieldCheck, title: "Contrôle humain", text: "Chaque dossier est précontrôlé par un juriste-fiscaliste avant transmission." },
  { icon: Bot, title: "Assistant DJELI", text: "Un guide en français, à l’écrit comme à la voix, qui explique et cite ses sources." },
  { icon: Archive, title: "Originaux restitués", text: "Les actes délivrés par l’administration vous sont remis intacts, horodatés et archivés." },
  { icon: Globe2, title: "Pensé pour l’Afrique", text: "Un pack réglementaire par pays, validé localement avant toute ouverture." },
];

function Index() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 22px)" }} />
        <div className="relative mx-auto max-w-6xl px-5 py-20 md:py-28">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Pilote Côte d’Ivoire · LEGALIS AFRICA</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight md:text-6xl">
            Votre existence fiscale, préparée sans ressaisie et suivie jusqu’à l’original.
          </h1>
          <p className="mt-6 max-w-2xl text-lg opacity-80">
            E‑DFE AFRICA prépare votre déclaration fiscale d’existence, contrôle vos pièces, accompagne le dépôt par les canaux autorisés
            et vous remet les documents réellement délivrés par l’administration.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/diagnostic" className="rounded-md bg-accent px-5 py-3 font-medium text-accent-foreground hover:bg-accent/90">Faire mon diagnostic gratuit</Link>
            <Link to="/parcours" className="rounded-md border border-ink-foreground/30 px-5 py-3 font-medium hover:bg-ink-foreground/10">Voir le parcours</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-semibold">Que souhaitez-vous faire ?</h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {intents.map((t, i) => (
            <Link key={t} to="/diagnostic" className="group rounded-lg border border-border bg-card p-5 transition hover:border-primary">
              <span className="font-display text-2xl text-accent">0{i + 1}</span>
              <p className="mt-2 font-medium group-hover:text-primary">{t}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-secondary">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon className="h-6 w-6 text-primary" />
              <h3 className="mt-3 text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="rounded-xl border-l-4 border-accent bg-card p-8">
          <h2 className="text-2xl font-semibold">Ce que nous ne faisons jamais</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            La décision officielle, le numéro fiscal et l’acte de délivrance appartiennent à l’administration. Nous ne créons pas de NCC,
            n’imitons aucun document de la DGI et n’affichons « approuvé » qu’avec une preuve institutionnelle. La remise d’un original
            qui vous est dû n’est jamais conditionnée à un abonnement.
          </p>
        </div>
      </section>
    </>
  );
}
