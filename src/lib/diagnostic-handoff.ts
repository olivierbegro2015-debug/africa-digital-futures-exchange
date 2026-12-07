import { z } from "zod";
import { findCountry } from "./countries";
import { outcome, type Answers } from "./diagnostic";

const answersSchema = z.object({
  country: z.string().length(2), informal: z.boolean().optional(),
  constituted: z.boolean().optional(), rccm: z.boolean().optional(),
  ncc: z.enum(["yes", "no", "unknown"]).optional(),
  foreign: z.boolean().optional(), origin: z.enum(["sankofa", "direct"]).optional(),
});
const pendingSchema = z.object({ caseId: z.uuid(), country: z.string().length(2), outcome: z.string(), answers: answersSchema });
export type DiagnosticHandoff = z.infer<typeof pendingSchema>;

// Recovery/update and uncertain identity are not a second registration request.
export function canOpenRegistration(answers: Answers): boolean {
  const result = outcome(answers);
  return answers.ncc === "no" && ["initial_dfe", "foreign_specialist", "sankofa_reuse"].includes(result ?? "");
}

export function parseDiagnosticHandoff(raw: string): DiagnosticHandoff | null {
  try {
    const parsed = pendingSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    const value = parsed.data;
    if (!findCountry(value.country) || value.country.toUpperCase() !== value.answers.country.toUpperCase()
      || outcome(value.answers as Answers) !== value.outcome || !canOpenRegistration(value.answers as Answers)) return null;
    return value;
  } catch { return null; }
}