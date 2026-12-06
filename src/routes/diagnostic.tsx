import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { nextQuestion, outcome, type Answers, type OutcomeId, type QuestionId } from "@/lib/diagnostic";
import { PageIntro } from "@/components/site-chrome";

export const Route = createFileRoute("/diagnostic")({
  head: () => ({
    meta: [
      { title: "Diagnostic fiscal gratuit — E-DFE AFRICA" },
      { name: "description", content: "Quelques questions pour savoir quelle démarche fiscale vous concerne réellement." },
      { property: "og:title", content: "Diagnostic fiscal gratuit — E-DFE AFRICA" },
      { property: "og:description", content: "Savoir en deux minutes si vous devez déposer une DFE, la retrouver ou la mettre à jour." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Diagnostic,
});

type Opt = { label: string; value: Answers[QuestionId] };
const questions: Record<QuestionId, { q: string; opts: Opt[] }> = {
  country: { q: "Dans quel pays votre activité est-elle établie ?", opts: [{ label: "Côte d’Ivoire", value: "CI" }, { label: "Un autre pays", value: "OTHER" }] },
  informal: { q: "Exercez-vous aujourd’hui sans structure déclarée (activité informelle) ?", opts: [{ label: "Oui", value: true }, { label: "Non", value: false }] },
  constituted: { q: "Votre entreprise est-elle déjà constituée (statuts, création effectuée) ?", opts: [{ label: "Oui", value: true }, { label: "Pas encore", value: false }] },
  rccm: { q: "Disposez-vous d’un numéro RCCM ?", opts: [{ label: "Oui", value: true }, { label: "Non", value: false }] },
  ncc: { q: "Connaissez-vous votre NCC (numéro de compte contribuable) ?", opts: [{ label: "Oui, j’en ai un", value: "yes" }, { label: "Non, je n’en ai pas", value: "no" }, { label: "Je ne sais pas", value: "unknown" }] },
  foreign: { q: "S’agit-il d’une entreprise ou succursale étrangère ?", opts: [{ label: "Oui", value: true }, { label: "Non", value: false }] },
  origin: { q: "Votre entreprise a-t-elle été créée via SANKOFA ONE ?", opts: [{ label: "Oui", value: "sankofa" }, { label: "Non", value: "direct" }] },
};

const results: Record<OutcomeId, { title: string; text: string }> = {
  country_unavailable: { title: "Votre pays n’est pas encore ouvert", text: "Le pilote couvre la Côte d’Ivoire. Chaque pays n’ouvre qu’après validation de son pack réglementaire par un spécialiste local." },
  informal: { title: "Choisissons d’abord votre forme de formalisation", text: "Un conseiller vous aide, à l’écrit ou à la voix, à choisir la formalisation adaptée à votre situation réelle avant toute démarche fiscale." },
  creation_first: { title: "La création de l’entreprise vient d’abord", text: "La formalité de création (CEPICI / RCCM) est préalable. Nous vous orientons vers elle, puis reprenons vos données pour la DFE." },
  existing_ncc: { title: "Vous êtes déjà immatriculé : pas de nouveau dépôt", text: "Avec un NCC existant, nous proposons de retrouver votre DFE ou attestation, ou de mettre à jour vos informations — jamais une seconde immatriculation." },
  foreign_specialist: { title: "Un spécialiste prend votre dossier", text: "Les entreprises étrangères suivent le pack local avec un contrôle spécialisé des pièces et du représentant." },
  sankofa_reuse: { title: "Vos données SANKOFA ONE sont réutilisées", text: "Nous vérifions d’abord si la transmission fiscale a déjà été faite lors de la création, puis préparons le reste sans ressaisie." },
  expert_check: { title: "Vérification experte recommandée", text: "Avec un RCCM mais une situation fiscale incertaine, un juriste contrôle votre historique avant tout dépôt, pour éviter un doublon." },
  initial_dfe: { title: "Préparation de votre DFE initiale", text: "Votre situation correspond à une première déclaration fiscale d’existence. Nous collectons vos informations et pièces, puis précontrôlons le dossier avant dépôt assisté." },
};

function Diagnostic() {
  const [answers, setAnswers] = useState<Answers>({});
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
      <section className="mx-auto max-w-3xl px-5">
        <div className="rounded-xl border border-border bg-card p-6 md:p-10">
          {q ? (
            <>
              <p className="text-sm text-muted-foreground">Question {step}</p>
              <h2 className="mt-2 text-2xl font-semibold">{questions[q].q}</h2>
              <div className="mt-6 grid gap-3">
                {questions[q].opts.map((o) => (
                  <button key={o.label} onClick={() => answer(q, o.value)} className="rounded-lg border border-border bg-background px-5 py-4 text-left font-medium hover:border-primary hover:bg-secondary">
                    {o.label}
                  </button>
                ))}
              </div>
            </>
          ) : res ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Votre orientation</p>
              <h2 className="mt-2 text-3xl font-semibold">{results[res].title}</h2>
              <p className="mt-4 text-muted-foreground">{results[res].text}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/parcours" className="rounded-md bg-primary px-5 py-3 font-medium text-primary-foreground">Voir les étapes du parcours</Link>
                <button onClick={() => { setAnswers({}); setHistory([]); }} className="rounded-md border border-border px-5 py-3 font-medium">Recommencer</button>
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
