import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, RotateCcw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DJELI_OPEN_EVENT, DjeliTrigger } from "@/components/djeli-trigger";
import { askDjeli } from "@/lib/djeli.functions";
import { useSession } from "@/hooks/use-session";
import { findCountry } from "@/lib/countries";

type Msg = { role: "user" | "assistant"; content: string };
type Request = { history: Msg[]; userId: string };

// Floating DJELI assistant on every screen; signed-in users only.
export function Djeli() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [failed, setFailed] = useState<Request | null>(null);
  const session = useSession();
  const owner = useRef(session?.user.id);
  owner.current = session?.user.id;
  const log = useRef<HTMLDivElement>(null);
  const loc = useLocation();
  const { code } = useParams({ strict: false });
  const country = code ? findCountry(code)?.name : undefined;
  const ask = useServerFn(askDjeli);
  const send = useMutation({
    mutationFn: ({ history }: Request) => ask({ data: country ? { messages: history.slice(-12), page: loc.pathname, country } : { messages: history.slice(-12), page: loc.pathname } }),
    onSuccess: (r, request) => {
      if (owner.current !== request.userId) return;
      if (!r.ok || !r.text.trim()) { setFailed(request); return; }
      setFailed(null);
      setMsgs((m) => [...m, { role: "assistant", content: r.text }]);
    },
    onError: (_error, request) => { if (owner.current === request.userId) setFailed(request); },
  });
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(DJELI_OPEN_EVENT, show);
    return () => window.removeEventListener(DJELI_OPEN_EVENT, show);
  }, []);
  useEffect(() => { setMsgs([]); setText(""); setFailed(null); }, [session?.user.id]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [msgs, send.isPending, failed, open]);
  const submit = () => {
    const t = text.trim().slice(0, 2000); if (!t || send.isPending || !session || failed) return;
    const next: Msg[] = [...msgs, { role: "user", content: t }];
    setMsgs(next); setText(""); send.mutate({ history: next, userId: session.user.id });
  };
  return (
    <>
      <div className="fixed bottom-3 right-3 z-40 sm:bottom-5 sm:right-5 print:hidden"><DjeliTrigger compact variant="default" className="h-12 w-12 rounded-full p-0 opacity-90 shadow-lg sm:h-11 sm:w-auto sm:px-5 sm:opacity-100" /></div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md flex-col gap-0 overflow-hidden rounded-lg p-0">
          <DialogHeader className="shrink-0 border-b border-border p-4 pr-10 text-left">
            <DialogTitle>DJELI IA · assistant fiscal</DialogTitle>
            <DialogDescription>DJELI conseille ; seule l’administration délivre les documents officiels.</DialogDescription>
          </DialogHeader>
          {session ? (
            <>
              <div ref={log} role="log" aria-label="Conversation DJELI" aria-live="polite" aria-busy={send.isPending} className="h-72 min-h-0 flex-1 space-y-3 overflow-y-auto p-4 text-sm">
                {msgs.length === 0 ? <p className="text-muted-foreground">Posez votre question sur vos démarches fiscales. DJELI explique et propose ; seule l’administration délivre les documents officiels.</p> : null}
                {msgs.map((m, i) => <p key={i} translate="no" className={`break-words whitespace-pre-wrap rounded-lg px-3 py-2 ${m.role === "user" ? "ml-8 bg-secondary" : "mr-8 bg-muted"}`}>{m.content}</p>)}
                {send.isPending ? <p className="text-muted-foreground">DJELI réfléchit…</p> : null}
                {failed ? <div role="alert" className="space-y-3"><p>DJELI est momentanément indisponible. Votre question est conservée.</p><Button variant="outline" disabled={send.isPending} onClick={() => send.mutate(failed)}><RotateCcw aria-hidden="true" />Réessayer</Button><Button variant="ghost" disabled={send.isPending} onClick={() => { setText(failed.history.at(-1)?.content ?? ""); setMsgs(failed.history.slice(0, -1)); setFailed(null); }}>Modifier la question</Button></div> : null}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex shrink-0 gap-2 border-t border-border p-3">
                <input value={text} maxLength={2000} disabled={Boolean(failed)} onChange={(e) => setText(e.target.value)} aria-label="Votre question" placeholder="Votre question…" className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                <Button type="submit" disabled={send.isPending || !text.trim() || Boolean(failed)} aria-label="Envoyer" size="icon" className="h-10 w-10"><Send aria-hidden="true" /></Button>
              </form>
            </>
          ) : (
            <div className="p-4 text-sm"><p>Connectez-vous pour discuter avec DJELI.</p><Button asChild className="mt-3"><Link to="/auth">Se connecter</Link></Button></div>
          )}
          <div className="shrink-0 border-t border-border p-3"><Button asChild variant="outline" className="w-full"><a href="https://wa.me/2250777346136" target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" />Contacter l’équipe sur WhatsApp</a></Button></div>
        </DialogContent>
      </Dialog>
    </>
  );
}
