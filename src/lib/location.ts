export type LocationDraft = {
  address: string; latitude: number; longitude: number; source: "manual" | "device" | "map";
  landmarks: string; lot: string; block: string; section: string; taxOffice: string;
  requestStatus: "PREPARING" | "REQUESTED" | "RECEIVED"; requestReference: string; confirmed: boolean;
};
export const localizationSources = [
  { title: "Plan de section — Service Public", url: "https://servicepublic.gouv.ci/accueil/detaildemarcheparticulier/2/475/29", checked: "2026-12-07" },
  { title: "Fiche signalétique — Service Public", url: "https://servicepublic.gouv.ci/accueil/detaildemarcheparticulier/1/476/29", checked: "2026-12-07" },
  { title: "Localisation du commerce — eRegulations", url: "https://cotedivoire.eregulations.org/procedure/98/4/step/605/l-fr/", checked: "2026-12-07" },
];
export const locationStatusLabels = { PREPARING: "À préparer", REQUESTED: "Demande déposée", RECEIVED: "Document reçu — à contrôler" };
export function validCoordinates(latitude: number, longitude: number): boolean {
  return Number.isFinite(latitude) && Number.isFinite(longitude) && latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180;
}
export function locationError(draft: LocationDraft): string | null {
  if (!draft.address.trim()) return "Renseignez l’adresse du lieu d’activité.";
  if (!validCoordinates(draft.latitude, draft.longitude)) return "Vérifiez les coordonnées du lieu d’activité.";
  if (!draft.confirmed) return "Confirmez que le repère correspond au lieu d’activité.";
  return null;
}
export function locationMapLink(latitude: number, longitude: number): string {
  if (!validCoordinates(latitude, longitude)) throw new Error("invalid coordinates");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${latitude},${longitude}`)}`;
}
export function readLocation(value: unknown): LocationDraft | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  if (typeof v['address'] !== "string" || typeof v['latitude'] !== "number" || typeof v['longitude'] !== "number" || !validCoordinates(v['latitude'], v['longitude'])) return null;
  const text = (key: string) => typeof v[key] === "string" ? v[key] as string : "";
  return { address: v['address'], latitude: v['latitude'], longitude: v['longitude'], source: v['source'] === "device" || v['source'] === "map" ? v['source'] : "manual", landmarks: text("landmarks"), lot: text("lot"), block: text("block"), section: text("section"), taxOffice: text("taxOffice"), requestStatus: v['requestStatus'] === "REQUESTED" || v['requestStatus'] === "RECEIVED" ? v['requestStatus'] : "PREPARING", requestReference: text("requestReference"), confirmed: v['confirmed'] === true };
}