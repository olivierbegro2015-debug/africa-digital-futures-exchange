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

export const PENDING_KEY = "edfe.pendingDiagnostic";
export type PendingDiagnostic = { country: string; outcome: string; answers: Record<string, unknown> };
