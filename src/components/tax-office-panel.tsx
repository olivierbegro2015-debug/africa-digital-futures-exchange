import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, MapPin, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { findCountry } from '@/lib/countries';
import { ciCadastrePortal, needsTaxOfficeOrientation, readTaxOfficeContext, taxOfficeContextError, taxOfficeLocators, taxOfficeMapLink, type TaxOfficeContext } from '@/lib/tax-office';
import { ciTaxDirectorySource, searchCiTaxOffices, ciTerritorialReview } from '@/lib/ci-tax-directory';
export function TaxOfficePanel({ caseId, countryCode: rawCountry, kind, rccmStatus, readOnly = false, legacyOffice = '' }: { caseId: string; countryCode: string; kind: string; rccmStatus: string; readOnly?: boolean; legacyOffice?: string }) {
  const qc = useQueryClient();
  const relevant = kind === 'REGISTRATION' && ['PENDING','VERIFIED'].includes(rccmStatus);
  const query = useQuery({ queryKey: ['case',caseId,'tax-office'], enabled: relevant, queryFn: async ({ signal }) => {
    const { data,error } = await supabase.from('case_form_data').select('data').eq('case_id',caseId).abortSignal(signal).maybeSingle();
    if (error) throw error; return data?.data ?? null;
  } });
  const [draft,setDraft] = useState<TaxOfficeContext>(readTaxOfficeContext(null));
  const dirty = useRef(false);
  const [message,setMessage] = useState('');
  const [search,setSearch] = useState('');
  useEffect(() => { if (!query.isPending && !dirty.current) { const saved=readTaxOfficeContext(query.data); setDraft({ ...saved,taxOffice:saved.taxOffice || legacyOffice }); } },[query.data,query.isPending,legacyOffice]);
  const save = useMutation({ mutationFn: async () => {
    const error=taxOfficeContextError(draft);if(error)throw new Error(error);
    const result=await supabase.rpc('client_save_tax_office_context',{_case_id:caseId,_data:{...draft}});if(result.error)throw result.error;
  },onSuccess:async()=>{dirty.current=false;setMessage('Siège social et centre déclaré enregistrés. Le rattachement administratif reste à confirmer.');await qc.invalidateQueries({queryKey:['case',caseId,'tax-office']});},onError:()=>setMessage(taxOfficeContextError(draft) ?? 'L’enregistrement a échoué. Vos informations restent saisies pour réessayer.') });
  if(!relevant)return null;
  const countryCode=rawCountry.toLowerCase();
  const locator=taxOfficeLocators[countryCode];
  const map=taxOfficeMapLink(draft,findCountry(countryCode)?.name ?? countryCode);
  return <section className="mt-6 border-y border-border py-6" aria-label="Centre fiscal du siège social">
    <h2 className="flex items-center gap-2 text-2xl font-semibold text-primary"><MapPin className="h-6 w-6 shrink-0"/>Centre fiscal du siège social</h2>
    {query.isPending ? <p className="mt-3 text-sm text-muted-foreground">Chargement…</p> : query.isError ? <div role="alert" className="mt-3"><p>Le rattachement préparatoire n’a pas pu être chargé.</p><Button variant="outline" onClick={()=>query.refetch()}>Réessayer</Button></div> : <>
      {needsTaxOfficeOrientation(kind,rccmStatus,draft.taxOffice) ? <p role="status" className="mt-3 border-l-4 border-accent bg-secondary p-3 text-sm">RCCM déposé : le centre fiscal doit être déterminé à partir du siège social.</p> : <p role="status" className="mt-3 text-sm text-muted-foreground">Centre déclaré — rattachement à confirmer par l’administration.</p>}
      <p className="mt-3 text-sm text-muted-foreground">Le siège social peut différer du lieu d’activité. L’administration confirme la compétence territoriale et les exceptions liées au régime fiscal ; le bureau le plus proche ne suffit pas.</p>
      {countryCode==='ci' ? <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold text-primary">Centres et services de l’organigramme DGI — mai 2026</summary><p className="mt-2 text-muted-foreground">Les noms et directions sont ceux de l’organigramme. Ils ne définissent pas les limites de quartier ni une affectation officielle.</p><label className="mt-3 block">Rechercher un centre ou une direction<input value={search} maxLength={120} onChange={e=>setSearch(e.target.value)} className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3"/></label><ul className="mt-3 max-h-64 overflow-y-auto divide-y divide-border">{searchCiTaxOffices(search).map(office=><li key={`${office.region}:${office.name}`} className="flex flex-wrap items-center justify-between gap-2 py-2"><span className="min-w-0 flex-1 break-words"><b translate="no">{office.name}</b><span className="block text-xs text-muted-foreground" translate="no">Direction {office.region} · PDF p. {office.page}</span></span>{!readOnly?<Button variant="outline" size="sm" disabled={save.isPending} onClick={()=>{dirty.current=true;setDraft(d=>({...d,taxOffice:office.name,taxOfficeAddress:''}));setMessage('Centre sélectionné à titre déclaratif, sans affectation administrative.');requestAnimationFrame(()=>{const el=document.getElementById(`tax-office-${caseId}-taxOffice`);el?.scrollIntoView({block:'center'});el?.focus({preventScroll:true});});}}>Choisir</Button>:null}</li>)}</ul><div className="mt-4 rounded-md border border-border p-3"><p className="font-semibold">Vérification avec les données DGI disponibles (7 décembre 2026)</p><p className="mt-1 text-muted-foreground">Aucune zone n’est confirmée officiellement : la DGI ne publie pas de correspondance commune/quartier → centre compétent. Le cadastre national reste inaccessible de façon sécurisée.</p><ul className="mt-2 space-y-2">{ciTerritorialReview.map(z=><li key={z.zone}><b>{z.status==='NON_CONFIRMABLE'?'Non confirmable : ':'Nom concordant, à confirmer : '}</b>{z.zone}<span className="block text-xs text-muted-foreground">{z.reason}</span></li>)}</ul></div><Button asChild variant="link"><a href={ciTaxDirectorySource.url} target="_blank" rel="noopener noreferrer">Consulter l’organigramme fourni</a></Button></details>:null}
      <fieldset disabled={readOnly || save.isPending} className="mt-5 grid gap-4 sm:grid-cols-2">
        {([['headquartersAddress','Adresse du siège social'],['commune','Commune / localité'],['quarter','Quartier'],['taxOffice','Centre des impôts déclaré (à confirmer)'],['taxOfficeAddress','Adresse du centre (si connue)']] as const).map(([key,label])=><label key={key} className={`text-sm ${key==='headquartersAddress'?'sm:col-span-2':''}`}>{label}<input id={`tax-office-${caseId}-${key}`} translate="no" required={key==='headquartersAddress'||key==='commune'} value={draft[key]} maxLength={key==='headquartersAddress'||key==='taxOfficeAddress'?500:120} onChange={e=>{dirty.current=true;setMessage('');setDraft(d=>({...d,[key]:e.target.value}));}} className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2"/></label>)}
      </fieldset>
      <div className="mt-5 flex flex-wrap gap-3">{!readOnly?<Button disabled={save.isPending} onClick={()=>save.mutate()}><Save/>Enregistrer le siège et le centre</Button>:null}{locator?<Button asChild variant="outline"><a href={locator.url} target="_blank" rel="noopener noreferrer"><ExternalLink/>Localiser les centres officiels</a></Button>:null}{map?<Button asChild variant="outline"><a href={map} target="_blank" rel="noopener noreferrer"><MapPin/>Localiser le centre renseigné</a></Button>:null}</div>
      {countryCode==='ci'?<p className="mt-3 text-xs text-muted-foreground">Portail cadastral fourni : <a href={ciCadastrePortal.url} className="underline" target="_blank" rel="noopener noreferrer">Cadastre national DGI</a>. Son certificat de sécurité n’a pas pu être validé lors du contrôle. N’y transmettez pas de données tant que l’accès sécurisé n’est pas rétabli.</p>:null}
      {map?<p className="mt-2 text-xs text-muted-foreground">Google Maps reçoit l’adresse du centre renseignée uniquement à l’ouverture du lien, pas celle du siège social.</p>:null}
      {message?<p role="status" className="mt-3 text-sm text-primary">{message}</p>:null}
    </>}
  </section>;
}