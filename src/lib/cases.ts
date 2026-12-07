// Case status labels shown to clients. Status moves only through database automation.
export const statusLabels: Record<string, string> = {
  DRAFT: "Brouillon",
  DATA_REQUIRED: "Informations requises",
  DOCUMENTS_PENDING: "Pièces attendues",
  READY_FOR_REVIEW: "Prêt pour contrôle",
  IN_REVIEW: "En contrôle",
  AWAITING_CLIENT_APPROVAL: "En attente de votre accord",
  READY_TO_SUBMIT: "Prêt à déposer",
  SUBMITTED: "Déposé",
  ACKNOWLEDGED: "Accusé reçu",
  UNDER_AUTHORITY_REVIEW: "En instruction",
  OFFICIALLY_APPROVED: "Approuvé officiellement",
  DELIVERED: "Remis",
};
export const statusOrder = ["DOCUMENTS_PENDING", "READY_FOR_REVIEW", "IN_REVIEW", "SUBMITTED", "DELIVERED"];
export const statusLabel = (s: string) => statusLabels[s] ?? s;
// Progress-bar step reached by any status (statuses between two steps count as the earlier step).
const stepOf: Record<string, number> = {
  DRAFT: 0, DATA_REQUIRED: 0, DOCUMENTS_PENDING: 0, READY_FOR_REVIEW: 1, IN_REVIEW: 2, AWAITING_CLIENT_APPROVAL: 2, READY_TO_SUBMIT: 2,
  SUBMITTED: 3, ACKNOWLEDGED: 3, UNDER_AUTHORITY_REVIEW: 3, OFFICIALLY_APPROVED: 3, DELIVERED: 4,
};
export const progressStep = (s: string) => stepOf[s] ?? 0;

export const PENDING_KEY = "edfe.pendingDiagnostic";
export type PendingDiagnostic = { country: string; outcome: string; answers: Record<string, unknown> };

// Allowed staff transitions — must mirror public.staff_set_case_status (the DB enforces it).
export const transitions: Record<string, string[]> = {
  DOCUMENTS_PENDING: ["READY_FOR_REVIEW", "DATA_REQUIRED"],
  DATA_REQUIRED: ["DOCUMENTS_PENDING", "READY_FOR_REVIEW"],
  READY_FOR_REVIEW: ["IN_REVIEW", "DOCUMENTS_PENDING", "DATA_REQUIRED"],
  IN_REVIEW: ["AWAITING_CLIENT_APPROVAL", "READY_TO_SUBMIT", "DOCUMENTS_PENDING", "DATA_REQUIRED"],
  AWAITING_CLIENT_APPROVAL: ["READY_TO_SUBMIT", "IN_REVIEW"],
  READY_TO_SUBMIT: ["SUBMITTED"],
  SUBMITTED: ["ACKNOWLEDGED"],
  ACKNOWLEDGED: ["UNDER_AUTHORITY_REVIEW"],
  UNDER_AUTHORITY_REVIEW: ["OFFICIALLY_APPROVED", "DATA_REQUIRED"],
  OFFICIALLY_APPROVED: ["DELIVERED"],
};
export const nextStatuses = (s: string) => transitions[s] ?? [];
// Steps that need proof from the authority (deposit receipt, acknowledgment, official approval).
export const noteRequired = (s: string) => ["SUBMITTED", "ACKNOWLEDGED", "OFFICIALLY_APPROVED"].includes(s);

// Country-specific wording of each step (authority and local identifier come from the country pack).
type StepCountry = { authority: string; taxId: string; procedure: string };
export function countryStatusLabel(s: string, c?: StepCountry) {
  if (!c) return statusLabel(s);
  const map: Record<string, string> = {
    READY_TO_SUBMIT: `Prêt à déposer — ${c.procedure}`,
    SUBMITTED: `Déposé auprès de la ${c.authority}`,
    ACKNOWLEDGED: `Accusé de réception de la ${c.authority}`,
    UNDER_AUTHORITY_REVIEW: `En instruction à la ${c.authority}`,
    OFFICIALLY_APPROVED: `${c.taxId} délivré (preuve officielle reçue)`,
    DELIVERED: `${c.taxId} remis au client`,
  };
  return map[s] ?? statusLabel(s);
}

export const validationLabel = (s: string) => ({ DRAFT: "À vérifier", SUBMITTED: "Soumis", VALIDATED: "Validé" } as Record<string, string>)[s] ?? s;

// A case waiting on the team for more than SLA_DAYS without any change is flagged as late.
export const SLA_DAYS = 5;
const waitingOnClient = ["DOCUMENTS_PENDING", "DATA_REQUIRED", "AWAITING_CLIENT_APPROVAL"];
const finalStates = ["DELIVERED"];
export function isLate(status: string, updatedAt: string, now = Date.now()) {
  if (waitingOnClient.includes(status) || finalStates.includes(status)) return false;
  return now - new Date(updatedAt).getTime() > SLA_DAYS * 86_400_000;
}

export const rccmLabel = (s: string) => ({ MISSING: "À fournir", PENDING: "À vérifier", VERIFIED: "Vérifié", REJECTED: "Refusé" } as Record<string, string>)[s] ?? s;
