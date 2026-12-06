import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { countries, goLive } from "@/lib/countries";

export const Route = createFileRoute("/pays/$code")({
  loader: ({ params }) => {
    const country = countries.find((c) => c.code === params.code);
    if (!country) throw notFound();
    return { country };
  },
  head: ({ loaderData }) => {
    const name = loaderData?.country.name;
    const title = name ? `${name} — Pack réglementaire E-DFE AFRICA` : "Pays — E-DFE AFRICA";
    const desc = name ? `Autorités, identifiants et conditions d’ouverture d’E-DFE AFRICA en ${name}.` : "Pays couverts par E-DFE AFRICA.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(name ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  errorComponent: () => <p className="mx-auto max-w-6xl px-5 py-20">Cette page n’a pas pu se charger.</p>,
  notFoundComponent: () => (
    <div className="mx-auto max-w-6xl px-5 py-20">
      <p>Ce pays n’est pas encore couvert.</p>
      <Link to="/pays" className="mt-4 inline-block underline">Voir les pays</Link>
    </div>
  ),
  component: CountryPage,
});

function CountryPage() {
  const { country } = Route.useLoaderData();
  const open = country.status === "pilot";
  return (
    <section className="mx-auto max-w-6xl px-5 pt-14">
      <Link to="/pays" className="text-sm text-muted-foreground underline">Tous les pays</Link>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-accent">{country.phase}</p>
      <h1 className="mt-2 text-5xl font-semibold">{country.name}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
        {open ? "Pays pilote : le parcours DFE initiale est en préparation avec dépôt assisté par canal autorisé." : "Ouverture prévue après validation du pack réglementaire local."}
      </p>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-xl font-semibold">Autorités</h2>
          <ul className="mt-3 space-y-2 text-muted-foreground">{country.authorities.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-xl font-semibold">Identifiants</h2>
          <ul className="mt-3 space-y-2 text-muted-foreground">{country.identifiers.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
        <div className="rounded-xl bg-ink p-6 text-ink-foreground">
          <h2 className="text-xl font-semibold">Conditions d’ouverture</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {goLive.map((g) => <li key={g} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{g}</li>)}
          </ul>
        </div>
      </div>
      {open ? <Link to="/diagnostic" className="mt-10 inline-block rounded-md bg-primary px-5 py-3 font-medium text-primary-foreground">Faire mon diagnostic</Link> : null}
    </section>
  );
}
