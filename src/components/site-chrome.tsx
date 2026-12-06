import { Link, useParams } from "@tanstack/react-router";
import { findCountry } from "@/lib/countries";
import { useSession } from "@/hooks/use-session";
import { useIsStaff } from "@/hooks/use-is-staff";
import { CountrySwitcher } from "@/components/country-switcher";

const nav = [
  { to: "/services", label: "Services" },
  { to: "/diagnostic", label: "Diagnostic" },
  { to: "/parcours", label: "Parcours & suivi" },
  { to: "/pays", label: "54 pays" },
  { to: "/sankofa", label: "SANKOFA ONE" },
  { to: "/tarifs", label: "Tarifs" },
] as const;

export function SiteHeader() {
  const { code } = useParams({ strict: false });
  const country = code ? findCountry(code) : undefined;
  const session = useSession();
  const staff = useIsStaff(session?.user.id);
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="hidden bg-hero text-ink-foreground md:block">
        <div className="mx-auto flex max-w-7xl justify-between px-6 py-1.5 text-xs opacity-80">
          <span>LEGALIS AFRICA · Cabinet juridique, fiscal et comptable</span>
          <span>Écosystème SANKOFA ONE · FISCALIS 360</span>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        {country ? (
          <Link to="/pays/$code" params={{ code: country.code }} className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-semibold text-primary">{country.brand}</span>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{country.flag} {country.name}</span>
          </Link>
        ) : (
          <Link to="/" className="font-display text-2xl font-semibold text-primary">E‑DFE</Link>
        )}
        <nav className="hidden gap-7 text-sm font-medium lg:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="border-b-2 border-transparent py-1 text-foreground/80 hover:text-primary" activeProps={{ className: "border-accent! text-primary" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 gap-2">
          <CountrySwitcher current={country?.code} />
          {session ? (
            <>
            {staff ? <Link to="/back-office" className="hidden rounded-md border border-primary px-4 py-2.5 text-sm font-semibold text-primary sm:inline-block">Back-office</Link> : null}
            <Link to="/espace" className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground">Mon espace</Link>
            </>
          ) : (
            <>
              <Link to="/auth" className="hidden rounded-md border border-primary px-4 py-2.5 text-sm font-semibold text-primary sm:inline-block">Se connecter</Link>
              <Link to="/auth" className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground">Créer un compte</Link>
            </>
          )}
        </div>
      </div>
      <nav className="flex gap-5 overflow-x-auto px-6 pb-3 text-sm lg:hidden">
        {nav.map((n) => (
          <Link key={n.to} to={n.to} className="shrink-0 text-muted-foreground" activeProps={{ className: "text-primary font-semibold" }}>
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

const footerCols = [
  { title: "Services", links: [["/services", "Toutes nos expertises"], ["/diagnostic", "Diagnostic gratuit"], ["/parcours", "Suivi de dossier"]] },
  { title: "Couverture", links: [["/pays", "54 pays africains"], ["/sankofa", "Synchronisation SANKOFA ONE"]] },
  { title: "Cabinet", links: [["/tarifs", "Tarifs et transparence"]] },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4">
        <div>
          <p className="font-display text-2xl">E‑DFE</p>
          <p className="mt-1 text-sm opacity-70">E-IFU · E-NINEA · E-NIF · E-TIN · E-KRA-PIN…</p>
          <p className="mt-3 text-sm opacity-70">Une initiative LEGALIS AFRICA.</p>
        </div>
        {footerCols.map((col) => (
          <div key={col.title}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{col.title}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {col.links.map(([to, label]) => <li key={to}><Link to={to} className="opacity-80 hover:opacity-100">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink-foreground/15">
        <p className="mx-auto max-w-7xl px-6 py-6 text-xs opacity-60">
          Ce site est un service privé de LEGALIS AFRICA de préparation et de suivi. Il ne délivre pas d’acte fiscal officiel, ne crée aucun identifiant fiscal
          et n’affiche jamais une décision administrative sans preuve de l’administration compétente.
        </p>
      </div>
    </footer>
  );
}

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="border-b border-border bg-secondary">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl text-4xl font-semibold text-primary md:text-6xl">{title}</h1>
        {children ? <div className="mt-5 max-w-2xl text-lg text-muted-foreground">{children}</div> : null}
      </div>
    </section>
  );
}
