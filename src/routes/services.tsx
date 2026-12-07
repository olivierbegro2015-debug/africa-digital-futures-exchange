import { createFileRoute, Link } from "@tanstack/react-router";
import { PageIntro } from "@/components/site-chrome";
import { services } from "@/lib/services";
import { withUiTranslation } from "@/lib/dom-translate";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Nos expertises — E-DFE" },
      { name: "description", content: "Diagnostic, mandats, formulaires, contrôle des pièces, précontrôle, dépôt, remise des originaux et vie fiscale de l’entreprise." },
      { property: "og:title", content: "Nos expertises — E-DFE" },
      { property: "og:description", content: "Douze expertises pour l’immatriculation fiscale des entreprises en Afrique." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://dfe.legalisafrica1.com/services" }],
  }),
  component: withUiTranslation(Services),
});

function Services() {
  return (
    <>
      <PageIntro eyebrow="Expertises" title="Tout le cycle de l’immatriculation fiscale, sous un même toit.">
        Assistance privée et contrôle humain. Les dépôts exigent un pays validé ; les connexions partenaires et services proposés ne sont pas tous activés.
      </PageIntro>
      <div className="mx-auto max-w-7xl px-6 pt-8">
        {services.map((s, i) => (
          <section key={s.id} id={s.id} className="grid scroll-mt-28 gap-6 border-b border-border py-12 md:grid-cols-[80px_1fr_1fr]">
            <span className="font-display text-3xl text-accent">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="text-3xl font-semibold text-primary">{s.title}</h2>
              <p className="mt-3 text-lg text-muted-foreground">{s.summary}</p>
            </div>
            <ul className="space-y-2 border-l border-border pl-6">
              {s.details.map((d) => <li key={d}>{d}</li>)}
            </ul>
          </section>
        ))}
        <Link to="/diagnostic" className="mt-12 inline-block rounded-md bg-primary px-6 py-3.5 font-semibold text-primary-foreground">Commencer par le diagnostic</Link>
      </div>
    </>
  );
}
