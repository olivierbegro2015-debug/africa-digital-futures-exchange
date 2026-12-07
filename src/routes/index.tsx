import { DfeHolder } from "@/components/dfe-holder";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, CheckCircle2, ChevronDown, FileSearch, FileText, Headphones, Lock, MessageCircle, PlayCircle, RefreshCw, ShieldCheck, UploadCloud, UserPlus, Zap } from "lucide-react";
import hero from "@/assets/heroes/ci.json";
import { Button } from "@/components/ui/button";
import { DjeliTrigger } from "@/components/djeli-trigger";
import { withUiTranslation } from "@/lib/dom-translate";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "E-DFE AFRICA — Assistance DFE et identité fiscale numérique" },
      { name: "description", content: "Diagnostic gratuit, préparation et suivi de dossiers DFE avec LEGALIS AFRICA. Côte d’Ivoire validée ; autres pays en validation locale." },
      { property: "og:title", content: "E-DFE AFRICA — Assistance DFE et identité fiscale numérique" },
      { property: "og:description", content: "Assistance privée à la déclaration fiscale d’existence, sans délivrance d’acte officiel par E-DFE." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://dfe.legalisafrica1.com/" },
      { name: "twitter:card", content: "summary" },
      ...(hero.url.startsWith("https://") ? [{ property: "og:image", content: hero.url }, { name: "twitter:image", content: hero.url }] : []),
    ],
    links: [{ rel: "canonical", href: "https://dfe.legalisafrica1.com/" }],
  }),
  component: withUiTranslation(Index),
});

const steps = [
  { icon: FileText, t: "Faites le diagnostic", d: "Gratuit : vérifier la bonne démarche et éviter un doublon." },
  { icon: UserPlus, t: "Consultez les prix, puis créez votre compte", d: "Honoraires privés séparés des frais officiels éventuels." },
  { icon: UploadCloud, t: "Déposez vos pièces", d: "Liste par pays et forme, puis contrôle par l’équipe." },
  { icon: BarChart3, t: "Suivez votre dossier", d: "Statut administratif affiché seulement avec une preuve officielle." },
];

const faq = [
  ["Qu’est-ce que la déclaration fiscale d’existence (DFE) ?", "C’est la démarche qui fait exister votre entreprise auprès de l’administration fiscale et lui attribue un identifiant. Son nom change selon le pays : DFE, IFU, NINEA, NIF, TIN, KRA PIN…"],
  ["Dans quels pays la plateforme est-elle disponible ?", "La Côte d’Ivoire est le pays validé. Les 53 autres pages pays sont informatives et en cours de validation locale : aucun dépôt n’y est présenté comme opérationnel."],
  ["Quels types d’entreprises peuvent l’utiliser ?", "Entreprises en création, sociétés déjà immatriculées, entreprises étrangères, entrepreneurs individuels et partenaires (experts-comptables, guichets)."],
  ["Comment mes données sont-elles protégées ?", "Les pièces sont stockées dans un espace privé et l’accès aux dossiers est limité au client et aux personnes habilitées."],
  ["Délivrez-vous l’acte officiel ?", "Non. E-DFE ne crée ni NCC ni DFE. La décision et l’identifiant appartiennent à l’administration ; un statut officiel n’est affiché qu’avec une preuve."],
];

