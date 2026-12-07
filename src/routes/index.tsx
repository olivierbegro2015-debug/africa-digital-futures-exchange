import { DfeHolder } from "@/components/dfe-holder";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Bell, CheckCircle2, ChevronDown, FileText, FolderOpen, Headphones, LayoutDashboard, Lock, PlayCircle, Send, ShieldCheck, UploadCloud, UserPlus, Zap } from "lucide-react";
import { services } from "@/lib/services";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "E-DFE — Déclaration fiscale d’existence dans 54 pays africains" },
      { name: "description", content: "Préparez, transmettez, suivez et récupérez vos dossiers d’immatriculation fiscale (DFE, IFU, NINEA, NIF, TIN…) avec LEGALIS AFRICA." },
      { property: "og:title", content: "E-DFE — Votre déclaration fiscale d’existence, simplifiée et sécurisée" },
      { property: "og:description", content: "Immatriculation fiscale dans 54 pays africains, synchronisée avec SANKOFA ONE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const steps = [
  { icon: UserPlus, t: "Créez votre compte", d: "Inscription rapide et sécurisée pour votre entreprise." },
  { icon: FileText, t: "Préparez votre dossier", d: "Un parcours guidé avec des formulaires adaptatifs." },
  { icon: Send, t: "Transmettez en ligne", d: "Envoi sécurisé à l’administration fiscale compétente." },
  { icon: BarChart3, t: "Suivez et récupérez", d: "Suivi en temps réel et récupération de vos documents officiels." },
];

const faq = [
  ["Qu’est-ce que la déclaration fiscale d’existence (DFE) ?", "C’est la démarche qui fait exister votre entreprise auprès de l’administration fiscale et lui attribue un identifiant. Son nom change selon le pays : DFE, IFU, NINEA, NIF, TIN, KRA PIN…"],
  ["Dans quels pays la plateforme est-elle disponible ?", "Dans les 54 pays africains, chacun avec son propre site et son propre pack réglementaire."],
  ["Quels types d’entreprises peuvent l’utiliser ?", "Entreprises en création, sociétés déjà immatriculées, entreprises étrangères, entrepreneurs individuels et partenaires (experts-comptables, guichets)."],
  ["Mes données sont-elles sécurisées ?", "Oui : chaque client n’accède qu’à ses propres dossiers, les pièces sont stockées dans un espace privé et chaque action est tracée."],
  ["Délivrez-vous l’acte officiel ?", "Non. La décision et l’identifiant appartiennent à l’administration : nous préparons, déposons par canal autorisé, suivons et vous remettons l’original délivré."],
];

