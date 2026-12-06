import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { countries } from "@/lib/countries";
import { services } from "@/lib/services";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "E-DFE — Immatriculation fiscale dans 54 pays africains" },
      { name: "description", content: "Diagnostic, préparation, dépôt assisté et suivi de votre immatriculation fiscale (DFE, IFU, NINEA, NIF, TIN…) avec LEGALIS AFRICA." },
      { property: "og:title", content: "E-DFE — Immatriculation fiscale dans 54 pays africains" },
      { property: "og:description", content: "Votre existence fiscale, préparée sans ressaisie et suivie jusqu’à l’original." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const featured = ["ci", "sn", "bj", "cm", "ng", "ke", "ma", "za"];

function Index() {
  return (
    <>
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:py-28 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">Fiscalité des entreprises · Afrique</p>
            <h1 className="mt-6 text-5xl font-semibold leading-[1.05] md:text-7xl">L’existence fiscale de votre entreprise, maîtrisée.</h1>
            <p className="mt-8 max-w-xl text-lg opacity-80">
              De la déclaration fiscale d’existence ivoirienne au KRA PIN kenyan, nous préparons, contrôlons, déposons par les canaux autorisés
              et suivons votre immatriculation jusqu’à la remise de l’original.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/diagnostic" className="inline-flex items-center gap-2 rounded-sm bg-accent px-6 py-3.5 font-semibold text-accent-foreground hover:bg-accent/90">Diagnostic gratuit <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/services" className="inline-flex items-center gap-2 rounded-sm border border-ink-foreground/40 px-6 py-3.5 font-semibold hover:bg-ink-foreground/10">Nos expertises</Link>
            </div>
          </div>
          <div className="self-end border-l border-ink-foreground/20 pl-8">
            {[["54", "pays africains couverts"], ["12", "étapes tracées par dossier"], ["0", "ressaisie avec SANKOFA ONE"], ["100 %", "dossiers précontrôlés par un expert"]].map(([n, l]) => (
              <div key={l} className="border-b border-ink-foreground/15 py-5 last:border-0">
                <p className="font-display text-4xl font-semibold">{n}</p>
                <p className="text-sm opacity-70">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Nos expertises</p>
            <h2 className="mt-3 text-4xl font-semibold text-primary">Un service complet, de l’identification à l’archivage.</h2>
          </div>
          <Link to="/services" className="inline-flex items-center gap-2 font-semibold text-primary">Toutes les expertises <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-12 grid border-t border-l border-border sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((s) => (
            <Link key={s.id} to="/services" hash={s.id} className="group border-r border-b border-border p-8 hover:bg-secondary">
              <s.icon className="h-7 w-7 text-accent" />
              <h3 className="mt-5 text-2xl font-semibold text-primary">{s.title}</h3>
              <p className="mt-3 text-muted-foreground">{s.summary}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">En savoir plus <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-secondary">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Couverture panafricaine</p>
          <h2 className="mt-3 max-w-3xl text-4xl font-semibold text-primary">Un service par pays, sous le nom de sa démarche locale.</h2>
          <div className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((code) => {
              const c = countries.find((x) => x.code === code);
              if (!c) return null;
              return (
                <Link key={c.code} to="/pays/$code" params={{ code: c.code }} className="bg-background p-6 hover:bg-card">
                  <p className="text-sm text-muted-foreground">{c.flag} {c.name}</p>
                  <p className="mt-2 font-display text-xl font-semibold text-primary">{c.brand}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{c.procedure}</p>
                </Link>
              );
            })}
          </div>
          <Link to="/pays" className="mt-8 inline-flex items-center gap-2 font-semibold text-primary">Voir les 54 pays <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Synchronisation</p>
          <h2 className="mt-3 text-4xl font-semibold text-primary">Connecté à SANKOFA ONE.</h2>
          <p className="mt-5 text-lg text-muted-foreground">Les guichets, étapes officielles et documents de création publiés par SANKOFA ONE alimentent directement chaque pays. Votre entreprise créée sur SANKOFA ONE n’a rien à ressaisir.</p>
          <Link to="/sankofa" className="mt-8 inline-flex items-center gap-2 font-semibold text-primary">Comment fonctionne la synchronisation <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="border-l-4 border-accent bg-card p-8 ring-1 ring-border">
          <h3 className="text-2xl font-semibold text-primary">Nos engagements d’indépendance</h3>
          <ul className="mt-5 space-y-3 text-muted-foreground">
            <li>La décision, le numéro fiscal et l’acte appartiennent à l’administration.</li>
            <li>Aucun statut « approuvé » sans preuve institutionnelle.</li>
            <li>Nos honoraires toujours séparés des frais officiels.</li>
            <li>La remise d’un original dû n’est jamais liée à un abonnement.</li>
          </ul>
        </div>
      </section>
    </>
  );
}
