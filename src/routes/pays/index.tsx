import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageIntro } from "@/components/site-chrome";
import { countries, regions } from "@/lib/countries";

export const Route = createFileRoute("/pays/")({
  head: () => ({
    meta: [
      { title: "54 pays africains — E-DFE" },
      { name: "description", content: "E-DFE, E-IFU, E-NINEA, E-KRA PIN… le service d’immatriculation fiscale dans chacun des 54 pays africains." },
      { property: "og:title", content: "54 pays africains — E-DFE" },
      { property: "og:description", content: "Un service par pays, nommé d’après sa démarche fiscale locale." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Pays,
});

function Pays() {
  const [q, setQ] = useState("");
  const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const list = countries.filter((c) => norm(`${c.name} ${c.taxId} ${c.procedure}`).includes(norm(q)));
  return (
    <>
      <PageIntro eyebrow="54 pays · 54 packs" title="Votre démarche fiscale, sous son nom local.">
        DFE en Côte d’Ivoire, IFU au Bénin, NINEA au Sénégal, KRA PIN au Kenya… Chaque pays a son propre site et son propre pack réglementaire.
      </PageIntro>
      <div className="mx-auto max-w-7xl px-6 pt-10">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un pays ou un identifiant (NIF, IFU, TIN…)" aria-label="Rechercher un pays" className="w-full rounded-md border border-input bg-card px-4 py-3 md:w-96" />
      </div>
      {regions.map((r) => {
        const inRegion = list.filter((c) => c.region === r);
        if (inRegion.length === 0) return null;
        return (
          <section key={r} className="mx-auto max-w-7xl px-6 pt-10">
            <h2 className="text-2xl font-semibold">{r}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {inRegion.map((c) => (
                <Link key={c.code} to="/pays/$code" params={{ code: c.code }} className="rounded-md border border-border bg-card p-4 hover:border-primary">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xl" aria-hidden>{c.flag}</span>
                    <span className="text-xs text-muted-foreground">{c.ohada ? "OHADA" : c.region}</span>
                  </div>
                  <p className="mt-3 font-display text-lg font-semibold text-primary">{c.brand}</p>
                  <p className="text-sm text-muted-foreground">{c.procedure}</p>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
