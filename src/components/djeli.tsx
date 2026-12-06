import { useState } from "react";
import { Link, useLocation, useParams } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MessageSquareText, Send, X } from "lucide-react";
import { askDjeli } from "@/lib/djeli.functions";
import { useSession } from "@/hooks/use-session";
import { findCountry } from "@/lib/countries";

type Msg = { role: "user" | "assistant"; content: string };

// Floating DJELI assistant on every screen; signed-in users only.
export function Djeli() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const session = useSession();
  const loc = useLocation();
  const { code } = useParams({ strict: false });
  const country = code ? findCountry(code)?.name : undefined;
  const ask = useServerFn(askDjeli);
  const send = useMutation({
    mutationFn: (history: Msg[]) => ask({ data: country ? { messages: history.slice(-12), page: loc.pathname, country } : { messages: history.slice(-12), page: loc.pathname } }),
    onSuccess: (r) => setMsgs((m) => [...m, { role: "assistant", content: r.text }]),
    onError: () => setMsgs((m) => [...m, { role: "assistant", content: "DJELI est momentanément indisponible." }]),
  });
  const submit = () => {
    const t = text.trim().slice(0, 2000); if (!t || send.isPending) return;
    const next: Msg[] = [...msgs, { role: "user", content: t }];
    setMsgs(next); setText(""); send.mutate(next);
  };
  return (
    <div className="fixed bottom-5 right-5 z-40 print:hidden">
      {open ? (
        <div className="flex h-[30rem] w-[min(22rem,calc(100vw-2.5rem))] flex-col rounded-xl border border-border bg-card shadow-xl">
          <div className="flex items-center justify-between rounded-t-xl bg-primary px-4 py-3 text-primary-foreground">
            <p className="font-semibold">DJELI · assistant fiscal</p>
            <button onClick={() => setOpen(false)} aria-label="Fermer DJELI"><X className="h-4 w-4" /></button>
          </div>
          {session ? (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
                {msgs.length === 0 ? <p className="text-muted-foreground">Posez votre question sur vos démarches fiscales. DJELI explique et propose ; seule l’administration délivre les documents officiels.</p> : null}
                {msgs.map((m, i) => <p key={i} translate="no" className={`whitespace-pre-wrap rounded-lg px-3 py-2 ${m.role === "user" ? "ml-8 bg-secondary" : "mr-8 bg-muted"}`}>{m.content}</p>)}
                {send.isPending ? <p className="text-muted-foreground">DJELI réfléchit…</p> : null}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex gap-2 border-t border-border p-3">
                <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Votre question" placeholder="Votre question…" className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm" />
                <button type="submit" disabled={send.isPending} aria-label="Envoyer" className="rounded-md bg-accent px-3 text-accent-foreground disabled:opacity-50"><Send className="h-4 w-4" /></button>
              </form>
            </>
          ) : (
            <div className="p-4 text-sm"><p>Connectez-vous pour discuter avec DJELI.</p><Link to="/auth" className="mt-3 inline-block rounded-md bg-accent px-4 py-2 font-semibold text-accent-foreground">Se connecter</Link></div>
          )}
        </div>
      ) : (
        <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-lg"><MessageSquareText className="h-5 w-5" />DJELI</button>
      )}
    </div>
  );
}
