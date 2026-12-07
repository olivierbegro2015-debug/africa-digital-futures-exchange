import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  useRouterState,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteFooter, SiteHeader } from "../components/site-chrome";
import { Djeli } from "@/components/djeli";
import { retryUiTranslation, useDomTranslation, useTranslationIssue } from "@/lib/dom-translate";
import { useUiLang } from "@/lib/ui-lang";
import { supabase } from "@/integrations/supabase/client";
import { taxThemeForPath } from "@/lib/tax-branding";
import { AppAccess } from "@/components/app-access";
import { setCountryContext, useCountryContext } from "@/lib/country-context";
import { shouldClearSessionCache } from "@/lib/session-cache";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page introuvable</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Cette page n’existe pas ou a été déplacée.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Cette page ne s’est pas chargée
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Une erreur est survenue. Vous pouvez réessayer ou revenir à l’accueil.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Réessayer
          </Button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Retour à l’accueil
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#075d30" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "E-DFE AFRICA" },
      { title: "E-DFE AFRICA — Assistance DFE et identité fiscale numérique" },
      { name: "description", content: "E-DFE AFRICA, assistance à la déclaration fiscale d’existence et à l’identité fiscale numérique avec LEGALIS AFRICA." },
      { name: "author", content: "LEGALIS AFRICA" },
      { name: "google-site-verification", content: "bWxKC722FYa7s-QUxj_DUJO4qIt_RRnkQZ3ik_3k3jg" },
      { property: "og:site_name", content: "E-DFE AFRICA" },
      { property: "og:title", content: "E-DFE AFRICA — Assistance DFE et identité fiscale numérique" },
      { property: "og:description", content: "Assistance privée à la déclaration fiscale d’existence et à l’identité fiscale numérique." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&family=Inter:wght@400;500;600&display=swap" },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icons/edfe-180.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const router = useRouter();
  const lastUserId = useRef<string | null>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  // Public routes translate after their own hydration; private routes are client-rendered.
  useDomTranslation(useUiLang(), /^\/(?:espace|entreprises|coffre|dossiers|administration|back-office|paiements)(?:\/|$)/.test(pathname));
  const countryContext = useCountryContext();
  const translationIssue = useTranslationIssue();
  useEffect(() => {
    const code = /^\/pays\/([a-z]{2})(?:\/|$)/.exec(pathname)?.[1];
    if (code) setCountryContext(code);
    else if (pathname === "/") setCountryContext("ci");
  }, [pathname]);
  const { queryClient } = Route.useRouteContext();
  useEffect(() => {
    void import("@/lib/pwa-register").then((module) => module.prepareOfflinePage()).catch(() => {});
  }, [pathname]);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const userId = session?.user.id ?? null;
      if (event === "INITIAL_SESSION") { lastUserId.current = userId; return; }
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      if (shouldClearSessionCache(lastUserId.current, userId, event)) {
        void queryClient.cancelQueries();
        queryClient.clear();
      }
      lastUserId.current = userId;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="tax-site-theme" data-tax-theme={taxThemeForPath(pathname, countryContext)}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <SiteHeader />
      {translationIssue ? <div role="alert" className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-6 py-3 text-sm"><p>La traduction n’a pas pu être chargée. Les textes de référence sont affichés.</p><Button variant="outline" size="sm" onClick={retryUiTranslation}>Réessayer la traduction</Button></div> : null}
      <main>
        <Outlet />
      </main>
      <AppAccess />
      <SiteFooter />
      <Djeli />
      </div>
    </QueryClientProvider>
  );
}
