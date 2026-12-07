import { Link, useParams } from "@tanstack/react-router";
import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react";
import { findCountry } from "@/lib/countries";
import { useSession } from "@/hooks/use-session";
import { useIsStaff } from "@/hooks/use-is-staff";
import { CountrySwitcher } from "@/components/country-switcher";
import { LangSwitcher } from "@/components/lang-switcher";
import { useCountryContext } from "@/lib/country-context";
import { countryBrandLabel } from "@/lib/country-copy";

const nav = [
  { to: "/services", label: "Services" },
  { to: "/diagnostic", label: "Diagnostic" },
  { to: "/parcours", label: "Parcours & suivi" },
  { to: "/pays", label: "54 pays" },
  { to: "/tarifs", label: "Tarifs" },
  { to: "/tutoriels", label: "Tutoriels" },
] as const;

const partnerLinks = [
  { href: "https://www.sankofaone.com/", label: "SANKOFA ONE" },
  { href: "https://www.legalisafrica1.com/", label: "LEGALIS AFRICA" },
] as const;

export function SiteHeader() {
  const { code } = useParams({ strict: false });
  const selected = useCountryContext();
  const country = findCountry(code ?? selected ?? "ci");
  const session = useSession();
  const staff = useIsStaff(session?.user.id);
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="hidden bg-hero text-ink-foreground md:block">
        <div className="mx-auto flex max-w-7xl justify-between px-6 py-1.5 text-xs opacity-80">
          <a href={partnerLinks[1].href} target="_blank" rel="noopener noreferrer" className="hover:underline">LEGALIS AFRICA · Cabinet digital juridique, fiscal et comptable</a>
          <a href={partnerLinks[0].href} target="_blank" rel="noopener noreferrer" className="hover:underline">Plateforme partenaire SANKOFA ONE · Guichet numérique de l’entrepreneur africain</a>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        {country ? (
          <Link to="/pays/$code" params={{ code: country.code }} className="flex min-w-0 items-baseline gap-2">
            <span className="shrink-0 font-display text-4xl font-bold leading-none text-primary sm:text-5xl" translate="no">{country.brand}</span>
            <span className="hidden truncate text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground md:inline 2xl:max-w-none xl:max-w-[7rem]">{country.flag} {countryBrandLabel(country)}</span>
          </Link>
        ) : (
          <Link to="/" className="font-display text-4xl font-bold leading-none text-primary sm:text-5xl" translate="no">E‑DFE</Link>
        )}
        <div className="ml-auto flex min-w-0 shrink-0 gap-1.5 sm:gap-2">
          <LangSwitcher />
          <CountrySwitcher current={country?.code} />
          {session ? (
            <>
            {staff ? <Link to="/back-office" className="hidden rounded-md border border-primary px-4 py-2.5 text-sm font-semibold text-primary sm:inline-block">Back-office</Link> : null}
            <Link to="/espace" className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground">Mon espace</Link>
            </>
          ) : (
            <>
              <Link to="/auth" className="hidden rounded-md border border-primary px-4 py-2.5 text-sm font-semibold text-primary sm:inline-block">Se connecter</Link>
              <Link to="/auth" className="whitespace-nowrap rounded-md bg-accent px-3 py-2.5 text-sm font-semibold text-accent-foreground sm:px-4"><span className="sm:hidden">S’inscrire</span><span className="hidden sm:inline">Créer un compte</span></Link>
            </>
          )}
        </div>
      </div>
      <nav className="flex gap-5 overflow-x-auto px-6 pb-3 text-sm 2xl:justify-center">
        {nav.map((n) => (
          <Link key={n.to} to={n.to} className="shrink-0 text-muted-foreground" activeProps={{ className: "text-primary font-semibold" }}>
            {n.label}
          </Link>
        ))}
        {partnerLinks.map(({ href, label }) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 text-muted-foreground hover:text-primary">
            <span translate="no">{label}</span><ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
          </a>
        ))}
      </nav>
    </header>
  );
}