function Index() {
  return (
    <>
      <section className="bg-hero text-ink-foreground">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:py-24 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/25 px-3 py-1 text-xs"><Zap className="h-3.5 w-3.5 text-gold" />Plateforme fiscale intelligente pour l’Afrique</span>
            <h1 className="mt-6 text-4xl leading-[1.08] md:text-6xl">Votre déclaration fiscale d’existence, <span className="text-gold">simplifiée</span> et <span className="text-gold">sécurisée</span></h1>
            <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 text-sm">
              {[[ShieldCheck, "Conforme", "Réglementations locales"], [Zap, "Rapide", "De bout en bout"], [Lock, "Sécurisé", "Données protégées"]].map(([I, t, d]) => {
                const Icon = I as typeof Zap;
                return <div key={t as string} className="flex gap-2"><Icon className="h-5 w-5 shrink-0 text-gold" /><div><p className="font-semibold">{t as string}</p><p className="text-xs opacity-70">{d as string}</p></div></div>;
              })}
            </div>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/diagnostic" className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3.5 font-bold text-accent-foreground hover:bg-accent/90">Commencer <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/parcours" className="inline-flex items-center gap-2 rounded-md border border-ink-foreground/40 px-6 py-3.5 font-semibold hover:bg-ink-foreground/10"><PlayCircle className="h-4 w-4" />Voir le parcours</Link>
            </div>
          </div>
          <DashboardPreview />
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-8 max-w-6xl px-6">
        <div className="grid items-center gap-6 rounded-xl bg-card p-6 shadow-xl ring-1 ring-border md:grid-cols-[auto_1fr_1fr_auto]">
          <p className="font-semibold text-primary">Plateformes<br />partenaires</p>
          <Partner name="SANKOFA ONE" sub="Guichet numérique de l’entrepreneur africain" />
          <Partner name="LEGALIS AFRICA" sub="Cabinet digital juridique, fiscal et comptable" />
          <Link to="/sankofa" className="rounded-lg bg-accent/20 px-4 py-3 text-sm font-semibold text-primary">Un écosystème intégré →</Link>
        </div>
      </section>

      <DfeHolder />

      <section className="mx-auto max-w-7xl px-6 py-20 text-center">
        <h2 className="text-3xl text-primary md:text-4xl">Comment ça marche ?</h2>
        <p className="mt-3 text-muted-foreground">Un parcours simple, guidé et 100 % digital, de la préparation à l’obtention de vos attestations.</p>
        <div className="mt-12 grid gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.t} className="relative rounded-xl bg-card p-6 shadow-sm ring-1 ring-border">
              <span className="absolute -top-3 left-6 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground">0{i + 1}</span>
              <s.icon className="mt-3 h-7 w-7 text-primary" />
              <h3 className="mt-4 text-lg text-primary">{s.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-20 text-center">
        <h2 className="text-3xl text-primary md:text-4xl">Des fonctionnalités puissantes, pensées <span className="text-gold">pour l’Afrique</span></h2>
        <p className="mt-3 text-muted-foreground">Une plateforme complète qui automatise, sécurise et accélère votre conformité fiscale.</p>
        <div className="mt-12 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-6">
          {services.slice(0, 6).map((s) => (
            <Link key={s.id} to="/services" hash={s.id} className="rounded-xl bg-card p-5 shadow-sm ring-1 ring-border hover:ring-primary">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent/20"><s.icon className="h-5 w-5 text-primary" /></span>
              <h3 className="mt-4 text-base text-primary">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="bg-hero rounded-xl p-8 text-ink-foreground">
          <h2 className="text-2xl">Un parcours de confiance, de bout en bout</h2>
          <ul className="mt-6 space-y-3">
            {["Conformité réglementaire par pays", "Contrôles et validations automatisés", "Traçabilité complète des actions", "Données chiffrées et hautement sécurisées", "Attestations officielles récupérables en ligne"].map((t) => (
              <li key={t} className="flex gap-2"><CheckCircle2 className="h-5 w-5 shrink-0 text-gold" />{t}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-card p-8 ring-1 ring-border">
          <h2 className="text-2xl text-primary">Intégrations natives</h2>
          <p className="mt-1 text-muted-foreground">Une plateforme connectée à l’écosystème fiscal africain.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Partner name="SANKOFA ONE" sub="Guichet numérique de l’entrepreneur africain" boxed />
            <Partner name="LEGALIS AFRICA" sub="Cabinet digital juridique, fiscal et comptable" boxed />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-20 lg:grid-cols-[1fr_2fr_1fr]">
        <div>
          <h2 className="text-4xl text-primary">Questions fréquentes</h2>
          <div className="mt-4 h-1 w-12 rounded bg-accent" />
        </div>
        <div className="space-y-3">
          {faq.map(([q, a]) => (
            <details key={q} className="group rounded-lg bg-card px-5 py-4 ring-1 ring-border">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-primary">{q}<ChevronDown className="h-4 w-4 shrink-0 transition group-open:rotate-180" /></summary>
              <p className="mt-3 text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
        <div className="h-fit rounded-xl bg-secondary p-6">
          <Headphones className="h-8 w-8 text-gold" />
          <p className="mt-3 font-semibold text-primary">Vous avez une autre question ?</p>
          <p className="text-sm text-muted-foreground">Notre équipe d’assistance est là pour vous aider.</p>
          <Link to="/auth" className="mt-4 inline-flex items-center gap-2 rounded-md border border-primary px-4 py-2 text-sm font-semibold text-primary">Nous écrire depuis l’espace client <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6">
        <div className="bg-hero grid items-center gap-6 rounded-xl px-8 py-10 text-ink-foreground md:grid-cols-[1fr_1fr_auto]">
          <h2 className="text-3xl">Prêt à simplifier votre conformité fiscale <span className="text-gold">en Afrique</span> ?</h2>
          <p className="opacity-80">Ouvrez votre dossier en quelques minutes et suivez chaque étape jusqu’à la remise de vos documents officiels.</p>
          <Link to="/diagnostic" className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3.5 font-bold text-accent-foreground">Commencer maintenant <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}

function Partner({ name, sub, boxed }: { name: string; sub: string; boxed?: boolean }) {
  return (
    <div className={boxed ? "rounded-lg p-4 ring-1 ring-border" : ""}>
      <p className="text-lg font-extrabold text-primary">{name}</p>
      <p className="text-xs text-muted-foreground">{sub}</p>
      {boxed ? <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-accent/20 px-2 py-0.5 text-xs font-semibold text-primary"><CheckCircle2 className="h-3 w-3" />Intégré</span> : null}
    </div>
  );
}

// Illustrative preview of the client space (sample figures, not live data).
function DashboardPreview() {
  const nav = [[LayoutDashboard, "Tableau de bord"], [FolderOpen, "Mes dossiers"], [FileText, "Documents"], [Bell, "Suivi & notifications"], [Lock, "Archives sécurisées"]] as const;
  return (
    <div aria-hidden className="hidden rounded-2xl bg-card p-3 text-foreground shadow-2xl ring-1 ring-ink-foreground/20 lg:block" style={{ transform: "perspective(1400px) rotateY(-6deg)" }}>
      <div className="grid grid-cols-[150px_1fr] gap-3">
        <div className="bg-hero rounded-xl p-3 text-xs text-ink-foreground">
          <p className="mb-4 font-extrabold">E‑DFE</p>
          {nav.map(([I, t], i) => <p key={t} className={i === 0 ? "mb-1 flex items-center gap-2 rounded-md bg-accent px-2 py-1.5 font-semibold text-accent-foreground" : "mb-1 flex items-center gap-2 px-2 py-1.5 opacity-80"}><I className="h-3.5 w-3.5" />{t}</p>)}
        </div>
        <div className="space-y-3 p-1">
          <div><p className="text-xs text-muted-foreground">Bonjour,</p><p className="font-bold text-primary">Votre entreprise</p></div>
          <div className="grid grid-cols-4 gap-2">
            {[["5", "En cours"], ["12", "Validés"], ["2", "En attente"], ["0", "Urgent"]].map(([n, l]) => <div key={l} className="rounded-lg p-2 ring-1 ring-border"><p className="text-lg font-bold text-primary">{n}</p><p className="text-[10px] text-muted-foreground">{l}</p></div>)}
          </div>
          <div className="rounded-lg p-3 ring-1 ring-border">
            <div className="flex justify-between text-xs"><span className="font-semibold">Progression du dossier</span><span className="font-bold">75 %</span></div>
            <div className="mt-2 h-1.5 rounded-full bg-muted"><div className="h-1.5 w-3/4 rounded-full bg-accent" /></div>
            <div className="mt-2 flex justify-between text-[10px] text-muted-foreground"><span>Préparation</span><span>Pièces</span><span>Transmission</span><span>Validation</span></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col items-center rounded-lg border-2 border-dashed border-border p-3 text-center text-[10px] text-muted-foreground"><UploadCloud className="h-5 w-5 text-primary" />Glissez-déposez vos fichiers</div>
            <div className="space-y-1 rounded-lg p-3 text-[10px] ring-1 ring-border">
              {["Onboarding & profil", "Formulaire adaptatif", "Déclaration & transmission", "Suivi & validation"].map((t, i) => <p key={t} className="flex items-center gap-1">{i < 2 ? <CheckCircle2 className="h-3 w-3 text-accent" /> : <span className="h-3 w-3 rounded-full ring-1 ring-border" />}{t}</p>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
