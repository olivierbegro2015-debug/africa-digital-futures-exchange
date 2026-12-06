import type { Country } from "./countries";
import type { RequiredDoc } from "./requirements";

// Fiscal identity changes after registration. Codes mirror the cases.kind check constraint.
export const changeKinds = [
  { code: "ADDRESS", label: "Changement d’adresse fiscale" },
  { code: "NAME", label: "Changement de dénomination" },
  { code: "ACTIVITY", label: "Changement d’activité" },
  { code: "MANAGER", label: "Changement de dirigeant" },
  { code: "LEGAL_FORM", label: "Changement de forme juridique" },
  { code: "ESTABLISHMENT", label: "Ouverture ou fermeture d’établissement" },
  { code: "SUSPEND", label: "Arrêt provisoire d’activité" },
  { code: "RESUME", label: "Reprise d’activité" },
  { code: "CEASE", label: "Cessation définitive d’activité" },
] as const;
export type ChangeKind = (typeof changeKinds)[number]["code"];
export const kindLabel = (k: string) => changeKinds.find((c) => c.code === k)?.label ?? "Immatriculation fiscale";

// Documents required for a change, on top of the current tax certificate.
export function changeDocuments(country: Country, kind: ChangeKind): RequiredDoc[] {
  const register = country.ohada ? "Extrait RCCM modifié" : "Certificat du registre mis à jour";
  const cert: RequiredDoc = { key: "tax_certificate", label: `Attestation ${country.taxId} actuelle` };
  const decision: RequiredDoc = { key: "decision", label: "Décision ou PV de l’organe compétent" };
  const m: Record<ChangeKind, RequiredDoc[]> = {
    ADDRESS: [{ key: "address", label: "Justificatif du nouveau siège" }, { key: "register", label: register }, decision],
    NAME: [{ key: "statutes", label: "Statuts modifiés" }, { key: "register", label: register }, decision],
    ACTIVITY: [{ key: "statutes", label: "Statuts modifiés (objet social)" }, { key: "register", label: register }],
    MANAGER: [{ key: "id_manager", label: "Pièce d’identité du nouveau dirigeant" }, decision, { key: "register", label: register }],
    LEGAL_FORM: [{ key: "statutes", label: "Nouveaux statuts" }, decision, { key: "register", label: register }],
    ESTABLISHMENT: [{ key: "address", label: "Justificatif d’adresse de l’établissement" }, decision],
    SUSPEND: [{ key: "letter", label: "Lettre de déclaration d’arrêt provisoire" }],
    RESUME: [{ key: "letter", label: "Lettre de déclaration de reprise" }],
    CEASE: [decision, { key: "register", label: country.ohada ? "Radiation RCCM" : "Radiation du registre" }, { key: "tax_clearance", label: "Dernières déclarations fiscales déposées" }],
  };
  return [cert, ...m[kind]];
}