function Index() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <img src={hero.url} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-r from-ink via-ink/90 to-ink/55" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-8 md:py-20 [@media(max-height:600px)]:py-6">
          <div>
            <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
              <p className="font-display text-7xl font-bold leading-none text-ink-foreground md:text-8xl xl:text-9xl" translate="no">E-DFE</p>
              <span className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/25 px-3 py-1 text-xs"><Zap className="h-3.5 w-3.5 text-gold" />Service privé LEGALIS AFRICA</span>
            </div>
            <h1 className="mt-4 max-w-4xl text-3xl leading-[1.08] md:text-6xl">Ta déclaration fiscale d’existence, <span className="text-gold">simplifiée</span> et <span className="text-gold">sécurisée</span></h1>
            <div className="mt-6 grid max-w-lg grid-cols-3 gap-4 text-sm [@media(max-height:600px)]:hidden">
              {[[ShieldCheck, "Gratuit", "Diagnostic sans engagement"], [Zap, "Côte d’Ivoire", "Pays validé"], [Lock, "Privé", "Pièces protégées"]].map(([I, t, d]) => {
                const Icon = I as typeof Zap;
                return <div key={t as string} className="flex gap-2"><Icon className="h-5 w-5 shrink-0 text-gold" /><div><p className="font-semibold">{t as string}</p><p className="text-xs opacity-70">{d as string}</p></div></div>;
              })}
            </div>
            <div className="mt-6 grid max-w-lg grid-cols-2 gap-3 md:flex md:max-w-none md:flex-wrap">
              <Button asChild className="h-auto min-h-12 whitespace-normal bg-accent px-4 py-3 font-bold text-accent-foreground hover:bg-accent/90 md:px-6 md:py-3.5"><Link to="/diagnostic">Faire le diagnostic gratuit <ArrowRight className="h-4 w-4" /></Link></Button>
              <Button asChild variant="outline" className="h-auto min-h-12 whitespace-normal border-ink-foreground/40 bg-transparent px-4 py-3 text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground md:px-6 md:py-3.5"><Link to="/parcours"><PlayCircle className="h-4 w-4" />Voir le parcours</Link></Button>
            </div>
            <div className="mt-3 grid max-w-lg grid-cols-2 gap-3 md:flex md:max-w-none md:flex-wrap [@media(max-height:600px)]:hidden">
              <DjeliTrigger variant="outline" className="h-auto min-h-12 whitespace-normal border-ink-foreground/40 bg-transparent text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground" />
              <Button asChild variant="outline" className="h-auto min-h-12 whitespace-normal border-ink-foreground/40 bg-transparent text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground"><a href="https://wa.me/2250777346136" target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" />Assistance WhatsApp</a></Button>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-8 max-w-6xl px-6">
        <div className="grid items-center gap-6 rounded-xl bg-card p-6 shadow-xl ring-1 ring-border md:grid-cols-[auto_1fr_1fr_auto]">
          <p className="font-semibold text-primary">Plateformes<br />partenaires</p>
          <Partner name="SANKOFA ONE" sub="Guichet numérique de l’entrepreneur africain" />
          <Partner name="LEGALIS AFRICA" sub="Cabinet digital juridique, fiscal et comptable" />
          <Link to="/sankofa" className="rounded-lg bg-accent/20 px-4 py-3 text-sm font-semibold text-primary">Voir l’état des connexions →</Link>
        </div>
      </section>

      <DfeHolder />

      <section className="mx-auto max-w-7xl px-6 py-20 text-center">
        <h2 className="text-3xl text-primary md:text-4xl">Comment ça marche ?</h2>
        <p className="mt-3 text-muted-foreground">Diagnostic, prix, compte, pièces, contrôle, puis suivi. Certaines étapes administratives restent manuelles.</p>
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
        <h2 className="text-3xl text-primary md:text-4xl">Vos démarches fiscales</h2>
        <p className="mt-3 text-muted-foreground">Diagnostic gratuit, prix transparents et accompagnement selon les pays validés.</p>
        <nav aria-label="Démarches fiscales" className="mt-8 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
          {([
            { title: "Commencer mon diagnostic gratuit", description: "Choisir le pays et vérifier la démarche nécessaire.", to: "/diagnostic", icon: FileSearch },
            { title: "Préparer ma DFE", description: "Diagnostic, prix, puis ouverture d’un dossier préparatoire.", to: "/diagnostic", icon: FileText },
            { title: "Modifier ma situation fiscale", description: "Retrouver l’entreprise et choisir une modification.", to: "/entreprises", icon: RefreshCw },
            { title: "Mon passeport fiscal", description: "Consulter les entreprises et gérer les liens de partage.", to: "/entreprises", icon: ShieldCheck },
            { title: "Suivre mon dossier", description: "Retrouver les pièces, les demandes de complément et le suivi.", to: "/espace", icon: BarChart3 },
          ] as const).map((action) => <Button asChild key={action.title} variant="outline" className="h-auto min-h-40 items-start justify-start whitespace-normal rounded-lg p-5 text-left">
            <Link to={action.to} className="flex-col"><action.icon aria-hidden="true" className="text-primary" /><span className="text-lg font-semibold text-primary">{action.title}</span><span className="text-sm font-normal text-muted-foreground">{action.description}</span></Link>
          </Button>)}
          <Button asChild variant="outline" className="h-auto min-h-40 items-start justify-start whitespace-normal rounded-lg p-5 text-left"><a className="flex-col" href={`https://wa.me/2250777346136?text=${encodeURIComponent("Bonjour, je souhaite être accompagné pour demander une attestation fiscale. Quelle démarche s’applique à mon pays ?")}`} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" className="text-primary" /><span className="text-lg font-semibold text-primary">Demander une attestation</span><span className="text-sm font-normal text-muted-foreground">Échanger avec l’équipe sur la démarche adaptée.</span></a></Button>
        </nav>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="bg-hero rounded-xl p-8 text-ink-foreground">
          <h2 className="text-2xl">Un parcours de confiance, de bout en bout</h2>
          <ul className="mt-6 space-y-3">
            {["Règles appliquées après validation locale", "Contrôle des pièces par l’équipe", "Historique des statuts", "Espace documentaire privé", "Original officiel remis seulement après délivrance prouvée"].map((t) => (
              <li key={t} className="flex gap-2"><CheckCircle2 className="h-5 w-5 shrink-0 text-gold" />{t}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-card p-8 ring-1 ring-border">
          <h2 className="text-2xl text-primary">Écosystème partenaire</h2>
          <p className="mt-1 text-muted-foreground">Les échanges de données client dépendent de votre accord et d’une connexion active.</p>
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
          <div className="mt-4 flex flex-wrap gap-2"><DjeliTrigger /><Button asChild variant="outline"><a href="https://wa.me/2250777346136" target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" />WhatsApp</a></Button></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6">
        <div className="bg-hero grid items-center gap-6 rounded-xl px-8 py-10 text-ink-foreground md:grid-cols-[1fr_1fr_auto]">
          <h2 className="text-3xl">Prêt à simplifier votre conformité fiscale <span className="text-gold">en Afrique</span> ?</h2>
          <p className="opacity-80">Commencez gratuitement, consultez les prix, puis ouvrez un dossier préparatoire si la démarche vous concerne.</p>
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
      {boxed ? <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-accent/20 px-2 py-0.5 text-xs font-semibold text-primary"><CheckCircle2 className="h-3 w-3" />Partenaire</span> : null}
    </div>
  );
}

