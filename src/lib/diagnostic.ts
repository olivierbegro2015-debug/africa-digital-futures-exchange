// Orientation rules from the E-DFE spec, section 4.2 (scenarios) and BR-01 (no duplicate NCC).
export type Answers = {
  country?: "CI" | "OTHER";
  informal?: boolean;
  constituted?: boolean;
  rccm?: boolean;
  ncc?: "yes" | "no" | "unknown";
  foreign?: boolean;
  origin?: "sankofa" | "direct";
};

export type OutcomeId =
  | "country_unavailable"
  | "informal"
  | "creation_first"
  | "existing_ncc"
  | "foreign_specialist"
  | "sankofa_reuse"
  | "expert_check"
  | "initial_dfe";

export type QuestionId = keyof Answers;

export function nextQuestion(a: Answers): QuestionId | null {
  if (!a.country) return "country";
  if (a.country === "OTHER") return null;
  if (a.informal === undefined) return "informal";
  if (a.informal) return null;
  if (a.constituted === undefined) return "constituted";
  if (!a.constituted) return null;
  if (a.rccm === undefined) return "rccm";
  if (!a.ncc) return "ncc";
  if (a.ncc === "yes") return null;
  if (a.foreign === undefined) return "foreign";
  if (!a.origin) return "origin";
  return null;
}

export function outcome(a: Answers): OutcomeId | null {
  if (nextQuestion(a) !== null) return null;
  if (a.country === "OTHER") return "country_unavailable";
  if (a.informal) return "informal";
  if (!a.constituted) return "creation_first";
  if (a.ncc === "yes") return "existing_ncc";
  if (a.foreign) return "foreign_specialist";
  if (a.origin === "sankofa") return "sankofa_reuse";
  if (a.rccm && a.ncc === "unknown") return "expert_check";
  return "initial_dfe";
}
