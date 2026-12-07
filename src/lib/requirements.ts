import type { Country } from "./countries";

// Legal forms a client can pick. Codes mirror public.client_set_legal_form.
export const legalForms = [
  { code: "EI", label: "Entreprise individuelle" },
  { code: "SARL", label: "SARL / SARLU" },
  { code: "SAS", label: "SAS / SASU" },
  { code: "SA", label: "Société anonyme" },
  { code: "GIE", label: "GIE" },
  { code: "ASSO", label: "Association / ONG" },
] as const;
export type LegalForm = (typeof legalForms)[number]["code"];

export type RequiredDoc = { key: string; label: string };
const countryLocationDocuments: Record<string, RequiredDoc[]> = {
  ci: [{ key: "localization_plan", label: "Plan de localisation (document demandé par le centre des impôts, à confirmer)" }],
};

// Documents required for a tax registration file, per country pack and legal form.
export function requiredDocuments(country: Country, form: LegalForm): RequiredDoc[] {
  const register = country.ohada ? "Extrait RCCM" : "Certificat d’immatriculation (registre des sociétés)";
  const docs: RequiredDoc[] = [
    { key: "id_manager", label: form === "EI" ? "Pièce d’identité de l’exploitant" : "Pièce d’identité du dirigeant" },
    { key: "address", label: "Justificatif du siège (bail, titre ou attestation de domiciliation)" },
  ];
  docs.push(...(countryLocationDocuments[country.code] ?? []));
  if (form === "ASSO") {
    docs.push({ key: "assoc_receipt", label: "Récépissé de déclaration de l’association" }, { key: "statutes", label: "Statuts signés" });
    return docs;
  }
  docs.push({ key: "register", label: form === "EI" ? `${register} (personne physique)` : register });
  if (form === "GIE") docs.push({ key: "gie_contract", label: "Contrat constitutif du GIE" });
  if (form === "SARL" || form === "SAS" || form === "SA") docs.push({ key: "statutes", label: "Statuts signés" });
  if (form === "SA") docs.push({ key: "board_minutes", label: "PV de nomination du conseil d’administration" });
  if (form !== "EI") docs.push({ key: "manager_appointment", label: "Acte de nomination du dirigeant" });
  return docs;
}

export const missingDocuments = (required: RequiredDoc[], uploaded: (string | null)[]) =>
  required.filter((r) => !uploaded.includes(r.key));