// LEGALIS AFRICA contact details (same as SANKOFA ONE's footer).
const CONTACT = {
  phone: "+225 07 77 34 61 36", phoneHref: "tel:+2250777346136",
  whatsapp: "+225 07 77 34 61 36", whatsappHref: "https://wa.me/2250777346136",
  email: "olivier.begro@legalisafrica1.com",
  seat: "Grand-Bassam, quartier Mockeyville, Îlot 100, Lot 35, Côte d’Ivoire",
};
const footerLinks = [
  ["/services", "Nos services"], ["/diagnostic", "Diagnostic gratuit"], ["/parcours", "Parcours & suivi"],
  ["/pays", "54 pays africains"], ["/tarifs", "Tarifs et transparence"], ["/sankofa", "Écosystème SANKOFA ONE"],
  ["/tutoriels", "Tutoriels vidéo & guides Word"],
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div aria-hidden className="h-3 bg-[repeating-linear-gradient(90deg,var(--accent)_0_14px,transparent_14px_20px,var(--accent)_20px_24px,transparent_24px_34px)]" />
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <section>
          <h3 className="text-lg font-semibold text-accent">Contact</h3>
          <p className="mt-2 text-sm opacity-80">Équipe LEGALIS AFRICA, joignable depuis tous les pays</p>
          <a href={CONTACT.phoneHref} className="mt-4 flex items-start gap-2 text-sm hover:text-accent"><Phone className="mt-0.5 h-4 w-4 shrink-0" /><span>Téléphone<br /><b>{CONTACT.phone}</b></span></a>
          <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-start gap-2 text-sm hover:text-accent"><MessageCircle className="mt-0.5 h-4 w-4 shrink-0" /><span>WhatsApp Business<br /><b>{CONTACT.whatsapp}</b></span></a>
          <a href={`mailto:${CONTACT.email}`} className="mt-3 flex items-center gap-2 text-sm hover:text-accent"><Mail className="h-4 w-4 shrink-0" /><span className="break-all">{CONTACT.email}</span></a>
          <p className="mt-3 text-sm opacity-80">{CONTACT.seat}</p>
        </section>
        <section>
          <h3 className="text-lg font-semibold text-accent">Suivez-nous</h3>
          <div className="mt-4 flex gap-3">
            <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-11 w-11 place-items-center rounded-full border border-accent text-accent hover:bg-accent hover:text-accent-foreground"><MessageCircle className="h-5 w-5" /></a>
            <a href={`mailto:${CONTACT.email}`} aria-label="E-mail" className="grid h-11 w-11 place-items-center rounded-full border border-accent text-accent hover:bg-accent hover:text-accent-foreground"><Mail className="h-5 w-5" /></a>
          </div>
          <p className="mt-5 text-sm opacity-80">E-DFE · E-IFU · E-NINEA · E-NIF · E-TIN · E-KRA-PIN…</p>
          <div className="mt-5 flex flex-col items-start gap-3">
            {partnerLinks.map(({ href, label }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm hover:text-accent">
                <span translate="no">{label}</span><ArrowUpRight aria-hidden className="h-4 w-4" />
              </a>
            ))}
          </div>
        </section>
        <section>
          <h3 className="text-lg font-semibold text-accent">Informations</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {footerLinks.map(([to, label]) => <li key={to}><Link to={to} className="opacity-85 hover:text-accent hover:opacity-100">{label}</Link></li>)}
          </ul>
        </section>
        <section>
          <h3 className="text-lg font-semibold text-accent">Engagement</h3>
          <p className="mt-4 text-sm opacity-80">
            Service privé de préparation et de suivi. Nous ne délivrons aucun acte fiscal officiel et n’affichons jamais une décision administrative sans preuve de l’administration compétente.
          </p>
        </section>
      </div>
      <p className="border-t border-accent/40 px-6 py-4 text-center text-sm">LEGALIS AFRICA · SANKOFA ONE · © {new Date().getFullYear()}</p>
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
