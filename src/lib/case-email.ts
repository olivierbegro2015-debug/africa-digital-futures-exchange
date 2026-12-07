export type CaseMailEvent = "document-deposited" | "case-filed" | "information-requested" | "official-issued" | "delivered";
export function statusMailEvent(status: string): CaseMailEvent | null {
  if (status === "SUBMITTED") return "case-filed";
  if (status === "DATA_REQUIRED") return "information-requested";
  if (status === "OFFICIALLY_APPROVED") return "official-issued";
  if (status === "DELIVERED") return "delivered";
  return null;
}
export const caseMailMessages: Record<CaseMailEvent, { title: string; message: string }> = {
  "document-deposited": { title: "Pièce déposée", message: "Une nouvelle pièce a été ajoutée au dossier pour vérification." },
  "case-filed": { title: "Dossier déposé", message: "Le dépôt du dossier auprès de l’administration fiscale a été enregistré." },
  "information-requested": { title: "Complément demandé", message: "Un complément est nécessaire. Consultez le dossier pour connaître les pièces ou informations attendues." },
  "official-issued": { title: "Document officiel délivré", message: "L’administration fiscale a délivré un document officiel, disponible dans le dossier sécurisé." },
  "delivered": { title: "Remise du document enregistrée", message: "La remise du document fiscal au client a été enregistrée." },
};
export function caseMailKey(event: CaseMailEvent, eventId: string, recipientId: string): string {
  return `case-${event}-${eventId}-${recipientId}`;
}