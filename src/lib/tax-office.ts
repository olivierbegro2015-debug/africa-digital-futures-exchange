export type TaxOfficeContext = { headquartersAddress: string; commune: string; quarter: string; taxOffice: string; taxOfficeAddress: string };
export const taxOfficeLocators: Record<string, { url: string; checked: string }> = {
  ci: { url: 'https://www.dgi.gouv.ci/geolocalisation', checked: '2026-12-07' },
};
export const ciCadastrePortal = { url:'https://cadastrenational.dgi.gouv.ci/', checked:'2026-12-07', status:'TLS_ERROR' as const };
export function readTaxOfficeContext(data: unknown): TaxOfficeContext {
  const root = data && typeof data === 'object' && !Array.isArray(data) ? Reflect.get(data, 'taxOfficeContext') : null;
  const text = (key: string) => root && typeof root === 'object' && typeof Reflect.get(root, key) === 'string' ? String(Reflect.get(root, key)) : '';
  return { headquartersAddress: text('headquartersAddress'), commune: text('commune'), quarter: text('quarter'), taxOffice: text('taxOffice'), taxOfficeAddress: text('taxOfficeAddress') };
}
export function needsTaxOfficeOrientation(kind: string, rccmStatus: string, office: string): boolean {
  return kind === 'REGISTRATION' && (rccmStatus === 'PENDING' || rccmStatus === 'VERIFIED') && !office.trim();
}
export function taxOfficeContextError(data: TaxOfficeContext): string | null {
  if (!data.headquartersAddress.trim() || !data.commune.trim()) return 'Renseignez le siège social et sa commune ou localité.';
  if (Object.entries(data).some(([key,value]) => value.length > (key === 'headquartersAddress' || key === 'taxOfficeAddress' ? 500 : 120))) return 'Une adresse ou un libellé est trop long.';
  return null;
}
export function taxOfficeMapLink(data: TaxOfficeContext, country: string): string | null {
  if (!data.taxOffice.trim() || !data.taxOfficeAddress.trim()) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${data.taxOffice}, ${data.taxOfficeAddress}, ${country}`)}`;
}