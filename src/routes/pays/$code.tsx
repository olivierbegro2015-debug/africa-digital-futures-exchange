import { DfeHolder } from "@/components/dfe-holder";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Check, RefreshCw } from "lucide-react";
import { findCountry, goLive } from "@/lib/countries";
import { countryBrandLabel, countryCopy } from "@/lib/country-copy";
import { selectCountryLanguage, syncCountryLanguage, UI_LANGS, useUiLang } from "@/lib/ui-lang";
import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import { heroFor } from "@/lib/heroes";
import { services } from "@/lib/services";
import { actorLabel, journeyFor } from "@/lib/journeys";
import { getSankofaCountry } from "@/lib/sankofa.functions";
import { withUiTranslation } from "@/lib/dom-translate";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const sankofaCountry = (code: string) =>
  queryOptions({ queryKey: ["sankofa", "country", code], queryFn: () => getSankofaCountry({ data: { code } }), staleTime: 3_600_000 });

export const Route = createFileRoute("/pays/$code")({
  loader: async ({ params, context }) => {
    const country = findCountry(params.code);
    if (!country) throw notFound();
    await context.queryClient.ensureQueryData(sankofaCountry(country.code));
    return { country };
  },
  head: ({ loaderData }) => {
    const c = loaderData?.country;
    const title = c ? `${c.brand} ${c.name} — ${c.procedure}` : "Pays — E-DFE";
    const desc = c ? `${c.procedure} (${c.taxId}) en ${c.name} : ${c.validated ? "préparation et suivi avec LEGALIS AFRICA" : "information indicative, validation locale requise avant dépôt"}.` : "Pays couverts.";
    const image = c ? heroFor(c.code) : null;
    return {
      meta: [
        { title }, { name: "description", content: desc },
        { property: "og:title", content: title }, { property: "og:description", content: desc },
        { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
        ...(image?.startsWith("https://") ? [{ property: "og:image", content: image }, { name: "twitter:image", content: image }] : []),
        ...(c ? [] : [{ name: "robots", content: "noindex" }]),
      ],
      ...(c ? { links: [{ rel: "canonical", href: `https://dfe.legalisafrica1.com/pays/${c.code}` }] } : {}),
    };
  },
  errorComponent: () => <p className="mx-auto max-w-7xl px-6 py-20">Cette page n’a pas pu se charger.</p>,
  notFoundComponent: () => (
    <div className="mx-auto max-w-7xl px-6 py-20">
      <p>Ce pays n’est pas couvert.</p>
      <Link to="/pays" className="mt-4 inline-block underline">Voir les 54 pays</Link>
    </div>
  ),
  component: withUiTranslation(CountryHome),
});

function CountryHome(): ReactElement {
  const { country: c } = Route.useLoaderData();
  const { data: sk } = useSuspenseQuery(sankofaCountry(c.code));
  const lang = useUiLang();
  const [languageChoice, setLanguageChoice] = useState(false);
  useEffect(() => { setLanguageChoice(syncCountryLanguage(c.code) === "choice-required"); }, [c.code]);
  const t = countryCopy(c, lang);
  const hero = heroFor(c.code);
  return (
    <>
      <Dialog open={languageChoice} onOpenChange={setLanguageChoice}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-sm"><DialogHeader><DialogTitle>Choisir la langue</DialogTitle><DialogDescription>{c.name} · Langues disponibles</DialogDescription></DialogHeader>
          <div className="grid gap-2">{c.uiLanguages.map(choice => <Button key={choice} variant="outline" onClick={() => { if (selectCountryLanguage(c.code, choice)) setLanguageChoice(false); }}><span translate="no" lang={choice} dir={choice === "ar" ? "rtl" : "ltr"}>{UI_LANGS.find(l => l.code === choice)?.label}</span></Button>)}</div>
        </DialogContent>
      </Dialog>
      <section className="relative overflow-hidden bg-ink text-ink-foreground" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
        {hero ? <img src={hero} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover opacity-45" /> : null}
        <div className="absolute inset-0 bg-linear-to-r from-ink via-ink/85 to-ink/20" />
        <div className="relative mx-auto max-w-7xl px-6 py-24 md:py-32">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">{c.flag} {t.kicker(c)}</p>
          <p className="mt-6 font-display text-2xl font-semibold opacity-90">{c.brand}</p>
          <h1 className="mt-2 max-w-3xl text-5xl font-semibold leading-[1.05] md:text-6xl">{t.title(c)}</h1>
          <p className="mt-6 max-w-2xl text-lg opacity-85">{t.lead(c)}</p>
          {!c.validated ? <p role="status" className="mt-5 max-w-2xl border-l-4 border-accent pl-4 text-sm">Information indicative · pays en cours de validation locale. Aucun dépôt fiscal disponible avant cette validation.</p> : null}
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/diagnostic" search={{ pays: c.code }} className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3.5 font-semibold text-accent-foreground">{t.cta} <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/services" className="rounded-md border border-ink-foreground/40 px-6 py-3.5 font-semibold hover:bg-ink-foreground/10">{t.second}</Link>
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto grid max-w-7xl divide-y divide-border px-6 md:grid-cols-3 md:divide-x md:divide-y-0">
          <Fact label="Administration fiscale" value={c.authority} />
          <Fact label="Identifiant délivré" value={<><span translate="no">{c.taxId}</span>{" — "}<span>{c.taxIdLong}</span></>} />
          <Fact label="Langue · Espace" value={<>{c.lang}{" · "}{c.ohada ? <span translate="no">OHADA</span> : c.region}{c.uemoa ? " · UEMOA" : ""}</>} />
        </div>
      </section>

      <DfeHolder brand={`${c.brand} · ${countryBrandLabel(c)}`} taxId={c.taxId} />

      <section className="mx-auto max-w-7xl px-6 py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">{c.brand} · {countryBrandLabel(c)}</p>
        <h2 className="mt-3 text-4xl font-semibold text-primary">Ce que nous faisons pour votre {c.taxId}</h2>
        <div className="mt-10 grid border-t border-l border-border sm:grid-cols-2 lg:grid-cols-4">
          {services.slice(0, 8).map((s) => (
            <Link key={s.id} to="/services" hash={s.id} className="border-r border-b border-border p-6 hover:bg-secondary">
              <s.icon className="h-6 w-6 text-accent" />
              <h3 className="mt-4 text-lg font-semibold text-primary">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      {journeyFor(c.code) ? (
        <section className="mx-auto max-w-7xl px-6 py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Parcours client</p>
          <h2 className="mt-3 text-3xl font-semibold text-primary">Obtenir votre {c.taxId} en {c.name}, étape par étape</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-2">
            {(journeyFor(c.code) ?? []).map((st, i) => (
              <li key={st.title} className="rounded-xl border border-border bg-card p-6">
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
                  <div className="min-w-0">
                    <p className="font-semibold text-primary">{st.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{st.detail}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      <span className={`rounded-full px-2.5 py-1 font-medium ${st.actor === "team" || st.actor === "admin" ? "bg-accent/15 text-foreground" : "bg-secondary text-foreground"}`}>{actorLabel[st.actor]}</span>
                      <span className="rounded-full border border-border px-2.5 py-1">Délai indicatif : {st.delay}{st.delayOf === "administration" ? " (administration)" : st.delayOf === "interne" ? " (LEGALIS AFRICA)" : ""}</span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs text-muted-foreground">Délais indicatifs, non garantis. Les délais de LEGALIS AFRICA sont distincts de ceux de l’administration. Les frais officiels éventuels sont affichés séparément de nos honoraires.</p>
        </section>
      ) : null}

      <section className="bg-secondary">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-2">
          <div>
            <div className="flex items-center gap-2"><RefreshCw className="h-4 w-4 text-primary" /><p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">{sk.ok ? "Catalogue SANKOFA ONE connecté" : "Connexion SANKOFA ONE à confirmer"}</p></div>
            <h2 className="mt-3 text-3xl font-semibold text-primary">Création d’entreprise en {c.name}</h2>
            {sk.ok ? (
              <>
                <p className="mt-3 text-muted-foreground">Guichet : <span className="text-foreground">{sk.data.desk ?? "à confirmer"}</span>{sk.data.officialSource ? <> · <a href={sk.data.officialSource} target="_blank" rel="noreferrer" className="underline">source officielle</a></> : null}</p>
                {sk.data.steps?.length ? <ol className="mt-4 list-decimal space-y-1.5 pl-5">{sk.data.steps.map((s) => <li key={s}>{s}</li>)}</ol> : null}
              </>
            ) : (
              <p className="mt-3 text-muted-foreground">{sk.reason === "no_key" ? "Les étapes de création publiées par SANKOFA ONE s’afficheront ici dès la connexion activée." : "SANKOFA ONE est momentanément indisponible."}</p>
            )}
          </div>
          <div>
            {sk.ok && sk.data.documentsReceived?.length ? (
              <div className="bg-background p-6 ring-1 ring-border">
                <p className="font-semibold text-primary">Documents remis à la création</p>
                <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">{sk.data.documentsReceived.map((d) => <li key={d.label}>{d.label}{d.optional ? " (selon le cas)" : ""}</li>)}</ul>
              </div>
            ) : null}
            <div className="mt-6 bg-background p-6 ring-1 ring-border">
              <p className="font-semibold text-primary">Conditions de dépôt en {c.name}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {goLive.slice(0, 4).map((g) => <li key={g} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{g}</li>)}
              </ul>
              {!c.validated ? <p className="mt-4 text-xs text-muted-foreground">Nom de procédure et identifiant indicatifs, confirmés par un spécialiste local pour chaque dossier.</p> : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Fact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="py-6 md:px-6 md:first:pl-0">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium text-primary">{value}</p>
    </div>
  );
}
