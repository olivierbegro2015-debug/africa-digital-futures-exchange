export type Country = {
  code: string;
  name: string;
  phase: string;
  status: "pilot" | "planned";
  condition: string;
  authorities: string[];
  identifiers: string[];
};

export const countries: Country[] = [
  { code: "ci", name: "Côte d’Ivoire", phase: "Pilote", status: "pilot", condition: "Validation DGI / CEPICI et conformité locale", authorities: ["Direction Générale des Impôts (DGI)", "CEPICI — guichet unique de création"], identifiers: ["NCC — Numéro de compte contribuable", "RCCM — Registre du commerce", "DFE — Déclaration fiscale d’existence"] },
  { code: "sn", name: "Sénégal", phase: "Expansion 1", status: "planned", condition: "Validation pays par pays", authorities: ["Administration fiscale nationale"], identifiers: ["À valider par un spécialiste local"] },
  { code: "bj", name: "Bénin", phase: "Expansion 1", status: "planned", condition: "Validation pays par pays", authorities: ["Administration fiscale nationale"], identifiers: ["À valider par un spécialiste local"] },
  { code: "tg", name: "Togo", phase: "Expansion 1", status: "planned", condition: "Validation pays par pays", authorities: ["Administration fiscale nationale"], identifiers: ["À valider par un spécialiste local"] },
];

export const goLive = [
  "Pack réglementaire validé par un spécialiste local",
  "Canal de dépôt et représentation licites",
  "Modèles et frais vérifiés auprès de sources fiables",
  "Politique de confidentialité et hébergement adaptés",
  "Tests fonctionnels et dossiers pilotes concluants",
  "Responsable opérationnel local identifié",
  "Communication excluant tout faux statut institutionnel",
];
