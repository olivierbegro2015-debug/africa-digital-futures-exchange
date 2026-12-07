import { lazy, Suspense, useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Download, ExternalLink, LocateFixed, MapPin, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { localizationSources, locationError, locationMapLink, locationStatusLabels, readLocation, validCoordinates, type LocationDraft } from "@/lib/location";
import { prepareLocationPdf } from "@/lib/location-pdf";
import { ciCadastrePortal } from '@/lib/tax-office';
const LocationMap = lazy(() => import("./location-map").then((module) => ({ default: module.LocationMap })));

export function LocationPanel({ caseId, companyName, stored, readOnly = false }: { caseId: string; companyName: string | null; stored: unknown; readOnly?: boolean }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<LocationDraft>({ address: "", latitude: NaN, longitude: NaN, source: "manual", landmarks: "", lot: "", block: "", section: "", taxOffice: "", requestStatus: "PREPARING", requestReference: "", confirmed: false });
  const [message, setMessage] = useState<string | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [locating, setLocating] = useState(false);
  useEffect(() => { const saved = readLocation(stored); if (saved) setDraft(saved); }, [stored]);
  const change = <K extends keyof LocationDraft>(key: K, value: LocationDraft[K]) => { setDraft((d) => ({ ...d, [key]: value, ...(key === "latitude" || key === "longitude" || key === "address" ? { confirmed: false } : {}) })); setMessage(null); };
  const save = useMutation({ mutationFn: async () => {
    const error = locationError(draft); if (error) throw new Error(error);
    const { error: dbError } = await supabase.rpc("client_save_case_location", { _case_id: caseId, _data: { ...draft } });
    if (dbError) throw dbError;
  }, onSuccess: async () => { setMessage("Localisation enregistrée. Le contrôle reste nécessaire."); await qc.invalidateQueries({ queryKey: ["case", caseId] }); }, onError: (error: unknown) => setMessage(error instanceof Error ? error.message : "La localisation n’a pas pu être enregistrée.") });
  const locate = () => {
    if (!navigator.geolocation) { setMessage("La géolocalisation n’est pas disponible. Saisissez les coordonnées."); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition((position) => {
      setDraft((d) => ({ ...d, latitude: position.coords.latitude, longitude: position.coords.longitude, source: "device", confirmed: false })); setLocating(false); setMessage("Position du téléphone obtenue : confirmez qu’il se trouve au lieu d’activité.");
    }, () => { setLocating(false); setMessage("Position non obtenue. Autorisez la localisation ou saisissez les coordonnées."); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  };
  const download = async () => {
    const error = locationError(draft); if (error) { setMessage(error); return; }
    try {
      if (!readOnly) await save.mutateAsync();
      const blob = await prepareLocationPdf(companyName ?? "A compléter", draft);
      const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "localisation-projet-non-cadastral.pdf"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch { setMessage("La fiche préparatoire n’a pas pu être générée. Vérifiez l’enregistrement."); }
  };
  const hasCoordinates = validCoordinates(draft.latitude, draft.longitude);
  if (readOnly && !readLocation(stored)) return null;
  return <section className="mt-8 border-y border-border py-6" aria-label="Localisation du lieu d’activité">
    <h2 className="flex items-center gap-2 text-2xl font-semibold text-primary"><MapPin className="h-6 w-6 shrink-0" />Localisation du lieu d’activité</h2>
    <p className="mt-3 text-sm text-muted-foreground">Préparation de la localisation avant le dépôt DFE. Le centre des impôts confirme si un plan de section, une fiche signalétique ou une visite est nécessaire. Une carte Google ne remplace pas un document cadastral officiel.</p>
    <p className="mt-3 text-sm text-muted-foreground"><a href={ciCadastrePortal.url} className="text-primary underline" target="_blank" rel="noopener noreferrer">Cadastre national DGI</a> — accès sécurisé non validé lors du contrôle ; ne contournez pas une alerte de certificat et ne transmettez pas de données privées.</p>
    <fieldset disabled={readOnly || save.isPending} className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className="text-sm sm:col-span-2">Adresse du lieu d’activité<input translate="no" maxLength={500} value={draft.address} onChange={(e) => change("address", e.target.value)} className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2" /></label>
      {([['latitude','Latitude'],['longitude','Longitude']] as const).map(([key,label]) => <label key={key} className="text-sm">{label}<input translate="no" type="number" step="any" value={Number.isFinite(draft[key]) ? draft[key] : ""} onChange={(e) => { change(key, e.target.value === "" ? NaN : Number(e.target.value)); change("source", "manual"); }} className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2" /></label>)}
      {([['lot','Lot'],['block','Îlot'],['section','Section cadastrale (si connue)'],['taxOffice','Centre des impôts (à confirmer)'],['landmarks','Repères d’accès'],['requestReference','Référence de demande (si déposée)']] as const).map(([key,label]) => <label key={key} className="text-sm">{label}<input translate="no" maxLength={key === 'landmarks' ? 500 : 120} value={draft[key]} onChange={(e) => change(key,e.target.value)} className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2" /></label>)}
      <label className="text-sm">Suivi de la demande de localisation<select value={draft.requestStatus} onChange={(e) => { const value = e.target.value; if (value === "PREPARING" || value === "REQUESTED" || value === "RECEIVED") change("requestStatus", value); }} className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2">{Object.entries(locationStatusLabels).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <label className="flex items-start gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={draft.confirmed} onChange={(e) => change("confirmed",e.target.checked)} className="mt-1" /><span>Je confirme que les coordonnées correspondent au lieu d’activité, pas simplement à ma position actuelle.</span></label>
    </fieldset>
    <div className="mt-5 flex flex-wrap gap-3">
      {!readOnly ? <Button variant="outline" onClick={locate} disabled={locating}><LocateFixed className="h-4 w-4" />{locating ? "Localisation…" : "Position du téléphone"}</Button> : null}
      {hasCoordinates ? <><Button variant="outline" onClick={() => setShowMap((v) => !v)}><MapPin className="h-4 w-4" />{showMap ? "Fermer la carte" : "Afficher la carte"}</Button><Button asChild variant="ghost"><a href={locationMapLink(draft.latitude,draft.longitude)} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" />Ouvrir dans Google Maps</a></Button></> : null}
    </div>
    {showMap && hasCoordinates ? <div className="mt-5"><Suspense fallback={<p>Chargement de la carte…</p>}><LocationMap position={{lat:draft.latitude,lng:draft.longitude}} readOnly={readOnly} onSelect={(p) => setDraft((d) => ({ ...d, latitude:p.lat, longitude:p.lng, source:"map", confirmed:false }))} /></Suspense><p className="mt-2 text-xs text-muted-foreground">Google Maps reçoit les coordonnées affichées lorsque vous ouvrez la carte. Aucun document fiscal ni numéro contribuable n’est transmis. <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Confidentialité Google</a> · <a className="underline" href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noreferrer">Conditions Google Maps</a></p></div> : null}
    <div className="mt-5 flex flex-wrap gap-3">{!readOnly ? <Button onClick={() => save.mutate()} disabled={save.isPending}><Save className="h-4 w-4" />Enregistrer la localisation</Button> : null}<Button variant="outline" onClick={() => void download()} disabled={save.isPending}><Download className="h-4 w-4" />Fiche & courrier préparatoires</Button></div>
    {message ? <p role="status" className="mt-3 text-sm text-primary">{message}</p> : null}
    <p className="mt-4 text-sm text-muted-foreground">Déposez le document officiel reçu dans les pièces du dossier, catégorie « Plan de localisation ». Le statut « document reçu » est déclaratif : seule l’équipe contrôle la pièce. Aucun envoi au cadastre n’est automatique.</p>
    <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold text-primary">Sources et délais indicatifs</summary><p className="mt-2 text-muted-foreground">Service Public indique trois jours pour un plan de section et un jour pour une fiche signalétique. eRegulations décrit une localisation du commerce avec présence sur place. Applicabilité et délais à confirmer auprès du centre.</p><ul className="mt-3 space-y-2">{localizationSources.map((source) => <li key={source.url}><a href={source.url} className="text-primary underline" target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul></details>
  </section>;
}