import { useEffect, useState } from "react";
import { Download, MessageCircle, Share2, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DjeliTrigger } from "@/components/djeli-trigger";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function AppAccess() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [open, setOpen] = useState(false);
  const [offline, setOffline] = useState(false);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    const beforeInstall = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPrompt); };
    const afterInstall = () => { setInstalled(true); setPrompt(null); setOpen(false); };
    update();
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    window.addEventListener("beforeinstallprompt", beforeInstall);
    window.addEventListener("appinstalled", afterInstall);
    return () => {
      window.removeEventListener("online", update); window.removeEventListener("offline", update);
      window.removeEventListener("beforeinstallprompt", beforeInstall); window.removeEventListener("appinstalled", afterInstall);
    };
  }, []);
  const install = async () => {
    if (!prompt) { setOpen(true); return; }
    try { await prompt.prompt(); const choice = await prompt.userChoice; if (choice.outcome === "accepted") setInstalled(true); }
    finally { setPrompt(null); }
  };
  return <>
    {offline ? <div role="status" className="border-t border-border bg-secondary px-6 py-4 text-sm text-primary"><div className="mx-auto flex max-w-7xl items-start gap-3"><WifiOff className="h-5 w-5 shrink-0" /><p>Hors connexion. Les pages publiques déjà enregistrées restent consultables après publication. Dossiers privés, dépôts, signature, vidéos en ligne et assistance nécessitent Internet.</p></div></div> : null}
    <section className="mt-8 border-y border-border bg-secondary"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
      <p className="font-display text-lg font-semibold text-primary">E-DFE sur votre téléphone</p>
      <div className="flex flex-wrap gap-2">
        {!installed ? <Button variant="outline" onClick={() => void install()}><Download className="h-4 w-4" />Installer E-DFE</Button> : null}
        <Button asChild variant="outline"><a href="https://wa.me/2250777346136" target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" />WhatsApp</a></Button>
        <DjeliTrigger />
        <Button asChild variant="ghost"><a href={`https://wa.me/?text=${encodeURIComponent("Découvrez E-DFE et ses tutoriels : https://dfe.legalisafrica1.com/tutoriels?utm_source=whatsapp&utm_medium=social&utm_campaign=partage_edfe")}`} target="_blank" rel="noopener noreferrer"><Share2 className="h-4 w-4" />Partager</a></Button>
      </div>
    </div></section>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-lg"><DialogHeader><DialogTitle>Installer E-DFE</DialogTitle><DialogDescription>Ouvrez le site public dans le navigateur de votre téléphone.</DialogDescription></DialogHeader>
      <div className="space-y-4 text-sm"><p translate="no">https://dfe.legalisafrica1.com</p><p><strong>iPhone / iPad :</strong> dans Safari, ouvrez Partager, puis Sur l’écran d’accueil.</p><p><strong>Android :</strong> dans Chrome, ouvrez le menu, puis Installer l’application ou Ajouter à l’écran d’accueil, si cette option est proposée.</p><p className="text-muted-foreground">La consultation hors connexion concerne les pages publiques enregistrées lors d’une visite en ligne. Les vidéos et guides téléchargés peuvent être ouverts depuis vos fichiers. L’aperçu Lovable ne permet pas le mode hors connexion.</p></div>
    </DialogContent></Dialog>
  </>;
}