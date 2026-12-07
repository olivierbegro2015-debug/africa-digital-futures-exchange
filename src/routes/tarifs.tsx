import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Check, ChevronDown, FlaskConical, MessageCircle } from "lucide-react";
import { PageIntro } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { actGroups, subscriptionPlans, packs, partnerPlans, whiteLabelPlan, apiServices, apiPlans, institutionPlans, formatFcfa } from "@/lib/pricing";
import { withUiTranslation } from "@/lib/dom-translate";

export const Route = createFileRoute("/tarifs")({
  head: () => ({ meta: [
    { title: "Tarifs E-DFE — Actes, abonnements et partenaires | LEGALIS AFRICA" },
    { name: "description", content: `Tarifs E-DFE : diagnostic gratuit, préparation numérique dès ${formatFcfa(actGroups.flatMap(g => g.items).find(p => p.price > 0)?.price ?? 0)} et abonnements proposés dès ${formatFcfa(subscriptionPlans.find(p => p.monthly > 0)?.monthly ?? 0)} par mois. Frais officiels séparés.` },
    { property: "og:title", content: "Tarifs E-DFE — LEGALIS AFRICA" },
    { property: "og:description", content: "Prestations à l’acte, abonnements, packs et offres professionnelles : montants proposés, hors frais officiels." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ], links: [{ rel: "canonical", href: "https://dfe.legalisafrica1.com/tarifs" }] }),
  component: withUiTranslation(Tarifs),
});

function PriceRows({ rows }: { rows: { name: string; price: number }[] }) {
  return <dl className="mt-4 divide-y divide-border">{rows.map((row) => <div key={row.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 py-3 text-sm sm:text-base">
    <dt className="min-w-0">{row.name}</dt><dd className="whitespace-nowrap font-semibold text-primary" translate="no">{row.price === 0 ? "0 FCFA" : formatFcfa(row.price)}</dd>
  </div>)}</dl>;
}

function Tarifs() {
  const [annual, setAnnual] = useState(false);
  return <>
    <PageIntro eyebrow="Tarifs E-DFE" title="Votre démarche, au juste prix.">Sans frais d’inscription ni abonnement obligatoire. Les honoraires privés sont toujours séparés des frais officiels.</PageIntro>

    <section className="mx-auto max-w-7xl px-6 pt-8">
      <div className="border-l-4 border-accent bg-secondary px-5 py-4 text-sm leading-relaxed">
        <p className="font-semibold text-primary">Grille autorisée pour Wave · Côte d’Ivoire · FCFA</p>
        <p className="mt-1 text-muted-foreground">Honoraires à l’acte confirmés. Disponibilité, périmètre et conditions sont vérifiés avant engagement. Les abonnements, packs et intégrations ci-dessous restent proposés, pas activés par cette grille. Les frais officiels sont séparés. Les tarifs des autres pays seront confirmés localement.</p>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-6 py-12">
      <h2 className="text-3xl font-semibold text-primary">Prestations à l’acte</h2>
      <p className="mt-2 text-muted-foreground">Préparation numérique ou accompagnement privé, selon votre besoin. Aucun acte officiel n’est délivré par E-DFE.</p>
      <div className="mt-6 divide-y divide-border border-y border-border">
        {actGroups.map((group, index) => <details key={group.name} open={index === 0} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-xl font-semibold text-primary">{group.name}<ChevronDown className="h-5 w-5 shrink-0 transition group-open:rotate-180" /></summary>
          <PriceRows rows={group.items} />
        </details>)}
      </div>
    </section>

    <section className="border-y border-border bg-secondary">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div><h2 className="text-3xl font-semibold text-primary">Abonnements proposés</h2><p className="mt-2 text-muted-foreground">À l’année : dix mensualités. Aucune obligation pour effectuer une démarche.</p></div>
          <div role="group" aria-label="Périodicité des tarifs" className="flex gap-1 rounded-md border border-border bg-card p-1">
            <Button size="sm" variant={annual ? "ghost" : "default"} aria-pressed={!annual} onClick={() => setAnnual(false)}>Mensuel</Button>
            <Button size="sm" variant={annual ? "default" : "ghost"} aria-pressed={annual} onClick={() => setAnnual(true)}>Annuel</Button>
          </div>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {subscriptionPlans.map((plan) => <article key={plan.name} aria-label={plan.name} className="flex min-w-0 flex-col rounded-md border border-border bg-card p-5">
            <h3 className="text-base font-semibold text-primary" translate="no">{plan.name}</h3>
            <p className="mt-2 min-h-10 text-sm text-muted-foreground">{plan.audience}</p>
            <p className="mt-4 whitespace-nowrap font-display text-2xl font-semibold text-primary" translate="no">{formatFcfa(annual ? plan.annual : plan.monthly)}</p>
            <p className="text-sm text-muted-foreground">{annual ? "par an" : "par mois"}</p>
            <p className="mt-4 border-t border-border pt-4 text-xs font-semibold text-muted-foreground">Périmètre proposé</p>
            <ul className="mt-3 space-y-3 text-sm">
              <li><span>Coffre-fort :</span> <span translate="no">{plan.storage}</span></li>
              {plan.features.map((feature) => <li key={feature} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>{feature}</span></li>)}
              {plan.users ? <li><span translate="no">{plan.users}</span> utilisateurs</li> : null}
              {plan.entities ? <li><span translate="no">{plan.entities}</span> entités juridiques</li> : null}
              {plan.documents > 0 ? <li><span translate="no">{plan.documents}</span> demandes documentaires standard par an</li> : null}
            </ul>
            <p className="mt-auto pt-5 text-sm font-semibold text-primary"><span translate="no">{plan.discount} %</span> de réduction sur les prestations éligibles</p>
          </article>)}
        </div>
        <p className="mt-5 text-sm text-muted-foreground">Demandes incluses : traitements numériques standardisés, hors interventions humaines complexes, déplacements et débours. Quotas IA et prestations éligibles à confirmer. Les services essentiels ne nécessitent pas de crédits IA obligatoires.</p>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-6 py-12">
      <h2 className="text-3xl font-semibold text-primary">Packs sans abonnement</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{packs.map((pack) => <article key={pack.name} className="rounded-md border border-border p-5">
        <h3 className="text-base font-semibold text-primary">{pack.name}</h3><p className="mt-3 font-display text-2xl font-semibold text-primary" translate="no">{formatFcfa(pack.price)}</p><p className="mt-3 text-sm text-muted-foreground">{pack.description}</p>
      </article>)}</div>
    </section>

    <section className="border-y border-border bg-secondary">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="text-3xl font-semibold text-primary">Professionnels & partenaires</h2>
        <p className="mt-2 text-muted-foreground">Offres proposées aux cabinets, centres de gestion et réseaux d’accompagnement. Mise en service sur contrat.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{partnerPlans.map((plan) => <article key={plan.name} className="min-w-0 rounded-md border border-border bg-card p-5">
          <h3 className="text-lg font-semibold text-primary" translate="no">{plan.name}</h3>
          <p className="mt-3 whitespace-nowrap font-display text-2xl font-semibold text-primary" translate="no">{formatFcfa(annual ? plan.annual : plan.monthly)}</p><p className="text-sm text-muted-foreground">{annual ? "par an" : "par mois"}</p>
          <ul className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <li><span translate="no">{plan.companies}</span> entreprises gérées</li><li><span translate="no">{plan.users}</span> collaborateurs</li><li>Coffre-fort : <span translate="no">{plan.storage}</span></li>
            <li>Traitement groupé : {plan.batch ? "Oui" : "Non"}</li><li>Reporting professionnel : {plan.report}</li><li>Accès API : {plan.api}</li><li><span translate="no">{plan.discount} %</span> de remise sur les prestations numériques</li>
          </ul>
        </article>)}</div>
        <div className="mt-6 flex flex-wrap justify-between gap-4 border-t border-border pt-5"><div><h3 className="text-xl font-semibold text-primary">Marque blanche</h3><p className="mt-1 text-sm text-muted-foreground">Périmètre technique et capacités sur contrat.</p></div><div><p className="font-display text-2xl font-semibold text-primary" translate="no">{formatFcfa(annual ? whiteLabelPlan.annual : whiteLabelPlan.monthly)}</p><p className="text-sm text-muted-foreground">{annual ? "par an" : "par mois"}</p></div></div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-6 py-12">
      <h2 className="text-3xl font-semibold text-primary">API commerciales</h2>
      <p className="mt-2 text-muted-foreground">Tarification proposée, intégration sur contrat. Aucun accès aux données de l’administration sans habilitation.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{apiPlans.map((plan) => <article key={plan.name} className="rounded-md border border-border p-5"><h3 className="text-lg font-semibold text-primary" translate="no">{plan.name}</h3><p className="mt-3 whitespace-nowrap font-display text-2xl font-semibold text-primary" translate="no">{formatFcfa(plan.monthly)}</p><p className="text-sm text-muted-foreground">par mois</p><p className="mt-4 text-sm">Crédits de consommation inclus : <span className="font-semibold" translate="no">{formatFcfa(plan.credits)}</span></p></article>)}</div>
      <details className="group mt-7 border-y border-border py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-xl font-semibold text-primary">Tarifs unitaires API<ChevronDown className="h-5 w-5 shrink-0 transition group-open:rotate-180" /></summary><PriceRows rows={apiServices} /><p className="mt-4 text-sm text-muted-foreground">Consommation prépayée selon ces tarifs unitaires. L’extraction OCR est facturée par page.</p></details>
    </section>

    <section className="border-y border-border bg-secondary">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="text-3xl font-semibold text-primary">Programmes institutionnels</h2><p className="mt-2 text-muted-foreground">Licences proposées pour les programmes de formalisation. Aucun partenariat public n’est présumé.</p>
        <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Tarifs institutionnels par volume">
          <table className="w-full min-w-[560px] text-left text-sm"><thead className="border-b-2 border-border"><tr><th scope="col" className="px-3 py-4 font-semibold">Bénéficiaires</th><th scope="col" className="px-3 py-4 font-semibold">Par bénéficiaire</th><th scope="col" className="px-3 py-4 text-right font-semibold">Montant total</th></tr></thead><tbody className="divide-y divide-border">{institutionPlans.map((plan) => <tr key={plan.beneficiaries}><th scope="row" className="whitespace-nowrap px-3 py-4 font-medium" translate="no">{new Intl.NumberFormat("fr-FR").format(plan.beneficiaries)}</th><td className="whitespace-nowrap px-3 py-4" translate="no">{formatFcfa(plan.unitPrice)}</td><td className="whitespace-nowrap px-3 py-4 text-right font-semibold text-primary" translate="no">{formatFcfa(plan.total)}</td></tr>)}</tbody></table>
        </div><p className="mt-5 text-sm text-muted-foreground">Parcours numérique standard : inscription, diagnostic, constitution du dossier, passeport fiscal et suivi documentaire. Accompagnement physique et opérations manuelles facturés séparément.</p>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-6 py-12">
      <h2 className="text-2xl font-semibold text-primary">Des frais transparents, sans doublon</h2>
      <div className="mt-4 space-y-3 text-sm text-muted-foreground"><p>Si une prestation SANKOFA ONE comprend déjà la préparation de la DFE, E-DFE ne la refacture pas. Les interventions professionnelles de LEGALIS AFRICA sont distinctes.</p><p>La remise d’un original dû ne dépend jamais d’un abonnement. La décision et la délivrance officielles restent du ressort de l’administration.</p><p>Wave est accessible depuis les commandes client après confirmation du périmètre et de l’absence de doublon par l’équipe. Les abonnements se règlent par période, sans prélèvement automatique. CinetPay reste en préparation, sans encaissement.</p></div>
      <div className="mt-6 flex flex-wrap gap-3"><Button asChild><Link to="/diagnostic">Diagnostic gratuit<ArrowRight className="h-4 w-4" /></Link></Button><Button asChild variant="outline"><Link to="/paiements">Mes commandes Wave<ArrowRight className="h-4 w-4" /></Link></Button><Button asChild variant="outline"><a href="https://wa.me/2250777346136" target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" />Confirmer une offre</a></Button><Button asChild variant="outline"><Link to="/paiement-test"><FlaskConical className="h-4 w-4" />Simulation de paiement</Link></Button></div>
    </section>
  </>;
}
