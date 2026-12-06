import { createFileRoute, Link } from "@tanstack/react-router";
import { PageIntro } from "@/components/site-chrome";
import { countries } from "@/lib/countries";

export const Route = createFileRoute("/pays/")({
  head: () => ({
    meta: [
      { title: "Pays couverts — E-DFE AFRICA" },
      { name: "description", content: "Côte d’Ivoire en pilote, puis Sénégal, Bénin et Togo après validation locale." },
      { property: "og:title", content: "Pays couverts — E-DFE AFRICA" },
      { property: "og:description", content: "Un pack réglementaire par pays, validé localement avant ouverture." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Pays,
});

function Pays() {
  return (
    <>
      <PageIntro eyebrow="Packs pays" title="Un pays n’ouvre qu’après validation de ses propres règles.">
        L’OHADA n’harmonise pas l’immatriculation fiscale : chaque juridiction a son pack indépendant.
      </PageIntro>
      <section className="mx-auto grid max-w-6xl gap-4 px-5 sm:grid-cols-2 lg:grid-cols-4">
        {countries.map((c) => (
          <Link key={c.code} to="/pays/$code" params={{ code: c.code }} className="rounded-xl border border-border bg-card p-6 hover:border-primary">
            <span className={c.status === "pilot" ? "rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground" : "rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground"}>{c.phase}</span>
            <h2 className="mt-4 text-2xl font-semibold">{c.name}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{c.condition}</p>
          </Link>
        ))}
      </section>
      <p className="mx-auto mt-6 max-w-6xl px-5 text-sm text-muted-foreground">Ensuite : autres États UEMOA, autres pays OHADA, puis le reste de l’Afrique.</p>
    </>
  );
}
