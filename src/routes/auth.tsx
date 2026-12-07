import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { withUiTranslation } from "@/lib/dom-translate";
import { PhoneLogin } from "@/components/phone-login";
import { authMethodsOptions } from "@/lib/auth-methods.functions";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/espace" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(authMethodsOptions),
  head: () => ({
    meta: [
      { title: "Connexion — Espace client E-DFE" },
      { name: "description", content: "Accédez à votre espace client : dossiers, pièces et suivi." },
      { property: "og:title", content: "Connexion — Espace client E-DFE" },
      { property: "og:description", content: "Votre espace client sécurisé." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: withUiTranslation(AuthPage),
});

const G = () => (
  <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
);

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const methods = useSuspenseQuery(authMethodsOptions);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null); setFailed(false);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) { setFailed(true); setMsg("E-mail ou mot de passe incorrect."); }
        else navigate({ to: "/espace" });
      } else if (mode === "up") {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth`, data: { full_name: name } } });
        setFailed(Boolean(error));
        setMsg(error ? "Inscription impossible : vérifiez l’e-mail et un mot de passe d’au moins 6 caractères." : "Vérifiez votre boîte mail pour confirmer votre compte.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        setFailed(Boolean(error));
        setMsg(error ? "Le lien n’a pas pu être demandé. Réessayez." : "Si un compte existe, un lien de réinitialisation vient d’être envoyé.");
      }
    } catch {
      setFailed(true); setMsg("Connexion momentanément indisponible. Réessayez.");
    } finally {
      setBusy(false);
    }
  };

  const social = async () => {
    setBusy(true); setMsg(null); setFailed(false);
    let redirected = false;
    try {
      const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
      if (r.error) { setFailed(true); setMsg("Connexion impossible, réessayez."); return; }
      if (r.redirected) { redirected = true; return; }
      navigate({ to: "/espace" });
    } catch { setFailed(true); setMsg("Connexion momentanément indisponible. Réessayez."); }
    finally { if (!redirected) setBusy(false); }
  };

  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-2">
      <div className="hidden rounded-lg bg-ink p-10 text-ink-foreground lg:block">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Espace client</p>
        <p className="mt-4 font-display text-4xl font-bold">Vos dossiers fiscaux, au même endroit.</p>
        <ul className="mt-8 space-y-3 opacity-85">
          <li>Diagnostic enregistré</li><li>Pièces déposées en sécurité</li><li>Suivi de chaque étape, daté</li><li>Originaux remis dans votre coffre</li>
        </ul>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-3xl font-bold text-primary">{mode === "up" ? "Créer un compte" : mode === "reset" ? "Mot de passe oublié" : "Se connecter"}</h1>
        {mode !== "reset" ? (
          <div className="mt-6 grid gap-3">
            <Button type="button" variant="outline" disabled={busy} className="h-11" onClick={social}><G />Continuer avec Google</Button>
            <Button type="button" variant="outline" disabled={busy} className="h-11" aria-pressed={method === 'phone'} onClick={() => { setMethod('phone'); setMsg(null); }}><Phone aria-hidden="true" />Numéro WhatsApp</Button>
            <Button type="button" variant="link" disabled={busy} onClick={() => { setMethod('email'); setMsg(null); }}>ou par e-mail</Button>
          </div>
        ) : null}
        {method === 'phone' && mode !== 'reset' ? <PhoneLogin key={mode} enabled={methods.data.phoneEnabled} signup={mode === 'up'} /> : <form onSubmit={submit} className="mt-4 grid gap-3">
          {mode === "up" ? <input required autoComplete="name" maxLength={100} disabled={busy} value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom complet" aria-label="Nom complet" className="h-11 rounded-md border border-input px-3" /> : null}
          <input required type="email" autoComplete="email" maxLength={255} disabled={busy} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" aria-label="E-mail" className="h-11 rounded-md border border-input px-3" />
          {mode !== "reset" ? <input required type="password" autoComplete={mode === "up" ? "new-password" : "current-password"} minLength={6} disabled={busy} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe" aria-label="Mot de passe" className="h-11 rounded-md border border-input px-3" /> : null}
          <Button type="submit" disabled={busy} className="h-11">{mode === "up" ? "Créer mon compte" : mode === "reset" ? "Envoyer le lien" : "Se connecter"}</Button>
        </form>}
        {msg ? <p className={`mt-4 text-sm ${failed ? "text-destructive" : "text-muted-foreground"}`} role={failed ? "alert" : "status"}>{msg}</p> : null}
        <div className="mt-6 flex flex-wrap gap-4 text-sm">
          {mode !== "in" ? <Button variant="link" disabled={busy} onClick={() => { setMode("in"); setMsg(null); }}>J’ai déjà un compte</Button> : <Button variant="link" disabled={busy} onClick={() => { setMode("up"); setMsg(null); }}>Créer un compte</Button>}
          {mode === "in" ? <Button variant="link" disabled={busy} onClick={() => { setMode("reset"); setMsg(null); }}>Mot de passe oublié</Button> : null}
        </div>
      </div>
    </section>
  );
}
