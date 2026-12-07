import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PENDING_KEY } from "@/lib/cases";
import { useEffect, useState } from "react";
import { selectCountryLanguage, UI_LANGS } from "@/lib/ui-lang";
import { nextQuestion, outcome, type Answers, type OutcomeId, type QuestionId } from "@/lib/diagnostic";
import { PageIntro } from "@/components/site-chrome";
import { countries, findCountry } from "@/lib/countries";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/diagnostic")({
  validateSearch: (search: Record<string, unknown>): { pays?: string } =>
    typeof search["pays"] === "string" ? { pays: search["pays"] } : {},
  head: () => ({
    meta: [
      { title: "Diagnostic fiscal gratuit — E-DFE" },
      { name: "description", content: "Quelques questions pour savoir quelle démarche fiscale vous concerne réellement." },
      { property: "og:title", content: "Diagnostic fiscal gratuit — E-DFE" },
      { property: "og:description", content: "Savoir en deux minutes si vous devez déposer une DFE, la retrouver ou la mettre à jour." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Diagnostic,
});

type Opt = { label: string; value: Answers[QuestionId] };
const questions: Record<QuestionId, { q: string; opts: Opt[] }> = {
  country: { q: "Dans quel pays votre activité est-elle établie ?", opts: [] },
  informal: { q: "Exercez-vous aujourd’hui sans structure déclarée (activité informelle) ?", opts: [{ label: "Oui", value: true }, { label: "Non", value: false }] },
  constituted: { q: "Votre entreprise est-elle déjà constituée (statuts, création effectuée) ?", opts: [{ label: "Oui", value: true }, { label: "Pas encore", value: false }] },
  rccm: { q: "Disposez-vous d’un numéro RCCM ?", opts: [{ label: "Oui", value: true }, { label: "Non", value: false }] },
  ncc: { q: "Connaissez-vous déjà votre identifiant fiscal ?", opts: [{ label: "Oui, j’en ai un", value: "yes" }, { label: "Non, je n’en ai pas", value: "no" }, { label: "Je ne sais pas", value: "unknown" }] },
  foreign: { q: "S’agit-il d’une entreprise ou succursale étrangère ?", opts: [{ label: "Oui", value: true }, { label: "Non", value: false }] },
  origin: { q: "Votre entreprise a-t-elle été créée via SANKOFA ONE ?", opts: [{ label: "Oui", value: "sankofa" }, { label: "Non", value: "direct" }] },
};

const results: Record<OutcomeId, { title: string; text: string }> = {
  informal: { title: "Choisissons d’abord votre forme de formalisation", text: "Un conseiller vous aide, à l’écrit ou à la voix, à choisir la formalisation adaptée à votre situation réelle avant toute démarche fiscale." },
  creation_first: { title: "La création de l’entreprise vient d’abord", text: "La formalité de création (CEPICI / RCCM) est préalable. Nous vous orientons vers elle, puis reprenons vos données pour la DFE." },
  existing_ncc: { title: "Vous êtes déjà immatriculé : pas de nouveau dépôt", text: "Avec un identifiant fiscal existant, nous proposons de retrouver votre DFE ou attestation, ou de mettre à jour vos informations — jamais une seconde immatriculation." },
  foreign_specialist: { title: "Un spécialiste prend votre dossier", text: "Les entreprises étrangères suivent le pack local avec un contrôle spécialisé des pièces et du représentant." },
  sankofa_reuse: { title: "Vos données SANKOFA ONE sont réutilisées", text: "Nous vérifions d’abord si la transmission fiscale a déjà été faite lors de la création, puis préparons le reste sans ressaisie." },
  expert_check: { title: "Vérification experte recommandée", text: "Avec un RCCM mais une situation fiscale incertaine, un juriste contrôle votre historique avant tout dépôt, pour éviter un doublon." },
  initial_dfe: { title: "Préparation de votre DFE initiale", text: "Votre situation correspond à une première déclaration fiscale d’existence. Nous collectons vos informations et pièces, puis précontrôlons le dossier avant dépôt assisté." },
};

function Diagnostic() {
  const { pays } = Route.useSearch();
  const navigate = useNavigate();
  const initial: Answers = pays && findCountry(pays) ? { country: pays.toUpperCase() } : {};
  const [answers, setAnswers] = useState<Answers>(initial);
  const [picked, setPicked] = useState("ci");
  const [langFor, setLangFor] = useState<string | null>(null);
  // Answers live in component state, so switching the interface language keeps them.
  useEffect(() => {
    if (!pays || !findCountry(pays)) return;
    if (!selectCountryLanguage(pays)) setLangFor(pays.toLowerCase());
  }, [pays]);
  const chooseCountry = (code: string, language?: (typeof UI_LANGS)[number]["code"]) => {
    if (!selectCountryLanguage(code, language)) { setLangFor(code); return; }
    setLangFor(null);
    if (answers.country !== code.toUpperCase()) answer("country", code.toUpperCase());
  };
  const langChoices = langFor ? UI_LANGS.filter((l) => findCountry(langFor)?.uiLanguages.includes(l.code)) : [];
  const local = answers.country ? findCountry(answers.country) : undefined;
  const [history, setHistory] = useState<Answers[]>([]);
  const q = nextQuestion(answers);
  const res = outcome(answers);
  const step = history.length + 1;

  const answer = (id: QuestionId, value: Opt["value"]) => {
    setHistory((h) => [...h, answers]);
    setAnswers({ ...answers, [id]: value });
  };
  const back = () => {
    const prev = history.at(-1);
    if (!prev) return;
    setAnswers(prev);
    setHistory((h) => h.slice(0, -1));
  };

  return (
    <>
      <PageIntro eyebrow="Diagnostic gratuit" title="Quelle démarche vous concerne vraiment ?">
        Nous ne posons que les questions utiles. Le diagnostic reste gratuit et vous oriente vers le canal officiel si c’est le plus simple.
      </PageIntro>
      <section className="mx-auto max-w-3xl px-6 pt-12">
        <div className="rounded-md border border-border bg-card p-6 md:p-10">
          {q ? (
            <>
              {!langChoices.length ? <>
                <p className="text-sm text-muted-foreground">Question {step}</p>
                <h2 className="mt-2 text-2xl font-semibold">{q === "ncc" && local ? `Connaissez-vous déjà votre ${local.taxId} ?` : questions[q].q}</h2>
              </> : null}
              {q === "country" ? (
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <select aria-label="Pays" value={picked} onChange={(e) => { setPicked(e.target.value); setLangFor(null); }} className="flex-1 rounded-md border border-input bg-background px-4 py-3">
                    {countries.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name} — {c.taxId}</option>)}
                  </select>
                  <button onClick={() => chooseCountry(picked)} className="rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground">Continuer</button>
                </div>
              ) : null}
              {langChoices.length ? (
                <div role="group" aria-label="Choisir la langue" className="mt-4 rounded-md border border-border bg-secondary p-4">
                  <p className="text-sm font-medium">Ce pays a plusieurs langues officielles. Dans quelle langue continuer ?</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {langChoices.map((l) => <Button key={l.code} variant="outline" translate="no" onClick={() => { if (langFor) chooseCountry(langFor, l.code); }}>{l.label}</Button>)}
                  </div>
                </div>
              ) : null}
              {q === "country" || langChoices.length ? null : (
              <div className="mt-6 grid gap-3">
                {questions[q].opts.map((o) => (
                  <button key={o.label} onClick={() => answer(q, o.value)} className="rounded-md border border-border bg-background px-6 py-4 text-left font-medium hover:border-primary hover:bg-secondary">
                    {o.label}
                  </button>
                ))}
              </div>
              )}
            </>
          ) : res ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Votre orientation</p>
              {local ? <p className="mt-2 font-display text-lg text-primary">{local.brand} · {local.procedure}</p> : null}
              <h2 className="mt-2 text-3xl font-semibold">{results[res].title}</h2>
              <p className="mt-4 text-muted-foreground">{results[res].text}</p>
              {local && !local.validated ? <p className="mt-3 text-sm text-muted-foreground">Procédure {local.taxId} indicative : un spécialiste local confirme chaque dossier.</p> : null}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/parcours" className="rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground">Voir les étapes du parcours</Link>
                <button onClick={() => { setAnswers({}); setHistory([]); }} className="rounded-md border border-border px-6 py-3 font-medium">Recommencer</button>
              </div>
              <p className="mt-6 text-xs text-muted-foreground">Orientation indicative : elle ne constitue pas une décision fiscale officielle.</p>
            </>
          ) : null}
          {history.length > 0 && q ? (
            <button onClick={back} className="mt-6 text-sm text-muted-foreground underline">Question précédente</button>
          ) : null}
        </div>
      </section>
    </>
  );
}
