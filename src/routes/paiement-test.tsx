import { createFileRoute, Link } from "@tanstack/react-router";
import { useReducer } from "react";
import { AlertCircle, ArrowLeft, Ban, Clock3, FlaskConical, RotateCcw, ShieldCheck, Smartphone, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { withUiTranslation } from "@/lib/dom-translate";
import { demoAmount, initialDemoState, paymentDemoReducer, type DemoProvider } from "@/lib/payment-demo";
import { formatFcfa } from "@/lib/pricing";

export const Route = createFileRoute("/paiement-test")({
  head: () => ({ meta: [
    { title: "Simulation de paiement Wave Business et CinetPay | E-DFE AFRICA" },
    { name: "description", content: "Écran de test E-DFE AFRICA : attente, refus et reprise simulés pour Wave Business et CinetPay. Aucun paiement réel ni encaissement." },
    { property: "og:title", content: "Simulation de paiement | E-DFE AFRICA" },
    { property: "og:description", content: "Test local Wave Business et CinetPay, sans connexion de paiement ni fonds encaissés." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: withUiTranslation(PaymentTest),
});

const providers: { id: DemoProvider; name: string }[] = [
  { id: "wave", name: "Wave Business" }, { id: "cinetpay", name: "CinetPay" },
];

function PaymentTest() {
  const [state, dispatch] = useReducer(paymentDemoReducer, initialDemoState);
  const providerName = state.provider === "wave" ? "Wave Business" : "CinetPay";
  const isError = state.status === "refused" || state.status === "error";
  const StatusIcon = state.status === "pending" ? Clock3 : state.status === "refused" ? Ban : state.status === "error" ? AlertCircle : FlaskConical;
  const title = state.status === "pending" ? "En attente simulée" : state.status === "refused" ? "Refus simulé" : state.status === "error" ? "Erreur simulée" : "Prêt pour le test";
  const message = state.status === "pending" ? "La tentative fictive est en attente. Aucun débit n’est effectué."
    : state.status === "refused" ? "Cette tentative fictive est refusée. Aucun fonds n’a été débité."
    : state.status === "error" ? "Le service est simulé comme indisponible. Aucun fonds n’a été débité."
    : "Montant fictif, sans commande ni abonnement associé.";

  return <div className="mx-auto max-w-5xl px-6 py-8 pb-24 sm:py-12">
    <Button asChild variant="link" className="mb-5 h-auto p-0"><Link to="/tarifs"><ArrowLeft aria-hidden="true" />Retour aux tarifs</Link></Button>
    <div className="flex items-center gap-2 text-sm font-semibold text-primary"><FlaskConical className="h-5 w-5" aria-hidden="true" />Mode test</div>
    <h1 className="mt-3 text-3xl font-semibold text-primary sm:text-4xl">Simulation de paiement</h1>
    <p className="mt-3 max-w-2xl text-muted-foreground"><span translate="no">Wave Business · CinetPay</span></p>
    <div className="mt-4 flex items-start gap-3 border-y border-border bg-secondary px-4 py-4 text-sm">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
      <p className="font-medium">Simulation locale uniquement. Aucun paiement réel, aucun encaissement et aucun droit d’abonnement activé.</p>
    </div>

    <section aria-labelledby="provider-title" className="mt-5 max-w-xl">
        <h2 id="provider-title" className="text-xl font-semibold text-primary">Fournisseur du test</h2>
        <div role="group" aria-label="Fournisseur du test" className="mt-4 grid grid-cols-2 gap-2">
          {providers.map((provider) => <Button key={provider.id} variant={state.provider === provider.id ? "default" : "outline"} aria-pressed={state.provider === provider.id} onClick={() => dispatch({ type: "provider", provider: provider.id })} className="h-12 min-w-0 px-2">
            {provider.id === "wave" ? <Smartphone aria-hidden="true" /> : <Wallet aria-hidden="true" />}<span translate="no">{provider.name}</span>
          </Button>)}
        </div>
    </section>
    <div className="mt-4 grid items-start gap-8 lg:grid-cols-[1fr_1.15fr]">
      <section aria-label="Détails de simulation" className="order-2 min-w-0 lg:order-1">
        <dl className="divide-y divide-border border-y border-border">
          <div className="py-4"><dt className="text-sm text-muted-foreground">Montant fictif</dt><dd className="mt-1 font-display text-3xl font-semibold text-primary" translate="no">{formatFcfa(demoAmount)}</dd></div>
          <div className="py-4"><dt className="text-sm text-muted-foreground">Référence de simulation</dt><dd className="mt-1 break-all text-sm font-medium" translate="no">E-DFE-TEST-{state.provider.toUpperCase()}-{state.attempts.toString().padStart(3, "0")}</dd></div>
          <div className="flex justify-between gap-4 py-4 text-sm"><dt className="text-muted-foreground">Tentatives simulées</dt><dd className="font-semibold" translate="no">{state.attempts}</dd></div>
        </dl>
      </section>

      <section aria-label="Tentative de paiement simulée" className="order-1 min-w-0 rounded-md border border-border bg-card p-5 sm:p-6 lg:order-2">
        <div role="status" aria-live="polite" aria-atomic="true" className="min-h-36">
          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${isError ? "bg-destructive/10 text-destructive" : "bg-secondary text-primary"}`}><StatusIcon className="h-5 w-5" aria-hidden="true" /></div>
          <p className="mt-3 text-xs font-semibold uppercase text-muted-foreground" translate="no">{providerName}</p>
          <h2 key={state.status} className={`mt-1 text-2xl font-semibold ${isError ? "text-destructive" : "text-primary"}`}>{title}</h2>
          <p key={`${state.status}-message`} className="mt-2 text-sm leading-relaxed text-muted-foreground">{message}</p>
        </div>

        <div className="mt-6 grid gap-3 border-t border-border pt-5">
          {state.status === "idle" ? <Button className="min-h-11" onClick={() => dispatch({ type: "start" })}><FlaskConical aria-hidden="true" />Démarrer le test</Button> : null}
          {state.status === "pending" ? <>
            <Button variant="outline" className="min-h-11" onClick={() => dispatch({ type: "refuse" })}><Ban aria-hidden="true" />Simuler un refus</Button>
            <Button variant="outline" className="min-h-11" onClick={() => dispatch({ type: "fail" })}><AlertCircle aria-hidden="true" />Simuler une erreur</Button>
          </> : null}
          {isError ? <Button className="min-h-11" onClick={() => dispatch({ type: "retry" })}><RotateCcw aria-hidden="true" />Reprendre le test</Button> : null}
          {state.status !== "idle" ? <Button variant="ghost" className="min-h-11" onClick={() => dispatch({ type: "reset" })}><RotateCcw aria-hidden="true" />Recommencer</Button> : null}
        </div>
      </section>
    </div>
  </div>;
}