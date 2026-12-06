import { Link } from "@tanstack/react-router";

const nav = [
  { to: "/diagnostic", label: "Diagnostic" },
  { to: "/parcours", label: "Parcours & suivi" },
  { to: "/pays", label: "Pays" },
  { to: "/tarifs", label: "Tarifs" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <Link to="/" className="font-display text-xl font-semibold tracking-tight text-primary">
          E‑DFE <span className="text-accent">AFRICA</span>
        </Link>
        <nav className="hidden gap-6 text-sm md:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="text-muted-foreground hover:text-foreground" activeProps={{ className: "text-foreground font-medium" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <Link to="/diagnostic" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Commencer
        </Link>
      </div>
      <nav className="flex gap-4 overflow-x-auto px-5 pb-3 text-sm md:hidden">
        {nav.map((n) => (
          <Link key={n.to} to={n.to} className="shrink-0 text-muted-foreground" activeProps={{ className: "text-foreground font-medium" }}>
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-lg">E‑DFE AFRICA</p>
          <p className="mt-2 text-sm opacity-75">Une initiative LEGALIS AFRICA — cabinet juridique, fiscal et comptable. Écosystème SANKOFA ONE • FISCALIS 360.</p>
        </div>
        <p className="text-sm opacity-75 md:col-span-2">
          E‑DFE AFRICA est un service privé de préparation et de suivi. Il ne délivre pas la DFE officielle, ne crée pas de NCC
          et n’affiche jamais une décision administrative sans preuve de l’administration compétente.
        </p>
      </div>
    </footer>
  );
}

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-14 pb-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold text-foreground md:text-5xl">{title}</h1>
      {children ? <div className="mt-4 max-w-2xl text-lg text-muted-foreground">{children}</div> : null}
    </section>
  );
}
