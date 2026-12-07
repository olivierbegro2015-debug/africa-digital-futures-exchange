import { describe, expect, it } from "vitest";
import { canOpenRegistration, parseDiagnosticHandoff } from "@/lib/diagnostic-handoff";
import type { Answers } from "@/lib/diagnostic";

const answers: Answers = { country: "CI", informal: false, constituted: true, rccm: true, ncc: "no", foreign: false, origin: "direct" };
const pending = { caseId: "6ef5a90b-884a-4ff0-a093-617fce892f33", country: "ci", outcome: "initial_dfe", answers };

describe("Diagnostic handoff without duplicate registration", () => {
  it("preserves the same case id and answers for a failed opening retry", () => {
    const first = parseDiagnosticHandoff(JSON.stringify(pending));
    const retry = parseDiagnosticHandoff(JSON.stringify(first));
    expect(first?.caseId).toBe("6ef5a90b-884a-4ff0-a093-617fce892f33");
    expect(retry?.caseId).toBe(first?.caseId);
    expect(retry?.answers).toEqual(answers);
  });
  it("does not offer a second registration when an identifier already exists", () => {
    expect(canOpenRegistration({ ...answers, ncc: "yes" })).toBe(false);
  });
  it("requires expert orientation instead of registration when the identifier is uncertain", () => {
    expect(canOpenRegistration({ ...answers, ncc: "unknown" })).toBe(false);
  });
  it("permits a preparatory first-registration dossier without billing", () => {
    expect(canOpenRegistration(answers)).toBe(true);
    expect(parseDiagnosticHandoff(JSON.stringify(pending))?.outcome).toBe("initial_dfe");
  });
  it("rejects mismatched country and orientation instead of silently filing", () => {
    expect(parseDiagnosticHandoff(JSON.stringify({ ...pending, country: "gh" }))).toBeNull();
    expect(parseDiagnosticHandoff(JSON.stringify({ ...pending, outcome: "existing_ncc" }))).toBeNull();
    expect(parseDiagnosticHandoff("invalid json")).toBeNull();
  });
});